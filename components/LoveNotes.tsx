import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useAnimationControls } from 'framer-motion';

type AnimationControls = ReturnType<typeof useAnimationControls>;
import { NOTES } from '../constants';
import { Note } from '../types';
import { ArrowRight } from 'lucide-react';
import { HeartGlyph, InkInfinity } from './Doodles';
import PromiseJar from './PromiseJar';
import { EASE_OUT, columnDelay, seeded, useScrollLock } from '../lib/motion';

interface LoveNotesProps {
  onFinish: () => void;
}

/* ------------------------------------------------------------------ */
/* Palette — each note's Tailwind colour name → envelope paper tones   */
/* ------------------------------------------------------------------ */

const TONES: Record<string, [string, string, string]> = {
  // [pocket paper, flap, inside shadow]
  rose: ['#fff1f2', '#fecdd3', '#fda4af'],
  blue: ['#eff6ff', '#bfdbfe', '#93c5fd'],
  yellow: ['#fefce8', '#fef08a', '#fde047'],
  purple: ['#faf5ff', '#e9d5ff', '#d8b4fe'],
  green: ['#f0fdf4', '#bbf7d0', '#86efac'],
  indigo: ['#eef2ff', '#c7d2fe', '#a5b4fc'],
  slate: ['#f8fafc', '#e2e8f0', '#cbd5e1'],
  orange: ['#fff7ed', '#fed7aa', '#fdba74'],
  teal: ['#f0fdfa', '#99f6e4', '#5eead4'],
  sky: ['#f0f9ff', '#bae6fd', '#7dd3fc'],
  red: ['#fef2f2', '#fecaca', '#fca5a5'],
  cyan: ['#ecfeff', '#a5f3fc', '#67e8f9'],
  lime: ['#f7fee7', '#d9f99d', '#bef264'],
  fuchsia: ['#fdf4ff', '#f5d0fe', '#f0abfc'],
  violet: ['#f5f3ff', '#ddd6fe', '#c4b5fd'],
  stone: ['#fafaf9', '#e7e5e4', '#d6d3d1'],
  amber: ['#fffbeb', '#fde68a', '#fcd34d'],
  emerald: ['#ecfdf5', '#a7f3d0', '#6ee7b7'],
};
const tonesFor = (note: Note) => TONES[note.color.replace('bg-', '').split('-')[0]] ?? TONES.rose;
const tiltFor = (note: Note) => (seeded(note.id * 2.3) - 0.5) * 4;

const POCKET_CLIP = 'polygon(0 0, 50% 56%, 100% 0, 100% 100%, 0 100%)';

/* ------------------------------------------------------------------ */
/* Envelope artwork (used in the grid and in the opening overlay)      */
/* ------------------------------------------------------------------ */

const Seal: React.FC<{ controls?: AnimationControls; className?: string }> = ({ controls, className = '' }) => (
  <motion.div
    animate={controls}
    className={`absolute left-1/2 top-full -translate-x-1/2 -translate-y-1/2 z-10 ${className}`}
  >
    <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center bg-[radial-gradient(circle_at_35%_30%,#fb7185,#e11d48_60%,#9f1239)] shadow-[0_3px_8px_rgba(159,18,57,0.45),inset_0_-2px_3px_rgba(0,0,0,0.25)] ring-2 ring-rose-400/40">
      <HeartGlyph className="w-4 h-4 sm:w-5 sm:h-5 text-rose-100/90" />
    </div>
  </motion.div>
);

interface EnvelopeArtProps {
  note: Note;
  /** overlay mode: animation controls for each moving part */
  env?: AnimationControls;
  flap?: AnimationControls;
  seal?: AnimationControls;
  flapBehind?: boolean;
  /** rendered between the envelope's inside and its front pocket */
  children?: React.ReactNode;
  showTitle?: boolean;
}

const EnvelopeArt: React.FC<EnvelopeArtProps> = ({ note, env, flap, seal, flapBehind, children, showTitle = true }) => {
  const [paper, flapTone, inside] = tonesFor(note);
  return (
    <>
      {/* inside of the envelope (seen through the V when open) */}
      <motion.div
        animate={env}
        className="absolute inset-0 rounded-md"
        style={{ background: `linear-gradient(180deg, ${inside}, ${flapTone})`, zIndex: 1 }}
      />

      {children}

      {/* front pocket */}
      <motion.div animate={env} className="absolute inset-0 rounded-md" style={{ zIndex: 20 }}>
        <div
          className="absolute inset-0 rounded-md shadow-[0_10px_24px_-10px_rgba(120,53,15,0.35)]"
          style={{ background: paper, clipPath: POCKET_CLIP }}
        />
        {/* fold lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 100 L50 58 L100 100" fill="none" stroke="rgba(120,53,15,0.12)" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
        </svg>
        {showTitle && (
          <div className="absolute inset-x-0 bottom-0 px-4 pb-3 sm:pb-4 text-center">
            <h3 className="font-handwriting text-xl sm:text-2xl text-slate-700 font-bold leading-tight">{note.title}</h3>
          </div>
        )}
        <span className="absolute left-3 bottom-2 font-handwriting text-xs text-slate-400/80">№ {String(note.id).padStart(2, '0')}</span>
      </motion.div>

      {/* flap (3D hinge along the top edge) */}
      <motion.div
        animate={env}
        className="absolute inset-x-0 top-0 h-[60%] [perspective:900px]"
        style={{ zIndex: flapBehind ? 5 : 30 }}
      >
        <motion.div
          animate={flap}
          className={`relative w-full h-full origin-top preserve-3d ${
            flap ? '' : 'transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:[transform:rotateX(22deg)]'
          }`}
        >
          {/* outside face */}
          <div className="absolute inset-0 backface-hidden drop-shadow-[0_3px_3px_rgba(120,53,15,0.18)]">
            <div className="absolute inset-0 rounded-t-md" style={{ background: flapTone, clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }} />
            <Seal controls={seal} className={seal ? '' : '[&>div]:transition-transform [&>div]:duration-500 group-hover:[&>div]:rotate-12 group-hover:[&>div]:scale-110'} />
          </div>
          {/* inside face */}
          <div
            className="absolute inset-0 backface-hidden"
            style={{ transform: 'rotateX(180deg)', background: paper, clipPath: 'polygon(0 100%, 100% 100%, 50% 0)' }}
          />
        </motion.div>
      </motion.div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* The letter (folded in thirds; unfolds panel by panel)               */
/* ------------------------------------------------------------------ */

const LetterContent: React.FC<{ note: Note; width: number; height: number }> = ({ note, width, height }) => (
  <div
    className="absolute inset-0 flex flex-col px-6 sm:px-8 py-7 text-center"
    style={{
      width,
      height,
      background:
        'repeating-linear-gradient(180deg, transparent 0 31px, rgba(244,63,94,0.08) 31px 32px), linear-gradient(180deg,#fffdf8,#fff9f0)',
    }}
  >
    <span className="text-rose-400 text-[10px] sm:text-xs tracking-[0.25em] uppercase font-sans">A note for you</span>
    <h3 className="font-handwriting text-[1.9rem] sm:text-4xl text-gray-800 mt-1 font-bold leading-tight">{note.title}</h3>
    <div className="w-14 h-0.5 bg-rose-200 mx-auto mt-3" />
    <div className="flex-1 flex items-center justify-center">
      <p className="font-handwriting text-[clamp(1.25rem,5.2vw,1.6rem)] text-gray-700 leading-[32px]">"{note.content}"</p>
    </div>
    <div className="flex flex-col items-center">
      <HeartGlyph className="w-4 h-4 text-rose-400 mb-1" />
      <p className="text-sm font-serif italic text-gray-400">Forever yours</p>
    </div>
  </div>
);

const PaperBack: React.FC<{ label?: string; flip: 'x' | 'y' }> = ({ label, flip }) => (
  <div
    className="absolute inset-0 backface-hidden flex items-center justify-center"
    style={{
      transform: flip === 'x' ? 'rotateX(180deg)' : 'rotateY(180deg)',
      background: 'linear-gradient(180deg,#fbf3e6,#f6ead8)',
      boxShadow: 'inset 0 0 0 1px rgba(120,53,15,0.06)',
    }}
  >
    {label && <span className="font-handwriting text-2xl text-rose-400">{label}</span>}
  </div>
);

/** One horizontal third of the letter. */
const Slice: React.FC<{
  idx: 0 | 1 | 2;
  note: Note;
  w: number;
  h: number;
  controls?: AnimationControls;
  backLabel?: string;
}> = ({ idx, note, w, h, controls, backLabel }) => {
  const sliceH = h / 3;
  return (
    <motion.div
      initial={idx === 0 ? { rotateX: 180 } : idx === 2 ? { rotateX: -180 } : undefined}
      animate={controls}
      className="absolute left-0 preserve-3d"
      style={{
        top: idx * sliceH,
        width: w,
        height: sliceH,
        transformOrigin: idx === 0 ? '50% 100%' : idx === 2 ? '50% 0%' : '50% 50%',
        zIndex: idx === 1 ? 1 : idx === 2 ? 2 : 3,
      }}
    >
      <div className="absolute inset-0 overflow-hidden backface-hidden">
        <div className="absolute left-0" style={{ top: -idx * sliceH, width: w, height: h }}>
          <LetterContent note={note} width={w} height={h} />
        </div>
        {/* soft crease shading */}
        {idx !== 1 && (
          <div
            className="absolute inset-x-0 h-3 pointer-events-none"
            style={{
              [idx === 0 ? 'bottom' : 'top']: 0,
              background: `linear-gradient(${idx === 0 ? '0deg' : '180deg'}, rgba(120,53,15,0.08), transparent)`,
            }}
          />
        )}
      </div>
      {idx !== 1 && <PaperBack flip="x" label={backLabel} />}
    </motion.div>
  );
};

/* ------------------------------------------------------------------ */
/* Opening overlay                                                     */
/* ------------------------------------------------------------------ */

type Dims = { W: number; E: number; L: number; H: number };

const computeDims = (): Dims => {
  const W = Math.round(Math.min(window.innerWidth * 0.86, 400));
  const E = Math.round(W * 0.625);
  const L = W - 28;
  const H = Math.round(Math.min(L * 1.42, window.innerHeight * 0.8));
  return { W, E, L, H };
};

const LetterOverlay: React.FC<{
  note: Note;
  getOrigin: () => DOMRect | null;
  onClosed: () => void;
}> = ({ note, getOrigin, onClosed }) => {
  const [dims] = useState(computeDims);
  const { W, E, L, H } = dims;
  const [flapBehind, setFlapBehind] = useState(false);
  const [letterFront, setLetterFront] = useState(false);
  const phase = useRef<'opening' | 'open' | 'closing'>('opening');
  // a tap outside during the opening is remembered and played once it finishes
  const pendingClose = useRef(false);
  const closeRef = useRef<() => void>(() => {});

  const backdrop = useAnimationControls();
  const stage = useAnimationControls();
  const jelly = useAnimationControls();
  const env = useAnimationControls();
  const flap = useAnimationControls();
  const seal = useAnimationControls();
  const letter = useAnimationControls();
  const top = useAnimationControls();
  const bottom = useAnimationControls();

  const tilt = tiltFor(note);
  const from = useCallback(() => {
    const r = getOrigin();
    if (!r) return { x: 0, y: window.innerHeight, scale: 0.5, rotate: tilt };
    return {
      x: r.left + r.width / 2 - window.innerWidth / 2,
      y: r.top + r.height / 2 - window.innerHeight / 2,
      scale: r.width / W,
      rotate: tilt,
    };
  }, [getOrigin, W, tilt]);

  const restY = E * 0.32; // where the envelope rests while the letter is read
  const outY = -(E / 2 + H / 6 + 14); // letter fully clear of the envelope

  // ---------- open ----------
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      stage.set(from());
      letter.set({ y: E * 0.06 });
      top.set({ rotateX: 180 });
      bottom.set({ rotateX: -180 });
      backdrop.start({ opacity: 1, transition: { duration: 0.5 } });

      await stage.start({ x: 0, y: restY, scale: 1, rotate: 0, transition: { type: 'spring', stiffness: 120, damping: 17, mass: 0.9 } });
      if (cancelled) return;
      jelly.start({ scaleX: [1, 1.05, 0.98, 1.01, 1], scaleY: [1, 0.94, 1.03, 0.99, 1], transition: { duration: 0.6, ease: 'easeOut' } });
      await seal.start({ scale: [1, 1.3, 0], rotate: [0, -15, 40], opacity: [1, 1, 0], transition: { duration: 0.4, ease: 'easeIn' } });
      if (cancelled) return;
      await flap.start({ rotateX: 180, transition: { duration: 0.6, ease: [0.65, 0, 0.35, 1] } });
      if (cancelled) return;
      setFlapBehind(true);
      await letter.start({ y: outY, transition: { duration: 0.7, ease: EASE_OUT } });
      if (cancelled) return;
      setLetterFront(true);
      env.start({ y: E * 0.9, opacity: 0, scale: 0.9, transition: { duration: 0.6, ease: [0.4, 0, 0.2, 1] } });
      await letter.start({ y: -restY, transition: { type: 'spring', stiffness: 110, damping: 17 } });
      if (cancelled) return;
      bottom.start({ rotateX: 0, transition: { type: 'spring', stiffness: 90, damping: 14 } });
      await new Promise((r) => setTimeout(r, 180));
      await top.start({ rotateX: 0, transition: { type: 'spring', stiffness: 90, damping: 14 } });
      if (cancelled) return;
      phase.current = 'open';
      if (pendingClose.current) closeRef.current();
    };
    run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- close ----------
  const close = useCallback(async () => {
    if (phase.current === 'opening') {
      pendingClose.current = true;
      return;
    }
    if (phase.current !== 'open') return;
    phase.current = 'closing';
    top.start({ rotateX: 180, transition: { duration: 0.5, ease: [0.65, 0, 0.35, 1] } });
    await new Promise((r) => setTimeout(r, 160));
    await bottom.start({ rotateX: -180, transition: { duration: 0.5, ease: [0.65, 0, 0.35, 1] } });
    env.start({ y: 0, opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 140, damping: 18 } });
    await letter.start({ y: outY, transition: { type: 'spring', stiffness: 130, damping: 18 } });
    setLetterFront(false);
    await letter.start({ y: E * 0.06, transition: { duration: 0.55, ease: [0.65, 0, 0.35, 1] } });
    setFlapBehind(false);
    await flap.start({ rotateX: 0, transition: { duration: 0.55, ease: [0.65, 0, 0.35, 1] } });
    seal.start({ scale: [0, 1.25, 1], rotate: [30, -8, 0], opacity: 1, transition: { duration: 0.45, ease: EASE_OUT } });
    jelly.start({ scaleX: [1, 0.97, 1.02, 1], scaleY: [1, 1.04, 0.98, 1], transition: { duration: 0.5 } });
    backdrop.start({ opacity: 0, transition: { duration: 0.7 } });
    await stage.start({ ...from(), transition: { type: 'spring', stiffness: 120, damping: 19, mass: 0.9 } });
    onClosed();
  }, [backdrop, bottom, env, flap, from, jelly, letter, onClosed, outY, E, seal, stage, top]);

  closeRef.current = close;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  return createPortal(
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={note.title}>
      <motion.div
        className="absolute inset-0 bg-rose-950/45 backdrop-blur-[3px]"
        initial={{ opacity: 0 }}
        animate={backdrop}
        onClick={close}
      />
      <motion.div
        className="absolute left-1/2 top-1/2"
        style={{ width: W, height: E, marginLeft: -W / 2, marginTop: -E / 2 }}
        animate={stage}
        initial={from()}
      >
        <motion.div className="relative w-full h-full" animate={jelly}>
          <EnvelopeArt note={note} env={env} flap={flap} seal={seal} flapBehind={flapBehind} showTitle>
            {/* the letter */}
            <motion.div
              className="absolute left-1/2 top-1/2 cursor-default"
              style={{ width: L, height: H, marginLeft: -L / 2, marginTop: -H / 2, zIndex: letterFront ? 40 : 10 }}
              animate={letter}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative w-full h-full [perspective:1200px] drop-shadow-[0_18px_30px_rgba(120,53,15,0.28)]">
                <Slice idx={1} note={note} w={L} h={H} />
                <Slice idx={2} note={note} w={L} h={H} controls={bottom} />
                <Slice idx={0} note={note} w={L} h={H} controls={top} backLabel="for you ♡" />
              </div>
            </motion.div>
          </EnvelopeArt>
        </motion.div>
      </motion.div>
      <motion.p
        className="absolute inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-white/80 text-xs font-sans tracking-wide pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { delay: 3 } }}
      >
        tap outside to fold it back
      </motion.p>
    </div>,
    document.body
  );
};

/* ------------------------------------------------------------------ */
/* Grid card                                                           */
/* ------------------------------------------------------------------ */

const EnvelopeCard: React.FC<{
  note: Note;
  index: number;
  hidden: boolean;
  onOpen: (el: HTMLDivElement) => void;
  registerRef: (id: number, el: HTMLDivElement | null) => void;
}> = ({ note, index, hidden, onOpen, registerRef }) => {
  const ref = useRef<HTMLDivElement>(null);
  const tilt = tiltFor(note);
  const [paper] = tonesFor(note);

  return (
    <motion.div
      className="w-full max-w-sm mx-auto sm:max-w-none"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -40px 0px' }}
      transition={{ type: 'spring', stiffness: 200, damping: 24, delay: columnDelay(index, 3, 0.07) }}
    >
      <motion.div
        ref={(el) => {
          (ref as React.MutableRefObject<HTMLDivElement | null>).current = el;
          registerRef(note.id, el);
        }}
        role="button"
        tabIndex={0}
        aria-label={`Open letter: ${note.title}`}
        className="group relative w-full aspect-[16/10] cursor-pointer outline-none"
        style={{ rotate: tilt, visibility: hidden ? 'hidden' : 'visible' }}
        whileHover={{ rotate: 0, y: -6, scale: 1.03, transition: { type: 'spring', stiffness: 300, damping: 20 } }}
        whileTap={{ scale: 0.97, transition: { type: 'spring', stiffness: 400, damping: 20 } }}
        onClick={() => ref.current && onOpen(ref.current)}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && ref.current) {
            e.preventDefault();
            onOpen(ref.current);
          }
        }}
      >
        <EnvelopeArt note={note}>
          {/* letter peeking out on hover */}
          <div
            className="absolute left-[8%] right-[8%] top-[12%] h-[60%] rounded-sm transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-y-[22%]"
            style={{
              zIndex: 10,
              background: 'repeating-linear-gradient(180deg, transparent 0 9px, rgba(244,63,94,0.08) 9px 10px), #fffdf8',
              boxShadow: `0 -1px 0 ${paper}`,
            }}
          />
        </EnvelopeArt>
        <span className="absolute -bottom-6 inset-x-0 text-center text-[11px] text-rose-400 uppercase tracking-wider font-sans opacity-60 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
          Tap to open
        </span>
      </motion.div>
    </motion.div>
  );
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const LoveNotes: React.FC<LoveNotesProps> = ({ onFinish }) => {
  const [openId, setOpenId] = useState<number | null>(null);
  const cardRefs = useRef(new Map<number, HTMLDivElement>());
  const openNote = openId !== null ? NOTES.find((n) => n.id === openId) : undefined;

  useScrollLock(openId !== null);

  const registerRef = useCallback((id: number, el: HTMLDivElement | null) => {
    if (el) cardRefs.current.set(id, el);
    else cardRefs.current.delete(id);
  }, []);

  const getOrigin = useCallback(() => {
    if (openId === null) return null;
    const el = cardRefs.current.get(openId);
    if (!el) return null;
    // centre from the live rect, size from the untransformed width
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    return new DOMRect(cx - el.offsetWidth / 2, cy - el.offsetHeight / 2, el.offsetWidth, el.offsetHeight);
  }, [openId]);

  const handleClosed = useCallback(() => setOpenId(null), []);

  return (
    <div className="min-h-screen flex flex-col items-center pt-16 md:pt-24 pb-20 px-4 bg-rose-50/50 overflow-x-hidden">
      {/* SECTION 1: ENVELOPES */}
      <motion.div
        className="text-center mb-12 md:mb-16"
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: EASE_OUT }}
      >
        <h2 className="text-5xl md:text-6xl font-script text-rose-800 mb-3">Letters of Love</h2>
        <p className="font-handwriting text-xl sm:text-2xl text-rose-500 px-2">pick an envelope · break the seal · read it slowly</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14 md:gap-x-10 md:gap-y-16 max-w-5xl w-full sm:px-4 mb-24 md:mb-32">
        {NOTES.map((note, index) => (
          <EnvelopeCard
            key={note.id}
            note={note}
            index={index}
            hidden={openId === note.id}
            registerRef={registerRef}
            onOpen={() => openId === null && setOpenId(note.id)}
          />
        ))}
      </div>

      {/* SECTION 2: PROMISE JAR */}
      <motion.div
        className="w-full max-w-4xl border-t border-rose-200 pt-16 md:pt-20 mb-16 md:mb-20"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: EASE_OUT }}
      >
        <div className="text-center mb-10 md:mb-12 px-2">
          <div className="inline-block text-teal-600 mb-2">
            <InkInfinity className="w-16 h-8" strokeWidth={1.8} />
          </div>
          <h3 className="font-script text-5xl text-teal-900">For Our Future</h3>
          <p className="font-handwriting text-xl sm:text-2xl text-teal-700/70 mt-2">shake the jar · pull a promise</p>
        </div>
        <PromiseJar />
      </motion.div>

      {/* ENDING BUTTON */}
      <motion.div
        className="mt-10"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: EASE_OUT }}
      >
        <button
          onClick={onFinish}
          className="group flex items-center gap-3 px-8 py-3 bg-white border border-rose-200 text-rose-600 rounded-full shadow-sm hover:shadow-md hover:bg-rose-50 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-300"
        >
          <span className="font-sans uppercase tracking-widest text-xs font-bold">One Last Surprise</span>
          <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </motion.div>

      {openNote && <LetterOverlay key={openNote.id} note={openNote} getOrigin={getOrigin} onClosed={handleClosed} />}
    </div>
  );
};

export default LoveNotes;
