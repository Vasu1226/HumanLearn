import { useEffect, useRef } from 'react';

/**
 * useTilt — Adds a 3D perspective tilt effect on hover to the referenced element.
 *
 * Tracks mouse position relative to the element center and applies CSS
 * perspective transforms for a premium card interaction feel.
 *
 * Automatically disables on mobile (<768px) and when the user has
 * prefers-reduced-motion enabled.
 *
 * @param {React.RefObject} ref - React ref pointing to the target DOM element
 * @param {Object} [options]
 * @param {number} [options.maxTilt=8] - Maximum tilt rotation in degrees
 * @param {number} [options.speed=300] - Transition duration in milliseconds
 * @param {number} [options.scale=1.02] - Scale factor applied on hover
 */
export function useTilt(ref, { maxTilt = 8, speed = 300, scale = 1.02 } = {}) {
  const isDisabled = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Media queries to disable tilt on mobile and when reduced motion is preferred
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    function checkDisabled() {
      isDisabled.current = mobileQuery.matches || motionQuery.matches;
      // Reset transform if we become disabled
      if (isDisabled.current) {
        el.style.transform = '';
        el.style.transition = '';
      }
    }

    checkDisabled();

    function handleMouseMove(e) {
      if (isDisabled.current) return;

      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const halfWidth = rect.width / 2;
      const halfHeight = rect.height / 2;

      const x = e.clientX;
      const y = e.clientY;

      const rotateX = ((y - centerY) / halfHeight) * maxTilt * -1;
      const rotateY = ((x - centerX) / halfWidth) * maxTilt;

      el.style.transition = `transform ${speed}ms ease-out`;
      el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`;
    }

    function handleMouseLeave() {
      if (isDisabled.current) return;

      el.style.transition = `transform ${speed}ms ease-out`;
      el.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)`;
    }

    // Listen for media query changes
    mobileQuery.addEventListener('change', checkDisabled);
    motionQuery.addEventListener('change', checkDisabled);

    // Attach mouse listeners to the element
    el.addEventListener('mousemove', handleMouseMove);
    el.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      mobileQuery.removeEventListener('change', checkDisabled);
      motionQuery.removeEventListener('change', checkDisabled);
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('mouseleave', handleMouseLeave);
      // Reset styles on cleanup
      el.style.transform = '';
      el.style.transition = '';
    };
  }, [ref, maxTilt, speed, scale]);
}
