import React, { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Info,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { ExamConfiguration, SavedTemplate } from '../../types/exam';
import { downloadTextFile } from '../../utils/clipboard';
import { generateId } from '../../utils/sanitize';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../ui/Badge';
import { ConfirmModal } from '../ui/ConfirmModal';

interface SavedTemplatesViewProps {
  templates: SavedTemplate[];
  currentConfig: ExamConfiguration;
  onLoadTemplate: (template: SavedTemplate) => void;
  onSaveTemplate: (template: SavedTemplate) => Promise<void>;
  onDeleteTemplate: (id: string) => Promise<void>;
  onRestoreStarters: () => Promise<void>;
}

export const SavedTemplatesView: React.FC<SavedTemplatesViewProps> = ({
  templates,
  currentConfig,
  onLoadTemplate,
  onSaveTemplate,
  onDeleteTemplate,
  onRestoreStarters,
}) => {
  const { showToast } = useToast();
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const [search, setSearch] = useState('');
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<SavedTemplate | null>(null);

  const filtered = templates.filter((t) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.config.board.toLowerCase().includes(q) ||
      t.config.subject.toLowerCase().includes(q) ||
      t.config.classLevel.toLowerCase().includes(q)
    );
  });

  const handleSaveCurrentAsTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      showToast('Please enter a template name.', 'warning');
      return;
    }
    const now = new Date().toISOString();
    const tpl: SavedTemplate = {
      id: generateId('tpl'),
      name: newName.trim(),
      description:
        newDesc.trim() ||
        `${currentConfig.board} ${currentConfig.classLevel} ${currentConfig.subject} (${currentConfig.maxMarks} marks)`,
      isStarterPreset: false,
      createdAt: now,
      updatedAt: now,
      config: structuredClone(currentConfig),
    };
    await onSaveTemplate(tpl);
    setNewName('');
    setNewDesc('');
    setShowCreateForm(false);
    showToast(`Template "${tpl.name}" saved.`, 'success');
  };

  const handleDuplicate = async (tpl: SavedTemplate) => {
    const now = new Date().toISOString();
    const clone: SavedTemplate = {
      ...tpl,
      id: generateId('tpl'),
      name: `${tpl.name} (Copy)`,
      isStarterPreset: false,
      createdAt: now,
      updatedAt: now,
      config: structuredClone(tpl.config),
    };
    await onSaveTemplate(clone);
    showToast(`Duplicated "${tpl.name}".`, 'success');
  };

  const handleSaveRename = async (tpl: SavedTemplate) => {
    if (!editName.trim()) return;
    await onSaveTemplate({
      ...tpl,
      name: editName.trim(),
      description: editDesc.trim(),
      updatedAt: new Date().toISOString(),
    });
    setEditingId(null);
    showToast('Template updated.', 'success');
  };

  const handleExportTemplate = (tpl: SavedTemplate) => {
    const payload = JSON.stringify(tpl, null, 2);
    downloadTextFile(payload, `${tpl.name}.json`, 'application/json');
    showToast(`Exported "${tpl.name}" as JSON.`, 'success');
  };

  const handleExportAll = () => {
    downloadTextFile(
      JSON.stringify(templates, null, 2),
      'Intellekt_Academy_Templates.json',
      'application/json'
    );
    showToast('Exported all templates as JSON.', 'success');
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const items = Array.isArray(parsed) ? parsed : [parsed];
      let importedCount = 0;

      for (const raw of items) {
        if (
          raw &&
          typeof raw === 'object' &&
          'name' in raw &&
          'config' in raw &&
          typeof (raw as SavedTemplate).name === 'string' &&
          typeof (raw as SavedTemplate).config === 'object'
        ) {
          const tpl = raw as SavedTemplate;
          const now = new Date().toISOString();
          await onSaveTemplate({
            ...tpl,
            id: generateId('tpl'),
            isStarterPreset: false,
            createdAt: tpl.createdAt || now,
            updatedAt: now,
          });
          importedCount++;
        }
      }

      if (importedCount > 0) {
        showToast(
          `Imported ${importedCount} template${importedCount === 1 ? '' : 's'}.`,
          'success'
        );
      } else {
        showToast('No valid template objects found in JSON file.', 'error');
      }
    } catch {
      showToast('Failed to parse JSON template file.', 'error');
    } finally {
      if (importInputRef.current) importInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="card-3d flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates by name, board, class, or subject..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="btn-3d-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold focus-ring"
          >
            <Plus className="h-4 w-4" />
            Save Current Config
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            onChange={(e) => void handleImportJson(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-200 focus-ring"
          >
            <Upload className="h-3.5 w-3.5" />
            Import JSON
          </button>
          <button
            type="button"
            onClick={handleExportAll}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-200 focus-ring"
          >
            <Download className="h-3.5 w-3.5" />
            Export All
          </button>
          <button
            type="button"
            onClick={() => void onRestoreStarters()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-300 focus-ring"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restore Starters
          </button>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-2.5 text-xs text-sky-900 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
        <span>
          Starter presets are editable configuration shortcuts, not verified official examination blueprints. Gemini is instructed to verify the current academic-session pattern when generating.
        </span>
      </div>

      {showCreateForm && (
        <form
          onSubmit={(e) => void handleSaveCurrentAsTemplate(e)}
          className="rounded-2xl border border-navy-200 bg-white p-4 shadow-soft dark:border-navy-700 dark:bg-navy-900"
        >
          <h3 className="text-sm font-bold text-navy-900 dark:text-white">
            Save Current Generator Configuration as Template
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Template Name (e.g., CBSE Class 10 Half-Yearly)"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
            />
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Short description (optional)"
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100"
            />
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300"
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
      )}

      {/* Template Grid */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {filtered.map((tpl) => {
          const isEditing = editingId === tpl.id;
          return (
            <div
              key={tpl.id}
              className="card-3d flex flex-col justify-between p-4 hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  {isEditing ? (
                    <div className="w-full space-y-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1 text-sm font-semibold dark:border-navy-700 dark:bg-navy-950"
                      />
                      <input
                        type="text"
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1 text-xs dark:border-navy-700 dark:bg-navy-950"
                      />
                    </div>
                  ) : (
                    <div>
                      <h3 className="text-sm font-bold text-navy-900 dark:text-white">
                        {tpl.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {tpl.description}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge variant="navy">{tpl.config.board}</Badge>
                  <Badge variant="slate">{tpl.config.classLevel}</Badge>
                  <Badge variant="slate">{tpl.config.subject}</Badge>
                  <Badge variant="sky">{tpl.config.maxMarks} Marks</Badge>
                  {tpl.isStarterPreset && (
                    <Badge variant="amber">Editable Preset</Badge>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-navy-800">
                <button
                  type="button"
                  onClick={() => onLoadTemplate(tpl)}
                  className="btn-3d-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold focus-ring"
                >
                  <Play className="h-3.5 w-3.5" />
                  Load into Generator
                </button>

                <div className="flex items-center gap-1">
                  {isEditing ? (
                    <button
                      type="button"
                      onClick={() => void handleSaveRename(tpl)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Save
                    </button>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Edit ${tpl.name}`}
                      onClick={() => {
                        setEditingId(tpl.id);
                        setEditName(tpl.name);
                        setEditDesc(tpl.description);
                      }}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-navy-800"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`Duplicate ${tpl.name}`}
                    onClick={() => void handleDuplicate(tpl)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-navy-800"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Export ${tpl.name} JSON`}
                    onClick={() => handleExportTemplate(tpl)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-navy-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${tpl.name}`}
                    onClick={() => setDeleteTarget(tpl)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Template?"
        message={`Remove "${deleteTarget?.name ?? ''}" from Saved Templates?`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={() => {
          if (deleteTarget) {
            void onDeleteTemplate(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
