import { useRef } from 'react';
import { ClipboardPaste, Sparkles, Brain, TrendingUp } from 'lucide-react';
import TiltCard from '../components/TiltCard/TiltCard';
import GlassCard from '../components/GlassCard/GlassCard';
import { useScrollReveal } from '../hooks/useScrollReveal';

const steps = [
  {
    number: '01',
    title: 'Paste',
    description: 'Start with difficult or AI-generated content.',
    Icon: ClipboardPaste,
    color: 'text-cyan-400',
    borderColor: 'border-l-cyan-400',
  },
  {
    number: '02',
    title: 'Simplify',
    description: 'HumanLearn transforms it into clear language.',
    Icon: Sparkles,
    color: 'text-violet-400',
    borderColor: 'border-l-violet-400',
  },
  {
    number: '03',
    title: 'Understand',
    description: 'Answer questions in your own words.',
    Icon: Brain,
    color: 'text-indigo-400',
    borderColor: 'border-l-indigo-400',
  },
  {
    number: '04',
    title: 'Improve',
    description: 'Discover weak areas and what to revise.',
    Icon: TrendingUp,
    color: 'text-emerald-400',
    borderColor: 'border-l-emerald-400',
  },
];

/**
 * HowItWorksSection — Displays a 4-step interactive workflow breakdown
 * with 3D tilt cards and staggered scroll reveal animations.
 *
 * Requirements: 4.1, 4.2, 4.3, 4.4
 */
export default function HowItWorksSection() {
  const gridRef = useRef(null);

  // Staggered scroll reveal on the grid container's children
  useScrollReveal(gridRef, { stagger: 0.1, duration: 0.6 });

  return (
    <section
      id="how-it-works"
      className="py-24 px-6 relative"
    >
      <div className="max-w-4xl mx-auto">
        {/* Section heading */}
        <h2
          className="font-heading font-bold text-text-primary text-center mb-12 tracking-tight"
          style={{ fontSize: 'clamp(1.5rem, 3vw, 2.5rem)' }}
        >
          How HumanLearn works
        </h2>

        {/* Step cards grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {steps.map(({ number, title, description, Icon, color, borderColor }) => (
            <TiltCard
              key={number}
              maxTilt={8}
              scale={1.02}
              speed={300}
            >
              <GlassCard
                className={`p-6 border-l-2 ${borderColor} flex flex-col gap-3 group`}
              >
                {/* Step number */}
                <span className="text-xs font-mono text-text-muted tracking-widest">
                  {number}
                </span>

                {/* Icon and title row */}
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-6 h-6 ${color} transition-transform duration-300 group-hover:scale-110`}
                    aria-hidden="true"
                  />
                  <h3 className="text-lg font-bold text-text-primary">
                    {title}
                  </h3>
                </div>

                {/* Description */}
                <p className="text-text-muted text-sm leading-relaxed">
                  {description}
                </p>
              </GlassCard>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>
  );
}
