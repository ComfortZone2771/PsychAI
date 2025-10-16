-- Setup script for missing organizations and profiles tables
-- This script will create the tables if they don't exist, enable RLS, and set up all necessary policies

-- Create organizations table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.organizations (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    name character varying NOT NULL,
    created_at timestamp with time zone NOT NULL DEFAULT NOW(),
    updated_at timestamp with time zone NOT NULL DEFAULT NOW(),
    CONSTRAINT organizations_pkey PRIMARY KEY (id)
);

-- Create profiles table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.profiles (
    id uuid NOT NULL,
    organization_id uuid,
    first_name character varying,
    last_name character varying,
    email character varying,
    avatar_url character varying,
    created_at timestamp with time zone NOT NULL DEFAULT NOW(),
    updated_at timestamp with time zone NOT NULL DEFAULT NOW(),
    CONSTRAINT profiles_pkey PRIMARY KEY (id),
    CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE,
    CONSTRAINT profiles_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES public.organizations(id)
);

-- Enable Row Level Security
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create function to get the organization_id for the current user
CREATE OR REPLACE FUNCTION get_my_organization_id()
RETURNS UUID AS $$
DECLARE
    org_id UUID;
BEGIN
    SELECT organization_id INTO org_id
    FROM public.profiles
    WHERE id = auth.uid()
    LIMIT 1;
    RETURN org_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to update updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create function to automatically create a profile when a user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    -- Create a default organization if none exists
    INSERT INTO public.organizations (name)
    SELECT 'Default Organization'
    WHERE NOT EXISTS (SELECT 1 FROM public.organizations);
    
    -- Create a profile for the new user
    INSERT INTO public.profiles (id, email, organization_id)
    VALUES (
        NEW.id, 
        NEW.email, 
        (SELECT id FROM public.organizations LIMIT 1)
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers for updating timestamps
DROP TRIGGER IF EXISTS update_organizations_updated_at ON public.organizations;
CREATE TRIGGER update_organizations_updated_at 
BEFORE UPDATE ON public.organizations 
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
CREATE TRIGGER update_profiles_updated_at 
BEFORE UPDATE ON public.profiles 
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();

-- Create trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Insert a default organization if none exists
INSERT INTO public.organizations (name) 
SELECT 'Default Organization' 
WHERE NOT EXISTS (SELECT 1 FROM public.organizations);

-- =================================================================
-- APPLY RLS POLICIES
-- =================================================================

-- Profiles policies
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile" ON public.profiles
FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile" ON public.profiles
FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile" ON public.profiles
FOR INSERT WITH CHECK (auth.uid() = id);

-- Organizations policies
DROP POLICY IF EXISTS "Users can view their own organization" ON public.organizations;
CREATE POLICY "Users can view their own organization" ON public.organizations
FOR SELECT USING (id = get_my_organization_id());

-- Core transactional tables policies
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage cases in their organization" ON public.cases;
CREATE POLICY "Users can manage cases in their organization" ON public.cases
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.case_media ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage case_media in their organization" ON public.case_media;
CREATE POLICY "Users can manage case_media in their organization" ON public.case_media
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage documents in their organization" ON public.documents;
CREATE POLICY "Users can manage documents in their organization" ON public.documents
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.transcripts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage transcripts in their organization" ON public.transcripts;
CREATE POLICY "Users can manage transcripts in their organization" ON public.transcripts
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

-- AI/Analysis tables policies
ALTER TABLE public.assessment_reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage reports in their organization" ON public.assessment_reports;
CREATE POLICY "Users can manage reports in their organization" ON public.assessment_reports
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.competency_analysis_results ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage competency results in their org" ON public.competency_analysis_results;
CREATE POLICY "Users can manage competency results in their org" ON public.competency_analysis_results
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.indicator_score_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage indicator scores in their org" ON public.indicator_score_items;
CREATE POLICY "Users can manage indicator scores in their org" ON public.indicator_score_items
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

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

-- RLS Policies for new tables
ALTER TABLE public.document_chunks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage document chunks in their org" ON public.document_chunks;
CREATE POLICY "Users can manage document chunks in their org" ON public.document_chunks
FOR ALL USING (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()))
WITH CHECK (organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid()));
ALTER TABLE public.document_chunks FORCE ROW LEVEL SECURITY;

ALTER TABLE public.dpsa_scoring_results ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage DPSA scoring results in their org" ON public.dpsa_scoring_results;
CREATE POLICY "Users can manage DPSA scoring results in their org" ON public.dpsa_scoring_results
FOR ALL USING (EXISTS (SELECT 1 FROM public.cases WHERE id = case_id AND organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid())))
WITH CHECK (EXISTS (SELECT 1 FROM public.cases WHERE id = case_id AND organization_id = (SELECT organization_id FROM public.profiles WHERE id = auth.uid())));
ALTER TABLE public.dpsa_scoring_results FORCE ROW LEVEL SECURITY;

-- Force RLS on all tables
ALTER TABLE public.organizations FORCE ROW LEVEL SECURITY;
ALTER TABLE public.profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE public.cases FORCE ROW LEVEL SECURITY;
ALTER TABLE public.case_media FORCE ROW LEVEL SECURITY;
ALTER TABLE public.documents FORCE ROW LEVEL SECURITY;
ALTER TABLE public.transcripts FORCE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_reports FORCE ROW LEVEL SECURITY;
ALTER TABLE public.competency_analysis_results FORCE ROW LEVEL SECURITY;
ALTER TABLE public.indicator_score_items FORCE ROW LEVEL SECURITY;
ALTER TABLE public.document_chunks FORCE ROW LEVEL SECURITY;
ALTER TABLE public.competency_overall_results FORCE ROW LEVEL SECURITY;