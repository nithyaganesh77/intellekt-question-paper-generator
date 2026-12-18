export type ClassLevel =
  | 'Class 7'
  | 'Class 8'
  | 'Class 9'
  | 'Class 10'
  | 'Class 11'
  | 'Class 12';

export type BoardType =
  | 'CBSE'
  | 'ICSE'
  | 'ISC'
  | 'Tamil Nadu State Board';

export type MathLevel = 'Standard' | 'Basic';

export type ScienceAssessmentScope = 'Combined Science' | 'Subject-Focused Science Assessment';

export type ExamType =
  | 'Chapter Test'
  | 'Unit Test'
  | 'Weekly Test'
  | 'Monthly Test'
  | 'Half-Yearly Examination'
  | 'Annual Examination'
  | 'Model Examination'
  | 'Board Practice Examination'
  | 'Revision Test'
  | 'Custom Examination';

export type CoverageItemType =
  | 'Chapter'
  | 'Unit'
  | 'Topic'
  | 'Subtopic'
  | 'Volume 1'
  | 'Volume 2'
  | 'Full Syllabus'
  | 'Custom';

export interface CoverageItem {
  id: string;
  type: CoverageItemType;
  label: string;
}

export type QuestionSourceKey =
  | 'pyq'
  | 'exemplar'
  | 'competency'
  | 'textbook'
  | 'custom'
  | 'online';

export type SourcePresetKey =
  | 'pyq-only'
  | 'exemplar-only'
  | 'competency-only'
  | 'online-only'
  | 'pyq-exemplar'
  | 'pyq-exemplar-cbq'
  | 'balanced-mix'
  | 'custom-mix';

export type ReferenceDocType =
  | 'Syllabus Document'
  | 'Previous Question Paper'
  | 'Sample Paper'
  | 'Official Marking Scheme'
  | 'Textbook'
  | 'Exemplar Document'
  | 'Custom Template'
  | 'Sample Prompt'
  | 'Reference URL'
  | 'Other';

export type ReferenceInputKind = 'pdf' | 'txt' | 'manual' | 'url';

export interface ReferenceItem {
  id: string;
  name: string;
  kind: ReferenceInputKind;
  docType: ReferenceDocType;
  board?: BoardType | '';
  classLevel?: ClassLevel | '';
  subject?: string;
  academicSession?: string;
  url?: string;
  extractedText: string;
  fileSize?: number;
  pageCount?: number;
  isScannedOrUnreadable?: boolean;
  requiresManualGeminiAttachment: boolean;
  createdAt: string;
  libraryId?: string;
}

export type PatternMode = 'official' | 'custom' | 'template';

export type QuestionType =
  | 'Multiple Choice Questions'
  | 'Very Short Answer'
  | 'Short Answer'
  | 'Long Answer'
  | 'Numerical Problems'
  | 'Assertion and Reason'
  | 'Case-Based Questions'
  | 'Competency-Based Questions'
  | 'Diagram-Based Questions'
  | 'Derivations'
  | 'Proofs'
  | 'Geometric Constructions'
  | 'Graph-Based Questions'
  | 'Mixed Questions';

export interface CustomSection {
  id: string;
  name: string;
  instructions: string;
  questionType: QuestionType;
  questionsProvided: number;
  questionsToAttempt: number;
  marksPerQuestion: number;
  internalChoiceRequirement: string;
  chapterPreferences: string;
}

export interface TemplatePatternConfig {
  referenceId?: string;
  referenceName?: string;
  manualPatternText: string;
  reproduceNumberingAndLayout: boolean;
  avoidCopyingUnrelatedQuestions: boolean;
}

export type DifficultyPreset =
  | 'Easy'
  | 'Moderate'
  | 'Board Standard'
  | 'Difficult'
  | 'Advanced'
  | 'Custom';

export interface DifficultyDistribution {
  preset: DifficultyPreset;
  foundational: number;
  application: number;
  hots: number;
}

export interface ChapterWeightageItem {
  id: string;
  chapterLabel: string;
  weightagePercentOrMarks: string;
}

export type OutputFormatOption =
  | 'question-paper-pdf'
  | 'solutions-pdf'
  | 'marking-scheme-pdf'
  | 'combined-solutions-marking-pdf'
  | 'editable-docx'
  | 'question-paper-only'
  | 'answer-key-only';

export type PageCountOption = 'auto' | '2' | '3' | '4' | 'custom';

export type PaperSizeOption = 'A4' | 'Letter';

export interface BrandingConfig {
  enabled: boolean;
  academyName: string;
  testDate: string;
  testCode?: string;
  isTestCodeCustom?: boolean;
  logoReference: string;
  headerText: string;
  footerText: string;
  watermarkText: string;
  examinationTitle: string;
  includeStudentName: boolean;
  includeRollNumber: boolean;
  includeDate: boolean;
  includeTeacherName: boolean;
}

export interface ExamConfiguration {
  classLevel: ClassLevel;
  board: BoardType;
  subject: string;
  mathLevel?: MathLevel;
  scienceAssessmentScope?: ScienceAssessmentScope;
  subjectCode: string;
  academicSession: string;
  customAcademicSession: string;
  examType: ExamType;
  customExamType: string;
  maxMarks: number;
  durationMinutes: number;
  durationLabel: string;
  coverageItems: CoverageItem[];
  excludedTopics: string;
  selectedSources: QuestionSourceKey[];
  sourcePreset: SourcePresetKey;
  enableSourcePercentages: boolean;
  sourcePercentages: Record<QuestionSourceKey, number>;
  references: ReferenceItem[];
  patternMode: PatternMode;
  customSections: CustomSection[];
  templatePattern: TemplatePatternConfig;
  difficulty: DifficultyDistribution;
  chapterWeightageMode: 'equal' | 'proportional' | 'custom';
  chapterWeightages: ChapterWeightageItem[];
  outputs: OutputFormatOption[];
  pageCountOption: PageCountOption;
  customPageCount: number;
  paperSize: PaperSizeOption;
  branding: BrandingConfig;
  additionalInstructions: string;
}

export interface SavedTemplate {
  id: string;
  name: string;
  description: string;
  isStarterPreset: boolean;
  createdAt: string;
  updatedAt: string;
  config: ExamConfiguration;
}

export interface GenerationHistoryEntry {
  id: string;
  createdAt: string;
  board: BoardType;
  classLevel: ClassLevel;
  subject: string;
  chapterSummary: string;
  maxMarks: number;
  selectedSources: QuestionSourceKey[];
  prompt: string;
  wasManuallyEdited: boolean;
  config: ExamConfiguration;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  geminiUrl: string;
  customSubjects: string[];
  defaultAcademyName: string;
  defaultAcademicSession: string;
}

export interface ValidationErrors {
  classLevel?: string;
  board?: string;
  subject?: string;
  academicSession?: string;
  coverageItems?: string;
  maxMarks?: string;
  duration?: string;
  selectedSources?: string;
  sourcePercentages?: string;
  customSections?: string;
  templatePattern?: string;
  difficulty?: string;
  outputs?: string;
}

export type ActiveNavSection =
  | 'generator'
  | 'templates'
  | 'library'
  | 'history'
  | 'settings';
