import React from 'react';

const variantClasses = {
  default: '',
  elevated: 'shadow-2xl border-white/10',
  highlighted:
    'border-violet-500/20 shadow-[0_4px_30px_rgba(139,92,246,0.1)]',
};

export default function GlassCard({
  variant = 'default',
  className = '',
  as: Component = 'div',
  children,
  ...props
}) {
  return (
    <Component
      className={`glass-card rounded-2xl ${variantClasses[variant] || ''} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
