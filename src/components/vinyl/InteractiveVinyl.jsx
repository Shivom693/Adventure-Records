import React, { useState, useEffect } from 'react';
import { Pause, Play } from 'lucide-react';
import VinylScene from './VinylScene';

const InteractiveVinyl = () => {
  const [isPaused, setIsPaused] = useState(false);

  // ----------------------------------------------------
  // KEYBOARD CONTROLS LISTENERS (Spacebar Pause/Play)
  // ----------------------------------------------------
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't intercept if user is typing in form inputs
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        setIsPaused(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="vinyl-container relative w-full max-w-xl mx-auto flex flex-col items-center select-none font-outfit">

      {/* PLAYER CONTAINER WITH WHITE BACKGROUND (LOCKED TO WHITE IN BOTH LIGHT AND DARK MODE) */}
      <div className="vinyl-player-card relative w-full rounded-none bg-white text-[#0a0a0a] border border-black/20 overflow-hidden flex flex-col pb-3 sm:pb-4 group">
        
        {/* TOP CONTROL BAR */}
        <div className="p-3 sm:p-4 pb-0 z-20 flex items-center justify-end pointer-events-auto">
          {/* Button: Pause/Resume Spin */}
          <button
            type="button"
            onClick={() => setIsPaused(prev => !prev)}
            className="editorial-btn-solid flex items-center gap-2 rounded-none text-xs font-semibold transition-colors cursor-pointer"
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{isPaused ? 'Resume Spin' : 'Pause Spin'}</span>
          </button>
        </div>

        {/* 3D Scene Component */}
        <VinylScene isPaused={isPaused} />

      </div>
    </div>
  );
};

export default InteractiveVinyl;

