import React, { useEffect, useMemo } from 'react';
import { motion, Variants } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { HeartGlyph } from './Doodles';
import FadeImage from '../lib/FadeImage';
import { EASE_OUT, preloadImage, seeded } from '../lib/motion';
import { heartBurst, originOf } from '../lib/celebrate';
import { MEMORIES } from '../constants';

interface HeroProps {
  onStart: () => void;
}

const letterVariants: Variants = {
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { type: 'spring', damping: 14, stiffness: 180 },
  },
  hidden: {
    opacity: 0,
    y: 20,
    filter: 'blur(10px)',
  },
};

// Lighter variant for longer lines: same rise & fade, no per-letter blur filter
const softLetterVariants: Variants = {
  visible: { opacity: 1, y: 0, transition: { type: 'spring', damping: 16, stiffness: 200 } },
  hidden: { opacity: 0, y: 14 },
};

// Cinematic Typing Component — letters animate in, but words never break mid-word.
const TypewriterText = ({ text, delay = 0, className = '', soft = false }: { text: string; delay?: number; className?: string; soft?: boolean }) => {
  const words = useMemo(() => text.split(' '), [text]);

  const container: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: soft ? 0.045 : 0.07, delayChildren: delay },
    },
  };

  return (
    <motion.span
      className={`flex flex-wrap justify-center ${className}`}
      style={{ overflow: 'hidden', columnGap: '0.28em' }}
      variants={container}
      initial="hidden"
      animate="visible"
    >
      <span className="sr-only">{text}</span>
      {words.map((word, w) => (
        <span key={w} className="inline-flex whitespace-nowrap" aria-hidden="true">
          {Array.from(word).map((letter, i) => (
            <motion.span variants={soft ? softLetterVariants : letterVariants} key={i} style={{ display: 'inline-block' }}>
              {letter}
            </motion.span>
          ))}
        </span>
      ))}
    </motion.span>
  );
};

const BG_WORDS = ['Love', 'Forever', 'Timeless', 'Us', 'Always'];

const Hero: React.FC<HeroProps> = ({ onStart }) => {
  // Warm up the first gallery photos while the intro plays
  useEffect(() => {
    const t = window.setTimeout(() => MEMORIES.slice(0, 8).forEach((m) => preloadImage(m.url)), 1800);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <motion.section
      className="relative h-[100svh] w-full flex flex-col items-center text-center px-5 overflow-hidden bg-[#fdfbf7]"
      // Always exactly one screen: everything below scales with the viewport, and the
      // photo stack absorbs whatever height is left — so nothing ever needs scrolling.
      style={{
        paddingTop: 'clamp(0.75rem, 4.5svh, 3.5rem)',
        paddingBottom: 'calc(clamp(2.25rem, 5.5svh, 3.25rem) + clamp(0.75rem, 3.5svh, 2.5rem))',
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 1.2, ease: EASE_OUT } }}
      exit={{ opacity: 0, scale: 1.04, filter: 'blur(10px)', transition: { duration: 0.7, ease: [0.4, 0, 1, 1] } }}
    >
      {/* Global Grain Overlay */}
      <div className="bg-grain" />

      {/* Background Animated Words (CSS-driven, compositor only) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none select-none" aria-hidden="true">
        {BG_WORDS.map((word, i) => (
          <div
            key={word}
            className="hero-word absolute text-[6rem] sm:text-[10rem] font-script text-rose-50/60 whitespace-nowrap"
            style={
              {
                top: `${10 + i * 18}%`,
                left: 0,
                filter: 'blur(4px)',
                '--wy': `${Math.round(Math.sin(i) * 50)}px`,
                animationDuration: `${20 + seeded(i + 1) * 10}s`,
                animationDelay: `${i * 5}s`,
              } as React.CSSProperties
            }
          >
            {word}
          </div>
        ))}
      </div>

      {/* Gradient Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-[-10%] left-[-10%] w-[70vw] h-[70vw] md:w-[50vw] md:h-[50vw] bg-rose-200/30 rounded-full blur-[120px] animate-pulse-slow" />
        <div
          className="absolute bottom-[-10%] right-[-10%] w-[70vw] h-[70vw] md:w-[50vw] md:h-[50vw] bg-purple-200/30 rounded-full blur-[120px] animate-pulse-slow"
          style={{ animationDelay: '2s' }}
        />
      </div>

      <div className="z-10 max-w-5xl relative w-full h-full min-h-0 flex flex-col items-center justify-center">
        {/* Main Title Block */}
        <div className="relative shrink-0">
          <motion.div
            style={{ marginBottom: 'clamp(0.4rem, 2.6svh, 2rem)' }}
            className="inline-flex items-center justify-center px-3 py-2 [@media(min-height:700px)]:py-2.5 sm:px-3.5 rounded-full bg-white/80 border border-white/70 shadow-sm cursor-default select-none"
            whileHover={{ scale: 1.06, transition: { type: 'spring', stiffness: 400, damping: 17 } }}
            whileTap={{ scale: 0.92, rotate: -3, transition: { type: 'spring', stiffness: 400, damping: 17 } }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 220, damping: 18 }}
          >
            <HeartGlyph className="w-5 h-5 text-rose-500 animate-pulse mr-2" />
            <span className="text-xs font-sans uppercase tracking-widest text-rose-900/70 font-semibold">Forever Yours</span>
          </motion.div>

          <div className="relative w-fit mx-auto">
            <h1 className="font-cinematic text-slate-800 leading-[1.05] tracking-tighter" style={{ fontSize: 'clamp(2.75rem, min(17vw, 14svh), 8rem)' }}>
              <TypewriterText text="Timeless" delay={0.5} />
            </h1>
            <motion.div
              className="absolute text-rose-400 opacity-60"
              style={{ width: 'clamp(2.25rem, 6.5svh, 3.75rem)', height: 'clamp(2.25rem, 6.5svh, 3.75rem)', right: 'calc(-0.45 * clamp(2.25rem, 6.5svh, 3.75rem))', top: 'calc(-0.4 * clamp(2.25rem, 6.5svh, 3.75rem))' }}
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              aria-hidden="true"
            >
              <svg width="100%" height="100%" viewBox="0 0 100 100">
                <path id="hero-curve" d="M 50 50 m -37 0 a 37 37 0 1 1 74 0 a 37 37 0 1 1 -74 0" fill="transparent" />
                <text fontSize="14" fill="currentColor">
                  <textPath href="#hero-curve">• timeless moments • endless memories •</textPath>
                </text>
              </svg>
            </motion.div>
          </div>

          <h2 className="font-handwriting text-rose-500/80 tracking-wide transform -rotate-2 px-2" style={{ fontSize: 'clamp(1rem, min(5.2vw, 3.3svh), 1.5rem)', marginTop: 'clamp(0.2rem, 1.4svh, 1rem)' }}>
            <TypewriterText text="Our Journey, Captured Forever." delay={1.3} soft />
          </h2>
        </div>

        {/* Floating Stacked Images — sized by viewport height so short screens never clip */}
        <div
          className="relative w-full flex-1 min-h-0 flex justify-center items-center"
          style={{ marginTop: 'clamp(0.9rem, 4.5svh, 3.5rem)', marginBottom: 'clamp(0.9rem, 4svh, 3rem)', maxHeight: 'min(27rem, 64vw)' }}
        >
          {/* Back Image */}
          <motion.div
            className="absolute h-[88%] aspect-[3/4] bg-white p-2 shadow-lg rounded-sm grayscale-[50%]"
            initial={{ opacity: 0, x: '-28%', rotate: -20 }}
            animate={{ opacity: 0.6, x: '-50%', rotate: -12 }}
            transition={{ delay: 0.7, duration: 1.1, ease: EASE_OUT }}
          >
            <FadeImage src="https://picsum.photos/seed/love_bg1/400/600.webp" aspect={false} loading="eager" className="w-full h-full object-cover" alt="" />
          </motion.div>

          {/* Middle Image */}
          <motion.div
            className="absolute h-[88%] aspect-[3/4] bg-white p-2 shadow-lg rounded-sm"
            initial={{ opacity: 0, x: '28%', rotate: 20 }}
            animate={{ opacity: 0.8, x: '50%', rotate: 12 }}
            transition={{ delay: 0.85, duration: 1.1, ease: EASE_OUT }}
          >
            <FadeImage src="https://picsum.photos/seed/love_bg2/400/600.webp" aspect={false} loading="eager" className="w-full h-full object-cover" alt="" />
          </motion.div>

          {/* Front Main Image */}
          <motion.div
            className="relative h-full aspect-[4/5] bg-white p-2.5 md:p-3 shadow-2xl rounded-sm z-10 cursor-pointer"
            data-fx="none"
            onClick={(e) => heartBurst(originOf(e.currentTarget), 30)}
            whileHover={{ rotate: -1.5, scale: 1.03, transition: { type: 'spring', stiffness: 400, damping: 17 } }}
            whileTap={{ scale: 0.95, rotate: 2, transition: { type: 'spring', stiffness: 400, damping: 17 } }}
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 1.0, type: 'spring', stiffness: 110, damping: 16 }}
          >
            <motion.div
              className="w-full h-full overflow-hidden relative bg-rose-50"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <FadeImage
                src="https://picsum.photos/seed/love_hero_new/600/800.webp"
                aspect={false}
                loading="eager"
                fetchPriority="high"
                alt="Us"
                className="object-cover w-full h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-rose-900/20 to-transparent pointer-events-none" />
            </motion.div>

            {/* Tape */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 md:w-20 h-6 bg-rose-100/70 rotate-1 shadow-sm" />
          </motion.div>
        </div>

        {/* Cinematic Button */}
        <motion.div
          className="shrink-0"
          initial={{ opacity: 0, y: 20, filter: 'blur(5px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ delay: 2.2, duration: 0.9, ease: EASE_OUT }}
        >
          <motion.button
            onClick={onStart}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="group relative overflow-hidden rounded-full bg-slate-900 text-white shadow-xl hover:shadow-2xl transition-shadow duration-500"
            style={{ padding: 'clamp(0.65rem, 1.9svh, 1rem) clamp(1.75rem, 4vw, 2.5rem)' }}
          >
            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-rose-800 via-rose-600 to-rose-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative flex items-center gap-3">
              <span className="font-serif italic text-lg tracking-wider">Open Our Book</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
            </div>
          </motion.button>
        </motion.div>
      </div>

      {/* Scrolling Footer Date Line — duplicated track for a seamless loop */}
      <div
        className="absolute bottom-0 w-full overflow-hidden flex items-center bg-white/55 border-t border-white/40"
        style={{ height: 'calc(clamp(2.25rem, 5.5svh, 3.25rem) + env(safe-area-inset-bottom))', paddingBottom: 'env(safe-area-inset-bottom)' }}
        aria-hidden="true"
      >
        <div className="marquee-track animate-scroll whitespace-nowrap">
          {[0, 1].map((half) => (
            <div key={half} className="flex">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center mx-8">
                  <span className="font-cinematic text-sm uppercase tracking-[0.3em] text-[#566176]">Every Moment With You Is Timeless</span>
                  <HeartGlyph className="ml-8 w-2.5 h-2.5 text-rose-400/70" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </motion.section>
  );
};

export default Hero;
