// components/AssessmentDashboard.tsx
import React, { useState, useEffect } from 'react';
import { Case, CaseStatus } from '../types';
import { 
    SearchIcon, FilePlusIcon, BriefcaseIcon, CheckSquareIcon, 
    EditIcon, ChevronsLeftIcon, ChevronsRightIcon, LoaderIcon, PlayIcon, 
    VideoIcon, FileTextIcon, ClockIcon, XIcon, BellIcon, MoonIcon, SunIcon, GridIcon, UserIcon
} from './Icons';
import Sidebar from './Sidebar';
import ProfileDropdown from './ProfileDropdown';
import ThemeToggle from './ThemeToggle';
import NewAssessmentCaseModal from './NewAssessmentCaseModal';
import VideoPlayer from './VideoPlayer';
import DocumentViewer from './DocumentViewer';
import DetailedScoresView from './DetailedScoresView';
import ChatAssistant from './ChatAssistant';

interface AssessmentDashboardProps {
  profile: any;
  cases: Case[];
  selectedCase: Case | null;
  isCasesLoading: boolean;
  onSelectCase: (caseId: string) => void;
  onNewCase: () => void;
  onStartAnalysis: (caseId: string) => void;
  onUpdateReport: (reportId: string, caseId: string, updatedReport: any) => void;
}

const AssessmentDashboard: React.FC<AssessmentDashboardProps> = ({
  profile,
  cases,
  selectedCase,
  isCasesLoading,
  onSelectCase,
  onNewCase,
  onStartAnalysis,
  onUpdateReport
}) => {
  const [activeTab, setActiveTab] = useState('task1-video-content');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isNewCaseModalOpen, setIsNewCaseModalOpen] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'system');

  // Filter cases based on search query
  const filteredCases = cases.filter(c => 
    c.candidate_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle theme changes
  useEffect(() => {
    if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleNewCaseSubmit = async (data: { 
    caseDetails: any, 
    files: { video: File | null, documents: File[] } 
  }) => {
    if (!profile) return;
    
    try {
      const caseData = { 
        ...data.caseDetails, 
        status: CaseStatus.Intake, 
        organization_id: profile.organization_id, 
        created_by_id: profile.id,
        user_id: profile.id
      };
      
      // In a real implementation, this would call the Supabase API to create the case
      // and upload files. For now, we'll just close the modal.
      
      setIsNewCaseModalOpen(false);
      // Refresh cases list would happen through parent component
    } catch (error) {
      console.error("Error creating new case:", error);
    }
  };

  const TABS = [
    { id: 'task1-video-content', label: 'Task 1: Media Review', icon: VideoIcon },
    { id: 'task2-document-content', label: 'Task 2: Document Review', icon: FileTextIcon },
    { id: 'task3-assessment-content', label: 'Task 3: Assessment Review', icon: FileTextIcon },
    { id: 'task4-report-content', label: 'Task 4: Report Editing', icon: EditIcon },
  ];

  const renderTabContent = () => {
    if (!selectedCase) return null;
    
    switch (activeTab) {
      case 'task1-video-content':
        return <VideoPlayer media={selectedCase.media} caseData={selectedCase} />;
      case 'task2-document-content':
        return <DocumentViewer documents={selectedCase.documents} />;
      case 'task3-assessment-content':
        return (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 h-full">
            <h2 className="text-xl font-bold mb-4">Assessment Review</h2>
            <p className="text-theme-secondary">Assessment content would be displayed here.</p>
          </div>
        );
      case 'task4-report-content':
        return (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 h-full">
            <h2 className="text-xl font-bold mb-4">Report Editor</h2>
            <p className="text-theme-secondary">Report editor would be displayed here.</p>
          </div>
        );
      default:
        return (
          <div className="placeholder-content">
            <h3 className="text-xl font-semibold text-theme-main">Content not available</h3>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-theme-subtle text-theme-main font-sans">
      <Sidebar 
        onNewCase={() => setIsNewCaseModalOpen(true)}
        onSetView={() => {}} // Not used in this context
        activeView="assessment"
        isCollapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-3 border-b border-theme-border bg-theme-surface shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="text-gray-500 hover:text-theme-main lg:hidden"
              title="Toggle Sidebar"
            >
              <GridIcon className="h-6 w-6" />
            </button>
            <h1 className="text-xl font-bold">Case Review & Assessment</h1>
          </div>
          
          <div className="flex items-center gap-5">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <SearchIcon className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search cases..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 bg-theme-input border border-theme-border rounded-md focus:ring-brand-primary focus:border-brand-primary"
              />
            </div>
            
            <button className="text-gray-500 hover:text-theme-main relative" title="Notifications">
              <BellIcon className="h-6 w-6" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">3</span>
            </button>
            
            <ThemeToggle theme={theme} setTheme={setTheme} />
            
            <div className="relative">
              <button 
                onClick={() => setIsProfileDropdownOpen(prev => !prev)} 
                className="flex items-center gap-2"
                title="Your Profile"
              >
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="Avatar" className="w-9 h-9 rounded-full object-cover" />
                ) : (
                  <div className="w-9 h-9 bg-teal-600 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
                    {profile?.full_name?.substring(0,2).toUpperCase() || '??'}
                  </div>
                )}
              </button>
              <ProfileDropdown 
                isOpen={isProfileDropdownOpen} 
                onClose={() => setIsProfileDropdownOpen(false)} 
                session={null} // Would be passed from parent
              />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main role="main" className="flex-1 overflow-hidden flex flex-col">
          {/* Tab Navigation */}
          <div className="tabs-container border-b border-theme-border bg-theme-surface">
            <div className="tabs-navigation flex">
              {TABS.map(tab => (
                <button 
                  key={tab.id}
                  className={`tab-button px-4 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors ${
                    activeTab === tab.id 
                      ? 'border-brand-primary text-brand-primary' 
                      : 'border-transparent text-theme-secondary hover:text-theme-main'
                  }`}
                  data-tab={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <tab.icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Three-column layout */}
          <div className="case-review-container flex flex-1 overflow-hidden">
            {/* Column 1: Case Navigation List */}
            <aside className={`case-navigation bg-theme-surface border-r border-theme-border flex flex-col ${
              isSidebarCollapsed ? 'hidden lg:flex' : 'w-80'
            }`}>
              <div className="p-4 border-b border-theme-border">
                <h3 className="text-lg font-semibold mb-4">Case Files</h3>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <SearchIcon className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search cases..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-theme-input border border-theme-border rounded-md text-sm focus:ring-brand-primary focus:border-brand-primary"
                    />
                  </div>
                  <button 
                    onClick={() => setIsNewCaseModalOpen(true)}
                    className="btn primary-button px-3 py-2 bg-brand-primary text-white rounded-md text-sm font-medium hover:bg-brand-primary-hover flex items-center gap-1"
                  >
                    <FilePlusIcon className="h-4 w-4" />
                    <span>New Case</span>
                  </button>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto">
                {isCasesLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <LoaderIcon className="h-8 w-8 text-brand-primary animate-spin" />
                  </div>
                ) : (
                  <div className="cases-list divide-y divide-theme-border">
                    {filteredCases.map((caseItem) => (
                      <div 
                        key={caseItem.id}
                        className={`case-item p-4 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
                          selectedCase?.id === caseItem.id ? 'bg-gray-100 dark:bg-gray-700' : ''
                        }`}
                        onClick={() => onSelectCase(caseItem.id)}
                      >
                        <div className="case-details">
                          <div className="case-name font-medium">{caseItem.candidate_name}</div>
                          <div className="case-secondary-info text-sm text-theme-secondary">
                            {caseItem.company} | Created: {new Date(caseItem.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="case-status-indicator mt-2 flex items-center">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            caseItem.status === CaseStatus.ReportDrafted 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100' 
                              : caseItem.status === CaseStatus.Error 
                                ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100'
                                : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100'
                          }`}>
                            {caseItem.status.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </aside>

            {/* Column 2: Main Content (Tabbed View + Scores) */}
            <main className="video-scores-content flex flex-1 overflow-hidden">
              {/* Tab content area */}
              <div className="tab-content-container flex-1 overflow-auto p-6">
                {selectedCase ? (
                  renderTabContent()
                ) : (
                  <div className="flex items-center justify-center h-full text-theme-secondary">
                    <div className="text-center">
                      <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 mx-auto mb-4 dark:bg-gray-700" />
                      <h3 className="text-lg font-medium mb-1">No Case Selected</h3>
                      <p className="text-sm">Select a case from the list to view content</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Scores display area */}
              <div className="scores-container w-96 border-l border-theme-border bg-theme-surface flex flex-col">
                <div className="scores-header p-4 border-b border-theme-border">
                  <h2 id="candidateNameHeader" className="text-lg font-bold">
                    {selectedCase ? selectedCase.candidate_name : 'No Candidate Selected'}
                  </h2>
                  <span id="candidateCompanyHeader" className="text-sm text-theme-secondary">
                    {selectedCase ? selectedCase.company : ''}
                  </span>
                </div>
                <div className="scores-display-area flex-1 overflow-y-auto">
                  {selectedCase ? (
                    <DetailedScoresView 
                      competencyResults={selectedCase.competency_analysis_results || []} 
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-theme-secondary">
                      <div className="text-center">
                        <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 mx-auto mb-4 dark:bg-gray-700" />
                        <h3 className="text-lg font-medium mb-1">No Case Selected</h3>
                        <p className="text-sm">Select a case from the list to view scores</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </main>

            {/* Column 3: AI Chat Panel */}
            <aside className="ai-chat-panel w-96 border-l border-theme-border bg-theme-surface flex flex-col hidden lg:flex">
              <div className="chat-header p-4 border-b border-theme-border">
                <h3 className="font-bold flex items-center gap-2">
                  <span>AI Assistant</span>
                </h3>
              </div>
              <div className="chat-messages flex-1 overflow-y-auto p-4">
                <div className="message message-ai bg-theme-input rounded-lg p-3 mb-3">
                  Ask me anything about the case content!
                </div>
              </div>
              <div className="chat-input-area p-4 border-t border-theme-border">
                <div className="flex gap-2">
                  <textarea 
                    id="chatInput" 
                    placeholder="Ask a question..." 
                    rows={1}
                    className="flex-1 bg-theme-input border border-theme-border rounded-md p-2 text-sm resize-none focus:ring-brand-primary focus:border-brand-primary"
                  />
                  <button 
                    id="sendChatBtn"
                    className="bg-brand-primary text-white rounded-md px-3 flex items-center justify-center hover:bg-brand-primary-hover"
                  >
                    <span>Send</span>
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </main>
      </div>

      {/* New Case Modal */}
      <NewAssessmentCaseModal 
        isOpen={isNewCaseModalOpen}
        onClose={() => setIsNewCaseModalOpen(false)}
        onSubmit={handleNewCaseSubmit}
      />
    </div>
  );
};

export default AssessmentDashboard;