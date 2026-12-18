import React, { useRef, useState } from 'react';
import {
  Eye,
  FileText,
  Globe,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  BOARDS,
  CLASS_LEVELS,
  DEFAULT_SUBJECTS,
  REFERENCE_DOC_TYPES,
} from '../../constants/boards';
import {
  BoardType,
  ClassLevel,
  ReferenceDocType,
  ReferenceItem,
} from '../../types/exam';
import {
  extractTextFromPdfFile,
  extractTextFromTextFile,
} from '../../utils/pdfExtractor';
import { generateId, normalizeTextInput } from '../../utils/sanitize';
import {
  validateReferenceFile,
  validateReferenceWebsiteUrl,
} from '../../utils/validation';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../ui/Badge';
import { ConfirmModal } from '../ui/ConfirmModal';

interface ReferenceLibraryViewProps {
  references: ReferenceItem[];
  customSubjects: string[];
  onSaveReference: (item: ReferenceItem) => Promise<void>;
  onDeleteReference: (id: string) => Promise<void>;
  onAttachToGenerator: (item: ReferenceItem) => void;
}

export const ReferenceLibraryView: React.FC<ReferenceLibraryViewProps> = ({
  references,
  customSubjects,
  onSaveReference,
  onDeleteReference,
  onAttachToGenerator,
}) => {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [search, setSearch] = useState('');
  const [filterBoard, setFilterBoard] = useState<string>('');
  const [filterDocType, setFilterDocType] = useState<string>('');

  const [uploadBoard, setUploadBoard] = useState<BoardType | ''>('CBSE');
  const [uploadClass, setUploadClass] = useState<ClassLevel | ''>('Class 10');
  const [uploadSubject, setUploadSubject] = useState('Mathematics');
  const [uploadDocType, setUploadDocType] =
    useState<ReferenceDocType>('Syllabus Document');
  const [uploadSession, setUploadSession] = useState('2026–27');
  const [isProcessing, setIsProcessing] = useState(false);

  const [urlInput, setUrlInput] = useState('');
  const [urlName, setUrlName] = useState('');
  const [previewItem, setPreviewItem] = useState<ReferenceItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ReferenceItem | null>(null);

  const allSubjects = Array.from(
    new Set([...DEFAULT_SUBJECTS, ...customSubjects])
  );

  const filtered = references.filter((item) => {
    if (filterBoard && item.board !== filterBoard) return false;
    if (filterDocType && item.docType !== filterDocType) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.docType.toLowerCase().includes(q) ||
      (item.subject ?? '').toLowerCase().includes(q) ||
      (item.board ?? '').toLowerCase().includes(q)
    );
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsProcessing(true);
    try {
      for (const file of Array.from(files)) {
        const check = validateReferenceFile(file);
        if (!check.valid) {
          showToast(check.error ?? 'Invalid file', 'error');
          continue;
        }
        if (check.kind === 'pdf') {
          const res = await extractTextFromPdfFile(file);
          if (res.warningMessage) {
            showToast(res.warningMessage, 'warning', 7000);
          }
          await onSaveReference({
            id: generateId('lib'),
            name: file.name,
            kind: 'pdf',
            docType: uploadDocType,
            board: uploadBoard,
            classLevel: uploadClass,
            subject: uploadSubject,
            academicSession: uploadSession,
            extractedText: res.extractedText,
            fileSize: file.size,
            pageCount: res.pageCount,
            isScannedOrUnreadable: res.isScannedOrUnreadable,
            requiresManualGeminiAttachment: res.isScannedOrUnreadable,
            createdAt: new Date().toISOString(),
          });
          showToast(`Saved "${file.name}" to Reference Library.`, 'success');
        } else {
          const text = await extractTextFromTextFile(file);
          await onSaveReference({
            id: generateId('lib'),
            name: file.name,
            kind: 'txt',
            docType: uploadDocType,
            board: uploadBoard,
            classLevel: uploadClass,
            subject: uploadSubject,
            academicSession: uploadSession,
            extractedText: normalizeTextInput(text),
            fileSize: file.size,
            requiresManualGeminiAttachment: false,
            createdAt: new Date().toISOString(),
          });
          showToast(`Saved "${file.name}" to Reference Library.`, 'success');
        }
      }
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddUrl = async () => {
    const check = validateReferenceWebsiteUrl(urlInput);
    if (!check.valid || !check.normalizedUrl) {
      showToast(check.error ?? 'Invalid URL', 'error');
      return;
    }
    await onSaveReference({
      id: generateId('lib'),
      name: urlName.trim() || check.normalizedUrl,
      kind: 'url',
      docType: 'Reference URL',
      board: uploadBoard,
      classLevel: uploadClass,
      subject: uploadSubject,
      academicSession: uploadSession,
      url: check.normalizedUrl,
      extractedText: '',
      requiresManualGeminiAttachment: false,
      createdAt: new Date().toISOString(),
    });
    setUrlInput('');
    setUrlName('');
    showToast('Reference URL saved to library.', 'success');
  };

  return (
    <div className="space-y-4">
      {/* Upload & Categorize Card */}
      <div className="card-3d p-5">
        <h2 className="text-sm font-bold text-navy-900 dark:text-white">
          Add to Local Reference Library (IndexedDB)
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-5">
          <select
            aria-label="Board category"
            value={uploadBoard}
            onChange={(e) => setUploadBoard(e.target.value as BoardType | '')}
            className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
          >
            <option value="">Any Board</option>
            {BOARDS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          <select
            aria-label="Class category"
            value={uploadClass}
            onChange={(e) => setUploadClass(e.target.value as ClassLevel | '')}
            className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
          >
            <option value="">Any Class</option>
            {CLASS_LEVELS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            aria-label="Subject category"
            value={uploadSubject}
            onChange={(e) => setUploadSubject(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
          >
            {allSubjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            aria-label="Document type category"
            value={uploadDocType}
            onChange={(e) =>
              setUploadDocType(e.target.value as ReferenceDocType)
            }
            className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
          >
            {REFERENCE_DOC_TYPES.map((dt) => (
              <option key={dt} value={dt}>
                {dt}
              </option>
            ))}
          </select>
          <input
            type="text"
            aria-label="Academic year"
            value={uploadSession}
            onChange={(e) => setUploadSession(e.target.value)}
            placeholder="Year (2026–27)"
            className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
          />
        </div>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.txt,.md,application/pdf,text/plain"
            onChange={(e) => void handleFileUpload(e)}
            className="hidden"
          />
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => fileInputRef.current?.click()}
            className="btn-3d-primary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold focus-ring"
          >
            {isProcessing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            Upload PDF / TXT
          </button>

          <div className="flex flex-1 flex-col gap-2 sm:flex-row">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Or save reference URL (https://...)"
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
            />
            <input
              type="text"
              value={urlName}
              onChange={(e) => setUrlName(e.target.value)}
              placeholder="URL title"
              className="sm:w-36 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={() => void handleAddUrl()}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
            >
              <Plus className="h-3.5 w-3.5" />
              Save URL
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card-3d flex flex-wrap items-center gap-3 p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search library items..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
          />
        </div>
        <select
          aria-label="Filter by board"
          value={filterBoard}
          onChange={(e) => setFilterBoard(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
        >
          <option value="">All Boards</option>
          {BOARDS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by document type"
          value={filterDocType}
          onChange={(e) => setFilterDocType(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
        >
          <option value="">All Types</option>
          {REFERENCE_DOC_TYPES.map((dt) => (
            <option key={dt} value={dt}>
              {dt}
            </option>
          ))}
        </select>
      </div>

      {/* Library items */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-navy-700 dark:bg-navy-900/40 dark:text-slate-400">
          No reference materials match your filter. Upload PDFs, text files, or URLs above.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="card-3d flex flex-col justify-between p-4 hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-start gap-2.5">
                  {item.kind === 'url' ? (
                    <Globe className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                  ) : (
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-navy-700 dark:text-sky-400" />
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-navy-900 dark:text-white">
                      {item.name}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <Badge variant="navy">{item.docType}</Badge>
                      {item.board && <Badge variant="slate">{item.board}</Badge>}
                      {item.classLevel && (
                        <Badge variant="slate">{item.classLevel}</Badge>
                      )}
                      {item.subject && <Badge variant="slate">{item.subject}</Badge>}
                      {item.isScannedOrUnreadable && (
                        <Badge variant="amber">Scanned PDF</Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-navy-800">
                <button
                  type="button"
                  onClick={() => onAttachToGenerator(item)}
                  className="btn-3d-primary inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Use in Generator
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Preview ${item.name}`}
                    onClick={() => setPreviewItem(item)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-navy-800"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${item.name}`}
                    onClick={() => setDeleteTarget(item)}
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

      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-navy-700 dark:bg-navy-900">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-sm font-bold text-navy-900 dark:text-white">
                {previewItem.name}
              </h4>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium dark:border-navy-700"
              >
                Close
              </button>
            </div>
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-navy-800 dark:bg-navy-950">
              {previewItem.url
                ? `URL: ${previewItem.url}`
                : previewItem.extractedText || '(No text extracted)'}
            </pre>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Reference?"
        message={`Delete "${deleteTarget?.name ?? ''}" permanently from your local Reference Library?`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={() => {
          if (deleteTarget) void onDeleteReference(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
