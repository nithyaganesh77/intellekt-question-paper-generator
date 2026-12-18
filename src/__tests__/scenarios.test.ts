import { describe, expect, it } from 'vitest';
import { createDefaultExamConfig } from '../constants/boards';
import { generateMasterPrompt } from '../engine/promptGenerator';
import { validateExamConfiguration } from '../utils/validation';

describe('End-to-End Scenarios A & B', () => {
  it('Scenario A & Scenario B generate distinct, valid, accurate prompts for CBSE Class 10 Math Ch 1–4 (2026–27, 80 marks)', () => {
    // Scenario A: Mixed PYQ + Exemplar + Competency-Based
    const scenarioA = createDefaultExamConfig();
    scenarioA.board = 'CBSE';
    scenarioA.classLevel = 'Class 10';
    scenarioA.subject = 'Mathematics';
    scenarioA.mathLevel = 'Standard';
    scenarioA.academicSession = '2026–27';
    scenarioA.maxMarks = 80;
    scenarioA.durationMinutes = 180;
    scenarioA.durationLabel = '3 hours';
    scenarioA.coverageItems = [
      { id: 'c1', type: 'Chapter', label: 'Chapters 1–4' },
    ];
    scenarioA.patternMode = 'official';
    scenarioA.selectedSources = ['pyq', 'exemplar', 'competency'];
    scenarioA.sourcePreset = 'pyq-exemplar-cbq';
    scenarioA.outputs = ['question-paper-pdf', 'solutions-pdf'];

    // Scenario B: PYQ Only
    const scenarioB = createDefaultExamConfig();
    scenarioB.board = 'CBSE';
    scenarioB.classLevel = 'Class 10';
    scenarioB.subject = 'Mathematics';
    scenarioB.mathLevel = 'Standard';
    scenarioB.academicSession = '2026–27';
    scenarioB.maxMarks = 80;
    scenarioB.durationMinutes = 180;
    scenarioB.durationLabel = '3 hours';
    scenarioB.coverageItems = [
      { id: 'c1', type: 'Chapter', label: 'Chapters 1–4' },
    ];
    scenarioB.patternMode = 'official';
    scenarioB.selectedSources = ['pyq'];
    scenarioB.sourcePreset = 'pyq-only';
    scenarioB.outputs = ['question-paper-pdf', 'solutions-pdf'];

    expect(validateExamConfiguration(scenarioA)).toEqual({});
    expect(validateExamConfiguration(scenarioB)).toEqual({});

    const resA = generateMasterPrompt(scenarioA);
    const resB = generateMasterPrompt(scenarioB);

    expect(resA.unresolvedPlaceholders).toEqual([]);
    expect(resB.unresolvedPlaceholders).toEqual([]);

    // Both reflect CBSE Class 10 Mathematics, Chapters 1–4, 2026–27, 80 marks, separate PDFs
    for (const res of [resA, resB]) {
      expect(res.prompt).toContain('CBSE');
      expect(res.prompt).toContain('Class 10');
      expect(res.prompt).toContain('Mathematics (Standard)');
      expect(res.prompt).toContain('2026–27');
      expect(res.prompt).toContain('Chapters 1–4');
      expect(res.prompt).toContain('80 Marks');
      expect(res.deliverableFilenames).toContain(
        'Intellekt_CBSE_Class10_Mathematics_Standard_80Marks_QuestionPaper.pdf'
      );
      expect(res.deliverableFilenames).toContain(
        'Intellekt_CBSE_Class10_Mathematics_Standard_80Marks_Solutions.pdf'
      );
    }

    // Prompts must be distinct and reflect their respective source requirements
    expect(resA.prompt).not.toEqual(resB.prompt);
    expect(resA.prompt).toContain('NCERT / Board Exemplar Questions');
    expect(resA.prompt).toContain('Competency-Based Questions (CBQs)');
    expect(resA.prompt).not.toContain('STRICT PYQ-ONLY REQUIREMENT');

    expect(resB.prompt).toContain('STRICT PYQ-ONLY REQUIREMENT');
    expect(resB.prompt).toContain(
      'Strictly PROHIBITED from presenting newly invented or AI-authored questions as authentic previous-year questions'
    );
    expect(resB.prompt).not.toContain('NCERT / Board Exemplar Questions');
  });
});
