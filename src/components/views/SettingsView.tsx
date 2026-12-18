import React, { useState } from 'react';
import {
  ExternalLink,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { DEFAULT_GEMINI_URL, DEFAULT_SUBJECTS } from '../../constants/boards';
import { AppSettings } from '../../types/exam';
import { validateGeminiUrl } from '../../utils/validation';
import { useToast } from '../../context/ToastContext';
import { ConfirmModal } from '../ui/ConfirmModal';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onClearAllLocalData: () => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onClearAllLocalData,
}) => {
  const { showToast } = useToast();
  const [geminiUrlInput, setGeminiUrlInput] = useState(settings.geminiUrl);
  const [urlError, setUrlError] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [academyInput, setAcademyInput] = useState(settings.defaultAcademyName);
  const [sessionInput, setSessionInput] = useState(
    settings.defaultAcademicSession
  );
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const handleSaveGeminiUrl = () => {
    const check = validateGeminiUrl(geminiUrlInput);
    if (!check.valid || !check.normalizedUrl) {
      setUrlError(check.error ?? 'Invalid Gemini URL');
      return;
    }
    setUrlError('');
    setGeminiUrlInput(check.normalizedUrl);
    onUpdateSettings({
      ...settings,
      geminiUrl: check.normalizedUrl,
    });
    showToast('Preferred Gemini conversation URL saved.', 'success');
  };

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSubject.trim();
    if (!clean) return;
    if (
      DEFAULT_SUBJECTS.includes(clean) ||
      settings.customSubjects.includes(clean)
    ) {
      showToast(`"${clean}" is already in the subjects list.`, 'info');
      return;
    }
    onUpdateSettings({
      ...settings,
      customSubjects: [...settings.customSubjects, clean],
    });
    setNewSubject('');
    showToast(`Added custom subject "${clean}".`, 'success');
  };

  const handleRemoveSubject = (subj: string) => {
    onUpdateSettings({
      ...settings,
      customSubjects: settings.customSubjects.filter((s) => s !== subj),
    });
  };

  const handleSaveDefaults = () => {
    onUpdateSettings({
      ...settings,
      defaultAcademyName: academyInput.trim() || settings.defaultAcademyName,
      defaultAcademicSession:
        sessionInput.trim() || settings.defaultAcademicSession,
    });
    showToast('Default academy & session preferences saved.', 'success');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Gemini Conversation URL */}
      <section className="card-3d p-5">
        <h2 className="text-base font-bold text-navy-900 dark:text-white">
          Google Gemini Destination URL
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Enter the default Gemini workspace URL or a specific existing Gemini conversation URL (must use HTTPS on gemini.google.com). No API key is required.
        </p>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="url"
            aria-label="Preferred Gemini URL"
            value={geminiUrlInput}
            onChange={(e) => setGeminiUrlInput(e.target.value)}
            placeholder={DEFAULT_GEMINI_URL}
            className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
          />
          <button
            type="button"
            onClick={handleSaveGeminiUrl}
            className="btn-3d-primary inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold focus-ring"
          >
            <Save className="h-3.5 w-3.5" />
            Save URL
          </button>
          <button
            type="button"
            onClick={() => {
              setGeminiUrlInput(DEFAULT_GEMINI_URL);
              setUrlError('');
              onUpdateSettings({ ...settings, geminiUrl: DEFAULT_GEMINI_URL });
              showToast('Reset Gemini URL to default.', 'info');
            }}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-navy-700 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
        {urlError && (
          <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
            {urlError}
          </p>
        )}
        <div className="mt-3">
          <button
            type="button"
            onClick={() => {
              const check = validateGeminiUrl(settings.geminiUrl);
              if (check.valid && check.normalizedUrl) {
                window.open(
                  check.normalizedUrl,
                  '_blank',
                  'noopener,noreferrer'
                );
              }
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Test opening saved Gemini destination in new tab
          </button>
        </div>
      </section>

      {/* Additional Subjects */}
      <section className="card-3d p-5">
        <h2 className="text-base font-bold text-navy-900 dark:text-white">
          Subjects Configuration
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Built-in subjects: Mathematics, Physics, Chemistry. Add additional subjects (e.g., Biology, Computer Science, Science) below.
        </p>

        <form onSubmit={handleAddSubject} className="mt-3 flex gap-2">
          <input
            type="text"
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            placeholder="e.g., Biology, Computer Science, Accountancy"
            className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
          />
          <button
            type="submit"
            className="btn-3d-primary inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" />
            Add Subject
          </button>
        </form>

        <div className="mt-3 flex flex-wrap gap-2">
          {DEFAULT_SUBJECTS.map((s) => (
            <span
              key={s}
              className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:border-navy-700 dark:bg-navy-800 dark:text-slate-300"
            >
              {s} (Built-in)
            </span>
          ))}
          {settings.customSubjects.map((s) => (
            <span
              key={s}
              className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-900 dark:border-navy-700 dark:bg-navy-800 dark:text-sky-200"
            >
              {s}
              <button
                type="button"
                onClick={() => handleRemoveSubject(s)}
                aria-label={`Remove ${s}`}
                className="rounded-full p-0.5 hover:bg-navy-200 dark:hover:bg-navy-700"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      </section>

      {/* Defaults & Appearance */}
      <section className="card-3d p-5">
        <h2 className="text-base font-bold text-navy-900 dark:text-white">
          Academy Defaults & Theme
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Default Academy Branding
            </label>
            <input
              type="text"
              value={academyInput}
              onChange={(e) => setAcademyInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Default Academic Session
            </label>
            <input
              type="text"
              value={sessionInput}
              onChange={(e) => setSessionInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
            />
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Theme:
            </span>
            {(['light', 'dark'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => onUpdateSettings({ ...settings, theme: t })}
                className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize ${
                  settings.theme === t
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'border border-indigo-200 text-slate-700 dark:border-indigo-500/25 dark:text-slate-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleSaveDefaults}
            className="btn-3d-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Save className="h-3.5 w-3.5" />
            Save Defaults
          </button>
        </div>
      </section>

      {/* Privacy & Clear All Local Data */}
      <section className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5 dark:border-rose-900/60 dark:bg-rose-950/20">
        <h2 className="text-base font-bold text-rose-900 dark:text-rose-200">
          Privacy & Local Storage Reset
        </h2>
        <p className="mt-1 text-xs text-rose-800/90 dark:text-rose-300/90">
          All templates, reference files, generation history, and settings are stored exclusively in your browser (IndexedDB and LocalStorage). Clearing local data removes all custom templates, uploaded references, history logs, and resets settings.
        </p>
        <button
          type="button"
          onClick={() => setShowClearConfirm(true)}
          className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 focus-ring"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear All Local Data
        </button>
      </section>

      <ConfirmModal
        isOpen={showClearConfirm}
        title="Clear All Local Data?"
        message="This will permanently erase all Saved Templates, Reference Library files, Generation History, and custom Settings from this browser. This action cannot be undone."
        confirmLabel="Erase Everything"
        variant="danger"
        onConfirm={() => {
          void onClearAllLocalData();
          setShowClearConfirm(false);
        }}
        onCancel={() => setShowClearConfirm(false)}
      />
    </div>
  );
};
