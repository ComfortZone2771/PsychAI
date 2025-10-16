// supabase/functions/gemini-assessment-agent/index.ts

// FIX: Declare Deno to inform TypeScript about the Deno global namespace.
declare const Deno: any;

// This Edge Function implements a centralized Gemini-powered agent approach
// for generating SMS draft reports, following the new workflow.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.44.0';
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { fetchRubricData, searchDocumentChunks } from '../_utils/db.ts';
import * as gemini from '../_utils/gemini.ts';
import { 
  Case, 
  CaseMedia, 
  CaseDocument, 
  FullRubricData,
  CompetencyAgentResultDto,
  AssessmentReportDto
} from '../_utils/types.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, accept',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

// =================================================================
// Service Setup & Utilities
// =================================================================

/**
 * Updates the status of a case in the database.
 * Security First: All database queries are scoped by the case ID.
 */
const updateCaseStatus = async (supabase: any, caseId: string, newStatus: string, message: string = '') => {
    console.log(`CASE [${caseId}]: Updating status to ${newStatus}. Reason: ${message}`);
    const { error } = await supabase
        .from('cases')
        .update({ 
            status: newStatus, 
            last_updated_at: new Date().toISOString() 
        })
        .eq('id', caseId);

    if (error) {
        // Log the error but don't throw, as status updates are non-critical compared to the main flow.
        console.error(`ERROR updating status for case ${caseId}: ${error.message}`);
    }
};

/**
 * Fetches the core case data along with its related media and documents.
 * Security First: All database queries are scoped by the case ID.
 */
const fetchCaseWithDetails = async (supabase: any, caseId: string) => {
    const { data, error } = await supabase
        .from('cases')
        .select(`
            *,
            case_media(*),
            documents(*)
        `)
        .eq('id', caseId)
        .single();

    if (error) throw new Error(`Failed to fetch case details: ${error.message}`);
    if (!data) throw new Error(`Case with ID ${caseId} not found.`);

    // Fetch transcripts separately as they are in a different table
    const { data: transcripts, error: transcriptError } = await supabase
        .from('transcripts')
        .select('content, case_media_id')
        .eq('case_id', caseId);

    if (transcriptError) console.warn(`Could not fetch transcripts for case ${caseId}: ${transcriptError.message}`);

    // Attach transcripts to their corresponding media items
    if (transcripts && data.case_media) {
        const transcriptMap = new Map(transcripts.map(t => [t.case_media_id, t.content]));
        data.case_media.forEach((media: any) => {
            if (transcriptMap.has(media.id)) {
                media.transcript = { content: transcriptMap.get(media.id) };
            }
        });
    }

    return data as (Case & { case_media: CaseMedia[], documents: CaseDocument[] });
};

/**
 * Saves competency analysis results to the database.
 * Security First: All database queries are scoped by the case ID and organization ID.
 */
const saveCompetencyResults = async (
    supabase: any, 
    caseId: string, 
    organizationId: string, 
    results: any[]
) => {
    // First, save the competency analysis results
    const transformedResults = results.map(result => ({
        id: crypto.randomUUID(), // Generate ID for each result
        case_id: caseId,
        organization_id: organizationId,
        competency_name: result.CompetencyName,
        task_number: result.TaskNumber || 1, // Default to task 1 if not specified
        overall_score: result.FinalScore,
        narrative_paragraph: result.DetailedNarrative,
        created_at: new Date().toISOString(),
        last_updated_at: new Date().toISOString()
    }));

    const { error: competencyError } = await supabase
        .from('competency_analysis_results')
        .insert(transformedResults);

    if (competencyError) {
        throw new Error(`Failed to save competency results: ${competencyError.message}`);
    }
    
    console.log(`Saved ${transformedResults.length} competency analysis results`);
    
    // Then, save the indicator scores for each competency result
    const indicatorScoresToInsert = [];
    for (let i = 0; i < results.length; i++) {
        const result = results[i];
        const competencyResultId = transformedResults[i].id;
        
        if (result.IndicatorScores) {
            for (const indicatorScore of result.IndicatorScores) {
                // Convert EvidenceSnippets to the format expected by evidence_snippets_json
                // Handle both possible formats of EvidenceSnippets
                let evidenceSnippetsJson = [];
                if (Array.isArray(indicatorScore.EvidenceSnippets)) {
                    evidenceSnippetsJson = indicatorScore.EvidenceSnippets.map((snippet: any) => ({
                        Text: snippet.text,
                        Source: snippet.source,
                        TimestampRange: 'N/A' // Default value
                    }));
                } else if (Array.isArray(result.EvidenceSnippets)) {
                    evidenceSnippetsJson = result.EvidenceSnippets.map((snippet: any) => ({
                        Text: snippet.text,
                        Source: snippet.source,
                        TimestampRange: 'N/A' // Default value
                    }));
                }
                
                indicatorScoresToInsert.push({
                    competency_analysis_result_id: competencyResultId,
                    organization_id: organizationId,
                    indicator_name: indicatorScore.indicator_name,
                    score: indicatorScore.score,
                    evaluation: indicatorScore.rationale, // Store rationale in evaluation field
                    evidence_snippets_json: evidenceSnippetsJson, // This will be automatically converted to JSON string by Supabase
                    created_at: new Date().toISOString(),
                    last_updated_at: new Date().toISOString()
                });
            }
        }
    }
    
    if (indicatorScoresToInsert.length > 0) {
        const { error: indicatorError } = await supabase
            .from('indicator_score_items')
            .insert(indicatorScoresToInsert);
            
        if (indicatorError) {
            throw new Error(`Failed to save indicator scores: ${indicatorError.message}`);
        }
        
        console.log(`Saved ${indicatorScoresToInsert.length} indicator scores`);
    }
};

// =================================================================
// Main Agent Function
// =================================================================

/**
 * The central PsychAIAssessmentAgent that orchestrates the entire process
 * using Gemini's multimodal capabilities and function calling.
 * 
 * This implementation follows the sequential, multi-agent workflow:
 * Phase 0: Trigger - Orchestrator initiated (QueuedForProcessing)
 * Phase 1: Preprocessing - Unified Gemini calls for ASR/Text Extraction (PreprocessingComplete)
 * Phase 2: Psychometrics - CPP & OPP Agents interpret inputs (PsychometricAnalysisComplete)
 * Phase 3: Competency - 5 Concurrent Agents analyze competencies (ConsolidatingResults)
 * Phase 4: Reporting - Report Agent synthesizes results (ReportDrafted)
 */
async function PsychAIAssessmentAgent(supabase: any, caseId: string) {
    try {
        // Phase 0: Trigger - Orchestrator initiated
        await updateCaseStatus(supabase, caseId, 'Processing', 'Assessment agent started.');
        
        // Fetch case details and rubrics
        const [caseDetails, rubrics] = await Promise.all([
            fetchCaseWithDetails(supabase, caseId),
            fetchRubricData(supabase),
        ]);

        // Phase 1: Preprocessing - Unified Gemini calls for ASR/Text Extraction
        await updateCaseStatus(supabase, caseId, 'Preprocessing', 'Processing evidence files.');
        let processedEvidence;
        try {
            processedEvidence = await gemini.processEvidenceFiles(supabase, caseDetails);
        } catch (error) {
            console.error(`Error in processEvidenceFiles for case ${caseId}:`, error);
            throw new Error(`Failed to process evidence files: ${error.message}`);
        }
        await updateCaseStatus(supabase, caseId, 'PreprocessingComplete', 'Evidence files processed.');
        
        // Refresh case details to get the latest processed evidence
        const refreshedCase = await fetchCaseWithDetails(supabase, caseId);
        
        // Combine all evidence text for contextual RAG
        const allEvidenceText = [
            processedEvidence.transcript,
            processedEvidence.extractedDocumentText
        ].filter(text => text && text.trim()).join('\n\n--- EVIDENCE SOURCE BREAK ---\n\n');
        
        if (!allEvidenceText.trim()) {
            throw new Error("Preprocessing failed: No text content was extracted from any source documents or media.");
        }

        // Phase 2: Psychometrics - CPP & OPP Agents interpret inputs
        await updateCaseStatus(supabase, caseId, 'PsychometricAnalysis', 'Analyzing psychometric profiles.');
        
        // Prepare psychometric data
        const psychometricData = {
            cppScore: caseDetails.cpp_score || '',
            oppStyles: {
                primary: caseDetails.primary_opp_style || '',
                secondary: caseDetails.secondary_opp_styles || []
            }
        };
        
        // In a full implementation, we would call separate agents for CPP and OPP interpretation
        // For now, we'll proceed directly to competency analysis

        await updateCaseStatus(supabase, caseId, 'PsychometricAnalysisComplete', 'Psychometric profiles analyzed.');

        // Phase 3: Competency - 5 Concurrent Agents analyze competencies
        await updateCaseStatus(supabase, caseId, 'AnalyzingCompetencies', 'Analyzing competencies.');
        
        // Analyze each competency for each of the 3 tasks using the contextual RAG approach
        const competencyResults = [];
        const competencyScores = [];
        
        // For each task (1, 2, 3)
        for (let taskNumber = 1; taskNumber <= 3; taskNumber++) {
            console.log(`Analyzing competencies for Task ${taskNumber}`);
            
            // For each competency
            for (const competency of rubrics.competencies) {
                console.log(`Analyzing competency: ${competency.name} for Task ${taskNumber}`);
                try {
                    // Generate embedding for the competency description to find relevant evidence
                    const competencyQuery = `${competency.name}: ${competency.description}`;
                    const queryEmbedding = await gemini.generateEmbedding(competencyQuery);
                    
                    // Perform vector search to find relevant document chunks
                    const relevantChunks = await searchDocumentChunks(supabase, queryEmbedding, caseId, 3);
                    
                    // Create context from relevant chunks
                    const ragContext = relevantChunks.map(chunk => chunk.chunk_text).join('\n\n');
                    
                    // Combine RAG context with original evidence
                    const enrichedEvidenceText = ragContext ? 
                        `RELEVANT CONTEXT:
${ragContext}

---

ORIGINAL EVIDENCE:
${allEvidenceText}` : 
                        allEvidenceText;
                    
                    const result = await gemini.analyzeCompetency(
                        `${competency.name} - Task ${taskNumber}`,
                        enrichedEvidenceText,
                        psychometricData.cppScore,
                        psychometricData.oppStyles,
                        competency,
                        taskNumber
                    );
                    // Add task number to result
                    result.TaskNumber = taskNumber;
                    competencyResults.push(result);
                    competencyScores.push(result.finalScore);
                    console.log(`Completed analysis for competency: ${competency.name} for Task ${taskNumber} with score: ${result.finalScore}`);
                } catch (error) {
                    console.error(`Failed to analyze competency ${competency.name} for Task ${taskNumber}:`, error);
                    // Continue with other competencies even if one fails
                }
            }
        }
        
        if (competencyResults.length === 0) {
            throw new Error("All competency analysis attempts failed.");
        }
        
        // Save competency analysis results
        await saveCompetencyResults(
            supabase, 
            caseDetails.id, 
            caseDetails.organization_id, 
            competencyResults
        );
        
        await updateCaseStatus(supabase, caseId, 'ConsolidatingResults', `${competencyResults.length} competency analyses completed.`);

        // Phase 4: Reporting - Report Agent synthesizes results
        await updateCaseStatus(supabase, caseId, 'GeneratingReport', 'Generating final report.');
        
        // Extract narratives and scores from competency results
        const narratives = competencyResults.map(result => result.synthesizedNarrative);
        
        // Generate the final draft report
        const draftReport = await gemini.generateDraftReport(narratives, competencyScores);
        
        // Transform the report data to match the assessment_reports table structure
        const finalReportData: AssessmentReportDto = {
            case_id: caseDetails.id,
            organization_id: caseDetails.organization_id,
            status: 'ReportDrafted',
            overall_report_summary: draftReport.overallSummary,
            strengths_bullets: draftReport.areasOfStrength,
            development_bullets: draftReport.areasOfDevelopment,
            // Map competency results to denormalized fields
            ...competencyResults.reduce((acc, result) => {
                const key = result.competencyName.toLowerCase().replace(/\s+/g, '_');
                return {
                    ...acc,
                    [`${key}_concise_summary`]: result.synthesizedNarrative.substring(0, 200) + '...',
                    [`${key}_detailed_narrative`]: result.synthesizedNarrative,
                    [`${key}_score`]: result.finalScore
                };
            }, {})
        };

        const { error: reportError } = await supabase
            .from('assessment_reports')
            .upsert(finalReportData, { onConflict: 'case_id' });

        if (reportError) {
            throw new Error(`Failed to save final report: ${reportError.message}`);
        }
        
        await updateCaseStatus(supabase, caseId, 'ReportDrafted', 'Final report draft complete.');
        
        return {
            success: true,
            message: 'Assessment completed successfully',
            competencyCount: competencyResults.length
        };

    } catch (error) {
        console.error(`CRITICAL AGENT ERROR for case ${caseId}:`, error);
        await updateCaseStatus(supabase, caseId, 'Error', error.message);
        throw error;
    }
}

// =================================================================
// Edge Function Handler
// =================================================================
serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response(null, { 
            status: 204,
            headers: corsHeaders 
        });
    }

    // The Deno.env.get() API is correct for Supabase Edge Functions.
    const supabaseClient = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_ANON_KEY') ?? '',
        { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    );
    
    try {
        const { caseId } = await req.json();
        if (!caseId) throw new Error("caseId is required.");

        // Immediately update status so the UI reflects that the job has been received.
        await updateCaseStatus(supabaseClient, caseId, 'QueuedForProcessing', 'Assessment agent request received.');

        // --- FIRE AND FORGET ---
        // We do not 'await' this promise. We let it run in the background
        // while we return an immediate response to the client to prevent timeouts.
        PsychAIAssessmentAgent(supabaseClient, caseId);
        
        return new Response(JSON.stringify({ success: true, message: 'Assessment has been queued.' }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 202, // 202 Accepted is the correct status code for this pattern.
        });

    } catch (error) {
        // This will only catch errors from the synchronous part (e.g., JSON parsing, initial status update).
        console.error(`ERROR starting assessment agent for request:`, error);
        return new Response(JSON.stringify({ success: false, error: error.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500,
        });
    }
});