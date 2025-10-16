import React, { useState } from 'react';
import { CaseMedia, CaseDocument } from '../types';
import { VideoIcon, FileTextIcon, PlayIcon, LoaderIcon, DownloadIcon } from './Icons';
import { supabase } from '../services/supabaseClient';

interface MediaDocumentListProps {
  media: CaseMedia[];
  documents: CaseDocument[];
}

const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
        case 'awaiting analysis':
            return 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
        case 'processing':
        case 'transcribing':
            return 'bg-blue-200 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
        case 'complete':
            return 'bg-green-200 text-green-800 dark:bg-green-900 dark:text-green-300';
        case 'error':
            return 'bg-red-200 text-red-800 dark:bg-red-900 dark:text-red-300';
        default:
            return 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
}

const FileItem: React.FC<{ file: CaseMedia | CaseDocument, type: 'media' | 'document' }> = ({ file, type }) => {
    const Icon = type === 'media' ? VideoIcon : FileTextIcon;
    const isProcessing = file.status.toLowerCase() === 'processing' || file.status.toLowerCase() === 'transcribing';
    const [isDownloading, setIsDownloading] = useState(false);

    const handleDownload = async () => {
        setIsDownloading(true);
        const bucket = type === 'media' ? 'media' : 'documents';
        const { data, error } = await supabase.storage.from(bucket).download(file.storage_path);

        if (error) {
            console.error('Error downloading file:', error.message);
            alert(`Failed to download file: ${error.message}`);
        } else if (data) {
            const url = URL.createObjectURL(data);
            const a = document.createElement('a');
            a.href = url;
            a.download = file.file_name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
        setIsDownloading(false);
    };

    return (
        <div className="bg-theme-surface p-4 rounded-lg shadow-sm border border-theme-border flex items-center justify-between transition-all duration-200 hover:shadow-md hover:border-brand-primary">
            <div className="flex items-center gap-4 overflow-hidden">
                <Icon className="h-8 w-8 text-brand-primary shrink-0" />
                <div className="overflow-hidden">
                    <p className="font-semibold text-theme-main truncate" title={file.file_name}>{file.file_name}</p>
                    <p className="text-xs text-theme-secondary">{file.mime_type}</p>
                </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${getStatusColor(file.status)}`}>
                    {file.status}
                </span>
                 <button
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className="p-2 rounded-full text-theme-secondary hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-brand-primary disabled:opacity-50 disabled:cursor-wait"
                    title="Download File"
                >
                    {isDownloading ? <LoaderIcon className="h-5 w-5" /> : <DownloadIcon className="h-5 w-5" />}
                </button>
                <button className="p-2 rounded-full text-theme-secondary hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-brand-primary" title={isProcessing ? "Processing..." : "Start Analysis"}>
                    {isProcessing ? (
                        <LoaderIcon className="h-5 w-5" />
                    ) : (
                        <PlayIcon className="h-5 w-5" />
                    )}
                </button>
            </div>
        </div>
    )
};


const MediaDocumentList: React.FC<MediaDocumentListProps> = ({ media, documents }) => {
    const allFiles = [
        ...(media || []).map(m => ({ ...m, fileType: 'media' as const })),
        ...(documents || []).map(d => ({ ...d, fileType: 'document' as const }))
    ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <div className="space-y-6">
        <div>
            <div className="pb-2 border-b border-theme-border mb-4">
                <h3 className="text-xl font-semibold text-theme-main">Case Evidence</h3>
                <p className="text-sm text-theme-secondary">All media and documents uploaded for analysis.</p>
            </div>
            {allFiles.length > 0 ? (
                <div className="space-y-3">
                    {allFiles.map(file => (
                        <FileItem key={file.id} file={file} type={file.fileType} />
                    ))}
                </div>
            ) : (
                 <div className="text-center py-12 px-6 bg-theme-surface rounded-lg border-2 border-dashed border-theme-border">
                    <FileTextIcon className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-2" />
                    <h4 className="text-lg font-semibold text-theme-main">No Files Uploaded</h4>
                    <p className="text-sm text-theme-secondary mt-1">
                        There are no media or document files associated with this case yet.
                    </p>
                </div>
            )}
        </div>
    </div>
  );
};

export default MediaDocumentList;