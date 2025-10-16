import React, { useState } from 'react';
import { CaseDocument } from '../types';
import { FileTextIcon, DownloadIcon, LoaderIcon } from './Icons';
import { supabase } from '../services/supabaseClient';

interface DocumentViewerProps {
  documents: CaseDocument[];
}

const DocumentViewer: React.FC<DocumentViewerProps> = ({ documents }) => {
    const selectedDocument = documents && documents.length > 0 ? documents[0] : null;
    const [isDownloading, setIsDownloading] = useState(false);

    const handleDownload = async (doc: CaseDocument) => {
        setIsDownloading(true);
        const { data, error } = await supabase.storage.from('documents').download(doc.storage_path);

        if (error) {
            console.error('Error downloading file:', error.message);
        } else if (data) {
            const url = URL.createObjectURL(data);
            const a = document.createElement('a');
            a.href = url;
            a.download = doc.file_name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
        setIsDownloading(false);
    };

    return (
        <div className="bg-theme-surface rounded-lg shadow-sm border border-theme-border p-6 min-h-[600px] flex flex-col">
            {selectedDocument ? (
                <>
                    <div className="flex justify-between items-center pb-4 border-b border-theme-border mb-4">
                        <div>
                            <h3 className="text-xl font-bold text-theme-main">{selectedDocument.file_name}</h3>
                            <p className="text-sm text-theme-secondary">{selectedDocument.mime_type}</p>
                        </div>
                        <button
                            onClick={() => handleDownload(selectedDocument)}
                            disabled={isDownloading}
                            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-theme-main hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-md transition-colors disabled:opacity-50"
                        >
                            {isDownloading ? <LoaderIcon className="h-5 w-5" /> : <DownloadIcon className="h-5 w-5" />}
                            {isDownloading ? 'Downloading...' : 'Download'}
                        </button>
                    </div>
                    {selectedDocument.extracted_text ? (
                        <div className="flex-1 overflow-y-auto bg-theme-subtle p-4 rounded-md">
                            <pre className="text-sm whitespace-pre-wrap font-sans">{selectedDocument.extracted_text}</pre>
                        </div>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-center text-theme-secondary">
                             <div>
                                <LoaderIcon className="h-8 w-8 mx-auto mb-2" />
                                <p>AI is processing this document...</p>
                            </div>
                        </div>
                    )}
                </>
            ) : (
                <div className="flex-1 flex items-center justify-center text-center text-theme-secondary">
                    <div>
                        <FileTextIcon className="h-12 w-12 mx-auto mb-2 text-gray-300 dark:text-gray-600" />
                        <h4 className="font-semibold text-lg">No Document Available</h4>
                        <p>No document file has been uploaded for this case.</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DocumentViewer;