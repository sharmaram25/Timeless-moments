import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { seeded } from '../lib/motion';

/**
 * Hand-made ornaments for the book — ink doodles that draw themselves,
 * a refined heart glyph, a calligraphic flourish and a wax seal.
 * All are plain SVG so they stay crisp at any size and take `currentColor`.
 */

type InkProps = {
  className?: string;
  /** animate the stroke being drawn when it scrolls into view */
  draw?: boolean;
  delay?: number;
  strokeWidth?: number;
};

const Ink: React.FC<InkProps & { viewBox: string; paths: string[] }> = ({
  className = '',
  draw = true,
  delay = 0,
  strokeWidth = 1.8,
  viewBox,
  paths,
}) => (
  <svg viewBox={viewBox} className={className} fill="none" aria-hidden="true">
    {paths.map((d, i) => (
      <motion.path
        key={i}
        d={d}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={draw ? { pathLength: 0, opacity: 0 } : false}
        whileInView={draw ? { pathLength: 1, opacity: 1 } : undefined}
        viewport={{ once: true }}
        transition={{ pathLength: { duration: 1.2, delay: delay + i * 0.25, ease: [0.65, 0, 0.35, 1] }, opacity: { duration: 0.2, delay: delay + i * 0.25 } }}
      />
    ))}
  </svg>
);

/** A refined, slightly hand-shaped filled heart. */
export const HeartGlyph: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className = '', style }) => (
  <svg viewBox="0 0 32 30" className={className} style={style} aria-hidden="true">
    <path
      d="M16 28.4c-.5-.3-14-8.9-14-18.3C2 5.6 5.4 2 9.6 2c2.7 0 5 1.5 6.4 3.9C17.4 3.5 19.7 2 22.4 2 26.6 2 30 5.6 30 10.1c0 9.4-13.5 18-14 18.3z"
      fill="currentColor"
    />
    <path d="M8.4 6.6c-1.8.5-3 2.1-3.1 4" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" fill="none" />
  </svg>
);

export const InkHeart: React.FC<InkProps> = (p) => (
  <Ink
    {...p}
    viewBox="0 0 32 32"
    paths={['M16 27C10 22 3 17 3.5 10.5 4 5.5 9 3 12.6 5.4 14.4 6.6 15.6 8.4 16 10c.6-2 2-3.8 4-4.8 4-2 8.6.6 8.4 5.6C28 17 21.6 22 15.4 27.6']}
  />
);

export const InkStar: React.FC<InkProps> = (p) => (
  <Ink {...p} viewBox="0 0 24 24" paths={['M12 2.5c.7 5 2.5 8 8.2 9.6-5.7 1.5-7.5 4.6-8.2 9.6-.8-5-2.6-8.1-8.2-9.6C9.4 10.5 11.2 7.5 12 2.5z']} />
);

export const InkCamera: React.FC<InkProps> = (p) => (
  <Ink
    {...p}
    viewBox="0 0 44 38"
    paths={[
      'M7 13.5h7.5l2.8-4.6h9.6l2.8 4.6H37a3.2 3.2 0 0 1 3.2 3.2v14.2a3.2 3.2 0 0 1-3.2 3.2H7a3.2 3.2 0 0 1-3.2-3.2V16.7A3.2 3.2 0 0 1 7 13.5z',
      'M22 30.2a6.6 6.6 0 1 0 0-13.2 6.6 6.6 0 0 0 0 13.2z',
      'M33.5 18.4h2.2',
    ]}
  />
);

export const InkInfinity: React.FC<InkProps> = (p) => (
  <Ink
    {...p}
    viewBox="0 0 44 22"
    paths={['M12 17.5c-4.6 0-8-2.9-8-6.5s3.4-6.5 8-6.5c7 0 13 13 20 13 4.6 0 8-2.9 8-6.5s-3.4-6.5-8-6.5c-7 0-13 13-20 13z']}
  />
);

/** Calligraphic divider with a small diamond in the middle. */
export const Flourish: React.FC<InkProps> = (p) => (
  <Ink
    {...p}
    strokeWidth={p.strokeWidth ?? 1.2}
    viewBox="0 0 240 24"
    paths={[
      'M118 13C104 13 98 4 80 5 58 6 44 17 22 13 14 11.5 9 9 4 12',
      'M122 13C136 13 142 4 160 5c22 1 36 12 58 8 8-1.5 13-4 18-1',
      'M120 6.5l3.6 5.5-3.6 5.5-3.6-5.5z',
    ]}
  />
);

/**
 * Wax seal with an irregular, poured edge. `tone` picks crimson or gold.
 * Children are pressed into the centre.
 */
export const WaxSeal: React.FC<{ size?: number; tone?: 'crimson' | 'gold'; children?: React.ReactNode; className?: string }> = ({
  size = 64,
  tone = 'crimson',
  children,
  className = '',
}) => {
  const edge = useMemo(() => {
    const pts: string[] = [];
    const n = 28;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = 46 + (seeded(i * 3.1 + (tone === 'gold' ? 7 : 1)) - 0.5) * 6;
      pts.push(`${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`);
    }
    return `M${pts.join(' L')}Z`;
  }, [tone]);

  const id = `seal-${tone}`;
  const c =
    tone === 'gold'
      ? { a: '#f8e3a3', b: '#d4a64a', c: '#8a6420', ring: 'rgba(255,240,200,0.55)' }
      : { a: '#fb7185', b: '#e11d48', c: '#881337', ring: 'rgba(255,220,225,0.45)' };

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.3)]" aria-hidden="true">
        <defs>
          <radialGradient id={id} cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor={c.a} />
            <stop offset="55%" stopColor={c.b} />
            <stop offset="100%" stopColor={c.c} />
          </radialGradient>
        </defs>
        <path d={edge} fill={`url(#${id})`} />
        <circle cx="50" cy="50" r="33" fill="none" stroke={c.ring} strokeWidth="2.2" />
        <circle cx="50" cy="50" r="29" fill="none" stroke="rgba(0,0,0,0.15)" strokeWidth="1" />
      </svg>
      <div className="relative">{children}</div>
    </div>
  );
};
