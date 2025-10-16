// supabase/functions/start-analysis/index.ts

// FIX: Declare Deno to inform TypeScript about the Deno global namespace.
declare const Deno: any;

// This Edge Function orchestrates the entire AI analysis pipeline,
// replacing the C# logic with a unified Gemini-based approach.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.44.0';
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { fetchRubricData, searchDocumentChunks } from '../_utils/db.ts';
import * as gemini from '../_utils/gemini.ts';
import { Case, CaseMedia, CaseDocument, CompetencyAgentResultDto, AssessmentReportDto, OppProfileDto, CppProfileDto, FullRubricData } from '../_utils/types.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, accept',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

// =================================================================
// T1: Service Setup & Utilities
// =================================================================

/**
 * Updates the status of a case in the database.
 */
const updateCaseStatus = async (supabase: any, caseId: string, newStatus: string, message: string = '') => {
    console.log(`CASE [${caseId}]: Updating status to ${newStatus}. Reason: ${message}`);
    const { error } = await supabase
        .from('cases')
        .update({ status: newStatus, last_updated_at: new Date().toISOString() })
        .eq('id', caseId);

    if (error) {
        // Log the error but don't throw, as status updates are non-critical compared to the main flow.
        console.error(`ERROR updating status for case ${caseId}: ${error.message}`);
    }
};

/**
 * Fetches the core case data along with its related media and documents.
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

// =================================================================
// T3: Phase 1 - Preprocessing Logic (Unified Gemini)
// =================================================================
const runTranscriptionAndExtraction = async (supabase: any, caseDetails: Case) => {
    await gemini.transcribeAndExtract(supabase, caseDetails);
    await updateCaseStatus(supabase, caseDetails.id, 'PreprocessingComplete', 'All files transcribed and extracted.');
};

// =================================================================
// T4: Phase 2 - Psychometric Interpretation
// =================================================================
const runPsychometricInterpretation = async (caseDetails: Case, rubrics: FullRubricData) => {
    const { oppProfile, cppProfile } = await gemini.interpretPsychometrics(caseDetails, rubrics);
    // In a real app, you might save these detailed profiles to the DB. For now, we pass them on.
    return { oppProfile, cppProfile };
};

// =================================================================
// T5: Phase 3 & 4 - Competency Analysis (Multi-Agent Simulation) with Task-Specific Analysis and RAG
// =================================================================
const runCompetencyAnalysis = async (supabase: any, caseDetails: Case, oppProfile: OppProfileDto, cppProfile: CppProfileDto, rubrics: FullRubricData) => {
    const refreshedCase = await fetchCaseWithDetails(supabase, caseDetails.id);

    const allExtractedText = (refreshedCase.documents?.map(d => d.extracted_text).filter(t => t) || [])
        .concat(refreshedCase.case_media?.map(m => m.transcript?.content).filter(t => t) || [])
        .join('\n\n--- SOURCE BREAK ---\n\n');
        
    if (!allExtractedText.trim()) {
        throw new Error("Preprocessing failed: No text content was extracted from any source documents or media.");
    }
    
    // Run competency agents for each task (1, 2, 3) with RAG
    const allResults = [];
    
    // For each task
    for (let taskNumber = 1; taskNumber <= 3; taskNumber++) {
        console.log(`Analyzing competencies for Task ${taskNumber}`);
        
        // For each competency
        for (const competency of rubrics.competencies) {
            try {
                console.log(`Analyzing competency: ${competency.name} for Task ${taskNumber}`);
                
                // Generate embedding for the competency description to find relevant evidence
                const competencyQuery = `${competency.name}: ${competency.description}`;
                const queryEmbedding = await gemini.generateEmbedding(competencyQuery);
                
                // Perform vector search to find relevant document chunks
                const relevantChunks = await searchDocumentChunks(supabase, queryEmbedding, caseDetails.id, 3);
                
                // Create context from relevant chunks
                const ragContext = relevantChunks.map(chunk => chunk.chunk_text).join('\n\n');
                
                // Combine RAG context with original evidence
                const enrichedEvidenceText = ragContext ? 
                    `RELEVANT CONTEXT:
${ragContext}

---

ORIGINAL EVIDENCE:
${allExtractedText}` : 
                    allExtractedText;
                
                // Run the competency analysis with enriched context
                const result = await gemini.runCompetencyAgent(
                    `${competency.name} - Task ${taskNumber}`, 
                    refreshedCase, 
                    oppProfile, 
                    cppProfile, 
                    enrichedEvidenceText, 
                    rubrics
                );
                
                allResults.push(result);
                console.log(`Completed analysis for competency: ${competency.name} for Task ${taskNumber}`);
            } catch (error) {
                console.error(`Failed to analyze competency ${competency.name} for Task ${taskNumber}:`, error);
                // Continue with other competencies even if one fails
            }
        }
    }

    const successfulResults = allResults.filter(r => r && r.Success);

    if (successfulResults.length === 0) {
        throw new Error("All competency analysis agents failed to produce a result.");
    }
    
    // Save all successful results to the database with proper field mapping
    const transformedResults = successfulResults.map(result => ({
        id: crypto.randomUUID(),
        case_id: result.CaseId,
        organization_id: result.OrganizationId,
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

    await updateCaseStatus(supabase, caseDetails.id, 'ConsolidatingResults', `${successfulResults.length} competencies successfully scored across 3 tasks.`);
    return successfulResults;
};

// =================================================================
// T6: Phase 5 - Report Generation
// =================================================================
const generateAndSaveReport = async (supabase: any, caseDetails: Case, results: CompetencyAgentResultDto[]) => {
    const reportDraft = await gemini.generateReportDraft(caseDetails, results);

    // Map competency results to the denormalized fields on the report table
    const competencyFields: { [key: string]: any } = {};
    results.forEach(res => {
        // Extract the base competency name (without task suffix)
        const baseCompetencyName = res.CompetencyName.replace(/ - Task \d+$/, '');
        const key = baseCompetencyName.toLowerCase().replace(/[^a-z0-9]+/g, '_');
        competencyFields[`${key}_concise_summary`] = res.ConciseSummary;
        competencyFields[`${key}_detailed_narrative`] = res.DetailedNarrative;
        competencyFields[`${key}_score`] = res.FinalScore;
    });

    const finalReportData: Partial<AssessmentReportDto> = {
        ...reportDraft,
        ...competencyFields,
        status: 'Draft',
        case_id: caseDetails.id,
        organization_id: caseDetails.organization_id,
    };

    const { error } = await supabase
        .from('assessment_reports')
        .upsert(finalReportData, { onConflict: 'case_id' });

    if (error) {
        throw new Error(`Failed to save final report: ${error.message}`);
    }
    
    await updateCaseStatus(supabase, caseDetails.id, 'ReportDrafted', 'Final report draft complete.');
};

/**
 * This function wraps the entire long-running analysis process.
 * It's called without 'await' to allow it to run in the background.
 */
async function orchestrateAnalysis(supabase: any, caseId: string) {
    try {
        await updateCaseStatus(supabase, caseId, 'Processing', 'Analysis pipeline started.');

        const [caseDetails, rubrics] = await Promise.all([
            fetchCaseWithDetails(supabase, caseId),
            fetchRubricData(supabase),
        ]);

        // Phase 1: ASR & Extraction
        await runTranscriptionAndExtraction(supabase, caseDetails);

        // Phase 2: Psychometric Interpretation
        const { oppProfile, cppProfile } = await runPsychometricInterpretation(caseDetails, rubrics);
        await updateCaseStatus(supabase, caseId, 'PsychometricAnalysisComplete', 'Psychometric profiles interpreted.');
        
        // Phase 3/4: Competency Analysis (now with task-specific analysis and RAG)
        const successfulResults = await runCompetencyAnalysis(supabase, caseDetails, oppProfile, cppProfile, rubrics);
        
        // Phase 5: Report Generation
        await generateAndSaveReport(supabase, caseDetails, successfulResults);

    } catch (error) {
        console.error(`CRITICAL ORCHESTRATION ERROR for case ${caseId}:`, error);
        await updateCaseStatus(supabase, caseId, 'Error', error.message);
    }
}


// =================================================================
// T2: Main Orchestrator Function (Edge Function Handler)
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
        await updateCaseStatus(supabaseClient, caseId, 'QueuedForProcessing', 'Analysis request received by orchestrator.');

        // --- FIRE AND FORGET ---
        // We do not 'await' this promise. We let it run in the background
        // while we return an immediate response to the client to prevent timeouts.
        orchestrateAnalysis(supabaseClient, caseId);
        
        return new Response(JSON.stringify({ success: true, message: 'Analysis has been queued.' }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 202, // 202 Accepted is the correct status code for this pattern.
        });

    } catch (error) {
        // This will only catch errors from the synchronous part (e.g., JSON parsing, initial status update).
        console.error(`ERROR starting orchestration for request:`, error);
        return new Response(JSON.stringify({ success: false, error: error.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500,
        });
    }
});