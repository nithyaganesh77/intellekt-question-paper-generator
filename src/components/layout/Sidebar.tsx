import React from 'react';
import { motion } from 'framer-motion';
import {
  BookMarked,
  FileText,
  FolderOpen,
  History,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { ActiveNavSection } from '../../types/exam';

interface SidebarProps {
  activeSection: ActiveNavSection;
  onSelectSection: (section: ActiveNavSection) => void;
  templateCount: number;
  libraryCount: number;
  historyCount: number;
  desktopOpen: boolean;
  onCloseDesktop: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: ActiveNavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'generator', label: 'Question Paper Generator', icon: FileText },
  { id: 'templates', label: 'Saved Templates', icon: BookMarked },
  { id: 'library', label: 'Reference Library', icon: FolderOpen },
  { id: 'history', label: 'Generation History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  templateCount,
  libraryCount,
  historyCount,
  desktopOpen,
  onCloseDesktop,
  mobileOpen,
  onCloseMobile,
}) => {
  const getBadge = (id: ActiveNavSection): number | null => {
    if (id === 'templates' && templateCount > 0) return templateCount;
    if (id === 'library' && libraryCount > 0) return libraryCount;
    if (id === 'history' && historyCount > 0) return historyCount;
    return null;
  };

  const navContent = (
    <div className="relative flex h-full flex-col overflow-hidden bg-gradient-to-b from-[#130f40] via-[#181352] to-[#0a0826] text-slate-100 shadow-2xl">
      {/* Subtle 3D sidebar highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-fuchsia-500/20 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-10 bottom-16 h-40 w-40 rounded-full bg-cyan-500/15 blur-2xl"
      />

      {/* Brand header */}
      <div className="relative flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={{ rotate: [0, -6, 6, 0], scale: 1.06 }}
            transition={{ duration: 0.45 }}
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-fuchsia-600 text-white shadow-lg shadow-indigo-500/40 ring-1 ring-white/30"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
              <path d="M9 10h6" />
              <path d="M12 7v6" />
            </svg>
          </motion.div>
          <div>
            <p className="font-['Roboto',sans-serif] text-base font-bold tracking-tight text-white">
              Intellekt
            </p>
            <p className="bg-gradient-to-r from-cyan-300 to-fuchsia-300 bg-clip-text text-[11px] font-semibold text-transparent">
              Question Paper Studio
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            onClick={onCloseDesktop}
            aria-label="Close sidebar"
            title="Close sidebar"
            className="hidden lg:inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-100 hover:bg-white/20 hover:text-white focus-ring"
          >
            <X className="h-3.5 w-3.5" />
            Close
          </motion.button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden focus-ring"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Navigation links */}
      <nav aria-label="Main navigation" className="relative flex-1 space-y-1.5 px-3 py-5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          const count = getBadge(item.id);
          return (
            <motion.button
              key={item.id}
              type="button"
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`relative group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors focus-ring ${
                isActive ? 'text-white' : 'text-indigo-100/75 hover:text-white'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="activeNavGlow"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600/90 via-violet-600/90 to-fuchsia-600/80 shadow-lg shadow-indigo-950/60 ring-1 ring-white/25"
                />
              )}
              <span className="relative z-10 flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive
                      ? 'text-cyan-300'
                      : 'text-indigo-300/70 group-hover:text-cyan-300'
                  }`}
                />
                <span>{item.label}</span>
              </span>
              {count !== null && (
                <span
                  className={`relative z-10 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-white/10 text-indigo-200'
                  }`}
                >
                  {count}
                </span>
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* Footer 3D card */}
      <div className="relative border-t border-white/10 px-4 py-4">
        <div className="rounded-2xl border border-white/15 bg-white/5 p-3.5 text-xs backdrop-blur-md">
          <p className="flex items-center gap-1.5 font-semibold text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            100% Local Studio
          </p>
          <p className="mt-1 leading-relaxed text-indigo-200/80">
            Zero API keys needed. Runs offline-ready in your browser with local IndexedDB storage.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar (animated open/close) */}
      <aside
        className={`hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 transition-transform duration-300 ease-out ${
          desktopOpen ? 'lg:translate-x-0' : 'lg:-translate-x-full'
        }`}
        aria-hidden={!desktopOpen}
      >
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-indigo-950/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-72 max-w-[85vw]">{navContent}</div>
        </div>
      )}
    </>
  );
};
