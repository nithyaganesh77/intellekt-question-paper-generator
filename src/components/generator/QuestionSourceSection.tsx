import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Eye,
  FileText,
  FolderPlus,
  Globe,
  Link2,
  Loader2,
  Paperclip,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  QUESTION_SOURCES,
  REFERENCE_DOC_TYPES,
  SOURCE_PRESETS,
} from '../../constants/boards';
import {
  ExamConfiguration,
  QuestionSourceKey,
  ReferenceDocType,
  ReferenceItem,
  SourcePresetKey,
  ValidationErrors,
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
import { NumberInput } from '../ui/NumberInput';
import { Tooltip } from '../ui/Tooltip';

interface QuestionSourceSectionProps {
  config: ExamConfiguration;
  errors: ValidationErrors;
  libraryReferences: ReferenceItem[];
  onChange: (updater: (prev: ExamConfiguration) => ExamConfiguration) => void;
  onSaveToLibrary: (item: ReferenceItem) => Promise<void>;
}

export const QuestionSourceSection: React.FC<QuestionSourceSectionProps> = ({
  config,
  errors,
  libraryReferences,
  onChange,
  onSaveToLibrary,
}) => {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [docTypeForUpload, setDocTypeForUpload] =
    useState<ReferenceDocType>('Previous Question Paper');
  const [alsoSaveToLibrary, setAlsoSaveToLibrary] = useState(true);

  const [urlInput, setUrlInput] = useState('');
  const [urlTitle, setUrlTitle] = useState('');
  const [urlError, setUrlError] = useState('');

  const [manualName, setManualName] = useState('');
  const [manualText, setManualText] = useState('');
  const [showLibraryPicker, setShowLibraryPicker] = useState(false);

  const [previewRef, setPreviewRef] = useState<ReferenceItem | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const isPyqOnly =
    config.sourcePreset === 'pyq-only' ||
    (config.selectedSources.length === 1 && config.selectedSources[0] === 'pyq');

  const applyPreset = (presetKey: SourcePresetKey) => {
    const preset = SOURCE_PRESETS.find((p) => p.key === presetKey);
    if (!preset) return;
    onChange((prev) => ({
      ...prev,
      sourcePreset: presetKey,
      selectedSources: [...preset.sources],
      sourcePercentages: { ...preset.percentages },
    }));
  };

  const toggleSource = (key: QuestionSourceKey) => {
    onChange((prev) => {
      const exists = prev.selectedSources.includes(key);
      const nextSources = exists
        ? prev.selectedSources.filter((s) => s !== key)
        : [...prev.selectedSources, key];
      return {
        ...prev,
        selectedSources: nextSources,
        sourcePreset: 'custom-mix',
      };
    });
  };

  const autoBalancePercentages = () => {
    const count = config.selectedSources.length;
    if (count === 0) return;
    const base = Math.floor(100 / count);
    const remainder = 100 - base * count;
    const next: Record<QuestionSourceKey, number> = {
      pyq: 0,
      exemplar: 0,
      competency: 0,
      textbook: 0,
      custom: 0,
      online: 0,
    };
    config.selectedSources.forEach((key, idx) => {
      next[key] = base + (idx === 0 ? remainder : 0);
    });
    onChange((prev) => ({ ...prev, sourcePercentages: next }));
  };

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setIsExtracting(true);
    try {
      const added: ReferenceItem[] = [];
      for (const file of Array.from(fileList)) {
        const check = validateReferenceFile(file);
        if (!check.valid) {
          showToast(check.error ?? 'Invalid file.', 'error');
          continue;
        }
        if (check.kind === 'pdf') {
          const res = await extractTextFromPdfFile(file);
          if (res.warningMessage) {
            showToast(res.warningMessage, 'warning', 7000);
          } else {
            showToast(
              `Extracted text from "${file.name}" (${res.pageCount} pages).`,
              'success'
            );
          }
          const refItem: ReferenceItem = {
            id: generateId('ref'),
            name: file.name,
            kind: 'pdf',
            docType: docTypeForUpload,
            board: config.board,
            classLevel: config.classLevel,
            subject: config.subject,
            academicSession:
              config.academicSession === 'Custom'
                ? config.customAcademicSession
                : config.academicSession,
            extractedText: res.extractedText,
            fileSize: file.size,
            pageCount: res.pageCount,
            isScannedOrUnreadable: res.isScannedOrUnreadable,
            requiresManualGeminiAttachment: res.isScannedOrUnreadable,
            createdAt: new Date().toISOString(),
          };
          added.push(refItem);
          if (alsoSaveToLibrary) {
            await onSaveToLibrary({ ...refItem, id: generateId('lib') });
          }
        } else {
          const text = await extractTextFromTextFile(file);
          const refItem: ReferenceItem = {
            id: generateId('ref'),
            name: file.name,
            kind: 'txt',
            docType: docTypeForUpload,
            board: config.board,
            classLevel: config.classLevel,
            subject: config.subject,
            extractedText: text,
            fileSize: file.size,
            requiresManualGeminiAttachment: false,
            createdAt: new Date().toISOString(),
          };
          added.push(refItem);
          showToast(`Added text reference "${file.name}".`, 'success');
          if (alsoSaveToLibrary) {
            await onSaveToLibrary({ ...refItem, id: generateId('lib') });
          }
        }
      }

      if (added.length > 0) {
        onChange((prev) => ({
          ...prev,
          references: [...prev.references, ...added],
        }));
      }
    } finally {
      setIsExtracting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleAddUrl = async () => {
    const check = validateReferenceWebsiteUrl(urlInput);
    if (!check.valid || !check.normalizedUrl) {
      setUrlError(check.error ?? 'Invalid URL');
      return;
    }
    setUrlError('');
    const item: ReferenceItem = {
      id: generateId('ref'),
      name: urlTitle.trim() || check.normalizedUrl,
      kind: 'url',
      docType: 'Reference URL',
      board: config.board,
      classLevel: config.classLevel,
      subject: config.subject,
      url: check.normalizedUrl,
      extractedText: '',
      requiresManualGeminiAttachment: false,
      createdAt: new Date().toISOString(),
    };
    onChange((prev) => ({ ...prev, references: [...prev.references, item] }));
    if (alsoSaveToLibrary) {
      await onSaveToLibrary({ ...item, id: generateId('lib') });
    }
    setUrlInput('');
    setUrlTitle('');
    showToast('Reference URL added to prompt context.', 'success');
  };

  const handleAddManualText = async () => {
    const cleanText = normalizeTextInput(manualText);
    if (!cleanText) {
      showToast('Please enter reference text before adding.', 'warning');
      return;
    }
    const item: ReferenceItem = {
      id: generateId('ref'),
      name: manualName.trim() || 'Manual Reference Notes',
      kind: 'manual',
      docType: docTypeForUpload,
      board: config.board,
      classLevel: config.classLevel,
      subject: config.subject,
      extractedText: cleanText,
      requiresManualGeminiAttachment: false,
      createdAt: new Date().toISOString(),
    };
    onChange((prev) => ({ ...prev, references: [...prev.references, item] }));
    if (alsoSaveToLibrary) {
      await onSaveToLibrary({ ...item, id: generateId('lib') });
    }
    setManualName('');
    setManualText('');
    showToast('Manual reference text added.', 'success');
  };

  const attachFromLibrary = (libItem: ReferenceItem) => {
    const alreadyAttached = config.references.some(
      (r) => r.libraryId === libItem.id || r.name === libItem.name
    );
    if (alreadyAttached) {
      showToast(`"${libItem.name}" is already attached.`, 'info');
      return;
    }
    const clone: ReferenceItem = {
      ...libItem,
      id: generateId('ref'),
      libraryId: libItem.id,
    };
    onChange((prev) => ({ ...prev, references: [...prev.references, clone] }));
    showToast(`Attached "${libItem.name}" from Reference Library.`, 'success');
  };

  const totalPct = config.selectedSources.reduce(
    (sum, k) => sum + (Number(config.sourcePercentages[k]) || 0),
    0
  );

  return (
    <section
      aria-labelledby="heading-question-sources"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-navy-800 dark:bg-navy-900/70"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="heading-question-sources"
            className="text-base font-semibold text-navy-900 dark:text-white"
          >
            3. Question Sources & Reference Materials
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Choose question sources, optional percentage mix, and attach local reference files or URLs.
          </p>
        </div>
      </div>

      {/* Presets */}
      <div className="mb-4">
        <label
          htmlFor="select-source-preset"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
        >
          Source Presets
        </label>
        <select
          id="select-source-preset"
          value={config.sourcePreset}
          onChange={(e) => applyPreset(e.target.value as SourcePresetKey)}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring sm:max-w-sm"
        >
          {SOURCE_PRESETS.map((preset) => (
            <option key={preset.key} value={preset.key}>
              {preset.label}
            </option>
          ))}
        </select>
      </div>

      {/* 5 Primary Sources */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {QUESTION_SOURCES.map((src) => {
          const checked = config.selectedSources.includes(src.key);
          return (
            <label
              key={src.key}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                checked
                  ? 'border-navy-600 bg-navy-50/70 dark:border-sky-500/70 dark:bg-navy-800/80'
                  : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-navy-800 dark:bg-navy-950/60 dark:hover:bg-navy-900'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggleSource(src.key)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-navy-900 focus:ring-navy-500"
              />
              <div>
                <p className="text-xs font-semibold text-navy-900 dark:text-white">
                  {src.label}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {src.description}
                </p>
              </div>
            </label>
          );
        })}
      </div>
      {errors.selectedSources && (
        <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
          {errors.selectedSources}
        </p>
      )}

      {/* PYQ Only Guardrail Banner */}
      {isPyqOnly && (
        <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 p-3 text-xs text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <p className="font-semibold">Strict PYQ-Only Authenticity Mode Active</p>
            <p className="mt-0.5 leading-relaxed">
              The generated prompt strictly prohibits presenting newly invented questions as authentic PYQs, requires verifiable source details, and labels any adapted questions explicitly.
            </p>
          </div>
        </div>
      )}

      {/* Optional Percentage Distribution */}
      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-navy-800 dark:bg-navy-950/50">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-navy-900 dark:text-slate-100">
            <input
              type="checkbox"
              checked={config.enableSourcePercentages}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  enableSourcePercentages: e.target.checked,
                }))
              }
              className="h-4 w-4 rounded border-slate-300 text-navy-900"
            />
            Specify Percentage-Based Source Distribution (must total 100%)
          </label>
          {config.enableSourcePercentages && (
            <div className="flex items-center gap-2">
              <Badge variant={totalPct === 100 ? 'emerald' : 'rose'}>
                Total: {totalPct}%
              </Badge>
              <button
                type="button"
                onClick={autoBalancePercentages}
                className="rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-navy-800 hover:bg-slate-100 dark:border-navy-700 dark:bg-navy-900 dark:text-sky-300 focus-ring"
              >
                Auto-balance
              </button>
            </div>
          )}
        </div>

        {config.enableSourcePercentages && config.selectedSources.length > 0 && (
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {config.selectedSources.map((key) => {
              const info = QUESTION_SOURCES.find((s) => s.key === key);
              return (
                <div key={key} className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`src-pct-${key}`}
                    className="text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    {info?.shortLabel ?? key}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <NumberInput
                      id={`src-pct-${key}`}
                      min={0}
                      max={100}
                      value={config.sourcePercentages[key] ?? 0}
                      onValueChange={(val) => {
                        onChange((prev) => ({
                          ...prev,
                          sourcePercentages: {
                            ...prev.sourcePercentages,
                            [key]: val,
                          },
                        }));
                      }}
                      className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-right text-xs text-navy-900 dark:border-navy-700 dark:bg-navy-900 dark:text-slate-100 focus-ring"
                    />
                    <span className="text-xs text-slate-500">%</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {errors.sourcePercentages && (
          <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
            {errors.sourcePercentages}
          </p>
        )}
      </div>

      {/* Reference Materials Input Area */}
      <div className="mt-5 border-t border-slate-200 pt-4 dark:border-navy-800">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200">
              Reference Materials (PDF, TXT, URLs, Manual Notes)
            </h3>
            <Tooltip text="PDF text is extracted locally using PDF.js. Scanned PDFs without text are flagged for manual attachment in Gemini. Website URLs are passed as prompt references without browser scraping." />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowLibraryPicker((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-navy-900 hover:bg-slate-50 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-200 focus-ring"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              Library ({libraryReferences.length})
            </button>
            <select
              aria-label="Document type for uploaded reference"
              value={docTypeForUpload}
              onChange={(e) =>
                setDocTypeForUpload(e.target.value as ReferenceDocType)
              }
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-navy-900 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
            >
              {REFERENCE_DOC_TYPES.filter((d) => d !== 'Reference URL').map(
                (t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                )
              )}
            </select>
            <label className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={alsoSaveToLibrary}
                onChange={(e) => setAlsoSaveToLibrary(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300"
              />
              Save to Library
            </label>
          </div>
        </div>

        {/* Drag and Drop Area */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void processFiles(e.dataTransfer.files);
          }}
          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors ${
            isDragging
              ? 'border-navy-600 bg-navy-50 dark:border-sky-400 dark:bg-navy-800/70'
              : 'border-slate-300 bg-slate-50/50 hover:border-navy-400 dark:border-navy-700 dark:bg-navy-950/40'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.txt,.md,application/pdf,text/plain"
            onChange={(e) => void processFiles(e.target.files)}
            className="hidden"
          />
          {isExtracting ? (
            <div className="flex items-center gap-2 text-sm font-medium text-navy-800 dark:text-sky-300">
              <Loader2 className="h-5 w-5 animate-spin" />
              Extracting PDF text locally...
            </div>
          ) : (
            <>
              <Upload className="mb-2 h-6 w-6 text-navy-700 dark:text-sky-400" />
              <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
                Drag & drop PDF or TXT files here, or{' '}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="font-semibold text-navy-800 underline hover:text-navy-600 dark:text-sky-400 focus-ring"
                >
                  browse files
                </button>
              </p>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Supports syllabus PDFs, PYQs, marking schemes, sample prompts (.pdf, .txt, .md up to 25 MB)
              </p>
            </>
          )}
        </div>

        {/* Quick actions: Add URL, Manual Text, Pick from Library */}
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 rounded-xl border border-slate-200 p-2.5 dark:border-navy-800">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <Globe className="h-3.5 w-3.5 text-navy-700 dark:text-sky-400" />
              Add Website Reference URL
            </div>
            <input
              type="url"
              aria-label="Reference website URL"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://cbseacademic.nic.in/..."
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-navy-900 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                aria-label="Reference URL label"
                value={urlTitle}
                onChange={(e) => setUrlTitle(e.target.value)}
                placeholder="Label (optional)"
                className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-navy-900 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
              />
              <button
                type="button"
                onClick={() => void handleAddUrl()}
                className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 dark:bg-sky-600 focus-ring"
              >
                <Plus className="h-3.5 w-3.5" />
                Add URL
              </button>
            </div>
            {urlError && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400">
                {urlError}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5 rounded-xl border border-slate-200 p-2.5 dark:border-navy-800">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <FileText className="h-3.5 w-3.5 text-navy-700 dark:text-sky-400" />
              Add Manual Reference Text
            </div>
            <textarea
              rows={2}
              aria-label="Manual reference text"
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder="Paste syllabus notes, sample questions, or reference text..."
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-navy-900 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                aria-label="Manual reference title"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                placeholder="Label (optional)"
                className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-navy-900 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
              />
              <button
                type="button"
                onClick={() => void handleAddManualText()}
                className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 dark:bg-sky-600 focus-ring"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Text
              </button>
            </div>
          </div>
        </div>

        {showLibraryPicker && (
          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-navy-700 dark:bg-navy-950">
            <p className="mb-2 text-xs font-semibold text-navy-900 dark:text-white">
              Select from Reference Library
            </p>
            {libraryReferences.length === 0 ? (
              <p className="text-xs text-slate-500">
                No references stored in the library yet.
              </p>
            ) : (
              <div className="max-h-44 space-y-1.5 overflow-y-auto">
                {libraryReferences.map((lib) => (
                  <div
                    key={lib.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-navy-800 dark:bg-navy-900"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-navy-900 dark:text-white">
                        {lib.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {lib.docType}
                        {lib.board ? ` • ${lib.board}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => attachFromLibrary(lib)}
                      className="shrink-0 rounded-md bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-navy-800 dark:bg-sky-600"
                    >
                      Attach
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Attached References List */}
        {config.references.length > 0 && (
          <div className="mt-3 space-y-2">
            {config.references.map((ref) => (
              <div
                key={ref.id}
                className="rounded-xl border border-slate-200 bg-white p-3 dark:border-navy-800 dark:bg-navy-950/70"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    {ref.kind === 'url' ? (
                      <Link2 className="h-4 w-4 shrink-0 text-sky-600" />
                    ) : (
                      <FileText className="h-4 w-4 shrink-0 text-navy-700 dark:text-sky-400" />
                    )}
                    {renamingId === ref.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          className="rounded border border-slate-300 px-2 py-0.5 text-xs dark:border-navy-700 dark:bg-navy-900"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (renameValue.trim()) {
                              onChange((prev) => ({
                                ...prev,
                                references: prev.references.map((r) =>
                                  r.id === ref.id
                                    ? { ...r, name: renameValue.trim() }
                                    : r
                                ),
                              }));
                            }
                            setRenamingId(null);
                          }}
                          className="text-xs font-semibold text-navy-700 dark:text-sky-400"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <span className="truncate text-xs font-semibold text-navy-900 dark:text-white">
                        {ref.name}
                      </span>
                    )}
                    <Badge variant="slate">{ref.docType}</Badge>
                    {ref.isScannedOrUnreadable && (
                      <Badge variant="amber">Scanned / Manual Upload Needed</Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {ref.kind !== 'url' && (
                      <button
                        type="button"
                        title="Toggle manual Gemini attachment checklist"
                        onClick={() =>
                          onChange((prev) => ({
                            ...prev,
                            references: prev.references.map((r) =>
                              r.id === ref.id
                                ? {
                                    ...r,
                                    requiresManualGeminiAttachment:
                                      !r.requiresManualGeminiAttachment,
                                  }
                                : r
                            ),
                          }))
                        }
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${
                          ref.requiresManualGeminiAttachment
                            ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-navy-800 dark:text-slate-300'
                        }`}
                      >
                        <Paperclip className="h-3 w-3" />
                        {ref.requiresManualGeminiAttachment
                          ? 'In Checklist'
                          : 'Mark for Upload'}
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Preview ${ref.name}`}
                      onClick={() => setPreviewRef(ref)}
                      className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-navy-900 dark:hover:bg-navy-800 dark:hover:text-white"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Rename ${ref.name}`}
                      onClick={() => {
                        setRenamingId(ref.id);
                        setRenameValue(ref.name);
                      }}
                      className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-navy-900 dark:hover:bg-navy-800 dark:hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${ref.name}`}
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          references: prev.references.filter(
                            (r) => r.id !== ref.id
                          ),
                        }))
                      }
                      className="rounded-md p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {ref.url && (
                  <p className="mt-1 truncate text-[11px] text-sky-700 dark:text-sky-400">
                    {ref.url}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Preview Modal */}
        {previewRef && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-navy-700 dark:bg-navy-900">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-navy-900 dark:text-white">
                    {previewRef.name}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {previewRef.docType}
                    {previewRef.pageCount ? ` • ${previewRef.pageCount} pages` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewRef(null)}
                  className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium dark:border-navy-700"
                >
                  Close
                </button>
              </div>
              {previewRef.isScannedOrUnreadable && (
                <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
                  Little or no extractable text was found in this PDF. Attach the original file manually in Gemini.
                </div>
              )}
              <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 dark:border-navy-800 dark:bg-navy-950 dark:text-slate-200">
                {previewRef.url
                  ? `Reference URL: ${previewRef.url}`
                  : previewRef.extractedText || '(No extracted text available)'}
              </pre>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
