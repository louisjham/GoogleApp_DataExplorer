
import React from 'react';
import { ResetIcon } from './icons/ResetIcon'; // Corrected import path

interface HeaderProps {
  onReset?: () => void; // Made optional
}

const Header: React.FC<HeaderProps> = ({ onReset }) => {
  return (
    <header className="bg-brand-primary/50 backdrop-blur-sm sticky top-0 z-10">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
             <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-accent">
                <path d="M12 20V10"/>
                <path d="M18 20V4"/>
                <path d="M6 20V16"/>
             </svg>
            <h1 className="text-xl font-bold text-white">Austin Data Explorer</h1>
          </div>
          {/* Only render the reset button if onReset function is provided */}
          {onReset && (
            <button
              onClick={onReset}
              className="flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-md text-brand-subtle hover:bg-brand-secondary hover:text-white transition-colors"
              aria-label="Start over"
            >
              <ResetIcon className="w-4 h-4" />
              Start Over
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;