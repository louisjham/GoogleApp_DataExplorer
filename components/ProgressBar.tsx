import React from 'react';

interface ProgressBarProps {
  progress: number;
  text: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ progress, text }) => {
  const clampedProgress = Math.min(100, Math.max(0, progress));

  return (
    <div className="w-full max-w-md">
      <div className="flex justify-between mb-1">
        <span className="text-base font-medium text-brand-text">{text}</span>
        <span className="text-sm font-medium text-brand-text">{Math.round(clampedProgress)}%</span>
      </div>
      <div className="w-full bg-brand-secondary rounded-full h-2.5">
        <div 
          className="bg-brand-accent h-2.5 rounded-full transition-all duration-500 ease-out" 
          style={{ width: `${clampedProgress}%` }}
          aria-valuenow={clampedProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          role="progressbar"
        ></div>
      </div>
    </div>
  );
};

export default ProgressBar;
