import React, { useState, useEffect } from 'react';
import { supabaseApi } from '../services/supabaseClient';
import { AssessmentReport, Case } from '../types';
import { SaveIcon, LoaderIcon, CheckSquareIcon } from './Icons';
import TinymceEditor from './TinymceEditor';

interface AssessmentReportEditorProps {
  caseId: string;
  onClose: () => void;
}

const AssessmentReportEditor: React.FC<AssessmentReportEditorProps> = ({ caseId, onClose }) => {
  // State for report data
  const [reportData, setReportData] = useState<AssessmentReport | null>(null);
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [isEditing, setIsEditing] = useState(false); // New state for edit mode
  // Add state for all editable fields
  const [editableReportData, setEditableReportData] = useState({
    overall_report_summary: '',
    strengths_bullets: [] as string[],
    development_bullets: [] as string[],
    strategic_capability_detailed_narrative: '',
    programme_project_management_detailed_narrative: '',
    change_management_detailed_narrative: '',
    financial_management_detailed_narrative: '',
    people_management_detailed_narrative: '',
    quill_content_delta_json: ''
  });

  // Fetch report data
  useEffect(() => {
    const fetchReportData = async () => {
      try {
        setIsLoading(true);
        
        // Fetch case data with report and competency analysis results
        const { data: caseData, error: caseError } = await supabaseApi
          .from('cases')
          .select(`
            *,
            assessment_report:assessment_reports(*),
            competency_analysis_results:competency_analysis_results(*, indicator_scores:indicator_score_items(*))
          `)
          .eq('id', caseId)
          .single();

        if (caseError) throw caseError;

        if (caseData) {
          const typedCaseData = {
            ...caseData,
            assessment_report: Array.isArray(caseData.assessment_report) 
              ? caseData.assessment_report[0] 
              : caseData.assessment_report,
            competency_analysis_results: caseData.competency_analysis_results || []
          } as Case;

          setCaseData(typedCaseData);
          setReportData(typedCaseData.assessment_report || null);
          
          // Set initial editable data
          if (typedCaseData.assessment_report) {
            const report = typedCaseData.assessment_report;
            setEditableReportData({
              overall_report_summary: report.overall_report_summary || '',
              strengths_bullets: report.strengths_bullets || [],
              development_bullets: report.development_bullets || [],
              strategic_capability_detailed_narrative: report.strategic_capability_detailed_narrative || '',
              programme_project_management_detailed_narrative: report.programme_project_management_detailed_narrative || '',
              change_management_detailed_narrative: report.change_management_detailed_narrative || '',
              financial_management_detailed_narrative: report.financial_management_detailed_narrative || '',
              people_management_detailed_narrative: report.people_management_detailed_narrative || '',
              quill_content_delta_json: report.quill_content_delta_json ? JSON.stringify(report.quill_content_delta_json, null, 2) : ''
            });
          }
        }
      } catch (error) {
        console.error('Error fetching report data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (caseId) {
      fetchReportData();
    }
  }, [caseId]);

  // Handle save draft
  const handleSaveDraft = async () => {
    if (!reportData?.id) return;
    
    setIsSaving(true);
    try {
      let parsedQuillContent = null;
      try {
        parsedQuillContent = JSON.parse(editableReportData.quill_content_delta_json);
      } catch (e) {
        // If parsing fails, store as string
        parsedQuillContent = editableReportData.quill_content_delta_json;
      }

      const { error } = await supabaseApi
        .from('assessment_reports')
        .update({
          overall_report_summary: editableReportData.overall_report_summary,
          strengths_bullets: editableReportData.strengths_bullets,
          development_bullets: editableReportData.development_bullets,
          strategic_capability_detailed_narrative: editableReportData.strategic_capability_detailed_narrative,
          programme_project_management_detailed_narrative: editableReportData.programme_project_management_detailed_narrative,
          change_management_detailed_narrative: editableReportData.change_management_detailed_narrative,
          financial_management_detailed_narrative: editableReportData.financial_management_detailed_narrative,
          people_management_detailed_narrative: editableReportData.people_management_detailed_narrative,
          quill_content_delta_json: parsedQuillContent,
          last_updated_at: new Date().toISOString()
        })
        .eq('id', reportData.id);

      if (error) throw error;
      
      // Update local state
      setReportData(prev => prev ? {
        ...prev,
        overall_report_summary: editableReportData.overall_report_summary,
        strengths_bullets: editableReportData.strengths_bullets,
        development_bullets: editableReportData.development_bullets,
        strategic_capability_detailed_narrative: editableReportData.strategic_capability_detailed_narrative,
        programme_project_management_detailed_narrative: editableReportData.programme_project_management_detailed_narrative,
        change_management_detailed_narrative: editableReportData.change_management_detailed_narrative,
        financial_management_detailed_narrative: editableReportData.financial_management_detailed_narrative,
        people_management_detailed_narrative: editableReportData.people_management_detailed_narrative,
        quill_content_delta_json: parsedQuillContent
      } : null);
      
      // Exit edit mode after successful save
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving draft:', error);
      alert('Failed to save draft. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle finalize report
  const handleFinalizeReport = async () => {
    if (!reportData?.id) return;
    
    setIsFinalizing(true);
    try {
      let parsedQuillContent = null;
      try {
        parsedQuillContent = JSON.parse(editableReportData.quill_content_delta_json);
      } catch (e) {
        // If parsing fails, store as string
        parsedQuillContent = editableReportData.quill_content_delta_json;
      }

      const { error } = await supabaseApi
        .from('assessment_reports')
        .update({
          overall_report_summary: editableReportData.overall_report_summary,
          strengths_bullets: editableReportData.strengths_bullets,
          development_bullets: editableReportData.development_bullets,
          strategic_capability_detailed_narrative: editableReportData.strategic_capability_detailed_narrative,
          programme_project_management_detailed_narrative: editableReportData.programme_project_management_detailed_narrative,
          change_management_detailed_narrative: editableReportData.change_management_detailed_narrative,
          financial_management_detailed_narrative: editableReportData.financial_management_detailed_narrative,
          people_management_detailed_narrative: editableReportData.people_management_detailed_narrative,
          quill_content_delta_json: parsedQuillContent,
          status: 'Completed',
          last_updated_at: new Date().toISOString()
        })
        .eq('id', reportData.id);

      if (error) throw error;
      
      // Update local state
      setReportData(prev => prev ? {
        ...prev,
        overall_report_summary: editableReportData.overall_report_summary,
        strengths_bullets: editableReportData.strengths_bullets,
        development_bullets: editableReportData.development_bullets,
        strategic_capability_detailed_narrative: editableReportData.strategic_capability_detailed_narrative,
        programme_project_management_detailed_narrative: editableReportData.programme_project_management_detailed_narrative,
        change_management_detailed_narrative: editableReportData.change_management_detailed_narrative,
        financial_management_detailed_narrative: editableReportData.financial_management_detailed_narrative,
        people_management_detailed_narrative: editableReportData.people_management_detailed_narrative,
        quill_content_delta_json: parsedQuillContent,
        status: 'Completed'
      } : null);
      
      // Exit edit mode after successful finalization
      setIsEditing(false);
      
      alert('Report finalized successfully!');
    } catch (error) {
      console.error('Error finalizing report:', error);
      alert('Failed to finalize report. Please try again.');
    } finally {
      setIsFinalizing(false);
    }
  };

  // Helper function to handle bullet point changes
  const handleBulletChange = (field: 'strengths_bullets' | 'development_bullets', index: number, value: string) => {
    setEditableReportData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  // Helper function to add a new bullet point
  const addBulletPoint = (field: 'strengths_bullets' | 'development_bullets') => {
    setEditableReportData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  // Helper function to remove a bullet point
  const removeBulletPoint = (field: 'strengths_bullets' | 'development_bullets', index: number) => {
    setEditableReportData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  // Render loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoaderIcon className="h-8 w-8 animate-spin text-brand-primary" />
        <span className="ml-2">Loading report data...</span>
      </div>
    );
  }

  // Render error state
  if (!caseData || !reportData) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-semibold text-red-600">Error Loading Report</h2>
        <p className="mt-2">Could not load the assessment report data.</p>
        <button
          onClick={onClose}
          className="mt-4 px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="report-editor-page h-full flex flex-col">
      {/* Header & Actions */}
      <header className="report-editor-header bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {isEditing ? 'Editing Report' : 'Assessment Report'} for {caseData.candidate_name}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {caseData.company} | Status: {reportData.status}
          </p>
        </div>
        <div className="flex space-x-3">
          {isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveDraft}
                disabled={isSaving}
                className="flex items-center px-4 py-2 bg-green-700 dark:bg-yellow-500 text-white dark:text-gray-900 rounded-md hover:bg-green-800 dark:hover:bg-yellow-600 disabled:opacity-50"
              >
                {isSaving ? (
                  <>
                    <LoaderIcon className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <SaveIcon className="h-4 w-4 mr-2" />
                    Save Draft
                  </>
                )}
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 bg-green-700 dark:bg-yellow-500 text-white dark:text-gray-900 rounded-md hover:bg-green-800 dark:hover:bg-yellow-600"
            >
              Edit Report
            </button>
          )}
        </div>
      </header>

      <div className="report-editor-grid flex flex-1 overflow-hidden">
        {/* Main Content Area */}
        <main className="editor-main-panel flex-1 overflow-auto p-6">
          <div className="max-w-6xl mx-auto">
            {/* Document Header */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Draft Assessment Report
              </h2>
            </div>

            {/* Case Summary */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Case Summary
              </h3>
              <div className="overflow-hidden border border-gray-200 dark:border-gray-700 rounded-lg">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Field</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Value</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Source</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    <tr>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">Candidate Name</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{caseData.candidate_name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">Case Input</td>
                    </tr>
                    <tr>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">Case Title</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{caseData.title}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">Case Input</td>
                    </tr>
                    <tr>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">Organization</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{caseData.company}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">Case Input</td>
                    </tr>
                    <tr>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">Created Date</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                        {caseData.created_at ? new Date(caseData.created_at).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">System</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Overall Report Summary */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                1. Overall Report Summary (Concise View)
              </h3>
              <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                {isEditing ? (
                  <textarea
                    value={editableReportData.overall_report_summary}
                    onChange={(e) => setEditableReportData(prev => ({...prev, overall_report_summary: e.target.value}))}
                    className="w-full h-40 p-4 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Enter overall report summary..."
                  />
                ) : (
                  <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                    {editableReportData.overall_report_summary || 'No summary available'}
                  </p>
                )}
              </div>
            </div>

            {/* Strengths, Development Areas & Recommendations */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                2. Strengths, Development Areas & Recommendations
              </h3>
              <div className="overflow-hidden border border-gray-200 dark:border-gray-700 rounded-lg">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Section</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Content (Bulleted Lists)</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Source</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    <tr>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">Strengths</td>
                      <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                        {isEditing ? (
                          <div className="space-y-2">
                            {editableReportData.strengths_bullets.map((strength, index) => (
                              <div key={index} className="flex items-center">
                                <textarea
                                  value={strength}
                                  onChange={(e) => handleBulletChange('strengths_bullets', index, e.target.value)}
                                  className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                  placeholder={`Strength ${index + 1}...`}
                                />
                                <button
                                  onClick={() => removeBulletPoint('strengths_bullets', index)}
                                  className="ml-2 px-2 py-1 text-red-600 hover:text-red-800"
                                >
                                  Remove
                                </button>
                              </div>
                            ))}
                            <button
                              onClick={() => addBulletPoint('strengths_bullets')}
                              className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                            >
                              Add Strength
                            </button>
                          </div>
                        ) : (
                          <ul className="list-disc pl-5 space-y-1">
                            {editableReportData.strengths_bullets?.map((strength, index) => (
                              <li key={index}>{strength}</li>
                            )) || <li>No strengths provided</li>}
                          </ul>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">AI Synthesis</td>
                    </tr>
                    <tr>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">Development Areas</td>
                      <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                        {isEditing ? (
                          <div className="space-y-2">
                            {editableReportData.development_bullets.map((dev, index) => (
                              <div key={index} className="flex items-center">
                                <textarea
                                  value={dev}
                                  onChange={(e) => handleBulletChange('development_bullets', index, e.target.value)}
                                  className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                  placeholder={`Development area ${index + 1}...`}
                                />
                                <button
                                  onClick={() => removeBulletPoint('development_bullets', index)}
                                  className="ml-2 px-2 py-1 text-red-600 hover:text-red-800"
                                >
                                  Remove
                                </button>
                              </div>
                            ))}
                            <button
                              onClick={() => addBulletPoint('development_bullets')}
                              className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                            >
                              Add Development Area
                            </button>
                          </div>
                        ) : (
                          <ul className="list-disc pl-5 space-y-1">
                            {editableReportData.development_bullets?.map((dev, index) => (
                              <li key={index}>{dev}</li>
                            )) || <li>No development areas provided</li>}
                          </ul>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">AI Synthesis</td>
                    </tr>
                    <tr>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">Development Recommendations</td>
                      <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                        No recommendations provided
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">AI Synthesis</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Competency Detailed Narratives */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                3. Competency Detailed Narratives
              </h3>
              
              {/* Strategic Capability & Leadership */}
              <div className="mb-6">
                <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  3.1. Strategic Capability & Leadership
                </h4>
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    AI-Generated Score: {reportData?.strategic_capability_score?.toFixed(1) || 'N/A'}
                  </p>
                  {isEditing ? (
                    <textarea
                      value={editableReportData.strategic_capability_detailed_narrative}
                      onChange={(e) => setEditableReportData(prev => ({...prev, strategic_capability_detailed_narrative: e.target.value}))}
                      className="w-full h-40 p-4 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="Enter strategic capability narrative..."
                    />
                  ) : (
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                      {editableReportData.strategic_capability_detailed_narrative || 'No detailed narrative available'}
                    </p>
                  )}
                </div>
              </div>
              
              {/* Programme & Project Management */}
              <div className="mb-6">
                <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  3.2. Programme & Project Management
                </h4>
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    AI-Generated Score: {reportData?.programme_project_management_score?.toFixed(1) || 'N/A'}
                  </p>
                  {isEditing ? (
                    <textarea
                      value={editableReportData.programme_project_management_detailed_narrative}
                      onChange={(e) => setEditableReportData(prev => ({...prev, programme_project_management_detailed_narrative: e.target.value}))}
                      className="w-full h-40 p-4 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="Enter programme & project management narrative..."
                    />
                  ) : (
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                      {editableReportData.programme_project_management_detailed_narrative || 'No detailed narrative available'}
                    </p>
                  )}
                </div>
              </div>
              
              {/* Change Management */}
              <div className="mb-6">
                <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  3.3. Change Management
                </h4>
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    AI-Generated Score: {reportData?.change_management_score?.toFixed(1) || 'N/A'}
                  </p>
                  {isEditing ? (
                    <textarea
                      value={editableReportData.change_management_detailed_narrative}
                      onChange={(e) => setEditableReportData(prev => ({...prev, change_management_detailed_narrative: e.target.value}))}
                      className="w-full h-40 p-4 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="Enter change management narrative..."
                    />
                  ) : (
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                      {editableReportData.change_management_detailed_narrative || 'No detailed narrative available'}
                    </p>
                  )}
                </div>
              </div>
              
              {/* Financial Management */}
              <div className="mb-6">
                <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  3.4. Financial Management
                </h4>
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    AI-Generated Score: {reportData?.financial_management_score?.toFixed(1) || 'N/A'}
                  </p>
                  {isEditing ? (
                    <textarea
                      value={editableReportData.financial_management_detailed_narrative}
                      onChange={(e) => setEditableReportData(prev => ({...prev, financial_management_detailed_narrative: e.target.value}))}
                      className="w-full h-40 p-4 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="Enter financial management narrative..."
                    />
                  ) : (
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                      {editableReportData.financial_management_detailed_narrative || 'No detailed narrative available'}
                    </p>
                  )}
                </div>
              </div>
              
              {/* People Management & Empowerment */}
              <div className="mb-6">
                <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  3.5. People Management & Empowerment
                </h4>
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    AI-Generated Score: {reportData?.people_management_score?.toFixed(1) || 'N/A'}
                  </p>
                  {isEditing ? (
                    <textarea
                      value={editableReportData.people_management_detailed_narrative}
                      onChange={(e) => setEditableReportData(prev => ({...prev, people_management_detailed_narrative: e.target.value}))}
                      className="w-full h-40 p-4 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="Enter people management narrative..."
                    />
                  ) : (
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                      {editableReportData.people_management_detailed_narrative || 'No detailed narrative available'}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Evidence Appendix */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                4. Evidence Appendix (AI Source Data)
              </h3>
              <div className="overflow-hidden border border-gray-200 dark:border-gray-700 rounded-lg">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Competency</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Indicator</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Raw Score</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Snippets (Truncated Examples)</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {caseData?.competency_analysis_results?.flatMap((result, resultIdx) => 
                      result.IndicatorScores?.map((indicator, indicatorIdx) => (
                        <tr key={`${resultIdx}-${indicatorIdx}`}>
                          {indicatorIdx === 0 ? (
                            <td 
                              className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white align-top" 
                              rowSpan={result.IndicatorScores?.length || 1}
                            >
                              {result.competency_name}
                            </td>
                          ) : null}
                          <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                            {indicator.indicator_name}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                            {indicator.score?.toFixed(1) || 'N/A'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                            {Array.isArray(indicator.evidence_snippets_json) && indicator.evidence_snippets_json.length > 0 ? (
                              <div className="space-y-2">
                                {indicator.evidence_snippets_json.slice(0, 2).map((snippet: any, snippetIdx: number) => (
                                  <div key={snippetIdx} className="text-xs">
                                    <p className="font-medium">Text:</p>
                                    <p className="mb-1">{snippet.Text || snippet.text || 'No text available'}</p>
                                    <p className="font-medium">Source:</p>
                                    <p>{snippet.Source || snippet.source || 'No source available'}</p>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p>No evidence snippets available</p>
                            )}
                          </td>
                        </tr>
                      ))
                    ) || (
                      <tr>
                        <td colSpan={4} className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-300">
                          No evidence data available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AssessmentReportEditor;