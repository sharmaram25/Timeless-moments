import React, { memo, useMemo } from 'react';
import { seeded } from '../lib/motion';

const PARTICLE_COUNT = 12;

/**
 * Soft ambient bokeh. Values are generated once (seeded, so they're stable
 * across re-renders) and animated with pure CSS on the compositor thread —
 * no per-frame JavaScript.
 */
const FloatingParticles: React.FC = () => {
  const particles = useMemo(() => {
    const w = typeof window !== 'undefined' ? window.innerWidth : 1000;
    const h = typeof window !== 'undefined' ? window.innerHeight : 1000;
    return Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const r = (k: number) => seeded(i * 13 + k);
      const size = r(1) * 30 + 10;
      const x0 = r(2) * w;
      const y0 = r(3) * h;
      return {
        size,
        opacity: r(4) * 0.3 + 0.2,
        style: {
          '--x0': `${x0}px`,
          '--y0': `${y0}px`,
          '--x1': `${x0 + (r(5) - 0.5) * 80}px`,
          '--y1': `${y0 - r(6) * 150}px`,
          '--r': `${r(7) * 360}deg`,
          '--s': (r(8) * 0.5 + 0.5).toFixed(2),
          '--dur': `${r(9) * 15 + 20}s`,
          '--delay': `${-r(10) * 20}s`,
        } as React.CSSProperties,
      };
    });
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true">
      {particles.map((p, i) => (
        <div
          key={i}
          className="ambient-particle"
          style={{ ...p.style, width: p.size, height: p.size, opacity: p.opacity }}
        />
      ))}
    </div>
  );
};

export default memo(FloatingParticles);
