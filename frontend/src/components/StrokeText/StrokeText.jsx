import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

/**
 * StrokeText — GSAP-powered SVG text component with animated stroke drawing and fill transition.
 * Uses strokeDashoffset technique on a <text> element for a premium stroke-draw effect.
 */
export default function StrokeText({
  text = '',
  strokeColor = '#A78BFA',
  fillColor = '#F8FAFC',
  strokeWidth = 2,
  drawDuration = 2,
  fillDelay = 0.3,
  stagger = 0.05,
  fillMode = 'fade',
  fontSize = 64,
  fontWeight = 800,
  className = '',
}) {
  const textRef = useRef(null);
  const svgRef = useRef(null);
  const [viewBox, setViewBox] = useState('0 0 600 80');

  useEffect(() => {
    const textEl = textRef.current;
    if (!textEl) return;

    // Measure text to set a responsive viewBox
    const length = textEl.getComputedTextLength();
    const padding = strokeWidth * 2;
    const width = Math.ceil(length + padding * 2);
    const height = Math.ceil(fontSize * 1.3);
    setViewBox(`0 0 ${width} ${height}`);

    // Check reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      // Show final state immediately — no animation
      gsap.set(textEl, {
        strokeDasharray: 'none',
        strokeDashoffset: 0,
        fillOpacity: fillMode === 'fade' ? 1 : 0,
      });
      return;
    }

    // Set initial stroke-dash state
    const pathLength = length || 1000;
    gsap.set(textEl, {
      strokeDasharray: pathLength,
      strokeDashoffset: pathLength,
      fillOpacity: 0,
    });

    // Animate stroke draw, then fill
    const tl = gsap.timeline();

    tl.to(textEl, {
      strokeDashoffset: 0,
      duration: drawDuration,
      ease: 'power2.inOut',
    });

    if (fillMode === 'fade') {
      tl.to(
        textEl,
        {
          fillOpacity: 1,
          duration: 0.4,
          ease: 'power2.out',
        },
        `>+${fillDelay}`
      );
    }

    return () => {
      tl.kill();
    };
  }, [text, strokeColor, fillColor, strokeWidth, drawDuration, fillDelay, stagger, fillMode, fontSize]);

  return (
    <svg
      ref={svgRef}
      viewBox={viewBox}
      width="100%"
      className={className}
      aria-label={text}
      role="img"
      style={{ overflow: 'visible' }}
    >
      <text
        ref={textRef}
        x="50%"
        y="70%"
        textAnchor="middle"
        dominantBaseline="middle"
        style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: `${fontSize}px`,
          fontWeight,
          fill: fillColor,
          fillOpacity: 0,
          stroke: strokeColor,
          strokeWidth: `${strokeWidth}px`,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }}
      >
        {text}
      </text>
    </svg>
  );
}
