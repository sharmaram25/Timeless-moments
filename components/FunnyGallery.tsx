import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FUNNY_MOMENTS } from '../constants';
import { ArrowRight } from 'lucide-react';
import { InkStar } from './Doodles';

// die-cut sticker tones
const STICKER_TONES = ['#fde68a', '#fbcfe8', '#bae6fd', '#c7f9cc', '#ddd6fe', '#fed7aa'];
import FadeImage from '../lib/FadeImage';
import { EASE_OUT, columnDelay } from '../lib/motion';

interface FunnyGalleryProps {
  onFinish: () => void;
}

/** Sticker that spins and bounces whenever it is tapped. */
const Sticker: React.FC<{ emoji: string; delay: number }> = ({ emoji, delay }) => {
  const [spins, setSpins] = useState(0);
  return (
    <motion.button
      type="button"
      aria-label="Spin sticker"
      className="absolute bottom-2 right-2 select-none leading-none"
      initial={{ scale: 0, rotate: -20 }}
      whileInView={{ scale: 1, rotate: 0 }}
      viewport={{ once: true }}
      transition={{ delay, type: 'spring', stiffness: 300, damping: 14 }}
      onClick={(e) => {
        e.stopPropagation();
        setSpins((s) => s + 1);
      }}
    >
      <motion.span
        className="block"
        animate={spins ? { rotate: spins * 360, scale: [1, 1.5, 1] } : undefined}
        transition={{ rotate: { type: 'spring', stiffness: 120, damping: 12 }, scale: { duration: 0.5 } }}
      >
        <span
          className="inline-block rounded-full border-[3px] border-white px-3 py-1 font-handwriting text-lg sm:text-xl font-bold text-slate-700 whitespace-nowrap shadow-[0_3px_8px_rgba(15,23,42,0.25)]"
          style={{ background: STICKER_TONES[emoji.length % STICKER_TONES.length] }}
        >
          {emoji}
        </span>
      </motion.span>
    </motion.button>
  );
};

const FunnyGallery: React.FC<FunnyGalleryProps> = ({ onFinish }) => {
  return (
    <div className="min-h-screen w-full py-16 md:py-20 px-4 bg-[#fdfbf7] relative overflow-hidden">
      {/* Chaotic Background Elements */}
      <div className="absolute inset-0 pointer-events-none opacity-30" aria-hidden="true">
        <div className="absolute top-20 left-10 w-32 h-32 bg-yellow-200 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-40 right-20 w-40 h-40 bg-blue-200 rounded-full blur-3xl animate-float" />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-pink-200 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 opacity-50" />
      </div>

      <motion.div
        className="text-center mb-14 md:mb-16 relative z-10 px-2"
        initial={{ opacity: 0, scale: 0.85 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ type: 'spring', stiffness: 140, damping: 18 }}
      >
        <div className="inline-block relative">
          <h2 className="text-5xl md:text-7xl font-handwriting font-bold text-slate-800 mb-2 transform -rotate-2">
            The "Real" Us
          </h2>
          <motion.div
            className="absolute -right-5 -top-6 md:-right-8 md:-top-8 text-yellow-400"
            animate={{ rotate: [0, 20, -20, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
            aria-hidden="true"
          >
            <InkStar className="w-8 h-8 md:w-10 md:h-10" strokeWidth={2} />
          </motion.div>
        </div>
        <p className="text-xl font-handwriting text-rose-500 mt-4 transform rotate-1">
          (Because we can't be aesthetic all the time)
        </p>
      </motion.div>

      {/* Robust Masonry Layout */}
      <div className="mx-auto columns-1 min-[480px]:columns-2 lg:columns-3 xl:columns-4 gap-6 pb-16 md:pb-24 relative z-10 max-w-sm min-[480px]:max-w-7xl px-2">
        {FUNNY_MOMENTS.map((moment, index) => (
          <motion.div
            key={moment.id}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -40px 0px' }}
            transition={{
              type: 'spring',
              stiffness: 100,
              damping: 15,
              delay: columnDelay(index, 4, 0.06),
            }}
            className="break-inside-avoid relative mb-9 pt-3 group cursor-pointer"
            style={{ rotate: `${moment.rotation}deg` }}
            whileTap={{
              rotate: [moment.rotation, moment.rotation - 6, moment.rotation + 5, moment.rotation - 2, moment.rotation],
              transition: { duration: 0.5 },
            }}
          >
            {/* Tape Effect */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-6 bg-yellow-100/80 transform -rotate-2 shadow-sm z-20 backdrop-blur-sm" />

            <div className="bg-white p-3 shadow-lg rounded-sm border border-gray-100 group-hover:scale-105 group-hover:shadow-xl transition-[transform,box-shadow] duration-300 ease-out">
              <div className="w-full overflow-hidden bg-gray-100 relative mb-2">
                <FadeImage
                  src={moment.url}
                  alt={moment.caption}
                  className="w-full h-auto block object-cover grayscale-[0.2] group-hover:grayscale-0"
                />

                {/* Sticker Overlay — tap it! */}
                <Sticker emoji={moment.sticker} delay={0.35 + columnDelay(index, 4, 0.08)} />
              </div>

              <div className="p-2 text-center">
                <p className="font-handwriting text-xl font-bold text-slate-700 leading-none">{moment.caption}</p>
                <div className="mt-2">
                  <span className="bg-yellow-100 text-slate-600 px-2 py-1 text-sm font-handwriting font-bold rounded-sm shadow-sm inline-block transform -rotate-1">
                    {moment.comment}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div
        className="flex justify-center pb-20 relative z-20 px-2"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: EASE_OUT }}
      >
        <button
          onClick={onFinish}
          className="group relative px-6 sm:px-10 py-4 bg-white border-2 border-rose-400 text-rose-500 rounded-full shadow-[4px_4px_0px_0px_rgba(251,113,133,1)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-200"
        >
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="font-handwriting text-xl sm:text-2xl font-bold">Okay, back to romance</span>
            <ArrowRight size={20} className="shrink-0 group-hover:translate-x-1 transition-transform" />
          </div>
        </button>
      </motion.div>
    </div>
  );
};

export default FunnyGallery;
