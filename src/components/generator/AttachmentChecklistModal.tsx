import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ExternalLink, Paperclip, X } from 'lucide-react';
import { ReferenceItem } from '../../types/exam';

interface AttachmentChecklistModalProps {
  isOpen: boolean;
  checklist: ReferenceItem[];
  deliverableFilenames: string[];
  onClose: () => void;
  onCopyAndOpenGemini: () => Promise<void>;
}

export const AttachmentChecklistModal: React.FC<
  AttachmentChecklistModalProps
> = ({
  isOpen,
  checklist,
  deliverableFilenames,
  onClose,
  onCopyAndOpenGemini,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checklist-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-navy-700 dark:bg-navy-900"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <h3
                    id="checklist-modal-title"
                    className="text-base font-bold text-navy-900 dark:text-white"
                  >
                    Prompt Ready for Gemini
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Saved to Generation History
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {checklist.length > 0 ? (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 dark:border-amber-800 dark:bg-amber-950/50">
                <p className="flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-200">
                  <Paperclip className="h-4 w-4" />
                  Manual Attachment Checklist ({checklist.length})
                </p>
                <p className="mt-1 text-xs text-amber-800 dark:text-amber-300">
                  Browser security does not allow automatic file injection into Gemini. Please manually upload these file(s) in your Gemini chat before submitting:
                </p>
                <ul className="mt-2 space-y-1.5">
                  {checklist.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between rounded-lg bg-white/80 px-2.5 py-1.5 text-xs font-medium text-navy-900 dark:bg-navy-900/80 dark:text-slate-100"
                    >
                      <span className="truncate">{item.name}</span>
                      <span className="ml-2 shrink-0 text-[11px] text-amber-700 dark:text-amber-300">
                        {item.isScannedOrUnreadable
                          ? 'Scanned PDF'
                          : 'Manual Upload'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="mt-4 text-xs text-slate-600 dark:text-slate-300">
                All reference materials were embedded directly as text or URLs. No manual PDF attachments are required unless you wish to upload additional visuals.
              </p>
            )}

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-navy-800 dark:bg-navy-950">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Requested Gemini Deliverables
              </p>
              <ul className="mt-1.5 space-y-1 text-xs font-mono text-navy-900 dark:text-sky-200">
                {deliverableFilenames.map((name) => (
                  <li key={name} className="truncate">
                    • {name}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-navy-700 dark:text-slate-200"
              >
                Done
              </button>
              <button
                type="button"
                onClick={() => {
                  void onCopyAndOpenGemini();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Copy Prompt & Open Gemini
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
