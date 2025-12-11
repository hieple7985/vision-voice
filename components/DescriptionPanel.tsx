import React, { useEffect, useRef } from 'react';
import { AudioDescription } from '../types';

interface DescriptionPanelProps {
  descriptions: AudioDescription[];
  currentTime: number;
  onSeek: (seconds: number) => void;
  isLoading: boolean;
  progress: number;
}

const DescriptionPanel: React.FC<DescriptionPanelProps> = ({
  descriptions,
  currentTime,
  onSeek,
  isLoading,
  progress
}) => {
  const activeRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to active description
  useEffect(() => {
    if (activeRef.current && containerRef.current) {
      activeRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [currentTime]);

  const getActiveIndex = () => {
    // Find the last description that has passed
    let index = -1;
    for (let i = 0; i < descriptions.length; i++) {
      if (descriptions[i].seconds <= currentTime) {
        index = i;
      } else {
        break;
      }
    }
    return index;
  };

  const activeIndex = getActiveIndex();

  if (isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center animate-pulse">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <h3 className="text-xl font-semibold mb-2 text-primary">Generating Descriptions...</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Analyzing video frames with Gemini 3 Pro</p>
        <div className="w-full max-w-xs bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
          <div className="bg-primary h-2.5 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
        </div>
        <p className="mt-2 text-xs font-mono">{progress}% processed</p>
      </div>
    );
  }

  if (descriptions.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center text-gray-500">
        <svg className="w-12 h-12 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
        <p className="text-lg">No descriptions generated yet.</p>
        <p className="text-sm opacity-75">Select a mode and click 'Generate Descriptions'</p>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="h-full overflow-y-auto pr-2 relative"
      role="log" 
      aria-label="Audio Descriptions List"
    >
      <div className="space-y-4 py-4">
        {descriptions.map((desc, index) => {
          const isActive = index === activeIndex;
          return (
            <div
              key={`${desc.timestamp}-${index}`}
              ref={isActive ? activeRef : null}
              onClick={() => onSeek(desc.seconds)}
              className={`
                p-4 rounded-xl cursor-pointer transition-all duration-200 border-2
                ${isActive 
                  ? 'bg-blue-50 border-primary shadow-md transform scale-[1.02] dark:bg-primary/20 dark:border-primary' 
                  : 'bg-white border-transparent hover:bg-gray-50 dark:bg-surface-dark dark:hover:bg-gray-800'
                }
              `}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  onSeek(desc.seconds);
                }
              }}
              aria-current={isActive ? 'time' : undefined}
            >
              <div className="flex items-start gap-3">
                <span className={`
                  font-mono text-sm font-bold px-2 py-1 rounded
                  ${isActive 
                    ? 'bg-primary text-white' 
                    : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                  }
                `}>
                  {desc.timestamp}
                </span>
                <p className={`flex-1 text-sm leading-relaxed ${isActive ? 'text-gray-900 dark:text-white font-medium' : 'text-gray-600 dark:text-gray-300'}`}>
                  {desc.text}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DescriptionPanel;
