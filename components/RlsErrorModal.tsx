
import React, { useState } from 'react';
import { ShieldIcon, XIcon, CopyIcon } from './Icons';

interface RlsErrorModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const RLS_POLICY_SQL = `
-- PsychAI Application RLS Policies
-- This script enables RLS and applies policies for the denormalized schema.
-- It ensures users can only access data they own or that belongs to their organization.
-- Run this AFTER setting up the new schema.

-- Helper function to get the organization_id for the current user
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


-- =================================================================
-- PROFILES & ORGANIZATIONS
-- =================================================================
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Users can see their own profile
CREATE POLICY "Users can view their own profile" ON public.profiles
FOR SELECT USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update their own profile" ON public.profiles
FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Users can see their own organization
CREATE POLICY "Users can view their own organization" ON public.organizations
FOR SELECT USING (id = get_my_organization_id());


-- =================================================================
-- CORE TRANSACTIONAL TABLES
-- =================================================================
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage cases in their organization" ON public.cases
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.case_media ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage case_media in their organization" ON public.case_media
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage documents in their organization" ON public.documents
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.transcripts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage transcripts in their organization" ON public.transcripts
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());


-- =================================================================
-- AI / ANALYSIS TABLES
-- =================================================================
ALTER TABLE public.assessment_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage reports in their organization" ON public.assessment_reports
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.competency_analysis_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage competency results in their org" ON public.competency_analysis_results
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.indicator_score_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage indicator scores in their org" ON public.indicator_score_items
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());

ALTER TABLE public.document_chunks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage document chunks in their org" ON public.document_chunks
FOR ALL USING (organization_id = get_my_organization_id())
WITH CHECK (organization_id = get_my_organization_id());


-- =================================================================
-- STORAGE POLICIES
-- =================================================================
-- Note: Replace 'media' and 'documents' with your actual bucket names if different.

CREATE POLICY "Allow org members to manage media"
ON storage.objects FOR ALL
USING (bucket_id = 'media' AND get_my_organization_id()::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'media' AND get_my_organization_id()::text = (storage.foldername(name))[1]);

CREATE POLICY "Allow org members to manage documents"
ON storage.objects FOR ALL
USING (bucket_id = 'documents' AND get_my_organization_id()::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'documents' AND get_my_organization_id()::text = (storage.foldername(name))[1]);
`.trim();

const RlsErrorModal: React.FC<RlsErrorModalProps> = ({ isOpen, onClose }) => {
    const [copied, setCopied] = useState(false);

    if (!isOpen) {
        return null;
    }

    const handleCopy = () => {
        navigator.clipboard.writeText(RLS_POLICY_SQL);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center p-4" aria-modal="true" role="dialog">
            <div className="bg-theme-surface rounded-lg shadow-2xl w-full max-w-3xl transform transition-all">
                <header className="flex justify-between items-center p-4 border-b border-theme-border bg-yellow-50 dark:bg-yellow-900/20">
                    <div className="flex items-center gap-3">
                        <ShieldIcon className="h-8 w-8 text-yellow-500" />
                        <div>
                            <h2 className="text-xl font-bold text-theme-main">Action Required: Database Security Setup</h2>
                            <p className="text-sm text-theme-secondary">Your app is blocked by a Supabase security feature.</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-300"><XIcon className="h-6 w-6" /></button>
                </header>

                <main className="p-6 text-sm text-theme-main space-y-4">
                    <p>The application cannot save data because Supabase's <strong>Row Level Security (RLS)</strong> is enabled, but no policies exist to permit these actions for the new database structure.</p>
                    <p>This is a critical security feature, not an application bug. To fix this, you must add security policies in your Supabase project.</p>
                    
                    <div>
                        <h3 className="font-semibold mb-2 text-base">How to Fix:</h3>
                        <ol className="list-decimal list-inside space-y-2 text-theme-secondary">
                            <li>First, ensure you have run the new schema script that aligns with your AI backend.</li>
                            <li>Navigate to the <strong>SQL Editor</strong> section in your Supabase Dashboard.</li>
                            <li>Click <strong>"+ New query"</strong>.</li>
                            <li>Copy the complete SQL script below and paste it into the editor.</li>
                            <li>Click <strong>"RUN"</strong> to apply the security policies.</li>
                        </ol>
                    </div>

                    <div className="bg-theme-subtle rounded-md mt-4">
                         <div className="flex justify-between items-center px-4 py-2 border-b border-theme-border">
                            <span className="text-xs font-semibold text-theme-secondary uppercase">Supabase RLS Policy Script (For Denormalized Schema)</span>
                            <button onClick={handleCopy} className="flex items-center gap-1.5 text-xs font-medium text-brand-primary hover:text-brand-primary-hover">
                                <CopyIcon className="h-4 w-4" />
                                {copied ? 'Copied!' : 'Copy Code'}
                            </button>
                        </div>
                        <pre className="p-4 text-xs overflow-x-auto max-h-60"><code>{RLS_POLICY_SQL}</code></pre>
                    </div>

                    <p className="text-xs text-theme-secondary pt-2">After running this SQL, your application will be able to function correctly. These policies ensure users can only manage data within their own organization.</p>
                </main>
                 <footer className="flex justify-end p-4 border-t border-theme-border bg-theme-subtle rounded-b-lg">
                    <button onClick={onClose} className="px-6 py-2 text-sm font-semibold text-white bg-brand-primary rounded-md hover:bg-brand-primary-hover">I Understand</button>
                </footer>
            </div>
        </div>
    );
};

export default RlsErrorModal;
