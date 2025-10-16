// supabase/functions/agents/strategic-capability.ts

// FIX: Declare Deno to inform TypeScript about the Deno global namespace.
declare const Deno: any;

// This Edge Function implements the Strategic Capability Competency Agent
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
 * Analyzes the Strategic Capability competency using Gemini with RAG
 */
async function analyzeStrategicCapability(
  supabase: any, 
  caseId: string, 
  taskId: number,
  evidenceText: string,
  cppScore: string,
  oppStyles: { primary: string, secondary: string[] }
): Promise<CompetencyAnalysisResult> {
  console.log(`Analyzing Strategic Capability for case ${caseId}, task ${taskId}`);
  
  try {
    // Fetch rubric data for Strategic Capability
    const rubrics = await fetchRubricData(supabase);
    const strategicCapabilityRubric = rubrics.competencies.find(c => c.name.includes('Strategic'));
    
    if (!strategicCapabilityRubric) {
      throw new Error("Strategic Capability rubric not found");
    }
    
    // Generate embedding for the competency description to find relevant evidence
    const competencyQuery = `${strategicCapabilityRubric.name}: ${strategicCapabilityRubric.description}`;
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
      `${strategicCapabilityRubric.name} - Task ${taskId}`,
      enrichedEvidenceText,
      cppScore,
      oppStyles,
      strategicCapabilityRubric,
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
    console.error(`Error analyzing Strategic Capability for case ${caseId}, task ${taskId}:`, error);
    return {
      success: false,
      competencyName: 'Strategic Capability',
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

    const result = await analyzeStrategicCapability(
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
    console.error(`ERROR in Strategic Capability analysis:`, error);
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});