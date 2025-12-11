import React from 'react';

interface TestScenariosProps {
  onUrlClick?: (url: string) => void;
}

const TestScenarios: React.FC<TestScenariosProps> = ({ onUrlClick }) => {
  const handleLinkClick = (e: React.MouseEvent, url: string) => {
    e.preventDefault();
    if (onUrlClick) {
      onUrlClick(url);
    }
  };

  const renderExampleLink = (url: string) => (
    <div className="mt-2 text-xs truncate">
      <span className="font-semibold text-gray-500 mr-1">Example:</span>
      <a 
        href={url} 
        onClick={(e) => handleLinkClick(e, url)}
        className="text-primary hover:underline font-mono"
        target="_blank"
        rel="noopener noreferrer"
      >
        {url}
      </a>
    </div>
  );

  return (
    <div className="h-full flex flex-col justify-center">
      <div className="prose dark:prose-invert max-w-none">
        <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            Suggested test scenarios
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-4 leading-relaxed">
            You can try any public YouTube video or MP4 (≤ 50 MB). For quick evaluation, here are three examples:
        </p>
        <ul className="space-y-4 text-gray-700 dark:text-gray-300 list-none ml-0">
            <li className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg border border-gray-100 dark:border-gray-700">
                <span className="font-bold text-primary block mb-1">Title / intro video</span> 
                <span className="text-sm block">Check how the app describes fonts, layout, and mood.</span>
                {renderExampleLink('https://www.youtube.com/watch?v=0wCC3aLXdOw')}
            </li>
            <li className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg border border-gray-100 dark:border-gray-700">
                <span className="font-bold text-primary block mb-1">Talking-head clip</span> 
                <span className="text-sm block">E.g., a vlog or announcement; check faces, gestures, and emotion.</span>
                {renderExampleLink('https://www.youtube.com/watch?v=Gj6V-xZgtlQ')}
            </li>
            <li className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg border border-gray-100 dark:border-gray-700">
                <span className="font-bold text-primary block mb-1">Outdoor / action scene</span> 
                <span className="text-sm block">Check movement, environment, and camera behavior.</span>
                {renderExampleLink('https://www.youtube.com/watch?v=DH_HVTpj2Oo')}
            </li>
        </ul>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-4 border-t pt-3 dark:border-gray-800">
            These are only suggestions; VisionVoice works with any accessible video.
        </p>
      </div>
    </div>
  );
};

export default TestScenarios;