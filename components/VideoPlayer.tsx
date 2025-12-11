import React, { useEffect, useState } from 'react';
import { VideoMetadata } from '../types';

interface VideoPlayerProps {
  src: string | null;
  videoRef: React.RefObject<HTMLVideoElement>;
  onTimeUpdate: (currentTime: number) => void;
  onMetadataLoaded: (meta: VideoMetadata) => void;
  isYoutube: boolean;
  youtubeId?: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ 
  src, 
  videoRef, 
  onTimeUpdate, 
  onMetadataLoaded,
  isYoutube,
  youtubeId
}) => {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isYoutube && videoRef.current) {
        // Reset error when src changes
        setError(null);
    }
  }, [src, isYoutube, videoRef]);

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      onMetadataLoaded({
        duration: videoRef.current.duration,
        width: videoRef.current.videoWidth,
        height: videoRef.current.videoHeight
      });
    }
  };

  const handleError = () => {
    setError("Error loading video. Please check the file format.");
  };

  if (isYoutube && youtubeId) {
    const thumbnailUrl = `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
    const watchUrl = `https://www.youtube.com/watch?v=${youtubeId}`;

    return (
      <div className="w-full aspect-video bg-black rounded-lg overflow-hidden relative shadow-lg group">
        <img 
          src={thumbnailUrl} 
          alt="Video Thumbnail" 
          className="w-full h-full object-cover opacity-80 group-hover:opacity-60 transition-opacity duration-300"
        />
        
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center shadow-2xl mb-4 group-hover:scale-110 transition-transform duration-200">
             <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
               <path d="M8 5v14l11-7z" />
             </svg>
          </div>
        </div>

        <div className="absolute inset-0 flex items-end justify-center pb-8 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-auto bg-gradient-to-t from-black/80 to-transparent">
             <a 
               href={watchUrl} 
               target="_blank" 
               rel="noopener noreferrer"
               className="bg-white text-red-600 font-bold py-2 px-6 rounded-full shadow-lg hover:bg-gray-100 transition-colors flex items-center gap-2"
             >
               <span>Watch on YouTube</span>
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
             </a>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full aspect-video bg-black rounded-lg overflow-hidden relative shadow-lg flex items-center justify-center group">
      {src ? (
        <video
          ref={videoRef}
          src={src}
          className="w-full h-full object-contain"
          controls
          playsInline
          onTimeUpdate={(e) => onTimeUpdate(e.currentTarget.currentTime)}
          onLoadedMetadata={handleLoadedMetadata}
          onError={handleError}
        >
          Your browser does not support the video tag.
        </video>
      ) : (
        <div className="text-gray-500 flex flex-col items-center p-8 text-center">
          <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          <p className="text-lg font-medium">No video loaded</p>
          <p className="text-sm opacity-75">Upload a local video or enter a YouTube URL to begin</p>
        </div>
      )}
      
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 text-red-500 z-10">
          <p>{error}</p>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;
