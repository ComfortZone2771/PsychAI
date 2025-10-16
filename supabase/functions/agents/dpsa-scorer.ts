// supabase/functions/agents/dpsa-scorer.ts

// FIX: Declare Deno to inform TypeScript about the Deno global namespace.
declare const Deno: any;

// This Edge Function implements the DPSA Scoring Agent
// using rules-based mathematical scoring without LLM calls

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.44.0';
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, accept',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

interface DpsaScoringResult {
  success: boolean;
  caseId: string;
  competencyName: string;
  taskId: number;
  rawScore: number;
  dpsaScore: number;
  scoringDetails: Array<{
    indicator: string;
    rawScore: number;
    weight: number;
    weightedScore: number;
  }>;
}

/**
 * Calculates DPSA scores using rules-based mathematical scoring
 * This is a zero-cost calculation service, not an LLM call
 */
async function calculateDpsaScore(
  supabase: any,
  caseId: string,
  competencyName: string,
  taskId: number,
  indicatorScores: Array<{ indicator: string; score: number; weight?: number; }>
): Promise<DpsaScoringResult> {
  console.log(`Calculating DPSA score for ${competencyName}, task ${taskId} in case ${caseId}`);
  
  try {
    // Apply default weights if not provided (equal weighting)
    const weightedScores = indicatorScores.map(item => {
      const weight = item.weight || (1 / indicatorScores.length);
      const weightedScore = item.score * weight;
      return {
        indicator: item.indicator,
        rawScore: item.score,
        weight: weight,
        weightedScore: weightedScore
      };
    });
    
    // Calculate final DPSA score as weighted average
    const totalWeightedScore = weightedScores.reduce((sum, item) => sum + item.weightedScore, 0);
    const totalWeight = weightedScores.reduce((sum, item) => sum + item.weight, 0);
    const dpsaScore = totalWeight > 0 ? totalWeightedScore / totalWeight : 0;
    
    // Round to one decimal place
    const roundedDpsaScore = Math.round(dpsaScore * 10) / 10;
    
    // Save scoring results to database
    const scoringResult = {
      case_id: caseId,
      competency_name: competencyName,
      task_id: taskId,
      raw_score: dpsaScore,
      dpsa_score: roundedDpsaScore,
      scoring_details_json: weightedScores,
      created_at: new Date().toISOString(),
      last_updated_at: new Date().toISOString()
    };
    
    const { error: insertError } = await supabase
      .from('dpsa_scoring_results')
      .insert(scoringResult);
      
    if (insertError) {
      throw new Error(`Failed to save DPSA scoring result: ${insertError.message}`);
    }
    
    return {
      success: true,
      caseId: caseId,
      competencyName: competencyName,
      taskId: taskId,
      rawScore: dpsaScore,
      dpsaScore: roundedDpsaScore,
      scoringDetails: weightedScores
    };
  } catch (error) {
    console.error(`Error calculating DPSA score for ${competencyName}, task ${taskId} in case ${caseId}:`, error);
    return {
      success: false,
      caseId: caseId,
      competencyName: competencyName,
      taskId: taskId,
      rawScore: 0,
      dpsaScore: 0,
      scoringDetails: []
    };
  }
}

// Edge Function Handler
serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { 
      status: 204,
      headers: corsHeaders 
    });
  }

  const supabaseClient = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
  );
  
  try {
    const { caseId, competencyName, taskId, indicatorScores } = await req.json();
    if (!caseId || !competencyName || !taskId || !indicatorScores) {
      throw new Error("caseId, competencyName, taskId, and indicatorScores are required.");
    }

    const result = await calculateDpsaScore(
      supabaseClient, 
      caseId, 
      competencyName, 
      taskId, 
      indicatorScores
    );
    
    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error(`ERROR in DPSA scoring:`, error);
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});