import React from 'react';
import { DescriptionMode } from '../types';

interface ControlsProps {
  onFileUpload: (file: File) => void;
  onUrlChange: (url: string) => void;
  url: string;
  selectedMode: DescriptionMode;
  onModeChange: (mode: DescriptionMode) => void;
  onGenerate: () => void;
  isProcessing: boolean;
  hasVideo: boolean;
  ttsEnabled: boolean;
  onTtsToggle: () => void;
  onDemoClick: () => void;
  inputError?: string | null;
}

const Controls: React.FC<ControlsProps> = ({
  onFileUpload,
  onUrlChange,
  url,
  selectedMode,
  onModeChange,
  onGenerate,
  isProcessing,
  hasVideo,
  ttsEnabled,
  onTtsToggle,
  onDemoClick,
  inputError
}) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileUpload(e.target.files[0]);
    }
  };

  const applyDemo = (demoUrl: string, demoMode: DescriptionMode) => {
    onUrlChange(demoUrl);
    onModeChange(demoMode);
  };

  // Check if URL is valid for visual feedback (contains youtube domain and resulted in a valid video state)
  const isValidYoutube = (url.includes('youtube.com') || url.includes('youtu.be')) && hasVideo && !url.endsWith('mp4');
  
  // Disable logic: Processing OR (No video loaded AND No URL text to validate)
  const isButtonDisabled = isProcessing || (!hasVideo && url.trim().length === 0);

  return (
    <div className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm p-6 space-y-6">
      {/* Input Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            Video Input
            </h2>
        </div>
        
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5">
             <span className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">YouTube URL</span>
             <div className="relative">
               <input 
                  type="text" 
                  value={url}
                  onChange={(e) => onUrlChange(e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                  className={`
                    w-full rounded-xl border-2 bg-transparent px-4 py-3 text-sm outline-none transition-all pr-10
                    ${inputError 
                        ? 'border-red-500 focus:border-red-600 focus:ring-red-100 dark:focus:ring-red-900/30'
                        : isValidYoutube 
                            ? 'border-green-500 focus:border-green-600 focus:ring-green-100 dark:focus:ring-green-900/30' 
                            : 'border-gray-200 dark:border-gray-700 focus:border-primary focus:ring-4 focus:ring-primary/10'
                    }
                  `}
               />
               {isValidYoutube && !inputError && (
                   <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500 bg-white dark:bg-surface-dark rounded-full p-0.5 shadow-sm">
                       <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                       </svg>
                   </div>
               )}
             </div>
             {inputError && (
                <p className="text-red-500 text-xs font-semibold mt-0.5 flex items-center gap-1.5 animate-in slide-in-from-top-1 fade-in duration-200">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    {inputError}
                </p>
             )}
          </label>

          {/* Quick Demos */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Quick demos</span>
            <div className="flex flex-wrap gap-2">
                <button 
                    onClick={() => applyDemo('https://www.youtube.com/watch?v=0wCC3aLXdOw', DescriptionMode.DENSE)}
                    className="px-3 py-1.5 text-xs font-medium bg-gray-50 hover:bg-gray-100 text-gray-600 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-300 rounded-lg transition-colors border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                >
                    Title / intro demo
                </button>
                <button 
                    onClick={() => applyDemo('https://www.youtube.com/watch?v=Gj6V-xZgtlQ', DescriptionMode.MINIMAL)}
                    className="px-3 py-1.5 text-xs font-medium bg-gray-50 hover:bg-gray-100 text-gray-600 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-300 rounded-lg transition-colors border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                >
                    Talking-head demo
                </button>
                <button 
                    onClick={() => applyDemo('https://www.youtube.com/watch?v=DH_HVTpj2Oo', DescriptionMode.DENSE)}
                    className="px-3 py-1.5 text-xs font-medium bg-gray-50 hover:bg-gray-100 text-gray-600 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-300 rounded-lg transition-colors border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                >
                    Outdoor demo
                </button>
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={onGenerate}
            disabled={isButtonDisabled}
            className={`
                w-full py-3 px-6 rounded-xl font-bold text-lg shadow-lg transition-all transform hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 mt-2
                ${isButtonDisabled
                ? 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed shadow-none' 
                : 'bg-green-600 hover:bg-green-500 text-white shadow-green-600/20'
                }
            `}
            >
            {isProcessing ? (
                <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Processing...</span>
                </>
            ) : (
                'Generate Descriptions'
            )}
            </button>

           <div className="relative pt-2">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-100 dark:border-gray-700"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-surface-dark px-3 text-gray-400">Or Upload File</span>
            </div>
          </div>

          <label className="group relative flex items-center gap-3 p-3 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 hover:border-primary dark:hover:border-primary transition-colors cursor-pointer bg-gray-50 dark:bg-gray-800/50">
            <input 
              type="file" 
              accept="video/mp4,video/webm"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-primary">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
            </div>
            <div>
                <span className="block text-sm font-medium text-gray-700 dark:text-gray-200 group-hover:text-primary transition-colors">Choose Local Video</span>
                <span className="block text-xs text-gray-500">MP4, WebM up to 50MB</span>
            </div>
          </label>
        </div>
      </div>

      <hr className="border-gray-100 dark:border-gray-700" />

      {/* Mode Selection */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
           <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
          Description Mode
        </h2>
        
        <div className="grid grid-cols-3 gap-2">
          {Object.values(DescriptionMode).map((mode) => (
            <label 
              key={mode} 
              className={`
                relative flex flex-col items-center justify-center p-2 rounded-xl border-2 cursor-pointer transition-all text-center h-20
                ${selectedMode === mode 
                  ? 'border-primary bg-blue-50 dark:bg-primary/20 text-primary dark:text-white shadow-sm' 
                  : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400'
                }
              `}
            >
              <input 
                type="radio" 
                name="mode" 
                value={mode} 
                checked={selectedMode === mode}
                onChange={() => onModeChange(mode)}
                className="sr-only"
              />
              <span className="text-sm font-bold">{mode}</span>
            </label>
          ))}
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 text-center px-4">
            {selectedMode === DescriptionMode.DENSE && "Frequent detailed updates describing all actions."}
            {selectedMode === DescriptionMode.MINIMAL && "Only essential context during dialogue pauses."}
            {selectedMode === DescriptionMode.EDUCATIONAL && "Detailed explanation of on-screen text & diagrams."}
        </p>
      </div>

      <hr className="border-gray-100 dark:border-gray-700" />

      {/* Actions */}
      <div className="space-y-3">
        <button
          onClick={onTtsToggle}
          className={`
            w-full py-3 px-4 rounded-xl font-semibold border-2 transition-colors flex items-center justify-center gap-2 text-sm
            ${ttsEnabled 
              ? 'border-accent/30 text-accent bg-green-50 dark:bg-green-900/10' 
              : 'border-gray-200 text-gray-500 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800'
            }
          `}
        >
           {ttsEnabled ? (
             <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
                TTS Audio: ON
             </>
           ) : (
             <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg>
                TTS Audio: OFF
             </>
           )}
        </button>
      </div>

    </div>
  );
};

export default Controls;