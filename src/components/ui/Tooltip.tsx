import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface TooltipProps {
  text: string;
}

export const Tooltip: React.FC<TooltipProps> = ({ text }) => {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-label={text}
        className="ml-1.5 inline-flex items-center text-slate-400 hover:text-navy-700 dark:text-slate-500 dark:hover:text-sky-300 focus-ring rounded-full"
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 z-40 mb-2 w-60 -translate-x-1/2 rounded-lg bg-navy-900 px-3 py-2 text-xs font-normal leading-relaxed text-white shadow-lg dark:bg-slate-800 dark:border dark:border-slate-700 pointer-events-none"
        >
          {text}
        </span>
      )}
    </span>
  );
};
