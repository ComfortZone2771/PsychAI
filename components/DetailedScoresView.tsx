import React, { useState } from 'react';
// FIX: Import `CaseStatus` enum to resolve reference errors.
import { Case, AssessmentReport, CompetencyAnalysisResult, CaseStatus } from '../types';
import { ChevronRightIcon, LoaderIcon } from './Icons';

const COMPETENCY_STRUCTURE = [
    { name: 'Strategic Capability & Leadership', scoreKey: 'strategic_capability_score', narrativeKey: 'strategic_capability_detailed_narrative' },
    { name: 'Programme & Project Management', scoreKey: 'programme_project_management_score', narrativeKey: 'programme_project_management_detailed_narrative' },
    { name: 'Change Management', scoreKey: 'change_management_score', narrativeKey: 'change_management_detailed_narrative' },
    { name: 'Financial Management', scoreKey: 'financial_management_score', narrativeKey: 'financial_management_detailed_narrative' },
    { name: 'People Management & Empowerment', scoreKey: 'people_management_score', narrativeKey: 'people_management_detailed_narrative' },
];

const getScoreColor = (score: number) => {
    if (score >= 4) return 'score-good';
    if (score >= 2.5) return 'score-average';
    return 'score-needs-work';
};

const CompetencyItem: React.FC<{ competency: any; report: AssessmentReport | undefined, competencyResult: CompetencyAnalysisResult | undefined }> = ({ competency, report, competencyResult }) => {
    const [isEvidenceExpanded, setIsEvidenceExpanded] = useState(false);
    const score = report?.[competency.scoreKey as keyof AssessmentReport] as number | undefined;
    const narrative = report?.[competency.narrativeKey as keyof AssessmentReport] as string | undefined;
    
    // Parse evidence snippets from the evidence_of_capabilities field in the report
    let evidenceSnippets = [];
    if (report?.evidence_of_capabilities) {
        try {
            // The evidence_of_capabilities is stored as a JSON string
            const evidenceData = typeof report.evidence_of_capabilities === 'string' 
                ? JSON.parse(report.evidence_of_capabilities) 
                : report.evidence_of_capabilities;
            
            // Extract evidence snippets for this competency
            const competencyKey = competency.name.replace(/\s+/g, '');
            if (evidenceData[competencyKey]) {
                evidenceSnippets = evidenceData[competencyKey].flatMap((item: any) => 
                    item.Snippets?.map((snippet: any) => ({
                        text: snippet.Text || snippet.text || 'No text available',
                        source: snippet.Source || snippet.source || 'No source available'
                    })) || []
                );
            }
        } catch (e) {
            console.error('Error parsing evidence snippets:', e);
        }
    }

    return (
        <div className="competency-group">
            <div className="competency-header">
                <h4 className="competency-name">{competency.name}</h4>
                {score !== undefined && score !== null && (
                    <div className={`competency-score ${getScoreColor(score)}`}>
                        {score.toFixed(1)} / 5.0
                    </div>
                )}
            </div>
            <div className="competency-evaluation">
                <p>
                    <span className="evaluation-text-prefix">AI Evaluation: </span>
                    {narrative || 'Narrative pending generation...'}
                </p>
                {evidenceSnippets && evidenceSnippets.length > 0 && (
                     <button
                        ref={el => {
                            if (el) {
                                el.setAttribute('aria-expanded', isEvidenceExpanded ? 'true' : 'false');
                            }
                        }}
                        onClick={() => setIsEvidenceExpanded(!isEvidenceExpanded)}
                        className="btn-toggle evidence-toggle-button"
                    >
                        <ChevronRightIcon className="icon" />
                        Show Supporting Evidence
                    </button>
                )}
                <div className={`collapse ${isEvidenceExpanded ? 'expanded' : ''}`}>
                    <div>
                        <div className="evidence-details-container">
                             <div className="evidence-snippets-container">
                                 {(evidenceSnippets || []).map((snippet: any, index: number) => (
                                    <div key={index} className="evidence-snippet">
                                        <p className="snippet-text">"{snippet.text}"</p>
                                        <p className="snippet-source">Source: {snippet.source}</p>
                                    </div>
                                 ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};


interface DetailedScoresViewProps {
  caseData: Case | null;
}

const DetailedScoresView: React.FC<DetailedScoresViewProps> = ({ caseData }) => {
    if (!caseData) {
        return (
            <div className="scores-container h-full flex items-center justify-center">
                 <p className="text-center text-theme-secondary">Select a case to see details.</p>
            </div>
        );
    }
    
    const isProcessing = ![CaseStatus.ReportDrafted, CaseStatus.Completed, CaseStatus.Submitted, CaseStatus.Error].includes(caseData.status);

    if (isProcessing) {
         return (
            <div className="scores-container h-full flex items-center justify-center">
                <div className="text-center text-theme-secondary">
                    <LoaderIcon className="h-8 w-8 mx-auto mb-2" />
                    <p>AI analysis in progress...</p>
                    <p className="text-xs mt-1">Scores and narratives will appear here automatically when ready.</p>
                </div>
            </div>
        );
    }

    if (!caseData.assessment_report) {
         return (
            <div className="scores-container h-full flex items-center justify-center">
                <div className="text-center text-theme-secondary">
                    <p>Assessment report data could not be loaded for this case.</p>
                </div>
            </div>
        );
    }
    
    return (
        <div className="scores-container">
            <div className="scores-header">
                <div>
                    <h3 className="scores-title text-xl font-bold">{caseData.candidate_name}</h3>
                    <p className="text-sm text-theme-secondary">{caseData.company}</p>
                </div>
            </div>
            <div className="scores-display-area">
                {COMPETENCY_STRUCTURE.map(comp => {
                    const competencyResult = caseData.competency_analysis_results?.find(res => res.competency_name === comp.name);
                    return <CompetencyItem key={comp.name} competency={comp} report={caseData.assessment_report} competencyResult={competencyResult} />;
                })}
            </div>
        </div>
    );
};

export default DetailedScoresView;