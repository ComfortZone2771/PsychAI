-- Fix for PGRST106 Error: Schema Configuration
-- This script addresses the "The schema must be one of the following: api" error

-- First, let's ensure the api schema exists
CREATE SCHEMA IF NOT EXISTS api;

-- Grant usage on the api schema to authenticated users and anon
GRANT USAGE ON SCHEMA api TO anon, authenticated;
GRANT CREATE ON SCHEMA api TO anon, authenticated;

-- Create views in the api schema that point to public tables
-- These views will allow the application to access data through the api schema

-- Core user management tables
CREATE OR REPLACE VIEW api.profiles AS
SELECT * FROM public.profiles;

CREATE OR REPLACE VIEW api.organizations AS
SELECT * FROM public.organizations;

-- Main case management tables
CREATE OR REPLACE VIEW api.cases AS
SELECT * FROM public.cases;

CREATE OR REPLACE VIEW api.case_media AS
SELECT * FROM public.case_media;

CREATE OR REPLACE VIEW api.documents AS
SELECT * FROM public.documents;

CREATE OR REPLACE VIEW api.transcripts AS
SELECT * FROM public.transcripts;

-- Assessment and analysis tables
CREATE OR REPLACE VIEW api.assessment_reports AS
SELECT * FROM public.assessment_reports;

CREATE OR REPLACE VIEW api.competency_analysis_results AS
SELECT * FROM public.competency_analysis_results;

CREATE OR REPLACE VIEW api.indicator_score_items AS
SELECT * FROM public.indicator_score_items;

CREATE OR REPLACE VIEW api.document_chunks AS
SELECT * FROM public.document_chunks;

CREATE OR REPLACE VIEW api.competency_overall_results AS
SELECT * FROM public.competency_overall_results;

-- Reference data tables
CREATE OR REPLACE VIEW api.competencies AS
SELECT * FROM public.competencies;

CREATE OR REPLACE VIEW api.cpp_level_definitions AS
SELECT * FROM public.cpp_level_definitions;

CREATE OR REPLACE VIEW api.cpp_problem_solving_style_definitions AS
SELECT * FROM public.cpp_problem_solving_style_definitions;

CREATE OR REPLACE VIEW api.cpp_score_interpretations AS
SELECT * FROM public.cpp_score_interpretations;

CREATE OR REPLACE VIEW api.indicator_task_guidelines AS
SELECT * FROM public.indicator_task_guidelines;

CREATE OR REPLACE VIEW api.indicators AS
SELECT * FROM public.indicators;

CREATE OR REPLACE VIEW api.opp_dimension_interpretations AS
SELECT * FROM public.opp_dimension_interpretations;

CREATE OR REPLACE VIEW api.opp_leadership_style_definitions AS
SELECT * FROM public.opp_leadership_style_definitions;

CREATE OR REPLACE VIEW api.opp_team_role_definitions AS
SELECT * FROM public.opp_team_role_definitions;

-- Grant appropriate permissions on all views
DO $$
DECLARE
    r record;
BEGIN
    FOR r IN (SELECT table_name FROM information_schema.views WHERE table_schema = 'api') LOOP
        EXECUTE 'GRANT ALL ON api.' || quote_ident(r.table_name) || ' TO authenticated';
        EXECUTE 'GRANT SELECT ON api.' || quote_ident(r.table_name) || ' TO anon';
    END LOOP;
END $$;

-- Create functions in the api schema to handle inserts, updates, and deletes
-- This is needed because views are read-only by default

-- Function to insert a profile
CREATE OR REPLACE FUNCTION api.insert_profile(
    p_id uuid,
    p_organization_id uuid DEFAULT NULL,
    p_first_name character varying DEFAULT NULL,
    p_last_name character varying DEFAULT NULL,
    p_email character varying DEFAULT NULL,
    p_avatar_url character varying DEFAULT NULL
) RETURNS void AS $$
BEGIN
    INSERT INTO public.profiles (id, organization_id, first_name, last_name, email, avatar_url)
    VALUES (p_id, p_organization_id, p_first_name, p_last_name, p_email, p_avatar_url);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update a profile
CREATE OR REPLACE FUNCTION api.update_profile(
    p_id uuid,
    p_organization_id uuid DEFAULT NULL,
    p_first_name character varying DEFAULT NULL,
    p_last_name character varying DEFAULT NULL,
    p_email character varying DEFAULT NULL,
    p_avatar_url character varying DEFAULT NULL
) RETURNS void AS $$
BEGIN
    UPDATE public.profiles SET
        organization_id = COALESCE(p_organization_id, organization_id),
        first_name = COALESCE(p_first_name, first_name),
        last_name = COALESCE(p_last_name, last_name),
        email = COALESCE(p_email, email),
        avatar_url = COALESCE(p_avatar_url, avatar_url),
        updated_at = NOW()
    WHERE id = p_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions on functions
GRANT EXECUTE ON FUNCTION api.insert_profile(uuid, uuid, character varying, character varying, character varying, character varying) TO authenticated;
GRANT EXECUTE ON FUNCTION api.update_profile(uuid, uuid, character varying, character varying, character varying, character varying) TO authenticated;

-- Create a default organization if none exists
INSERT INTO public.organizations (name) 
SELECT 'Default Organization' 
WHERE NOT EXISTS (SELECT 1 FROM public.organizations);