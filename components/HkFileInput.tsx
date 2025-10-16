import React, { useState, useCallback, useEffect, useRef } from 'react';

interface HkFileInputProps {
    children?: React.ReactNode;
    className?: string;
    onFileSelect?: (file: File) => void;
    maxSize?: number; // Maximum file size in bytes
    acceptedTypes?: string; // Accepted file types (e.g., "image/*" or "image/jpeg,image/png")
}

const HkFileInput: React.FC<HkFileInputProps> = ({ 
    children, 
    className = '',
    onFileSelect,
    maxSize = 5 * 1024 * 1024, // Default 5MB
    acceptedTypes = 'image/jpeg,image/png,image/gif'
}) => {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Clean up object URLs to prevent memory leaks
    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const validateFile = (file: File): boolean => {
        // Check file type
        const acceptedTypesArray = acceptedTypes.split(',');
        const isAcceptedType = acceptedTypesArray.some(type => 
            file.type === type.trim() || 
            (type.trim() === 'image/*' && file.type.startsWith('image/'))
        );
        
        if (!isAcceptedType) {
            setError(`File type not accepted. Please upload: ${acceptedTypes}`);
            return false;
        }

        // Check file size
        if (file.size > maxSize) {
            setError(`File size exceeds ${maxSize / (1024 * 1024)}MB limit`);
            return false;
        }

        setError(null);
        return true;
    };

    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        
        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            const file = files[0];
            if (validateFile(file)) {
                setSelectedFile(file);
                setPreviewUrl(URL.createObjectURL(file));
                if (onFileSelect) {
                    onFileSelect(file);
                }
            }
        }
    }, [onFileSelect, maxSize, acceptedTypes]);

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            const file = files[0];
            if (validateFile(file)) {
                setSelectedFile(file);
                setPreviewUrl(URL.createObjectURL(file));
                if (onFileSelect) {
                    onFileSelect(file);
                }
            }
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const removeFile = () => {
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setSelectedFile(null);
        setPreviewUrl(null);
        setError(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    return (
        <div 
            className={`dropzone ${className} hk-file-input-dropzone`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
        >
            <input 
                ref={fileInputRef}
                type="file"
                accept={acceptedTypes}
                onChange={handleFileInput}
                className="hk-file-input-hidden"
                aria-label="Upload file"
            />
            
            {previewUrl && selectedFile ? (
                <div className="dz-preview dz-file-preview">
                    <div className="hk-file-input-preview-wrapper">
                        <img
                            src={previewUrl}
                            alt={selectedFile.name}
                            className="hk-file-input-preview-image"
                        />
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                removeFile();
                            }}
                            className="hk-file-input-remove-btn"
                            aria-label="Remove file"
                        >
                            ×
                        </button>
                    </div>
                    <div className="hk-file-input-filename">
                        {selectedFile.name}
                    </div>
                </div>
            ) : (
                <div 
                    className="dz-default dz-message"
                    onClick={triggerFileInput}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            triggerFileInput();
                        }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label="Upload file"
                >
                    <div className="hk-file-input-icon-container">
                        <svg 
                            xmlns="http://www.w3.org/2000/svg" 
                            width="24" 
                            height="24" 
                            viewBox="0 0 24 24" 
                            fill="none" 
                            stroke="currentColor" 
                            strokeWidth="2" 
                            strokeLinecap="round" 
                            strokeLinejoin="round"
                            className="hk-file-input-icon"
                        >
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="17 8 12 3 7 8"></polyline>
                            <line x1="12" y1="3" x2="12" y2="15"></line>
                        </svg>
                    </div>
                    <div>
                        {children || 'Drop Files (Custom Preview)'}
                    </div>
                    <div className="hk-file-input-browse-text">
                        or click to browse
                    </div>
                </div>
            )}
            
            {error && (
                <div className="hk-file-input-error">
                    {error}
                </div>
            )}
        </div>
    );
};

export default HkFileInput;
