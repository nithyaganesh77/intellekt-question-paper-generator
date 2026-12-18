import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  ChevronsDownUp,
  ChevronsUpDown,
  Layers,
  LayoutGrid,
  RotateCcw,
} from 'lucide-react';
import {
  generateAutoTestCode,
  QUESTION_SOURCES,
} from '../../constants/boards';
import {
  ExamConfiguration,
  ReferenceItem,
  SavedTemplate,
  ValidationErrors,
} from '../../types/exam';
import { Badge } from '../ui/Badge';
import { CollapsibleSection } from './CollapsibleSection';
import { BasicDetailsSection } from './BasicDetailsSection';
import { ChapterCoverageSection } from './ChapterCoverageSection';
import { QuestionSourceSection } from './QuestionSourceSection';
import { PatternBuilderSection } from './PatternBuilderSection';
import { DifficultySection } from './DifficultySection';
import { OutputBrandingSection } from './OutputBrandingSection';
import { AdditionalNotesSection } from './AdditionalNotesSection';

interface ExamConfigFormProps {
  config: ExamConfiguration;
  customSubjects: string[];
  errors: ValidationErrors;
  libraryReferences: ReferenceItem[];
  templates: SavedTemplate[];
  onChange: (updater: (prev: ExamConfiguration) => ExamConfiguration) => void;
  onSaveToLibrary: (item: ReferenceItem) => Promise<void>;
  onLoadTemplate: (template: SavedTemplate) => void;
  onResetDefaults: () => void;
}

type SectionKey =
  | 'details'
  | 'chapters'
  | 'sources'
  | 'pattern'
  | 'difficulty'
  | 'output'
  | 'notes';

const STEP_ORDER: SectionKey[] = [
  'details',
  'chapters',
  'sources',
  'pattern',
  'difficulty',
  'output',
  'notes',
];

export const ExamConfigForm: React.FC<ExamConfigFormProps> = ({
  config,
  customSubjects,
  errors,
  libraryReferences,
  templates,
  onChange,
  onSaveToLibrary,
  onLoadTemplate,
  onResetDefaults,
}) => {
  const [viewMode, setViewMode] = useState<'guided' | 'all'>('guided');
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>({
    details: true,
    chapters: true,
    sources: true,
    pattern: false,
    difficulty: false,
    output: true,
    notes: false,
  });

  const toggleSection = (key: SectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const expandAll = () => {
    setOpenSections({
      details: true,
      chapters: true,
      sources: true,
      pattern: true,
      difficulty: true,
      output: true,
      notes: true,
    });
  };

  const collapseAll = () => {
    setOpenSections({
      details: false,
      chapters: false,
      sources: false,
      pattern: false,
      difficulty: false,
      output: false,
      notes: false,
    });
  };

  const jumpToStep = (index: number) => {
    setActiveStepIndex(index);
    const key = STEP_ORDER[index];
    if (viewMode === 'all') {
      setOpenSections((prev) => ({ ...prev, [key]: true }));
      const el = document.getElementById(`sec-wrap-${key}`);
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const effectiveTestCode = config.branding.isTestCodeCustom
    ? (config.branding.testCode ?? '').trim()
    : generateAutoTestCode(config);

  const sourceMap = new Map(QUESTION_SOURCES.map((s) => [s.key, s.shortLabel]));
  const sourcesSummary =
    config.selectedSources.length > 0
      ? config.selectedSources.map((k) => sourceMap.get(k) ?? k).join(' + ')
      : 'None selected';

  const chaptersSummary =
    config.coverageItems.length > 0
      ? config.coverageItems.map((c) => c.label).join(', ')
      : 'No chapters added';

  const patternSummary =
    config.patternMode === 'official'
      ? 'Official Board Pattern'
      : config.patternMode === 'custom'
      ? `Custom (${config.customSections.length} sections)`
      : 'Template-Based Pattern';

  const allOpen = Object.values(openSections).every(Boolean);

  const stepsMeta: {
    key: SectionKey;
    shortLabel: string;
    title: string;
    summary: string;
    hasErr: boolean;
  }[] = [
    {
      key: 'details',
      shortLabel: '1. Details',
      title: 'Examination Details',
      summary: `${config.board} • ${config.classLevel} • ${config.subject} • ${config.maxMarks} Marks • ${config.durationLabel}`,
      hasErr: Boolean(
        errors.board ||
          errors.classLevel ||
          errors.subject ||
          errors.academicSession ||
          errors.maxMarks ||
          errors.duration
      ),
    },
    {
      key: 'chapters',
      shortLabel: '2. Chapters',
      title: 'Chapter & Syllabus Coverage',
      summary: chaptersSummary,
      hasErr: Boolean(errors.coverageItems),
    },
    {
      key: 'sources',
      shortLabel: '3. Sources',
      title: 'Question Sources & Reference Materials',
      summary: `${sourcesSummary}${
        config.references.length > 0
          ? ` • ${config.references.length} ref(s)`
          : ''
      }`,
      hasErr: Boolean(errors.selectedSources || errors.sourcePercentages),
    },
    {
      key: 'pattern',
      shortLabel: '4. Pattern',
      title: 'Question Paper Pattern',
      summary: patternSummary,
      hasErr: Boolean(errors.customSections || errors.templatePattern),
    },
    {
      key: 'difficulty',
      shortLabel: '5. Difficulty',
      title: 'Difficulty & Chapter Weightage',
      summary: `${config.difficulty.preset} (${config.difficulty.foundational}/${config.difficulty.application}/${config.difficulty.hots})`,
      hasErr: Boolean(errors.difficulty),
    },
    {
      key: 'output',
      shortLabel: '6. Output',
      title: 'Output Deliverables, Header & Test Code',
      summary: `${config.outputs.length} output(s) • ${config.paperSize}${
        effectiveTestCode ? ` • ${effectiveTestCode}` : ''
      }`,
      hasErr: Boolean(errors.outputs),
    },
    {
      key: 'notes',
      shortLabel: '7. Notes',
      title: 'Additional Instructions',
      summary: config.additionalInstructions.trim()
        ? 'Custom teacher directives added'
        : 'Optional custom directives',
      hasErr: false,
    },
  ];

  const renderSectionBody = (key: SectionKey) => {
    switch (key) {
      case 'details':
        return (
          <BasicDetailsSection
            config={config}
            customSubjects={customSubjects}
            errors={errors}
            onChange={onChange}
          />
        );
      case 'chapters':
        return (
          <ChapterCoverageSection
            config={config}
            errors={errors}
            onChange={onChange}
          />
        );
      case 'sources':
        return (
          <QuestionSourceSection
            config={config}
            errors={errors}
            libraryReferences={libraryReferences}
            onChange={onChange}
            onSaveToLibrary={onSaveToLibrary}
          />
        );
      case 'pattern':
        return (
          <PatternBuilderSection
            config={config}
            errors={errors}
            onChange={onChange}
          />
        );
      case 'difficulty':
        return (
          <DifficultySection
            config={config}
            errors={errors}
            onChange={onChange}
          />
        );
      case 'output':
        return (
          <OutputBrandingSection
            config={config}
            errors={errors}
            onChange={onChange}
          />
        );
      case 'notes':
        return <AdditionalNotesSection config={config} onChange={onChange} />;
    }
  };

  const readyCount = stepsMeta.filter((s) => !s.hasErr).length;
  const activeStep = stepsMeta[activeStepIndex];

  return (
    <div className="space-y-4">
      {/* 3D Hero Command Strip */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="card-3d relative overflow-hidden p-4 sm:p-5"
      >
        {/* Top Luminous 3D Accent Line */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400"
        />

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="navy">{config.board}</Badge>
            <Badge variant="slate">{config.classLevel}</Badge>
            <Badge variant="slate">{config.subject}</Badge>
            <Badge variant="sky">{config.maxMarks} Marks</Badge>
            {effectiveTestCode && (
              <Badge variant="emerald">{effectiveTestCode}</Badge>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Guided vs All Mode Switcher */}
            <div className="inline-flex rounded-xl border border-indigo-200/80 bg-indigo-50/70 p-0.5 dark:border-indigo-500/20 dark:bg-navy-950/80">
              <button
                type="button"
                onClick={() => setViewMode('guided')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  viewMode === 'guided'
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-indigo-900 dark:text-indigo-200/80'
                }`}
              >
                <Layers className="h-3 w-3" />
                Guided Steps
              </button>
              <button
                type="button"
                onClick={() => setViewMode('all')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  viewMode === 'all'
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-indigo-900 dark:text-indigo-200/80'
                }`}
              >
                <LayoutGrid className="h-3 w-3" />
                All Sections
              </button>
            </div>

            {viewMode === 'all' && (
              <button
                type="button"
                onClick={allOpen ? collapseAll : expandAll}
                className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-indigo-900 hover:bg-indigo-50 dark:border-indigo-500/25 dark:bg-navy-900 dark:text-indigo-100 focus-ring"
              >
                {allOpen ? (
                  <>
                    <ChevronsDownUp className="h-3.5 w-3.5" />
                    Collapse
                  </>
                ) : (
                  <>
                    <ChevronsUpDown className="h-3.5 w-3.5" />
                    Expand
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onResetDefaults}
              className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700 dark:border-indigo-500/25 dark:bg-navy-900 dark:text-indigo-200 focus-ring"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* 1-Click Quick Preset Loader */}
        {templates.length > 0 && (
          <div className="mt-3 flex flex-col gap-1.5 sm:flex-row sm:items-center">
            <label
              htmlFor="quick-template-select"
              className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-indigo-900 dark:text-cyan-300"
            >
              <BookMarked className="h-3.5 w-3.5 text-violet-600 dark:text-cyan-400" />
              Quick Load Preset:
            </label>
            <select
              id="quick-template-select"
              defaultValue=""
              onChange={(e) => {
                const chosen = templates.find((t) => t.id === e.target.value);
                if (chosen) {
                  onLoadTemplate(chosen);
                  e.target.value = '';
                }
              }}
              className="flex-1 rounded-xl border border-indigo-200 bg-white/90 px-3 py-1.5 text-xs font-medium text-indigo-950 dark:border-indigo-500/25 dark:bg-navy-950/90 dark:text-slate-100 focus-ring"
            >
              <option value="" disabled>
                Choose a saved template or starter preset...
              </option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Interactive Stepper Bar with Animated Active Pill */}
        <div className="mt-3.5 border-t border-indigo-100 pt-3 dark:border-indigo-500/15">
          <div className="mb-2 flex items-center justify-between text-[11px]">
            <span className="font-semibold text-indigo-900/80 dark:text-indigo-200">
              {viewMode === 'guided'
                ? `Step ${activeStepIndex + 1} of ${stepsMeta.length}: ${activeStep.title}`
                : 'Jump to any section'}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-teal-700 dark:text-cyan-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {readyCount}/{stepsMeta.length} valid
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {stepsMeta.map((step, idx) => {
              const isCurrent =
                viewMode === 'guided'
                  ? activeStepIndex === idx
                  : openSections[step.key];
              return (
                <motion.button
                  key={step.key}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => jumpToStep(idx)}
                  className={`relative rounded-xl px-3 py-1.5 text-[11px] font-bold transition-colors focus-ring ${
                    step.hasErr
                      ? 'bg-rose-100 text-rose-800 ring-1 ring-rose-300 dark:bg-rose-950 dark:text-rose-200'
                      : isCurrent
                      ? 'text-white'
                      : 'bg-white/80 text-slate-700 ring-1 ring-indigo-200/70 hover:bg-indigo-50 dark:bg-navy-950/70 dark:text-indigo-200 dark:ring-indigo-500/20'
                  }`}
                >
                  {isCurrent && !step.hasErr && viewMode === 'guided' && (
                    <motion.span
                      layoutId="activeStepperPill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 shadow-md shadow-indigo-500/30"
                    />
                  )}
                  {isCurrent && !step.hasErr && viewMode === 'all' && (
                    <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 shadow-sm" />
                  )}
                  <span className="relative z-10">{step.shortLabel}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Guided Wizard Mode (Single Focused Card + Smooth Slide Transitions) */}
      {viewMode === 'guided' ? (
        <div className="space-y-3 perspective-1000">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep.key}
              initial={{ opacity: 0, x: 18, scale: 0.985 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -18, scale: 0.985 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="card-3d overflow-hidden [&>section]:border-0 [&>section]:shadow-none [&>section]:rounded-none [&>section]:bg-transparent dark:[&>section]:bg-transparent"
            >
              {renderSectionBody(activeStep.key)}
            </motion.div>
          </AnimatePresence>

          {/* Wizard Footer Controls */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/75 px-4 py-3 shadow-soft backdrop-blur-lg dark:border-indigo-500/15 dark:bg-[#101436]/75">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              disabled={activeStepIndex === 0}
              onClick={() => setActiveStepIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-4 py-2 text-xs font-semibold text-indigo-900 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-indigo-500/25 dark:bg-navy-900 dark:text-indigo-100 focus-ring"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Previous Step
            </motion.button>

            <span className="text-xs font-semibold text-slate-500 dark:text-indigo-200/70">
              {activeStepIndex + 1} / {stepsMeta.length}
            </span>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              disabled={activeStepIndex === stepsMeta.length - 1}
              onClick={() =>
                setActiveStepIndex((i) =>
                  Math.min(stepsMeta.length - 1, i + 1)
                )
              }
              className="btn-3d-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40 focus-ring"
            >
              Next Step
              <ArrowRight className="h-3.5 w-3.5" />
            </motion.button>
          </div>
        </div>
      ) : (
        /* All Sections Accordion Mode */
        <div className="space-y-3.5">
          {stepsMeta.map((step, idx) => (
            <CollapsibleSection
              key={step.key}
              id={`sec-wrap-${step.key}`}
              stepNumber={idx + 1}
              title={step.title}
              summary={step.summary}
              isOpen={openSections[step.key]}
              hasError={step.hasErr}
              onToggle={() => toggleSection(step.key)}
            >
              {renderSectionBody(step.key)}
            </CollapsibleSection>
          ))}
        </div>
      )}
    </div>
  );
};
