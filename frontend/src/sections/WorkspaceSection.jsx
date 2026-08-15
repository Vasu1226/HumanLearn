import { Sparkles, Trash2, ChevronRight } from 'lucide-react';
import GlassCard from '../components/GlassCard/GlassCard';
import ActionButton from '../components/ActionButton/ActionButton';
import LevelSelector from '../components/LevelSelector/LevelSelector';

const MAX_CHARS = 5000;
const CHAR_WARNING_THRESHOLD = 4500;
const MIN_NON_WHITESPACE = 10;

/**
 * WorkspaceSection — Main input area where users paste text, select level, and trigger simplification.
 *
 * Requirements: 5.1, 5.2, 5.5, 5.8, 5.9
 */
export default function WorkspaceSection({
  text,
  setText,
  level,
  setLevel,
  onSimplify,
  isSimplifying,
  onTryExample,
}) {
  const charCount = text.length;
  const nonWhitespaceCount = text.replace(/\s/g, '').length;
  const isOverWarning = charCount > CHAR_WARNING_THRESHOLD;
  const isSubmitDisabled = nonWhitespaceCount < MIN_NON_WHITESPACE;

  const handleTextChange = (e) => {
    const value = e.target.value;
    if (value.length <= MAX_CHARS) {
      setText(value);
    }
  };

  const handleClear = () => {
    setText('');
  };

  return (
    <section
      id="workspace-section"
      className="min-h-screen flex flex-col items-center justify-center px-6 py-20"
    >
      <div className="w-full max-w-4xl mx-auto space-y-8">
        {/* Section Heading */}
        <div className="text-center space-y-3">
          <h2 className="font-heading font-bold text-text-primary">
            Let's make it simple.
          </h2>
          <p className="text-text-muted text-lg max-w-2xl mx-auto">
            Paste any AI-generated or complex content below and we'll transform it into something you can actually understand.
          </p>
        </div>

        {/* Input Card */}
        <GlassCard variant="default" className="p-6 space-y-4">
          {/* Textarea */}
          <textarea
            value={text}
            onChange={handleTextChange}
            maxLength={MAX_CHARS}
            placeholder="Paste AI-generated or difficult content here..."
            rows={8}
            className="w-full bg-transparent border border-white/10 rounded-xl p-4 text-text-primary placeholder:text-text-muted/50 resize-none outline-none transition-all duration-300 focus:border-violet-500/30 focus:ring-4 focus:ring-violet-500/10"
            aria-label="Text input for content to simplify"
          />

          {/* Bottom bar: char count + utility buttons */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            {/* Character count */}
            <span
              className={`text-sm font-medium transition-colors ${
                isOverWarning ? 'text-amber-400' : 'text-text-muted'
              }`}
            >
              {charCount} / {MAX_CHARS}
            </span>

            {/* Utility buttons */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onTryExample}
                className="flex items-center gap-1.5 text-sm text-violet-400 hover:text-violet-300 transition-colors font-medium cursor-pointer"
                aria-label="Try example content"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Try Example
              </button>

              <button
                type="button"
                onClick={handleClear}
                className="flex items-center gap-1.5 text-sm text-text-muted hover:text-red-400 transition-colors font-medium cursor-pointer"
                aria-label="Clear text input"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                Clear
              </button>
            </div>
          </div>
        </GlassCard>

        {/* Level Selector */}
        <LevelSelector level={level} setLevel={setLevel} disabled={isSimplifying} />

        {/* Action Button */}
        <ActionButton
          onClick={onSimplify}
          disabled={isSubmitDisabled}
          loading={isSimplifying}
          loadingMessages={[
            'Reading your content...',
            'Simplifying complex ideas...',
            'Making it easier to understand...',
          ]}
          messageCycleMs={3000}
        >
          Make It Simple <ChevronRight className="w-5 h-5 inline-block" aria-hidden="true" />
        </ActionButton>
      </div>
    </section>
  );
}
