import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  FileUp,
  Info,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  QUESTION_TYPES,
  QUICK_SECTION_MARKS,
} from '../../constants/boards';
import {
  CustomSection,
  ExamConfiguration,
  PatternMode,
  QuestionType,
  ReferenceItem,
  ValidationErrors,
} from '../../types/exam';
import { extractTextFromPdfFile } from '../../utils/pdfExtractor';
import { generateId } from '../../utils/sanitize';
import {
  calculateSectionMarksSummary,
  validateReferenceFile,
} from '../../utils/validation';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../ui/Badge';
import { NumberInput } from '../ui/NumberInput';

interface PatternBuilderSectionProps {
  config: ExamConfiguration;
  errors: ValidationErrors;
  onChange: (updater: (prev: ExamConfiguration) => ExamConfiguration) => void;
}

export const PatternBuilderSection: React.FC<PatternBuilderSectionProps> = ({
  config,
  errors,
  onChange,
}) => {
  const { showToast } = useToast();
  const templateFileRef = useRef<HTMLInputElement | null>(null);
  const [uploadingTemplate, setUploadingTemplate] = useState(false);

  const summary = calculateSectionMarksSummary(config.customSections);
  const marksMatch =
    Math.abs(summary.totalAttainableMarks - config.maxMarks) <= 0.001;

  const setPatternMode = (mode: PatternMode) => {
    onChange((prev) => ({ ...prev, patternMode: mode }));
  };

  const addSection = () => {
    const nextLetter = String.fromCharCode(
      65 + Math.min(config.customSections.length, 25)
    );
    const newSection: CustomSection = {
      id: generateId('sec'),
      name: `Section ${nextLetter}`,
      instructions: 'Answer all questions in this section.',
      questionType: 'Short Answer',
      questionsProvided: 4,
      questionsToAttempt: 4,
      marksPerQuestion: 3,
      internalChoiceRequirement: 'None',
      chapterPreferences: '',
    };
    onChange((prev) => ({
      ...prev,
      customSections: [...prev.customSections, newSection],
    }));
  };

  const updateSection = (
    id: string,
    patch: Partial<CustomSection>
  ) => {
    onChange((prev) => ({
      ...prev,
      customSections: prev.customSections.map((s) =>
        s.id === id ? { ...s, ...patch } : s
      ),
    }));
  };

  const duplicateSection = (sec: CustomSection) => {
    const clone: CustomSection = {
      ...sec,
      id: generateId('sec'),
      name: `${sec.name} (Copy)`,
    };
    onChange((prev) => ({
      ...prev,
      customSections: [...prev.customSections, clone],
    }));
  };

  const removeSection = (id: string) => {
    onChange((prev) => ({
      ...prev,
      customSections: prev.customSections.filter((s) => s.id !== id),
    }));
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= config.customSections.length) return;
    onChange((prev) => {
      const copy = [...prev.customSections];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return { ...prev, customSections: copy };
    });
  };

  const handleTemplatePdfUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateReferenceFile(file);
    if (!check.valid || check.kind !== 'pdf') {
      showToast('Please select a valid PDF file for the template.', 'error');
      return;
    }
    setUploadingTemplate(true);
    try {
      const res = await extractTextFromPdfFile(file);
      const refItem: ReferenceItem = {
        id: generateId('tplref'),
        name: file.name,
        kind: 'pdf',
        docType: 'Custom Template',
        board: config.board,
        classLevel: config.classLevel,
        subject: config.subject,
        extractedText: res.extractedText,
        fileSize: file.size,
        pageCount: res.pageCount,
        isScannedOrUnreadable: res.isScannedOrUnreadable,
        requiresManualGeminiAttachment: res.isScannedOrUnreadable,
        createdAt: new Date().toISOString(),
      };
      onChange((prev) => ({
        ...prev,
        references: [...prev.references, refItem],
        templatePattern: {
          ...prev.templatePattern,
          referenceId: refItem.id,
          referenceName: refItem.name,
        },
      }));
      if (res.warningMessage) {
        showToast(res.warningMessage, 'warning', 7000);
      } else {
        showToast(`Template "${file.name}" loaded.`, 'success');
      }
    } finally {
      setUploadingTemplate(false);
      if (templateFileRef.current) templateFileRef.current.value = '';
    }
  };

  return (
    <section
      aria-labelledby="heading-pattern-builder"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-navy-800 dark:bg-navy-900/70"
    >
      <div className="mb-4">
        <h2
          id="heading-pattern-builder"
          className="text-base font-semibold text-navy-900 dark:text-white"
        >
          4. Question Paper Pattern
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Choose Official Board Pattern, build a Custom Section Blueprint, or mirror an existing Template.
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {(
          [
            {
              mode: 'official' as const,
              title: 'Mode A: Official Board Pattern',
              desc: 'Verify current board blueprint or proportionally adapt.',
            },
            {
              mode: 'custom' as const,
              title: 'Mode B: Custom Pattern',
              desc: 'Dynamic section builder with exact mark checks.',
            },
            {
              mode: 'template' as const,
              title: 'Mode C: Template-Based',
              desc: 'Reproduce structure from a sample PDF or layout.',
            },
          ]
        ).map((item) => {
          const active = config.patternMode === item.mode;
          return (
            <button
              key={item.mode}
              type="button"
              onClick={() => setPatternMode(item.mode)}
              className={`rounded-xl border p-3 text-left transition-all focus-ring ${
                active
                  ? 'border-indigo-500 bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-lg shadow-indigo-500/25'
                  : 'border-indigo-200/80 bg-white/80 text-indigo-950 hover:bg-indigo-50/70 dark:border-indigo-500/20 dark:bg-navy-950/60 dark:text-slate-200 dark:hover:bg-navy-800'
              }`}
            >
              <p className="text-xs font-bold">{item.title}</p>
              <p
                className={`mt-1 text-[11px] ${
                  active ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {item.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Mode A */}
      {config.patternMode === 'official' && (
        <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs text-sky-950 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-100">
          <div className="flex items-start gap-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
            <div className="space-y-1">
              <p className="font-semibold">
                Official Board Pattern Verification Instructions
              </p>
              <p className="leading-relaxed">
                Gemini will verify the current{' '}
                <strong>
                  {config.board} {config.classLevel} {config.subject}
                </strong>{' '}
                blueprint for{' '}
                <strong>
                  {config.academicSession === 'Custom'
                    ? config.customAcademicSession
                    : config.academicSession}
                </strong>{' '}
                ({config.maxMarks} marks) — including section counts, marks per question, internal choices, and competency requirements. If no official blueprint exists for this mark total or class, it will build a proportionally adapted school assessment and label it clearly.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Mode B: Custom Section Builder */}
      {config.patternMode === 'custom' && (
        <div className="mt-4 space-y-3">
          {/* Totals Bar */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-xs ${
              marksMatch && !summary.hasInvalidSectionCounts
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                : 'border-rose-200 bg-rose-50/80 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
            }`}
          >
            <div className="flex flex-wrap items-center gap-3">
              <span>
                <strong>Attainable Total:</strong> {summary.totalAttainableMarks} /{' '}
                {config.maxMarks} marks
              </span>
              <span className="text-slate-600 dark:text-slate-300">
                <strong>Printed Marks (incl. choices):</strong>{' '}
                {summary.totalPrintedMarks} marks
              </span>
              <Badge variant={marksMatch ? 'emerald' : 'rose'}>
                {marksMatch ? 'Exact Match' : 'Mismatch'}
              </Badge>
            </div>
            {!marksMatch && summary.totalAttainableMarks > 0 && (
              <button
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    maxMarks: summary.totalAttainableMarks,
                  }))
                }
                className="rounded-lg bg-navy-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-navy-800 dark:bg-sky-600"
              >
                Set Max Marks to {summary.totalAttainableMarks}
              </button>
            )}
          </div>

          {/* Section Cards */}
          {config.customSections.map((sec, idx) => {
            const secAttainable =
              (Number(sec.questionsToAttempt) || 0) *
              (Number(sec.marksPerQuestion) || 0);
            const secPrinted =
              (Number(sec.questionsProvided) || 0) *
              (Number(sec.marksPerQuestion) || 0);

            return (
              <div
                key={sec.id}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 dark:border-navy-800 dark:bg-navy-950/60"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      aria-label={`Section ${idx + 1} name`}
                      value={sec.name}
                      onChange={(e) =>
                        updateSection(sec.id, { name: e.target.value })
                      }
                      className="w-36 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-navy-900 dark:border-navy-700 dark:bg-navy-900 dark:text-white focus-ring"
                    />
                    <Badge variant="navy">
                      {sec.questionsToAttempt} × {sec.marksPerQuestion} ={' '}
                      {secAttainable} marks
                    </Badge>
                    {secPrinted !== secAttainable && (
                      <Badge variant="slate">Printed: {secPrinted}</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSection(idx, -1)}
                      aria-label="Move section up"
                      className="rounded p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30 dark:hover:bg-navy-800"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === config.customSections.length - 1}
                      onClick={() => moveSection(idx, 1)}
                      aria-label="Move section down"
                      className="rounded p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30 dark:hover:bg-navy-800"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateSection(sec)}
                      aria-label="Duplicate section"
                      className="rounded p-1 text-slate-500 hover:bg-slate-200 dark:hover:bg-navy-800"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSection(sec.id)}
                      aria-label="Remove section"
                      className="rounded p-1 text-slate-500 hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      Question Type
                    </label>
                    <select
                      value={sec.questionType}
                      onChange={(e) =>
                        updateSection(sec.id, {
                          questionType: e.target.value as QuestionType,
                        })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-navy-700 dark:bg-navy-900 dark:text-slate-100 focus-ring"
                    >
                      {QUESTION_TYPES.map((qt) => (
                        <option key={qt} value={qt}>
                          {qt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      Questions Provided
                    </label>
                    <NumberInput
                      min={1}
                      max={100}
                      ariaLabel={`${sec.name} questions provided`}
                      value={sec.questionsProvided}
                      onValueChange={(provided) => {
                        updateSection(sec.id, {
                          questionsProvided: provided,
                          questionsToAttempt:
                            provided > 0
                              ? Math.min(sec.questionsToAttempt, provided)
                              : sec.questionsToAttempt,
                        });
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-navy-700 dark:bg-navy-900 dark:text-slate-100 focus-ring"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      Questions to Attempt
                    </label>
                    <NumberInput
                      min={1}
                      max={Math.max(1, sec.questionsProvided)}
                      ariaLabel={`${sec.name} questions to attempt`}
                      value={sec.questionsToAttempt}
                      onValueChange={(attempt) => {
                        updateSection(sec.id, { questionsToAttempt: attempt });
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-navy-700 dark:bg-navy-900 dark:text-slate-100 focus-ring"
                    />
                  </div>
                </div>

                {/* Marks per question */}
                <div className="mt-3">
                  <span className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    Marks per Question
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {QUICK_SECTION_MARKS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() =>
                          updateSection(sec.id, { marksPerQuestion: m })
                        }
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                          sec.marksPerQuestion === m
                            ? 'bg-navy-900 text-white dark:bg-sky-600'
                            : 'border border-slate-300 bg-white text-slate-700 dark:border-navy-700 dark:bg-navy-900 dark:text-slate-300'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                    <NumberInput
                      min={0.5}
                      step={0.5}
                      ariaLabel="Custom marks per question"
                      value={sec.marksPerQuestion}
                      onValueChange={(marks) =>
                        updateSection(sec.id, { marksPerQuestion: marks })
                      }
                      className="w-20 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs dark:border-navy-700 dark:bg-navy-900 dark:text-slate-100 focus-ring"
                    />
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <input
                    type="text"
                    value={sec.internalChoiceRequirement}
                    onChange={(e) =>
                      updateSection(sec.id, {
                        internalChoiceRequirement: e.target.value,
                      })
                    }
                    placeholder="Internal choice rule (e.g., 2 OR choices)"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-navy-700 dark:bg-navy-900 dark:text-slate-100 focus-ring"
                  />
                  <input
                    type="text"
                    value={sec.chapterPreferences}
                    onChange={(e) =>
                      updateSection(sec.id, {
                        chapterPreferences: e.target.value,
                      })
                    }
                    placeholder="Chapter preference (optional)"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-navy-700 dark:bg-navy-900 dark:text-slate-100 focus-ring"
                  />
                </div>
                <input
                  type="text"
                  value={sec.instructions}
                  onChange={(e) =>
                    updateSection(sec.id, { instructions: e.target.value })
                  }
                  placeholder="Section instructions (e.g., Attempt any 3 out of 4 questions)"
                  className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-navy-700 dark:bg-navy-900 dark:text-slate-100 focus-ring"
                />
              </div>
            );
          })}

          <button
            type="button"
            onClick={addSection}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-navy-400 bg-navy-50/40 px-4 py-2.5 text-xs font-semibold text-navy-900 hover:bg-navy-50 dark:border-sky-600/70 dark:bg-navy-950 dark:text-sky-300 focus-ring"
          >
            <Plus className="h-4 w-4" />
            Add Section
          </button>
          {errors.customSections && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.customSections}
            </p>
          )}
        </div>
      )}

      {/* Mode C: Template-Based Pattern */}
      {config.patternMode === 'template' && (
        <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-navy-800 dark:bg-navy-950/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-navy-900 dark:text-white">
                Upload Template Question Paper PDF or Describe Pattern
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Gemini will mirror the layout, numbering, and mark distribution without copying unrelated questions.
              </p>
            </div>
            <div>
              <input
                ref={templateFileRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => void handleTemplatePdfUpload(e)}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => templateFileRef.current?.click()}
                disabled={uploadingTemplate}
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 dark:bg-sky-600 focus-ring"
              >
                {uploadingTemplate ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <FileUp className="h-3.5 w-3.5" />
                )}
                Upload Template PDF
              </button>
            </div>
          </div>

          {config.references.length > 0 && (
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Or Link an Attached Reference as Template
              </label>
              <select
                value={config.templatePattern.referenceId ?? ''}
                onChange={(e) => {
                  const id = e.target.value;
                  const ref = config.references.find((r) => r.id === id);
                  onChange((prev) => ({
                    ...prev,
                    templatePattern: {
                      ...prev.templatePattern,
                      referenceId: id || undefined,
                      referenceName: ref?.name,
                    },
                  }));
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-navy-700 dark:bg-navy-900 dark:text-slate-100 focus-ring"
              >
                <option value="">-- None selected --</option>
                {config.references.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.docType})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              Manual Template Structure Description
            </label>
            <textarea
              rows={3}
              value={config.templatePattern.manualPatternText}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  templatePattern: {
                    ...prev.templatePattern,
                    manualPatternText: e.target.value,
                  },
                }))
              }
              placeholder="Describe the section structure, question numbering, internal choices, and layout to mirror..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-navy-700 dark:bg-navy-900 dark:text-slate-100 focus-ring"
            />
          </div>
          {errors.templatePattern && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {errors.templatePattern}
            </p>
          )}
        </div>
      )}
    </section>
  );
};
