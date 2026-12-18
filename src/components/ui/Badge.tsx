import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'navy' | 'slate' | 'emerald' | 'amber' | 'rose' | 'sky';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'slate',
  className = '',
}) => {
  const styles: Record<NonNullable<BadgeProps['variant']>, string> = {
    navy: 'bg-gradient-to-r from-indigo-50 to-violet-50 text-indigo-800 border-indigo-200/80 shadow-xs dark:from-indigo-950/80 dark:to-violet-950/80 dark:text-indigo-200 dark:border-indigo-500/30',
    slate:
      'bg-white/80 text-slate-700 border-slate-200/90 shadow-xs dark:bg-navy-900/80 dark:text-indigo-100/80 dark:border-indigo-500/20',
    emerald:
      'bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-800 border-emerald-200/80 shadow-xs dark:from-emerald-950/70 dark:to-teal-950/70 dark:text-emerald-300 dark:border-emerald-500/30',
    amber:
      'bg-gradient-to-r from-amber-50 to-orange-50 text-amber-800 border-amber-200/80 shadow-xs dark:from-amber-950/70 dark:to-orange-950/70 dark:text-amber-300 dark:border-amber-500/30',
    rose: 'bg-gradient-to-r from-rose-50 to-pink-50 text-rose-800 border-rose-200/80 shadow-xs dark:from-rose-950/70 dark:to-pink-950/70 dark:text-rose-300 dark:border-rose-500/30',
    sky: 'bg-gradient-to-r from-cyan-50 to-sky-50 text-cyan-800 border-cyan-200/80 shadow-xs dark:from-cyan-950/70 dark:to-sky-950/70 dark:text-cyan-300 dark:border-cyan-500/30',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
