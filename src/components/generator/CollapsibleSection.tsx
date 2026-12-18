import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, ChevronDown } from 'lucide-react';
import { Badge } from '../ui/Badge';

interface CollapsibleSectionProps {
  id: string;
  stepNumber: number;
  title: string;
  summary: string;
  isOpen: boolean;
  hasError?: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

export const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  id,
  stepNumber,
  title,
  summary,
  isOpen,
  hasError = false,
  onToggle,
  children,
}) => {
  return (
    <div
      id={id}
      className={`overflow-hidden card-3d ${
        hasError
          ? 'ring-2 ring-rose-400/70 dark:ring-rose-500/60'
          : ''
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-indigo-50/50 dark:hover:bg-indigo-950/40 focus-ring"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-bold shadow-sm ${
              hasError
                ? 'bg-gradient-to-br from-rose-500 to-pink-600 text-white'
                : isOpen
                ? 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-indigo-500/30'
                : 'bg-indigo-100 text-indigo-900 dark:bg-indigo-900/70 dark:text-cyan-300'
            }`}
          >
            {stepNumber}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-indigo-950 dark:text-white">
                {title}
              </span>
              {hasError ? (
                <Badge variant="rose">
                  <AlertCircle className="h-3 w-3" />
                  Action Needed
                </Badge>
              ) : (
                !isOpen && (
                  <Badge variant="emerald">
                    <CheckCircle2 className="h-3 w-3" />
                    Configured
                  </Badge>
                )
              )}
            </div>
            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-indigo-200/65">
              {summary}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold transition-all ${
            isOpen
              ? 'border border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-950/70 dark:text-indigo-200'
              : 'btn-3d-primary'
          }`}
        >
          <span>{isOpen ? 'Close' : 'Open'}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden border-t border-indigo-100/80 dark:border-indigo-500/15"
          >
            <div className="[&>section]:border-0 [&>section]:shadow-none [&>section]:rounded-none [&>section]:bg-transparent dark:[&>section]:bg-transparent">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
