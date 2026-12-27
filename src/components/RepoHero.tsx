import { useEffect } from 'react';
import * as THREE from 'three';
import { initRepoHeroStage } from '../vendor/hero-stage.js';

/**
 * Verbatim repo landing hero: the exact DOM attachment points
 * (#webgl-canvas, #hero-dispersion-canvas, #hero-brand with .hero-stan /
 * .hero-studio / .hero-scroll-cue) that the repo's stage engine and
 * HeroDispersion particle module expect, wrapped in permanent dark mode.
 * Zero physics modification — see src/vendor/hero-stage.js.
 */

declare global {
  interface Window {
    THREE?: unknown;
    HeroDispersion?: {
      init?: (opts: { canvasId: string; heroId: string }) => void;
      setTheme?: (isDark: boolean) => void;
      destroy?: () => void;
    };
    applyTheme?: (isDark: boolean, persist: boolean) => void;
    animateRollTo?: (destP: number, duration?: number) => void;
  }
}

export default function RepoHero() {
  useEffect(() => {
    let disposed = false;
    let cleanupStage: (() => void) | undefined;

    // Guarantee dark-mode class is present on first frame before async WebGL init.
    document.body.classList.add('dark-mode');

    const bootDispersion = () => {
      window.HeroDispersion?.init?.({ canvasId: 'hero-dispersion-canvas', heroId: 'hero-brand' });
      window.HeroDispersion?.setTheme?.(true);
    };

    // Wrapper hook: a tool workspace dispatches this on back-navigation so the
    // dust canvas re-initializes pristine — the blast re-arms without a refresh.
    // (Primary mechanism is the route remount itself; this is the guarantee.)
    const onResetDust = () => {
      window.HeroDispersion?.destroy?.();
      bootDispersion();
    };
    window.addEventListener('stan:reset-dust-canvas', onResetDust);

    (async () => {
      window.THREE = THREE;
      // UMD module: registers window.HeroDispersion against window.THREE.
      await import('../vendor/hero-dispersion.js');
      if (disposed) return;
      // The vendored stage performs the repo's own init sequence, including
      // HeroDispersion.init({ canvasId: 'hero-dispersion-canvas', heroId: 'hero-brand' }).
      try {
        cleanupStage = initRepoHeroStage();
      } catch (error) {
        (window as unknown as { __stanHeroError?: string }).__stanHeroError =
          error instanceof Error ? error.stack : String(error);
        return;
      }
      // Force the permanent obsidian dark theme over the repo's persistence.
      window.applyTheme?.(true, false);
      bootDispersion();
    })();

    return () => {
      disposed = true;
      window.removeEventListener('stan:reset-dust-canvas', onResetDust);
      cleanupStage?.();
      window.HeroDispersion?.destroy?.();
    };
  }, []);

  return (
    <>
      <canvas id="webgl-canvas" />
      <canvas id="hero-dispersion-canvas" />
      <div className="hero-brand" id="hero-brand">
        <div className="hero-stan">STΔN</div>
        <div className="hero-studio">
          <span className="hero-studio-text">studio</span><span className="crimson-dot">.</span>
        </div>
        <button
          type="button"
          className="hero-scroll-cue"
          onClick={() => {
            const target = document.getElementById('inside-the-studio');
            if (!target) {
              window.animateRollTo?.(1.0, 2200);
              return;
            }
            const startY = window.scrollY;
            const endY = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 76);
            const distance = endY - startY;
            const duration = 2200; // cinematic slow -> cruise -> slow glide
            const startTime = performance.now();
            let cancelled = false;
            const cancel = () => {
              cancelled = true;
              window.removeEventListener('wheel', cancel);
              window.removeEventListener('touchstart', cancel);
            };
            window.addEventListener('wheel', cancel, { passive: true, once: true });
            window.addEventListener('touchstart', cancel, { passive: true, once: true });

            // Quintic ease-in-out: ultra-gentle start, smooth glide, soft slow settle
            const easeInOutQuint = (t: number) =>
              t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;

            const tick = (now: number) => {
              if (cancelled) return;
              const p = Math.min(1, (now - startTime) / duration);
              window.scrollTo(0, startY + distance * easeInOutQuint(p));
              if (p < 1) {
                requestAnimationFrame(tick);
              } else {
                cancel();
              }
            };
            requestAnimationFrame(tick);
          }}
          title="Explore studio"
          aria-label="Scroll down"
        >
          <svg viewBox="0 0 24 24">
            <polyline points="7 10 12 15 17 10" />
          </svg>
        </button>
      </div>
      <div className="scroll-spacer" />
    </>
  );
}
