import { useState, useEffect } from 'react';
import { ChevronRight } from 'lucide-react';
import StrokeText from '../components/StrokeText/StrokeText';
import TiltCard from '../components/TiltCard/TiltCard';
import GlassCard from '../components/GlassCard/GlassCard';

/**
 * HeroSection — Full-viewport landing area with animated typography,
 * floating glass cards, and CTA buttons.
 *
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 13.3, 13.4
 */
export default function HeroSection({ onStartLearning, onTryExample }) {
  const [showSecondMessage, setShowSecondMessage] = useState(false);

  // Thematic message transition: "Generation is not learning." → "Understanding is."
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSecondMessage(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section
      id="hero"
      className="min-h-screen flex flex-col items-center justify-center px-6 py-20 relative overflow-hidden"
    >
      {/* Background: solid #050507 with subtle radial gradient glows */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
      >
        {/* Violet blob top-left */}
        <div className="blur-blob-purple absolute top-[10%] left-[5%] w-[400px] h-[400px] rounded-full" />
        {/* Cyan blob bottom-right */}
        <div className="blur-blob-cyan absolute bottom-[10%] right-[5%] w-[450px] h-[450px] rounded-full" />
      </div>

      <div className="relative z-10 w-full max-w-4xl text-center space-y-8">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2">
          <span className="text-3xl" role="img" aria-label="brain">
            🧠
          </span>
          <span className="text-xl font-black tracking-tight text-text-primary font-heading uppercase">
            HumanLearn
          </span>
        </div>

        {/* Main Heading */}
        <div className="space-y-4">
          <h1
            className="font-heading font-black text-text-primary leading-tight"
            style={{ fontSize: 'clamp(2rem, 5vw, 4rem)' }}
          >
            Don't just use AI.
          </h1>

          {/* StrokeText animated heading */}
          <StrokeText
            text="Understand it."
            strokeColor="#A78BFA"
            fillColor="#F8FAFC"
            strokeWidth={1.5}
            drawDuration={1.8}
            fillDelay={0.2}
            fontSize={64}
            fontWeight={800}
            className="max-w-xl mx-auto"
          />

          {/* Supporting text */}
          <p className="text-text-muted text-lg max-w-2xl mx-auto leading-relaxed">
            Turn complex AI-generated content into clear, understandable language
            — then prove you actually get it.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            type="button"
            onClick={onStartLearning}
            className="w-full sm:w-auto bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold px-8 py-4 rounded-xl border border-violet-500/20 transition-all hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] flex items-center justify-center gap-2 cursor-pointer"
          >
            Start Learning{' '}
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onTryExample}
            className="w-full sm:w-auto glass-card hover:bg-white/10 text-text-primary font-bold px-8 py-4 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            Try Example
          </button>
        </div>

        {/* Floating Glass Cards */}
        <div className="flex flex-wrap items-center justify-center gap-6 pt-8">
          <TiltCard maxTilt={8} scale={1.02} speed={300} className="animate-float-slow">
            <GlassCard className="px-6 py-4">
              <span className="text-sm font-bold tracking-widest text-violet-300 uppercase">
                Simplify
              </span>
            </GlassCard>
          </TiltCard>

          <TiltCard maxTilt={8} scale={1.02} speed={300} className="animate-float-medium">
            <GlassCard className="px-6 py-4">
              <span className="text-sm font-bold tracking-widest text-cyan-300 uppercase">
                Understand
              </span>
            </GlassCard>
          </TiltCard>

          <TiltCard maxTilt={8} scale={1.02} speed={300} className="animate-float-fast">
            <GlassCard className="px-6 py-4">
              <span className="text-sm font-bold tracking-widest text-emerald-300 uppercase">
                Improve
              </span>
            </GlassCard>
          </TiltCard>
        </div>

        {/* Thematic message with fade transition */}
        <div className="pt-6 min-h-[2rem] relative">
          <p
            className={`text-text-muted text-base md:text-lg italic transition-opacity duration-700 absolute inset-x-0 ${
              showSecondMessage ? 'opacity-0' : 'opacity-100'
            }`}
          >
            Generation is not learning.
          </p>
          <p
            className={`text-text-primary text-base md:text-lg font-semibold transition-opacity duration-700 ${
              showSecondMessage ? 'opacity-100' : 'opacity-0'
            }`}
          >
            Understanding is.
          </p>
        </div>
      </div>
    </section>
  );
}
