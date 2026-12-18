import React from 'react';
import { ExamConfiguration } from '../../types/exam';

interface AdditionalNotesSectionProps {
  config: ExamConfiguration;
  onChange: (updater: (prev: ExamConfiguration) => ExamConfiguration) => void;
}

export const AdditionalNotesSection: React.FC<AdditionalNotesSectionProps> = ({
  config,
  onChange,
}) => {
  return (
    <section
      aria-labelledby="heading-additional-notes"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-navy-800 dark:bg-navy-900/70"
    >
      <div className="mb-3">
        <h2
          id="heading-additional-notes"
          className="text-base font-semibold text-navy-900 dark:text-white"
        >
          7. Additional Instructions (Optional)
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Add special formatting preferences, question focus notes, or teacher directives.
        </p>
      </div>
      <textarea
        rows={3}
        aria-label="Additional custom instructions"
        value={config.additionalInstructions}
        onChange={(e) =>
          onChange((prev) => ({
            ...prev,
            additionalInstructions: e.target.value,
          }))
        }
        placeholder="e.g., Ensure two case-based questions focus on real-life quadratic applications; include graph grids where needed..."
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 placeholder:text-slate-400 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
      />
    </section>
  );
};
