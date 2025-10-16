-- Check if organizations table exists, if not create it
CREATE TABLE IF NOT EXISTS public.organizations (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    name character varying NOT NULL,
    created_at timestamp with time zone NOT NULL DEFAULT NOW(),
    updated_at timestamp with time zone NOT NULL DEFAULT NOW(),
    CONSTRAINT organizations_pkey PRIMARY KEY (id)
);

-- Check if profiles table exists, if not create it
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

-- Enable Row Level Security if not already enabled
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

-- Create function to update updated_at column if it doesn't exist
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

-- Create triggers if they don't exist
CREATE TRIGGER IF NOT EXISTS update_organizations_updated_at 
BEFORE UPDATE ON public.organizations 
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER IF NOT EXISTS update_profiles_updated_at 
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

-- Users can see their own profile
CREATE POLICY IF NOT EXISTS "Users can view their own profile" ON public.profiles
FOR SELECT USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY IF NOT EXISTS "Users can update their own profile" ON public.profiles
FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Users can insert their own profile
CREATE POLICY IF NOT EXISTS "Users can insert their own profile" ON public.profiles
FOR INSERT WITH CHECK (auth.uid() = id);

-- Users can see their own organization
CREATE POLICY IF NOT EXISTS "Users can view their own organization" ON public.organizations
FOR SELECT USING (id = get_my_organization_id());

-- =================================================================
-- CORE TRANSACTIONAL TABLES
-- =================================================================
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
CREATE POLICY IF NOT EXISTS "Users can manage cases in their organization" ON public.cases
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.case_media ENABLE ROW LEVEL SECURITY;
CREATE POLICY IF NOT EXISTS "Users can manage case_media in their organization" ON public.case_media
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY IF NOT EXISTS "Users can manage documents in their organization" ON public.documents
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.transcripts ENABLE ROW LEVEL SECURITY;
CREATE POLICY IF NOT EXISTS "Users can manage transcripts in their organization" ON public.transcripts
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

-- =================================================================
-- AI / ANALYSIS TABLES
-- =================================================================
ALTER TABLE public.assessment_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY IF NOT EXISTS "Users can manage reports in their organization" ON public.assessment_reports
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.competency_analysis_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY IF NOT EXISTS "Users can manage competency results in their org" ON public.competency_analysis_results
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.indicator_score_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY IF NOT EXISTS "Users can manage indicator scores in their org" ON public.indicator_score_items
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.document_chunks ENABLE ROW LEVEL SECURITY;
CREATE POLICY IF NOT EXISTS "Users can manage document chunks in their org" ON public.document_chunks
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.dpsa_scoring_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY IF NOT EXISTS "Users can manage DPSA scoring results in their org" ON public.dpsa_scoring_results
FOR ALL USING (EXISTS (SELECT 1 FROM public.cases WHERE id = case_id AND organization_id = get_my_organization_id()))
WITH CHECK (EXISTS (SELECT 1 FROM public.cases WHERE id = case_id AND organization_id = get_my_organization_id()));

ALTER TABLE public.competency_overall_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY IF NOT EXISTS "Users can manage competency overall results in their org" ON public.competency_overall_results
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.document_chunks ENABLE ROW LEVEL SECURITY;
CREATE POLICY IF NOT EXISTS "Users can manage document chunks in their org" ON public.document_chunks
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

-- =================================================================
-- STORAGE POLICIES
-- =================================================================
-- Note: These policies need to be applied in the Storage section of Supabase dashboard
-- The following are provided for reference:

/*
-- For media bucket
CREATE POLICY "Allow org members to manage media"
ON storage.objects FOR ALL
USING (bucket_id = 'media' AND get_my_organization_id()::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'media' AND get_my_organization_id()::text = (storage.foldername(name))[1]);

-- For documents bucket
CREATE POLICY "Allow org members to manage documents"
ON storage.objects FOR ALL
USING (bucket_id = 'documents' AND get_my_organization_id()::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'documents' AND get_my_organization_id()::text = (storage.foldername(name))[1]);
*/