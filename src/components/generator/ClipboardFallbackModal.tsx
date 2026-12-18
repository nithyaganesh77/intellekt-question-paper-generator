import React, { useRef } from 'react';
import { X } from 'lucide-react';

interface ClipboardFallbackModalProps {
  isOpen: boolean;
  promptText: string;
  onClose: () => void;
}

export const ClipboardFallbackModal: React.FC<ClipboardFallbackModalProps> = ({
  isOpen,
  promptText,
  onClose,
}) => {
  const textRef = useRef<HTMLTextAreaElement | null>(null);

  if (!isOpen) return null;

  const handleSelectAll = () => {
    if (textRef.current) {
      textRef.current.focus();
      textRef.current.select();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="clipboard-fallback-title"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-navy-700 dark:bg-navy-900">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3
              id="clipboard-fallback-title"
              className="text-sm font-bold text-navy-900 dark:text-white"
            >
              Manual Copy Required (Clipboard Restricted)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your browser blocked automatic clipboard access. Click &quot;Select All&quot; and press Ctrl+C / Cmd+C.
            </p>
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
        <textarea
          ref={textRef}
          readOnly
          value={promptText}
          rows={14}
          className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-800 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
        />
        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={handleSelectAll}
            className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 dark:bg-sky-600"
          >
            Select All Text
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 dark:border-navy-700 dark:text-slate-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
