import React from 'react';
import { motion } from 'framer-motion';
import { Menu, Moon, PanelLeftOpen, Save, Sun } from 'lucide-react';
import { ActiveNavSection } from '../../types/exam';

interface HeaderProps {
  activeSection: ActiveNavSection;
  theme: 'light' | 'dark';
  desktopSidebarOpen: boolean;
  onOpenDesktopSidebar: () => void;
  onToggleTheme: () => void;
  onOpenMobileNav: () => void;
  onQuickSaveTemplate?: () => void;
}

const SECTION_TITLES: Record<
  ActiveNavSection,
  { title: string; subtitle: string }
> = {
  generator: {
    title: 'Question Paper Generator',
    subtitle:
      'Design your assessment step by step and launch straight into Google Gemini.',
  },
  templates: {
    title: 'Saved Templates',
    subtitle:
      'Manage reusable presets, starter configurations, and JSON template imports/exports.',
  },
  library: {
    title: 'Reference Library',
    subtitle:
      'Locally stored syllabi, PYQ papers, marking schemes, and reference URLs in IndexedDB.',
  },
  history: {
    title: 'Generation History',
    subtitle:
      'Review, search, reuse, or duplicate previously generated prompts.',
  },
  settings: {
    title: 'Settings',
    subtitle:
      'Configure your Gemini destination URL, custom subjects, academy defaults, and local data.',
  },
};

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  theme,
  desktopSidebarOpen,
  onOpenDesktopSidebar,
  onToggleTheme,
  onOpenMobileNav,
  onQuickSaveTemplate,
}) => {
  const info = SECTION_TITLES[activeSection];

  return (
    <header className="sticky top-0 z-20 border-b border-indigo-200/50 bg-white/75 backdrop-blur-xl dark:border-indigo-500/15 dark:bg-[#090b24]/80">
      <div className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="rounded-xl border border-indigo-200 bg-white/90 p-2 text-indigo-900 shadow-xs hover:bg-indigo-50 lg:hidden dark:border-indigo-500/20 dark:bg-navy-900 dark:text-slate-200 focus-ring"
          >
            <Menu className="h-5 w-5" />
          </button>
          {!desktopSidebarOpen && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={onOpenDesktopSidebar}
              aria-label="Open sidebar"
              className="btn-3d-primary hidden lg:inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold focus-ring"
            >
              <PanelLeftOpen className="h-4 w-4 text-cyan-200" />
              Open Menu
            </motion.button>
          )}
          <div className="min-w-0">
            <h1 className="truncate bg-gradient-to-r from-indigo-950 via-violet-800 to-cyan-700 bg-clip-text text-lg font-extrabold tracking-tight text-transparent sm:text-xl dark:from-white dark:via-indigo-200 dark:to-cyan-300">
              {info.title}
            </h1>
            <p className="hidden truncate text-xs text-slate-600 sm:block dark:text-indigo-200/70">
              {info.subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          {activeSection === 'generator' && onQuickSaveTemplate && (
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={onQuickSaveTemplate}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white/90 px-3.5 py-2 text-xs font-semibold text-indigo-900 shadow-sm hover:border-indigo-300 hover:bg-indigo-50/80 dark:border-indigo-500/30 dark:bg-navy-900/90 dark:text-indigo-100 dark:hover:bg-navy-800 focus-ring"
            >
              <Save className="h-3.5 w-3.5 text-violet-600 dark:text-cyan-400" />
              <span className="hidden sm:inline">Save as Template</span>
              <span className="sm:hidden">Save</span>
            </motion.button>
          )}
          <motion.button
            type="button"
            whileHover={{ rotate: 12, scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            title={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-200 bg-white/90 text-indigo-900 shadow-sm hover:bg-indigo-50 dark:border-indigo-500/30 dark:bg-navy-900/90 dark:text-slate-100 dark:hover:bg-navy-800 focus-ring"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-violet-700" />
            )}
          </motion.button>
        </div>
      </div>
    </header>
  );
};
