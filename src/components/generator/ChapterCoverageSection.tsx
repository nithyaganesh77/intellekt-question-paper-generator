import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import {
  CoverageItem,
  CoverageItemType,
  ExamConfiguration,
  ValidationErrors,
} from '../../types/exam';
import { generateId } from '../../utils/sanitize';
import { Tooltip } from '../ui/Tooltip';

interface ChapterCoverageSectionProps {
  config: ExamConfiguration;
  errors: ValidationErrors;
  onChange: (updater: (prev: ExamConfiguration) => ExamConfiguration) => void;
}

const COVERAGE_TYPES: CoverageItemType[] = [
  'Chapter',
  'Unit',
  'Topic',
  'Subtopic',
  'Volume 1',
  'Volume 2',
  'Full Syllabus',
  'Custom',
];

export const ChapterCoverageSection: React.FC<ChapterCoverageSectionProps> = ({
  config,
  errors,
  onChange,
}) => {
  const [itemType, setItemType] = useState<CoverageItemType>('Chapter');
  const [itemLabel, setItemLabel] = useState('');

  const addCoverageItem = (type: CoverageItemType, labelText: string) => {
    const clean = labelText.trim();
    if (!clean) return;
    const item: CoverageItem = {
      id: generateId('cov'),
      type,
      label: clean,
    };
    onChange((prev) => ({
      ...prev,
      coverageItems: [...prev.coverageItems, item],
    }));
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const labelToUse =
      itemLabel.trim() ||
      (itemType === 'Volume 1' ||
      itemType === 'Volume 2' ||
      itemType === 'Full Syllabus'
        ? itemType
        : '');
    if (!labelToUse) return;
    addCoverageItem(itemType, labelToUse);
    setItemLabel('');
  };

  const removeItem = (id: string) => {
    onChange((prev) => ({
      ...prev,
      coverageItems: prev.coverageItems.filter((item) => item.id !== id),
    }));
  };

  return (
    <section
      aria-labelledby="heading-chapter-coverage"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-navy-800 dark:bg-navy-900/70"
    >
      <div className="mb-4">
        <h2
          id="heading-chapter-coverage"
          className="flex items-center text-base font-semibold text-navy-900 dark:text-white"
        >
          2. Chapter & Syllabus Coverage
          <Tooltip text="Specify chapter numbers, chapter names, topics, units, volumes, or full syllabus. Chapter lists are never hardcoded to avoid unverified assumptions." />
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Add one or more chapters, units, topics, or syllabus blocks as removable chips.
        </p>
      </div>

      {/* Quick chips */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => addCoverageItem('Full Syllabus', 'Full Syllabus')}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-300 focus-ring"
        >
          + Full Syllabus
        </button>
        <button
          type="button"
          onClick={() => addCoverageItem('Volume 1', 'Volume 1')}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-300 focus-ring"
        >
          + Volume 1
        </button>
        <button
          type="button"
          onClick={() => addCoverageItem('Volume 2', 'Volume 2')}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-300 focus-ring"
        >
          + Volume 2
        </button>
      </div>

      {/* Input builder */}
      <form onSubmit={handleAddSubmit} className="flex flex-col gap-2 sm:flex-row">
        <select
          aria-label="Coverage item type"
          value={itemType}
          onChange={(e) => setItemType(e.target.value as CoverageItemType)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 sm:w-40 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
        >
          {COVERAGE_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <input
          type="text"
          aria-label="Chapter, topic, or unit description"
          value={itemLabel}
          onChange={(e) => setItemLabel(e.target.value)}
          placeholder="e.g., Chapters 1–4, Ch 3: Quadratic Equations, Electrochemistry..."
          className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 placeholder:text-slate-400 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800 dark:bg-sky-600 dark:hover:bg-sky-500 focus-ring"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </form>

      {/* Active chips */}
      <div className="mt-3 flex flex-wrap gap-2">
        {config.coverageItems.map((item) => (
          <span
            key={item.id}
            className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 bg-navy-50 px-3 py-1 text-xs font-medium text-navy-900 dark:border-navy-700 dark:bg-navy-800 dark:text-sky-100"
          >
            <span className="rounded bg-navy-900/10 px-1.5 py-0.5 text-[10px] font-bold uppercase text-navy-800 dark:bg-sky-400/20 dark:text-sky-300">
              {item.type}
            </span>
            <span>{item.label}</span>
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              aria-label={`Remove ${item.label}`}
              className="ml-0.5 rounded-full p-0.5 text-slate-500 hover:bg-navy-200/70 hover:text-navy-950 dark:text-slate-300 dark:hover:bg-navy-700 focus-ring"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        ))}
      </div>
      {errors.coverageItems && (
        <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
          {errors.coverageItems}
        </p>
      )}

      {/* Excluded / Deleted Topics */}
      <div className="mt-4">
        <label
          htmlFor="textarea-excluded-topics"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
        >
          Excluded Chapters / Deleted / Rationalized Topics (Optional)
        </label>
        <textarea
          id="textarea-excluded-topics"
          rows={2}
          value={config.excludedTopics}
          onChange={(e) =>
            onChange((prev) => ({ ...prev, excludedTopics: e.target.value }))
          }
          placeholder="List any explicitly excluded chapters, deleted exercises, or rationalized board topics..."
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 placeholder:text-slate-400 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
        />
      </div>
    </section>
  );
};
