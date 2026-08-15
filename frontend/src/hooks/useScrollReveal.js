import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * useScrollReveal — Registers a GSAP ScrollTrigger reveal animation on mount.
 *
 * Elements animate into view (fade + translate + scale) when they scroll into
 * the viewport. If `stagger` is provided, children of the target element are
 * animated with staggered timing instead of the element itself.
 *
 * Respects `prefers-reduced-motion`: when enabled, the element is set to its
 * final visible state immediately with no animation.
 *
 * @param {React.RefObject} ref - Ref to the DOM element to animate
 * @param {Object} [options] - Animation configuration
 * @param {number} [options.y=30] - Vertical offset to animate from (px)
 * @param {number} [options.scale=0.95] - Starting scale factor
 * @param {number} [options.duration=0.6] - Animation duration (seconds)
 * @param {number} [options.delay=0] - Delay before animation starts (seconds)
 * @param {number} [options.stagger=0] - Stagger between children (seconds). If > 0, animates children.
 */
export function useScrollReveal(ref, options = {}) {
  const { y = 30, scale = 0.95, duration = 0.6, delay = 0, stagger = 0 } = options;
  const triggerRef = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Respect prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      // Set final state immediately — no animation
      gsap.set(stagger > 0 ? element.children : element, {
        opacity: 1,
        y: 0,
        scale: 1,
      });
      return;
    }

    const targets = stagger > 0 ? element.children : element;

    const tween = gsap.from(targets, {
      opacity: 0,
      y,
      scale,
      duration,
      delay,
      stagger: stagger > 0 ? stagger : undefined,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: element,
        start: 'top 80%',
        toggleActions: 'play none none none',
      },
    });

    // Store the ScrollTrigger instance for cleanup
    triggerRef.current = tween.scrollTrigger;

    return () => {
      if (triggerRef.current) {
        triggerRef.current.kill();
        triggerRef.current = null;
      }
    };
  }, [ref, y, scale, duration, delay, stagger]);
}
