import { ChevronLeft, ChevronRight } from 'lucide-react';
import GlassCard from '../components/GlassCard/GlassCard';
import ActionButton from '../components/ActionButton/ActionButton';

/**
 * QuestionsSection — Carousel-based question/answer interface.
 * Displays questions one at a time with navigation, progress tracking,
 * and answer textareas that preserve content across navigation.
 *
 * Requirements: 7.4, 7.5
 */
export default function QuestionsSection({
  questions,
  answers,
  setAnswers,
  currentIndex,
  setCurrentIndex,
  onSubmit,
  isEvaluating,
}) {
  const total = questions.length;
  const currentQuestion = questions[currentIndex];

  const handleAnswerChange = (e) => {
    const value = e.target.value;
    if (value.length <= 1000) {
      const updated = [...answers];
      updated[currentIndex] = value;
      setAnswers(updated);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < total - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  // Submit disabled when any answer is empty or whitespace only
  const isSubmitDisabled = answers.some(
    (answer) => !answer || answer.trim().length === 0
  );

  // Format index for display: "01", "02", "03"
  const formatNum = (n) => String(n).padStart(2, '0');

  // Progress bar width percentage
  const progressPercent = ((currentIndex + 1) / total) * 100;

  return (
    <section
      id="questions-section"
      className="min-h-screen flex flex-col items-center justify-center px-6 py-20"
    >
      <div className="w-full max-w-4xl mx-auto space-y-8">
        {/* Section Heading */}
        <div className="text-center space-y-3">
          <h2 className="font-heading font-bold text-text-primary">
            Show what you know
          </h2>
          <p className="text-text-muted text-lg max-w-2xl mx-auto">
            Answer these 3 questions in your own words.
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-text-muted">
              {formatNum(currentIndex + 1)} / {formatNum(total)}
            </span>
          </div>
          <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Question Carousel Card */}
        <GlassCard variant="default" className="p-8 space-y-6">
          {/* Question Badge */}
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-violet-400 bg-violet-500/10 px-3 py-1 rounded-full">
            Question {formatNum(currentIndex + 1)}
          </span>

          {/* Question Text */}
          <p className="text-xl font-bold text-text-primary leading-relaxed">
            {currentQuestion}
          </p>

          {/* Answer Textarea */}
          <textarea
            value={answers[currentIndex] || ''}
            onChange={handleAnswerChange}
            maxLength={1000}
            placeholder="Type your answer in your own words..."
            rows={5}
            className="w-full bg-transparent border border-white/10 rounded-xl p-4 text-text-primary placeholder:text-text-muted/50 resize-none outline-none transition-all duration-300 focus:border-violet-500/30 focus:ring-4 focus:ring-violet-500/10"
            aria-label={`Answer for question ${currentIndex + 1}`}
          />

          {/* Navigation: Previous / Dots / Next */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              className="flex items-center gap-1.5 text-sm font-medium text-text-muted hover:text-text-primary transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Previous question"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              Previous
            </button>

            {/* Dot Indicators */}
            <div className="flex items-center gap-2" aria-label="Question progress">
              {questions.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-200 cursor-pointer ${
                    idx === currentIndex
                      ? 'bg-violet-500 scale-125'
                      : 'bg-white/20 hover:bg-white/40'
                  }`}
                  aria-label={`Go to question ${idx + 1}`}
                  aria-current={idx === currentIndex ? 'step' : undefined}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              disabled={currentIndex === total - 1}
              className="flex items-center gap-1.5 text-sm font-medium text-text-muted hover:text-text-primary transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Next question"
            >
              Next
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </GlassCard>

        {/* Submit Button */}
        <ActionButton
          onClick={onSubmit}
          disabled={isSubmitDisabled}
          loading={isEvaluating}
          loadingMessages={[
            'Analyzing your understanding...',
            'Reviewing your answers...',
            'Preparing your feedback...',
          ]}
          messageCycleMs={3000}
        >
          Check My Understanding <ChevronRight className="w-5 h-5 inline-block" aria-hidden="true" />
        </ActionButton>
      </div>
    </section>
  );
}
