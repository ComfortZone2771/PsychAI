// supabase/functions/generate-programme-project-paragraph.ts

// FIX: Declare Deno to inform TypeScript about the Deno global namespace.
declare const Deno: any;

// This Edge Function generates DPSA SMS Programme & Project Management paragraphs

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.44.0';
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { generateProgrammeProjectManagementParagraph, validateProgrammeProjectData } from './_utils/programme_project_management_generator.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, accept',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

// Edge Function Handler
serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { 
      status: 204,
      headers: corsHeaders 
    });
  }

  try {
    const { candidateData } = await req.json();
    
    // Validate required fields
    if (!candidateData) {
      throw new Error("candidateData is required.");
    }
    
    // Validate candidate data structure
    try {
      validateProgrammeProjectData(candidateData);
    } catch (validationError) {
      throw new Error(`Invalid candidate data: ${validationError.message}`);
    }

    // Generate the paragraph
    const paragraph = generateProgrammeProjectManagementParagraph(candidateData);
    
    return new Response(JSON.stringify({ 
      success: true, 
      paragraph: paragraph 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error(`ERROR generating programme & project management paragraph:`, error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: error.message,
      paragraph: null
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});