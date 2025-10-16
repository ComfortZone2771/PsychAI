import React, { useState } from 'react';
import { Case, CompetencyAnalysisResult, IndicatorScore } from '../types';
import { ChevronRightIcon, LoaderIcon } from './Icons';

// Define the competency structure to match the HTML structure
const COMPETENCY_STRUCTURE = [
    { name: 'Strategic Capability & Leadership' },
    { name: 'Programme & Project Management' },
    { name: 'People Management & Empowerment' },
    { name: 'Financial Management' },
    { name: 'Change Management' },
];

// Function to get score color class based on score value
const getScoreColorClass = (score: number | undefined) => {
    if (score === undefined || score === null) return 'score-unknown';
    if (score >= 3.5) return 'score-high';
    if (score >= 2.5) return 'score-medium';
    return 'score-low';
};

// Add this new function to determine the item border class
const getScoreItemClass = (score: number | undefined) => {
    if (score === undefined || score === null) return '';
    if (score >= 3.5) return 'high-score';
    if (score >= 2.5) return 'medium-score';
    return 'low-score';
};

// Component for individual indicator item
const IndicatorItem: React.FC<{
    indicator: IndicatorScore;
    taskNumber: number;
}> = ({ indicator, taskNumber }) => {
    console.log('IndicatorItem props:', { indicator, taskNumber });

    // Handle both possible property names for evaluation
    const evaluationText = indicator.evaluation || (indicator as any).rationale || 'No evaluation provided for this indicator.';
    
    // State for evidence toggle
    const [isEvidenceExpanded, setIsEvidenceExpanded] = useState(false);

    // Parse evidence snippets from the indicator
    let evidenceSnippets = [];
    try {
        // Check if evidence_snippets_json exists and is a string that needs parsing
        if (indicator.evidence_snippets_json) {
            if (typeof indicator.evidence_snippets_json === 'string') {
                evidenceSnippets = JSON.parse(indicator.evidence_snippets_json);
            } else {
                evidenceSnippets = indicator.evidence_snippets_json;
            }
        }
    } catch (e) {
        console.error('Error parsing evidence snippets:', e);
    }

    // Parse the evaluation text to extract task-specific information
    const getTaskSpecificEvaluation = () => {
        const taskRegex = new RegExp(
            `Task\\s*\\(\\s*Task\\s*${taskNumber}\\s*-\\s*Score:\\s*(\\d+(?:,\\d+)?(?:\\.\\d+)?)\\s*\\):\\s*([\\s\\S]*?)(?=\\s*---\\s*Task|\\s*$)`,
            'i'
        );
        const match = taskRegex.exec(evaluationText);
        if (match && match[2]) {
            return match[2].trim();
        }
        return evaluationText;
    };

    // Extract task-specific score
    const getTaskSpecificScore = () => {
        const scoreRegex = new RegExp(
            `Task\\s*\\(\\s*Task\\s*${taskNumber}\\s*-\\s*Score:\\s*(\\d+(?:,\\d+)?(?:\\.\\d+)?)\\s*\\)`,
            'i'
        );
        const match = evaluationText.match(scoreRegex);
        if (match && match[1]) {
            return parseFloat(match[1].replace(',', '.'));
        }
        return indicator.score;
    };

    const taskSpecificScore = getTaskSpecificScore();
    const taskSpecificEvaluation = getTaskSpecificEvaluation();

    return (
        <div className={`competency-item ${getScoreItemClass(taskSpecificScore)}`}>
            <div className="competency-header">
                <div className="competency-name">{indicator.indicator_name}</div>
                <div className={`competency-score ${getScoreColorClass(taskSpecificScore)}`}>
                    {taskSpecificScore !== undefined ? taskSpecificScore.toFixed(1) : 'N/A'}
                </div>
            </div>
            <div className="competency-evaluation">
                <span className="evaluation-text-prefix">Evaluation: </span>
                <span className="evaluation-text-content">{taskSpecificEvaluation}</span>
                {evidenceSnippets && evidenceSnippets.length > 0 && (
                    <button
                        ref={el => {
                            if (el) {
                                el.setAttribute('aria-expanded', isEvidenceExpanded ? 'true' : 'false');
                            }
                        }}
                        onClick={() => setIsEvidenceExpanded(!isEvidenceExpanded)}
                        className="btn-toggle evidence-toggle-button"
                        type="button"
                    >
                        <ChevronRightIcon className="icon" />
                        View Evidence
                    </button>
                )}
                <div className={`collapse ${isEvidenceExpanded ? 'expanded' : ''}`}>
                    <div>
                        <div className="evidence-details-container">
                            <div className="evidence-snippets-container">
                                {(evidenceSnippets || []).map((snippet: any, index: number) => (
                                    <div key={index} className="evidence-snippet">
                                        <p className="snippet-text">"{snippet.text || snippet.Text || 'No text available'}"</p>
                                        <p className="snippet-source">Source: {snippet.source || snippet.Source || 'No source available'}</p>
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

// Component for competency group
const CompetencyGroup: React.FC<{ 
    competencyName: string; 
    competencyResult: CompetencyAnalysisResult | undefined;
    taskNumber: number;
}> = ({ competencyName, competencyResult, taskNumber }) => {
    // Get indicator scores for this competency
    // Handle both possible property names for indicator scores
    const indicators = competencyResult?.IndicatorScores || (competencyResult as any)?.indicator_scores || [];
    
    console.log('CompetencyGroup indicators:', {
        competencyName,
        indicatorsCount: indicators.length,
        indicators: indicators.map((ind: any) => ({
            name: ind.indicator_name,
            score: ind.score,
            evaluation: ind.evaluation || ind.rationale
        }))
    });
    
    // Calculate average score for this competency based on task-specific scores
    const calculateAverageScore = () => {
        if (!indicators.length) return undefined;
        
        let sum = 0;
        let count = 0;
        
        indicators.forEach((indicator: any) => {
            // Handle both possible property names for evaluation
            const evaluationText = indicator.evaluation || indicator.rationale || '';
            
            // Try to get task-specific score first
            if (evaluationText) {
                const scoreRegex = new RegExp(
                    `Task\\s*\\(\\s*Task\\s*${taskNumber}\\s*-\\s*Score:\\s*(\\d+(?:,\\d+)?(?:\\.\\d+)?)\\s*\\)`,
                    'i'
                );
                
                const match = evaluationText.match(scoreRegex);
                if (match && match[1]) {
                    const score = parseFloat(match[1].replace(',', '.'));
                    sum += score;
                    count++;
                    return;
                }
            }
            
            // If no task-specific score found, use the general score
            sum += indicator.score || 0;
            count++;
        });
        
        return count > 0 ? sum / count : undefined;
    };
    
    const averageScore = calculateAverageScore();
    
    return (
        <div className="competency-group">
            <div className="competency-title">
                <div className="competency-header-left">
                    <span className="competency-name">{competencyName}</span>
                    <div className="task-average">
                        <span className="label">Average Score:</span>
                        <span className={`value ${getScoreColorClass(averageScore)}`}>
                            {averageScore !== undefined ? averageScore.toFixed(1) : 'N/A'}
                        </span>
                    </div>
                </div>
                <span className="task-indicator">TASK {taskNumber}</span>
            </div>
            <div className="competency-items">
                {indicators.length > 0 ? (
                    indicators.map((indicator: any, index: number) => (
                        <IndicatorItem 
                            key={index} 
                            indicator={indicator} 
                            taskNumber={taskNumber} 
                        />
                    ))
                ) : (
                    <div className="competency-item score-unknown">
                        <div className="competency-header">
                            <div className="competency-name">[Indicator Name Placeholder]</div>
                            <div className="competency-score score-unknown">[Score]</div>
                        </div>
                        <div className="competency-evaluation">
                            <span className="evaluation-text-prefix">Evaluation: </span>
                            <span className="evaluation-text-content">[Evaluation text placeholder...]</span>
                            <button className="btn-toggle evidence-toggle-button" type="button" aria-expanded="false">
                                <ChevronRightIcon className="icon" />
                                View Evidence
                            </button>
                            <div className="collapse evidence-details-container">
                                <div className="evidence-detail evidence-snippets-container">
                                    <p className="text-muted placeholder-text text-center py-2">No evidence snippets available.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

interface CaseReviewScoresViewProps {
    caseData: Case | null;
    activeTab: string;
}

const CaseReviewScoresView: React.FC<CaseReviewScoresViewProps> = ({ caseData, activeTab }) => {
    // Determine task number based on active tab
    const getTaskNumber = () => {
        switch (activeTab) {
            case 'task1': return 1;
            case 'task2': return 2;
            case 'task3': return 3;
            default: return 1;
        }
    };
    
    const taskNumber = getTaskNumber();
    
    // Debug logging
    console.log('CaseReviewScoresView rendered with:', { caseData, activeTab, taskNumber });
    
    // Log competency analysis results structure
    if (caseData?.competency_analysis_results) {
        console.log('Competency analysis results structure:', caseData.competency_analysis_results.map(car => ({
            id: car.id,
            competency_name: car.competency_name,
            IndicatorScores: car.IndicatorScores,
            indicator_scores: (car as any).indicator_scores,
            IndicatorScoresCount: car.IndicatorScores?.length,
            indicator_scoresCount: (car as any).indicator_scores?.length,
            firstIndicator: car.IndicatorScores?.[0] ? {
                ...car.IndicatorScores[0],
                evidence_snippets_json_type: typeof (car.IndicatorScores[0] as any).evidence_snippets_json,
                evidence_snippets_json: (car.IndicatorScores[0] as any).evidence_snippets_json
            } : null
        })));
    }
    
    if (!caseData) {
        console.log('No case data available');
        return (
            <div className="scores-container h-full flex items-center justify-center">
                <p className="text-center text-theme-secondary">Select a case to see details.</p>
            </div>
        );
    }
    
    // Check if we have actual data to display
    const hasDataToDisplay = caseData.competency_analysis_results && caseData.competency_analysis_results.length > 0;
    console.log('Data availability check:', { 
        hasCompetencyResults: !!caseData.competency_analysis_results,
        competencyResultsCount: caseData.competency_analysis_results?.length,
        hasDataToDisplay 
    });
    
    // Show processing message only if we don't have data
    if (!hasDataToDisplay) {
        console.log('Showing processing message - no data to display');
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
    
    console.log('Rendering actual scores data');
    
    return (
        <div className="scores-container">
            <div className="scores-header">
                <div>
                    <h3 className="scores-title text-xl font-bold">{caseData.candidate_name}</h3>
                    <p className="text-sm text-theme-secondary">{caseData.company}</p>
                </div>
            </div>
            <div id="scoresDisplayArea" className="scores-display-area custom-scrollbar">
                {COMPETENCY_STRUCTURE.map((comp, index) => {
                    const competencyResult = caseData.competency_analysis_results?.find(
                        res => res.competency_name === comp.name
                    );
                    console.log(`Competency ${comp.name}:`, { 
                        competencyResult,
                        indicatorScores: competencyResult?.IndicatorScores,
                        indicatorScoresCount: competencyResult?.IndicatorScores?.length,
                        firstIndicator: competencyResult?.IndicatorScores?.[0]
                    });
                    return (
                        <div key={index}>
                            <CompetencyGroup 
                                competencyName={comp.name}
                                competencyResult={competencyResult}
                                taskNumber={taskNumber}
                            />
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default CaseReviewScoresView;