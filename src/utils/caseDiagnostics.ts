// src/utils/caseDiagnostics.ts

/**
 * Utility functions for diagnosing and fixing stuck cases
 */

import { supabase } from '../../services/supabaseClient';
import { CaseStatus } from '../../types';

/**
 * Diagnose a stuck case by checking its current status and related records
 */
export const diagnoseCase = async (caseId: string) => {
  try {
    // Check case status
    const { data: caseData, error: caseError } = await supabase
      .from('cases')
      .select('*')
      .eq('id', caseId)
      .single();

    if (caseError) {
      console.error('Error fetching case:', caseError);
      return { success: false, error: caseError.message };
    }

    // Check related records
    const [
      mediaRes,
      documentsRes,
      transcriptsRes,
      competencyRes,
      reportRes
    ] = await Promise.all([
      supabase.from('case_media').select('*').eq('case_id', caseId),
      supabase.from('documents').select('*').eq('case_id', caseId),
      supabase.from('transcripts').select('*').eq('case_id', caseId),
      supabase.from('competency_analysis_results').select('*').eq('case_id', caseId),
      supabase.from('assessment_reports').select('*').eq('case_id', caseId)
    ]);

    return {
      success: true,
      data: {
        case: caseData,
        media: mediaRes.data,
        documents: documentsRes.data,
        transcripts: transcriptsRes.data,
        competencyResults: competencyRes.data,
        report: reportRes.data,
        isStuck: [
          CaseStatus.QueuedForProcessing,
          CaseStatus.Processing,
          CaseStatus.PreprocessingComplete,
          CaseStatus.PsychometricAnalysisComplete,
          CaseStatus.ConsolidatingResults
        ].includes(caseData.status as CaseStatus)
      }
    };
  } catch (error) {
    console.error('Error diagnosing case:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Reset a stuck case to Intake status
 */
export const resetCaseStatus = async (caseId: string) => {
  try {
    const { error } = await supabase
      .from('cases')
      .update({ 
        status: CaseStatus.Intake,
        last_updated_at: new Date().toISOString()
      })
      .eq('id', caseId);

    if (error) {
      console.error('Error resetting case status:', error);
      return { success: false, error: error.message };
    }

    return { success: true, message: 'Case status reset to Intake' };
  } catch (error) {
    console.error('Error resetting case status:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Cancel polling for a case by updating its status to Error
 */
export const cancelCaseProcessing = async (caseId: string) => {
  try {
    const { error } = await supabase
      .from('cases')
      .update({ 
        status: CaseStatus.Error,
        last_updated_at: new Date().toISOString()
      })
      .eq('id', caseId);

    if (error) {
      console.error('Error canceling case processing:', error);
      return { success: false, error: error.message };
    }

    return { success: true, message: 'Case processing canceled' };
  } catch (error) {
    console.error('Error canceling case processing:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Manually trigger analysis for a case
 */
export const triggerCaseAnalysis = async (caseId: string) => {
  try {
    // First try the new Gemini-native assessment agent
    let { data, error } = await supabase.functions.invoke('gemini-assessment-agent', { body: { caseId } });
    
    // If the new function doesn't exist, fall back to the original
    if (error && error.message.includes('Function not found')) {
      console.log('Gemini-native agent not found, falling back to original start-analysis function');
      const result = await supabase.functions.invoke('start-analysis', { body: { caseId } });
      data = result.data;
      error = result.error;
    }
    
    if (error) throw error;
    
    return { 
      success: true, 
      message: data?.message || 'Analysis started successfully' 
    };
  } catch (error) {
    console.error('Error triggering case analysis:', error);
    return { 
      success: false, 
      error: error.message || 'Failed to start analysis' 
    };
  }
};