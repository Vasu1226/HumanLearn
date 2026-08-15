import { useState, useEffect, useRef } from 'react';

/**
 * useLoadingMessages — Cycles through an array of status messages at a configurable interval.
 *
 * Useful for showing rotating feedback text during loading states
 * (e.g., "Reading your content...", "Simplifying complex ideas...").
 *
 * @param {Object} options
 * @param {string[]} options.messages - Array of strings to cycle through
 * @param {number} [options.intervalMs=3000] - Cycle interval in milliseconds
 * @param {boolean} [options.active=false] - Whether to cycle messages
 * @returns {string} The current message string
 */
export function useLoadingMessages({ messages = [], intervalMs = 3000, active = false }) {
  const [index, setIndex] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    // Reset to the first message when deactivated or messages change
    if (!active) {
      setIndex(0);
      return;
    }

    // Nothing to cycle if there are no messages
    if (messages.length === 0) {
      return;
    }

    intervalRef.current = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, intervalMs);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [active, messages.length, intervalMs]);

  // Guard against empty messages array
  if (messages.length === 0) {
    return '';
  }

  return messages[index] || messages[0];
}
