import React, { useRef, useEffect } from 'react';
import { useTilt } from '../../hooks/useTilt';

/**
 * TiltCard — Wrapper component that adds 3D perspective tilt on hover to its children.
 *
 * Uses the useTilt hook internally for mouse-tracking transforms.
 * Can be disabled via the `disabled` prop (also auto-disabled on mobile
 * and prefers-reduced-motion by the hook itself).
 *
 * @param {Object} props
 * @param {number} [props.maxTilt=8] - Maximum tilt rotation in degrees
 * @param {number} [props.scale=1.02] - Scale factor applied on hover
 * @param {number} [props.speed=300] - Transition duration in ms
 * @param {boolean} [props.disabled=false] - Skip tilt when true
 * @param {string} [props.className=''] - Additional CSS classes for the wrapper
 * @param {React.ReactNode} props.children - Content to wrap
 */
export default function TiltCard({
  maxTilt = 8,
  scale = 1.02,
  speed = 300,
  disabled = false,
  className = '',
  children,
}) {
  const ref = useRef(null);
  const nullRef = useRef(null);

  // Always call the hook (rules of hooks) but pass a dummy ref when disabled.
  // The hook checks `ref.current` and exits early if it's null.
  useTilt(disabled ? nullRef : ref, { maxTilt, speed, scale });

  // Reset transform styles when becoming disabled
  useEffect(() => {
    if (disabled && ref.current) {
      ref.current.style.transform = '';
      ref.current.style.transition = '';
    }
  }, [disabled]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
