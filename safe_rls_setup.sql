-- Safe RLS Setup Script
-- This script only enables RLS and sets up policies without dropping existing tables or data

-- Enable Row Level Security on all tables (this is safe and won't affect existing data)
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transcripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competency_analysis_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.indicator_score_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competency_overall_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cpp_level_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cpp_problem_solving_style_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cpp_score_interpretations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.indicator_task_guidelines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opp_dimension_interpretations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opp_leadership_style_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opp_team_role_definitions ENABLE ROW LEVEL SECURITY;

-- Create function to get the organization_id for the current user (if it doesn't exist)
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

-- Create function to update updated_at column (if it doesn't exist)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create function to automatically create a profile when a user signs up (if it doesn't exist)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    -- Only create a default organization if none exists
    IF NOT EXISTS (SELECT 1 FROM public.organizations) THEN
        INSERT INTO public.organizations (name) VALUES ('Default Organization');
    END IF;
    
    -- Only create a profile if one doesn't exist for this user
    IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = NEW.id) THEN
        INSERT INTO public.profiles (id, email, organization_id)
        VALUES (
            NEW.id, 
            NEW.email, 
            (SELECT id FROM public.organizations LIMIT 1)
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop and recreate triggers for updating timestamps (PostgreSQL doesn't support IF NOT EXISTS for triggers)
-- We need to drop them first to avoid conflicts, then recreate them
DROP TRIGGER IF EXISTS update_organizations_updated_at ON public.organizations;
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;

-- Create triggers for updating timestamps
CREATE TRIGGER update_organizations_updated_at 
BEFORE UPDATE ON public.organizations 
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at 
BEFORE UPDATE ON public.profiles 
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();

-- Drop and recreate trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Create a default organization if none exists
INSERT INTO public.organizations (name) 
SELECT 'Default Organization' 
WHERE NOT EXISTS (SELECT 1 FROM public.organizations);

-- =================================================================
-- APPLY RLS POLICIES SAFELY
-- =================================================================

-- Profiles policies (will replace existing policies with same names)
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
DROP POLICY IF EXISTS "Users can manage cases in their organization" ON public.cases;
CREATE POLICY "Users can manage cases in their organization" ON public.cases
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

DROP POLICY IF EXISTS "Users can manage case_media in their organization" ON public.case_media;
CREATE POLICY "Users can manage case_media in their organization" ON public.case_media
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

DROP POLICY IF EXISTS "Users can manage documents in their organization" ON public.documents;
CREATE POLICY "Users can manage documents in their organization" ON public.documents
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

DROP POLICY IF EXISTS "Users can manage transcripts in their organization" ON public.transcripts;
CREATE POLICY "Users can manage transcripts in their organization" ON public.transcripts
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

-- AI/Analysis tables policies
DROP POLICY IF EXISTS "Users can manage reports in their organization" ON public.assessment_reports;
CREATE POLICY "Users can manage reports in their organization" ON public.assessment_reports
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

DROP POLICY IF EXISTS "Users can manage competency results in their org" ON public.competency_analysis_results;
CREATE POLICY "Users can manage competency results in their org" ON public.competency_analysis_results
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

DROP POLICY IF EXISTS "Users can manage indicator scores in their org" ON public.indicator_score_items;
CREATE POLICY "Users can manage indicator scores in their org" ON public.indicator_score_items
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

DROP POLICY IF EXISTS "Users can manage document chunks in their org" ON public.document_chunks;
CREATE POLICY "Users can manage document chunks in their org" ON public.document_chunks
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

DROP POLICY IF EXISTS "Users can manage competency overall results in their org" ON public.competency_overall_results;
CREATE POLICY "Users can manage competency overall results in their org" ON public.competency_overall_results
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

-- Reference data tables policies (read-only for authenticated users)
DROP POLICY IF EXISTS "Authenticated users can view competencies" ON public.competencies;
CREATE POLICY "Authenticated users can view competencies" ON public.competencies
FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view cpp_level_definitions" ON public.cpp_level_definitions;
CREATE POLICY "Authenticated users can view cpp_level_definitions" ON public.cpp_level_definitions
FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view cpp_problem_solving_style_definitions" ON public.cpp_problem_solving_style_definitions;
CREATE POLICY "Authenticated users can view cpp_problem_solving_style_definitions" ON public.cpp_problem_solving_style_definitions
FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view cpp_score_interpretations" ON public.cpp_score_interpretations;
CREATE POLICY "Authenticated users can view cpp_score_interpretations" ON public.cpp_score_interpretations
FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view indicator_task_guidelines" ON public.indicator_task_guidelines;
CREATE POLICY "Authenticated users can view indicator_task_guidelines" ON public.indicator_task_guidelines
FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view indicators" ON public.indicators;
CREATE POLICY "Authenticated users can view indicators" ON public.indicators
FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view opp_dimension_interpretations" ON public.opp_dimension_interpretations;
CREATE POLICY "Authenticated users can view opp_dimension_interpretations" ON public.opp_dimension_interpretations
FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view opp_leadership_style_definitions" ON public.opp_leadership_style_definitions;
CREATE POLICY "Authenticated users can view opp_leadership_style_definitions" ON public.opp_leadership_style_definitions
FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view opp_team_role_definitions" ON public.opp_team_role_definitions;
CREATE POLICY "Authenticated users can view opp_team_role_definitions" ON public.opp_team_role_definitions
FOR SELECT USING (auth.role() = 'authenticated');

-- Force RLS on all tables (this ensures policies are enforced)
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
ALTER TABLE public.competencies FORCE ROW LEVEL SECURITY;
ALTER TABLE public.cpp_level_definitions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.cpp_problem_solving_style_definitions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.cpp_score_interpretations FORCE ROW LEVEL SECURITY;
ALTER TABLE public.indicator_task_guidelines FORCE ROW LEVEL SECURITY;
ALTER TABLE public.indicators FORCE ROW LEVEL SECURITY;
ALTER TABLE public.opp_dimension_interpretations FORCE ROW LEVEL SECURITY;
ALTER TABLE public.opp_leadership_style_definitions FORCE ROW LEVEL SECURITY;
ALTER TABLE public.opp_team_role_definitions FORCE ROW LEVEL SECURITY;