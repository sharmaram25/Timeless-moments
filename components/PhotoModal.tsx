import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { Memory } from '../types';
import { MEMORIES } from '../constants';
import { EASE_OUT, preloadImage, useScrollLock } from '../lib/motion';

interface PhotoModalProps {
  memory: Memory | null;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
}

const imageVariants: Variants = {
  enter: (dir: number) => ({ opacity: 0, scale: 1.06, x: dir * 40 }),
  center: { opacity: 1, scale: 1, x: 0, transition: { duration: 0.7, ease: EASE_OUT } },
  exit: (dir: number) => ({ opacity: 0, scale: 1.02, x: dir * -30, transition: { duration: 0.5, ease: EASE_OUT } }),
};

const contentVariants: Variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 20 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.45, delay: 0.1, ease: EASE_OUT } },
  exit: (dir: number) => ({ opacity: 0, x: dir * -12, transition: { duration: 0.2, ease: 'easeIn' } }),
};

const navBtn =
  'flex items-center justify-center rounded-full text-white/90 hover:text-white bg-black/25 hover:bg-black/40 backdrop-blur-sm transition-colors';

const PhotoModal: React.FC<PhotoModalProps> = ({ memory, onClose, onNext, onPrev }) => {
  const [direction, setDirection] = useState(1);

  // Keep the last memory around so the exit animation has something to render
  const lastMemory = useRef<Memory | null>(memory);
  if (memory) lastMemory.current = memory;
  const shown = memory ?? lastMemory.current;

  const isOpen = memory !== null;
  useScrollLock(isOpen);

  const goNext = useCallback(() => {
    setDirection(1);
    onNext();
  }, [onNext]);

  const goPrev = useCallback(() => {
    setDirection(-1);
    onPrev();
  }, [onPrev]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, goNext, goPrev]);

  const index = shown ? MEMORIES.findIndex((m) => m.id === shown.id) : -1;

  // Preload neighbours so swiping feels instant
  useEffect(() => {
    if (!isOpen || index < 0) return;
    preloadImage(MEMORIES[(index + 1) % MEMORIES.length].url);
    preloadImage(MEMORIES[(index - 1 + MEMORIES.length) % MEMORIES.length].url);
  }, [isOpen, index]);

  return (
    <AnimatePresence>
      {isOpen && shown && (
        <motion.div
          key="photo-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.35 } }}
          exit={{ opacity: 0, transition: { duration: 0.35, delay: 0.05 } }}
          role="dialog"
          aria-modal="true"
          aria-label={shown.caption}
        >
          {/* Backdrop with Blur */}
          <div className="absolute inset-0 bg-rose-950/60 backdrop-blur-md" onClick={onClose} />

          {/* Close Button */}
          <button
            onClick={onClose}
            aria-label="Close"
            className={`absolute top-4 right-4 sm:top-6 sm:right-6 lg:top-8 lg:right-8 z-50 p-2 ${navBtn}`}
          >
            <X size={26} />
          </button>

          {/* Navigation Buttons (Desktop) */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Previous memory"
            className={`hidden md:flex absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 p-2 lg:p-3 z-50 ${navBtn}`}
          >
            <ChevronLeft size={36} />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="Next memory"
            className={`hidden md:flex absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 p-2 lg:p-3 z-50 ${navBtn}`}
          >
            <ChevronRight size={36} />
          </button>

          {/* Main Content Card */}
          <motion.div
            className="relative w-full max-w-6xl md:w-[calc(100%-7rem)] lg:w-[calc(100%-10rem)] max-h-[calc(100svh-1.5rem)] sm:max-h-[calc(100svh-3rem)] md:h-[min(600px,calc(100svh-5rem))] flex flex-col md:flex-row bg-white/90 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl z-40"
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: 16, transition: { duration: 0.3, ease: 'easeIn' } }}
            transition={{ type: 'spring', damping: 26, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.12}
            dragSnapToOrigin
            onDragEnd={(_, { offset, velocity }) => {
              if (offset.x < -60 || velocity.x < -500) goNext();
              else if (offset.x > 60 || velocity.x > 500) goPrev();
            }}
          >
            {/* Image Section */}
            <div className="w-full md:w-3/5 h-[40svh] min-h-[180px] md:min-h-0 md:h-full shrink-0 bg-rose-50 relative overflow-hidden">
              <AnimatePresence initial={false} custom={direction}>
                <motion.img
                  key={`img-${shown.id}`}
                  src={shown.url}
                  alt={shown.caption}
                  draggable={false}
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover select-none"
                  custom={direction}
                  variants={imageVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  style={{ willChange: 'transform, opacity' }}
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-60 pointer-events-none" />
            </div>

            {/* Poetry/Content Section */}
            <div className="w-full md:w-2/5 flex-1 min-h-0 md:h-full relative overflow-y-auto overscroll-contain no-scrollbar">
              {/* Decorative Background for text area */}
              <div className="absolute inset-0 bg-gradient-to-br from-rose-50/50 via-white to-purple-50/50 pointer-events-none" />

              <div className="relative z-10 min-h-full flex flex-col justify-center p-6 sm:p-8 md:p-10 lg:p-12">
                <AnimatePresence mode="wait" initial={false} custom={direction}>
                  <motion.div
                    key={`content-${shown.id}`}
                    custom={direction}
                    variants={contentVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                  >
                    <div className="flex items-center gap-3 mb-5 md:mb-6">
                      <span className="flex items-center justify-center w-8 h-8 shrink-0 rounded-full bg-rose-100 text-rose-600 text-xs font-bold shadow-inner">
                        {shown.id}
                      </span>
                      <div className="h-px flex-1 bg-rose-200/50" />
                      <span className="text-xs font-sans font-medium text-rose-400 uppercase tracking-widest text-right">
                        {shown.date}
                      </span>
                    </div>

                    <h3 className="text-3xl lg:text-4xl font-script text-rose-900 mb-5 md:mb-6 leading-tight">{shown.caption}</h3>

                    <div className="relative pl-5 md:pl-6 border-l-2 border-rose-300">
                      <Quote className="absolute -left-2 -top-2 w-4 h-4 text-rose-400 bg-white" />
                      <p className="font-serif text-lg lg:text-xl text-slate-700 leading-relaxed italic whitespace-pre-line">
                        {shown.poetry}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-8 md:mt-10 flex justify-between items-center text-rose-300 text-sm font-sans">
                  <span className="hidden md:inline">Use arrow keys</span>
                  <span className="md:hidden">Swipe to navigate</span>

                  {/* Compact nav for touch screens */}
                  <div className="flex items-center gap-1 md:gap-2">
                    <button
                      onClick={goPrev}
                      aria-label="Previous memory"
                      className="md:hidden p-2 -m-1 rounded-full text-rose-400 active:bg-rose-100 transition-colors"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <span className="tabular-nums text-rose-400/80 text-xs tracking-widest">
                      {index + 1} / {MEMORIES.length}
                    </span>
                    <button
                      onClick={goNext}
                      aria-label="Next memory"
                      className="md:hidden p-2 -m-1 rounded-full text-rose-400 active:bg-rose-100 transition-colors"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PhotoModal;
