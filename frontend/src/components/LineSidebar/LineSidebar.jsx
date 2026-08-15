 import { useRef, useEffect, useState, useCallback } from 'react';

/**
 * LineSidebar — Fixed vertical navigation with animated active marker.
 *
 * Displays numbered nav items on the left side of the viewport (hidden below 768px).
 * Highlights the active section with a purple marker that animates between items.
 * Applies proximity-based horizontal shift when cursor is near nav items.
 *
 * Props:
 * - sections: [{ id, label, name }] — nav items
 * - activeSection: string — currently active section id
 * - onNavigate: (sectionId) => void — called on click
 *
 * Requirements: 1.1, 1.2, 1.3, 1.4, 1.6
 */
export default function LineSidebar({ sections = [], activeSection, onNavigate }) {
  const navRef = useRef(null);
  const itemRefs = useRef({});
  const [markerStyle, setMarkerStyle] = useState({ top: 0, opacity: 0 });
  const [itemTransforms, setItemTransforms] = useState({});

  // Refs for proximity interaction
  const mousePos = useRef({ x: 0, y: 0 });
  const rafId = useRef(null);

  // Update active marker position when activeSection changes
  useEffect(() => {
    const activeItem = itemRefs.current[activeSection];
    if (activeItem && navRef.current) {
      const navRect = navRef.current.getBoundingClientRect();
      const itemRect = activeItem.getBoundingClientRect();
      const top = itemRect.top - navRect.top + itemRect.height / 2 - 10; // center the 20px marker
      setMarkerStyle({ top, opacity: 1 });
    }
  }, [activeSection]);

  // Proximity-based cursor interaction — shifts items toward cursor when nearby
  const updateProximity = useCallback(() => {
    const transforms = {};
    const { x, y } = mousePos.current;

    for (const sectionId of Object.keys(itemRefs.current)) {
      const el = itemRefs.current[sectionId];
      if (!el) continue;

      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);

      if (distance < 120) {
        const lerp = 1 - distance / 120;
        transforms[sectionId] = lerp * 12;
      } else {
        transforms[sectionId] = 0;
      }
    }

    setItemTransforms(transforms);
    rafId.current = null;
  }, []);

  useEffect(() => {
    // Only apply proximity interaction on desktop
    const mql = window.matchMedia('(min-width: 768px)');
    if (!mql.matches) return;

    const handleMouseMove = (e) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
      if (!rafId.current) {
        rafId.current = requestAnimationFrame(updateProximity);
      }
    };

    document.addEventListener('mousemove', handleMouseMove);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      if (rafId.current) {
        cancelAnimationFrame(rafId.current);
        rafId.current = null;
      }
    };
  }, [updateProximity]);

  return (
    <nav
      ref={navRef}
      className="fixed left-6 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col gap-5"
      aria-label="Section navigation"
    >
      {/* Active marker — purple line indicator */}
      <div
        className="absolute -left-3 w-0.5 h-5 rounded-full bg-brand-primary transition-all duration-300 ease-out"
        style={{ top: `${markerStyle.top}px`, opacity: markerStyle.opacity }}
        aria-hidden="true"
      />

      {sections.map((section) => {
        const isActive = activeSection === section.id;
        const translateX = itemTransforms[section.id] || 0;
        return (
          <button
            key={section.id}
            ref={(el) => { itemRefs.current[section.id] = el; }}
            type="button"
            onClick={() => onNavigate?.(section.id)}
            className={`
              flex flex-col items-start text-left cursor-pointer transition-colors duration-200
              focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base rounded
              ${isActive ? 'text-white' : 'text-slate-500 hover:text-slate-300'}
            `}
            style={{
              transform: `translateX(${translateX}px)`,
              transition: 'transform 200ms ease-out',
            }}
            aria-label={`Navigate to ${section.name}`}
            aria-current={isActive ? 'true' : undefined}
          >
            <span className="text-xs font-mono font-bold tracking-wider">{section.label}</span>
            <span className="text-sm font-medium">{section.name}</span>
          </button>
        );
      })}
    </nav>
  );
}
