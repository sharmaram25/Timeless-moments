import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useAnimationControls } from 'framer-motion';
import { FUTURE_PROMISES } from '../constants';
import { FuturePromise } from '../types';
import { HeartGlyph, InkStar } from './Doodles';
import { EASE_OUT, seeded, useScrollLock } from '../lib/motion';
import { sparkleBurst } from '../lib/celebrate';

type Controls = ReturnType<typeof useAnimationControls>;

/* ------------------------------------------------------------------ */
/* Paper tones                                                         */
/* ------------------------------------------------------------------ */

const PAPER: Record<string, string> = {
  pink: '#fdf2f8',
  amber: '#fffbeb',
  blue: '#eff6ff',
  rose: '#fff1f2',
  green: '#f0fdf4',
  purple: '#faf5ff',
  emerald: '#ecfdf5',
  teal: '#f0fdfa',
};
const paperFor = (p: FuturePromise) => PAPER[p.color.replace('bg-', '').split('-')[0]] ?? '#fffdf8';

const CHIT_COLORS = ['#fde2e4', '#fff1c1', '#dbeafe', '#ede9fe', '#d1fae5', '#ffedd5', '#fce7f3', '#e0f2fe'];
const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * (1 - amt))));
  return `rgb(${c(n >> 16)}, ${c((n >> 8) & 255)}, ${c(n & 255)})`;
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------------------------------------------ */
/* The paper chit: flies out, unfolds in two folds, crumples back       */
/* ------------------------------------------------------------------ */

const ChitContent: React.FC<{ promise: FuturePromise; w: number; h: number }> = ({ promise, w, h }) => (
  <div
    className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
    style={{
      width: w,
      height: h,
      background: `repeating-linear-gradient(180deg, transparent 0 27px, rgba(15,118,110,0.07) 27px 28px), ${paperFor(promise)}`,
    }}
  >
    <InkStar className="w-6 h-6 text-rose-400 mb-3" draw={false} />
    <p className="font-handwriting text-[clamp(1.45rem,6vw,1.9rem)] leading-snug text-slate-800">{promise.text}</p>
    <HeartGlyph className="mt-4 w-4 h-4 text-rose-400" />
  </div>
);

/** One quarter of the paper, with a blank back face. */
const Quad: React.FC<{
  pos: 'tl' | 'tr' | 'bl' | 'br';
  promise: FuturePromise;
  w: number;
  h: number;
  controls?: Controls;
  z: number;
}> = ({ pos, promise, w, h, controls, z }) => {
  const left = pos === 'tr' || pos === 'br' ? w / 2 : 0;
  const top = pos === 'bl' || pos === 'br' ? h / 2 : 0;
  const origin = pos === 'tl' ? '100% 100%' : pos === 'tr' ? '50% 100%' : pos === 'bl' ? '100% 50%' : '50% 50%';
  const backFlip = pos === 'tr' ? 'rotateX(180deg)' : 'rotateY(180deg)';
  // starts folded: top onto bottom, then left onto right
  const folded = pos === 'tl' ? { rotateX: 180, rotateY: -180 } : pos === 'tr' ? { rotateX: 180 } : pos === 'bl' ? { rotateY: -180 } : {};
  return (
    <motion.div
      initial={folded}
      animate={controls}
      className="absolute preserve-3d"
      style={{ left, top, width: w / 2, height: h / 2, transformOrigin: origin, zIndex: z }}
    >
      <div className="absolute inset-0 overflow-hidden backface-hidden">
        <div className="absolute" style={{ left: -left, top: -top, width: w, height: h }}>
          <ChitContent promise={promise} w={w} h={h} />
        </div>
      </div>
      {pos !== 'br' && (
        <div
          className="absolute inset-0 backface-hidden"
          style={{ transform: backFlip, background: `linear-gradient(135deg, ${shade(paperFor(promise), 0.03)}, #efe6d6)` }}
        />
      )}
    </motion.div>
  );
};

const ChitOverlay: React.FC<{
  promise: FuturePromise;
  getMouth: () => { x: number; y: number };
  onLid: (open: boolean) => void;
  onClosed: () => void;
}> = ({ promise, getMouth, onLid, onClosed }) => {
  const [dims] = useState(() => {
    const w = Math.round(Math.min(window.innerWidth * 0.84, 340));
    return { w, h: Math.round(w * 0.82) };
  });
  const { w, h } = dims;
  const [tlOnTop, setTlOnTop] = useState(false);
  const phase = useRef<'opening' | 'open' | 'closing'>('opening');
  // a tap outside during the opening is remembered and played once it finishes
  const pendingClose = useRef(false);
  const closeRef = useRef<() => void>(() => {});

  const backdrop = useAnimationControls();
  const paper = useAnimationControls();
  const crease = useAnimationControls();
  const tl = useAnimationControls();
  const tr = useAnimationControls();
  const bl = useAnimationControls();
  const hint = useAnimationControls();

  const mouth = useCallback(() => {
    const m = getMouth();
    return { x: m.x - window.innerWidth / 2, y: m.y - window.innerHeight / 2 };
  }, [getMouth]);

  // ---------- fly out & unfold ----------
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const s = mouth();
      paper.set({ x: s.x, y: s.y, scale: 0.22, rotate: -25, opacity: 1, borderRadius: '3px', skewX: 0 });
      tl.set({ rotateX: 180, rotateY: -180 });
      tr.set({ rotateX: 180 });
      bl.set({ rotateY: -180 });
      crease.set({ opacity: 0 });
      backdrop.start({ opacity: 1, transition: { duration: 0.5 } });

      await paper.start({
        x: [s.x, s.x + 30, 0],
        y: [s.y, s.y - 190, 0],
        rotate: [-25, 160, 360],
        scale: [0.22, 0.32, 1],
        transition: { duration: 1.15, times: [0, 0.42, 1], ease: [0.33, 0, 0.2, 1] },
      });
      if (cancelled) return;
      onLid(false);
      paper.set({ rotate: 0 });

      // unfold: the left half swings open…
      setTimeout(() => !cancelled && setTlOnTop(true), 240);
      bl.start({ rotateY: 0, transition: { type: 'spring', stiffness: 85, damping: 13 } });
      await tl.start({ rotateY: 0, transition: { type: 'spring', stiffness: 85, damping: 13 } });
      if (cancelled) return;
      // …then the top half
      tr.start({ rotateX: 0, transition: { type: 'spring', stiffness: 85, damping: 13 } });
      await tl.start({ rotateX: 0, transition: { type: 'spring', stiffness: 85, damping: 13 } });
      if (cancelled) return;
      sparkleBurst({ x: 0.5, y: 0.45 });
      hint.start({ opacity: 1, transition: { delay: 0.8 } });
      phase.current = 'open';
      if (pendingClose.current) closeRef.current();
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- crumple & toss back into the jar ----------
  const close = useCallback(async () => {
    if (phase.current === 'opening') {
      pendingClose.current = true;
      return;
    }
    if (phase.current !== 'open') return;
    phase.current = 'closing';
    hint.start({ opacity: 0, transition: { duration: 0.15 } });
    crease.start({ opacity: [0, 0.6, 0.9], transition: { duration: 0.7 } });
    await paper.start({
      scale: [1, 0.86, 0.62, 0.42, 0.26],
      rotate: [0, -9, 14, -22, 28],
      skewX: [0, 7, -9, 6, 0],
      borderRadius: ['3px', '14%', '32%', '46%', '50%'],
      transition: { duration: 0.75, ease: 'easeInOut' },
    });
    onLid(true);
    backdrop.start({ opacity: 0, transition: { duration: 0.8 } });
    const s = mouth();
    await paper.start({
      x: [0, s.x * 0.45, s.x],
      y: [0, Math.min(-120, s.y - 170), s.y - 6],
      rotate: [28, 220, 420],
      scale: [0.26, 0.22, 0.13],
      transition: { duration: 0.85, times: [0, 0.5, 1], ease: [0.45, 0, 0.55, 1] },
    });
    await paper.start({ y: s.y + 46, scale: 0.1, opacity: 0, transition: { duration: 0.3, ease: 'easeIn' } });
    onClosed();
  }, [backdrop, crease, hint, onClosed, onLid, paper, mouth]);

  closeRef.current = close;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  return createPortal(
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="A promise">
      <motion.div className="absolute inset-0 bg-teal-950/35 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={backdrop} onClick={close} />
      <motion.div
        className="absolute left-1/2 top-1/2 overflow-hidden"
        style={{ width: w, height: h, marginLeft: -w / 2, marginTop: -h / 2 }}
        animate={paper}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative w-full h-full [perspective:1100px]">
          <Quad pos="br" promise={promise} w={w} h={h} z={1} />
          <Quad pos="tr" promise={promise} w={w} h={h} controls={tr} z={2} />
          <Quad pos="tl" promise={promise} w={w} h={h} controls={tl} z={tlOnTop ? 4 : 3} />
          <Quad pos="bl" promise={promise} w={w} h={h} controls={bl} z={tlOnTop ? 3 : 4} />
          {/* crumple shading */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={crease}
            initial={{ opacity: 0 }}
            style={{
              zIndex: 10,
              background:
                'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.5), transparent 35%), radial-gradient(circle at 70% 65%, rgba(120,53,15,0.28), transparent 40%), repeating-linear-gradient(35deg, rgba(120,53,15,0.12) 0 2px, transparent 2px 14px), repeating-linear-gradient(-50deg, rgba(120,53,15,0.1) 0 2px, transparent 2px 18px)',
            }}
          />
        </div>
      </motion.div>
      <motion.p
        className="absolute inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-white/85 text-xs font-sans tracking-wide pointer-events-none"
        initial={{ opacity: 0 }}
        animate={hint}
      >
        tap outside to crumple it back into the jar
      </motion.p>
    </div>,
    document.body
  );
};

/* ------------------------------------------------------------------ */
/* The jar                                                             */
/* ------------------------------------------------------------------ */

const CHIT_COUNT = 30;

const PromiseJar: React.FC = () => {
  const [current, setCurrent] = useState<FuturePromise | null>(null);
  const [busy, setBusy] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const lastIndex = useRef<number | null>(null);
  const jar = useAnimationControls();
  const lid = useAnimationControls();
  const mouthRef = useRef<HTMLDivElement>(null);

  useScrollLock(current !== null);

  const chits = useMemo(
    () =>
      Array.from({ length: CHIT_COUNT }, (_, i) => {
        const r = (k: number) => seeded(i * 11 + k);
        const row = Math.floor(i / 6);
        const color = CHIT_COLORS[i % CHIT_COLORS.length];
        return {
          left: 6 + r(1) * 72, // %
          bottom: 3 + row * 11 + r(2) * 7, // %
          rotate: (r(4) - 0.5) * 80,
          w: 26 + r(5) * 10,
          color,
          crease: shade(color, 0.12),
          jx: (r(6) - 0.5) * 10,
          jy: -6 - r(7) * 12,
          jr: (r(8) - 0.5) * 50,
        };
      }),
    []
  );

  const getMouth = useCallback(() => {
    const r = mouthRef.current?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  }, []);

  const LID_OPEN = { y: -34, x: 18, rotate: 24, transition: { type: 'spring' as const, stiffness: 260, damping: 14 } };
  const LID_SHUT = { y: 0, x: 0, rotate: 0, transition: { type: 'spring' as const, stiffness: 320, damping: 15 } };

  const pull = async () => {
    if (busy || current) return;
    setBusy(true);
    setShakeKey((k) => k + 1);
    lid.start({ y: [0, -4, 0, -4, 0], rotate: [0, -4, 4, -3, 0], transition: { duration: 0.7 } });
    await jar.start({
      rotate: [0, -7, 7, -6, 6, -3, 3, 0],
      x: [0, -6, 6, -5, 5, -2, 2, 0],
      transition: { duration: 0.8, ease: 'easeInOut' },
    });
    lid.start(LID_OPEN);
    await sleep(160);
    let i = Math.floor(Math.random() * FUTURE_PROMISES.length);
    if (FUTURE_PROMISES.length > 1 && i === lastIndex.current) i = (i + 1) % FUTURE_PROMISES.length;
    lastIndex.current = i;
    setCurrent(FUTURE_PROMISES[i]);
  };

  const onLid = useCallback(
    (open: boolean) => {
      lid.start(open ? LID_OPEN : LID_SHUT);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lid]
  );

  const handleClosed = useCallback(() => {
    setCurrent(null);
    setBusy(false);
    lid.start(LID_SHUT);
    jar.start({ scaleY: [1, 0.95, 1.02, 1], scaleX: [1, 1.03, 0.99, 1], transition: { duration: 0.5 } });
    setShakeKey((k) => k + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jar, lid]);

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center">
      <motion.div
        className="relative w-48 sm:w-56 cursor-pointer outline-none select-none"
        onClick={pull}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            pull();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Shake the jar and pull a promise"
        whileHover={busy ? undefined : { y: -4, rotate: -1.5 }}
        whileTap={busy ? undefined : { scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        {/* "Tap me" bubble */}
        <motion.div
          className="absolute -top-14 left-1/2 -translate-x-1/2 bg-white px-4 py-1 rounded-full shadow-sm whitespace-nowrap z-40"
          animate={{ y: [0, -5, 0], opacity: busy ? 0 : 1 }}
          transition={{ y: { duration: 2, repeat: Infinity, ease: 'easeInOut' }, opacity: { duration: 0.3 } }}
        >
          <span className="text-xs font-bold text-rose-400">Tap me!</span>
        </motion.div>

        <motion.div animate={jar} className="relative origin-bottom" style={{ height: 'clamp(15rem, 62vw, 18rem)' }}>
          {/* lid */}
          <motion.div ref={mouthRef} animate={lid} className="absolute left-[18%] right-[18%] top-0 h-9 z-30 origin-bottom-left">
            <div
              className="w-full h-full rounded-md"
              style={{
                background:
                  'repeating-linear-gradient(90deg, rgba(255,255,255,0.2) 0 3px, transparent 3px 7px), linear-gradient(180deg, #fda4af, #f43f5e)',
                boxShadow: 'inset 0 -3px 0 rgba(0,0,0,0.12), 0 4px 8px rgba(244,63,94,0.25)',
              }}
            />
            {/* gingham cloth edge */}
            <div className="absolute -bottom-1 left-1 right-1 h-2 rounded-b-md bg-[repeating-linear-gradient(90deg,#fff_0_4px,#fecdd3_4px_8px)] opacity-90" />
          </motion.div>

          {/* neck */}
          <div className="absolute left-[20%] right-[20%] top-8 h-5 z-10 border-x-[3px] border-white/70 bg-white/20" />

          {/* glass body */}
          <div className="absolute inset-x-0 top-12 bottom-0 z-10 rounded-[30%_30%_20%_20%/14%_14%_10%_10%] border-[3px] border-white/80 bg-white/25 backdrop-blur-[2px] shadow-[inset_0_0_24px_rgba(255,255,255,0.6),0_18px_30px_-14px_rgba(15,118,110,0.35)] overflow-hidden">
            {/* folded paper chits */}
            {chits.map((c, i) => (
              <motion.div
                key={`${i}-${shakeKey}`}
                className="absolute rounded-[2px]"
                style={{
                  left: `${c.left}%`,
                  bottom: `${c.bottom}%`,
                  width: c.w,
                  height: c.w * 0.55,
                  background: `linear-gradient(100deg, ${c.color} 0 46%, ${c.crease} 49%, ${c.color} 53%)`,
                  boxShadow: '0 1px 2px rgba(0,0,0,0.12)',
                }}
                initial={{ rotate: c.rotate, x: 0, y: 0 }}
                animate={
                  shakeKey > 0 ? { x: [0, c.jx, -c.jx, 0], y: [0, c.jy, 0], rotate: [c.rotate, c.rotate + c.jr, c.rotate] } : undefined
                }
                transition={{ duration: 0.8, ease: 'easeInOut' }}
              />
            ))}
            {/* glass shine */}
            <div className="absolute top-[10%] left-[9%] w-3 h-[70%] rounded-full bg-white/55 blur-[1px]" />
            <div className="absolute top-[14%] right-[11%] w-1.5 h-[40%] rounded-full bg-white/40" />
          </div>

          {/* kraft label */}
          <div className="absolute left-1/2 top-[40%] -translate-x-1/2 z-20 -rotate-3">
            <div className="relative bg-[#f6e7cf] px-4 py-2 rounded-[3px] shadow-sm border border-[#e9d3b0] text-center">
              <span className="block font-handwriting text-2xl font-bold text-rose-500 leading-none">our</span>
              <span className="block font-serif text-[11px] uppercase tracking-[0.25em] text-slate-500 mt-0.5">promises</span>
              <HeartGlyph className="absolute -top-1.5 -right-1.5 w-2.5 h-2.5 text-rose-400" />
            </div>
          </div>
        </motion.div>
      </motion.div>

      <motion.p
        className="mt-6 font-handwriting text-lg text-slate-400"
        animate={{ opacity: busy ? 0.4 : 1 }}
        transition={{ duration: 0.3, ease: EASE_OUT }}
      >
        so many promises inside, and counting
      </motion.p>

      {current && <ChitOverlay key={current.id} promise={current} getMouth={getMouth} onLid={onLid} onClosed={handleClosed} />}
    </div>
  );
};

export default PromiseJar;
