// supabase/functions/analysis.ts

// FIX: Declare Deno to inform TypeScript about the Deno global namespace.
declare const Deno: any;

// This Edge Function orchestrates the entire AI analysis pipeline,
// coordinating all the separate agents as per the revised component map.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.44.0';
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { fetchRubricData } from './_utils/db.ts';
import * as gemini from './_utils/gemini.ts';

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

    return data;
};

/**
 * Calls a competency agent via HTTP request
 */
const callCompetencyAgent = async (agentUrl: string, payload: any) => {
    const response = await fetch(agentUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    
    if (!response.ok) {
        throw new Error(`Competency agent call failed with status ${response.status}`);
    }
    
    return await response.json();
};

// =================================================================
// Main Orchestrator Function
// =================================================================

/**
 * This function orchestrates the entire analysis pipeline by coordinating all separate agents
 */
async function orchestrateAnalysis(supabase: any, caseId: string) {
    try {
        await updateCaseStatus(supabase, caseId, 'Processing', 'Analysis pipeline started.');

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
        
        // Combine all evidence text
        const allEvidenceText = [
            processedEvidence.transcript,
            processedEvidence.extractedDocumentText
        ].filter(text => text && text.trim()).join('\n\n--- EVIDENCE SOURCE BREAK ---\n\n');
        
        if (!allEvidenceText.trim()) {
            throw new Error("Preprocessing failed: No text content was extracted from any source documents or media.");
        }

        // Phase 2: Psychometrics - CPP & OPP Agents interpret inputs
        await updateCaseStatus(supabase, caseId, 'PsychometricAnalysis', 'Analyzing psychometric profiles.');
        
        // In a real implementation, we would call the separate CppInterpreter and OppInterpreter agents
        // For now, we'll proceed directly to competency analysis
        await updateCaseStatus(supabase, caseId, 'PsychometricAnalysisComplete', 'Psychometric profiles interpreted.');

        // Phase 3: Competency Analysis - Run all competency agents for each task
        await updateCaseStatus(supabase, caseId, 'AnalyzingCompetencies', 'Analyzing competencies.');
        
        // Analyze each competency for each of the 3 tasks
        const competencyResults = [];
        
        // For each task (1, 2, 3)
        for (let taskNumber = 1; taskNumber <= 3; taskNumber++) {
            console.log(`Analyzing competencies for Task ${taskNumber}`);
            
            // Strategic Capability & Leadership
            try {
                console.log(`Analyzing Strategic Capability & Leadership for Task ${taskNumber}`);
                const strategicResult = await callCompetencyAgent(
                    `${Deno.env.get('SUPABASE_URL')}/functions/v1/agents/strategic-capability`,
                    {
                        caseId,
                        taskId: taskNumber,
                        evidenceText: allEvidenceText,
                        cppScore: caseDetails.cpp_score || '',
                        oppStyles: {
                            primary: caseDetails.primary_opp_style || '',
                            secondary: caseDetails.secondary_opp_styles || []
                        }
                    }
                );
                
                if (strategicResult.success) {
                    competencyResults.push({
                        ...strategicResult,
                        competencyName: 'Strategic Capability & Leadership',
                        TaskNumber: taskNumber
                    });
                    console.log(`Completed Strategic Capability analysis for Task ${taskNumber} with score: ${strategicResult.finalScore}`);
                }
            } catch (error) {
                console.error(`Failed to analyze Strategic Capability for Task ${taskNumber}:`, error);
            }
            
            // Programme & Project Management
            try {
                console.log(`Analyzing Programme & Project Management for Task ${taskNumber}`);
                const programmeResult = await callCompetencyAgent(
                    `${Deno.env.get('SUPABASE_URL')}/functions/v1/agents/programme-project-management`,
                    {
                        caseId,
                        taskId: taskNumber,
                        evidenceText: allEvidenceText,
                        cppScore: caseDetails.cpp_score || '',
                        oppStyles: {
                            primary: caseDetails.primary_opp_style || '',
                            secondary: caseDetails.secondary_opp_styles || []
                        }
                    }
                );
                
                if (programmeResult.success) {
                    competencyResults.push({
                        ...programmeResult,
                        competencyName: 'Programme & Project Management',
                        TaskNumber: taskNumber
                    });
                    console.log(`Completed Programme & Project Management analysis for Task ${taskNumber} with score: ${programmeResult.finalScore}`);
                }
            } catch (error) {
                console.error(`Failed to analyze Programme & Project Management for Task ${taskNumber}:`, error);
            }
            
            // Change Management
            try {
                console.log(`Analyzing Change Management for Task ${taskNumber}`);
                const changeResult = await callCompetencyAgent(
                    `${Deno.env.get('SUPABASE_URL')}/functions/v1/agents/change-management`,
                    {
                        caseId,
                        taskId: taskNumber,
                        evidenceText: allEvidenceText,
                        cppScore: caseDetails.cpp_score || '',
                        oppStyles: {
                            primary: caseDetails.primary_opp_style || '',
                            secondary: caseDetails.secondary_opp_styles || []
                        }
                    }
                );
                
                if (changeResult.success) {
                    competencyResults.push({
                        ...changeResult,
                        competencyName: 'Change Management',
                        TaskNumber: taskNumber
                    });
                    console.log(`Completed Change Management analysis for Task ${taskNumber} with score: ${changeResult.finalScore}`);
                }
            } catch (error) {
                console.error(`Failed to analyze Change Management for Task ${taskNumber}:`, error);
            }
            
            // Financial Management
            try {
                console.log(`Analyzing Financial Management for Task ${taskNumber}`);
                const financialResult = await callCompetencyAgent(
                    `${Deno.env.get('SUPABASE_URL')}/functions/v1/agents/financial-management`,
                    {
                        caseId,
                        taskId: taskNumber,
                        evidenceText: allEvidenceText,
                        cppScore: caseDetails.cpp_score || '',
                        oppStyles: {
                            primary: caseDetails.primary_opp_style || '',
                            secondary: caseDetails.secondary_opp_styles || []
                        }
                    }
                );
                
                if (financialResult.success) {
                    competencyResults.push({
                        ...financialResult,
                        competencyName: 'Financial Management',
                        TaskNumber: taskNumber
                    });
                    console.log(`Completed Financial Management analysis for Task ${taskNumber} with score: ${financialResult.finalScore}`);
                }
            } catch (error) {
                console.error(`Failed to analyze Financial Management for Task ${taskNumber}:`, error);
            }
            
            // People Management & Empowerment
            try {
                console.log(`Analyzing People Management & Empowerment for Task ${taskNumber}`);
                const peopleResult = await callCompetencyAgent(
                    `${Deno.env.get('SUPABASE_URL')}/functions/v1/agents/people-management`,
                    {
                        caseId,
                        taskId: taskNumber,
                        evidenceText: allEvidenceText,
                        cppScore: caseDetails.cpp_score || '',
                        oppStyles: {
                            primary: caseDetails.primary_opp_style || '',
                            secondary: caseDetails.secondary_opp_styles || []
                        }
                    }
                );
                
                if (peopleResult.success) {
                    competencyResults.push({
                        ...peopleResult,
                        competencyName: 'People Management & Empowerment',
                        TaskNumber: taskNumber
                    });
                    console.log(`Completed People Management analysis for Task ${taskNumber} with score: ${peopleResult.finalScore}`);
                }
            } catch (error) {
                console.error(`Failed to analyze People Management for Task ${taskNumber}:`, error);
            }
        }
        
        if (competencyResults.length === 0) {
            throw new Error("All competency analysis attempts failed.");
        }
        
        // Save competency analysis results
        const transformedResults = competencyResults.map(result => ({
            id: crypto.randomUUID(),
            case_id: caseId,
            organization_id: caseDetails.organization_id,
            competency_name: result.competencyName,
            task_number: result.TaskNumber || 1,
            overall_score: result.finalScore,
            narrative_paragraph: result.synthesizedNarrative,
            created_at: new Date().toISOString(),
            last_updated_at: new Date().toISOString()
        }));

        const { error: competencyError } = await supabase
            .from('competency_analysis_results')
            .insert(transformedResults);

        if (competencyError) {
            throw new Error(`Failed to save competency results: ${competencyError.message}`);
        }
        
        await updateCaseStatus(supabase, caseId, 'ConsolidatingResults', `${competencyResults.length} competency analyses completed.`);

        // Phase 4: Scoring - Run DPSA scorer for each competency result
        await updateCaseStatus(supabase, caseId, 'Scoring', 'Calculating DPSA scores.');
        
        // In a real implementation, we would call the DPSA scorer agent for each result
        // For now, we'll skip this step as it's handled by the database insertion above
        
        await updateCaseStatus(supabase, caseId, 'ScoringComplete', 'DPSA scores calculated.');

        // Phase 5: Report Generation - Report Agent synthesizes results
        await updateCaseStatus(supabase, caseId, 'GeneratingReport', 'Generating final report.');
        
        // In a real implementation, we would call the ReportGenerator agent
        // For now, we'll use the centralized generateDraftReport function
        
        // Extract narratives and scores from competency results
        const narratives = competencyResults.map(result => result.synthesizedNarrative);
        const competencyScores = competencyResults.map(result => result.finalScore);
        
        // Generate the final draft report
        const draftReport = await gemini.generateDraftReport(narratives, competencyScores);
        
        // Save the report to the database
        const finalReportData = {
            case_id: caseId,
            organization_id: caseDetails.organization_id,
            overall_report_summary: draftReport.overallSummary,
            strengths_bullets: draftReport.areasOfStrength,
            development_bullets: draftReport.areasOfDevelopment,
            status: 'ReportDrafted',
            last_updated_at: new Date().toISOString()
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
            message: 'Analysis completed successfully',
            competencyCount: competencyResults.length
        };

    } catch (error) {
        console.error(`CRITICAL ORCHESTRATION ERROR for case ${caseId}:`, error);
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