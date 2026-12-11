import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { CANDIDS, CANDID_NOTES, CANDID_INTERLUDE } from '../constants';
import { ArrowRight } from 'lucide-react';
import { HeartGlyph, InkCamera } from './Doodles';
import { CandidPhoto } from '../types';
import FadeImage from '../lib/FadeImage';
import { EASE_OUT, columnDelay, seeded } from '../lib/motion';

interface CandidGalleryProps {
  onFinish: () => void;
}

const TAPES = ['bg-rose-200/70', 'bg-amber-100/85', 'bg-sky-100/85', 'bg-violet-100/80', 'bg-emerald-100/80'];

/* ------------------------------------------------------------------ */
/* Film strip                                                          */
/* ------------------------------------------------------------------ */

const Sprockets = () => (
  <div
    className="h-2.5 sm:h-3 w-full"
    style={{
      backgroundImage:
        'repeating-linear-gradient(90deg, transparent 0 7px, rgba(255,250,245,0.85) 7px 17px, transparent 17px 24px)',
    }}
  />
);

const FilmStrip: React.FC<{ photos: CandidPhoto[]; reverse?: boolean; tilt: number; offset: number }> = ({
  photos,
  reverse,
  tilt,
  offset,
}) => (
  <div className="relative left-1/2 w-[112vw] -translate-x-1/2" aria-hidden="true">
    <div className="overflow-hidden bg-neutral-900 py-1.5 sm:py-2 shadow-2xl" style={{ transform: `rotate(${tilt}deg)` }}>
      <Sprockets />
      <div
        className="marquee-track my-1.5 sm:my-2"
        style={{
          animation: `scroll ${reverse ? 70 : 60}s linear infinite`,
          animationDirection: reverse ? 'reverse' : 'normal',
          animationDelay: `-${offset}s`,
        }}
      >
        {[0, 1].map((half) => (
          <div key={half} className="flex">
            {photos.map((p, i) => (
              <div key={`${half}-${p.id}`} className="relative shrink-0 px-1 sm:px-1.5">
                <div className="h-20 sm:h-28 md:h-32 aspect-[4/3] overflow-hidden rounded-[3px] bg-neutral-800">
                  <FadeImage
                    src={p.url}
                    aspect={false}
                    loading="eager"
                    alt=""
                    className="w-full h-full object-cover sepia-[0.35] saturate-[0.85]"
                  />
                </div>
                <span className="absolute -bottom-[3px] left-2 font-mono text-[8px] sm:text-[9px] tracking-widest text-orange-400/80">
                  {String(i + 1).padStart(2, '0')}A ▸
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <Sprockets />
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* Developing polaroid                                                 */
/* ------------------------------------------------------------------ */

const Polaroid: React.FC<{
  photo: CandidPhoto;
  index: number;
  note: string;
  draggable: boolean;
  constraints: React.RefObject<HTMLDivElement | null>;
}> = ({ photo, index, note, draggable, constraints }) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -60px 0px' });
  const [pops, setPops] = useState<{ id: number; x: number; y: number }[]>([]);
  const [liked, setLiked] = useState(false);
  const lastTap = useRef(0);
  const nextId = useRef(0);

  const rotation = (seeded(photo.id * 3.7) - 0.5) * 9; // -4.5° … 4.5°
  const tape = seeded(photo.id * 1.3) > 0.45 ? TAPES[Math.floor(seeded(photo.id * 5.1) * TAPES.length)] : null;
  const tapeTilt = (seeded(photo.id * 2.9) - 0.5) * 16;
  const delay = columnDelay(index, 4, 0.07);

  const onTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const now = Date.now();
    if (now - lastTap.current < 320) {
      const r = e.currentTarget.getBoundingClientRect();
      const id = nextId.current++;
      setPops((p) => [...p, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
      setLiked(true);
      lastTap.current = 0;
    } else {
      lastTap.current = now;
    }
  };

  return (
    <motion.div
      ref={ref}
      className="relative break-inside-avoid mb-6 sm:mb-9 pt-2 select-none"
      initial={{ opacity: 0, y: 40, rotate: rotation * 2 }}
      animate={inView ? { opacity: 1, y: 0, rotate: rotation } : undefined}
      transition={{ type: 'spring', stiffness: 70, damping: 15, delay }}
      whileHover={{ rotate: 0, y: -6, scale: 1.04, zIndex: 20, transition: { type: 'spring', stiffness: 300, damping: 20 } }}
      whileTap={{ scale: 0.97, transition: { type: 'spring', stiffness: 500, damping: 25 } }}
      drag={draggable}
      dragConstraints={constraints}
      dragElastic={0.15}
      dragTransition={{ bounceStiffness: 300, bounceDamping: 22 }}
      whileDrag={{ scale: 1.08, rotate: 0, zIndex: 40, cursor: 'grabbing' }}
      style={{ cursor: draggable ? 'grab' : 'pointer' }}
      onClick={onTap}
    >
      {/* Washi tape */}
      {tape && (
        <div
          className={`absolute top-0 left-1/2 w-14 sm:w-20 h-5 sm:h-6 ${tape} shadow-sm z-10`}
          style={{ transform: `translateX(-50%) rotate(${tapeTilt}deg)` }}
        />
      )}

      <div className="relative bg-white p-2 sm:p-2.5 pb-9 sm:pb-12 rounded-[2px] shadow-[0_6px_18px_-6px_rgba(120,53,15,0.25)] hover:shadow-[0_18px_40px_-12px_rgba(120,53,15,0.35)] transition-shadow duration-500">
        {/* Photo "develops" like an instant print as it comes into view */}
        <motion.div
          className="relative overflow-hidden bg-[#f3ede4]"
          initial={{ filter: 'brightness(2.1) sepia(0.7) contrast(0.55) blur(6px)' }}
          animate={inView ? { filter: 'brightness(1) sepia(0.08) contrast(1.03) blur(0px)' } : undefined}
          transition={{ duration: 1.8, ease: EASE_OUT, delay: 0.25 + delay }}
        >
          <FadeImage src={photo.url} alt={photo.caption || note} className="w-full h-auto block object-cover pointer-events-none" />

          {/* Big heart pops where you double-tapped */}
          {pops.map((p) => (
            <span
              key={p.id}
              className="absolute pointer-events-none"
              style={{ left: p.x, top: p.y, transform: 'translate(-50%, -50%)' }}
              onAnimationEnd={() => setPops((all) => all.filter((x) => x.id !== p.id))}
            >
              <HeartGlyph className="love-pop block w-14 h-14 sm:w-20 sm:h-20 text-rose-500 drop-shadow-[0_4px_14px_rgba(244,63,94,0.55)]" />
            </span>
          ))}
        </motion.div>

        {/* Handwritten note */}
        <p className="absolute bottom-1.5 sm:bottom-2.5 left-0 right-0 px-5 text-center font-handwriting text-base sm:text-xl text-slate-600 truncate">
          {photo.caption || note}
        </p>

        {/* "Loved" mark that stays */}
        {liked && (
          <motion.span
            className="absolute bottom-2.5 sm:bottom-4 right-2"
            initial={{ scale: 0, rotate: -40 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 14, delay: 0.25 }}
          >
            <HeartGlyph className="w-3.5 h-3.5 text-rose-500" />
          </motion.span>
        )}
      </div>
    </motion.div>
  );
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const CandidGallery: React.FC<CandidGalleryProps> = ({ onFinish }) => {
  const gridRef = useRef<HTMLDivElement>(null);
  const [canDrag, setCanDrag] = useState(false);
  const [flash, setFlash] = useState(true);

  useEffect(() => {
    // Photos can only be picked up with a mouse/trackpad — on touch screens
    // a draggable photo would hijack scrolling.
    setCanDrag(window.matchMedia?.('(pointer: fine)').matches ?? false);
    const t = window.setTimeout(() => setFlash(false), 1300);
    return () => window.clearTimeout(t);
  }, []);

  const half = Math.ceil(CANDIDS.length / 2);
  const groups = [CANDIDS.slice(0, half), CANDIDS.slice(half)];
  const stripA = CANDIDS.slice(0, 12);
  const stripB = CANDIDS.slice(12, 24);

  return (
    <div className="relative min-h-screen w-full pt-16 md:pt-24 pb-16 bg-[#fffaf5] overflow-hidden">
      {/* Camera flash as the page opens */}
      {flash && (
        <motion.div
          className="fixed inset-0 z-40 bg-white pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.75, 0] }}
          transition={{ duration: 0.8, times: [0, 0.12, 1], ease: 'easeOut', delay: 0.35 }}
          aria-hidden="true"
        />
      )}

      {/* Warm glow */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[90vw] h-[60vh] rounded-full bg-orange-100/50 blur-3xl" />
        <div className="absolute top-[45%] -left-24 w-72 h-72 rounded-full bg-rose-100/60 blur-3xl animate-float" />
        <div className="absolute bottom-24 -right-20 w-80 h-80 rounded-full bg-amber-100/60 blur-3xl animate-float-delayed" />
      </div>

      {/* Header */}
      <motion.div
        className="relative text-center mb-12 md:mb-16 px-5"
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: EASE_OUT }}
      >
        <motion.div
          className="inline-flex mb-2 text-orange-400"
          initial={{ scale: 0.6, rotate: -15 }}
          animate={{ scale: [0.6, 1.15, 0.95, 1], rotate: [-15, 6, 0] }}
          transition={{ duration: 0.9, delay: 0.25, ease: EASE_OUT }}
          whileHover={{ rotate: -8, scale: 1.08, transition: { type: 'spring', stiffness: 400, damping: 15 } }}
        >
          <InkCamera className="w-16 h-14" strokeWidth={1.6} delay={0.3} />
        </motion.div>

        <div className="relative w-fit mx-auto">
          <h2 className="text-6xl md:text-7xl font-script text-slate-800 leading-tight px-2">Just You</h2>
          {/* Hand-drawn underline */}
          <svg className="absolute -bottom-2 left-0 w-full h-4 text-rose-400" viewBox="0 0 200 16" preserveAspectRatio="none" aria-hidden="true">
            <motion.path
              d="M4 10 C 40 2, 70 14, 104 8 S 170 4, 196 9"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.1, delay: 0.7, ease: EASE_OUT }}
            />
          </svg>
        </div>

        <p className="mt-6 text-slate-500 font-sans max-w-lg mx-auto leading-relaxed">
          Caught in the moment. These are the random snapshots where you look absolutely breathtaking to me.
        </p>
      </motion.div>

      {/* Film strips */}
      <motion.div
        className="relative space-y-5 sm:space-y-7 mb-14 md:mb-20"
        initial={{ opacity: 0, scale: 0.97 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.2 }}
      >
        <FilmStrip photos={stripA} tilt={-2.5} offset={0} />
        <FilmStrip photos={stripB} tilt={1.5} offset={20} reverse />
      </motion.div>

      {/* Hint */}
      <motion.p
        className="relative text-center font-handwriting text-lg sm:text-xl text-rose-400 mb-8 sm:mb-10 px-4"
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: EASE_OUT }}
      >
        {canDrag ? 'pick them up, move them around · double-click the ones you love ♡' : 'double-tap the ones you love ♡'}
      </motion.p>

      {/* Developing polaroids, with a little note in the middle */}
      <div ref={gridRef} className="relative max-w-7xl mx-auto px-4 sm:px-6">
        {groups.map((group, g) => (
          <React.Fragment key={g}>
            <div className="columns-2 md:columns-3 lg:columns-4 gap-4 sm:gap-7">
              {group.map((photo, i) => (
                <Polaroid
                  key={photo.id}
                  photo={photo}
                  index={i}
                  note={CANDID_NOTES[((g * half + i) * 7) % CANDID_NOTES.length]}
                  draggable={canDrag}
                  constraints={gridRef}
                />
              ))}
            </div>

            {g === 0 && (
              <motion.div
                className="relative my-12 sm:my-20 mx-auto max-w-md px-2"
                initial={{ opacity: 0, y: 30, rotate: -4 }}
                whileInView={{ opacity: 1, y: 0, rotate: -1.5 }}
                viewport={{ once: true, margin: '0px 0px -60px 0px' }}
                transition={{ type: 'spring', stiffness: 80, damping: 14 }}
              >
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-6 bg-rose-200/70 rotate-2 shadow-sm z-10" />
                <div className="bg-[#fffdf8] px-7 py-8 sm:px-10 sm:py-10 shadow-[0_10px_30px_-12px_rgba(120,53,15,0.3)] rounded-[2px] text-center">
                  <p className="font-handwriting text-2xl sm:text-3xl text-slate-700 leading-snug">"{CANDID_INTERLUDE}"</p>
                  <motion.div
                    className="mt-4 inline-block"
                    animate={{ scale: [1, 1.15, 1, 1.1, 1] }}
                    transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 0.6 }}
                  >
                    <HeartGlyph className="w-5 h-5 text-rose-400" />
                  </motion.div>
                </div>
              </motion.div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Next */}
      <motion.div
        className="relative text-center flex flex-col items-center pt-10 md:pt-16"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: EASE_OUT }}
      >
        <p className="font-serif italic text-slate-400 mb-6">Let's check the time...</p>
        <button
          onClick={onFinish}
          className="group flex items-center gap-3 px-10 py-4 bg-slate-900 text-white rounded-full shadow-xl hover:bg-slate-800 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-300"
        >
          <span className="font-sans font-medium tracking-wide">What's Next?</span>
          <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </motion.div>
    </div>
  );
};

export default CandidGallery;
