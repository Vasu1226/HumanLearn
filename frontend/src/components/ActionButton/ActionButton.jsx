import { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';

/**
 * ActionButton — Primary CTA button with loading states and cycling messages.
 *
 * When loading, displays a spinning RefreshCw icon alongside messages that
 * cycle at the configured interval. The button is disabled during loading
 * to prevent duplicate submissions.
 */
export default function ActionButton({
  onClick,
  disabled = false,
  loading = false,
  loadingMessages = [],
  messageCycleMs = 3000,
  children,
  className = '',
}) {
  const [messageIndex, setMessageIndex] = useState(0);

  // Cycle through loading messages while in loading state
  useEffect(() => {
    if (!loading || loadingMessages.length === 0) {
      setMessageIndex(0);
      return;
    }

    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % loadingMessages.length);
    }, messageCycleMs);

    return () => clearInterval(interval);
  }, [loading, loadingMessages, messageCycleMs]);

  const isDisabled = disabled || loading;

  const baseClasses =
    'w-full p-5 rounded-2xl font-bold text-lg text-white transition-all duration-300 flex items-center justify-center gap-3 cursor-pointer';

  const stateClasses = isDisabled
    ? 'bg-gradient-to-r from-slate-800 to-slate-800 border border-white/5 cursor-not-allowed opacity-70'
    : 'bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-600 hover:scale-[1.02] hover:shadow-lg hover:shadow-violet-500/20 active:scale-[0.98]';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isDisabled}
      className={`${baseClasses} ${stateClasses} ${className}`}
      aria-busy={loading}
    >
      {loading ? (
        <>
          <RefreshCw className="w-5 h-5 animate-spin" aria-hidden="true" />
          <span>{loadingMessages[messageIndex] || 'Loading...'}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
