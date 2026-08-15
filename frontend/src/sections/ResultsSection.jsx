import { useState } from 'react';
import { Copy, Check, CheckCircle2, Sparkles, Brain, ChevronRight, RefreshCw } from 'lucide-react';
import GlassCard from '../components/GlassCard/GlassCard';

/**
 * ResultsSection — Side-by-side comparison of original and simplified text,
 * "What Changed?" list, and CTA panel to check understanding.
 *
 * Requirements: 6.1, 6.6
 */
export default function ResultsSection({
  originalText,
  simplifiedData,
  onCheckUnderstanding,
  isGeneratingQuestions,
}) {
  const [copySuccess, setCopySuccess] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const handleCopy = async () => {
    if (!simplifiedData?.simplifiedText) return;

    try {
      await navigator.clipboard.writeText(simplifiedData.simplifiedText);
      setCopySuccess(true);
      setCopyError(false);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch {
      setCopyError(true);
      setCopySuccess(false);
      setTimeout(() => setCopyError(false), 2000);
    }
  };

  if (!simplifiedData) return null;

  return (
    <section
      id="results-section"
      className="min-h-screen flex flex-col items-center justify-center px-6 py-20"
    >
      <div className="w-full max-w-4xl mx-auto space-y-10">
        {/* Section Heading */}
        <div className="text-center space-y-3">
          <h2 className="font-heading font-bold text-text-primary">
            Now it makes sense.
          </h2>
          <p className="text-text-muted text-lg max-w-2xl mx-auto">
            Compare original complex thoughts against our friendly format.
          </p>
        </div>

        {/* Side-by-side Comparison Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Original Text Card — shown second on mobile (order-2 on mobile, order-1 on lg) */}
          <GlassCard
            variant="default"
            className="p-6 flex flex-col justify-between order-2 lg:order-1"
          >
            <div>
              <h3 className="text-xs font-black text-text-muted uppercase tracking-widest mb-4 font-heading">
                Original AI-Generated
              </h3>
              <p className="text-text-muted text-base leading-relaxed whitespace-pre-wrap font-medium">
                {originalText}
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-white/5 text-xs text-text-muted font-medium">
              Difficult to read
            </div>
          </GlassCard>

          {/* HumanLearn Version Card — shown first on mobile (order-1 on mobile, order-2 on lg) */}
          <GlassCard
            variant="highlighted"
            className="p-6 flex flex-col justify-between relative order-1 lg:order-2"
          >
            {/* Glow decoration */}
            <div className="absolute -top-10 -right-10 w-24 h-24 bg-violet-600/10 blur-xl rounded-full pointer-events-none" />

            <div>
              <h3 className="text-xs font-black text-violet-400 uppercase tracking-widest mb-4 font-heading flex justify-between items-center">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
                  HumanLearn Version
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="text-text-muted hover:text-text-primary transition-colors p-1 rounded hover:bg-white/5 cursor-pointer"
                  title="Copy simplified text"
                  aria-label="Copy simplified text to clipboard"
                >
                  {copySuccess ? (
                    <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </h3>
              <p className="text-text-primary text-lg leading-relaxed whitespace-pre-wrap font-medium">
                {simplifiedData.simplifiedText}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 className="w-3 h-3" aria-hidden="true" /> Student-friendly
              </span>
              {copySuccess && (
                <span className="text-xs text-emerald-400 font-semibold">Copied!</span>
              )}
              {copyError && (
                <span className="text-xs text-red-400 font-semibold">Could not copy</span>
              )}
            </div>
          </GlassCard>
        </div>

        {/* What Changed? Section */}
        {simplifiedData.changes && simplifiedData.changes.length > 0 && (
          <GlassCard variant="default" className="p-6 relative overflow-hidden">
            {/* Backlight */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-600/5 blur-2xl rounded-full pointer-events-none" />

            <h3 className="font-bold text-text-primary mb-4 flex items-center gap-2 text-base font-heading">
              <Sparkles className="w-5 h-5 text-cyan-400" aria-hidden="true" />
              What changed?
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {simplifiedData.changes.slice(0, 20).map((change, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all"
                >
                  <span className="mt-0.5 p-0.5 rounded-full bg-cyan-500/10 text-cyan-400 flex-shrink-0">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-slate-300 text-sm leading-relaxed font-medium">
                    {change}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>
        )}

        {/* CTA Panel: Check My Understanding */}
        <GlassCard
          variant="highlighted"
          className="p-8 text-center space-y-6 relative"
        >
          {/* Backlight decoration */}
          <div className="absolute inset-0 bg-gradient-to-br from-violet-600/5 to-transparent blur-3xl opacity-50 pointer-events-none rounded-2xl" />

          <Brain className="w-12 h-12 text-violet-400 mx-auto animate-pulse" aria-hidden="true" />

          <div className="space-y-2 max-w-xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-black text-text-primary font-heading">
              But do you actually understand it?
            </h2>
            <p className="text-text-muted text-sm sm:text-base leading-relaxed font-medium">
              Getting a simpler explanation is only the first step. Test your comprehension with a quick AI check.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={onCheckUnderstanding}
              disabled={isGeneratingQuestions}
              className="mx-auto inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:from-slate-800 disabled:to-slate-800 disabled:border-white/5 text-white px-10 py-4 rounded-xl font-bold text-base transition-all hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(139,92,246,0.4)] cursor-pointer disabled:cursor-not-allowed"
              aria-busy={isGeneratingQuestions}
            >
              {isGeneratingQuestions ? (
                <span className="flex items-center gap-2">
                  <RefreshCw className="animate-spin w-5 h-5 text-violet-300" aria-hidden="true" />
                  <span>Generating Questions...</span>
                </span>
              ) : (
                <>
                  Check My Understanding{' '}
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}
