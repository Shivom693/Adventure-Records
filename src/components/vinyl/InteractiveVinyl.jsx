import React, { useState, useEffect } from 'react';
import { Keyboard, MousePointer, Pause, Play, Palette } from 'lucide-react';
import VinylScene from './VinylScene';
import { VINYL_COLORS } from './vinylTexture';

const InteractiveVinyl = () => {
  const [isPaused, setIsPaused] = useState(false);
  const [activeColor, setActiveColor] = useState(VINYL_COLORS[0]);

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
      <div className="vinyl-player-card relative w-full rounded-none bg-white text-[#0a0a0a] border border-black/20 overflow-hidden flex flex-col group">
        
        {/* TOP CONTROL BAR */}
        <div className="p-3 sm:p-4 pb-0 z-20 flex flex-wrap items-center justify-between pointer-events-auto gap-2">
          {/* Tag: Interactive 3D Vinyl */}
          <span className="editorial-tag">
            Interactive 3D Vinyl
          </span>

          <div className="flex items-center gap-2">
            {/* Active Theme Tag */}
            <span className="editorial-tag hidden sm:inline-flex">
              <span
                className="w-2.5 h-2.5 rounded-none border border-black/30 transition-colors duration-300"
                style={{ backgroundColor: activeColor.hex }}
              />
              <span>{activeColor.name}</span>
            </span>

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
        </div>

        {/* 3D Scene Component */}
        <VinylScene
          isPaused={isPaused}
          onColorChange={(color) => setActiveColor(color)}
        />

        {/* BOTTOM CONTROL BAR */}
        <div className="p-3 sm:p-4 pt-0 z-20">
          <div className="vinyl-bottom-bar w-full flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#0a0a0a] px-4 py-2.5 rounded-none border border-black/20">
            <span className="flex items-center gap-2 text-[#0a0a0a] font-medium">
              <Palette className="vinyl-muted w-3.5 h-3.5 shrink-0" />
              <span className="font-semibold">Tap vinyl to change color</span>
              <span
                className="inline-block w-2.5 h-2.5 rounded-none border border-black/30 ml-0.5 transition-colors duration-300"
                style={{ backgroundColor: activeColor.hex }}
              />
              <span className="vinyl-muted font-normal">({activeColor.name})</span>
            </span>
            <span className="vinyl-muted flex items-center gap-3 font-medium">
              <span className="flex items-center gap-1.5">
                <MousePointer className="w-3.5 h-3.5 shrink-0" /> Drag to Rotate
              </span>
              <span className="hidden sm:flex items-center gap-1.5">
                <Keyboard className="w-3.5 h-3.5 shrink-0" /> Space to Pause
              </span>
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default InteractiveVinyl;

