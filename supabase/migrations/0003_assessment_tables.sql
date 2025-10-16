-- Migration for Assessment Tables
-- This migration creates all the necessary tables for the Assessment Cases module

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Organizations table
CREATE TABLE IF NOT EXISTS public.organizations (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT organizations_pkey PRIMARY KEY (id)
);

-- Profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID NOT NULL,
    organization_id UUID NOT NULL,
    contact_email TEXT,
    full_name TEXT,
    last_login TIMESTAMPTZ,
    surname TEXT,
    location TEXT,
    bio TEXT,
    website TEXT,
    phone TEXT,
    avatar_url TEXT,
    CONSTRAINT profiles_pkey PRIMARY KEY (id),
    CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE,
    CONSTRAINT profiles_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id) ON DELETE CASCADE
);

-- Competencies table
CREATE TABLE IF NOT EXISTS public.competencies (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    name VARCHAR NOT NULL,
    description TEXT NOT NULL,
    CONSTRAINT competencies_pkey PRIMARY KEY (id)
);

-- Indicators table
CREATE TABLE IF NOT EXISTS public.indicators (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    competency_id UUID NOT NULL,
    name VARCHAR NOT NULL,
    low_performance_descriptor TEXT NOT NULL,
    high_performance_descriptor TEXT NOT NULL,
    sort_order INTEGER NOT NULL,
    CONSTRAINT indicators_pkey PRIMARY KEY (id),
    CONSTRAINT indicators_competency_id_fkey FOREIGN KEY (competency_id) REFERENCES public.competencies(id) ON DELETE CASCADE
);

-- CPP Level Definitions table
CREATE TABLE IF NOT EXISTS public.cpp_level_definitions (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    level_number INTEGER NOT NULL,
    level_name VARCHAR NOT NULL,
    general_description_paragraph TEXT NOT NULL,
    work_environment_characteristics TEXT,
    typical_time_horizon TEXT,
    CONSTRAINT cpp_level_definitions_pkey PRIMARY KEY (id)
);

-- OPP Leadership Style Definitions table
CREATE TABLE IF NOT EXISTS public.opp_leadership_style_definitions (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    style_name VARCHAR NOT NULL,
    general_description TEXT NOT NULL,
    core_focus VARCHAR,
    potential_strengths_summary TEXT,
    potential_challenges_summary TEXT,
    CONSTRAINT opp_leadership_style_definitions_pkey PRIMARY KEY (id)
);

-- Cases table
CREATE TABLE IF NOT EXISTS public.cases (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    user_id UUID NOT NULL,
    created_by_id UUID NOT NULL,
    candidate_name VARCHAR NOT NULL,
    candidate_pronoun TEXT NOT NULL,
    company VARCHAR NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    cpp_score TEXT NOT NULL,
    primary_opp_style TEXT NOT NULL,
    secondary_opp_styles TEXT[] NOT NULL,
    opp_team_roles TEXT[] NOT NULL,
    cpp_problem_solving_styles TEXT[] NOT NULL,
    opp_persuasiveness TEXT NOT NULL,
    opp_pragmatism TEXT NOT NULL,
    opp_optimism TEXT NOT NULL,
    opp_attention_to_detail TEXT NOT NULL,
    opp_rule_abiding TEXT NOT NULL,
    additional_observations TEXT,
    cpp_complexity_insight TEXT,
    thinking_style_notes TEXT,
    coping_style_notes TEXT,
    learning_potential TEXT NOT NULL,
    overall_psychometric_score DOUBLE PRECISION,
    status VARCHAR NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    medico_legal_details JSONB,
    medico_legal_report JSONB,
    CONSTRAINT cases_pkey PRIMARY KEY (id),
    CONSTRAINT cases_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id) ON DELETE CASCADE,
    CONSTRAINT cases_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE
);

-- Case Media table
CREATE TABLE IF NOT EXISTS public.case_media (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    case_id UUID NOT NULL,
    organization_id UUID NOT NULL,
    storage_path VARCHAR NOT NULL,
    original_file_name VARCHAR,
    content_type VARCHAR,
    file_size BIGINT NOT NULL,
    media_type VARCHAR NOT NULL,
    status VARCHAR NOT NULL,
    title VARCHAR,
    task_identifier VARCHAR,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    user_id UUID,
    CONSTRAINT case_media_pkey PRIMARY KEY (id),
    CONSTRAINT case_media_case_id_fkey FOREIGN KEY (case_id) REFERENCES public.cases(id) ON DELETE CASCADE,
    CONSTRAINT case_media_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id) ON DELETE CASCADE,
    CONSTRAINT case_media_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE SET NULL
);

-- Documents table
CREATE TABLE IF NOT EXISTS public.documents (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    case_id UUID NOT NULL,
    organization_id UUID NOT NULL,
    file_name VARCHAR,
    storage_path VARCHAR NOT NULL,
    content_type VARCHAR,
    file_size BIGINT NOT NULL,
    media_type VARCHAR NOT NULL,
    status VARCHAR NOT NULL,
    extracted_text TEXT,
    task_identifier VARCHAR,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    user_id UUID,
    CONSTRAINT documents_pkey PRIMARY KEY (id),
    CONSTRAINT documents_case_id_fkey FOREIGN KEY (case_id) REFERENCES public.cases(id) ON DELETE CASCADE,
    CONSTRAINT documents_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id) ON DELETE CASCADE,
    CONSTRAINT documents_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE SET NULL
);

-- Transcripts table
CREATE TABLE IF NOT EXISTS public.transcripts (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    case_media_id UUID NOT NULL,
    case_id UUID NOT NULL,
    content TEXT NOT NULL,
    segments_json JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT transcripts_pkey PRIMARY KEY (id),
    CONSTRAINT transcripts_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id) ON DELETE CASCADE,
    CONSTRAINT transcripts_case_media_id_fkey FOREIGN KEY (case_media_id) REFERENCES public.case_media(id) ON DELETE CASCADE,
    CONSTRAINT transcripts_case_id_fkey FOREIGN KEY (case_id) REFERENCES public.cases(id) ON DELETE CASCADE
);

-- Competency Analysis Results table
CREATE TABLE IF NOT EXISTS public.competency_analysis_results (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    case_id UUID NOT NULL,
    organization_id UUID NOT NULL,
    competency_name VARCHAR NOT NULL,
    task_number INTEGER,
    overall_score DOUBLE PRECISION,
    narrative_paragraph TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT competency_analysis_results_pkey PRIMARY KEY (id),
    CONSTRAINT competency_analysis_results_case_id_fkey FOREIGN KEY (case_id) REFERENCES public.cases(id) ON DELETE CASCADE,
    CONSTRAINT competency_analysis_results_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id) ON DELETE CASCADE
);

-- Indicator Score Items table
CREATE TABLE IF NOT EXISTS public.indicator_score_items (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    competency_analysis_result_id UUID NOT NULL,
    organization_id UUID NOT NULL,
    indicator_name VARCHAR NOT NULL,
    score DOUBLE PRECISION,
    evaluation TEXT,
    evidence_snippets_json JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT indicator_score_items_pkey PRIMARY KEY (id),
    CONSTRAINT indicator_score_items_competency_analysis_result_id_fkey FOREIGN KEY (competency_analysis_result_id) REFERENCES public.competency_analysis_results(id) ON DELETE CASCADE,
    CONSTRAINT indicator_score_items_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id) ON DELETE CASCADE
);

-- Assessment Reports table
CREATE TABLE IF NOT EXISTS public.assessment_reports (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    case_id UUID NOT NULL,
    organization_id UUID NOT NULL,
    overall_report_summary TEXT,
    quill_content_delta_json JSONB,
    strategic_capability_concise_summary TEXT,
    strategic_capability_score DOUBLE PRECISION,
    programme_project_management_concise_summary TEXT,
    programme_project_management_score DOUBLE PRECISION,
    change_management_concise_summary TEXT,
    change_management_score DOUBLE PRECISION,
    financial_management_concise_summary TEXT,
    financial_management_score DOUBLE PRECISION,
    people_management_concise_summary TEXT,
    people_management_score DOUBLE PRECISION,
    strengths_bullets TEXT[] NOT NULL,
    development_bullets TEXT[] NOT NULL,
    development_recommendations TEXT,
    strategic_capability_detailed_narrative TEXT,
    programme_project_management_detailed_narrative TEXT,
    change_management_detailed_narrative TEXT,
    financial_management_detailed_narrative TEXT,
    people_management_detailed_narrative TEXT,
    evidence_of_capabilities JSONB,
    status VARCHAR NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by_id UUID,
    last_updated_by_id UUID,
    finalized_by_id UUID,
    CONSTRAINT assessment_reports_pkey PRIMARY KEY (id),
    CONSTRAINT assessment_reports_case_id_fkey FOREIGN KEY (case_id) REFERENCES public.cases(id) ON DELETE CASCADE,
    CONSTRAINT assessment_reports_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id) ON DELETE CASCADE
);

-- Document Chunks table for RAG with vector embeddings
CREATE TABLE IF NOT EXISTS public.document_chunks (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL,
    case_id UUID NOT NULL,
    organization_id UUID NOT NULL,
    chunk_text TEXT NOT NULL,
    chunk_index INTEGER NOT NULL,
    embedding VECTOR(768), -- Gemini embeddings are 768 dimensions
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT document_chunks_pkey PRIMARY KEY (id),
    CONSTRAINT document_chunks_document_id_fkey FOREIGN KEY (document_id) REFERENCES public.documents(id) ON DELETE CASCADE,
    CONSTRAINT document_chunks_case_id_fkey FOREIGN KEY (case_id) REFERENCES public.cases(id) ON DELETE CASCADE,
    CONSTRAINT document_chunks_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id) ON DELETE CASCADE
);

-- Create index for vector similarity search
CREATE INDEX IF NOT EXISTS document_chunks_embedding_idx ON public.document_chunks USING hnsw (embedding vector_cosine_ops);

-- Create function for vector similarity search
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

-- DPSA Scoring Results table
CREATE TABLE IF NOT EXISTS public.dpsa_scoring_results (
    id UUID NOT NULL DEFAULT gen_random_uuid(),
    case_id UUID NOT NULL,
    competency_name VARCHAR NOT NULL,
    task_id INTEGER NOT NULL,
    raw_score DOUBLE PRECISION NOT NULL,
    dpsa_score DOUBLE PRECISION NOT NULL,
    scoring_details_json JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT dpsa_scoring_results_pkey PRIMARY KEY (id),
    CONSTRAINT dpsa_scoring_results_case_id_fkey FOREIGN KEY (case_id) REFERENCES public.cases(id) ON DELETE CASCADE
);

-- RLS Policies
-- Cases
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their organization's cases" ON public.cases
    FOR SELECT USING (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Users can insert cases for their organization" ON public.cases
    FOR INSERT WITH CHECK (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Users can update their organization's cases" ON public.cases
    FOR UPDATE USING (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));

-- Case Media
ALTER TABLE public.case_media ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their organization's case media" ON public.case_media
    FOR SELECT USING (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Users can insert case media for their organization" ON public.case_media
    FOR INSERT WITH CHECK (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Users can update their organization's case media" ON public.case_media
    FOR UPDATE USING (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));

-- Documents
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their organization's documents" ON public.documents
    FOR SELECT USING (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Users can insert documents for their organization" ON public.documents
    FOR INSERT WITH CHECK (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Users can update their organization's documents" ON public.documents
    FOR UPDATE USING (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));

-- Transcripts
ALTER TABLE public.transcripts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their organization's transcripts" ON public.transcripts
    FOR SELECT USING (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Users can insert transcripts for their organization" ON public.transcripts
    FOR INSERT WITH CHECK (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Users can update their organization's transcripts" ON public.transcripts
    FOR UPDATE USING (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));

-- Competency Analysis Results
ALTER TABLE public.competency_analysis_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their organization's competency analysis results" ON public.competency_analysis_results
    FOR SELECT USING (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Users can insert competency analysis results for their organization" ON public.competency_analysis_results
    FOR INSERT WITH CHECK (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));

-- Indicator Score Items
ALTER TABLE public.indicator_score_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their organization's indicator score items" ON public.indicator_score_items
    FOR SELECT USING (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Users can insert indicator score items for their organization" ON public.indicator_score_items
    FOR INSERT WITH CHECK (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));

-- Assessment Reports
ALTER TABLE public.assessment_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their organization's assessment reports" ON public.assessment_reports
    FOR SELECT USING (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Users can insert assessment reports for their organization" ON public.assessment_reports
    FOR INSERT WITH CHECK (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Users can update their organization's assessment reports" ON public.assessment_reports
    FOR UPDATE USING (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));

-- Document Chunks
ALTER TABLE public.document_chunks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their organization's document chunks" ON public.document_chunks
    FOR SELECT USING (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Users can insert document chunks for their organization" ON public.document_chunks
    FOR INSERT WITH CHECK (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Users can update their organization's document chunks" ON public.document_chunks
    FOR UPDATE USING (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));

-- DPSA Scoring Results
ALTER TABLE public.dpsa_scoring_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their organization's DPSA scoring results" ON public.dpsa_scoring_results
    FOR SELECT USING (EXISTS (SELECT 1 FROM public.cases WHERE id = case_id AND organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid())));
CREATE POLICY "Users can insert DPSA scoring results for their organization" ON public.dpsa_scoring_results
    FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.cases WHERE id = case_id AND organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid())));
CREATE POLICY "Users can update their organization's DPSA scoring results" ON public.dpsa_scoring_results
    FOR UPDATE USING (EXISTS (SELECT 1 FROM public.cases WHERE id = case_id AND organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid())));

-- Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their profile" ON public.profiles
    FOR SELECT USING (id = auth.uid());
CREATE POLICY "Users can update their profile" ON public.profiles
    FOR UPDATE USING (id = auth.uid());

-- Organizations
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their organization" ON public.organizations
    FOR SELECT USING (id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));