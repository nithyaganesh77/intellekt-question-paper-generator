import { describe, expect, it } from 'vitest';
import {
  createDefaultExamConfig,
  generateAutoTestCode,
} from '../constants/boards';
import { generateMasterPrompt } from '../engine/promptGenerator';
import { detectUnresolvedPlaceholders } from '../utils/sanitize';

describe('Prompt Generation Engine & Placeholder Detection', () => {
  it('generates all relevant sections with zero unresolved placeholders', () => {
    const cfg = createDefaultExamConfig();
    const res = generateMasterPrompt(cfg);

    expect(res.unresolvedPlaceholders).toEqual([]);
    expect(detectUnresolvedPlaceholders(res.prompt)).toEqual([]);
    expect(res.prompt).toContain('SECTION 1: AI ROLE');
    expect(res.prompt).toContain('SECTION 2: EXAMINATION DETAILS');
    expect(res.prompt).toContain('SECTION 3: SYLLABUS COMPLIANCE');
    expect(res.prompt).toContain('SECTION 4: QUESTION SOURCE REQUIREMENTS');
    expect(res.prompt).toContain('SECTION 5: QUESTION PAPER BLUEPRINT');
    expect(res.prompt).toContain(
      'SECTION 6: QUESTION PAPER PDF & FORMATTING REQUIREMENTS'
    );
    expect(res.prompt).toContain('SECTION 7: STEP-BY-STEP SOLUTIONS');
    expect(res.prompt).toContain('SECTION 8: MARKING SCHEME');
    expect(res.prompt).toContain('SECTION 9: SUBJECT-SPECIFIC REQUIREMENTS');
    expect(res.prompt).toContain('SECTION 10: MANDATORY QUALITY VERIFICATION');
    expect(res.prompt).toContain('SECTION 11: FINAL DELIVERABLES');
  });

  it('omits Solutions and Marking Scheme sections when Question Paper Only is selected', () => {
    const cfg = createDefaultExamConfig();
    cfg.outputs = ['question-paper-only'];
    const res = generateMasterPrompt(cfg);

    expect(res.prompt).toContain(
      'SECTION 6: QUESTION PAPER PDF & FORMATTING REQUIREMENTS'
    );
    expect(res.prompt).not.toContain('SECTION 7: STEP-BY-STEP SOLUTIONS');
    expect(res.prompt).not.toContain('SECTION 8: MARKING SCHEME');
  });

  it('adds scanned PDFs to the attachment checklist and warns Gemini in Section 12', () => {
    const cfg = createDefaultExamConfig();
    cfg.references = [
      {
        id: 'r1',
        name: 'Scanned_Sample_Paper.pdf',
        kind: 'pdf',
        docType: 'Previous Question Paper',
        extractedText: '',
        isScannedOrUnreadable: true,
        requiresManualGeminiAttachment: true,
        createdAt: new Date().toISOString(),
      },
    ];
    const res = generateMasterPrompt(cfg);
    expect(res.attachmentChecklist).toHaveLength(1);
    expect(res.attachmentChecklist[0].name).toBe('Scanned_Sample_Paper.pdf');
    expect(res.prompt).toContain('Manual File Attachments Expected');
    expect(res.prompt).toContain('Scanned_Sample_Paper.pdf');
  });

  it('detects accidental unresolved placeholders via detectUnresolvedPlaceholders', () => {
    const dirty = 'Hello {{SUBJECT}} [TBD] undefined';
    const found = detectUnresolvedPlaceholders(dirty);
    expect(found).toContain('{{SUBJECT}}');
    expect(found).toContain('[TBD]');
    expect(found).toContain('undefined');

    // Valid marking scheme tags must NOT be flagged
    expect(
      detectUnresolvedPlaceholders('Step 1: Correct formula [0.5 Mark] [1 Mark]')
    ).toEqual([]);
  });

  it('includes online web search instructions when Search Anywhere Online is selected', () => {
    const cfg = createDefaultExamConfig();
    cfg.selectedSources = ['online'];
    cfg.sourcePreset = 'online-only';
    const res = generateMasterPrompt(cfg);

    expect(res.prompt).toContain('Search Anywhere Online');
    expect(res.prompt).toContain('verified online educational portals');
    expect(res.unresolvedPlaceholders).toEqual([]);
  });

  it('uses compact 3-line Intellekt® header with raised ®, serif for metadata/questions, minimal margins, and no General Instructions', () => {
    const cfg = createDefaultExamConfig();
    cfg.branding.academyName = 'Intellekt Academy';
    cfg.branding.testDate = '2026-12-20';
    const res = generateMasterPrompt(cfg);

    expect(res.prompt).toContain('Compact 3-Line Centered Header');
    expect(res.prompt).toContain('raised superscript "®"');
    expect(res.prompt).toContain('No. 1A, Marudhakutty Street, KK Pudhur, Saibaba Colony, Coimbatore – 641038');
    expect(res.prompt).toContain('+91 96770 20049');
    expect(res.prompt).toContain('www.intellektgenie.com');
    expect(res.prompt).toContain('ISO 9001:2015 Certified');
    expect(res.prompt).toContain('Use Roboto font ONLY on the top "Intellekt" title');
    expect(res.prompt).toContain('DIFFERENT formal academic serif font');
    expect(res.prompt).toContain('very small, tight page margins');
    expect(res.prompt).toContain('Do NOT include a "General Instructions" section');
    expect(res.prompt).toContain('Do NOT print "Board", "Chapter Coverage", "Proportionally Adapted"');
    expect(res.prompt).toContain('Test Date: 20-12-2026');
    expect(res.unresolvedPlaceholders).toEqual([]);
  });

  it('auto-generates Test Code in Board+Class+Subject - Portion format and includes it in the prompt', () => {
    expect(
      generateAutoTestCode({
        board: 'Tamil Nadu State Board',
        classLevel: 'Class 10',
        subject: 'Physics',
        coverageItems: [{ label: 'Volume 1' }],
      })
    ).toBe('SB10P - Volume 1');

    expect(
      generateAutoTestCode({
        board: 'CBSE',
        classLevel: 'Class 12',
        subject: 'Mathematics',
        coverageItems: [{ label: 'Chapters 1,2,3,4' }],
      })
    ).toBe('C12M - Chp 1,2,3,4');

    const cfg = createDefaultExamConfig();
    cfg.board = 'CBSE';
    cfg.classLevel = 'Class 12';
    cfg.subject = 'Mathematics';
    cfg.coverageItems = [{ id: '1', type: 'Chapter', label: 'Chapters 1,2,3,4' }];
    const res = generateMasterPrompt(cfg);
    expect(res.prompt).toContain('Test Code: C12M - Chp 1,2,3,4');
    expect(res.unresolvedPlaceholders).toEqual([]);
  });
});
