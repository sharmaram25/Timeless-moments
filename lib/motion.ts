import { useEffect, useLayoutEffect } from 'react';

/** Shared easing so every transition in the book feels like one gesture. */
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

export const SOFT_SPRING = { type: 'spring', stiffness: 260, damping: 28, mass: 0.9 } as const;
export const GENTLE_SPRING = { type: 'spring', stiffness: 120, damping: 20 } as const;

/** Stagger by column position so later rows don't wait for earlier ones. */
export const columnDelay = (index: number, columns = 3, step = 0.08) => (index % columns) * step;

/** Deterministic pseudo-random in [0,1) — stable across renders and reloads. */
export const seeded = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

/**
 * Locks page scroll while `active` (modals). Compensates for the scrollbar
 * width so the page behind doesn't shift sideways. Ref-counted so stacked
 * modals behave.
 */
let lockCount = 0;
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export const useScrollLock = (active: boolean) => {
  useIsoLayoutEffect(() => {
    if (!active) return;
    const body = document.body;
    if (lockCount === 0) {
      const scrollbar = window.innerWidth - document.documentElement.clientWidth;
      body.style.overflow = 'hidden';
      if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    }
    lockCount++;
    return () => {
      lockCount--;
      if (lockCount === 0) {
        body.style.overflow = '';
        body.style.paddingRight = '';
      }
    };
  }, [active]);
};

/** Calls handler on Escape while active. */
export const useEscape = (active: boolean, handler: () => void) => {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handler();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, handler]);
};

/** Warm the browser cache for upcoming images. */
const preloaded = new Set<string>();
export const preloadImage = (src?: string) => {
  if (!src || preloaded.has(src) || typeof Image === 'undefined') return;
  preloaded.add(src);
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
};

/**
 * Infers an aspect ratio from a picsum-style URL (…/WIDTH/HEIGHT).
 * Lets placeholder images reserve their space before loading. Real photos
 * without dimensions in the URL simply fall back to natural sizing.
 */
export const aspectFromUrl = (url: string): number | undefined => {
  const m = url.match(/\/(\d{2,5})\/(\d{2,5})(?:[/?#.]|$)/);
  if (!m) return undefined;
  const w = Number(m[1]);
  const h = Number(m[2]);
  return w > 0 && h > 0 ? w / h : undefined;
};
