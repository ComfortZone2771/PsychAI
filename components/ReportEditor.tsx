import React, { useState, useEffect } from 'react';
import { Case, AssessmentReport } from '../types';
import { EditIcon, SaveIcon, LoaderIcon } from './Icons';

interface ReportEditorProps {
    caseData: Case | null;
    onSaveReport: (updatedReport: Partial<AssessmentReport>) => Promise<void> | void;
}

const ReportEditor: React.FC<ReportEditorProps> = ({ caseData, onSaveReport }) => {
    const report = caseData?.assessment_report;
    const [summary, setSummary] = useState('');
    const [strengths, setStrengths] = useState('');
    const [devAreas, setDevAreas] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (report) {
            setSummary(report.overall_report_summary || '');
            // Handle strengths_bullets as array or parse from string if needed
            if (Array.isArray(report.strengths_bullets)) {
                setStrengths(report.strengths_bullets.join('\n'));
            } else if (typeof report.strengths_bullets === 'string') {
                try {
                    const parsed = JSON.parse(report.strengths_bullets);
                    setStrengths(Array.isArray(parsed) ? parsed.join('\n') : report.strengths_bullets);
                } catch {
                    setStrengths(report.strengths_bullets);
                }
            } else {
                setStrengths('');
            }
            
            // Handle development_bullets as array or parse from string if needed
            if (Array.isArray(report.development_bullets)) {
                setDevAreas(report.development_bullets.join('\n'));
            } else if (typeof report.development_bullets === 'string') {
                try {
                    const parsed = JSON.parse(report.development_bullets);
                    setDevAreas(Array.isArray(parsed) ? parsed.join('\n') : report.development_bullets);
                } catch {
                    setDevAreas(report.development_bullets);
                }
            } else {
                setDevAreas('');
            }
        }
    }, [report]);

    const handleSave = async () => {
        setIsSaving(true);
        await onSaveReport({
            overall_report_summary: summary,
            strengths_bullets: strengths.split('\n').filter(s => s.trim() !== ''),
            development_bullets: devAreas.split('\n').filter(d => d.trim() !== ''),
        });
        setIsSaving(false);
    };

    if (!caseData) {
        return <div className="placeholder-content">Select a case to view the report editor.</div>;
    }

    if (!report) {
        return (
            <div className="placeholder-content">
                <div>
                    <EditIcon className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                    <h3 className="text-lg font-semibold">Report Not Generated</h3>
                    <p className="text-sm text-theme-secondary">The assessment report for this case is still being processed or has not been generated yet.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-theme-main">Edit Assessment Report</h2>
                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="flex items-center gap-2 bg-brand-primary text-white font-semibold py-2 px-4 rounded-lg hover:bg-brand-primary-hover transition-colors disabled:bg-gray-400"
                >
                    {isSaving ? <LoaderIcon className="h-5 w-5" /> : <SaveIcon className="h-5 w-5" />}
                    {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>
            <div className="report-editor-card">
                <h3>Overall Summary</h3>
                <div className="form-group">
                    <textarea
                        value={summary}
                        onChange={(e) => setSummary(e.target.value)}
                        placeholder="Enter overall summary..."
                        className="min-h-[150px]"
                    />
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="report-editor-card">
                    <h3>Strengths</h3>
                    <div className="form-group">
                        <textarea
                            value={strengths}
                            onChange={(e) => setStrengths(e.target.value)}
                            placeholder="Enter strengths, one per line..."
                            className="min-h-[200px]"
                        />
                    </div>
                </div>
                 <div className="report-editor-card">
                    <h3>Development Areas</h3>
                    <div className="form-group">
                         <textarea
                            value={devAreas}
                            onChange={(e) => setDevAreas(e.target.value)}
                            placeholder="Enter development areas, one per line..."
                            className="min-h-[200px]"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportEditor;