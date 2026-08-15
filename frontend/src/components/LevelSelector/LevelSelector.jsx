import { Sparkles, GraduationCap, Code } from 'lucide-react';

const levels = [
  {
    id: 'Beginner',
    label: 'Beginner',
    icon: Sparkles,
    color: 'text-cyan-400',
    description: "Explain it like I'm completely new.",
  },
  {
    id: 'Student',
    label: 'Student',
    icon: GraduationCap,
    color: 'text-violet-400',
    description: 'Clear college-level explanation.',
  },
  {
    id: 'Technical',
    label: 'Technical',
    icon: Code,
    color: 'text-emerald-400',
    description: 'Keep important technical terms but simplify.',
  },
];

export default function LevelSelector({ level, setLevel, disabled = false }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {levels.map(({ id, label, icon: Icon, color, description }) => {
        const isSelected = level === id;

        return (
          <button
            key={id}
            type="button"
            onClick={() => setLevel(id)}
            disabled={disabled}
            aria-pressed={isSelected}
            className={`glass-card rounded-xl p-4 text-left cursor-pointer transition-all duration-200
              ${isSelected ? 'active-glow' : ''}
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02]'}
            `}
          >
            <div className="flex items-center justify-between mb-2">
              <Icon className={`w-5 h-5 ${color}`} aria-hidden="true" />
              {isSelected && (
                <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
              )}
            </div>
            <h4 className="text-sm font-semibold text-slate-50 mb-1">{label}</h4>
            <p className="text-xs text-slate-400 leading-relaxed">{description}</p>
          </button>
        );
      })}
    </div>
  );
}
