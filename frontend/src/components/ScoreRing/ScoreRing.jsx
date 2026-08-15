import { useState, useEffect } from 'react';

/**
 * ScoreRing - Animated SVG circular progress indicator
 * Displays a score percentage with color-coded ring and count-up animation.
 *
 * @param {number} score - Score value 0-100
 * @param {number} duration - Count-up animation duration in ms (default: 1500)
 * @param {number} size - Diameter in px (default: 176)
 */
export default function ScoreRing({ score = 0, duration = 1500, size = 176 }) {
  const [animatedScore, setAnimatedScore] = useState(0);

  const strokeWidth = 8;
  const radius = size / 2 - strokeWidth;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  // Color coding based on score
  const getColor = (value) => {
    if (value >= 80) return '#10B981'; // green
    if (value >= 50) return '#F59E0B'; // amber
    return '#EF4444'; // red
  };

  const color = getColor(score);

  // Animated count-up from 0 to score
  useEffect(() => {
    if (score === 0) {
      setAnimatedScore(0);
      return;
    }

    const startTime = Date.now();
    const startValue = 0;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out for smoother animation
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startValue + (score - startValue) * eased);

      setAnimatedScore(current);

      if (progress >= 1) {
        clearInterval(interval);
      }
    }, 16); // ~60fps

    return () => clearInterval(interval);
  }, [score, duration]);

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        className="-rotate-90"
        aria-hidden="true"
      >
        {/* Background track circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.04)"
          strokeWidth={strokeWidth}
        />
        {/* Foreground progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            transition: `stroke-dashoffset ${duration}ms cubic-bezier(0.33, 1, 0.68, 1)`,
          }}
        />
      </svg>

      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="text-4xl font-bold tracking-tight"
          style={{ color }}
          aria-live="polite"
          aria-label={`Score: ${animatedScore} percent`}
        >
          {animatedScore}%
        </span>
        <span className="text-sm text-slate-400 mt-1">mastery</span>
      </div>
    </div>
  );
}
