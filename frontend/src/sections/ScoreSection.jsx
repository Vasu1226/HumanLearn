import { CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';
import GlassCard from '../components/GlassCard/GlassCard';
import ScoreRing from '../components/ScoreRing/ScoreRing';

/**
 * ScoreSection — Displays evaluation results including score ring, strengths,
 * weak areas, recommendation, and a read-only simplified text reference.
 *
 * Requirements addressed: 8.3, 8.4, 8.5, 8.7
 */
export default function ScoreSection({ scoreData, simplifiedText, onStartOver }) {
  if (!scoreData) return null;

  const { score, strengths = [], weakAreas = [], recommendation } = scoreData;

  return (
    <section
      id="score-section"
      className="min-h-screen flex flex-col items-center justify-center px-6 py-20"
    >
      <div className="w-full max-w-4xl mx-auto space-y-8">
        {/* Section Heading */}
        <div className="text-center space-y-3">
          <h2 className="font-heading font-bold text-text-primary">
            Your understanding
          </h2>
          <p className="text-text-muted text-lg max-w-2xl mx-auto">
            Here's how well you grasped the simplified content.
          </p>
        </div>

        {/* Main Results Card */}
        <GlassCard variant="elevated" className="overflow-hidden">
          {/* Gradient stripe */}
          <div className="h-1.5 bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500" />

          <div className="p-8 space-y-8">
            {/* Score Ring Area */}
            <div className="flex flex-col items-center space-y-3">
              <span className="text-sm font-medium text-text-muted uppercase tracking-wider">
                Understanding Score
              </span>
              <ScoreRing score={score} />
            </div>

            {/* Two-column: Strengths and Weak Areas */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Strong Areas */}
              <div className="rounded-xl p-5 bg-emerald-950/20 border border-emerald-500/20">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                  <h3 className="font-heading font-semibold text-emerald-300 text-sm uppercase tracking-wide">
                    Strong Areas
                  </h3>
                </div>
                <ul className="space-y-2.5">
                  {strengths.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-text-primary text-sm">
                      <span className="mt-1.5 w-2 h-2 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Needs Improvement */}
              <div className="rounded-xl p-5 bg-amber-950/20 border border-amber-500/20">
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle className="w-5 h-5 text-amber-400" aria-hidden="true" />
                  <h3 className="font-heading font-semibold text-amber-300 text-sm uppercase tracking-wide">
                    Needs Improvement
                  </h3>
                </div>
                <ul className="space-y-2.5">
                  {weakAreas.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-text-primary text-sm">
                      <span className="mt-1.5 w-2 h-2 rounded-full bg-amber-400 shrink-0" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Recommendation */}
            {recommendation && (
              <div className="rounded-xl p-5 bg-indigo-950/20 border border-indigo-500/20">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5 text-indigo-400" aria-hidden="true" />
                  <h3 className="font-heading font-semibold text-indigo-300 text-sm uppercase tracking-wide">
                    Recommendation
                  </h3>
                </div>
                <p className="text-text-primary text-sm leading-relaxed">
                  {recommendation}
                </p>
              </div>
            )}

            {/* Start Over Button */}
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={onStartOver}
                className="px-6 py-2.5 rounded-xl border border-white/10 text-text-muted text-sm font-medium hover:border-violet-500/30 hover:text-text-primary transition-all duration-200 cursor-pointer"
                aria-label="Start over with new content"
              >
                Start Over
              </button>
            </div>
          </div>
        </GlassCard>

        {/* Simplified Text Reference */}
        {simplifiedText && (
          <GlassCard variant="default" className="p-6 space-y-3">
            <h3 className="font-heading font-semibold text-text-muted text-sm uppercase tracking-wide">
              Simplified Text Reference
            </h3>
            <p className="text-text-primary text-sm leading-relaxed whitespace-pre-wrap">
              {simplifiedText}
            </p>
          </GlassCard>
        )}
      </div>
    </section>
  );
}
