// supabase/functions/_utils/db.ts

import { FullRubricData } from './types.ts';

/**
 * Fetches all the necessary rubric and definition data from the database
 * to be used as context for the Gemini models. This acts as the "Retrieval"
 * part of the RAG pattern.
 * @param supabase - The Supabase client instance.
 * @returns An object containing all rubric data.
 */
export async function fetchRubricData(supabase: any): Promise<FullRubricData> {
    console.log("Fetching all rubric and definition data...");

    const [
        competenciesRes,
        indicatorsRes,
        oppDefinitionsRes,
        cppDefinitionsRes
    ] = await Promise.all([
        supabase.from('competencies').select('*'),
        supabase.from('indicators').select('*'),
        supabase.from('opp_leadership_style_definitions').select('*'),
        supabase.from('cpp_level_definitions').select('*')
    ]);

    if (competenciesRes.error) throw new Error(`Failed to fetch competencies: ${competenciesRes.error.message}`);
    if (indicatorsRes.error) throw new Error(`Failed to fetch indicators: ${indicatorsRes.error.message}`);
    if (oppDefinitionsRes.error) throw new Error(`Failed to fetch OPP definitions: ${oppDefinitionsRes.error.message}`);
    if (cppDefinitionsRes.error) throw new Error(`Failed to fetch CPP definitions: ${cppDefinitionsRes.error.message}`);

    // Group indicators by competency
    const indicatorsByCompetency = (indicatorsRes.data || []).reduce((acc: any, indicator: any) => {
        if (!acc[indicator.competency_id]) {
            acc[indicator.competency_id] = [];
        }
        acc[indicator.competency_id].push({
            name: indicator.name,
            description: indicator.low_performance_descriptor + ' to ' + indicator.high_performance_descriptor,
            scoring_guide: {} // In a real implementation, this would contain scoring guide data
        });
        return acc;
    }, {});

    // Transform competencies to include their indicators
    const competencies = (competenciesRes.data || []).map((comp: any) => ({
        name: comp.name,
        description: comp.description,
        indicators: indicatorsByCompetency[comp.id] || [],
    }));

    return {
        competencies,
        oppDefinitions: oppDefinitionsRes.data || [],
        cppDefinitions: cppDefinitionsRes.data || [],
    };
}

/**
 * Performs vector similarity search to find relevant document chunks for RAG
 * @param supabase - The Supabase client instance
 * @param queryEmbedding - The embedding vector for the query
 * @param caseId - The case ID to filter chunks
 * @param limit - The maximum number of chunks to return
 * @returns Array of relevant document chunks
 */
export async function searchDocumentChunks(supabase: any, queryEmbedding: number[], caseId: string, limit: number = 5) {
    console.log(`Performing vector search for case ${caseId} with ${queryEmbedding.length}-dimension embedding`);
    
    const { data, error } = await supabase.rpc('match_document_chunks', {
        query_embedding: queryEmbedding,
        case_id: caseId,
        match_threshold: 0.7, // Minimum similarity threshold
        match_count: limit
    });
    
    if (error) {
        console.error(`Error performing vector search: ${error.message}`);
        throw new Error(`Vector search failed: ${error.message}`);
    }
    
    return data || [];
}

/**
 * Creates a PostgreSQL function for vector similarity search
 * This should be run as part of the database migration
 */
export const MATCH_DOCUMENT_CHUNKS_FUNCTION = `
CREATE OR REPLACE FUNCTION match_document_chunks(
    query_embedding VECTOR(768),
    case_id UUID,
    match_threshold FLOAT DEFAULT 0.7,
    match_count INT DEFAULT 5
)
RETURNS TABLE (
    id UUID,
    document_id UUID,
    chunk_text TEXT,
    chunk_index INTEGER,
    similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        dc.id,
        dc.document_id,
        dc.chunk_text,
        dc.chunk_index,
        1 - (dc.embedding <=> query_embedding) AS similarity
    FROM document_chunks dc
    WHERE dc.case_id = match_document_chunks.case_id
    AND 1 - (dc.embedding <=> query_embedding) >= match_threshold
    ORDER BY dc.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;
`;