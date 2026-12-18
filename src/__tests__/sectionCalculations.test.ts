import { describe, expect, it } from 'vitest';
import { createDefaultExamConfig } from '../constants/boards';
import { CustomSection } from '../types/exam';
import {
  calculateSectionMarksSummary,
  validateExamConfiguration,
} from '../utils/validation';

describe('Section Marks & Internal Choice Calculations', () => {
  it('calculates section totals accurately when no internal choices exist', () => {
    const sections: CustomSection[] = [
      {
        id: '1',
        name: 'Section A',
        instructions: '',
        questionType: 'Multiple Choice Questions',
        questionsProvided: 10,
        questionsToAttempt: 10,
        marksPerQuestion: 1,
        internalChoiceRequirement: 'None',
        chapterPreferences: '',
      },
      {
        id: '2',
        name: 'Section B',
        instructions: '',
        questionType: 'Short Answer',
        questionsProvided: 5,
        questionsToAttempt: 5,
        marksPerQuestion: 2,
        internalChoiceRequirement: 'None',
        chapterPreferences: '',
      },
      {
        id: '3',
        name: 'Section C',
        instructions: '',
        questionType: 'Short Answer',
        questionsProvided: 4,
        questionsToAttempt: 4,
        marksPerQuestion: 3,
        internalChoiceRequirement: 'None',
        chapterPreferences: '',
      },
      {
        id: '4',
        name: 'Section D',
        instructions: '',
        questionType: 'Long Answer',
        questionsProvided: 4,
        questionsToAttempt: 4,
        marksPerQuestion: 5,
        internalChoiceRequirement: 'None',
        chapterPreferences: '',
      },
    ];

    const summary = calculateSectionMarksSummary(sections);
    expect(summary.totalAttainableMarks).toBe(52);
    expect(summary.totalPrintedMarks).toBe(52);
    expect(summary.hasInvalidSectionCounts).toBe(false);
  });

  it('separates attainable marks from printed marks when optional/choice questions exist', () => {
    const sections: CustomSection[] = [
      {
        id: '1',
        name: 'Section A',
        instructions: 'Attempt any 4 out of 6 questions',
        questionType: 'Short Answer',
        questionsProvided: 6,
        questionsToAttempt: 4,
        marksPerQuestion: 5,
        internalChoiceRequirement: 'Attempt any 4 of 6',
        chapterPreferences: '',
      },
    ];

    const summary = calculateSectionMarksSummary(sections);
    // Attainable = 4 * 5 = 20, Printed = 6 * 5 = 30
    expect(summary.totalAttainableMarks).toBe(20);
    expect(summary.totalPrintedMarks).toBe(30);
    expect(summary.hasInvalidSectionCounts).toBe(false);
  });

  it('prevents prompt generation when custom section attainable total does not match maxMarks', () => {
    const cfg = createDefaultExamConfig();
    cfg.patternMode = 'custom';
    cfg.maxMarks = 40;
    cfg.customSections = [
      {
        id: 's1',
        name: 'Section A',
        instructions: '',
        questionType: 'Short Answer',
        questionsProvided: 5,
        questionsToAttempt: 3,
        marksPerQuestion: 5,
        internalChoiceRequirement: 'Attempt any 3 of 5',
        chapterPreferences: '',
      },
    ];

    const errors = validateExamConfiguration(cfg);
    expect(errors.customSections).toContain('15');
    expect(errors.customSections).toContain('40');

    // Sync maxMarks to attainable total (15) -> valid
    cfg.maxMarks = 15;
    expect(validateExamConfiguration(cfg).customSections).toBeUndefined();
  });
});
