import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * Tunable size & opacity constants for the viewport-locked dot-grid background.
 * Primary resting colors/alphas come from CSS vars (--dot-grid-rgb / --dot-grid-alpha)
 * in src/index.css; DOT_OPACITY serves as the matching theme fallback.
 */
export const DOT_SIZE = 2;             // px resting dot diameter (sharp, zero blur/glow)
export const DOT_SIZE_HOVER = 3.5;     // px highlighted dot diameter near pointer/touch
export const DOT_OPACITY = {
  light: 0.32,                         // resting opacity in light mode (~0.30–0.35)
  dark: 0.38,                          // resting opacity in dark mode (~0.35–0.40)
};
export const DOT_OPACITY_HOVER = 1.0;  // peak opacity near cursor/touch (~1.0)

/**
 * Full configuration for spacing, interaction radii, and animation timings.
 */
export const DOT_GRID_CONFIG = {
  desktopSpacing: 64,       // px on desktop (>= 768px; within 56–72px range)
  mobileSpacing: 48,        // px on mobile (< 768px)
  mobileBreakpoint: 768,    // px
  baseDiameter: DOT_SIZE,
  hoverMaxDiameter: DOT_SIZE_HOVER,
  hoverMaxAlpha: DOT_OPACITY_HOVER,
  hoverRadius: 140,         // px interaction radius (~140px)
  hoverReturnTauMs: 95,     // exponential decay constant (~300ms full smooth return)
  rippleDurationMs: 600,    // click/tap ripple duration (~600ms)
  rippleMaxRadius: 210,     // max click ripple expansion radius (px)
  rippleBandWidth: 52,      // ripple ring thickness (px)
  rippleAlphaBoost: 0.45,   // added opacity along expanding wave
  rippleSizeBoost: 1.0,     // added diameter (px) along expanding wave
  idleCycleMs: 12000,       // slow ambient opacity wave cycle (12s; 10–14s range)
  idleAlphaSwing: 0.04,     // subtle breathing amplitude on idle dots
};

const TWO_PI = Math.PI * 2;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Read dot color & resting opacity from CSS custom properties on :root / .dark
 * so theme toggles update canvas rendering immediately.
 */
function readThemeDotTokens() {
  const root = document.documentElement;
  const styles = window.getComputedStyle(root);
  const isDarkClass = root.classList.contains('dark');
  const rawRgb = styles.getPropertyValue('--dot-grid-rgb').trim();
  const rawAlpha = parseFloat(styles.getPropertyValue('--dot-grid-alpha').trim());

  const rgb = rawRgb || (isDarkClass ? '255, 255, 255' : '0, 0, 0');
  const alpha = Number.isFinite(rawAlpha)
    ? clamp01(rawAlpha)
    : (isDarkClass ? DOT_OPACITY.dark : DOT_OPACITY.light);
  return { rgb, alpha };
}

const DotGridBackground = () => {
  const canvasRef = useRef(null);
  const { isDark } = useTheme();
  const themeTokensRef = useRef({ rgb: '0, 0, 0', alpha: DOT_OPACITY.light });

  // Sync CSS variable tokens immediately whenever ThemeContext switches
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      themeTokensRef.current = readThemeDotTokens();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [isDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    themeTokensRef.current = readThemeDotTokens();

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');

    let reducedMotion = motionQuery.matches;
    let isTabHidden = document.hidden;
    let rafId = 0;
    let resizeRafId = 0;
    let lastTimestamp = 0;

    let viewportW = 0;
    let viewportH = 0;
    let dpr = 1;
    let spacing = DOT_GRID_CONFIG.desktopSpacing;
    let cols = 0;
    let rows = 0;
    let dotXs = new Float32Array(0);
    let dotYs = new Float32Array(0);
    let dotHover = new Float32Array(0);

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
    };

    const ripples = [];

    const rebuildGrid = () => {
      const nextW = Math.max(1, canvas.clientWidth || window.innerWidth);
      const nextH = Math.max(1, canvas.clientHeight || window.innerHeight);
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);

      // Avoid redundant reallocations when dimensions & DPR are unchanged
      if (
        nextW === viewportW &&
        nextH === viewportH &&
        nextDpr === dpr &&
        dotXs.length > 0
      ) {
        return;
      }

      const prevSpacing = spacing;
      const prevCols = cols;
      const prevRows = rows;
      const prevHover = dotHover;

      viewportW = nextW;
      viewportH = nextH;
      dpr = nextDpr;

      canvas.width = Math.round(viewportW * dpr);
      canvas.height = Math.round(viewportH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      spacing =
        viewportW < DOT_GRID_CONFIG.mobileBreakpoint
          ? DOT_GRID_CONFIG.mobileSpacing
          : DOT_GRID_CONFIG.desktopSpacing;

      // Anchor grid strictly to viewport top-left (0, 0) so scroll or mobile
      // address-bar height changes never shift existing dots.
      const offset = spacing * 0.5;
      cols = Math.max(1, Math.floor((viewportW - offset) / spacing) + 1);
      rows = Math.max(1, Math.floor((viewportH - offset) / spacing) + 1);

      const count = cols * rows;
      dotXs = new Float32Array(count);
      dotYs = new Float32Array(count);
      const nextHover = new Float32Array(count);

      for (let r = 0; r < rows; r++) {
        const y = offset + r * spacing;
        const rowOffset = r * cols;
        for (let c = 0; c < cols; c++) {
          const idx = rowOffset + c;
          dotXs[idx] = offset + c * spacing;
          dotYs[idx] = y;
          // Preserve hover energy across mobile address-bar height resizes
          if (spacing === prevSpacing && r < prevRows && c < prevCols) {
            nextHover[idx] = prevHover[r * prevCols + c];
          }
        }
      }

      dotHover = nextHover;
    };

    const drawStaticFrame = () => {
      const { rgb, alpha } = themeTokensRef.current;
      ctx.clearRect(0, 0, viewportW, viewportH);
      ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
      const baseRadius = DOT_GRID_CONFIG.baseDiameter * 0.5;
      ctx.beginPath();
      for (let i = 0; i < dotXs.length; i++) {
        const x = dotXs[i];
        const y = dotYs[i];
        ctx.moveTo(x + baseRadius, y);
        ctx.arc(x, y, baseRadius, 0, TWO_PI);
      }
      ctx.fill();
    };

    const renderFrame = (now) => {
      if (reducedMotion || isTabHidden) {
        rafId = 0;
        return;
      }

      const dt = lastTimestamp ? Math.min(now - lastTimestamp, 64) : 16.67;
      lastTimestamp = now;

      // Expire completed click/tap ripples (> 600ms)
      for (let k = ripples.length - 1; k >= 0; k--) {
        if (now - ripples[k].startTime >= DOT_GRID_CONFIG.rippleDurationMs) {
          ripples.splice(k, 1);
        }
      }

      const { rgb, alpha: baseAlpha } = themeTokensRef.current;
      const baseRadius = DOT_GRID_CONFIG.baseDiameter * 0.5;
      const hoverRadiusDiff = (DOT_GRID_CONFIG.hoverMaxDiameter - DOT_GRID_CONFIG.baseDiameter) * 0.5;
      const hoverRadiusSq = DOT_GRID_CONFIG.hoverRadius * DOT_GRID_CONFIG.hoverRadius;
      const smoothFactor = 1 - Math.exp(-dt / DOT_GRID_CONFIG.hoverReturnTauMs);
      const idlePhase = (now / DOT_GRID_CONFIG.idleCycleMs) * TWO_PI;
      const rippleCount = ripples.length;

      ctx.clearRect(0, 0, viewportW, viewportH);

      for (let i = 0; i < dotXs.length; i++) {
        const x = dotXs[i];
        const y = dotYs[i];

        // 1. Pointer / Touch proximity highlight (~140px radius, ~300ms return)
        let targetHover = 0;
        if (pointer.active) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < hoverRadiusSq) {
            const norm = 1 - Math.sqrt(distSq) / DOT_GRID_CONFIG.hoverRadius;
            targetHover = Math.pow(norm, 1.55);
          }
        }

        let currentHover = dotHover[i] + (targetHover - dotHover[i]) * smoothFactor;
        if (currentHover < 0.002 && targetHover === 0) currentHover = 0;
        dotHover[i] = currentHover;

        // 2. Click / Tap subtle expanding ripple (~600ms)
        let rippleStrength = 0;
        if (rippleCount > 0) {
          for (let r = 0; r < rippleCount; r++) {
            const rip = ripples[r];
            const progress = (now - rip.startTime) / DOT_GRID_CONFIG.rippleDurationMs;
            if (progress < 0 || progress >= 1) continue;
            const easedProgress = 1 - (1 - progress) * (1 - progress);
            const ringRadius = 10 + easedProgress * DOT_GRID_CONFIG.rippleMaxRadius;
            const dist = Math.hypot(x - rip.x, y - rip.y);
            const bandDelta = Math.abs(dist - ringRadius);
            if (bandDelta < DOT_GRID_CONFIG.rippleBandWidth) {
              const bell = 1 - bandDelta / DOT_GRID_CONFIG.rippleBandWidth;
              rippleStrength += bell * bell * (1 - progress);
            }
          }
          if (rippleStrength > 1) rippleStrength = 1;
        }

        // 3. Slow ambient idle opacity wave (12s cycle)
        const wave = Math.sin(x * 0.0075 + y * 0.0055 - idlePhase);
        const idleAlpha = baseAlpha + wave * DOT_GRID_CONFIG.idleAlphaSwing;

        const hoverAlpha = idleAlpha + (DOT_GRID_CONFIG.hoverMaxAlpha - idleAlpha) * currentHover;
        const finalAlpha = Math.min(
          DOT_OPACITY_HOVER,
          Math.max(0.08, hoverAlpha + rippleStrength * DOT_GRID_CONFIG.rippleAlphaBoost)
        );
        const finalRadius =
          baseRadius +
          hoverRadiusDiff * currentHover +
          rippleStrength * (DOT_GRID_CONFIG.rippleSizeBoost * 0.5);

        ctx.fillStyle = `rgba(${rgb}, ${finalAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, finalRadius, 0, TWO_PI);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (reducedMotion || isTabHidden) {
        drawStaticFrame();
        return;
      }
      if (!rafId) {
        lastTimestamp = 0;
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleResize = () => {
      if (resizeRafId) return;
      resizeRafId = window.requestAnimationFrame(() => {
        resizeRafId = 0;
        rebuildGrid();
        if (reducedMotion || isTabHidden) {
          drawStaticFrame();
        }
      });
    };

    const handleMouseMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handleTouchStart = (e) => {
      if (e.touches && e.touches.length > 0) {
        pointer.x = e.touches[0].clientX;
        pointer.y = e.touches[0].clientY;
        pointer.active = true;
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches && e.touches.length > 0) {
        pointer.x = e.touches[0].clientX;
        pointer.y = e.touches[0].clientY;
        pointer.active = true;
      }
    };

    const handleTouchEnd = () => {
      pointer.active = false;
    };

    const handleClick = (e) => {
      if (reducedMotion || isTabHidden) return;
      if (ripples.length >= 6) {
        ripples.shift();
      }
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        startTime: performance.now(),
      });
    };

    const handleVisibilityChange = () => {
      isTabHidden = document.hidden;
      if (isTabHidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handleMotionChange = (e) => {
      reducedMotion = e.matches;
      stopLoop();
      startLoop();
    };

    const handleThemeSync = () => {
      themeTokensRef.current = readThemeDotTokens();
      if (reducedMotion || isTabHidden) {
        drawStaticFrame();
      }
    };

    const observer = new MutationObserver(handleThemeSync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme', 'style'],
    });

    rebuildGrid();
    startLoop();

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave, { passive: true });
    window.addEventListener('blur', handlePointerLeave, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    window.addEventListener('click', handleClick, { capture: true, passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (motionQuery.addEventListener) {
      motionQuery.addEventListener('change', handleMotionChange);
    } else if (motionQuery.addListener) {
      motionQuery.addListener(handleMotionChange);
    }

    if (colorSchemeQuery.addEventListener) {
      colorSchemeQuery.addEventListener('change', handleThemeSync);
    } else if (colorSchemeQuery.addListener) {
      colorSchemeQuery.addListener(handleThemeSync);
    }

    return () => {
      stopLoop();
      if (resizeRafId) {
        window.cancelAnimationFrame(resizeRafId);
      }
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('click', handleClick, { capture: true });
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      if (motionQuery.removeEventListener) {
        motionQuery.removeEventListener('change', handleMotionChange);
      } else if (motionQuery.removeListener) {
        motionQuery.removeListener(handleMotionChange);
      }

      if (colorSchemeQuery.removeEventListener) {
        colorSchemeQuery.removeEventListener('change', handleThemeSync);
      } else if (colorSchemeQuery.removeListener) {
        colorSchemeQuery.removeListener(handleThemeSync);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 block"
      style={{ width: '100%', height: '100dvh' }}
    />
  );
};

export default DotGridBackground;
