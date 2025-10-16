// supabase/functions/agents/financial-management.ts

// FIX: Declare Deno to inform TypeScript about the Deno global namespace.
declare const Deno: any;

// This Edge Function implements the Financial Management Competency Agent
// using Gemini RAG/Analysis with JSON schema output

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.44.0';
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { fetchRubricData, searchDocumentChunks } from '../_utils/db.ts';
import * as gemini from '../_utils/gemini.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, accept',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

interface CompetencyAnalysisResult {
  success: boolean;
  competencyName: string;
  caseId: string;
  taskId: number;
  indicatorScores: Array<{
    indicator: string;
    score: number;
    evidence: string;
  }>;
  synthesizedNarrative: string;
  finalScore: number;
}

/**
 * Analyzes the Financial Management competency using Gemini with RAG
 */
async function analyzeFinancialManagement(
  supabase: any, 
  caseId: string, 
  taskId: number,
  evidenceText: string,
  cppScore: string,
  oppStyles: { primary: string, secondary: string[] }
): Promise<CompetencyAnalysisResult> {
  console.log(`Analyzing Financial Management for case ${caseId}, task ${taskId}`);
  
  try {
    // Fetch rubric data for Financial Management
    const rubrics = await fetchRubricData(supabase);
    const financialManagementRubric = rubrics.competencies.find(c => c.name.includes('Financial'));
    
    if (!financialManagementRubric) {
      throw new Error("Financial Management rubric not found");
    }
    
    // Generate embedding for the competency description to find relevant evidence
    const competencyQuery = `${financialManagementRubric.name}: ${financialManagementRubric.description}`;
    const queryEmbedding = await gemini.generateEmbedding(competencyQuery);
    
    // Perform vector search to find relevant document chunks
    const relevantChunks = await searchDocumentChunks(supabase, queryEmbedding, caseId, 3);
    
    // Create context from relevant chunks
    const ragContext = relevantChunks.map(chunk => chunk.chunk_text).join('\n\n');
    
    // Combine RAG context with original evidence
    const enrichedEvidenceText = ragContext ? 
      `RELEVANT CONTEXT:
${ragContext}

---

ORIGINAL EVIDENCE:
${evidenceText}` : 
      evidenceText;
    
    // Analyze competency with enriched context
    const result = await gemini.analyzeCompetency(
      `${financialManagementRubric.name} - Task ${taskId}`,
      enrichedEvidenceText,
      cppScore,
      oppStyles,
      financialManagementRubric,
      taskId
    );
    
    return {
      success: true,
      competencyName: result.competencyName,
      caseId: caseId,
      taskId: taskId,
      indicatorScores: result.indicatorScores,
      synthesizedNarrative: result.synthesizedNarrative,
      finalScore: result.finalScore
    };
  } catch (error) {
    console.error(`Error analyzing Financial Management for case ${caseId}, task ${taskId}:`, error);
    return {
      success: false,
      competencyName: 'Financial Management',
      caseId: caseId,
      taskId: taskId,
      indicatorScores: [],
      synthesizedNarrative: '',
      finalScore: 0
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
    const { caseId, taskId, evidenceText, cppScore, oppStyles } = await req.json();
    if (!caseId || !taskId || !evidenceText) throw new Error("caseId, taskId, and evidenceText are required.");

    const result = await analyzeFinancialManagement(
      supabaseClient, 
      caseId, 
      taskId, 
      evidenceText, 
      cppScore, 
      oppStyles
    );
    
    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error(`ERROR in Financial Management analysis:`, error);
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});