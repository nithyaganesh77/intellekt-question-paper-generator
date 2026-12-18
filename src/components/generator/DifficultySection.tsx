import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { DIFFICULTY_PRESETS } from '../../constants/boards';
import {
  DifficultyPreset,
  ExamConfiguration,
  ValidationErrors,
} from '../../types/exam';
import { generateId } from '../../utils/sanitize';
import { Badge } from '../ui/Badge';

interface DifficultySectionProps {
  config: ExamConfiguration;
  errors: ValidationErrors;
  onChange: (updater: (prev: ExamConfiguration) => ExamConfiguration) => void;
}

export const DifficultySection: React.FC<DifficultySectionProps> = ({
  config,
  errors,
  onChange,
}) => {
  const [cwLabel, setCwLabel] = useState('');
  const [cwWeight, setCwWeight] = useState('');

  const diffTotal =
    config.difficulty.foundational +
    config.difficulty.application +
    config.difficulty.hots;

  const applyPreset = (presetName: DifficultyPreset) => {
    const found = DIFFICULTY_PRESETS.find((d) => d.preset === presetName);
    if (!found) {
      onChange((prev) => ({
        ...prev,
        difficulty: { ...prev.difficulty, preset: 'Custom' },
      }));
      return;
    }
    onChange((prev) => ({
      ...prev,
      difficulty: {
        preset: found.preset,
        foundational: found.foundational,
        application: found.application,
        hots: found.hots,
      },
    }));
  };

  const updateSlider = (
    field: 'foundational' | 'application' | 'hots',
    value: number
  ) => {
    const clamped = Math.max(0, Math.min(100, value));
    onChange((prev) => ({
      ...prev,
      difficulty: {
        ...prev.difficulty,
        preset: 'Custom',
        [field]: clamped,
      },
    }));
  };

  const normalizeTo100 = () => {
    if (diffTotal <= 0) {
      applyPreset('Board Standard');
      return;
    }
    const f = Math.round((config.difficulty.foundational / diffTotal) * 100);
    const a = Math.round((config.difficulty.application / diffTotal) * 100);
    const h = 100 - f - a;
    onChange((prev) => ({
      ...prev,
      difficulty: {
        ...prev.difficulty,
        foundational: f,
        application: a,
        hots: Math.max(0, h),
      },
    }));
  };

  const addChapterWeightage = () => {
    if (!cwLabel.trim() || !cwWeight.trim()) return;
    onChange((prev) => ({
      ...prev,
      chapterWeightages: [
        ...prev.chapterWeightages,
        {
          id: generateId('cw'),
          chapterLabel: cwLabel.trim(),
          weightagePercentOrMarks: cwWeight.trim(),
        },
      ],
    }));
    setCwLabel('');
    setCwWeight('');
  };

  return (
    <section
      aria-labelledby="heading-difficulty"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-navy-800 dark:bg-navy-900/70"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="heading-difficulty"
            className="text-base font-semibold text-navy-900 dark:text-white"
          >
            5. Difficulty & Chapter Weightage
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Target cognitive distribution (unless overridden by an official blueprint).
          </p>
        </div>
        <Badge variant={diffTotal === 100 ? 'emerald' : 'rose'}>
          Total: {diffTotal}%
        </Badge>
      </div>

      {/* Presets */}
      <div className="mb-4 flex flex-wrap gap-1.5">
        {DIFFICULTY_PRESETS.map((p) => (
          <button
            key={p.preset}
            type="button"
            onClick={() => applyPreset(p.preset)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-ring ${
              config.difficulty.preset === p.preset
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25'
                : 'border border-indigo-200/80 bg-white/80 text-slate-700 hover:bg-indigo-50 dark:border-indigo-500/20 dark:bg-navy-950 dark:text-slate-300'
            }`}
          >
            {p.preset}
          </button>
        ))}
        <button
          type="button"
          onClick={() => applyPreset('Custom')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-ring ${
            config.difficulty.preset === 'Custom'
              ? 'bg-navy-900 text-white dark:bg-sky-600'
              : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-300'
          }`}
        >
          Custom
        </button>
      </div>

      {/* Sliders */}
      <div className="space-y-3">
        {(
          [
            {
              key: 'foundational' as const,
              label: 'Foundational & Direct Questions',
              color: 'accent-emerald-600',
            },
            {
              key: 'application' as const,
              label: 'Application & Analytical Questions',
              color: 'accent-navy-700',
            },
            {
              key: 'hots' as const,
              label: 'HOTS & Case-Based Questions',
              color: 'accent-amber-600',
            },
          ]
        ).map((item) => (
          <div key={item.key}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-200">
                {item.label}
              </span>
              <span className="font-bold text-navy-900 dark:text-sky-300">
                {config.difficulty[item.key]}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              aria-label={item.label}
              value={config.difficulty[item.key]}
              onChange={(e) => updateSlider(item.key, Number(e.target.value))}
              className={`w-full cursor-pointer ${item.color}`}
            />
          </div>
        ))}
      </div>

      {diffTotal !== 100 && (
        <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
          <span>{errors.difficulty}</span>
          <button
            type="button"
            onClick={normalizeTo100}
            className="rounded bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
          >
            Normalize to 100%
          </button>
        </div>
      )}

      {/* Chapter-wise weightage */}
      <div className="mt-5 border-t border-slate-200 pt-4 dark:border-navy-800">
        <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
          Chapter-Wise Weightage Control
        </span>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'proportional' as const, label: 'Proportional to Board Syllabus' },
              { id: 'equal' as const, label: 'Equal Across Selected Chapters' },
              { id: 'custom' as const, label: 'Custom Chapter Allocation' },
            ]
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() =>
                onChange((prev) => ({ ...prev, chapterWeightageMode: mode.id }))
              }
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                config.chapterWeightageMode === mode.id
                  ? 'bg-navy-900 text-white dark:bg-sky-600'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-300'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {config.chapterWeightageMode === 'custom' && (
          <div className="mt-3 space-y-2">
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={cwLabel}
                onChange={(e) => setCwLabel(e.target.value)}
                placeholder="Chapter / Unit (e.g., Chapter 1)"
                className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
              />
              <input
                type="text"
                value={cwWeight}
                onChange={(e) => setCwWeight(e.target.value)}
                placeholder="Weightage (e.g., 25% or 20 marks)"
                className="sm:w-44 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={addChapterWeightage}
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-sky-600"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
            {config.chapterWeightages.map((cw) => (
              <div
                key={cw.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-navy-800"
              >
                <span>
                  <strong>{cw.chapterLabel}</strong>: {cw.weightagePercentOrMarks}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      chapterWeightages: prev.chapterWeightages.filter(
                        (item) => item.id !== cw.id
                      ),
                    }))
                  }
                  aria-label={`Remove ${cw.chapterLabel}`}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
