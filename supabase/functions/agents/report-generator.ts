// supabase/functions/agents/report-generator.ts

// FIX: Declare Deno to inform TypeScript about the Deno global namespace.
declare const Deno: any;

// This Edge Function implements the Report Generation Agent
// using Gemini with JSON schema output for narrative generation

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.44.0';
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import * as gemini from '../_utils/gemini.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, accept',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

interface ReportGenerationResult {
  success: boolean;
  caseId: string;
  overallSummary: string;
  strengths: string[];
  developmentAreas: string[];
  recommendations: string[];
}

/**
 * Generates a final report using Gemini with JSON schema output
 */
async function generateReport(
  supabase: any,
  caseId: string,
  competencyResults: any[]
): Promise<ReportGenerationResult> {
  console.log(`Generating report for case ${caseId}`);
  
  try {
    // Extract narratives and scores from competency results
    const narratives = competencyResults.map(result => result.synthesizedNarrative);
    const competencyScores = competencyResults.map(result => result.finalScore);
    
    // Generate the final draft report
    const draftReport = await gemini.generateDraftReport(narratives, competencyScores);
    
    // Save the report to the database
    const finalReportData = {
      case_id: caseId,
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
    
    return {
      success: true,
      caseId: caseId,
      overallSummary: draftReport.overallSummary,
      strengths: draftReport.areasOfStrength,
      developmentAreas: draftReport.areasOfDevelopment,
      recommendations: draftReport.recommendations
    };
  } catch (error) {
    console.error(`Error generating report for case ${caseId}:`, error);
    return {
      success: false,
      caseId: caseId,
      overallSummary: '',
      strengths: [],
      developmentAreas: [],
      recommendations: []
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
    const { caseId, competencyResults } = await req.json();
    if (!caseId || !competencyResults) throw new Error("caseId and competencyResults are required.");

    const result = await generateReport(supabaseClient, caseId, competencyResults);
    
    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error(`ERROR in report generation:`, error);
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});