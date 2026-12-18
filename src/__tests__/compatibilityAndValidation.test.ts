import { describe, expect, it } from 'vitest';
import {
  createDefaultExamConfig,
  getBoardContextNote,
  getCompatibleBoards,
  getVerifiedSubjectCode,
  isBoardCompatibleWithClass,
} from '../constants/boards';
import {
  validateExamConfiguration,
  validateGeminiUrl,
} from '../utils/validation';

describe('Class & Board Compatibility', () => {
  it('allows ICSE only for Classes 7–10 and ISC only for Classes 11–12', () => {
    expect(isBoardCompatibleWithClass('ICSE', 'Class 7')).toBe(true);
    expect(isBoardCompatibleWithClass('ICSE', 'Class 10')).toBe(true);
    expect(isBoardCompatibleWithClass('ICSE', 'Class 11')).toBe(false);
    expect(isBoardCompatibleWithClass('ICSE', 'Class 12')).toBe(false);

    expect(isBoardCompatibleWithClass('ISC', 'Class 10')).toBe(false);
    expect(isBoardCompatibleWithClass('ISC', 'Class 11')).toBe(true);
    expect(isBoardCompatibleWithClass('ISC', 'Class 12')).toBe(true);
  });

  it('allows CBSE and Tamil Nadu State Board for all Classes 7–12', () => {
    expect(getCompatibleBoards('Class 8')).toEqual([
      'CBSE',
      'ICSE',
      'Tamil Nadu State Board',
    ]);
    expect(getCompatibleBoards('Class 12')).toEqual([
      'CBSE',
      'ISC',
      'Tamil Nadu State Board',
    ]);
  });

  it('returns CISCE school-level curriculum note for ICSE Classes 7–9, and null for Class 10', () => {
    expect(getBoardContextNote('ICSE', 'Class 8')).toContain(
      'school-level CISCE curriculum'
    );
    expect(getBoardContextNote('ICSE', 'Class 10')).toBeNull();
  });

  it('never invents subject codes for unverified board/class/year combinations', () => {
    expect(
      getVerifiedSubjectCode({
        board: 'CBSE',
        classLevel: 'Class 10',
        subject: 'Mathematics',
        academicSession: '2026–27',
        mathLevel: 'Standard',
      })
    ).toBe('');

    expect(
      getVerifiedSubjectCode({
        board: 'CBSE',
        classLevel: 'Class 10',
        subject: 'Mathematics',
        academicSession: '2025–26',
        mathLevel: 'Standard',
      })
    ).toBe('041');
  });
});

describe('Source, Difficulty, and Configuration Validation', () => {
  it('fails validation when no question source is selected', () => {
    const cfg = createDefaultExamConfig();
    cfg.selectedSources = [];
    const errors = validateExamConfiguration(cfg);
    expect(errors.selectedSources).toBeDefined();
  });

  it('validates percentage-based source distribution equals 100% when enabled', () => {
    const cfg = createDefaultExamConfig();
    cfg.selectedSources = ['pyq', 'exemplar'];
    cfg.enableSourcePercentages = true;
    cfg.sourcePercentages = {
      pyq: 40,
      exemplar: 40,
      competency: 0,
      textbook: 0,
      custom: 0,
      online: 0,
    };
    const errorsInvalid = validateExamConfiguration(cfg);
    expect(errorsInvalid.sourcePercentages).toContain('100%');

    cfg.sourcePercentages.exemplar = 60;
    const errorsValid = validateExamConfiguration(cfg);
    expect(errorsValid.sourcePercentages).toBeUndefined();
  });

  it('validates difficulty percentages must total exactly 100%', () => {
    const cfg = createDefaultExamConfig();
    cfg.difficulty = {
      preset: 'Custom',
      foundational: 50,
      application: 30,
      hots: 10,
    };
    expect(validateExamConfiguration(cfg).difficulty).toContain('100%');

    cfg.difficulty.hots = 20;
    expect(validateExamConfiguration(cfg).difficulty).toBeUndefined();
  });

  it('disables generation if chapters are empty, marks/duration invalid, outputs empty, or template missing', () => {
    const cfg = createDefaultExamConfig();
    cfg.coverageItems = [];
    cfg.maxMarks = 0;
    cfg.durationMinutes = 0;
    cfg.outputs = [];
    cfg.patternMode = 'template';
    cfg.templatePattern.manualPatternText = '';
    cfg.templatePattern.referenceId = undefined;

    const errors = validateExamConfiguration(cfg);
    expect(errors.coverageItems).toBeDefined();
    expect(errors.maxMarks).toBeDefined();
    expect(errors.duration).toBeDefined();
    expect(errors.outputs).toBeDefined();
    expect(errors.templatePattern).toBeDefined();
  });
});

describe('Gemini URL Validation', () => {
  it('accepts valid https://gemini.google.com URLs and rejects invalid/non-Gemini URLs', () => {
    expect(validateGeminiUrl('https://gemini.google.com/app').valid).toBe(true);
    expect(
      validateGeminiUrl('https://gemini.google.com/app/abc123def').valid
    ).toBe(true);

    expect(validateGeminiUrl('http://gemini.google.com/app').valid).toBe(false);
    expect(validateGeminiUrl('https://evil.example.com/gemini').valid).toBe(
      false
    );
    expect(validateGeminiUrl('not a url').valid).toBe(false);
    expect(validateGeminiUrl('').valid).toBe(false);
  });
});
