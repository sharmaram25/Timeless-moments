import type confettiType from 'canvas-confetti';

/**
 * Small, tasteful celebration helpers built on canvas-confetti.
 * The library is loaded on demand (and prefetched when the browser is idle),
 * so it never weighs on the first paint.
 */

type Confetti = typeof confettiType;
type Options = confettiType.Options;
type Shape = confettiType.Shape;

let lib: Promise<Confetti> | null = null;
export const loadConfetti = () => (lib ??= import('canvas-confetti').then((m) => m.default));

const fire = (build: (c: Confetti) => Options | Options[]) => {
  loadConfetti()
    .then((c) => {
      const o = build(c);
      (Array.isArray(o) ? o : [o]).forEach((opt) => c(opt));
    })
    .catch(() => {
      /* purely decorative — ignore */
    });
};

const HEART_PATH =
  'M167 72c19,-38 37,-56 75,-56 42,0 76,33 76,75 0,76 -76,151 -151,227 -76,-76 -151,-151 -151,-227 0,-42 33,-75 75,-75 38,0 57,18 76,56z';

let heartShape: Shape | null = null;
const heart = (c: Confetti): Shape[] => {
  if (!heartShape) {
    try {
      heartShape = c.shapeFromPath({ path: HEART_PATH });
    } catch {
      return ['circle'];
    }
  }
  return [heartShape];
};

const PINKS = ['#fb7185', '#f43f5e', '#f472b6', '#fda4af', '#e879f9'];
const BASE = { disableForReducedMotion: false, zIndex: 80 } as const;

/** Convert an element's centre into confetti's 0–1 origin space. */
export const originOf = (el?: Element | null) => {
  if (!el) return { x: 0.5, y: 0.6 };
  const r = el.getBoundingClientRect();
  return { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight };
};

/** A soft fountain of hearts from a point. */
export const heartBurst = (origin = { x: 0.5, y: 0.6 }, count = 36) =>
  fire((c) => ({
    ...BASE,
    particleCount: count,
    spread: 75,
    startVelocity: 32,
    gravity: 0.7,
    decay: 0.92,
    ticks: 220,
    scalar: 1.3,
    origin,
    colors: PINKS,
    shapes: heart(c),
    flat: true,
  }));

/** Sparkly stars — for "reveal" moments. */
export const sparkleBurst = (origin = { x: 0.5, y: 0.5 }) =>
  fire(() => ({
    ...BASE,
    particleCount: 28,
    spread: 100,
    startVelocity: 22,
    gravity: 0.5,
    decay: 0.9,
    ticks: 160,
    scalar: 0.9,
    origin,
    shapes: ['star'],
    colors: ['#fde68a', '#f9a8d4', '#c4b5fd', '#ffffff'],
  }));

/** A burst of warm gold flecks — for the finale's wax seal. */
export const goldBurst = (origin = { x: 0.5, y: 0.5 }) =>
  fire(() => ({
    ...BASE,
    particleCount: 70,
    spread: 360,
    startVelocity: 18,
    gravity: 0.35,
    decay: 0.93,
    ticks: 260,
    scalar: 0.7,
    origin,
    shapes: ['circle'],
    colors: ['#f8e3a3', '#e8c372', '#d4a64a', '#fff3c9'],
  }));
