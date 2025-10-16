// components/hooks/useAssessmentCase.ts
import { useState, useCallback } from 'react';
import { supabase } from '../../services/supabaseClient';
import { Case, CaseStatus } from '../../types';

interface UseAssessmentCaseReturn {
  startAnalysis: (caseId: string) => Promise<void>;
  isStartingAnalysis: boolean;
  error: string | null;
}

/**
 * Custom hook for managing assessment case workflows
 * 
 * This hook handles the interaction with the Supabase Edge Functions
 * for starting the AI analysis process and managing the case status.
 */
export const useAssessmentCase = (): UseAssessmentCaseReturn => {
  const [isStartingAnalysis, setIsStartingAnalysis] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Starts the AI analysis process for a case
   * 
   * This function invokes the Gemini assessment agent Edge Function
   * and handles fallback to the original function if needed.
   */
  const startAnalysis = useCallback(async (caseId: string) => {
    setIsStartingAnalysis(true);
    setError(null);
    
    try {
      // First try the new Gemini-native assessment agent
      let { error } = await supabase.functions.invoke('gemini-assessment-agent', { body: { caseId } });
      
      // If the new function doesn't exist, fall back to the original
      if (error && error.message.includes('Function not found')) {
        console.log('Gemini-native agent not found, falling back to original start-analysis function');
        error = (await supabase.functions.invoke('start-analysis', { body: { caseId } })).error;
      }
      
      if (error) throw error;
    } catch (err) {
      console.error('Error starting analysis:', err);
      setError(err.message || 'Failed to start analysis');
    } finally {
      setIsStartingAnalysis(false);
    }
  }, []);

  return {
    startAnalysis,
    isStartingAnalysis,
    error
  };
};