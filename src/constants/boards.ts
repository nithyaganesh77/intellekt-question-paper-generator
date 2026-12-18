import {
  BoardType,
  ClassLevel,
  DifficultyPreset,
  ExamConfiguration,
  ExamType,
  OutputFormatOption,
  QuestionSourceKey,
  QuestionType,
  ReferenceDocType,
  SourcePresetKey,
} from '../types/exam';

export const CLASS_LEVELS: ClassLevel[] = [
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12',
];

export const BOARDS: BoardType[] = [
  'CBSE',
  'ICSE',
  'ISC',
  'Tamil Nadu State Board',
];

export const DEFAULT_SUBJECTS: string[] = [
  'Mathematics',
  'Physics',
  'Chemistry',
];

export const ACADEMIC_SESSIONS: string[] = [
  '2025–26',
  '2026–27',
  '2027–28',
  'Custom',
];

export const DEFAULT_ACADEMIC_SESSION = '2026–27';

export const EXAM_TYPES: ExamType[] = [
  'Chapter Test',
  'Unit Test',
  'Weekly Test',
  'Monthly Test',
  'Half-Yearly Examination',
  'Annual Examination',
  'Model Examination',
  'Board Practice Examination',
  'Revision Test',
  'Custom Examination',
];

export const QUICK_MARKS: number[] = [10, 20, 25, 30, 40, 50, 60, 70, 80, 100];

export const QUICK_DURATIONS: { label: string; minutes: number }[] = [
  { label: '30 minutes', minutes: 30 },
  { label: '45 minutes', minutes: 45 },
  { label: '1 hour', minutes: 60 },
  { label: '1.5 hours', minutes: 90 },
  { label: '2 hours', minutes: 120 },
  { label: '2.5 hours', minutes: 150 },
  { label: '3 hours', minutes: 180 },
];

export const QUESTION_SOURCES: {
  key: QuestionSourceKey;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    key: 'pyq',
    label: 'Previous Year Questions (PYQs)',
    shortLabel: 'PYQs',
    description: 'Authentic past board/school examination questions.',
  },
  {
    key: 'exemplar',
    label: 'NCERT / Board Exemplar Questions',
    shortLabel: 'Exemplar',
    description: 'High-quality exemplar and official supplementary problems.',
  },
  {
    key: 'competency',
    label: 'Competency-Based Questions (CBQs)',
    shortLabel: 'CBQs',
    description: 'Case-based, assertion-reason, and real-world application items.',
  },
  {
    key: 'textbook',
    label: 'Prescribed Textbook Exercises',
    shortLabel: 'Textbook',
    description: 'Standard textbook exercises, examples, and in-text problems.',
  },
  {
    key: 'custom',
    label: 'Custom Reference Materials',
    shortLabel: 'Custom Ref',
    description: 'Questions aligned to your uploaded PDFs, notes, or URLs.',
  },
  {
    key: 'online',
    label: 'Search Anywhere Online',
    shortLabel: 'Online Search',
    description: 'Instruct Gemini to search verified online academic and board sources.',
  },
];

export const SOURCE_PRESETS: {
  key: SourcePresetKey;
  label: string;
  sources: QuestionSourceKey[];
  percentages: Record<QuestionSourceKey, number>;
}[] = [
  {
    key: 'pyq-only',
    label: 'PYQ Only',
    sources: ['pyq'],
    percentages: { pyq: 100, exemplar: 0, competency: 0, textbook: 0, custom: 0, online: 0 },
  },
  {
    key: 'exemplar-only',
    label: 'Exemplar Only',
    sources: ['exemplar'],
    percentages: { pyq: 0, exemplar: 100, competency: 0, textbook: 0, custom: 0, online: 0 },
  },
  {
    key: 'competency-only',
    label: 'Competency-Based Only',
    sources: ['competency'],
    percentages: { pyq: 0, exemplar: 0, competency: 100, textbook: 0, custom: 0, online: 0 },
  },
  {
    key: 'online-only',
    label: 'Search Anywhere Online',
    sources: ['online'],
    percentages: { pyq: 0, exemplar: 0, competency: 0, textbook: 0, custom: 0, online: 100 },
  },
  {
    key: 'pyq-exemplar',
    label: 'PYQ + Exemplar',
    sources: ['pyq', 'exemplar'],
    percentages: { pyq: 50, exemplar: 50, competency: 0, textbook: 0, custom: 0, online: 0 },
  },
  {
    key: 'pyq-exemplar-cbq',
    label: 'PYQ + Exemplar + Competency-Based',
    sources: ['pyq', 'exemplar', 'competency'],
    percentages: { pyq: 40, exemplar: 30, competency: 30, textbook: 0, custom: 0, online: 0 },
  },
  {
    key: 'balanced-mix',
    label: 'Balanced Mix',
    sources: ['pyq', 'exemplar', 'competency', 'textbook'],
    percentages: { pyq: 30, exemplar: 25, competency: 25, textbook: 20, custom: 0, online: 0 },
  },
  {
    key: 'custom-mix',
    label: 'Custom Mix',
    sources: ['pyq', 'exemplar', 'competency'],
    percentages: { pyq: 40, exemplar: 30, competency: 30, textbook: 0, custom: 0, online: 0 },
  },
];

export const QUESTION_TYPES: QuestionType[] = [
  'Multiple Choice Questions',
  'Very Short Answer',
  'Short Answer',
  'Long Answer',
  'Numerical Problems',
  'Assertion and Reason',
  'Case-Based Questions',
  'Competency-Based Questions',
  'Diagram-Based Questions',
  'Derivations',
  'Proofs',
  'Geometric Constructions',
  'Graph-Based Questions',
  'Mixed Questions',
];

export const QUICK_SECTION_MARKS: number[] = [1, 2, 3, 4, 5, 10];

export const DIFFICULTY_PRESETS: {
  preset: DifficultyPreset;
  foundational: number;
  application: number;
  hots: number;
  description: string;
}[] = [
  {
    preset: 'Easy',
    foundational: 70,
    application: 20,
    hots: 10,
    description: 'High confidence-building recall and direct problems.',
  },
  {
    preset: 'Moderate',
    foundational: 55,
    application: 30,
    hots: 15,
    description: 'Balanced school assessment mix.',
  },
  {
    preset: 'Board Standard',
    foundational: 50,
    application: 30,
    hots: 20,
    description: 'Standard 50 / 30 / 20 board-aligned cognitive balance.',
  },
  {
    preset: 'Difficult',
    foundational: 30,
    application: 40,
    hots: 30,
    description: 'Challenging analytical and higher-order thinking emphasis.',
  },
  {
    preset: 'Advanced',
    foundational: 20,
    application: 35,
    hots: 45,
    description: 'Rigorous enrichment and competition-oriented framing.',
  },
];

export const OUTPUT_OPTIONS: {
  key: OutputFormatOption;
  label: string;
  description: string;
}[] = [
  {
    key: 'question-paper-pdf',
    label: 'Question Paper PDF',
    description: 'Student-ready print examination paper PDF.',
  },
  {
    key: 'combined-solutions-marking-pdf',
    label: 'Combined Solutions & Marking Scheme PDF',
    description: 'Step-by-step solutions paired with explicit mark allocations.',
  },
  {
    key: 'solutions-pdf',
    label: 'Solutions PDF',
    description: 'Standalone step-by-step teacher/student solutions PDF.',
  },
  {
    key: 'marking-scheme-pdf',
    label: 'Marking Scheme PDF',
    description: 'Standalone step-wise evaluation rubric PDF.',
  },
  {
    key: 'editable-docx',
    label: 'Editable DOCX Document',
    description: 'Word-compatible editable assessment package.',
  },
  {
    key: 'question-paper-only',
    label: 'Question Paper Only',
    description: 'Generate only the student question paper without solutions.',
  },
  {
    key: 'answer-key-only',
    label: 'Answer Key Only',
    description: 'Concise answer key / objective response sheet only.',
  },
];

export const REFERENCE_DOC_TYPES: ReferenceDocType[] = [
  'Syllabus Document',
  'Previous Question Paper',
  'Sample Paper',
  'Official Marking Scheme',
  'Textbook',
  'Exemplar Document',
  'Custom Template',
  'Sample Prompt',
  'Reference URL',
  'Other',
];

export const DEFAULT_GEMINI_URL = 'https://gemini.google.com/app';
export const DEFAULT_ACADEMY_NAME = 'Intellekt';

/**
 * Check whether a board is compatible with a given class level.
 */
export function isBoardCompatibleWithClass(
  board: BoardType,
  classLevel: ClassLevel
): boolean {
  const grade = parseInt(classLevel.replace('Class ', ''), 10);
  if (board === 'ICSE') {
    return grade >= 7 && grade <= 10;
  }
  if (board === 'ISC') {
    return grade >= 11 && grade <= 12;
  }
  // CBSE and Tamil Nadu State Board cover Classes 7 through 12
  return grade >= 7 && grade <= 12;
}

/**
 * Returns the compatible boards for a class level.
 */
export function getCompatibleBoards(classLevel: ClassLevel): BoardType[] {
  return BOARDS.filter((board) => isBoardCompatibleWithClass(board, classLevel));
}

/**
 * Returns a contextual curriculum note when ICSE is selected for Classes 7–9.
 */
export function getBoardContextNote(
  board: BoardType,
  classLevel: ClassLevel
): string | null {
  const grade = parseInt(classLevel.replace('Class ', ''), 10);
  if (board === 'ICSE' && grade >= 7 && grade <= 9) {
    return 'Classes 7–9 follow the school-level CISCE curriculum rather than an official Class 10 ICSE board examination pattern.';
  }
  return null;
}

/**
 * Determines whether Physics/Chemistry in this board+class is typically part of a combined Science subject.
 */
export function supportsScienceSubjectFocus(
  board: BoardType,
  classLevel: ClassLevel,
  subject: string
): boolean {
  const grade = parseInt(classLevel.replace('Class ', ''), 10);
  const isPhysicsOrChem = subject === 'Physics' || subject === 'Chemistry';
  if (!isPhysicsOrChem || grade > 10) return false;
  // CBSE and TN State Board combine Physics & Chemistry under Science for Classes 7-10;
  // CISCE Classes 7-8 often use general Science or split Science depending on school.
  return board === 'CBSE' || board === 'Tamil Nadu State Board' || (board === 'ICSE' && grade <= 9);
}

interface VerifiedCodeRecord {
  board: BoardType;
  classLevel: ClassLevel;
  subject: string;
  mathLevel?: 'Standard' | 'Basic';
  academicSession: string;
  code: string;
}

/**
 * Strictly verified subject code registry.
 * Only auto-populates when an exact verified match exists for board, class, subject, and academic year.
 * Never invents codes for unverified sessions or boards.
 */
const VERIFIED_SUBJECT_CODES: VerifiedCodeRecord[] = [
  {
    board: 'CBSE',
    classLevel: 'Class 10',
    subject: 'Mathematics',
    mathLevel: 'Standard',
    academicSession: '2025–26',
    code: '041',
  },
  {
    board: 'CBSE',
    classLevel: 'Class 10',
    subject: 'Mathematics',
    mathLevel: 'Basic',
    academicSession: '2025–26',
    code: '241',
  },
  {
    board: 'CBSE',
    classLevel: 'Class 12',
    subject: 'Mathematics',
    academicSession: '2025–26',
    code: '041',
  },
  {
    board: 'CBSE',
    classLevel: 'Class 12',
    subject: 'Physics',
    academicSession: '2025–26',
    code: '042',
  },
  {
    board: 'CBSE',
    classLevel: 'Class 12',
    subject: 'Chemistry',
    academicSession: '2025–26',
    code: '043',
  },
];

export function getVerifiedSubjectCode(params: {
  board: BoardType;
  classLevel: ClassLevel;
  subject: string;
  academicSession: string;
  mathLevel?: 'Standard' | 'Basic';
}): string {
  const match = VERIFIED_SUBJECT_CODES.find((entry) => {
    if (
      entry.board !== params.board ||
      entry.classLevel !== params.classLevel ||
      entry.subject !== params.subject ||
      entry.academicSession !== params.academicSession
    ) {
      return false;
    }
    if (entry.mathLevel && params.mathLevel) {
      return entry.mathLevel === params.mathLevel;
    }
    return !entry.mathLevel;
  });
  return match?.code ?? '';
}

/**
 * Auto-generates a compact Test Code from Board, Class, Subject, and Chapter Coverage.
 * Examples:
 * - Tamil Nadu State Board, Class 10, Physics, Volume 1 -> "SB10P - Volume 1"
 * - CBSE, Class 12, Mathematics, Chapters 1,2,3,4 -> "C12M - Chp 1,2,3,4"
 */
export function generateAutoTestCode(config: {
  board: BoardType;
  classLevel: ClassLevel;
  subject: string;
  coverageItems: { label: string }[];
}): string {
  const boardPrefixMap: Record<BoardType, string> = {
    CBSE: 'C',
    ICSE: 'IC',
    ISC: 'IS',
    'Tamil Nadu State Board': 'SB',
  };
  const boardPrefix = boardPrefixMap[config.board] ?? 'EX';
  const classNumber = config.classLevel.replace(/\D+/g, '') || '';

  const subjLower = config.subject.trim().toLowerCase();
  let subjectPrefix = 'X';
  if (subjLower === 'mathematics' || subjLower === 'maths') {
    subjectPrefix = 'M';
  } else if (subjLower === 'physics') {
    subjectPrefix = 'P';
  } else if (subjLower === 'chemistry') {
    subjectPrefix = 'C';
  } else if (subjLower === 'biology') {
    subjectPrefix = 'B';
  } else if (subjLower === 'science') {
    subjectPrefix = 'S';
  } else {
    const words = config.subject.trim().split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
      subjectPrefix = words.map((w) => w[0].toUpperCase()).join('');
    } else if (words.length === 1) {
      subjectPrefix = words[0].slice(0, 2).toUpperCase();
    }
  }

  const portionParts = config.coverageItems
    .map((item) =>
      item.label
        .trim()
        .replace(/^chapters?\b/i, 'Chp')
    )
    .filter(Boolean);

  const baseCode = `${boardPrefix}${classNumber}${subjectPrefix}`;
  if (portionParts.length === 0) {
    return baseCode;
  }
  return `${baseCode} - ${portionParts.join(', ')}`;
}

export function createDefaultExamConfig(): ExamConfiguration {
  return {
    classLevel: 'Class 10',
    board: 'CBSE',
    subject: 'Mathematics',
    mathLevel: 'Standard',
    scienceAssessmentScope: 'Combined Science',
    subjectCode: '',
    academicSession: DEFAULT_ACADEMIC_SESSION,
    customAcademicSession: '',
    examType: 'Board Practice Examination',
    customExamType: '',
    maxMarks: 80,
    durationMinutes: 180,
    durationLabel: '3 hours',
    coverageItems: [
      { id: 'cov-1', type: 'Chapter', label: 'Chapters 1–4' },
    ],
    excludedTopics: '',
    selectedSources: ['pyq', 'exemplar', 'competency'],
    sourcePreset: 'pyq-exemplar-cbq',
    enableSourcePercentages: false,
    sourcePercentages: {
      pyq: 40,
      exemplar: 30,
      competency: 30,
      textbook: 0,
      custom: 0,
      online: 0,
    },
    references: [],
    patternMode: 'official',
    customSections: [
      {
        id: 'sec-a',
        name: 'Section A',
        instructions: 'All questions are compulsory.',
        questionType: 'Multiple Choice Questions',
        questionsProvided: 10,
        questionsToAttempt: 10,
        marksPerQuestion: 1,
        internalChoiceRequirement: 'None',
        chapterPreferences: '',
      },
      {
        id: 'sec-b',
        name: 'Section B',
        instructions: 'Answer the following very short answer questions.',
        questionType: 'Very Short Answer',
        questionsProvided: 5,
        questionsToAttempt: 5,
        marksPerQuestion: 2,
        internalChoiceRequirement: '1 question with internal OR choice',
        chapterPreferences: '',
      },
    ],
    templatePattern: {
      manualPatternText: '',
      reproduceNumberingAndLayout: true,
      avoidCopyingUnrelatedQuestions: true,
    },
    difficulty: {
      preset: 'Board Standard',
      foundational: 50,
      application: 30,
      hots: 20,
    },
    chapterWeightageMode: 'proportional',
    chapterWeightages: [],
    outputs: ['question-paper-pdf', 'combined-solutions-marking-pdf'],
    pageCountOption: 'auto',
    customPageCount: 4,
    paperSize: 'A4',
    branding: {
      enabled: true,
      academyName: DEFAULT_ACADEMY_NAME,
      testDate: '',
      testCode: '',
      isTestCodeCustom: false,
      logoReference: '',
      headerText: DEFAULT_ACADEMY_NAME,
      footerText: '',
      watermarkText: '',
      examinationTitle: '',
      includeStudentName: false,
      includeRollNumber: false,
      includeDate: false,
      includeTeacherName: false,
    },
    additionalInstructions: '',
  };
}
