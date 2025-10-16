import React, { useState } from 'react';
import { CpuIcon, XIcon, CopyIcon } from './Icons';

interface SchemaErrorModalProps {
    isOpen: boolean;
    onClose: () => void;
    errorMessage: string; 
}

// NOTE: This script is now empty as there are no required schema changes for the current scope.
// The component is kept for potential future use but will not prompt for any action.
const SCHEMA_FIX_SQL = `
-- No schema updates are required for the current application version.
-- If you are seeing this, please ensure your application code is up to date.
`.trim();

const SchemaErrorModal: React.FC<SchemaErrorModalProps> = ({ isOpen, onClose, errorMessage }) => {
    const [copied, setCopied] = useState(false);

    if (!isOpen) {
        return null;
    }

    const handleCopy = () => {
        navigator.clipboard.writeText(SCHEMA_FIX_SQL);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center p-4" aria-modal="true" role="dialog">
            <div className="bg-theme-surface rounded-lg shadow-2xl w-full max-w-3xl transform transition-all">
                <header className="flex justify-between items-center p-4 border-b border-theme-border bg-red-50 dark:bg-red-900/20">
                    <div className="flex items-center gap-3">
                        <CpuIcon className="h-8 w-8 text-red-500" />
                        <div>
                            <h2 className="text-xl font-bold text-theme-main">Database Schema Mismatch</h2>
                            <p className="text-sm text-theme-secondary">Your database may be out of sync with the application.</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-300"><XIcon className="h-6 w-6" /></button>
                </header>

                <main className="p-6 text-sm text-theme-main space-y-4">
                    <p>The application encountered an error while fetching data. This can happen if the database schema doesn't match what the application code expects.</p>
                    <p className="font-semibold"><strong>Error Details:</strong> <code className="text-xs bg-red-100 dark:bg-red-900/50 p-1 rounded">{errorMessage}</code></p>
                    
                    <p>This error is often related to the removal of the 'Medico-Legal' feature. Please ensure your database `cases` table does not have a `type` column, as the application now only supports 'Assessment' cases.</p>

                </main>
                 <footer className="flex justify-end p-4 border-t border-theme-border bg-theme-subtle rounded-b-lg">
                    <button onClick={onClose} className="px-6 py-2 text-sm font-semibold text-white bg-brand-primary rounded-md hover:bg-brand-primary-hover">Close</button>
                </footer>
            </div>
        </div>
    );
};

export default SchemaErrorModal;