import React, { useState } from 'react';
import {
  Copy,
  Eye,
  Info,
  Play,
  Search,
  Trash2,
} from 'lucide-react';
import { BOARDS, QUESTION_SOURCES } from '../../constants/boards';
import { GenerationHistoryEntry } from '../../types/exam';
import { copyToClipboard } from '../../utils/clipboard';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../ui/Badge';
import { ConfirmModal } from '../ui/ConfirmModal';

interface GenerationHistoryViewProps {
  history: GenerationHistoryEntry[];
  onReuseConfig: (entry: GenerationHistoryEntry) => void;
  onDeleteEntry: (id: string) => Promise<void>;
}

export const GenerationHistoryView: React.FC<GenerationHistoryViewProps> = ({
  history,
  onReuseConfig,
  onDeleteEntry,
}) => {
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [boardFilter, setBoardFilter] = useState('');
  const [viewPromptEntry, setViewPromptEntry] =
    useState<GenerationHistoryEntry | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<GenerationHistoryEntry | null>(null);

  const sourceMap = new Map(QUESTION_SOURCES.map((s) => [s.key, s.shortLabel]));

  const filtered = history.filter((item) => {
    if (boardFilter && item.board !== boardFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.subject.toLowerCase().includes(q) ||
      item.chapterSummary.toLowerCase().includes(q) ||
      item.board.toLowerCase().includes(q) ||
      item.classLevel.toLowerCase().includes(q)
    );
  });

  const handleCopyPrompt = async (prompt: string) => {
    const res = await copyToClipboard(prompt);
    if (res.success) {
      showToast('Prompt copied to clipboard.', 'success');
    } else {
      showToast('Clipboard copy failed; open View Prompt to copy manually.', 'warning');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-2.5 text-xs text-sky-900 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
        <span>
          A history entry records a prompt generated in this local workspace. It is not proof that Gemini generated or returned the final PDF files.
        </span>
      </div>

      {/* Search & filter */}
      <div className="card-3d flex flex-wrap items-center gap-3 p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search history by subject, chapter, class..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
          />
        </div>
        <select
          aria-label="Filter history by board"
          value={boardFilter}
          onChange={(e) => setBoardFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
        >
          <option value="">All Boards</option>
          {BOARDS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-navy-700 dark:bg-navy-900/40 dark:text-slate-400">
          No generation history entries yet. Click &quot;Generate Prompt&quot; in the Question Paper Generator to log one.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((entry) => (
            <div
              key={entry.id}
              className="card-3d p-4 hover:-translate-y-0.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-navy-900 dark:text-white">
                      {entry.board} • {entry.classLevel} • {entry.subject}
                    </h3>
                    <Badge variant="sky">{entry.maxMarks} Marks</Badge>
                    {entry.wasManuallyEdited && (
                      <Badge variant="amber">Edited</Badge>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    Coverage: {entry.chapterSummary}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {entry.selectedSources.map((src) => (
                      <Badge key={src} variant="slate">
                        {sourceMap.get(src) ?? src}
                      </Badge>
                    ))}
                    <span className="ml-1 text-[11px] text-slate-400">
                      {new Date(entry.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onReuseConfig(entry)}
                    className="btn-3d-primary inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Reuse / Duplicate
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewPromptEntry(entry)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-navy-700 dark:text-slate-200"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopyPrompt(entry.prompt)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-navy-700 dark:text-slate-200"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </button>
                  <button
                    type="button"
                    aria-label="Delete history entry"
                    onClick={() => setDeleteTarget(entry)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {viewPromptEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-navy-700 dark:bg-navy-900">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-sm font-bold text-navy-900 dark:text-white">
                {viewPromptEntry.board} {viewPromptEntry.classLevel}{' '}
                {viewPromptEntry.subject} ({viewPromptEntry.maxMarks} Marks)
              </h4>
              <button
                type="button"
                onClick={() => setViewPromptEntry(null)}
                className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium dark:border-navy-700"
              >
                Close
              </button>
            </div>
            <pre className="max-h-[65vh] overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-navy-800 dark:bg-navy-950">
              {viewPromptEntry.prompt}
            </pre>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete History Entry?"
        message="This will remove this prompt record from Generation History."
        confirmLabel="Delete"
        variant="danger"
        onConfirm={() => {
          if (deleteTarget) void onDeleteEntry(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
