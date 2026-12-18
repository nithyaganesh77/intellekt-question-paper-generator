import {
  CustomSection,
  ExamConfiguration,
  QuestionSourceKey,
  ValidationErrors,
} from '../types/exam';
import { isBoardCompatibleWithClass } from '../constants/boards';

export const MAX_REFERENCE_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB
export const PROMPT_SIZE_WARNING_CHARS = 60000;

export interface SectionMarksSummary {
  sectionCount: number;
  totalQuestionsProvided: number;
  totalQuestionsToAttempt: number;
  totalPrintedMarks: number;
  totalAttainableMarks: number;
  hasInvalidSectionCounts: boolean;
}

/**
 * Calculates attainable marks vs printed marks for Custom Pattern sections.
 * Does NOT count both alternatives of internal OR / "attempt k of n" choices as compulsory marks.
 */
export function calculateSectionMarksSummary(
  sections: CustomSection[]
): SectionMarksSummary {
  let totalQuestionsProvided = 0;
  let totalQuestionsToAttempt = 0;
  let totalPrintedMarks = 0;
  let totalAttainableMarks = 0;
  let hasInvalidSectionCounts = false;

  for (const sec of sections) {
    const provided = Number(sec.questionsProvided) || 0;
    const toAttempt = Number(sec.questionsToAttempt) || 0;
    const marksEach = Number(sec.marksPerQuestion) || 0;

    if (
      provided <= 0 ||
      toAttempt <= 0 ||
      toAttempt > provided ||
      marksEach <= 0
    ) {
      hasInvalidSectionCounts = true;
    }

    totalQuestionsProvided += provided;
    totalQuestionsToAttempt += toAttempt;
    totalPrintedMarks += provided * marksEach;
    totalAttainableMarks += toAttempt * marksEach;
  }

  return {
    sectionCount: sections.length,
    totalQuestionsProvided,
    totalQuestionsToAttempt,
    totalPrintedMarks: Math.round(totalPrintedMarks * 100) / 100,
    totalAttainableMarks: Math.round(totalAttainableMarks * 100) / 100,
    hasInvalidSectionCounts,
  };
}

/**
 * Validates that a Gemini URL is HTTPS and belongs to gemini.google.com.
 */
export function validateGeminiUrl(rawUrl: string): {
  valid: boolean;
  error?: string;
  normalizedUrl?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'Gemini URL cannot be empty.' };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return { valid: false, error: 'Gemini URL must use HTTPS.' };
    }
    if (parsed.hostname !== 'gemini.google.com') {
      return {
        valid: false,
        error: 'Gemini URL must use the official gemini.google.com domain.',
      };
    }
    return { valid: true, normalizedUrl: parsed.toString() };
  } catch {
    return { valid: false, error: 'Please enter a valid URL.' };
  }
}

/**
 * Validates a user-entered reference website URL (HTTPS or HTTP).
 */
export function validateReferenceWebsiteUrl(rawUrl: string): {
  valid: boolean;
  error?: string;
  normalizedUrl?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter a website URL.' };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        valid: false,
        error: 'Reference URL must start with https:// or http://.',
      };
    }
    return { valid: true, normalizedUrl: parsed.toString() };
  } catch {
    return { valid: false, error: 'Invalid website URL format.' };
  }
}

/**
 * Validates an uploaded reference file before reading/parsing.
 */
export function validateReferenceFile(file: File): {
  valid: boolean;
  kind?: 'pdf' | 'txt';
  error?: string;
} {
  const lower = file.name.toLowerCase();
  const isPdf = lower.endsWith('.pdf') || file.type === 'application/pdf';
  const isTxt =
    lower.endsWith('.txt') ||
    lower.endsWith('.md') ||
    file.type === 'text/plain' ||
    file.type === 'text/markdown';

  if (!isPdf && !isTxt) {
    return {
      valid: false,
      error: `Unsupported file "${file.name}". Only PDF (.pdf) and text (.txt, .md) files are accepted.`,
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: `File "${file.name}" is empty.`,
    };
  }

  if (file.size > MAX_REFERENCE_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File "${file.name}" exceeds the 25 MB local size limit.`,
    };
  }

  return { valid: true, kind: isPdf ? 'pdf' : 'txt' };
}

/**
 * Validates the complete ExamConfiguration and returns field-level error messages.
 */
export function validateExamConfiguration(
  config: ExamConfiguration
): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!config.classLevel) {
    errors.classLevel = 'Please select a class.';
  }

  if (!config.board) {
    errors.board = 'Please select an examination board.';
  } else if (
    config.classLevel &&
    !isBoardCompatibleWithClass(config.board, config.classLevel)
  ) {
    errors.board = `${config.board} is not compatible with ${config.classLevel}.`;
  }

  if (!config.subject || !config.subject.trim()) {
    errors.subject = 'Please select or enter a subject.';
  }

  const effectiveSession =
    config.academicSession === 'Custom'
      ? config.customAcademicSession.trim()
      : config.academicSession.trim();
  if (!effectiveSession) {
    errors.academicSession = 'Please select or enter an academic session.';
  }

  if (!config.coverageItems || config.coverageItems.length === 0) {
    errors.coverageItems =
      'Please add at least one chapter, unit, topic, volume, or syllabus coverage item.';
  }

  if (!Number.isFinite(config.maxMarks) || config.maxMarks <= 0) {
    errors.maxMarks = 'Maximum marks must be a positive number.';
  }

  if (!Number.isFinite(config.durationMinutes) || config.durationMinutes <= 0) {
    errors.duration = 'Examination duration must be greater than 0 minutes.';
  }

  if (!config.selectedSources || config.selectedSources.length === 0) {
    errors.selectedSources = 'Select at least one question source.';
  } else if (config.enableSourcePercentages) {
    const totalPct = (config.selectedSources as QuestionSourceKey[]).reduce(
      (sum, key) => sum + (Number(config.sourcePercentages[key]) || 0),
      0
    );
    if (Math.round(totalPct) !== 100) {
      errors.sourcePercentages = `Source percentages for selected sources must total 100% (currently ${totalPct}%).`;
    }
  }

  if (config.patternMode === 'custom') {
    if (!config.customSections || config.customSections.length === 0) {
      errors.customSections = 'Add at least one section in Custom Pattern mode.';
    } else {
      const summary = calculateSectionMarksSummary(config.customSections);
      if (summary.hasInvalidSectionCounts) {
        errors.customSections =
          'Each section must have valid positive question counts (questions to attempt ≤ questions provided) and marks per question.';
      } else if (Math.abs(summary.totalAttainableMarks - config.maxMarks) > 0.001) {
        errors.customSections = `Total attainable section marks (${summary.totalAttainableMarks}) must equal the selected maximum marks (${config.maxMarks}).`;
      }
    }
  }

  if (config.patternMode === 'template') {
    const hasRef = Boolean(config.templatePattern.referenceId);
    const hasManual = Boolean(config.templatePattern.manualPatternText.trim());
    if (!hasRef && !hasManual) {
      errors.templatePattern =
        'Upload/select a template question paper or enter the template pattern manually.';
    }
  }

  const diffTotal =
    (Number(config.difficulty.foundational) || 0) +
    (Number(config.difficulty.application) || 0) +
    (Number(config.difficulty.hots) || 0);
  if (Math.round(diffTotal) !== 100) {
    errors.difficulty = `Difficulty distribution must total exactly 100% (currently ${diffTotal}%).`;
  }

  if (!config.outputs || config.outputs.length === 0) {
    errors.outputs = 'Select at least one output deliverable.';
  }

  return errors;
}

export function hasValidationErrors(errors: ValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}
