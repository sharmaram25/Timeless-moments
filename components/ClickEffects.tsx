import React, { memo, useEffect, useRef } from 'react';

/**
 * Gives every tap a little life:
 *  - anywhere: a soft ring ripples out from the finger / cursor
 *  - on buttons & interactive cards: a tiny burst of hearts and sparkles
 *
 * Purely decorative DOM + CSS keyframes in a fixed overlay; nodes remove
 * themselves when their animation ends. Uses `click` (not pointerdown) so
 * scrolling on touch screens never triggers it. Add data-fx="none" to an
 * element to opt out (e.g. the heart button, which has its own effect).
 */

const HEART =
  '<svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="currentColor"/></svg>';
const SPARK = '<svg viewBox="0 0 24 24"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="currentColor"/></svg>';
const COLORS = ['#fb7185', '#f43f5e', '#f472b6', '#e879f9', '#fbbf24', '#fda4af'];

const ClickEffects: React.FC = () => {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const add = (el: HTMLElement) => {
      el.addEventListener('animationend', () => el.remove(), { once: true });
      layerRef.current?.appendChild(el);
    };

    const onClick = (e: MouseEvent) => {
      const layer = layerRef.current;
      if (!layer || e.button !== 0) return;
      const target = e.target as Element | null;
      if (target?.closest('[data-fx="none"]')) return;

      const interactive = target?.closest('button, a, [role="button"]') as HTMLElement | null;

      // Keyboard-triggered clicks have no coordinates → use the element's centre
      let x = e.clientX;
      let y = e.clientY;
      if (e.detail === 0 && interactive) {
        const r = interactive.getBoundingClientRect();
        x = r.left + r.width / 2;
        y = r.top + r.height / 2;
      }

      // Ripple ring
      const ring = document.createElement('span');
      ring.className = 'fx-ring';
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      if (interactive) ring.style.setProperty('--ring-scale', '7');
      add(ring);

      // Particle burst
      const count = interactive ? 9 : 4;
      const dist = interactive ? 46 : 26;
      for (let i = 0; i < count; i++) {
        const p = document.createElement('span');
        p.className = 'fx-particle';
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.6;
        const d = dist * (0.7 + Math.random() * 0.6);
        const size = interactive ? 8 + Math.random() * 8 : 5 + Math.random() * 4;
        p.style.cssText = [
          `left:${x}px`,
          `top:${y}px`,
          `width:${size}px`,
          `height:${size}px`,
          `color:${COLORS[(Math.random() * COLORS.length) | 0]}`,
          `--dx:${(Math.cos(angle) * d).toFixed(1)}px`,
          `--dy:${(Math.sin(angle) * d).toFixed(1)}px`,
          `--rot:${Math.round((Math.random() - 0.5) * 120)}deg`,
          `--d:${(0.55 + Math.random() * 0.35).toFixed(2)}s`,
        ].join(';');
        p.innerHTML = interactive && Math.random() < 0.65 ? HEART : SPARK;
        add(p);
      }
    };

    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return <div ref={layerRef} className="fx-layer" aria-hidden="true" />;
};

export default memo(ClickEffects);
