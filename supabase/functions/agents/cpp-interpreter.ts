// supabase/functions/agents/cpp-interpreter.ts

// FIX: Declare Deno to inform TypeScript about the Deno global namespace.
declare const Deno: any;

// This Edge Function implements the Cpp Interpretation Agent as a data lookup service
// without LLM calls, as per the revised plan.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.44.0';
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, accept',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

interface CppInterpretationResult {
  success: boolean;
  cppScore: string;
  levelName: string;
  generalDescription: string;
  workEnvironmentCharacteristics?: string;
  typicalTimeHorizon?: string;
  potentialInsight?: string;
}

/**
 * Interprets CPP scores by looking up definitions in the database
 * This is a zero-cost data lookup service, not an LLM call
 */
async function interpretCppScore(supabase: any, cppScore: string): Promise<CppInterpretationResult> {
  console.log(`Interpreting CPP score: ${cppScore}`);
  
  try {
    // Parse the CPP score (e.g., "3/4" or just "3")
    const scoreParts = cppScore.split('/');
    const levelNumber = parseInt(scoreParts[0]);
    
    // Fetch the CPP level definition from the database
    const { data, error } = await supabase
      .from('cpp_level_definitions')
      .select('*')
      .eq('level_number', levelNumber)
      .single();
      
    if (error) {
      throw new Error(`Failed to fetch CPP definition: ${error.message}`);
    }
    
    if (!data) {
      throw new Error(`No CPP definition found for level ${levelNumber}`);
    }
    
    return {
      success: true,
      cppScore: cppScore,
      levelName: data.level_name,
      generalDescription: data.general_description_paragraph,
      workEnvironmentCharacteristics: data.work_environment_characteristics,
      typicalTimeHorizon: data.typical_time_horizon,
      potentialInsight: data.potential_insight // This would come from additional logic
    };
  } catch (error) {
    console.error(`Error interpreting CPP score ${cppScore}:`, error);
    return {
      success: false,
      cppScore: cppScore,
      levelName: '',
      generalDescription: '',
      potentialInsight: ''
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
    const { cppScore } = await req.json();
    if (!cppScore) throw new Error("cppScore is required.");

    const result = await interpretCppScore(supabaseClient, cppScore);
    
    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error(`ERROR in CPP interpretation:`, error);
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});