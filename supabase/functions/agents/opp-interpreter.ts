// supabase/functions/agents/opp-interpreter.ts

// FIX: Declare Deno to inform TypeScript about the Deno global namespace.
declare const Deno: any;

// This Edge Function implements the OPP Interpretation Agent as a data lookup service
// without LLM calls, as per the revised plan.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.44.0';
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, accept',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

interface OppInterpretationResult {
  success: boolean;
  primaryStyle: string;
  generalDescription: string;
  coreFocus?: string;
  potentialStrengthsSummary?: string;
  potentialChallengesSummary?: string;
  dimensionInterpretations?: Array<{
    dimension: string;
    rating: string;
    interpretation: string;
  }>;
}

/**
 * Interprets OPP styles by looking up definitions in the database
 * This is a zero-cost data lookup service, not an LLM call
 */
async function interpretOppStyle(supabase: any, primaryStyle: string, dimensionRatings?: Record<string, string>): Promise<OppInterpretationResult> {
  console.log(`Interpreting OPP style: ${primaryStyle}`);
  
  try {
    // Fetch the OPP leadership style definition from the database
    const { data, error } = await supabase
      .from('opp_leadership_style_definitions')
      .select('*')
      .eq('style_name', primaryStyle)
      .single();
      
    if (error) {
      throw new Error(`Failed to fetch OPP definition: ${error.message}`);
    }
    
    if (!data) {
      throw new Error(`No OPP definition found for style ${primaryStyle}`);
    }
    
    // Process dimension ratings if provided
    const dimensionInterpretations = [];
    if (dimensionRatings) {
      for (const [dimension, rating] of Object.entries(dimensionRatings)) {
        // In a real implementation, you would have dimension-specific interpretation logic
        // This is a simplified version
        dimensionInterpretations.push({
          dimension,
          rating,
          interpretation: `Dimension ${dimension} rated at level ${rating}.`
        });
      }
    }
    
    return {
      success: true,
      primaryStyle: primaryStyle,
      generalDescription: data.general_description,
      coreFocus: data.core_focus,
      potentialStrengthsSummary: data.potential_strengths_summary,
      potentialChallengesSummary: data.potential_challenges_summary,
      dimensionInterpretations
    };
  } catch (error) {
    console.error(`Error interpreting OPP style ${primaryStyle}:`, error);
    return {
      success: false,
      primaryStyle: primaryStyle,
      generalDescription: '',
      dimensionInterpretations: []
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
    const { primaryStyle, dimensionRatings } = await req.json();
    if (!primaryStyle) throw new Error("primaryStyle is required.");

    const result = await interpretOppStyle(supabaseClient, primaryStyle, dimensionRatings);
    
    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error(`ERROR in OPP interpretation:`, error);
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});