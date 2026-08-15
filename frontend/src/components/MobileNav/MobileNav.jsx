import { useState } from 'react';
import { Menu, X } from 'lucide-react';

/**
 * MobileNav — Compact horizontal top navigation for mobile (<768px).
 *
 * Fixed position bar with logo, hamburger toggle, and dropdown section links.
 * Only visible below 768px (md:hidden).
 *
 * Props:
 * - sections: [{ id, label, name }] — navigation items
 * - activeSection: string — currently active section id
 * - onNavigate: (sectionId) => void — called when a section link is clicked
 *
 * Requirements: 1.5, 10.1
 */
export default function MobileNav({ sections = [], activeSection, onNavigate }) {
  const [isOpen, setIsOpen] = useState(false);

  const handleNavigate = (id) => {
    onNavigate?.(id);
    setIsOpen(false);
  };

  return (
    <div className="md:hidden fixed top-0 left-0 w-full z-50">
      {/* Top bar */}
      <div className="glass-nav flex items-center justify-between px-4 h-16 max-h-16">
        {/* Logo */}
        <span className="text-sm font-bold tracking-wide text-text-primary font-heading">
          🧠 HUMANLEARN
        </span>

        {/* Hamburger / Close button */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="p-2 rounded-lg text-text-muted hover:text-text-primary transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Dropdown menu */}
      {isOpen && (
        <nav
          className="glass-nav border-t border-white/5 mx-2 mt-1 rounded-xl overflow-hidden"
          aria-label="Mobile section navigation"
        >
          <ul className="flex flex-col py-2">
            {sections.map((section) => {
              const isActive = activeSection === section.id;
              return (
                <li key={section.id}>
                  <button
                    type="button"
                    onClick={() => handleNavigate(section.id)}
                    className={`
                      w-full text-left px-5 py-3 text-sm font-medium transition-colors duration-200
                      focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-inset
                      ${isActive
                        ? 'text-brand-primary'
                        : 'text-text-muted hover:text-text-primary'
                      }
                    `}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <span className="font-mono text-xs mr-2 opacity-60">{section.label}</span>
                    {section.name}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
