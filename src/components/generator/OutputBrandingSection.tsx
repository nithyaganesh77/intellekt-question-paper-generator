import React from 'react';
import { Info, RotateCcw } from 'lucide-react';
import {
  generateAutoTestCode,
  OUTPUT_OPTIONS,
} from '../../constants/boards';
import { formatDateDmy } from '../../utils/sanitize';
import { NumberInput } from '../ui/NumberInput';
import {
  ExamConfiguration,
  OutputFormatOption,
  PageCountOption,
  PaperSizeOption,
  ValidationErrors,
} from '../../types/exam';

interface OutputBrandingSectionProps {
  config: ExamConfiguration;
  errors: ValidationErrors;
  onChange: (updater: (prev: ExamConfiguration) => ExamConfiguration) => void;
}

export const OutputBrandingSection: React.FC<OutputBrandingSectionProps> = ({
  config,
  errors,
  onChange,
}) => {
  const toggleOutput = (key: OutputFormatOption) => {
    onChange((prev) => {
      const exists = prev.outputs.includes(key);
      if (key === 'question-paper-only' || key === 'answer-key-only') {
        return {
          ...prev,
          outputs: exists ? [] : [key],
        };
      }
      const filtered = prev.outputs.filter(
        (o) => o !== 'question-paper-only' && o !== 'answer-key-only'
      );
      const next = exists
        ? filtered.filter((o) => o !== key)
        : [...filtered, key];
      return { ...prev, outputs: next };
    });
  };

  return (
    <section
      aria-labelledby="heading-output-branding"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-navy-800 dark:bg-navy-900/70"
    >
      <div className="mb-4">
        <h2
          id="heading-output-branding"
          className="text-base font-semibold text-navy-900 dark:text-white"
        >
          6. Output Deliverables & Document Branding
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Select the files Gemini should generate, page layout targets, and academy header branding.
        </p>
      </div>

      {/* Output format buttons */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {OUTPUT_OPTIONS.map((opt) => {
          const active = config.outputs.includes(opt.key);
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => toggleOutput(opt.key)}
              aria-pressed={active}
              className={`rounded-xl border p-3 text-left transition-all focus-ring ${
                active
                  ? 'border-indigo-500 bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-lg shadow-indigo-500/25'
                  : 'border-indigo-200/80 bg-white/80 text-indigo-950 hover:bg-indigo-50/70 dark:border-indigo-500/20 dark:bg-navy-950/60 dark:text-slate-200 dark:hover:bg-navy-800'
              }`}
            >
              <p className="text-xs font-bold">{opt.label}</p>
              <p
                className={`mt-0.5 text-[11px] ${
                  active ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {opt.description}
              </p>
            </button>
          );
        })}
      </div>
      {errors.outputs && (
        <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
          {errors.outputs}
        </p>
      )}

      <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600 dark:border-navy-800 dark:bg-navy-950/70 dark:text-slate-300">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-700 dark:text-sky-400" />
        <span>
          These settings instruct Gemini which downloadable documents to prepare. This local app generates the prompt only and never displays fake generated PDFs.
        </span>
      </div>

      {/* Page Count & Paper Size */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Page Count Target
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'auto' as const, label: 'Auto Pagination' },
                { id: '2' as const, label: '2 Pages' },
                { id: '3' as const, label: '3 Pages' },
                { id: '4' as const, label: '4 Pages' },
                { id: 'custom' as const, label: 'Custom' },
              ] satisfies { id: PageCountOption; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onChange((prev) => ({ ...prev, pageCountOption: opt.id }))
                }
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                  config.pageCountOption === opt.id
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'border border-indigo-200/80 bg-white/80 text-slate-700 dark:border-indigo-500/20 dark:bg-navy-950 dark:text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {config.pageCountOption === 'custom' && (
            <NumberInput
              min={1}
              max={40}
              ariaLabel="Custom page count"
              value={config.customPageCount}
              onValueChange={(pages) =>
                onChange((prev) => ({
                  ...prev,
                  customPageCount: pages,
                }))
              }
              className="mt-2 w-28 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
            />
          )}
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
            Paper Size
          </span>
          <div className="flex gap-2">
            {(['A4', 'Letter'] as PaperSizeOption[]).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() =>
                  onChange((prev) => ({ ...prev, paperSize: size }))
                }
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold ${
                  config.paperSize === size
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'border border-indigo-200/80 bg-white/80 text-slate-700 dark:border-indigo-500/20 dark:bg-navy-950 dark:text-slate-300'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Academy Branding & Test Date */}
      <div className="mt-5 border-t border-slate-200 pt-4 dark:border-navy-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200">
            Question Paper Header & Test Date
          </span>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={config.branding.enabled}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  branding: {
                    ...prev.branding,
                    enabled: e.target.checked,
                    academyName:
                      prev.branding.academyName || 'Intellekt',
                  },
                }))
              }
              className="h-4 w-4 rounded border-slate-300 text-navy-900"
            />
            Include &quot;Intellekt®&quot; compact header at top of paper
          </label>
        </div>

        {config.branding.enabled && (
          <div className="mt-2.5 rounded-xl border border-indigo-200/80 bg-white px-3 py-2 text-center shadow-xs dark:border-indigo-500/20 dark:bg-navy-950/90">
            <p className="font-['Roboto',sans-serif] text-base font-extrabold leading-tight text-[#000054] dark:text-indigo-200">
              {(config.branding.academyName || 'Intellekt').trim() || 'Intellekt'}
              <sup className="relative -top-1.5 ml-0.5 text-[9px] font-bold">®</sup>
            </p>
            <p className="mt-0.5 text-[10px] leading-tight text-slate-700 dark:text-slate-300">
              No. 1A, Marudhakutty Street, KK Pudhur, Saibaba Colony, Coimbatore – 641038
            </p>
            <p className="mt-0.5 text-[10px] leading-tight text-slate-800 dark:text-slate-200">
              <strong>Admissions &amp; Enquiries:</strong> +91 96770 20049 |{' '}
              <strong>Web:</strong> www.intellektgenie.com |{' '}
              <em>ISO 9001:2015 Certified</em>
            </p>
          </div>
        )}

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {config.branding.enabled && (
            <div>
              <label
                htmlFor="input-academy-header"
                className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
              >
                Starting Header Name
              </label>
              <input
                id="input-academy-header"
                type="text"
                value={config.branding.academyName}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    branding: {
                      ...prev.branding,
                      academyName: e.target.value,
                      headerText: e.target.value,
                    },
                  }))
                }
                placeholder="Intellekt"
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="input-test-date"
              className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
            >
              Test Date (Day-Month-Year)
            </label>
            <div className="flex gap-1.5">
              <input
                id="input-test-date"
                type="date"
                value={config.branding.testDate ?? ''}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    branding: {
                      ...prev.branding,
                      testDate: e.target.value,
                    },
                  }))
                }
                className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
              />
              {config.branding.testDate && (
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      branding: { ...prev.branding, testDate: '' },
                    }))
                  }
                  className="rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50 dark:border-navy-700 dark:text-slate-300"
                >
                  Clear
                </button>
              )}
            </div>
            {config.branding.testDate && (
              <p className="mt-1 text-[11px] font-medium text-indigo-700 dark:text-cyan-300">
                Printed format: {formatDateDmy(config.branding.testDate)}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="input-test-code"
                className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300"
              >
                Test Code (Auto-Generated)
              </label>
              {config.branding.isTestCodeCustom && (
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      branding: {
                        ...prev.branding,
                        isTestCodeCustom: false,
                        testCode: '',
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:underline dark:text-sky-400"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset to Auto
                </button>
              )}
            </div>
            <input
              id="input-test-code"
              type="text"
              value={
                config.branding.isTestCodeCustom
                  ? (config.branding.testCode ?? '')
                  : generateAutoTestCode(config)
              }
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  branding: {
                    ...prev.branding,
                    isTestCodeCustom: true,
                    testCode: e.target.value,
                  },
                }))
              }
              placeholder="e.g., SB10P - Volume 1 or C12M - Chp 1,2,3,4"
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
            />
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Format: Board + Class + Subject - Portion (e.g., SB10P - Volume 1, C12M - Chp 1,2,3,4).
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
