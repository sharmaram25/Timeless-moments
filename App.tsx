import React, { useState, useCallback, useEffect, lazy, Suspense } from 'react';
import { AnimatePresence, MotionConfig, motion, Transition } from 'framer-motion';
import { Memory, PageState } from './types';
import { MEMORIES } from './constants';
import { EASE_OUT } from './lib/motion';
import Hero from './components/Hero';
import FloatingParticles from './components/FloatingParticles';
import LoveShower from './components/LoveShower';
import ClickEffects from './components/ClickEffects';
import { loadConfetti } from './lib/celebrate';

// Only the cover page ships up front. Every later page is its own chunk,
// prefetched quietly while the cover is on screen so page turns stay instant.
const loaders = {
  gallery: () => import('./components/Gallery'),
  modal: () => import('./components/PhotoModal'),
  candids: () => import('./components/CandidGallery'),
  fun: () => import('./components/FunSection'),
  funny: () => import('./components/FunnyGallery'),
  notes: () => import('./components/LoveNotes'),
  ending: () => import('./components/Ending'),
};
const Gallery = lazy(loaders.gallery);
const PhotoModal = lazy(loaders.modal);
const CandidGallery = lazy(loaders.candids);
const FunSection = lazy(loaders.fun);
const FunnyGallery = lazy(loaders.funny);
const LoveNotes = lazy(loaders.notes);
const Ending = lazy(loaders.ending);

const prefetchEverything = () => {
  Object.values(loaders).forEach((load) => load().catch(() => {}));
  loadConfetti().catch(() => {});
};

// What the browser tab says on each page of the book
const TAB_TITLES: Record<PageState, string> = {
  [PageState.HERO]: 'Timeless · a little book of us',
  [PageState.GALLERY]: 'Our Beautiful Journey · Timeless',
  [PageState.CANDIDS]: 'Just You · Timeless',
  [PageState.FUN_SECTION]: 'Us, by the numbers · Timeless',
  [PageState.FUNNY_GALLERY]: 'The "Real" Us · Timeless',
  [PageState.NOTES]: 'Letters of Love · Timeless',
  [PageState.ENDING]: 'Humari Kahani · Timeless',
};
const AWAY_TITLE = 'come back, I miss you ♡';

// Enter softly, leave a touch quicker — so pages blend rather than wait on each other.
const pageTransition: Transition = { duration: 0.8, ease: EASE_OUT };
const exitTransition: Transition = { duration: 0.5, ease: [0.4, 0, 1, 1] };

const App: React.FC = () => {
  const [page, setPage] = useState<PageState>(PageState.HERO);
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);

  // Tab title follows the page — and misses you when you switch away
  useEffect(() => {
    const update = () => {
      document.title = document.hidden ? AWAY_TITLE : TAB_TITLES[page];
    };
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, [page]);

  // Prefetch the rest of the book once the cover has settled
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const t = window.setTimeout(() => {
      if (w.requestIdleCallback) w.requestIdleCallback(prefetchEverything, { timeout: 3000 });
      else prefetchEverything();
    }, 3500);
    return () => window.clearTimeout(t);
  }, []);

  // Scroll to top only once the old page has fully faded out,
  // so it never visibly jumps mid-transition.
  const handleExitComplete = useCallback(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleNextMemory = useCallback(() => {
    setSelectedMemory((current) => {
      if (!current) return current;
      const i = MEMORIES.findIndex((m) => m.id === current.id);
      return MEMORIES[(i + 1) % MEMORIES.length];
    });
  }, []);

  const handlePrevMemory = useCallback(() => {
    setSelectedMemory((current) => {
      if (!current) return current;
      const i = MEMORIES.findIndex((m) => m.id === current.id);
      return MEMORIES[(i - 1 + MEMORIES.length) % MEMORIES.length];
    });
  }, []);

  const closeMemory = useCallback(() => setSelectedMemory(null), []);

  // Always animate, even if the OS asks for reduced motion — this is a
  // personal, animation-first experience.
  return (
    <MotionConfig reducedMotion="never">
      <div className="relative min-h-screen font-sans text-slate-800 selection:bg-rose-200 selection:text-rose-900 overflow-x-hidden">
        {/* Animated pastel mesh on its own fixed layer (cheap to animate) */}
        <div className="bg-animated-mesh" aria-hidden="true" />

        {/* Global Interactive Elements */}
        <LoveShower tone={page === PageState.ENDING ? 'dark' : 'light'} />
        <ClickEffects />

        {/* Ambient Background - Persistent across all pages except Ending */}
        {page !== PageState.ENDING && <FloatingParticles />}

        <AnimatePresence mode="wait" onExitComplete={handleExitComplete}>
          {page === PageState.HERO && (
            <Hero key="hero" onStart={() => setPage(PageState.GALLERY)} />
          )}

          {page === PageState.GALLERY && (
            <motion.div
              key="gallery"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0, transition: pageTransition }}
              exit={{ opacity: 0, x: -60, transition: exitTransition }}
            >
              <Suspense fallback={null}>
                <Gallery onMemoryClick={setSelectedMemory} onFinish={() => setPage(PageState.CANDIDS)} />
              </Suspense>
            </motion.div>
          )}

          {page === PageState.CANDIDS && (
            <motion.div
              key="candids"
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0, transition: pageTransition }}
              exit={{ opacity: 0, y: -40, transition: exitTransition }}
            >
              <Suspense fallback={null}>
                <CandidGallery onFinish={() => setPage(PageState.FUN_SECTION)} />
              </Suspense>
            </motion.div>
          )}

          {page === PageState.FUN_SECTION && (
            <motion.div
              key="fun-section"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1, transition: pageTransition }}
              exit={{ opacity: 0, y: -40, transition: exitTransition }}
            >
              <Suspense fallback={null}>
                <FunSection onFinish={() => setPage(PageState.FUNNY_GALLERY)} />
              </Suspense>
            </motion.div>
          )}

          {page === PageState.FUNNY_GALLERY && (
            <motion.div
              key="funny"
              initial={{ opacity: 0, rotate: 1.5, y: 20 }}
              animate={{ opacity: 1, rotate: 0, y: 0, transition: pageTransition }}
              exit={{ opacity: 0, x: -60, transition: exitTransition }}
            >
              <Suspense fallback={null}>
                <FunnyGallery onFinish={() => setPage(PageState.NOTES)} />
              </Suspense>
            </motion.div>
          )}

          {page === PageState.NOTES && (
            <motion.div
              key="notes"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0, transition: pageTransition }}
              exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.7, ease: EASE_OUT } }}
            >
              <Suspense fallback={null}>
                <LoveNotes onFinish={() => setPage(PageState.ENDING)} />
              </Suspense>
            </motion.div>
          )}

          {page === PageState.ENDING && (
            <Suspense key="ending" fallback={null}>
              <Ending onRestart={() => setPage(PageState.HERO)} />
            </Suspense>
          )}
        </AnimatePresence>

        {page !== PageState.HERO && (
          <Suspense fallback={null}>
            <PhotoModal memory={selectedMemory} onClose={closeMemory} onNext={handleNextMemory} onPrev={handlePrevMemory} />
          </Suspense>
        )}
      </div>
    </MotionConfig>
  );
};

export default App;
