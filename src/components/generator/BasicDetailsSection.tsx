import React, { useState } from 'react';
import { Info } from 'lucide-react';
import {
  ACADEMIC_SESSIONS,
  CLASS_LEVELS,
  DEFAULT_SUBJECTS,
  EXAM_TYPES,
  getBoardContextNote,
  getCompatibleBoards,
  getVerifiedSubjectCode,
  isBoardCompatibleWithClass,
  QUICK_DURATIONS,
  QUICK_MARKS,
  supportsScienceSubjectFocus,
} from '../../constants/boards';
import {
  BoardType,
  ClassLevel,
  ExamConfiguration,
  ExamType,
  ValidationErrors,
} from '../../types/exam';
import { Tooltip } from '../ui/Tooltip';
import { Badge } from '../ui/Badge';

interface BasicDetailsSectionProps {
  config: ExamConfiguration;
  customSubjects: string[];
  errors: ValidationErrors;
  onChange: (updater: (prev: ExamConfiguration) => ExamConfiguration) => void;
}

export const BasicDetailsSection: React.FC<BasicDetailsSectionProps> = ({
  config,
  customSubjects,
  errors,
  onChange,
}) => {
  const [customMarksMode, setCustomMarksMode] = useState(
    !QUICK_MARKS.includes(config.maxMarks)
  );
  const [customDurationMode, setCustomDurationMode] = useState(
    !QUICK_DURATIONS.some((d) => d.minutes === config.durationMinutes)
  );

  const compatibleBoards = getCompatibleBoards(config.classLevel);
  const boardNote = getBoardContextNote(config.board, config.classLevel);
  const allSubjects = Array.from(
    new Set([...DEFAULT_SUBJECTS, ...customSubjects])
  );
  const showMathLevel =
    config.board === 'CBSE' &&
    config.classLevel === 'Class 10' &&
    config.subject === 'Mathematics';
  const showScienceFocus = supportsScienceSubjectFocus(
    config.board,
    config.classLevel,
    config.subject
  );

  const effectiveSession =
    config.academicSession === 'Custom'
      ? config.customAcademicSession
      : config.academicSession;

  const verifiedCode = getVerifiedSubjectCode({
    board: config.board,
    classLevel: config.classLevel,
    subject: config.subject,
    academicSession: effectiveSession,
    mathLevel: showMathLevel ? config.mathLevel : undefined,
  });

  const handleClassChange = (newClass: ClassLevel) => {
    onChange((prev) => {
      let nextBoard = prev.board;
      if (!isBoardCompatibleWithClass(nextBoard, newClass)) {
        const grade = parseInt(newClass.replace('Class ', ''), 10);
        if (nextBoard === 'ICSE' && grade >= 11) {
          nextBoard = 'ISC';
        } else if (nextBoard === 'ISC' && grade <= 10) {
          nextBoard = 'ICSE';
        } else {
          nextBoard = getCompatibleBoards(newClass)[0];
        }
      }
      const nextMathLevel =
        nextBoard === 'CBSE' &&
        newClass === 'Class 10' &&
        prev.subject === 'Mathematics'
          ? prev.mathLevel ?? 'Standard'
          : undefined;
      const effSess =
        prev.academicSession === 'Custom'
          ? prev.customAcademicSession
          : prev.academicSession;
      const autoCode = getVerifiedSubjectCode({
        board: nextBoard,
        classLevel: newClass,
        subject: prev.subject,
        academicSession: effSess,
        mathLevel: nextMathLevel,
      });

      return {
        ...prev,
        classLevel: newClass,
        board: nextBoard,
        mathLevel: nextMathLevel,
        subjectCode: autoCode,
      };
    });
  };

  const handleBoardChange = (newBoard: BoardType) => {
    onChange((prev) => {
      const nextMathLevel =
        newBoard === 'CBSE' &&
        prev.classLevel === 'Class 10' &&
        prev.subject === 'Mathematics'
          ? prev.mathLevel ?? 'Standard'
          : undefined;
      const effSess =
        prev.academicSession === 'Custom'
          ? prev.customAcademicSession
          : prev.academicSession;
      const autoCode = getVerifiedSubjectCode({
        board: newBoard,
        classLevel: prev.classLevel,
        subject: prev.subject,
        academicSession: effSess,
        mathLevel: nextMathLevel,
      });

      return {
        ...prev,
        board: newBoard,
        mathLevel: nextMathLevel,
        subjectCode: autoCode,
      };
    });
  };

  const handleSubjectChange = (newSubject: string) => {
    onChange((prev) => {
      const nextMathLevel =
        prev.board === 'CBSE' &&
        prev.classLevel === 'Class 10' &&
        newSubject === 'Mathematics'
          ? prev.mathLevel ?? 'Standard'
          : undefined;
      const effSess =
        prev.academicSession === 'Custom'
          ? prev.customAcademicSession
          : prev.academicSession;
      const autoCode = getVerifiedSubjectCode({
        board: prev.board,
        classLevel: prev.classLevel,
        subject: newSubject,
        academicSession: effSess,
        mathLevel: nextMathLevel,
      });

      return {
        ...prev,
        subject: newSubject,
        mathLevel: nextMathLevel,
        subjectCode: autoCode,
      };
    });
  };

  return (
    <section
      aria-labelledby="heading-exam-details"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-navy-800 dark:bg-navy-900/70"
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2
            id="heading-exam-details"
            className="text-base font-semibold text-navy-900 dark:text-white"
          >
            1. Examination Details
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select class, compatible board, subject, marks, and duration.
          </p>
        </div>
        <Badge variant="navy">{config.board}</Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Class Selection */}
        <div>
          <label
            htmlFor="select-class"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
          >
            Class *
          </label>
          <select
            id="select-class"
            value={config.classLevel}
            onChange={(e) => handleClassChange(e.target.value as ClassLevel)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
          >
            {CLASS_LEVELS.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </select>
          {errors.classLevel && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
              {errors.classLevel}
            </p>
          )}
        </div>

        {/* Board Selection */}
        <div>
          <label
            htmlFor="select-board"
            className="mb-1.5 flex items-center text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
          >
            Board *
            <Tooltip text="ICSE applies through Class 10 (CISCE school curriculum for Classes 7–9). ISC applies to Classes 11–12." />
          </label>
          <select
            id="select-board"
            value={config.board}
            onChange={(e) => handleBoardChange(e.target.value as BoardType)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
          >
            {compatibleBoards.map((board) => (
              <option key={board} value={board}>
                {board}
              </option>
            ))}
          </select>
          {errors.board && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
              {errors.board}
            </p>
          )}
        </div>
      </div>

      {boardNote && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50/80 px-3 py-2 text-xs text-sky-900 dark:border-sky-800/70 dark:bg-sky-950/50 dark:text-sky-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
          <span>{boardNote}</span>
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Subject */}
        <div>
          <label
            htmlFor="select-subject"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
          >
            Subject *
          </label>
          <select
            id="select-subject"
            value={config.subject}
            onChange={(e) => handleSubjectChange(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
          >
            {allSubjects.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>
          {errors.subject && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
              {errors.subject}
            </p>
          )}
        </div>

        {/* Subject Code */}
        <div>
          <label
            htmlFor="input-subject-code"
            className="mb-1.5 flex items-center text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
          >
            Subject Code (Optional)
            <Tooltip text="Auto-populated only when a verified matching board, class, subject, and academic-year code exists. Never invented." />
          </label>
          <input
            id="input-subject-code"
            type="text"
            value={config.subjectCode}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, subjectCode: e.target.value }))
            }
            placeholder={
              verifiedCode
                ? verifiedCode
                : 'Optional (leave blank if unverified)'
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 placeholder:text-slate-400 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
          />
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {verifiedCode
              ? `Verified code "${verifiedCode}" matched.`
              : 'No auto-populated code for this combination — enter manually if desired.'}
          </p>
        </div>
      </div>

      {/* CBSE Class 10 Mathematics Level */}
      {showMathLevel && (
        <div className="mt-4 rounded-xl border border-navy-200/80 bg-navy-50/50 p-3 dark:border-navy-700 dark:bg-navy-950/60">
          <p className="mb-2 text-xs font-semibold text-navy-900 dark:text-sky-200">
            CBSE Class 10 Mathematics Level
          </p>
          <div className="flex gap-2">
            {(['Standard', 'Basic'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() =>
                  onChange((prev) => {
                    const effSess =
                      prev.academicSession === 'Custom'
                        ? prev.customAcademicSession
                        : prev.academicSession;
                    const autoCode = getVerifiedSubjectCode({
                      board: prev.board,
                      classLevel: prev.classLevel,
                      subject: prev.subject,
                      academicSession: effSess,
                      mathLevel: lvl,
                    });
                    return {
                      ...prev,
                      mathLevel: lvl,
                      subjectCode: autoCode || prev.subjectCode,
                    };
                  })
                }
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors focus-ring ${
                  config.mathLevel === lvl
                    ? 'bg-navy-900 text-white dark:bg-sky-600'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-navy-700 dark:bg-navy-900 dark:text-slate-300'
                }`}
              >
                Mathematics ({lvl})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Subject-focused Science Assessment */}
      {showScienceFocus && (
        <div className="mt-4 rounded-xl border border-navy-200/80 bg-navy-50/50 p-3 dark:border-navy-700 dark:bg-navy-950/60">
          <p className="mb-2 text-xs font-semibold text-navy-900 dark:text-sky-200">
            Science Assessment Scope ({config.subject} within Science)
          </p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                'Subject-Focused Science Assessment',
                'Combined Science',
              ] as const
            ).map((scope) => (
              <button
                key={scope}
                type="button"
                onClick={() =>
                  onChange((prev) => ({
                    ...prev,
                    scienceAssessmentScope: scope,
                  }))
                }
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-ring ${
                  config.scienceAssessmentScope === scope
                    ? 'bg-navy-900 text-white dark:bg-sky-600'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-navy-700 dark:bg-navy-900 dark:text-slate-300'
                }`}
              >
                {scope === 'Subject-Focused Science Assessment'
                  ? `Subject-Focused (${config.subject} portion of Science)`
                  : `Standalone ${config.subject} / Combined Science`}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Academic Session & Exam Type */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="select-session"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
          >
            Academic Session *
          </label>
          <select
            id="select-session"
            value={config.academicSession}
            onChange={(e) => {
              const val = e.target.value;
              onChange((prev) => {
                const effSess = val === 'Custom' ? prev.customAcademicSession : val;
                const autoCode = getVerifiedSubjectCode({
                  board: prev.board,
                  classLevel: prev.classLevel,
                  subject: prev.subject,
                  academicSession: effSess,
                  mathLevel: prev.mathLevel,
                });
                return {
                  ...prev,
                  academicSession: val,
                  subjectCode: autoCode,
                };
              });
            }}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
          >
            {ACADEMIC_SESSIONS.map((sess) => (
              <option key={sess} value={sess}>
                {sess}
              </option>
            ))}
          </select>
          {config.academicSession === 'Custom' && (
            <input
              type="text"
              aria-label="Custom academic session"
              value={config.customAcademicSession}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  customAcademicSession: e.target.value,
                }))
              }
              placeholder="e.g. 2028–29"
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
            />
          )}
          {errors.academicSession && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
              {errors.academicSession}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="select-exam-type"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
          >
            Examination Type
          </label>
          <select
            id="select-exam-type"
            value={config.examType}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                examType: e.target.value as ExamType,
              }))
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
          >
            {EXAM_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {config.examType === 'Custom Examination' && (
            <input
              type="text"
              aria-label="Custom examination type name"
              value={config.customExamType}
              onChange={(e) =>
                onChange((prev) => ({ ...prev, customExamType: e.target.value }))
              }
              placeholder="Enter custom examination name"
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
            />
          )}
        </div>
      </div>

      {/* Maximum Marks Quick Select */}
      <div className="mt-4">
        <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
          Maximum Marks *
        </span>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_MARKS.map((marks) => {
            const active = !customMarksMode && config.maxMarks === marks;
            return (
              <button
                key={marks}
                type="button"
                onClick={() => {
                  setCustomMarksMode(false);
                  onChange((prev) => ({ ...prev, maxMarks: marks }));
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-ring ${
                  active
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25'
                    : 'border border-indigo-200/80 bg-white/80 text-slate-700 hover:bg-indigo-50 dark:border-indigo-500/20 dark:bg-navy-950 dark:text-slate-300 dark:hover:bg-navy-800'
                }`}
              >
                {marks}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setCustomMarksMode(true)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-ring ${
              customMarksMode
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25'
                : 'border border-indigo-200/80 bg-white/80 text-slate-700 hover:bg-indigo-50 dark:border-indigo-500/20 dark:bg-navy-950 dark:text-slate-300 dark:hover:bg-navy-800'
            }`}
          >
            Custom
          </button>
        </div>
        {customMarksMode && (
          <div className="mt-2 flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={500}
              aria-label="Custom maximum marks"
              value={config.maxMarks || ''}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  maxMarks: Math.max(0, Number(e.target.value)),
                }))
              }
              className="w-32 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm text-navy-900 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
            />
            <span className="text-xs text-slate-500 dark:text-slate-400">
              marks
            </span>
          </div>
        )}
        {errors.maxMarks && (
          <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
            {errors.maxMarks}
          </p>
        )}
      </div>

      {/* Examination Duration Quick Select */}
      <div className="mt-4">
        <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
          Examination Duration *
        </span>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_DURATIONS.map((dur) => {
            const active =
              !customDurationMode && config.durationMinutes === dur.minutes;
            return (
              <button
                key={dur.label}
                type="button"
                onClick={() => {
                  setCustomDurationMode(false);
                  onChange((prev) => ({
                    ...prev,
                    durationMinutes: dur.minutes,
                    durationLabel: dur.label,
                  }));
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-ring ${
                  active
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25'
                    : 'border border-indigo-200/80 bg-white/80 text-slate-700 hover:bg-indigo-50 dark:border-indigo-500/20 dark:bg-navy-950 dark:text-slate-300 dark:hover:bg-navy-800'
                }`}
              >
                {dur.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setCustomDurationMode(true)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-ring ${
              customDurationMode
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25'
                : 'border border-indigo-200/80 bg-white/80 text-slate-700 hover:bg-indigo-50 dark:border-indigo-500/20 dark:bg-navy-950 dark:text-slate-300 dark:hover:bg-navy-800'
            }`}
          >
            Custom
          </button>
        </div>
        {customDurationMode && (
          <div className="mt-2 flex items-center gap-2">
            <input
              type="number"
              min={5}
              max={600}
              aria-label="Custom duration in minutes"
              value={config.durationMinutes || ''}
              onChange={(e) => {
                const mins = Math.max(0, Number(e.target.value));
                onChange((prev) => ({
                  ...prev,
                  durationMinutes: mins,
                  durationLabel: `${mins} minutes`,
                }));
              }}
              className="w-32 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm text-navy-900 dark:border-navy-700 dark:bg-navy-950 dark:text-slate-100 focus-ring"
            />
            <span className="text-xs text-slate-500 dark:text-slate-400">
              minutes
            </span>
          </div>
        )}
        {errors.duration && (
          <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
            {errors.duration}
          </p>
        )}
      </div>
    </section>
  );
};
