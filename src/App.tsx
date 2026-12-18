import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  createDefaultExamConfig,
} from './constants/boards';
import { generateMasterPrompt } from './engine/promptGenerator';
import {
  clearAllLocalStorageData,
  deleteHistoryEntry,
  deleteLibraryReference,
  deleteTemplate,
  listHistoryEntries,
  listLibraryReferences,
  listTemplates,
  restoreStarterTemplates,
  saveHistoryEntry,
  saveLibraryReference,
  saveTemplate,
} from './storage/indexedDb';
import {
  clearAppSettings,
  getDefaultAppSettings,
  loadAppSettings,
  saveAppSettings,
} from './storage/localStorage';
import {
  ActiveNavSection,
  AppSettings,
  ExamConfiguration,
  GenerationHistoryEntry,
  ReferenceItem,
  SavedTemplate,
} from './types/exam';
import { copyToClipboard, downloadTextFile } from './utils/clipboard';
import { generateId } from './utils/sanitize';
import {
  hasValidationErrors,
  validateExamConfiguration,
  validateGeminiUrl,
} from './utils/validation';
import { ToastProvider, useToast } from './context/ToastContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { AmbientBackground } from './components/layout/AmbientBackground';
import { ExamConfigForm } from './components/generator/ExamConfigForm';
import { PromptPreviewPane } from './components/generator/PromptPreviewPane';
import { AttachmentChecklistModal } from './components/generator/AttachmentChecklistModal';
import { ClipboardFallbackModal } from './components/generator/ClipboardFallbackModal';
import { SavedTemplatesView } from './components/views/SavedTemplatesView';
import { ReferenceLibraryView } from './components/views/ReferenceLibraryView';
import { GenerationHistoryView } from './components/views/GenerationHistoryView';
import { SettingsView } from './components/views/SettingsView';
import { ConfirmModal } from './components/ui/ConfirmModal';

const AppWorkspace: React.FC = () => {
  const { showToast } = useToast();

  const [settings, setSettings] = useState<AppSettings>(() => loadAppSettings());
  const [activeNav, setActiveNav] = useState<ActiveNavSection>('generator');
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [config, setConfig] = useState<ExamConfiguration>(() => {
    const initial = createDefaultExamConfig();
    const loaded = loadAppSettings();
    return {
      ...initial,
      academicSession: loaded.defaultAcademicSession || initial.academicSession,
      branding: {
        ...initial.branding,
        academyName: loaded.defaultAcademyName || initial.branding.academyName,
        headerText: loaded.defaultAcademyName || initial.branding.headerText,
      },
    };
  });

  const [isManuallyEdited, setIsManuallyEdited] = useState(false);
  const [manualPromptText, setManualPromptText] = useState('');

  const [templates, setTemplates] = useState<SavedTemplate[]>([]);
  const [libraryRefs, setLibraryRefs] = useState<ReferenceItem[]>([]);
  const [history, setHistory] = useState<GenerationHistoryEntry[]>([]);

  const [showRegenConfirm, setShowRegenConfirm] = useState(false);
  const [showChecklistModal, setShowChecklistModal] = useState(false);
  const [showClipboardFallback, setShowClipboardFallback] = useState(false);
  const [showQuickSaveModal, setShowQuickSaveModal] = useState(false);
  const [quickTemplateName, setQuickTemplateName] = useState('');

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Load IndexedDB stores on startup
  useEffect(() => {
    let active = true;
    const loadAll = async () => {
      try {
        const [tpls, refs, hist] = await Promise.all([
          listTemplates(),
          listLibraryReferences(),
          listHistoryEntries(),
        ]);
        if (!active) return;
        setTemplates(tpls);
        setLibraryRefs(refs);
        setHistory(hist);
      } catch {
        showToast('Could not load local storage items.', 'error');
      }
    };
    void loadAll();
    return () => {
      active = false;
    };
  }, [showToast]);

  const updateSettings = useCallback((next: AppSettings) => {
    setSettings(next);
    saveAppSettings(next);
  }, []);

  const validationErrors = useMemo(
    () => validateExamConfiguration(config),
    [config]
  );

  const generatedResult = useMemo(
    () => generateMasterPrompt(config),
    [config]
  );

  const activePrompt = isManuallyEdited
    ? manualPromptText
    : generatedResult.prompt;

  const handlePromptEdit = (newText: string) => {
    setIsManuallyEdited(true);
    setManualPromptText(newText);
  };

  const handleRestoreAutoPrompt = () => {
    setIsManuallyEdited(false);
    setManualPromptText('');
    showToast('Restored automatically generated prompt.', 'info');
  };

  const commitGenerateAndLog = async (useAutoFresh: boolean) => {
    if (hasValidationErrors(validationErrors)) {
      showToast('Please fix validation errors before generating.', 'error');
      return;
    }
    const finalPrompt = useAutoFresh
      ? generatedResult.prompt
      : activePrompt;

    if (useAutoFresh) {
      setIsManuallyEdited(false);
      setManualPromptText('');
    }

    const chapterSummary = config.coverageItems
      .map((c) => c.label)
      .join(', ');

    const entry: GenerationHistoryEntry = {
      id: generateId('hist'),
      createdAt: new Date().toISOString(),
      board: config.board,
      classLevel: config.classLevel,
      subject: config.subject,
      chapterSummary,
      maxMarks: config.maxMarks,
      selectedSources: [...config.selectedSources],
      prompt: finalPrompt,
      wasManuallyEdited: !useAutoFresh && isManuallyEdited,
      config: structuredClone(config),
    };

    await saveHistoryEntry(entry);
    const updatedHistory = await listHistoryEntries();
    setHistory(updatedHistory);
    showToast('Master prompt generated and saved to History.', 'success');
    setShowChecklistModal(true);
  };

  const handleGenerateClick = () => {
    if (hasValidationErrors(validationErrors)) {
      showToast('Please fix validation errors before generating.', 'error');
      return;
    }
    if (isManuallyEdited) {
      setShowRegenConfirm(true);
      return;
    }
    void commitGenerateAndLog(true);
  };

  const handleCopyPrompt = async (): Promise<boolean> => {
    const res = await copyToClipboard(activePrompt);
    if (res.success) {
      showToast(
        'Prompt copied successfully. Paste it into Gemini and submit.',
        'success'
      );
      return true;
    }
    setShowClipboardFallback(true);
    return false;
  };

  const handleOpenGemini = () => {
    const check = validateGeminiUrl(settings.geminiUrl);
    if (!check.valid || !check.normalizedUrl) {
      showToast(
        check.error ?? 'Invalid Gemini URL in Settings.',
        'error'
      );
      return;
    }
    window.open(check.normalizedUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyAndOpenGemini = async () => {
    const check = validateGeminiUrl(settings.geminiUrl);
    if (!check.valid || !check.normalizedUrl) {
      showToast(
        check.error ?? 'Invalid Gemini URL in Settings.',
        'error'
      );
      return;
    }
    const res = await copyToClipboard(activePrompt);
    if (res.success) {
      showToast(
        'Prompt copied successfully. Paste it into Gemini and submit.',
        'success',
        6000
      );
      window.open(check.normalizedUrl, '_blank', 'noopener,noreferrer');
    } else {
      setShowClipboardFallback(true);
      showToast(
        'Clipboard access blocked. Copy manually from the dialog, then open Gemini.',
        'warning'
      );
    }
  };

  const buildPromptExportName = (ext: 'txt' | 'md') => {
    const board =
      config.board === 'Tamil Nadu State Board' ? 'TNStateBoard' : config.board;
    const cls = config.classLevel.replace(/\s+/g, '');
    return `Intellekt_${board}_${cls}_${config.subject}_${config.maxMarks}Marks_Prompt.${ext}`;
  };

  const handleSaveToLibrary = async (item: ReferenceItem) => {
    await saveLibraryReference(item);
    setLibraryRefs(await listLibraryReferences());
  };

  const handleSaveTemplate = async (tpl: SavedTemplate) => {
    await saveTemplate(tpl);
    setTemplates(await listTemplates());
  };

  const handleDeleteTemplate = async (id: string) => {
    await deleteTemplate(id);
    setTemplates(await listTemplates());
    showToast('Template deleted.', 'info');
  };

  const handleRestoreStarters = async () => {
    const restored = await restoreStarterTemplates();
    setTemplates(restored);
    showToast('Starter templates restored.', 'success');
  };

  const handleLoadTemplate = (tpl: SavedTemplate) => {
    setConfig(structuredClone(tpl.config));
    setIsManuallyEdited(false);
    setManualPromptText('');
    setActiveNav('generator');
    showToast(`Loaded template "${tpl.name}".`, 'success');
  };

  const handleQuickSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTemplateName.trim()) return;
    const now = new Date().toISOString();
    const tpl: SavedTemplate = {
      id: generateId('tpl'),
      name: quickTemplateName.trim(),
      description: `${config.board} ${config.classLevel} ${config.subject} — ${config.maxMarks} marks`,
      isStarterPreset: false,
      createdAt: now,
      updatedAt: now,
      config: structuredClone(config),
    };
    await handleSaveTemplate(tpl);
    setQuickTemplateName('');
    setShowQuickSaveModal(false);
    showToast(`Saved "${tpl.name}" to Templates.`, 'success');
  };

  const handleClearAllData = async () => {
    await clearAllLocalStorageData();
    clearAppSettings();
    const freshSettings = getDefaultAppSettings();
    setSettings(freshSettings);
    setConfig(createDefaultExamConfig());
    setIsManuallyEdited(false);
    setManualPromptText('');
    setTemplates(await listTemplates());
    setLibraryRefs([]);
    setHistory([]);
    showToast('All local data cleared and defaults restored.', 'info');
  };

  return (
    <div className="relative min-h-screen text-slate-900 dark:text-slate-100">
      <AmbientBackground />
      <Sidebar
        activeSection={activeNav}
        onSelectSection={setActiveNav}
        templateCount={templates.length}
        libraryCount={libraryRefs.length}
        historyCount={history.length}
        desktopOpen={desktopSidebarOpen}
        onCloseDesktop={() => setDesktopSidebarOpen(false)}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div
        className={`flex min-h-screen flex-col transition-[padding] duration-300 ease-out ${
          desktopSidebarOpen ? 'lg:pl-64' : 'lg:pl-0'
        }`}
      >
        <Header
          activeSection={activeNav}
          theme={settings.theme}
          desktopSidebarOpen={desktopSidebarOpen}
          onOpenDesktopSidebar={() => setDesktopSidebarOpen(true)}
          onToggleTheme={() =>
            updateSettings({
              ...settings,
              theme: settings.theme === 'dark' ? 'light' : 'dark',
            })
          }
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onQuickSaveTemplate={() => {
            setQuickTemplateName(
              `${config.board} ${config.classLevel} ${config.subject} (${config.maxMarks} Marks)`
            );
            setShowQuickSaveModal(true);
          }}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            {activeNav === 'generator' && (
              <motion.div
                key="generator"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="grid grid-cols-1 gap-6 lg:grid-cols-12"
              >
                <div className="lg:col-span-7">
                  <ExamConfigForm
                    config={config}
                    customSubjects={settings.customSubjects}
                    errors={validationErrors}
                    libraryReferences={libraryRefs}
                    templates={templates}
                    onChange={setConfig}
                    onSaveToLibrary={handleSaveToLibrary}
                    onLoadTemplate={handleLoadTemplate}
                    onResetDefaults={() => {
                      setConfig(createDefaultExamConfig());
                      setIsManuallyEdited(false);
                      setManualPromptText('');
                      showToast('Reset examination form to defaults.', 'info');
                    }}
                  />
                </div>

                <div className="lg:col-span-5">
                  <PromptPreviewPane
                    promptText={activePrompt}
                    isManuallyEdited={isManuallyEdited}
                    validationErrors={validationErrors}
                    attachmentChecklist={generatedResult.attachmentChecklist}
                    geminiUrl={settings.geminiUrl}
                    onPromptEdit={handlePromptEdit}
                    onRestoreAutoPrompt={handleRestoreAutoPrompt}
                    onGeneratePrompt={handleGenerateClick}
                    onCopyPrompt={async () => {
                      await handleCopyPrompt();
                    }}
                    onOpenGemini={handleOpenGemini}
                    onCopyAndOpenGemini={handleCopyAndOpenGemini}
                    onDownloadTxt={() => {
                      downloadTextFile(
                        activePrompt,
                        buildPromptExportName('txt'),
                        'text/plain;charset=utf-8'
                      );
                      showToast('Downloaded prompt as .TXT', 'success');
                    }}
                    onDownloadMd={() => {
                      downloadTextFile(
                        activePrompt,
                        buildPromptExportName('md'),
                        'text/markdown;charset=utf-8'
                      );
                      showToast('Downloaded prompt as .MD', 'success');
                    }}
                    onOpenChecklistModal={() => setShowChecklistModal(true)}
                  />
                </div>
              </motion.div>
            )}

            {activeNav === 'templates' && (
              <motion.div
                key="templates"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <SavedTemplatesView
                  templates={templates}
                  currentConfig={config}
                  onLoadTemplate={handleLoadTemplate}
                  onSaveTemplate={handleSaveTemplate}
                  onDeleteTemplate={handleDeleteTemplate}
                  onRestoreStarters={handleRestoreStarters}
                />
              </motion.div>
            )}

            {activeNav === 'library' && (
              <motion.div
                key="library"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <ReferenceLibraryView
                  references={libraryRefs}
                  customSubjects={settings.customSubjects}
                  onSaveReference={handleSaveToLibrary}
                  onDeleteReference={async (id) => {
                    await deleteLibraryReference(id);
                    setLibraryRefs(await listLibraryReferences());
                    showToast('Deleted reference from library.', 'info');
                  }}
                  onAttachToGenerator={(item) => {
                    const already = config.references.some(
                      (r) => r.libraryId === item.id || r.name === item.name
                    );
                    if (!already) {
                      setConfig((prev) => ({
                        ...prev,
                        references: [
                          ...prev.references,
                          { ...item, id: generateId('ref'), libraryId: item.id },
                        ],
                      }));
                    }
                    setActiveNav('generator');
                    showToast(
                      `Attached "${item.name}" to the active examination.`,
                      'success'
                    );
                  }}
                />
              </motion.div>
            )}

            {activeNav === 'history' && (
              <motion.div
                key="history"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <GenerationHistoryView
                  history={history}
                  onReuseConfig={(entry) => {
                    setConfig(structuredClone(entry.config));
                    setIsManuallyEdited(entry.wasManuallyEdited);
                    setManualPromptText(
                      entry.wasManuallyEdited ? entry.prompt : ''
                    );
                    setActiveNav('generator');
                    showToast('Loaded configuration from History.', 'success');
                  }}
                  onDeleteEntry={async (id) => {
                    await deleteHistoryEntry(id);
                    setHistory(await listHistoryEntries());
                    showToast('History entry deleted.', 'info');
                  }}
                />
              </motion.div>
            )}

            {activeNav === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <SettingsView
                  settings={settings}
                  onUpdateSettings={updateSettings}
                  onClearAllLocalData={handleClearAllData}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Regeneration Confirmation Modal when manual edits exist */}
      <ConfirmModal
        isOpen={showRegenConfirm}
        title="Overwrite Manual Prompt Edits?"
        message="You have manually edited the prompt in the preview editor. Confirm to regenerate from the current form settings and overwrite your manual edits, or cancel to keep editing."
        confirmLabel="Regenerate & Overwrite"
        cancelLabel="Keep Manual Edits"
        onConfirm={() => {
          setShowRegenConfirm(false);
          void commitGenerateAndLog(true);
        }}
        onCancel={() => setShowRegenConfirm(false)}
      />

      {/* Quick Save Template Modal */}
      {showQuickSaveModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={(e) => void handleQuickSaveTemplate(e)}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-navy-700 dark:bg-navy-900"
          >
            <h3 className="text-sm font-bold text-navy-900 dark:text-white">
              Save Current Configuration as Template
            </h3>
            <input
              type="text"
              autoFocus
              value={quickTemplateName}
              onChange={(e) => setQuickTemplateName(e.target.value)}
              placeholder="Template name"
              className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowQuickSaveModal(false)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium dark:border-navy-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-navy-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 dark:bg-sky-600"
              >
                Save Template
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Post-Generation Attachment Checklist */}
      <AttachmentChecklistModal
        isOpen={showChecklistModal}
        checklist={generatedResult.attachmentChecklist}
        deliverableFilenames={generatedResult.deliverableFilenames}
        onClose={() => setShowChecklistModal(false)}
        onCopyAndOpenGemini={handleCopyAndOpenGemini}
      />

      {/* Clipboard Fallback Modal */}
      <ClipboardFallbackModal
        isOpen={showClipboardFallback}
        promptText={activePrompt}
        onClose={() => setShowClipboardFallback(false)}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <AppWorkspace />
    </ToastProvider>
  );
};

export default App;
