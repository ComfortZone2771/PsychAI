
import React from 'react';
import { Case, CaseMedia } from '../types';
import { PlayIcon, VolumeIcon, VideoIcon, FileTextIcon } from './Icons';

interface VideoPlayerProps {
  media: CaseMedia[];
  caseData: Case;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ media, caseData }) => {
    const videoFile = media.find(m => m.mime_type?.startsWith('video/'));
    const transcriptContent = videoFile?.transcript_json?.content;

    return (
        <div className="space-y-6">
            <div className="bg-theme-surface rounded-lg shadow-sm border border-theme-border p-6">
                <div className="video-header mb-4">
                    <h3 className="text-xl font-bold text-theme-main">{caseData.title || 'Video Review'}</h3>
                    <p className="text-md text-theme-secondary">{caseData.company}</p>
                </div>
                {videoFile ? (
                    <div className="video-player">
                        {/* Placeholder for actual video. Using an icon for now. */}
                        <div className="w-full h-full bg-black flex items-center justify-center">
                             <VideoIcon className="h-24 w-24 text-gray-700" />
                        </div>
                        <div className="video-controls">
                            <button className="play-button"><PlayIcon className="h-6 w-6" /></button>
                            <div className="progress-bar">
                                <div className="progress-fill" style={{ width: '25%' }}></div>
                            </div>
                            <span className="time-display">10:45 / 43:00</span>
                            <button className="volume-button"><VolumeIcon className="h-6 w-6" /></button>
                        </div>
                    </div>
                ) : (
                    <div className="document-viewer-container h-96">
                        <div className="document-content-placeholder">
                            <VideoIcon className="icon" />
                            <h4 className="font-semibold text-lg">No Video Available</h4>
                            <p>No video file has been uploaded for this case.</p>
                        </div>
                    </div>
                )}
            </div>

            {transcriptContent && (
                 <div className="bg-theme-surface rounded-lg shadow-sm border border-theme-border p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <FileTextIcon className="h-6 w-6 text-brand-primary" />
                        <h3 className="text-xl font-bold text-theme-main">Transcript</h3>
                    </div>
                    <div className="transcript-content">
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{transcriptContent}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default VideoPlayer;
