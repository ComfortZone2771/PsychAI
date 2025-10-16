import React, { useState, useMemo } from 'react';
import { Case } from '../types';
import { XIcon, UploadIcon, LoaderIcon } from './Icons';
import * as C from '../constants';

interface NewAssessmentCaseModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: { 
        caseDetails: Omit<Case, 'id'|'created_at'|'last_updated_at'|'user_id'|'created_by_id'|'organization_id'|'status'|'assessment_report'|'media'|'documents'|'type'>,
        files: { video: File | null, documents: File[] }
    }) => void;
}

const initialFormData: Omit<Case, 'id'|'created_at'|'last_updated_at'|'user_id'|'created_by_id'|'organization_id'|'status'|'assessment_report'|'media'|'documents'|'type'> = {
    candidate_name: '',
    candidate_pronoun: '',
    company: '',
    title: '',
    description: '',
    cpp_score: '',
    primary_opp_style: '',
    secondary_opp_styles: [],
    opp_team_roles: [],
    cpp_problem_solving_styles: [],
    opp_persuasiveness: '',
    opp_pragmatism: '',
    opp_optimism: '',
    opp_attention_to_detail: '',
    opp_rule_abiding: '',
    additional_observations: '',
    cpp_complexity_insight: '',
    thinking_style_notes: '',
    coping_style_notes: '',
    learning_potential: '',
    overall_psychometric_score: undefined
};

const PAGES = [
    "Case & Candidate Details",
    "Strategic Capability & Leadership",
    "Programme & Project Management",
    "Other Competencies Data",
    "Notes & Observations",
    "Review & Generate"
];

const NewAssessmentCaseModal: React.FC<NewAssessmentCaseModalProps> = ({ isOpen, onClose, onSubmit }) => {
    const [page, setPage] = useState(0);
    const [formData, setFormData] = useState(initialFormData);
    const [files, setFiles] = useState<{ video: File | null, documents: File[] }>({ video: null, documents: [] });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleNext = () => setPage(p => Math.min(p + 1, PAGES.length - 1));
    const handleBack = () => setPage(p => Math.max(p - 1, 0));

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };
    
    const handleMultiSelectChange = (name: keyof typeof initialFormData, value: string) => {
        setFormData(prev => {
            const existing = (prev[name] as string[]) || [];
            const newValues = existing.includes(value) ? existing.filter(item => item !== value) : [...existing, value];
            return {
                ...prev,
                [name]: newValues
            };
        });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, files: inputFiles } = e.target;
        if (!inputFiles) return;

        if (name === 'video') {
            setFiles(prev => ({ ...prev, video: inputFiles[0] || null }));
        } else if (name === 'documents') {
            setFiles(prev => ({ ...prev, documents: Array.from(inputFiles) }));
        }
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        await onSubmit({ caseDetails: formData, files });
        setFormData(initialFormData);
        setFiles({ video: null, documents: [] });
        setPage(0);
        setIsSubmitting(false);
    };

    const renderPageContent = () => {
        switch (page) {
            case 0: return (
                <>
                    <Input name="candidate_name" label="Candidate Full Name" value={formData.candidate_name} onChange={handleChange} required />
                    <Input name="title" label="Case Title / Position" value={formData.title} onChange={handleChange} />
                    <Select name="candidate_pronoun" label="Pronoun" value={formData.candidate_pronoun} onChange={handleChange} options={['He/Him', 'She/Her', 'They/Them']} />
                    <Input name="company" label="Requesting Company/Client" value={formData.company} onChange={handleChange} required />
                    <FileUpload name="video" label="Upload Video Recording" fileName={files.video?.name} onChange={handleFileChange} accept="video/*" />
                    <FileUpload name="documents" label="Upload Relevant Documents" fileNames={files.documents.map(f => f.name)} onChange={handleFileChange} accept=".pdf,.doc,.docx" multiple />
                </>
            );
            case 1: return (
                 <>
                    <Select name="cpp_score" label="Raw CPP Score" value={formData.cpp_score} onChange={handleChange} options={C.CPP_RAW_SCORES} required />
                    <Select name="primary_opp_style" label="Primary OPP Leadership Style" value={formData.primary_opp_style} onChange={handleChange} options={C.OPP_LEADERSHIP_STYLES} required />
                    <MultiSelect name="secondary_opp_styles" label="Secondary OPP Leadership Style(s)" selected={formData.secondary_opp_styles || []} options={C.OPP_LEADERSHIP_STYLES} onChange={handleMultiSelectChange} />
                 </>
            );
            case 2: return (
                 <>
                    <MultiSelect name="opp_team_roles" label="OPP Team Role(s)" selected={formData.opp_team_roles || []} options={['Implementer', 'Coordinator', 'Shaper', 'Plant']} onChange={handleMultiSelectChange} />
                    <MultiSelect name="cpp_problem_solving_styles" label="Dominant CPP Style(s)" selected={formData.cpp_problem_solving_styles || []} options={C.CPP_PROBLEM_SOLVING_STYLES} onChange={handleMultiSelectChange} />
                 </>
            );
            case 3: return (
                 <>
                     <TextArea name="opp_persuasiveness" label="Persuasiveness Description Text" value={formData.opp_persuasiveness} onChange={handleChange} />
                     <TextArea name="opp_pragmatism" label="Pragmatism vs. Abstract Description" value={formData.opp_pragmatism} onChange={handleChange} />
                     <TextArea name="opp_optimism" label="Optimism vs. Pessimism Description" value={formData.opp_optimism} onChange={handleChange} />
                     <TextArea name="opp_attention_to_detail" label="Attention to Detail Description" value={formData.opp_attention_to_detail} onChange={handleChange} />
                     <TextArea name="opp_rule_abiding" label="Rule Abiding Description" value={formData.opp_rule_abiding} onChange={handleChange} />
                 </>
            );
            case 4: return (
                <>
                    <TextArea name="cpp_complexity_insight" label="CPP Complexity Insight" value={formData.cpp_complexity_insight} onChange={handleChange} />
                    <TextArea name="thinking_style_notes" label="Thinking Style Notes" value={formData.thinking_style_notes} onChange={handleChange} />
                    <TextArea name="coping_style_notes" label="Coping Style Notes" value={formData.coping_style_notes} onChange={handleChange} />
                    <TextArea name="learning_potential" label="Learning Potential" value={formData.learning_potential} onChange={handleChange} />
                    <TextArea name="additional_observations" label="Additional Observations" value={formData.additional_observations} onChange={handleChange} />
                </>
            );
            case 5: return <Review data={{ ...formData, files }} setPage={setPage} />;
            default: return null;
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-theme-surface rounded-lg shadow-2xl w-full max-w-4xl h-full max-h-[90vh] flex flex-col">
                <header className="flex justify-between items-center p-4 border-b border-theme-border">
                    <div>
                        <h2 className="text-xl font-bold text-theme-main">{PAGES[page]}</h2>
                        <p className="text-sm text-theme-secondary">Step {page + 1} of {PAGES.length}</p>
                    </div>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-300" aria-label="Close">
                        <XIcon className="h-6 w-6" />
                    </button>
                </header>

                <main className="flex-1 p-6 overflow-y-auto space-y-4">
                    {renderPageContent()}
                </main>

                <footer className="flex justify-between items-center p-4 border-t border-theme-border bg-theme-subtle rounded-b-lg">
                    <button onClick={handleBack} disabled={page === 0 || isSubmitting} className="px-6 py-2 text-sm font-semibold text-theme-main bg-theme-surface border border-theme-border rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed">Back</button>
                    {page < PAGES.length - 1 && <button onClick={handleNext} disabled={isSubmitting} className="px-6 py-2 text-sm font-semibold text-white bg-brand-primary rounded-md hover:bg-brand-primary-hover disabled:opacity-50">Next</button>}
                    {page === PAGES.length - 1 && 
                        <button 
                            onClick={handleSubmit} 
                            disabled={isSubmitting}
                            className="px-6 py-2 text-sm font-semibold text-white bg-green-600 rounded-md hover:bg-green-700 flex items-center justify-center gap-2 disabled:bg-gray-400"
                        >
                            {isSubmitting && <LoaderIcon className="h-4 w-4" />}
                            {isSubmitting ? 'Submitting...' : 'Generate Integrated Assessment Report'}
                        </button>
                    }
                </footer>
            </div>
        </div>
    );
};

// Form field components
const Input: React.FC<{ name: string, label: string, value?: string, onChange: any, type?: string, required?: boolean }> = ({ name, label, ...props }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-theme-secondary mb-1">{label}{props.required && <span className="text-red-500">*</span>}</label>
        <input id={name} name={name} {...props} className="w-full p-2 bg-theme-input border border-theme-border rounded-md focus:ring-brand-primary focus:border-brand-primary" />
    </div>
);
const TextArea: React.FC<{ name: string, label: string, value?: string, onChange: any, required?: boolean, rows?: number }> = ({ name, label, rows = 3, ...props }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-theme-secondary mb-1">{label}{props.required && <span className="text-red-500">*</span>}</label>
        <textarea id={name} name={name} rows={rows} {...props} className="w-full p-2 bg-theme-input border border-theme-border rounded-md focus:ring-brand-primary focus:border-brand-primary" />
    </div>
);
const Select: React.FC<{ name: string, label: string, value?: string, onChange: any, options: string[], required?: boolean }> = ({ name, label, options, ...props }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-theme-secondary mb-1">{label}{props.required && <span className="text-red-500">*</span>}</label>
        <select id={name} name={name} {...props} className="w-full p-2 bg-theme-input border border-theme-border rounded-md focus:ring-brand-primary focus:border-brand-primary">
            <option value="">Select...</option>
            {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
    </div>
);
const MultiSelect: React.FC<{ name: any, label: string, selected: string[], options: string[], onChange: (name: any, value: string) => void }> = ({ name, label, selected, options, onChange }) => (
    <div>
        <label className="block text-sm font-medium text-theme-secondary mb-1">{label}</label>
        <div className="flex flex-wrap gap-2 p-2 border border-theme-border rounded-md min-h-[42px]">
            {options.map(opt => (
                <button key={opt} type="button" onClick={() => onChange(name, opt)} className={`px-3 py-1 text-sm rounded-full ${selected.includes(opt) ? 'bg-brand-primary text-white' : 'bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-gray-200'}`}>{opt}</button>
            ))}
        </div>
    </div>
);
const FileUpload: React.FC<{ name: string, label: string, onChange: any, accept: string, multiple?: boolean, fileName?: string, fileNames?: string[] }> = ({ name, label, onChange, accept, multiple, fileName, fileNames }) => (
    <div>
        <label className="block text-sm font-medium text-theme-secondary mb-1">{label}</label>
        <label htmlFor={name} className="w-full flex items-center justify-center gap-2 p-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-md cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50">
            <UploadIcon className="h-6 w-6 text-gray-500" />
            <span className="text-sm text-brand-primary font-semibold">{multiple ? "Select files" : "Select file"}</span>
        </label>
        <input id={name} name={name} type="file" onChange={onChange} accept={accept} multiple={multiple} className="hidden" />
        {(fileName || fileNames) && <div className="mt-2 text-xs text-gray-500">
            {fileName && <p>Selected: {fileName}</p>}
            {fileNames && fileNames.length > 0 && <p>Selected: {fileNames.join(', ')}</p>}
        </div>}
    </div>
);

const Review: React.FC<{ data: any, setPage: (page: number) => void }> = ({ data, setPage }) => (
    <div className="space-y-4">
        <div key="details">
             <h3 className="text-lg font-semibold text-theme-main capitalize border-b border-theme-border pb-1 mb-2">Assessment Details</h3>
             <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                {Object.entries(data).filter(([key]) => key !== 'files').map(([key, value]) => (
                    <div key={key} className="flex">
                        <strong className="w-1/3 text-theme-secondary capitalize">{key.replace(/_/g, ' ').replace(/([A-Z])/g, ' $1')}:</strong>
                        <span className="w-2/3 text-theme-main">{Array.isArray(value) ? value.join(', ') : String(value)}</span>
                    </div>
                ))}
            </div>
        </div>
        <div key="files">
            <h3 className="text-lg font-semibold text-theme-main capitalize border-b border-theme-border pb-1 mb-2">Uploaded Files</h3>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                <div className="flex"><strong className="w-1/3 text-theme-secondary">Video:</strong> <span className="w-2/3 text-theme-main">{data.files.video?.name || 'None'}</span></div>
                <div className="flex"><strong className="w-1/3 text-theme-secondary">Documents:</strong> <span className="w-2/3 text-theme-main">{data.files.documents.map((d: File) => d.name).join(', ') || 'None'}</span></div>
            </div>
        </div>
    </div>
);

export default NewAssessmentCaseModal;