import React from 'react';
import { motion } from 'framer-motion';
import { MEMORIES } from '../constants';
import { Memory } from '../types';
import { ArrowRight } from 'lucide-react';
import FadeImage from '../lib/FadeImage';
import { EASE_OUT, columnDelay } from '../lib/motion';

interface GalleryProps {
  onMemoryClick: (memory: Memory) => void;
  onFinish: () => void;
}

const Gallery: React.FC<GalleryProps> = ({ onMemoryClick, onFinish }) => {
  return (
    <div className="min-h-screen w-full py-16 md:py-20 px-4 md:px-8 max-w-[1600px] mx-auto">
      <motion.div
        className="text-center mb-12 md:mb-16"
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: EASE_OUT }}
      >
        <h2 className="text-4xl md:text-5xl font-script text-rose-800 mb-4">Our Beautiful Journey</h2>
        <p className="text-slate-500 font-sans max-w-md mx-auto px-2">
          Every picture tells a story. Here are 20 moments that make my heart skip a beat.
        </p>
      </motion.div>

      {/* Adaptive Masonry Grid */}
      <div className="columns-1 min-[480px]:columns-2 lg:columns-3 xl:columns-4 gap-6 md:gap-8 max-w-md min-[480px]:max-w-none mx-auto">
        {MEMORIES.map((memory, index) => (
          <motion.div
            key={memory.id}
            role="button"
            tabIndex={0}
            aria-label={`Open memory: ${memory.caption}`}
            className="break-inside-avoid relative cursor-pointer mb-12 md:mb-16 outline-none"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -40px 0px' }}
            transition={{ type: 'spring', stiffness: 60, damping: 16, delay: columnDelay(index, 4, 0.06) }}
            whileHover={{ scale: 1.02, zIndex: 10, transition: { type: 'spring', stiffness: 300, damping: 22 } }}
            whileTap={{ scale: 0.97, rotate: (memory.rotation ?? 0) > 0 ? -1 : 1, transition: { type: 'spring', stiffness: 400, damping: 20 } }}
            onClick={() => onMemoryClick(memory)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onMemoryClick(memory);
              }
            }}
          >
            {/* Polaroid Wrapper that expands to fit image height */}
            <div
              className="group bg-white p-3 pb-12 shadow-md rounded-sm transition-shadow duration-500 hover:shadow-2xl"
              style={{ rotate: `${memory.rotation}deg` }}
            >
              <div className="w-full overflow-hidden bg-rose-50/60 relative">
                {/* Natural aspect ratio image */}
                <FadeImage
                  src={memory.url}
                  alt={memory.caption}
                  className="w-full h-auto block object-cover sepia-[0.15] contrast-[1.05] group-hover:sepia-0 group-hover:contrast-100"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-white/10 transition-colors duration-300" />
              </div>
              <div className="absolute bottom-4 left-0 right-0 text-center px-3">
                <p className="font-script text-2xl text-gray-700 opacity-90 truncate">{memory.caption}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div
        className="mt-16 md:mt-24 text-center pb-20"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: EASE_OUT }}
      >
        <p className="font-serif italic text-slate-400 mb-8">But I can't stop looking at you...</p>
        <button
          onClick={onFinish}
          className="group flex items-center gap-2 px-8 py-3 bg-white border border-rose-200 text-rose-500 rounded-full shadow-lg hover:shadow-xl hover:bg-rose-50 transition-all duration-300 font-sans font-medium tracking-wide mx-auto hover:-translate-y-1 active:translate-y-0 active:scale-[0.98]"
        >
          <span>See My Muse</span>
          <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </motion.div>
    </div>
  );
};

export default Gallery;
