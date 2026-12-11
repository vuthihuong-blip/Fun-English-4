export type LearningSectionType = 'vocabulary' | 'sentence-patterns' | 'reading-writing';

export type ExerciseGroup =
  | 'vocabulary'
  | 'sentence-patterns'
  | 'grammar'
  | 'reading'
  | 'error-correction'
  | 'sentence-ordering';

export type InteractionMode =
  | 'choice'
  | 'fill-blank'
  | 'error-correction'
  | 'sentence-ordering';

export type ContentProvenance = 'teacher-verified' | 'format-sandbox';

export interface RevisionNote {
  id: string;
  sectionType: LearningSectionType;
  title: string;
  summary: string;
  keyRules: string[];
  examples: string[];
  commonMistake?: string;
  sourceLabel?: string;
  verifiedBy?: string;
  updatedAt: string;
}

export interface ExerciseQuestion {
  id: string;
  unitId: string;
  sectionType: LearningSectionType;
  group: ExerciseGroup;
  interaction: InteractionMode;
  prompt: string;
  instruction?: string;
  /** Optional short hint shown when student clicks Hint */
  hint?: string;
  /** Optional text read aloud by browser SpeechSynthesis */
  audioText?: string;
  /** Optional reading passage for Group 4 */
  passageTitle?: string;
  passageText?: string;
  /** Choices for 'choice' and 'error-correction' (underlined segments) */
  options?: string[];
  /** Index (0-3) for 'choice' and 'error-correction' */
  correctOptionIndex?: number;
  /** For 'error-correction': optional corrected replacement text */
  correctionAnswers?: string[];
  /** For 'fill-blank' or 'sentence-ordering': accepted exact sentences/words */
  acceptedAnswers?: string[];
  /** Word tokens for 'sentence-ordering' (shuffled for student) */
  wordTiles?: string[];
  /** Optional cue or base word */
  cueText?: string;
  explanation: string;
  sourceLabel: string;
  verifiedBy: string;
  verifiedAt: string;
  provenance: ContentProvenance;
}

export interface UnitDefinition {
  id: string;
  unitNumber: number;
  titleEn: string;
  titleVi: string;
  focusSummary: string;
  themeColor: 'sky' | 'amber' | 'emerald' | 'violet';
  notes: RevisionNote[];
}

export interface TeacherPack {
  packTitle: string;
  semesterLabel: string;
  teacherName: string;
  updatedAt: string;
  units: UnitDefinition[];
  questions: ExerciseQuestion[];
}

export interface QuestionProgress {
  questionId: string;
  attempts: number;
  correctCount: number;
  incorrectCount: number;
  lastAttemptCorrect: boolean;
  needsRetry: boolean;
  lastAttemptAt: string;
}

export interface StudentProgress {
  completedSessions: number;
  byQuestionId: Record<string, QuestionProgress>;
}

export type ThemeMode = 'light' | 'sepia' | 'dark';
export type TextSize = 'normal' | 'large' | 'xlarge';
export type UiLanguage = 'en' | 'vi' | 'bilingual';

export interface AppSettings {
  theme: ThemeMode;
  textSize: TextSize;
  language: UiLanguage;
  teacherPin: string;
  sandboxMode: boolean;
}

export type ActiveTab = 'home' | 'units' | 'practice' | 'results' | 'teacher';

export interface PracticeSessionConfig {
  mode: 'unit-section' | 'unit-group' | 'all' | 'mistakes';
  unitId?: string;
  sectionType?: LearningSectionType;
  group?: ExerciseGroup;
  title: string;
  questionIds: string[];
}

export interface SessionSummary {
  sessionTitle: string;
  total: number;
  correctCount: number;
  incorrectCount: number;
  scorePercent: number;
  missedIds: string[];
  unitId?: string;
  completedAt: string;
}
