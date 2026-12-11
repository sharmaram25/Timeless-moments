import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, useAnimationControls } from 'framer-motion';
import { APP_CONFIG, DATE_IDEAS, LOVE_METER_LEVELS } from '../constants';
import { ArrowRight, Printer } from 'lucide-react';
import { HeartGlyph, InkHeart, InkStar } from './Doodles';
import { EASE_OUT } from '../lib/motion';
import { heartBurst, originOf, sparkleBurst } from '../lib/celebrate';

interface FunSectionProps {
  onFinish: () => void;
}

const START = new Date(APP_CONFIG.startDate).getTime();
const fmt = (n: number) => Math.floor(n).toLocaleString('en-IN');

const getElapsed = () => {
  const ms = Math.max(0, Date.now() - START);
  return {
    ms,
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor((ms % 86_400_000) / 3_600_000),
    minutes: Math.floor((ms % 3_600_000) / 60_000),
    seconds: Math.floor((ms % 60_000) / 1000),
  };
};

/* ================================================================== */
/* 1 · Flip-clock love counter                                         */
/* ================================================================== */

const FlipDigit: React.FC<{ d: string }> = ({ d }) => (
  <span className="relative inline-block w-[0.72em] h-[1.3em] [perspective:400px]">
    <AnimatePresence initial={false}>
      <motion.span
        key={d}
        className="absolute inset-0 flex items-center justify-center rounded-[0.14em] bg-[#3b2a2f] text-[#fdf3e7] shadow-[inset_0_-0.08em_0_rgba(0,0,0,0.35),0_0.06em_0.12em_rgba(59,42,47,0.35)] tabular-nums"
        initial={{ rotateX: -90, opacity: 0.4 }}
        animate={{ rotateX: 0, opacity: 1 }}
        exit={{ rotateX: 90, opacity: 0 }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        style={{ backfaceVisibility: 'hidden' }}
      >
        {d}
      </motion.span>
    </AnimatePresence>
    {/* the split line of a flip clock */}
    <span className="absolute left-0 right-0 top-1/2 h-[0.04em] bg-black/40 z-10 pointer-events-none" />
  </span>
);

const FlipUnit: React.FC<{ value: number; pad?: number; label: string }> = ({ value, pad = 2, label }) => (
  <div className="flex flex-col items-center">
    <div className="flex gap-[0.08em]">
      {String(value)
        .padStart(pad, '0')
        .split('')
        .map((d, i) => (
          <FlipDigit key={i} d={d} />
        ))}
    </div>
    <span className="mt-2 font-handwriting text-base sm:text-xl text-rose-500/90">{label}</span>
  </div>
);

const facts = (e: ReturnType<typeof getElapsed>) => [
  `${fmt((e.ms / 60_000) * 72)} heartbeats, side by side`,
  `${fmt(e.days)} sunsets I got to share with you`,
  `${fmt(e.ms / 1000 / 4)} blinks I spent looking at you`,
  `${fmt(e.days / 7)} weekends I wanted to be yours`,
  `${fmt(e.days * 3)} "did you eat?" texts (roughly)`,
  `∞ times you made me smile without trying`,
];

const LoveClock: React.FC = () => {
  const [elapsed, setElapsed] = useState(getElapsed);
  const [factIdx, setFactIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let interval: number | undefined;
    const align = window.setTimeout(() => {
      setElapsed(getElapsed());
      interval = window.setInterval(() => setElapsed(getElapsed()), 1000);
    }, 1000 - (Date.now() % 1000));
    return () => {
      window.clearTimeout(align);
      window.clearInterval(interval);
    };
  }, []);

  // Fun facts rotate on their own (pause for a moment after a tap)
  useEffect(() => {
    if (paused) {
      const t = window.setTimeout(() => setPaused(false), 6000);
      return () => window.clearTimeout(t);
    }
    const t = window.setInterval(() => setFactIdx((i) => i + 1), 4200);
    return () => window.clearInterval(t);
  }, [paused]);

  const list = facts(elapsed);
  const since = new Date(START).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <motion.section
      className="relative mx-auto max-w-3xl"
      initial={{ opacity: 0, y: 40, rotate: -2 }}
      whileInView={{ opacity: 1, y: 0, rotate: -0.6 }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 70, damping: 15 }}
    >
      <div className="absolute -top-3 left-10 w-20 h-6 bg-rose-200/70 -rotate-6 shadow-sm z-10" />
      <div className="absolute -top-3 right-12 w-16 h-6 bg-amber-100/90 rotate-3 shadow-sm z-10" />

      <div className="bg-[#fffdf8] rounded-[3px] shadow-[0_14px_40px_-16px_rgba(120,53,15,0.35)] px-4 py-8 sm:px-10 sm:py-10 text-center">
        <p className="font-handwriting text-2xl sm:text-3xl text-slate-700">We've been "us" for</p>

        <div className="mt-5 flex flex-wrap justify-center items-start gap-x-3 sm:gap-x-6 gap-y-4 font-serif font-semibold text-[clamp(1.9rem,8vw,3.75rem)] leading-none">
          <FlipUnit value={elapsed.days} pad={1} label="days" />
          <span className="text-[#3b2a2f]/30 mt-[0.15em] hidden min-[420px]:inline">:</span>
          <FlipUnit value={elapsed.hours} label="hours" />
          <span className="text-[#3b2a2f]/30 mt-[0.15em] hidden min-[420px]:inline">:</span>
          <FlipUnit value={elapsed.minutes} label="mins" />
          <span className="text-[#3b2a2f]/30 mt-[0.15em] hidden min-[420px]:inline">:</span>
          <FlipUnit value={elapsed.seconds} label="secs" />
        </div>

        <p className="mt-4 text-xs font-sans uppercase tracking-[0.25em] text-slate-400">since {since} · and counting</p>

        {/* Tap-through fun facts */}
        <button
          type="button"
          onClick={() => {
            setFactIdx((i) => i + 1);
            setPaused(true);
          }}
          className="group mt-7 mx-auto flex items-center gap-2 w-full sm:w-auto max-w-full rounded-2xl sm:rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-100 px-4 sm:px-5 py-2.5 transition-colors"
          aria-label="Next fun fact"
        >
          <motion.span
            className="shrink-0"
            animate={{ scale: [1, 1.25, 1] }}
            transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 0.4 }}
          >
            <HeartGlyph className="w-4 h-4 text-rose-500" />
          </motion.span>
          {/* two centred lines on phones, one line from sm up — never cut off */}
          <span className="relative flex-1 sm:flex-none h-[3.4rem] sm:h-7 overflow-hidden min-w-0">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={factIdx % list.length}
                className="flex items-center justify-center sm:justify-start h-full font-handwriting text-lg sm:text-xl text-rose-700 leading-tight text-center sm:text-left whitespace-normal sm:whitespace-nowrap"
                initial={{ y: 26, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -26, opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT }}
              >
                ≈ {list[factIdx % list.length]}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="shrink-0 text-rose-300 text-xs font-sans group-hover:translate-x-0.5 transition-transform">tap</span>
        </button>
      </div>
    </motion.section>
  );
};

/* ================================================================== */
/* 2 · Scratch-off date ticket                                         */
/* ================================================================== */

const ScratchTicket: React.FC = () => {
  const [ticketNo, setTicketNo] = useState(1);
  const [idea, setIdea] = useState(() => DATE_IDEAS[Math.floor(Math.random() * DATE_IDEAS.length)]);
  const [revealed, setRevealed] = useState(false);
  const scratching = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const moves = useRef(0);

  const paint = useCallback(async () => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const { width, height } = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    // Rose-gold foil
    const g = ctx.createLinearGradient(0, 0, width, height);
    g.addColorStop(0, '#e9c9c3');
    g.addColorStop(0.35, '#d4a59d');
    g.addColorStop(0.55, '#f3dcd6');
    g.addColorStop(0.8, '#c99189');
    g.addColorStop(1, '#e6bdb5');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);

    // Glitter
    for (let i = 0; i < width * height * 0.004; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.6})`;
      ctx.fillRect(Math.random() * width, Math.random() * height, 1.4, 1.4);
    }

    try {
      await document.fonts?.ready;
    } catch {
      /* fonts not critical */
    }
    ctx.fillStyle = 'rgba(122, 52, 58, 0.55)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.max(22, Math.min(34, width / 11))}px Caveat, cursive`;
    ctx.fillText('scratch me ♡', width / 2, height / 2 - 6);
    ctx.font = '500 13px Inter, sans-serif';
    ctx.fillStyle = 'rgba(122, 52, 58, 0.45)';
    ctx.fillText('our next date is hiding here', width / 2, height / 2 + 22);
  }, []);

  useLayoutEffect(() => {
    if (revealed) return;
    paint();
    const wrap = wrapRef.current;
    if (!wrap || typeof ResizeObserver === 'undefined') return;
    let w = wrap.clientWidth;
    const ro = new ResizeObserver(() => {
      if (Math.abs(wrap.clientWidth - w) > 4) {
        w = wrap.clientWidth;
        paint();
      }
    });
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [paint, revealed, ticketNo]);

  const reveal = useCallback(() => {
    setRevealed((was) => {
      if (!was) sparkleBurst(originOf(wrapRef.current));
      return true;
    });
  }, []);

  const progress = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx || !canvas.width) return 0;
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let clear = 0;
    let total = 0;
    for (let i = 3; i < data.length; i += 4 * 24) {
      total++;
      if (data[i] < 40) clear++;
    }
    return total ? clear / total : 0;
  };

  const scratchTo = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx) return;
    const r = canvas.getBoundingClientRect();
    const x = clientX - r.left;
    const y = clientY - r.top;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(36, r.width / 8);
    ctx.beginPath();
    const from = last.current ?? { x: x - 0.1, y };
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    last.current = { x, y };
    if (++moves.current % 6 === 0 && progress() > 0.42) reveal();
  };

  const nextTicket = () => {
    setRevealed(false);
    setTicketNo((n) => n + 1);
    setIdea((prev) => {
      let next = DATE_IDEAS[Math.floor(Math.random() * DATE_IDEAS.length)];
      if (DATE_IDEAS.length > 1 && next === prev) next = DATE_IDEAS[(DATE_IDEAS.indexOf(next) + 1) % DATE_IDEAS.length];
      return next;
    });
  };

  return (
    <div className="flex flex-col items-center w-full">
      <div className="relative w-full max-w-[26rem]">
        {/* the "printer slot" the tickets come out of */}
        <div className="absolute -top-2 left-6 right-6 h-3 rounded-full bg-[#3b2a2f]/80 shadow-inner z-20" aria-hidden="true" />

        <div className="relative overflow-hidden pt-2 pb-10 -mb-10 px-4 -mx-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={ticketNo}
              className="relative"
              initial={{ y: -160, opacity: 1, rotate: 0 }}
              animate={{ y: 0, opacity: 1, rotate: -1.2 }}
              exit={{ x: 280, y: 30, rotate: 14, opacity: 0, transition: { duration: 0.45, ease: [0.4, 0, 1, 1] } }}
              transition={{ type: 'spring', stiffness: 80, damping: 14 }}
            >
              <div className="relative flex bg-[#fffaf2] rounded-xl shadow-[0_14px_30px_-14px_rgba(120,53,15,0.45)] border border-[#f1e2cf]">
                {/* stub */}
                <div className="relative w-12 sm:w-16 shrink-0 border-r-2 border-dashed border-[#e9d6bf] flex items-center justify-center">
                  <span className="[writing-mode:vertical-rl] rotate-180 font-sans text-[10px] sm:text-xs font-semibold tracking-[0.3em] text-rose-400 uppercase whitespace-nowrap">
                    Admit two · №{String(ticketNo).padStart(3, '0')}
                  </span>
                  {/* perforation notches */}
                  <span className="absolute -top-2.5 -right-2.5 w-5 h-5 rounded-full bg-white" />
                  <span className="absolute -bottom-2.5 -right-2.5 w-5 h-5 rounded-full bg-white" />
                </div>

                {/* scratch area */}
                <div className="relative flex-1 min-w-0 p-3 sm:p-4">
                  <p className="text-[10px] sm:text-[11px] font-sans font-semibold uppercase tracking-[0.3em] text-slate-400 text-center">
                    ✦ Date night ✦
                  </p>
                  <div
                    ref={wrapRef}
                    className="relative mt-2 min-h-[8.5rem] sm:min-h-[9.5rem] rounded-lg flex items-center justify-center text-center px-3 py-4 bg-rose-50/60"
                  >
                    <motion.p
                      className="font-handwriting text-[1.5rem] sm:text-3xl leading-snug text-rose-800"
                      animate={revealed ? { scale: [0.9, 1.06, 1] } : { scale: 1 }}
                      transition={{ duration: 0.6, ease: EASE_OUT }}
                    >
                      {idea}
                    </motion.p>

                    {/* foil layer */}
                    <canvas
                      ref={canvasRef}
                      className={`absolute inset-0 w-full h-full rounded-lg touch-none transition-opacity duration-700 ${
                        revealed ? 'opacity-0 pointer-events-none' : 'opacity-100 cursor-grab active:cursor-grabbing'
                      }`}
                      data-fx="none"
                      aria-label="Scratch to reveal our next date"
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        last.current = null;
                        scratching.current = true;
                        scratchTo(e.clientX, e.clientY);
                      }}
                      onPointerMove={(e) => scratching.current && scratchTo(e.clientX, e.clientY)}
                      onPointerUp={() => {
                        scratching.current = false;
                        last.current = null;
                        if (progress() > 0.42) reveal();
                      }}
                      onPointerCancel={() => {
                        scratching.current = false;
                      }}
                    />
                  </div>
                  <p className="mt-2 text-[9px] sm:text-[10px] font-sans uppercase tracking-[0.15em] sm:tracking-[0.25em] text-slate-300 text-center whitespace-nowrap">
                    valid forever · non-refundable
                  </p>
                </div>

                {/* "It's a date!" stamp */}
                <AnimatePresence>
                  {revealed && (
                    <motion.div
                      className="absolute -bottom-3 right-3 sm:right-5 rounded-md border-2 border-rose-500 text-rose-500 bg-white/95 px-2.5 py-1 font-sans font-bold text-xs tracking-widest uppercase whitespace-nowrap shadow-sm z-30 pointer-events-none"
                      initial={{ scale: 2.4, opacity: 0, rotate: -30 }}
                      animate={{ scale: 1, opacity: 1, rotate: -8 }}
                      exit={{ opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 18, delay: 0.25 }}
                    >
                      It's a date!
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-8 h-11 flex items-center justify-center">
        <AnimatePresence mode="wait" initial={false}>
          {!revealed ? (
            <motion.button
              key="peek"
              type="button"
              onClick={reveal}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="font-handwriting text-lg text-slate-400 hover:text-rose-500 underline decoration-dotted underline-offset-4 transition-colors"
            >
              can't wait? just show me
            </motion.button>
          ) : (
            <motion.button
              key="print"
              type="button"
              onClick={nextTicket}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 rounded-full bg-[#3b2a2f] text-[#fdf3e7] px-5 py-2.5 shadow-lg font-sans text-sm font-medium"
            >
              <Printer size={16} /> Print another ticket
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

/* ================================================================== */
/* 3 · Love-o-meter (press & hold)                                     */
/* ================================================================== */

const FILL_RATE = 0.32; // per second while holding (~3s to full)
const DRAIN_RATE = 0.22;

const LoveMeter: React.FC = () => {
  const fill = useMotionValue(0);
  const liquidScale = useTransform(fill, [0, 1], [0.04, 1]);
  const [holding, setHolding] = useState(false);
  const [level, setLevel] = useState(-1);
  const [overflow, setOverflow] = useState(false);
  const holdingRef = useRef(false);
  const overflowRef = useRef(false);
  const raf = useRef(0);
  const lastT = useRef(0);
  const resetTimer = useRef<number | undefined>(undefined);
  const tube = useAnimationControls();
  const tubeRef = useRef<HTMLDivElement>(null);

  const tick = useCallback(
    (t: number) => {
      const dt = lastT.current ? Math.min(0.05, (t - lastT.current) / 1000) : 0;
      lastT.current = t;
      let v = fill.get();
      if (overflowRef.current) v = Math.max(0, v - dt * 0.4);
      else if (holdingRef.current) v = Math.min(1, v + dt * FILL_RATE);
      else v = Math.max(0, v - dt * DRAIN_RATE);
      fill.set(v);

      const lvl = v <= 0.02 ? -1 : Math.min(LOVE_METER_LEVELS.length - 1, Math.floor(v * LOVE_METER_LEVELS.length));
      setLevel((prev) => (prev === lvl ? prev : lvl));

      if (v >= 1 && !overflowRef.current) {
        overflowRef.current = true;
        setOverflow(true);
        heartBurst(originOf(tubeRef.current), 60);
        tube.start({ x: [0, -8, 8, -6, 6, -3, 3, 0], rotate: [0, -3, 3, -2, 2, 0], transition: { duration: 0.6 } });
        resetTimer.current = window.setTimeout(() => {
          overflowRef.current = false;
          setOverflow(false);
        }, 3200);
      }

      if (holdingRef.current || overflowRef.current || v > 0) raf.current = requestAnimationFrame(tick);
      else lastT.current = 0;
    },
    [fill, tube]
  );

  const start = () => {
    if (overflowRef.current) return;
    holdingRef.current = true;
    setHolding(true);
    cancelAnimationFrame(raf.current);
    lastT.current = 0;
    raf.current = requestAnimationFrame(tick);
  };
  const stop = () => {
    holdingRef.current = false;
    setHolding(false);
  };

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      window.clearTimeout(resetTimer.current);
    },
    []
  );

  return (
    <div className="flex flex-col items-center w-full">
      <div className="flex items-start justify-center gap-4 sm:gap-6">
        {/* Thermometer */}
        <motion.div ref={tubeRef} animate={tube} className="relative flex flex-col items-center">
          <div className="relative w-11 sm:w-12 h-52 sm:h-60 rounded-t-full border-[5px] border-white bg-rose-50/70 shadow-[inset_0_2px_8px_rgba(0,0,0,0.08),0_6px_20px_-8px_rgba(244,63,94,0.4)] overflow-hidden">
            <motion.div
              className="absolute inset-x-0 bottom-0 h-full origin-bottom bg-gradient-to-t from-rose-600 via-rose-500 to-pink-400"
              style={{ scaleY: liquidScale }}
            >
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="meter-bubble absolute bottom-0 w-1.5 h-1.5 rounded-full bg-white/60"
                  style={{ left: `${22 + i * 22}%`, animationDelay: `${i * 0.8}s` }}
                />
              ))}
            </motion.div>
            {/* glass shine */}
            <span className="absolute top-3 left-1.5 w-1.5 h-[80%] rounded-full bg-white/60" />
            {/* tick marks */}
            {LOVE_METER_LEVELS.map((_, i) => (
              <span
                key={i}
                className="absolute right-0 w-2.5 h-[2px] bg-white/90"
                style={{ bottom: `${((i + 1) / LOVE_METER_LEVELS.length) * 100 - 3}%` }}
              />
            ))}
          </div>
          {/* bulb */}
          <div className="-mt-2 w-16 h-16 sm:w-[4.5rem] sm:h-[4.5rem] rounded-full border-[5px] border-white bg-gradient-to-br from-rose-400 to-rose-600 shadow-[0_8px_24px_-8px_rgba(244,63,94,0.6)] flex items-center justify-center">
            <motion.span animate={holding ? { scale: [1, 1.25, 1] } : { scale: 1 }} transition={holding ? { duration: 0.45, repeat: Infinity } : {}}>
              <HeartGlyph className="w-6 h-6 text-white/90" />
            </motion.span>
          </div>
        </motion.div>

        {/* Level labels, aligned to the tube */}
        <div className="relative h-52 sm:h-60 flex flex-col-reverse justify-between py-1">
          {LOVE_METER_LEVELS.map((label, i) => (
            <motion.span
              key={label}
              className="font-handwriting text-lg sm:text-xl whitespace-nowrap origin-left"
              animate={{
                color: level >= i ? '#e11d48' : '#cbd5e1',
                scale: level === i ? 1.15 : 1,
                x: level === i ? 4 : 0,
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              {label}
            </motion.span>
          ))}
        </div>
      </div>

      {/* Hold button */}
      <motion.button
        type="button"
        data-fx="none"
        className={`mt-6 select-none touch-none flex items-center gap-2 rounded-full px-6 py-3 font-sans font-semibold shadow-lg transition-colors ${
          holding ? 'bg-rose-500 text-white shadow-rose-500/40' : 'bg-white text-rose-500 border border-rose-200'
        } ${overflow ? 'opacity-60' : ''}`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          start();
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
            e.preventDefault();
            start();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === ' ' || e.key === 'Enter') stop();
        }}
        animate={holding ? { scale: [1, 1.08, 1] } : { scale: 1 }}
        transition={holding ? { duration: 0.45, repeat: Infinity } : { duration: 0.2 }}
        aria-label="Press and hold to measure my love"
      >
        <HeartGlyph className="w-[18px] h-[18px]" />
        {holding ? 'keep holding…' : 'press & hold'}
      </motion.button>

      <div className="h-14 mt-4 flex items-center justify-center text-center px-4">
        <AnimatePresence mode="wait">
          {overflow ? (
            <motion.p
              key="overflow"
              className="font-sans font-bold text-sm sm:text-base text-rose-600 tracking-wide"
              initial={{ scale: 0.5, opacity: 0, rotate: -6 }}
              animate={{ scale: 1, opacity: 1, rotate: -2 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ type: 'spring', stiffness: 400, damping: 15 }}
            >
              ERROR: too much love to measure
            </motion.p>
          ) : (
            <motion.p
              key="hint"
              className="font-handwriting text-lg text-slate-400"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              (spoiler: the meter can't handle it)
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

/* ================================================================== */
/* Page                                                                */
/* ================================================================== */

const Card: React.FC<{ children: React.ReactNode; tilt: number; tape: string; delay?: number; title: string; kicker: string }> = ({
  children,
  tilt,
  tape,
  delay = 0,
  title,
  kicker,
}) => (
  <motion.section
    className="relative"
    initial={{ opacity: 0, y: 50, rotate: tilt * 3 }}
    whileInView={{ opacity: 1, y: 0, rotate: tilt }}
    viewport={{ once: true, margin: '0px 0px -60px 0px' }}
    transition={{ type: 'spring', stiffness: 70, damping: 15, delay }}
  >
    <div className={`absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 ${tape} rotate-2 shadow-sm z-30`} />
    <div className="bg-white rounded-[3px] shadow-[0_14px_40px_-16px_rgba(120,53,15,0.3)] px-4 py-8 sm:px-8 sm:py-10 h-full">
      <div className="text-center mb-8">
        <p className="font-sans text-[11px] uppercase tracking-[0.3em] text-slate-400">{kicker}</p>
        <h3 className="mt-1 font-script text-4xl sm:text-[2.6rem] text-rose-900 leading-tight">{title}</h3>
      </div>
      {children}
    </div>
  </motion.section>
);

const FunSection: React.FC<FunSectionProps> = ({ onFinish }) => {
  return (
    <div className="relative w-full min-h-screen py-16 md:py-24 px-4 bg-[#fdf6f0] overflow-hidden">
      {/* Dotted notebook paper */}
      <div
        className="absolute inset-0 pointer-events-none opacity-70"
        style={{ backgroundImage: 'radial-gradient(#f3cfd4 1.1px, transparent 1.1px)', backgroundSize: '22px 22px' }}
        aria-hidden="true"
      />
      {/* doodles */}
      <motion.div
        className="absolute top-24 left-[6%] text-rose-300 hidden md:block"
        animate={{ rotate: [0, 12, -8, 0], y: [0, -6, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <InkStar className="w-9 h-9" strokeWidth={1.8} />
      </motion.div>
      <motion.div
        className="absolute top-40 right-[7%] text-rose-300 hidden md:block"
        animate={{ scale: [1, 1.2, 1], rotate: [0, -10, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <InkHeart className="w-8 h-8" strokeWidth={1.8} />
      </motion.div>

      <div className="relative max-w-6xl mx-auto">
        {/* Header */}
        <motion.header
          className="text-center mb-14 md:mb-16"
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: EASE_OUT }}
        >
          <h2 className="font-script text-5xl md:text-7xl text-rose-900 leading-tight">Us, by the numbers</h2>
          <p className="mt-3 font-handwriting text-xl sm:text-2xl text-rose-500 -rotate-1">(and a couple of games, because why not)</p>
        </motion.header>

        <LoveClock />

        <div className="mt-16 md:mt-20 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-14 lg:gap-12 items-stretch">
          <Card kicker="Scratch-off" title="Our next date" tilt={-0.8} tape="bg-amber-100/90">
            <ScratchTicket />
          </Card>
          <Card kicker="Highly scientific" title="How much do I love you?" tilt={0.8} tape="bg-sky-100/90" delay={0.1}>
            <LoveMeter />
          </Card>
        </div>

        {/* Navigation Button */}
        <motion.div
          className="flex justify-center mt-16 md:mt-20"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE_OUT }}
        >
          <button
            onClick={onFinish}
            className="group flex items-center gap-3 px-8 py-3 bg-white border border-rose-200 text-rose-500 rounded-full shadow-sm hover:shadow-md hover:bg-rose-50 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-300"
          >
            <span className="font-sans font-bold tracking-wide">Behind The Scenes</span>
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default FunSection;
