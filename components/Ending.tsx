import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { MEMORIES } from '../constants';
import { EASE_OUT, preloadImage, seeded } from '../lib/motion';
import { goldBurst, originOf } from '../lib/celebrate';
import { Flourish, HeartGlyph, WaxSeal } from './Doodles';

interface EndingProps {
  onRestart: () => void;
}

const SLIDE_MS = 4500;
const QUOTE =
  'Yeh sirf tasveerein nahi, yeh humari zindagi ke woh pal hain jo hamesha mere dil mein rahenge. Thank you for being my everything.';
const QUOTE_WORDS = QUOTE.split(' ');

/** Slow golden dust drifting up through the frame (pure CSS). */
const GoldDust: React.FC = () => {
  const motes = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const r = (k: number) => seeded(i * 7 + k);
        return {
          left: `${r(1) * 100}%`,
          size: 1.5 + r(2) * 3.5,
          dur: `${14 + r(3) * 16}s`,
          delay: `${-r(4) * 30}s`,
          drift: `${(r(5) - 0.5) * 120}px`,
          alpha: 0.25 + r(6) * 0.5,
        };
      }),
    []
  );
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {motes.map((m, i) => (
        <span
          key={i}
          className="gold-mote"
          style={
            {
              left: m.left,
              width: m.size,
              height: m.size,
              '--dur': m.dur,
              '--delay': m.delay,
              '--drift': m.drift,
              '--alpha': m.alpha,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};

const wordsVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 2.1 } },
};
const wordVariants: Variants = {
  hidden: { opacity: 0, y: 8, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: EASE_OUT } },
};

const Ending: React.FC<EndingProps> = ({ onRestart }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % MEMORIES.length);
    }, SLIDE_MS);
    return () => window.clearInterval(interval);
  }, []);

  // Preload the next slide so the crossfade never reveals a blank frame
  useEffect(() => {
    preloadImage(MEMORIES[(currentSlide + 1) % MEMORIES.length].url);
  }, [currentSlide]);

  const memory = MEMORIES[currentSlide];

  return (
    <motion.div
      className="min-h-[100svh] w-full relative flex flex-col items-center justify-center overflow-hidden bg-black py-[12svh] [@media(max-height:720px)]:py-[11svh]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6 } }}
      transition={{ duration: 1.5 }}
    >
      {/* Background slideshow — crossfade with a slow Ken Burns drift and a warm film grade */}
      <div className="absolute inset-0 opacity-55">
        <AnimatePresence initial={false}>
          <motion.div
            key={currentSlide}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.14 }}
            animate={{
              opacity: 1,
              scale: 1.02,
              transition: {
                opacity: { duration: 2.2, ease: 'easeInOut' },
                scale: { duration: (SLIDE_MS + 2200) / 1000, ease: 'linear' },
              },
            }}
            exit={{ opacity: 0, transition: { duration: 2.2, ease: 'easeInOut' } }}
            style={{ willChange: 'transform, opacity' }}
          >
            <img src={memory.url} alt="" decoding="async" className="w-full h-full object-cover blur-[2px] sepia-[0.25] saturate-[0.85]" />
          </motion.div>
        </AnimatePresence>
      </div>
      {/* vignette + warm wash */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.15)_0%,rgba(0,0,0,0.65)_60%,rgba(0,0,0,0.92)_100%)]" />
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-rose-950/20 via-transparent to-amber-950/20 mix-blend-soft-light" />
      <GoldDust />
      <div className="bg-grain !opacity-[0.07]" />

      {/* Cinematic letterbox */}
      <motion.div
        className="absolute top-0 inset-x-0 h-[9svh] bg-black origin-top z-20"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1], delay: 0.2 }}
      />
      <motion.div
        className="absolute bottom-0 inset-x-0 h-[9svh] bg-black origin-bottom z-20 flex items-center"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1], delay: 0.2 }}
      >
        {/* progress hairline */}
        <div className="absolute top-0 inset-x-0 h-px bg-white/10">
          <motion.div
            className="h-full w-full origin-left bg-gradient-to-r from-amber-200/40 via-amber-200 to-amber-100"
            initial={{ scaleX: 1 / MEMORIES.length }}
            animate={{ scaleX: (currentSlide + 1) / MEMORIES.length }}
            transition={{ duration: 0.9, ease: EASE_OUT }}
          />
        </div>

        {/* credits */}
        <motion.div
          className="w-full pl-4 pr-20 sm:pl-10 sm:pr-28 flex items-center justify-between gap-3 text-[10px] sm:text-xs"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6, duration: 1 }}
        >
          <span className="font-mono tracking-[0.2em] text-amber-100/50 tabular-nums shrink-0">
            {String(currentSlide + 1).padStart(2, '0')} / {MEMORIES.length}
          </span>
          <span className="relative flex-1 h-5 overflow-hidden text-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={currentSlide}
                className="absolute inset-0 flex items-center justify-center gap-2 font-sans uppercase tracking-[0.3em] text-amber-50/70 whitespace-nowrap"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.6, ease: EASE_OUT }}
              >
                {memory.caption}
                <span className="hidden sm:inline text-amber-200/40">·</span>
                <span className="hidden sm:inline text-amber-100/40">{memory.date}</span>
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="font-cinematic italic text-sm sm:text-base text-amber-100/50 shrink-0 hidden min-[380px]:inline">to be continued…</span>
        </motion.div>
      </motion.div>

      {/* Centre piece */}
      <div className="relative z-10 w-full max-w-3xl px-6 text-center flex flex-col items-center">
        {/* gold wax seal presses in — tap it */}
        <motion.button
          type="button"
          data-fx="none"
          aria-label="Send love"
          className="rounded-full outline-none"
          initial={{ scale: 1.8, opacity: 0, rotate: -25 }}
          animate={{ scale: 1, opacity: 1, rotate: -6 }}
          transition={{ type: 'spring', stiffness: 160, damping: 13, delay: 0.7 }}
          whileHover={{ rotate: 4, scale: 1.06, transition: { type: 'spring', stiffness: 300, damping: 15 } }}
          whileTap={{ scale: 0.88, transition: { duration: 0.12 } }}
          onClick={(e) => goldBurst(originOf(e.currentTarget))}
        >
          <WaxSeal tone="gold" size={64}>
            <motion.span
              className="block"
              animate={{ scale: [1, 1.12, 1, 1.08, 1] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
            >
              <HeartGlyph className="w-6 h-6 sm:w-7 sm:h-7 text-[#7a5519]" />
            </motion.span>
          </WaxSeal>
        </motion.button>

        {/* gold-foil title */}
        <motion.h2
          className="foil-text mt-6 sm:mt-8 [@media(max-height:720px)]:mt-3 [@media(max-height:720px)]:text-5xl text-[3.4rem] leading-[1.1] sm:text-7xl md:text-8xl font-script pb-2 px-2"
          initial={{ opacity: 0, filter: 'blur(14px)', letterSpacing: '0.08em', y: 10 }}
          animate={{ opacity: 1, filter: 'blur(0px)', letterSpacing: '0em', y: 0 }}
          transition={{ duration: 1.8, ease: EASE_OUT, delay: 1 }}
        >
          Humari Kahani
        </motion.h2>

        <div className="w-48 sm:w-64 text-amber-200/70 -mt-1">
          <Flourish delay={1.7} className="w-full h-auto" />
        </div>

        {/* the line, word by word */}
        <motion.p
          className="mt-6 sm:mt-8 [@media(max-height:720px)]:mt-3 font-cinematic italic text-[1.35rem] leading-relaxed sm:text-[1.7rem] md:text-3xl [@media(max-height:720px)]:text-[1.2rem] [@media(max-height:720px)]:leading-snug text-rose-50/90 max-w-2xl"
          variants={wordsVariants}
          initial="hidden"
          animate="show"
        >
          <span className="sr-only">{QUOTE}</span>
          {QUOTE_WORDS.map((w, i) => (
            <motion.span key={i} variants={wordVariants} className="inline-block mr-[0.28em]" aria-hidden="true">
              {i === 0 ? `“${w}` : i === QUOTE_WORDS.length - 1 ? `${w}”` : w}
            </motion.span>
          ))}
        </motion.p>

        <motion.div
          className="mt-8 sm:mt-10 [@media(max-height:720px)]:mt-4 flex items-center gap-4 text-amber-200/80"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 4.2, duration: 1, ease: EASE_OUT }}
        >
          <span className="h-px w-8 sm:w-12 bg-gradient-to-r from-transparent to-amber-200/60" />
          <span className="font-sans uppercase tracking-[0.5em] text-[11px] sm:text-xs pl-[0.5em]">I love you</span>
          <span className="h-px w-8 sm:w-12 bg-gradient-to-l from-transparent to-amber-200/60" />
        </motion.div>

        <motion.button
          onClick={onRestart}
          className="group relative mt-10 sm:mt-12 [@media(max-height:720px)]:mt-5 overflow-hidden rounded-full border border-amber-200/40 px-8 py-3.5 text-amber-50 hover:border-amber-200/80 transition-colors duration-500"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 4.8, duration: 0.9, ease: EASE_OUT }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
        >
          {/* light sweep */}
          <span className="absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-amber-100/25 to-transparent skew-x-[-20deg] group-hover:translate-x-[320%] transition-transform duration-1000 ease-out" />
          <span className="relative flex items-center gap-3">
            <svg viewBox="0 0 24 24" className="w-4 h-4 transition-transform duration-700 group-hover:-rotate-[360deg]" fill="none" aria-hidden="true">
              <path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M4.2 3.8v3.4h3.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="font-cinematic text-lg tracking-[0.12em]">Watch it again</span>
          </span>
        </motion.button>
      </div>
    </motion.div>
  );
};

export default Ending;
