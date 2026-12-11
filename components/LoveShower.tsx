import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HeartGlyph } from './Doodles';

/**
 * The little heart button in the corner.
 * Tap once → a slow, continuous stream of bubble-hearts floats up from behind it.
 * Tap again → the stream stops (hearts already in the air finish their journey).
 *
 * Hearts are plain DOM nodes animated with CSS (compositor thread), so the
 * stream can run indefinitely without re-rendering React or janking scroll.
 */

const COLORS = ['#fb7185', '#f43f5e', '#f472b6', '#ec4899', '#fda4af', '#e879f9', '#fb7185'];
const HEART_PATH =
  'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
const MAX_ALIVE = 220;

const rand = (min: number, max: number) => min + Math.random() * (max - min);

const heartSvg = (color: string, outline: boolean) =>
  outline
    ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="${color}" fill-opacity="0.12" stroke="${color}" stroke-width="1.6"/></svg>`
    : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="${color}"/><ellipse cx="7.6" cy="7.4" rx="2.3" ry="1.4" transform="rotate(-35 7.6 7.4)" fill="#fff" fill-opacity="0.55"/></svg>`;

const LoveShower: React.FC<{ tone?: 'light' | 'dark' }> = ({ tone = 'light' }) => {
  const [active, setActive] = useState(false);
  const layerRef = useRef<HTMLDivElement>(null);
  const spawn = useCallback(() => {
    const layer = layerRef.current;
    if (!layer || layer.childElementCount >= MAX_ALIVE) return;

    const size = rand(16, 38);
    const el = document.createElement('span');
    el.className = 'bubble-heart';
    const vh = window.innerHeight;
    el.style.cssText = [
      `--size:${size.toFixed(1)}px`,
      `--rise:${Math.round(rand(0.55, 0.92) * vh)}px`,
      `--drift:${Math.round(rand(-140, 60))}px`,
      `--dur:${rand(5.5, 9).toFixed(2)}s`,
      `--sway:${rand(10, 26).toFixed(1)}px`,
      `--sway-dur:${rand(1.6, 2.8).toFixed(2)}s`,
      `--alpha:${rand(0.65, 0.95).toFixed(2)}`,
    ].join(';');

    const sway = document.createElement('span');
    sway.className = 'bubble-heart__sway';
    sway.style.animationDelay = `${-rand(0, 2)}s`;
    sway.innerHTML = heartSvg(COLORS[Math.floor(Math.random() * COLORS.length)], Math.random() < 0.22);
    el.appendChild(sway);

    el.addEventListener('animationend', (e) => {
      if (e.target === el) el.remove();
    });
    layer.appendChild(el);
  }, []);

  // Run the stream while active
  useEffect(() => {
    if (!active) return;
    // Opening flourish: a big puff of hearts right away
    const opening = Array.from({ length: 15 }, (_, i) => window.setTimeout(spawn, i * 35));

    // Then a steady, generous stream (~30 hearts/second), driven by rAF so it
    // stays even and automatically pauses when the tab is hidden.
    const perSecond = 30;
    let raf = 0;
    let last = 0;
    let budget = 0;
    const loop = (t: number) => {
      if (last) {
        budget += ((t - last) / 1000) * perSecond;
        while (budget >= 1) {
          spawn();
          budget -= 1;
        }
      }
      last = t;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      opening.forEach(window.clearTimeout);
      cancelAnimationFrame(raf);
    };
  }, [active, spawn]);

  return (
    <div
      className="fixed z-50"
      style={{
        right: 'max(clamp(1rem, 3vw, 1.5rem), env(safe-area-inset-right))',
        bottom: 'max(clamp(1rem, 3vw, 1.5rem), env(safe-area-inset-bottom))',
      }}
    >
      {/* Hearts emerge from *behind* the button */}
      <div ref={layerRef} className="absolute left-1/2 top-1/2 w-0 h-0 pointer-events-none" aria-hidden="true" />

      {/* Soft pulsing halo while the stream is on */}
      <AnimatePresence>
        {active && (
          <motion.span
            key="halo"
            className="absolute inset-0 rounded-full bg-rose-400/40 pointer-events-none"
            initial={{ scale: 1, opacity: 0 }}
            animate={{ scale: [1, 1.7], opacity: [0.55, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
      </AnimatePresence>

      <motion.button
        data-fx="none"
        onClick={() => setActive((a) => !a)}
        aria-pressed={active}
        aria-label={active ? 'Stop the hearts' : 'Send floating hearts'}
        title={active ? 'Tap to stop' : 'Tap for hearts'}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.85 }}
        animate={active ? { rotate: [0, -8, 8, 0], transition: { duration: 0.5, ease: 'easeInOut' } } : { rotate: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        className={`relative p-3 sm:p-4 rounded-full shadow-lg border backdrop-blur-md transition-colors duration-500 ${
          active
            ? 'bg-rose-500 text-white border-rose-400 shadow-rose-500/50'
            : tone === 'dark'
              ? 'bg-black/50 text-amber-200 border-amber-200/30 shadow-black/40 hover:bg-black/70'
              : 'bg-white/80 text-rose-500 border-rose-100 shadow-rose-500/30 hover:bg-rose-50'
        }`}
      >
        <motion.span
          className="block"
          animate={active ? { scale: [1, 1.18, 1, 1.12, 1] } : { scale: 1 }}
          transition={active ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.3 }}
        >
          <HeartGlyph className={`w-[26px] h-[26px] sm:w-7 sm:h-7 ${active ? '' : 'animate-pulse'}`} />
        </motion.span>
      </motion.button>
    </div>
  );
};

export default memo(LoveShower);
