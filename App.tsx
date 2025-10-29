import React, { useState, useEffect, useRef } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase, supabaseApi } from './services/supabaseClient';
import { Case, UserProfile, AppView, CaseStatus, AssessmentReport } from './types';
import { startCaseAnalysis } from './services/assessmentCaseService';
import Auth from './components/Auth';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import OverviewDashboard from './components/OverviewDashboard';
import ProfilePage from './components/ProfilePage';
import NewAssessmentCaseModal from './components/NewAssessmentCaseModal';
import RlsErrorModal from './components/RlsErrorModal';
import ProfileDropdown from './components/ProfileDropdown';
import ThemeToggle from './components/ThemeToggle';
import { BellIcon, LoaderIcon } from './components/Icons';

const CASE_COLUMNS_SELECT = `
    *,
    media:case_media(*),
    documents(*),
    assessment_report:assessment_reports(*),
    competency_analysis_results:competency_analysis_results(*, indicator_scores:indicator_score_items(*)),
    dpsa_scoring_results(*)
`;

const App: React.FC = () => {
    console.log('App component rendered');
    
    const [session, setSession] = useState<Session | null>(null);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [cases, setCases] = useState<Case[]>([]);
    const [selectedCase, setSelectedCase] = useState<Case | null>(null);
    const [isCasesLoading, setIsCasesLoading] = useState(true);
    const [isProfileLoading, setIsProfileLoading] = useState(true);
    const [activeView, setActiveView] = useState<AppView>('overview');
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    
    const [isNewCaseModalOpen, setIsNewCaseModalOpen] = useState(false);
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
    
    const [rlsError, setRlsError] = useState(false);

    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'system');

    const pollingIntervalRef = useRef<number | null>(null);

    // Add effect to log activeView changes
    useEffect(() => {
        console.log('Active view changed to:', activeView);
    }, [activeView]);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            console.log('Session updated:', session);
            setSession(session);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            console.log('Auth state changed:', _event, session);
            setSession(session);
        });

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        console.log('Session or profile changed:', { session, profile });
        if (session) {
            fetchProfile();
            fetchCases();
        }
    }, [session]);
    
    useEffect(() => {
        if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    useEffect(() => {
        if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
            pollingIntervalRef.current = null;
        }

        const isProcessing = selectedCase && [
            CaseStatus.QueuedForProcessing, 
            CaseStatus.Processing,
            CaseStatus.PreprocessingComplete,
            CaseStatus.PsychometricAnalysisComplete,
            CaseStatus.ConsolidatingResults
        ].includes(selectedCase.status);

        if (isProcessing && selectedCase.id) {
            const caseIdToPoll = selectedCase.id;
            let pollCount = 0;
            const maxPolls = 36; // Stop polling after 36 attempts (3 minutes)
            
            pollingIntervalRef.current = window.setInterval(async () => {
                console.log(`Polling for updates on case ${caseIdToPoll}... (Attempt ${pollCount + 1}/${maxPolls})`);
                await fetchCases(caseIdToPoll, false); // Fetch without setting loading spinner
                
                pollCount++;
                if (pollCount >= maxPolls) {
                    console.log(`Stopped polling for case ${caseIdToPoll} after ${maxPolls} attempts`);
                    clearInterval(pollingIntervalRef.current!);
                    pollingIntervalRef.current = null;
                }
            }, 5000); 
        }

        return () => {
            if (pollingIntervalRef.current) {
                clearInterval(pollingIntervalRef.current);
            }
        };
    }, [selectedCase]);
    
    const fetchProfile = async () => {
        console.log('fetchProfile called with session:', session);
        if (!session?.user) {
            console.log('No session or user, returning');
            return;
        }
        setIsProfileLoading(true);
        try {
            const { data, error } = await supabaseApi
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .maybeSingle(); // Use maybeSingle instead of single to handle case when no profile exists

            console.log('Profile fetch result:', { data, error });
            if (error) throw error;
            
            // If no profile exists, we'll set profile to null and let the UI handle this case
            if (!data) {
                console.log("No profile found for user");
                setProfile(null);
            } else {
                console.log("Profile data from database:", data);
                // Map database fields to UserProfile type fields
                const userProfile: UserProfile = {
                    id: data.id,
                    updated_at: data.updated_at,
                    username: data.email || data.username || '', // Use email or username
                    full_name: data.first_name ? `${data.first_name} ${data.last_name || ''}`.trim() : undefined, // Combine first and last name
                    first_name: data.first_name || undefined,
                    surname: data.last_name || undefined, // Map last_name to surname
                    avatar_url: data.avatar_url,
                    website: data.website,
                    organization_id: data.organization_id,
                    location: data.location,
                    bio: data.bio,
                    phone: data.phone,
                };
                console.log('Setting profile to:', userProfile);
                setProfile(userProfile);
            }
        } catch (error: any) {
            console.error("Error fetching profile:", error);
            setProfile(null); // Set profile to null on error
        } finally {
            setIsProfileLoading(false);
        }
    };
    
    const fetchCases = async (selectCaseId: string | null = null, showLoading = true) => {
        if (showLoading) setIsCasesLoading(true);
        try {
            const { data, error } = await supabaseApi
                .from('cases')
                .select(CASE_COLUMNS_SELECT)
                .order('created_at', { ascending: false });

            if (error) {
                if (error.message.includes("permission denied")) setRlsError(true);
                else throw error;
                return;
            }

            if (data) {
                const typedData = data.map(c => ({
                    ...c,
                    assessment_report: Array.isArray(c.assessment_report) ? c.assessment_report[0] : c.assessment_report,
                    // Map indicator_scores to IndicatorScores for each competency analysis result
                    competency_analysis_results: c.competency_analysis_results?.map((car: any) => ({
                        ...car,
                        IndicatorScores: car.indicator_scores?.map((indicator: any) => {
                            // Parse evidence_snippets_json if it's a string
                            let parsedEvidenceSnippets = indicator.evidence_snippets_json;
                            if (typeof indicator.evidence_snippets_json === 'string') {
                                try {
                                    // Try to parse as JSON first
                                    parsedEvidenceSnippets = JSON.parse(indicator.evidence_snippets_json);
                                } catch (e) {
                                    console.log('Error parsing evidence_snippets_json as JSON:', e);
                                    // If it's not valid JSON, check if it contains array-like data
                                    if (indicator.evidence_snippets_json.includes('[') || indicator.evidence_snippets_json.includes('{')) {
                                        try {
                                            // Try to parse again, might be a malformed JSON string
                                            parsedEvidenceSnippets = JSON.parse(indicator.evidence_snippets_json.replace(/'/g, '"'));
                                        } catch (e2) {
                                            console.log('Error parsing evidence_snippets_json with quote replacement:', e2);
                                            // If still fails, treat as a single string
                                            parsedEvidenceSnippets = [{ Text: indicator.evidence_snippets_json, Source: 'Unknown' }];
                                        }
                                    } else {
                                        // Treat as a plain string
                                        parsedEvidenceSnippets = [{ Text: indicator.evidence_snippets_json, Source: 'Unknown' }];
                                    }
                                }
                            }
                            
                            return {
                                ...indicator,
                                evidence_snippets_json: parsedEvidenceSnippets
                            };
                        }) || car.IndicatorScores || []
                    })) || []
                })) as Case[];

                setCases(typedData);
                const caseToSelect = typedData.find(c => c.id === selectCaseId) || selectedCase || typedData[0] || null;
                
                if (caseToSelect) {
                    // Find the full, updated object for the case to select
                    const fullSelectedCase = typedData.find(c => c.id === caseToSelect.id);
                    setSelectedCase(fullSelectedCase || null);
                } else {
                    setSelectedCase(null);
                }
            }
        } catch (error: any) {
            console.error("Error fetching cases:", error);
        } finally {
            if (showLoading) setIsCasesLoading(false);
        }
    };
    
    const handleUpdateProfile = async (data: Partial<UserProfile>) => {
        console.log('handleUpdateProfile called with data:', data);
        console.log('Current profile state:', profile);
        console.log('Current session:', session);
        
        if (!session?.user) {
            console.log('No session or user, returning');
            return;
        }
        
        // If it's a new profile (no existing profile), we need to insert
        if (!profile) {
            console.log('Creating new profile...');
            // Make sure we have an organization_id
            let organizationId = data.organization_id;
            
            // If no organization_id provided, get the first available organization
            if (!organizationId) {
                try {
                    console.log('Fetching organization...');
                    const { data: orgData, error: orgError } = await supabaseApi
                        .from('organizations')
                        .select('id')
                        .limit(1)
                        .maybeSingle();
                    
                    if (orgError) {
                        console.error("Error fetching organization:", orgError);
                    } else if (orgData) {
                        organizationId = orgData.id;
                        console.log('Using organization ID:', organizationId);
                    } else {
                        // Create a default organization if none exists
                        console.log('No organization found, creating default...');
                        const { data: newOrg, error: newOrgError } = await supabaseApi
                            .from('organizations')
                            .insert({ name: 'Default Organization' })
                            .select('id')
                            .single();
                        
                        if (newOrgError) {
                            console.error("Error creating organization:", newOrgError);
                        } else {
                            organizationId = newOrg.id;
                            console.log('Created organization with ID:', organizationId);
                        }
                    }
                } catch (orgError) {
                    console.error("Error handling organization:", orgError);
                }
            }
            
            const newProfile = {
                id: session.user.id, // Include the user's auth id
                first_name: data.first_name || '', // Use first_name
                last_name: data.surname || '', // Use last_name (database column) instead of surname (type field)
                email: session.user.email || '', // Use email
                organization_id: organizationId,
                avatar_url: data.avatar_url || null,
                updated_at: new Date().toISOString(),
            };
            
            console.log('New profile data:', newProfile);
            
            try {
                const { error } = await supabaseApi.from('profiles').insert(newProfile);
                if (!error) {
                    console.log('Profile created successfully:', newProfile);
                    // Map database fields to UserProfile type fields
                    const userProfile: UserProfile = {
                        id: newProfile.id,
                        updated_at: newProfile.updated_at,
                        username: newProfile.email || '', // Use email as username
                        full_name: newProfile.first_name ? `${newProfile.first_name} ${newProfile.last_name || ''}`.trim() : undefined,
                        first_name: newProfile.first_name,
                        surname: newProfile.last_name, // Map last_name to surname
                        avatar_url: newProfile.avatar_url,
                        organization_id: newProfile.organization_id,
                    };
                    console.log('Setting profile state to:', userProfile);
                    setProfile(userProfile);
                } else {
                    console.error("Error creating profile:", error);
                    alert("Failed to create profile: " + error.message);
                }
            } catch (insertError) {
                console.error("Exception during profile creation:", insertError);
                alert("Failed to create profile: " + (insertError as Error).message);
            }
        } else {
            // If it's an existing profile, we update
            console.log('Updating existing profile...');
            try {
                // Map UserProfile fields to database fields
                const updateData: any = {};
                if (data.first_name !== undefined) updateData.first_name = data.first_name;
                if (data.surname !== undefined) {
                    updateData.last_name = data.surname; // Map surname (type field) to last_name (database column)
                }
                if (data.avatar_url !== undefined) updateData.avatar_url = data.avatar_url;
                updateData.updated_at = new Date().toISOString();
                
                console.log('Updating profile with data:', updateData);
                const { error } = await supabaseApi.from('profiles').update(updateData).eq('id', session.user.id);
                if (!error) {
                    console.log('Profile updated successfully');
                    setProfile(prev => prev ? { 
                        ...prev, 
                        first_name: updateData.first_name !== undefined ? updateData.first_name : prev.first_name,
                        surname: updateData.last_name !== undefined ? updateData.last_name : prev.surname,
                        avatar_url: updateData.avatar_url !== undefined ? updateData.avatar_url : prev.avatar_url
                    } : null);
                } else {
                    console.error("Error updating profile:", error);
                    alert("Failed to update profile: " + error.message);
                }
            } catch (updateError) {
                console.error("Exception during profile update:", updateError);
                alert("Failed to update profile: " + (updateError as Error).message);
            }
        }
    };

    const handleUpdateReport = async (reportId: string, caseId: string, updatedReport: Partial<AssessmentReport>) => {
        const { error } = await supabaseApi
            .from('assessment_reports')
            .update(updatedReport)
            .eq('id', reportId);

        if (error) {
            console.error("Error updating report:", error);
            alert("Failed to save report changes.");
        } else {
            await fetchCases(caseId);
        }
    };
    
    const handleNewCase = async (data: { caseDetails: any, files: { video: File | null, documents: File[] } }) => {
        if (!profile || !session?.user) return;
        
        // Ensure all required fields have appropriate default values
        const caseData = { 
            ...data.caseDetails, 
            status: CaseStatus.Intake.toString(), 
            organization_id: profile.organization_id, 
            created_by_id: profile.id,
            user_id: session.user.id,
            // Ensure all array fields are arrays
            secondary_opp_styles: Array.isArray(data.caseDetails.secondary_opp_styles) ? data.caseDetails.secondary_opp_styles : [],
            opp_team_roles: Array.isArray(data.caseDetails.opp_team_roles) ? data.caseDetails.opp_team_roles : [],
            cpp_problem_solving_styles: Array.isArray(data.caseDetails.cpp_problem_solving_styles) ? data.caseDetails.cpp_problem_solving_styles : [],
            // Ensure all text fields have default values if empty
            candidate_pronoun: data.caseDetails.candidate_pronoun || '',
            description: data.caseDetails.description || '',
            opp_persuasiveness: data.caseDetails.opp_persuasiveness || '',
            opp_pragmatism: data.caseDetails.opp_pragmatism || '',
            opp_optimism: data.caseDetails.opp_optimism || '',
            opp_attention_to_detail: data.caseDetails.opp_attention_to_detail || '',
            opp_rule_abiding: data.caseDetails.opp_rule_abiding || '',
            cpp_complexity_insight: data.caseDetails.cpp_complexity_insight || '',
            thinking_style_notes: data.caseDetails.thinking_style_notes || '',
            coping_style_notes: data.caseDetails.coping_style_notes || '',
            learning_potential: data.caseDetails.learning_potential || '',
            additional_observations: data.caseDetails.additional_observations || ''
        };
        
        // Log the data being sent to the database for debugging
        console.log("Case data being sent to database:", caseData);
        
        // Log each field and its type for debugging
        Object.entries(caseData).forEach(([key, value]) => {
            console.log(`Field: ${key}, Value: ${value}, Type: ${typeof value}`);
        });
        
        // Try to insert with just the minimum required fields to isolate the issue
        const minimalCaseData = {
            candidate_name: caseData.candidate_name || 'Test Candidate',
            company: caseData.company || 'Test Company',
            title: caseData.title || 'Test Title',
            description: caseData.description || '',
            cpp_score: caseData.cpp_score || '',
            primary_opp_style: caseData.primary_opp_style || '',
            secondary_opp_styles: caseData.secondary_opp_styles,
            opp_team_roles: caseData.opp_team_roles,
            cpp_problem_solving_styles: caseData.cpp_problem_solving_styles,
            opp_persuasiveness: caseData.opp_persuasiveness || '',
            opp_pragmatism: caseData.opp_pragmatism || '',
            opp_optimism: caseData.opp_optimism || '',
            opp_attention_to_detail: caseData.opp_attention_to_detail || '',
            opp_rule_abiding: caseData.opp_rule_abiding || '',
            learning_potential: caseData.learning_potential || '',
            status: caseData.status,
            organization_id: caseData.organization_id,
            created_by_id: caseData.created_by_id,
            user_id: caseData.user_id
        };
        
        console.log("Minimal case data being sent to database:", minimalCaseData);
        
        // Try to insert the data and catch any errors
        try {
            const { data: newCase, error: caseError } = await supabaseApi.from('cases').insert(minimalCaseData).select().single();
            if (caseError || !newCase) {
                console.error("Error creating case:", caseError);
                if (caseError?.message.includes("permission denied")) setRlsError(true);
                return;
            }
            
            const { video, documents } = data.files;
            if (video) {
                const filePath = `${profile.organization_id}/${newCase.id}/${video.name}`;
                const { error: uploadError } = await supabase.storage.from('media').upload(filePath, video);
                if (!uploadError) {
                    await supabaseApi.from('case_media').insert({ case_id: newCase.id, organization_id: profile.organization_id, file_name: video.name, mime_type: video.type, storage_path: filePath, status: 'Awaiting Analysis' });
                } else {
                    console.error("Error uploading video:", uploadError);
                }
            }

            for (const doc of documents) {
                const filePath = `${profile.organization_id}/${newCase.id}/${doc.name}`;
                const { error: uploadError } = await supabase.storage.from('documents').upload(filePath, doc);
                if (!uploadError) {
                    await supabaseApi.from('documents').insert({ case_id: newCase.id, organization_id: profile.organization_id, file_name: doc.name, mime_type: doc.type, storage_path: filePath, status: 'Awaiting Analysis' });
                } else {
                    console.error(`Error uploading document ${doc.name}:`, uploadError);
                }
            }
            
            setIsNewCaseModalOpen(false);
            await fetchCases(newCase.id);
            setActiveView('assessment');
            await handleStartAnalysis(newCase.id);
        } catch (error) {
            console.error("Unexpected error creating case:", error);
        }
    };

    const handleStartAnalysis = async (caseId: string) => {
        const targetCase = cases.find(c => c.id === caseId);
        if (!targetCase) return;
        
        const { success, error } = await startCaseAnalysis(caseId);
        if (success) {
            await fetchCases(caseId);
        } else {
            alert(`Failed to start analysis: ${error.message}`);
        }
    };
    
    const renderContent = () => {
        console.log('Rendering content with activeView:', activeView);
        switch (activeView) {
            case 'overview':
                return <OverviewDashboard userName={profile?.first_name || 'there'} stats={{ assessmentCount: cases.length, activeCasesCount: cases.filter(c => c.status === CaseStatus.Processing || c.status === CaseStatus.QueuedForProcessing).length }} />;
            case 'assessment':
                // Reverted back to the original Dashboard component
                return <Dashboard 
                    cases={cases}
                    selectedCase={selectedCase}
                    onSelectCase={(id) => setSelectedCase(cases.find(c => c.id === id) || null)}
                    onNewCase={() => setIsNewCaseModalOpen(true)}
                    isCasesLoading={isCasesLoading}
                    onStartAnalysis={handleStartAnalysis}
                    onUpdateReport={handleUpdateReport}
                />;
            case 'profile':
                console.log('Rendering ProfilePage with session:', session, 'profile:', profile);
                return session && <ProfilePage session={session} profile={profile} onUpdateProfile={handleUpdateProfile} />;
            default:
                console.log('Rendering default OverviewDashboard');
                return <OverviewDashboard userName={profile?.first_name || 'there'} stats={{ assessmentCount: cases.length, activeCasesCount: cases.filter(c => c.status === CaseStatus.Processing || c.status === CaseStatus.QueuedForProcessing).length }} />;
        }
    };
    
    // Show loading indicator while fetching profile
    if (isProfileLoading) {
        console.log('Rendering loading indicator');
        return <div className="h-screen w-screen flex items-center justify-center bg-theme-subtle"><LoaderIcon className="h-10 w-10 text-brand-primary" /></div>;
    }

    // Render content based on activeView and profile status
    const renderMainContent = () => {
        // If there's no profile and we're on the profile view, show the profile setup
        if (!profile && activeView === 'profile') {
            console.log('Rendering profile setup page');
            return session && <ProfilePage session={session} profile={profile} onUpdateProfile={handleUpdateProfile} />;
        }
        
        // If there's no profile and we're not on the profile view, prompt user to create one
        if (!profile && activeView !== 'profile') {
            console.log('Rendering welcome screen with activeView:', activeView);
            return (
                <div className="flex h-screen bg-theme-subtle text-theme-main font-sans">
                    <div className="flex-1 flex flex-col items-center justify-center p-8">
                        <div className="max-w-md text-center bg-theme-surface rounded-lg shadow-md p-8">
                            <h2 className="text-2xl font-bold text-theme-main mb-4">Welcome!</h2>
                            <p className="text-theme-secondary mb-6">
                                Please complete your profile setup to continue using the application.
                            </p>
                            <button
                                id="setup-profile-button"
                                onMouseDown={(e) => {
                                    console.log('Set Up Profile button mouse down');
                                    console.log('Mouse event object:', e);
                                }}
                                onClick={(e) => {
                                    console.log('Set Up Profile button clicked');
                                    console.log('Event object:', e);
                                    console.log('Event target:', e.target);
                                    console.log('Event currentTarget:', e.currentTarget);
                                    console.log('Current activeView:', activeView);
                                    console.log('Setting activeView to profile');
                                    setActiveView('profile');
                                    console.log('Finished setting activeView to profile');
                                }}
                                className="px-6 py-3 bg-brand-primary hover:bg-brand-primary-hover text-white font-medium rounded-md transition-colors"
                            >
                                Set Up Profile
                            </button>
                        </div>
                    </div>
                </div>
            );
        }
        
        // If there is a profile, render the normal content
        return renderContent();
    };

    if (!session) {
        return <Auth />;
    }

    return (
        <div className="flex h-screen bg-theme-subtle text-theme-main font-sans">

            <Sidebar 
                onNewCase={() => setIsNewCaseModalOpen(true)}
                onSetView={setActiveView}
                activeView={activeView}
                isCollapsed={isSidebarCollapsed}
                onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            />
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="flex items-center justify-between px-6 py-3 border-b border-theme-border bg-theme-surface shrink-0">
                    <h1 className="text-xl font-bold capitalize">{activeView.replace('-', ' ')}</h1>
                     <div className="flex items-center gap-5">
                        <button className="text-gray-500 hover:text-theme-main" aria-label="Notifications">
                            <BellIcon className="h-6 w-6" />
                        </button>
                        <ThemeToggle theme={theme} setTheme={setTheme} />
                        <div className="relative">
                           <button onClick={() => setIsProfileDropdownOpen(prev => !prev)} className="flex items-center gap-2">
                               {profile?.avatar_url ? (
                                   <img src={profile.avatar_url} alt="Avatar" className="w-9 h-9 rounded-full object-cover" />
                               ) : (
                                   <div className="w-9 h-9 bg-teal-600 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
                                       {session.user.email?.substring(0,2).toUpperCase() || '??'}
                                   </div>
                               )}
                           </button>
                           <ProfileDropdown isOpen={isProfileDropdownOpen} onClose={() => setIsProfileDropdownOpen(false)} session={session} />
                        </div>
                    </div>

                </header>
                <div className="flex-1 overflow-y-auto">
                    {renderMainContent()}
                </div>
            </div>

            <NewAssessmentCaseModal 
                isOpen={isNewCaseModalOpen}
                onClose={() => setIsNewCaseModalOpen(false)}
                onSubmit={handleNewCase}
            />
            <RlsErrorModal isOpen={rlsError} onClose={() => setRlsError(false)} />
        </div>
    );
};

export default App;