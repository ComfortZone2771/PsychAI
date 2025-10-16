import React, { useState, useMemo, useEffect, ReactNode } from 'react';
import { Case, CaseStatus, AssessmentReport } from '../types';
import { 
    SearchIcon, FilePlusIcon, BriefcaseIcon, CheckSquareIcon, 
    EditIcon, ChevronsLeftIcon, ChevronsRightIcon, LoaderIcon, PlayIcon, 
    VideoIcon, FileTextIcon, ClockIcon, XIcon 
} from './Icons';
import VideoPlayer from './VideoPlayer';
import DocumentViewer from './DocumentViewer';
import DetailedScoresView from './DetailedScoresView';
import CaseReviewScoresView from './CaseReviewScoresView';
import ReportEditor from './ReportEditor';
import AssessmentReportEditor from './AssessmentReportEditor';
import ChatAssistant from './ChatAssistant';

interface DashboardProps {
  cases: Case[];
  selectedCase: Case | null;
  onSelectCase: (id: string) => void;
  onNewCase: () => void;
  isCasesLoading: boolean;
  onStartAnalysis: (caseId: string) => void;
  onUpdateReport: (reportId: string, caseId: string, updatedReport: Partial<AssessmentReport>) => void;
}

const getStatusIcon = (status: CaseStatus): ReactNode => {
    switch (status) {
        case CaseStatus.Intake:
            return <span title="Intake"><ClockIcon className="h-5 w-5 text-gray-500" /></span>;
        case CaseStatus.Processing:
        case CaseStatus.QueuedForProcessing:
        case CaseStatus.PreprocessingComplete:
        case CaseStatus.PsychometricAnalysisComplete:
        case CaseStatus.ConsolidatingResults:
            return <span title={status}><LoaderIcon className="h-5 w-5 text-blue-500" /></span>;
        case CaseStatus.ReportDrafted:
            return <span title="Awaiting Review"><EditIcon className="h-5 w-5 text-yellow-500" /></span>;
        case CaseStatus.Completed:
        case CaseStatus.Submitted:
            return <span title="Completed"><CheckSquareIcon className="h-5 w-5 text-green-500" /></span>;
        case CaseStatus.Error:
            return <span title="Error"><XIcon className="h-5 w-5 text-red-500" /></span>;
        default:
            return <span title={status}><BriefcaseIcon className="h-5 w-5 text-gray-500" /></span>;
    }
};

const CaseListItem: React.FC<{ caseData: Case; onSelect: (id: string) => void; isSelected: boolean; }> = ({ caseData, onSelect, isSelected }) => (
    <div
        onClick={() => onSelect(caseData.id)}
        className={`case-item ${isSelected ? 'active' : ''}`}
    >
        <div className="case-details">
            <p className="case-name">{caseData.candidate_name}</p>
            <p className="case-secondary-info">{caseData.company} | Created: {new Date(caseData.created_at).toLocaleDateString()}</p>
        </div>
        <div className="case-status-indicator">{getStatusIcon(caseData.status)}</div>
    </div>
);

const Dashboard: React.FC<DashboardProps> = ({ cases, selectedCase, onSelectCase, onNewCase, isCasesLoading, onStartAnalysis, onUpdateReport }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('task1');
    const [isCaseListCollapsed, setIsCaseListCollapsed] = useState(false);

    useEffect(() => {
        if (selectedCase) {
            // When a new case is selected, default to the first tab.
            // Don't switch tabs if the selected case is just being updated.
            setActiveTab('task1');
        }
    }, [selectedCase?.id]);

    const filteredCases = useMemo(() =>
        cases.filter(c =>
            c.candidate_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.company?.toLowerCase().includes(searchTerm.toLowerCase())
        ), [cases, searchTerm]);
    
    const TABS = [
        { id: 'task1', label: 'Task 1 - Media Review', icon: VideoIcon },
        { id: 'task2', label: 'Task 2 - Document Review', icon: FileTextIcon },
        { id: 'task3', label: 'Task 3 - Document Review', icon: FileTextIcon },
        { id: 'task4', label: 'Report Editing', icon: EditIcon },
    ];
    
    const handleSaveReport = (updates: Partial<AssessmentReport>) => {
        if (selectedCase?.assessment_report?.id && selectedCase?.id) {
            onUpdateReport(selectedCase.assessment_report.id, selectedCase.id, updates);
        } else {
            console.error("Cannot save report: Missing case or report ID.");
        }
    };

    const renderTabContent = () => {
        if (!selectedCase) return null;
        
        console.log('Rendering tab content for:', { activeTab, selectedCase });
        
        const mainContentLayout = (main: ReactNode) => (
             <div className="flex flex-col gap-6">
                <div>{main}</div>
                <div>
                    {/* Use the new CaseReviewScoresView for tasks 1-3, and DetailedScoresView for task 4 */}
                    {activeTab === 'task4' ? (
                        <DetailedScoresView caseData={selectedCase} />
                    ) : (
                        <CaseReviewScoresView caseData={selectedCase} activeTab={activeTab} />
                    )}
                </div>
            </div>
        );

        switch (activeTab) {
            case 'task1':
                return mainContentLayout(<VideoPlayer media={selectedCase.media} caseData={selectedCase} />);
            case 'task2':
            case 'task3':
                return mainContentLayout(<DocumentViewer documents={selectedCase.documents} />);
            case 'task4':
                // Use the new AssessmentReportEditor component
                return <AssessmentReportEditor caseId={selectedCase.id} onClose={() => {}} />;
            default:
                 return (
                    <div className="placeholder-content">
                        <h3 className="text-xl font-semibold text-theme-main">Content not available</h3>
                    </div>
                );
        }
    };

    return (
        <main className="case-review-container">
            <aside className={`case-navigation ${isCaseListCollapsed ? 'collapsed' : ''}`}>
                <div className="case-navigation-header">
                    {!isCaseListCollapsed && <h3>Case Files</h3>}
                    <button onClick={() => setIsCaseListCollapsed(prev => !prev)} title={isCaseListCollapsed ? "Expand" : "Collapse"} className="p-1 rounded-md text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700">
                        {isCaseListCollapsed ? <ChevronsRightIcon className="h-5 w-5" /> : <ChevronsLeftIcon className="h-5 w-5" />}
                    </button>
                </div>

                {!isCaseListCollapsed && (
                    <>
                        <div className="case-navigation-controls">
                            <div className="relative"><SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" /><input type="text" placeholder="Search cases..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
                            <button onClick={onNewCase} className="btn primary-button"><FilePlusIcon className="h-5 w-5" /> New Case</button>
                        </div>
                        <div className="cases-list">
                            {isCasesLoading ? (
                                <div className="flex h-full items-center justify-center"><LoaderIcon className="h-8 w-8 text-brand-primary" /></div>
                            ) : filteredCases.length > 0 ? (
                                filteredCases.map((c) => <CaseListItem key={c.id} caseData={c} onSelect={onSelectCase} isSelected={selectedCase?.id === c.id} />)
                            ) : (
                                <div className="text-center p-4 text-sm text-theme-secondary">No assessment cases found.</div>
                            )}
                        </div>
                    </>
                )}
            </aside>

            <div className="main-content-area">
                {selectedCase ? (
                   <>
                        <div className="case-header-section">
                           <div className="flex justify-between items-center">
                               <div>
                                   <h2 className="text-2xl font-bold text-theme-main">{selectedCase.candidate_name}</h2>
                                   <p className="text-sm text-theme-secondary">{selectedCase.title} &bull; Created: {new Date(selectedCase.created_at).toLocaleDateString()}</p>
                               </div>
                               <div className="flex items-center gap-4">
                                   <span className={`text-sm font-bold px-3 py-1 rounded-full ${getStatusBadgeClass(selectedCase.status)}`}>{selectedCase.status}</span>
                                   {selectedCase.status === CaseStatus.Intake && <button onClick={() => onStartAnalysis(selectedCase.id)} className="flex items-center gap-2 bg-brand-primary text-white font-semibold py-2 px-4 rounded-lg hover:bg-brand-primary-hover transition-colors"><PlayIcon className="h-5 w-5" /> Start Analysis</button>}
                                   {[CaseStatus.Processing, CaseStatus.QueuedForProcessing, CaseStatus.PreprocessingComplete, CaseStatus.PsychometricAnalysisComplete, CaseStatus.ConsolidatingResults].includes(selectedCase.status) && <button disabled className="flex items-center gap-2 bg-gray-400 text-white font-semibold py-2 px-4 rounded-lg cursor-not-allowed"><LoaderIcon className="h-5 w-5" /> Analysis in Progress...</button>}
                               </div>
                           </div>
                       </div>
                       
                        <div className="tabs-container">
                            <div className="tabs-navigation">
                                {TABS.map(tab => ( <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}><tab.icon className="h-5 w-5" />{tab.label}</button>))}
                           </div>
                        </div>
                       <div className="tab-content">
                           {renderTabContent()}
                       </div>
                   </>
                ) : (
                    <div className="flex h-full items-center justify-center text-center text-theme-secondary p-6">
                        <div><BriefcaseIcon className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" /><h3 className="text-lg font-semibold">Select a Case</h3><p>Choose a case from the list on the left to view its details.</p></div>
                    </div>
                )}
            </div>
            <ChatAssistant activeCase={selectedCase} />
        </main>
    );
};

const getStatusBadgeClass = (status: CaseStatus) => {
    switch (status) {
        case CaseStatus.Intake: return 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
        case CaseStatus.Processing:
        case CaseStatus.QueuedForProcessing:
        case CaseStatus.PreprocessingComplete:
        case CaseStatus.PsychometricAnalysisComplete:
        case CaseStatus.ConsolidatingResults: return 'bg-blue-200 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
        case CaseStatus.ReportDrafted: return 'bg-yellow-200 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
        case CaseStatus.Completed:
        case CaseStatus.Submitted: return 'bg-green-200 text-green-800 dark:bg-green-900 dark:text-green-300';
        case CaseStatus.Error: return 'bg-red-200 text-red-800 dark:bg-red-900 dark:text-red-300';
        default: return 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
};

export default Dashboard;