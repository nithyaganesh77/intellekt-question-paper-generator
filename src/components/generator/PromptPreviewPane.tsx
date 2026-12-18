import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  Maximize2,
  Minimize2,
  Paperclip,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { ReferenceItem, ValidationErrors } from '../../types/exam';
import { getPromptStats } from '../../utils/sanitize';
import { PROMPT_SIZE_WARNING_CHARS } from '../../utils/validation';
import { Badge } from '../ui/Badge';

interface PromptPreviewPaneProps {
  promptText: string;
  isManuallyEdited: boolean;
  validationErrors: ValidationErrors;
  attachmentChecklist: ReferenceItem[];
  geminiUrl: string;
  onPromptEdit: (newText: string) => void;
  onRestoreAutoPrompt: () => void;
  onGeneratePrompt: () => void;
  onCopyPrompt: () => Promise<void>;
  onOpenGemini: () => void;
  onCopyAndOpenGemini: () => Promise<void>;
  onDownloadTxt: () => void;
  onDownloadMd: () => void;
  onOpenChecklistModal: () => void;
}

export const PromptPreviewPane: React.FC<PromptPreviewPaneProps> = ({
  promptText,
  isManuallyEdited,
  validationErrors,
  attachmentChecklist,
  geminiUrl,
  onPromptEdit,
  onRestoreAutoPrompt,
  onGeneratePrompt,
  onCopyPrompt,
  onOpenGemini,
  onCopyAndOpenGemini,
  onDownloadTxt,
  onDownloadMd,
  onOpenChecklistModal,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [justCopied, setJustCopied] = useState(false);

  const errorList = Object.values(validationErrors).filter(Boolean) as string[];
  const hasErrors = errorList.length > 0;
  const stats = getPromptStats(promptText);
  const isLargePrompt = stats.characters > PROMPT_SIZE_WARNING_CHARS;

  const handleCopyClick = async () => {
    await onCopyPrompt();
    setJustCopied(true);
    setTimeout(() => setJustCopied(false), 2000);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.05 }}
        className="card-3d relative overflow-hidden lg:sticky lg:top-20 flex flex-col"
      >
        {/* Top luminous gradient bar */}
        <div
          aria-hidden="true"
          className="h-1 w-full bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-500"
        />

        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100/80 px-4 py-3.5 dark:border-indigo-500/15">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-indigo-950 dark:text-white">
              Live Master Prompt Preview
            </h2>
            {isManuallyEdited ? (
              <Badge variant="amber">Manually Edited</Badge>
            ) : (
              <Badge variant="emerald">Auto-Synced</Badge>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {isManuallyEdited && (
              <button
                type="button"
                onClick={onRestoreAutoPrompt}
                title="Restore automatically generated prompt"
                className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200 focus-ring"
              >
                <RotateCcw className="h-3 w-3" />
                Restore Auto
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              aria-label="Full-screen prompt preview"
              title="Full-screen preview"
              className="rounded-xl p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-900 dark:text-indigo-200/70 dark:hover:bg-navy-800 dark:hover:text-white focus-ring"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsExpanded((v) => !v)}
              aria-label={isExpanded ? 'Collapse preview' : 'Expand preview'}
              title={isExpanded ? 'Close preview' : 'Open preview'}
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-bold transition-all focus-ring ${
                isExpanded
                  ? 'border border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-navy-950 dark:text-indigo-200'
                  : 'btn-3d-accent'
              }`}
            >
              {isExpanded ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  Close
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  Open
                </>
              )}
            </motion.button>
          </div>
        </div>

        {/* Guided Ready Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100/60 bg-indigo-50/40 px-4 py-2 text-[11px] dark:border-indigo-500/10 dark:bg-navy-950/60">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block h-2.5 w-2.5 rounded-full ${
                hasErrors
                  ? 'bg-rose-500 shadow-sm shadow-rose-500/50'
                  : 'animate-pulse bg-emerald-500 shadow-sm shadow-emerald-500/60'
              }`}
            />
            <span className="font-semibold text-indigo-950 dark:text-indigo-100">
              {hasErrors
                ? `${errorList.length} validation fix${errorList.length === 1 ? '' : 'es'} needed`
                : 'Ready to copy & paste into Gemini'}
            </span>
          </div>
          <span className="font-medium text-indigo-600/80 dark:text-cyan-300/80">
            Configure → Copy → Paste in Gemini
          </span>
        </div>

        {/* Validation Banner */}
        {hasErrors && (
          <div
            role="alert"
            className="mx-4 mt-3 rounded-xl border border-rose-200 bg-rose-50/90 p-3 text-xs text-rose-900 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
          >
            <p className="font-semibold">
              Fix {errorList.length} validation issue{errorList.length === 1 ? '' : 's'} to enable generation:
            </p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4">
              {errorList.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Large Prompt Warning */}
        {isLargePrompt && (
          <div className="mx-4 mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Large prompt ({stats.characters.toLocaleString()} chars). Very long extracted PDF text may exceed Gemini&apos;s practical message limit — consider attaching large PDFs directly in Gemini.
            </span>
          </div>
        )}

        {/* Attachment Checklist Summary Pill */}
        {attachmentChecklist.length > 0 && (
          <div className="mx-4 mt-3 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200">
            <span className="flex items-center gap-1.5 font-medium">
              <Paperclip className="h-3.5 w-3.5" />
              {attachmentChecklist.length} file
              {attachmentChecklist.length === 1 ? '' : 's'} require manual upload in Gemini
            </span>
            <button
              type="button"
              onClick={onOpenChecklistModal}
              className="font-semibold underline hover:no-underline focus-ring"
            >
              View Checklist
            </button>
          </div>
        )}

        {/* Editable Textarea */}
        {isExpanded && (
          <div className="p-4">
            <textarea
              aria-label="Editable generated master prompt"
              value={promptText}
              onChange={(e) => onPromptEdit(e.target.value)}
              rows={18}
              className="w-full resize-y rounded-xl border border-indigo-200/80 bg-indigo-50/35 p-3.5 font-mono text-xs leading-relaxed text-slate-800 shadow-inner dark:border-indigo-500/20 dark:bg-[#070918]/85 dark:text-indigo-50 focus-ring"
            />
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-indigo-200/70">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-800 dark:bg-navy-950 dark:text-cyan-300">
                  {stats.words.toLocaleString()} words
                </span>
                <span className="rounded-lg bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-800 dark:bg-navy-950 dark:text-cyan-300">
                  {stats.characters.toLocaleString()} chars
                </span>
                <span className="rounded-lg bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-800 dark:bg-navy-950 dark:text-cyan-300">
                  {stats.lines.toLocaleString()} lines
                </span>
              </div>
              <span className="max-w-[200px] truncate" title={geminiUrl}>
                Target: {geminiUrl}
              </span>
            </div>
          </div>
        )}

        {/* 3D Tactile Action Buttons */}
        <div className="space-y-2.5 border-t border-indigo-100/80 px-4 py-3.5 dark:border-indigo-500/15">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              disabled={hasErrors}
              onClick={onGeneratePrompt}
              className="btn-3d-primary inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50 focus-ring"
            >
              <Sparkles className="h-4 w-4 text-cyan-200" />
              Generate Prompt
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              disabled={!promptText.trim()}
              onClick={() => void handleCopyClick()}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5 text-xs font-bold text-indigo-950 shadow-sm hover:bg-indigo-50 disabled:opacity-50 dark:border-indigo-500/30 dark:bg-navy-950 dark:text-indigo-100 dark:hover:bg-navy-800 focus-ring"
            >
              {justCopied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-500" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-violet-600 dark:text-cyan-400" />
                  Copy Prompt
                </>
              )}
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={onOpenGemini}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5 text-xs font-bold text-indigo-950 shadow-sm hover:bg-indigo-50 dark:border-indigo-500/30 dark:bg-navy-950 dark:text-indigo-100 dark:hover:bg-navy-800 focus-ring"
            >
              <ExternalLink className="h-4 w-4 text-violet-600 dark:text-cyan-400" />
              Open Gemini
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              disabled={hasErrors || !promptText.trim()}
              onClick={() => void onCopyAndOpenGemini()}
              className="btn-3d-accent inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50 focus-ring"
            >
              <CheckSquare className="h-4 w-4" />
              Copy Prompt & Open Gemini
            </motion.button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-[11px] font-medium text-slate-500 dark:text-indigo-200/70">
              Export latest prompt:
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!promptText.trim()}
                onClick={onDownloadTxt}
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200/80 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-900 hover:bg-indigo-50 disabled:opacity-50 dark:border-indigo-500/25 dark:bg-navy-950 dark:text-indigo-200 focus-ring"
              >
                <Download className="h-3 w-3" />
                Download .TXT
              </button>
              <button
                type="button"
                disabled={!promptText.trim()}
                onClick={onDownloadMd}
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200/80 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-900 hover:bg-indigo-50 disabled:opacity-50 dark:border-indigo-500/25 dark:bg-navy-950 dark:text-indigo-200 focus-ring"
              >
                <Download className="h-3 w-3" />
                Download .MD
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Fullscreen Modal */}
      <AnimatePresence>
        {isFullscreen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-indigo-950/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Full-screen prompt editor"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="card-3d flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden"
            >
              <div className="flex items-center justify-between border-b border-indigo-100 px-5 py-3.5 dark:border-indigo-500/20">
                <div className="flex items-center gap-3">
                  <h3 className="text-sm font-bold text-indigo-950 dark:text-white">
                    Full-Screen Prompt Editor
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-indigo-200/70">
                    {stats.words.toLocaleString()} words •{' '}
                    {stats.characters.toLocaleString()} chars
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void onCopyAndOpenGemini()}
                    className="btn-3d-accent inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Copy & Open Gemini
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFullscreen(false)}
                    aria-label="Exit full-screen preview"
                    className="rounded-xl border border-indigo-200 p-1.5 text-slate-600 hover:bg-indigo-50 dark:border-indigo-500/25 dark:text-indigo-200"
                  >
                    <Minimize2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFullscreen(false)}
                    aria-label="Close"
                    className="rounded-xl p-1.5 text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="flex-1 p-5">
                <textarea
                  value={promptText}
                  onChange={(e) => onPromptEdit(e.target.value)}
                  className="h-full w-full resize-none rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-4 font-mono text-xs leading-relaxed text-slate-800 dark:border-indigo-500/20 dark:bg-[#070918]/90 dark:text-indigo-50 focus-ring"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
