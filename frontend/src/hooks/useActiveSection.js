import { useState, useEffect, useRef } from 'react';

/**
 * useActiveSection — Tracks which section is currently in view using IntersectionObserver.
 *
 * Observes a list of DOM elements by id and returns the id of the section
 * that most recently crossed into view (30% visible triggers active).
 *
 * @param {string[]} sectionIds - Array of DOM element ids to observe
 *   (e.g. ['hero', 'workspace-section', 'questions-section', 'score-section'])
 * @returns {string} The id of the currently active (most recently visible) section
 */
export function useActiveSection(sectionIds) {
  const [activeSection, setActiveSection] = useState(sectionIds[0] || '');
  const observerRef = useRef(null);

  useEffect(() => {
    // Clean up previous observer if it exists
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { threshold: 0.3 }
    );

    observerRef.current = observer;

    // Observe each section element by id, skipping any that don't exist yet
    for (const id of sectionIds) {
      const element = document.getElementById(id);
      if (element) {
        observer.observe(element);
      }
    }

    return () => {
      observer.disconnect();
    };
  }, [sectionIds]);

  return activeSection;
}
