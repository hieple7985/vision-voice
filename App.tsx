import React, { useState, useRef, useEffect } from 'react';
import VideoPlayer from './components/VideoPlayer';
import DescriptionPanel from './components/DescriptionPanel';
import Controls from './components/Controls';
import TestScenarios from './components/TestScenarios';
import { DescriptionMode, AudioDescription, ProcessingState } from './types';
import { extractFramesFromVideo } from './services/videoUtils';
import { generateDescriptions } from './services/geminiService';

const App: React.FC = () => {
  // Theme state
  const [darkMode, setDarkMode] = useState(false);
  
  // UI State
  const [activeTab, setActiveTab] = useState<'preview' | 'tests'>('preview');

  // Video State
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [isYoutube, setIsYoutube] = useState(false);
  const [youtubeId, setYoutubeId] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement>(null);

  // App State
  const [currentTime, setCurrentTime] = useState(0);
  const [mode, setMode] = useState<DescriptionMode>(DescriptionMode.DENSE);
  const [descriptions, setDescriptions] = useState<AudioDescription[]>([]);
  const [processing, setProcessing] = useState<ProcessingState>({ isProcessing: false, progress: 0, status: '' });
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [generateError, setGenerateError] = useState<boolean>(false);
  const [inputError, setInputError] = useState<string | null>(null);

  // Refs for logic
  const lastSpokenIndex = useRef<number>(-1);
  const synth = window.speechSynthesis;

  // Toggle Dark Mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Handle TTS
  useEffect(() => {
    if (!ttsEnabled || !descriptions.length) return;

    // Find the current description
    const currentDescIndex = descriptions.findIndex((d, i) => {
        // Trigger if we are within 0.8s of the timestamp
        return Math.abs(d.seconds - currentTime) < 0.8;
    });

    if (currentDescIndex !== -1 && currentDescIndex !== lastSpokenIndex.current) {
      // Speak
      const text = descriptions[currentDescIndex].text;
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Ducking audio
      if (videoRef.current) {
        const originalVolume = videoRef.current.volume;
        videoRef.current.volume = 0.2; // Duck volume
        
        utterance.onend = () => {
          if (videoRef.current) videoRef.current.volume = originalVolume;
        };
      }

      synth.speak(utterance);
      lastSpokenIndex.current = currentDescIndex;
    }
  }, [currentTime, descriptions, ttsEnabled]);

  const handleFileUpload = (file: File) => {
    // Cleanup previous object URL
    if (videoSrc && !isYoutube) {
      URL.revokeObjectURL(videoSrc);
    }
    setVideoFile(file);
    setVideoSrc(URL.createObjectURL(file));
    setVideoUrlInput(''); // Clear URL if file selected
    setIsYoutube(false);
    setDescriptions([]);
    setProcessing({ isProcessing: false, progress: 0, status: '' });
    setGenerateError(false);
    setInputError(null);
    lastSpokenIndex.current = -1;
    // Auto switch to preview when file is loaded
    setActiveTab('preview');
  };

  const handleUrlChange = (url: string) => {
    setVideoUrlInput(url);
    setGenerateError(false);
    setInputError(null);

    // If typing URL, we assume priority over file
    if (url.length > 0) {
        if (videoFile) setVideoFile(null);
        if (videoSrc && !isYoutube && videoFile) URL.revokeObjectURL(videoSrc);
    }

    // Required validation
    const hasYoutubeDomain = url.includes("youtube.com") || url.includes("youtu.be");
    
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);

    if (hasYoutubeDomain && match && match[2].length === 11) {
      setYoutubeId(match[2]);
      setVideoSrc(url);
      setIsYoutube(true);
      setDescriptions([]);
      // Auto switch to preview when URL is valid
      setActiveTab('preview');
    } else {
      setIsYoutube(false);
      if (url.length > 0) {
          setVideoSrc(null); 
      }
    }
  };

  const handleDemoClick = () => {
      // Sintel Trailer (52 seconds) - Short video for better API processing reliability
      const demoUrl = "https://www.youtube.com/watch?v=0wCC3aLXdOw";
      handleUrlChange(demoUrl);
      setActiveTab('preview');
  };

  const handleGenerate = async () => {
    // Immediate validation for URL format issues if no file is selected
    if (videoUrlInput.trim().length > 0 && !isYoutube) {
        setProcessing({ isProcessing: false, progress: 0, status: '' });
        setInputError("Could not load that video. Please check the URL or try a different one.");
        return;
    }

    if (!videoFile && !isYoutube) return;
    
    setGenerateError(false);
    setInputError(null);
    // Don't clear descriptions here to preserve previous state on error
    // setDescriptions([]); 

    try {
      setProcessing({ isProcessing: true, progress: 0, status: 'Starting...' });
      setActiveTab('preview'); // Ensure user sees progress

      let result: AudioDescription[] = [];

      if (isYoutube && videoSrc) {
          // YouTube Generation via Gemini 3 Pro
          setProcessing({ isProcessing: true, progress: 50, status: 'Analyzing video info with Gemini 3 Pro...' });
          // Pass empty frames array, providing URL
          result = await generateDescriptions([], mode, videoSrc);
      } else if (videoFile) {
          // Local Video Generation
          setProcessing({ isProcessing: true, progress: 10, status: 'Extracting frames...' });
          const frames = await extractFramesFromVideo(videoFile, 1, (progress) => {
            setProcessing(prev => ({ ...prev, progress: Math.min(50, progress / 2) }));
          });

          setProcessing({ isProcessing: true, progress: 60, status: 'Analyzing frames with Gemini...' });
          result = await generateDescriptions(frames, mode);
      }
      
      setDescriptions(result);
      setProcessing({ isProcessing: false, progress: 100, status: 'Complete' });

    } catch (error) {
      console.error(error);
      setProcessing({ isProcessing: false, progress: 0, status: 'Error' });
      // Show specific error under input
      setInputError("Could not load that video. Please check the URL or try a different one.");
    }
  };

  const handleSeek = (seconds: number) => {
     if (videoRef.current) {
       videoRef.current.currentTime = seconds;
       videoRef.current.play();
     } else if (isYoutube && youtubeId) {
         // Since we are opening YouTube in a new tab now (as per requirements),
         // we can't really seek. We could just alert or do nothing.
         // Or we can try to window.open at the specific time.
         const watchUrl = `https://www.youtube.com/watch?v=${youtubeId}&t=${Math.floor(seconds)}s`;
         window.open(watchUrl, '_blank');
     }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans transition-colors duration-200">
      {/* Navbar */}
      <header className="bg-white dark:bg-surface-dark border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold text-xl">
              V
            </div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">
              Vision<span className="text-primary">Voice</span>
            </h1>
          </div>
          
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors"
            aria-label="Toggle Dark Mode"
          >
            {darkMode ? (
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
            ) : (
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Tabbed Area (Video & Tests) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Main Tabbed Container */}
          <div className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
            {/* Tab Headers */}
            <div className="flex border-b border-gray-200 dark:border-gray-800" role="tablist">
               <button
                 role="tab"
                 aria-selected={activeTab === 'preview'}
                 aria-controls="panel-preview"
                 onClick={() => setActiveTab('preview')}
                 className={`
                    flex-1 py-4 text-sm font-bold tracking-wide uppercase transition-colors relative
                    ${activeTab === 'preview' 
                        ? 'text-primary bg-blue-50/50 dark:bg-primary/10' 
                        : 'text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800'
                    }
                 `}
               >
                 Video preview
                 {activeTab === 'preview' && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"></span>
                 )}
               </button>
               <button
                 role="tab"
                 aria-selected={activeTab === 'tests'}
                 aria-controls="panel-tests"
                 onClick={() => setActiveTab('tests')}
                 className={`
                    flex-1 py-4 text-sm font-bold tracking-wide uppercase transition-colors relative
                    ${activeTab === 'tests' 
                        ? 'text-amber-600 bg-amber-50/50 dark:text-amber-500 dark:bg-amber-900/20' 
                        : 'text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800'
                    }
                 `}
               >
                 Suggested tests
                 {activeTab === 'tests' && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500"></span>
                 )}
               </button>
            </div>

            {/* Tab Content */}
            <div className="relative min-h-[320px]">
                
                {/* Preview Tab */}
                <div 
                    id="panel-preview" 
                    role="tabpanel" 
                    className={`${activeTab === 'preview' ? 'block' : 'hidden'}`}
                >
                    <section aria-label="Video Player">
                        <VideoPlayer 
                        src={videoSrc}
                        videoRef={videoRef}
                        onTimeUpdate={setCurrentTime}
                        onMetadataLoaded={() => {}}
                        isYoutube={isYoutube}
                        youtubeId={youtubeId}
                        />
                    </section>

                    {/* Current Description Banner (Only in Preview) */}
                    <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-surface-dark">
                        <section aria-label="Current Description" className="bg-blue-50 dark:bg-primary/10 border-l-4 border-primary p-4 rounded-r-lg min-h-[80px] flex items-center">
                            <div className="flex-1">
                            <p className="text-xs font-bold text-primary uppercase tracking-wide mb-1 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                                Current Audio Description
                            </p>
                            <p className="text-lg font-medium text-gray-900 dark:text-white leading-relaxed">
                                {descriptions.find(d => Math.abs(d.seconds - currentTime) < 3)?.text || 
                                <span className="text-gray-400 italic font-normal text-base">
                                    {isYoutube ? "Start the YouTube video in a new tab to follow along." : "Waiting for video playback or description..."}
                                </span>
                                }
                            </p>
                            </div>
                        </section>
                    </div>

                     {/* Transcript List - Moved Here */}
                    <div className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-surface-dark p-4">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center justify-between">
                            <span>Transcript</span>
                            <span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-gray-600 dark:text-gray-300">
                                {descriptions.length} items
                            </span>
                        </h2>
                        <div className="h-96 overflow-hidden rounded-xl border border-gray-100 dark:border-gray-700">
                            <DescriptionPanel 
                                descriptions={descriptions}
                                currentTime={currentTime}
                                onSeek={handleSeek}
                                isLoading={processing.isProcessing}
                                progress={processing.progress}
                            />
                        </div>
                    </div>
                </div>

                {/* Suggested Tests Tab */}
                <div 
                    id="panel-tests" 
                    role="tabpanel" 
                    className={`${activeTab === 'tests' ? 'block' : 'hidden'} p-6 h-full`}
                >
                   <TestScenarios onUrlClick={handleUrlChange} />
                </div>
            </div>
          </div>

        </div>

        {/* Right Column: Sidebar (Controls) */}
        <div className="lg:col-span-4 flex flex-col gap-6 lg:h-[calc(100vh-120px)] lg:sticky lg:top-24">
          
          {/* Controls */}
          <Controls 
            onFileUpload={handleFileUpload}
            onUrlChange={handleUrlChange}
            url={videoUrlInput}
            selectedMode={mode}
            onModeChange={setMode}
            onGenerate={handleGenerate}
            isProcessing={processing.isProcessing}
            hasVideo={!!videoSrc}
            ttsEnabled={ttsEnabled}
            onTtsToggle={() => setTtsEnabled(!ttsEnabled)}
            onDemoClick={handleDemoClick}
            inputError={inputError}
          />
        </div>

      </main>
    </div>
  );
};

export default App;