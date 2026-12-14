import React, { useState, useEffect, useRef } from 'react';
import { Pause, Play } from 'lucide-react';
import VinylScene from './VinylScene';
import { VINYL_COLORS } from './vinylTexture';

const InteractiveVinyl = () => {
  const [isPaused, setIsPaused] = useState(false);
  const [activeColor, setActiveColor] = useState(VINYL_COLORS[0]);
  const pauseBtnRef = useRef(null);

  // ----------------------------------------------------
  // KEYBOARD CONTROLS LISTENERS (Spacebar Pause/Play)
  // ----------------------------------------------------
  useEffect(() => {
    const handleKeyDown = (e) => {
      const active = document.activeElement;
      const tag = active?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active?.isContentEditable) {
        return;
      }

      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        if (e.repeat) return;
        if (active === pauseBtnRef.current) {
          active.blur();
        }
        setIsPaused(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, []);

  return (
    <div className="vinyl-container relative w-full max-w-xl mx-auto flex flex-col items-center select-none font-outfit">

      {/* PLAYER CONTAINER WITH CLEAN STUDIO LIGHT BACKGROUND (BOTH LIGHT & DARK MODE) */}
      <div className="vinyl-player-card relative w-full rounded-none bg-[#fafafa] text-[#0a0a0a] border border-black/20 overflow-hidden flex flex-col group">
        
        {/* TOP CONTROL BAR */}
        <div className="p-3 sm:p-4 pb-0 z-20 flex flex-wrap items-center justify-between pointer-events-auto gap-2">
          {/* Tag: Interactive 3D Vinyl */}
          <span className="editorial-tag">
            Interactive 3D Vinyl
          </span>

          <div className="flex items-center gap-2">
            {/* Active Vinyl Color Tag */}
            <span className="editorial-tag">
              <span
                className="w-2.5 h-2.5 rounded-none border border-black/30 transition-colors duration-300"
                style={{ backgroundColor: activeColor.hex }}
              />
              <span>{activeColor.name}</span>
            </span>

            {/* Button: Pause/Resume Spin */}
            <button
              ref={pauseBtnRef}
              type="button"
              onClick={() => setIsPaused(prev => !prev)}
              className="editorial-btn-solid flex items-center gap-2 rounded-none text-xs font-semibold transition-colors cursor-pointer"
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{isPaused ? 'Resume Spin' : 'Pause Spin'}</span>
            </button>
          </div>
        </div>

        {/* 3D Turntable Scene Component */}
        <VinylScene
          isPaused={isPaused}
          onColorChange={(color) => setActiveColor(color)}
        />

        {/* BOTTOM INSTRUCTION BAR */}
        <div className="p-3 sm:p-4 pt-0 z-20">
          <div className="vinyl-bottom-bar w-full flex items-center justify-center text-center text-[10px] sm:text-[11px] uppercase tracking-[0.12em] font-medium px-3 py-2.5 rounded-none border border-black/20">
            <span>TAP TO CHANGE COLOR · DRAG TO ROTATE · SPACE TO PAUSE</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default InteractiveVinyl;
