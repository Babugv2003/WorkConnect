/**
 *
 * True if the user asked their device for less animation.
 * Every animation in JS checks this first.
 *
 */

export const prefersReducedMotion = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default prefersReducedMotion;
