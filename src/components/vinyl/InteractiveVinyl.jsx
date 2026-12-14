import React, { useState, useEffect, useRef } from 'react';
import { Pause, Play, Plus, Minus, RotateCcw } from 'lucide-react';
import VinylScene from './VinylScene';
import { VINYL_COLORS } from './vinylTexture';

const InteractiveVinyl = () => {
  const [isPaused, setIsPaused] = useState(false);
  const [activeColor, setActiveColor] = useState(VINYL_COLORS[0]);
  const [showZoomHint, setShowZoomHint] = useState(true);
  const pauseBtnRef = useRef(null);
  const vinylSceneRef = useRef(null);

  // Fade out desktop "CTRL + SCROLL TO ZOOM" hint once after 4 seconds
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowZoomHint(false);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, []);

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
        if (active === pauseBtnRef.current || active?.closest?.('.vinyl-player-card')) {
          active.blur();
        }
        setIsPaused(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, []);

  const handleCardKeyDown = (e) => {
    const active = document.activeElement;
    const tag = active?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || active?.isContentEditable) {
      return;
    }

    if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') {
      e.preventDefault();
      vinylSceneRef.current?.zoomIn();
    } else if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract') {
      e.preventDefault();
      vinylSceneRef.current?.zoomOut();
    } else if (e.key === '0' || e.code === 'Numpad0') {
      e.preventDefault();
      vinylSceneRef.current?.resetView();
    }
  };

  return (
    <div className="vinyl-container relative w-full max-w-xl mx-auto flex flex-col items-center select-none font-outfit">

      {/* PLAYER CONTAINER WITH CLEAN STUDIO LIGHT BACKGROUND (BOTH LIGHT & DARK MODE) */}
      <div
        tabIndex={0}
        onKeyDown={handleCardKeyDown}
        aria-label="Interactive 3D turntable"
        style={{ touchAction: 'pan-y' }}
        className="vinyl-player-card relative w-full rounded-none bg-[#fafafa] text-[#0a0a0a] border border-black/20 overflow-hidden flex flex-col group focus:outline-none"
      >
        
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

        {/* 3D Turntable Scene & Corner Zoom Controls */}
        <div className="relative w-full" style={{ touchAction: 'pan-y' }}>
          <VinylScene
            ref={vinylSceneRef}
            isPaused={isPaused}
            onColorChange={(color) => setActiveColor(color)}
          />

          {/* Desktop-only subtle scroll zoom hint (fades out after 4s) */}
          <div
            aria-hidden={!showZoomHint}
            className={`hidden lg:block absolute bottom-3 left-3 sm:left-4 z-20 pointer-events-none transition-opacity duration-500 ${
              showZoomHint ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <span className="vinyl-scroll-hint text-[11px] uppercase tracking-[0.08em] font-medium">
              CTRL + SCROLL TO ZOOM
            </span>
          </div>

          {/* Right-bottom square Zoom Controls (+ / - / Reset) */}
          <div className="absolute bottom-3 right-3 sm:right-4 z-20 flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              aria-label="Zoom in"
              title="Zoom in (+)"
              onClick={(e) => {
                e.stopPropagation();
                vinylSceneRef.current?.zoomIn();
              }}
              className="vinyl-zoom-btn flex items-center justify-center rounded-none cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              aria-label="Zoom out"
              title="Zoom out (-)"
              onClick={(e) => {
                e.stopPropagation();
                vinylSceneRef.current?.zoomOut();
              }}
              className="vinyl-zoom-btn flex items-center justify-center rounded-none cursor-pointer"
            >
              <Minus className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              aria-label="Reset view"
              title="Reset view"
              onClick={(e) => {
                e.stopPropagation();
                vinylSceneRef.current?.resetView();
              }}
              className="vinyl-zoom-btn flex items-center justify-center rounded-none cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* BOTTOM INSTRUCTION BAR */}
        <div className="p-3 sm:p-4 pt-0 z-20">
          <div className="vinyl-bottom-bar w-full flex items-center justify-center text-center text-[9.5px] sm:text-[10.5px] leading-relaxed uppercase tracking-[0.07em] sm:tracking-[0.1em] font-medium px-2.5 sm:px-3 py-2.5 rounded-none border border-black/20">
            <span>TAP TO CHANGE COLOR · DRAG TO ROTATE · SCROLL / PINCH TO ZOOM · SPACE TO PAUSE</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default InteractiveVinyl;
