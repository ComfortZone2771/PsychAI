// components/CaseDiagnostics.tsx
import React, { useState } from 'react';
import { supabase, supabaseApi } from '../services/supabaseClient';
import { CaseStatus } from '../types';

interface CaseDiagnosticsProps {
  caseId: string;
  onRefresh: () => void;
}

const CaseDiagnostics: React.FC<CaseDiagnosticsProps> = ({ caseId, onRefresh }) => {
  const [diagnosis, setDiagnosis] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const diagnoseCase = async () => {
    setLoading(true);
    try {
      // Check case status
      const { data: caseData, error: caseError } = await supabaseApi
        .from('cases')
        .select('*')
        .eq('id', caseId)
        .single();

      if (caseError) {
        console.error('Error fetching case:', caseError);
        return;
      }

      // Check related records
      const [
        mediaRes,
        documentsRes,
        transcriptsRes,
        competencyRes,
        reportRes
      ] = await Promise.all([
        supabaseApi.from('case_media').select('*').eq('case_id', caseId),
        supabaseApi.from('documents').select('*').eq('case_id', caseId),
        supabaseApi.from('transcripts').select('*').eq('case_id', caseId),
        supabaseApi.from('competency_analysis_results').select('*').eq('case_id', caseId),
        supabaseApi.from('assessment_reports').select('*').eq('case_id', caseId)
      ]);

      setDiagnosis({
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
      });
    } catch (error) {
      console.error('Error diagnosing case:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetCaseStatus = async () => {
    setActionLoading(true);
    try {
      const { error } = await supabaseApi
        .from('cases')
        .update({ 
          status: CaseStatus.Intake,
          last_updated_at: new Date().toISOString()
        })
        .eq('id', caseId);

      if (error) {
        console.error('Error resetting case status:', error);
      } else {
        alert('Case status reset to Intake');
        onRefresh();
      }
    } catch (error) {
      console.error('Error resetting case status:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const cancelCaseProcessing = async () => {
    setActionLoading(true);
    try {
      const { error } = await supabaseApi
        .from('cases')
        .update({ 
          status: CaseStatus.Error,
          last_updated_at: new Date().toISOString()
        })
        .eq('id', caseId);

      if (error) {
        console.error('Error canceling case processing:', error);
      } else {
        alert('Case processing canceled');
        onRefresh();
      }
    } catch (error) {
      console.error('Error canceling case processing:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const triggerAnalysis = async () => {
    setActionLoading(true);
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
      
      alert(data?.message || 'Analysis started successfully');
      onRefresh();
    } catch (error) {
      console.error('Error triggering case analysis:', error);
      alert(`Failed to start analysis: ${error.message || 'Unknown error'}`);
    } finally {
      setActionLoading(false);
    }
  };

  if (!caseId) return null;

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
      <h3 className="text-lg font-semibold text-yellow-800 mb-2">Case Diagnostics</h3>
      <p className="text-sm text-yellow-700 mb-3">Case ID: {caseId}</p>
      
      <div className="flex flex-wrap gap-2 mb-3">
        <button 
          onClick={diagnoseCase}
          disabled={loading || actionLoading}
          className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
        >
          {loading ? 'Diagnosing...' : 'Diagnose Case'}
        </button>
        
        <button 
          onClick={resetCaseStatus}
          disabled={actionLoading}
          className="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
        >
          {actionLoading ? 'Resetting...' : 'Reset to Intake'}
        </button>
        
        <button 
          onClick={cancelCaseProcessing}
          disabled={actionLoading}
          className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50"
        >
          {actionLoading ? 'Canceling...' : 'Cancel Processing'}
        </button>
        
        <button 
          onClick={triggerAnalysis}
          disabled={actionLoading}
          className="px-3 py-1 text-sm bg-purple-500 text-white rounded hover:bg-purple-600 disabled:opacity-50"
        >
          {actionLoading ? 'Triggering...' : 'Trigger Analysis'}
        </button>
      </div>

      {diagnosis && (
        <div className="mt-3 text-sm">
          <div className="grid grid-cols-2 gap-2 mb-2">
            <div className="font-medium">Status:</div>
            <div className={diagnosis.isStuck ? 'text-red-600 font-bold' : 'text-green-600'}>
              {diagnosis.case.status} {diagnosis.isStuck ? '(STUCK)' : '(OK)'}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <div>Media Files:</div>
            <div>{diagnosis.media?.length || 0}</div>
            
            <div>Documents:</div>
            <div>{diagnosis.documents?.length || 0}</div>
            
            <div>Transcripts:</div>
            <div>{diagnosis.transcripts?.length || 0}</div>
            
            <div>Competency Results:</div>
            <div>{diagnosis.competencyResults?.length || 0}</div>
            
            <div>Reports:</div>
            <div>{diagnosis.report?.length || 0}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CaseDiagnostics;