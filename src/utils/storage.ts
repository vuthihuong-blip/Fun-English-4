import { DEFAULT_TEACHER_PACK, EXERCISE_GROUP_META, SEMESTER_1_UNITS } from '../data/defaultCurriculum';
import {
  AppSettings,
  ExerciseGroup,
  ExerciseQuestion,
  InteractionMode,
  SessionSummary,
  StudentProgress,
  TeacherPack,
} from '../types/curriculum';

const KEYS = {
  PACK: 'funquiz4_teacher_pack_v1',
  PROGRESS: 'funquiz4_student_progress_v1',
  SETTINGS: 'funquiz4_app_settings_v1',
  HISTORY: 'funquiz4_session_history_v1',
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  textSize: 'large',
  language: 'bilingual',
  teacherPin: '',
  sandboxMode: false,
};

export const DEFAULT_PROGRESS: StudentProgress = {
  completedSessions: 0,
  byQuestionId: {},
};

export function loadTeacherPack(): TeacherPack {
  try {
    const raw = localStorage.getItem(KEYS.PACK);
    if (!raw) return DEFAULT_TEACHER_PACK;
    const parsed = JSON.parse(raw) as Partial<TeacherPack>;
    if (!Array.isArray(parsed.units) || !Array.isArray(parsed.questions)) {
      return DEFAULT_TEACHER_PACK;
    }
    return {
      packTitle: parsed.packTitle || DEFAULT_TEACHER_PACK.packTitle,
      semesterLabel: parsed.semesterLabel || DEFAULT_TEACHER_PACK.semesterLabel,
      teacherName: parsed.teacherName || DEFAULT_TEACHER_PACK.teacherName,
      updatedAt: parsed.updatedAt || DEFAULT_TEACHER_PACK.updatedAt,
      units: parsed.units.length > 0 ? parsed.units : SEMESTER_1_UNITS,
      questions: parsed.questions,
    };
  } catch {
    return DEFAULT_TEACHER_PACK;
  }
}

export function saveTeacherPack(pack: TeacherPack): void {
  localStorage.setItem(KEYS.PACK, JSON.stringify(pack));
}

export function loadStudentProgress(): StudentProgress {
  try {
    const raw = localStorage.getItem(KEYS.PROGRESS);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as StudentProgress;
    if (!parsed || typeof parsed.byQuestionId !== 'object') return DEFAULT_PROGRESS;
    return parsed;
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveStudentProgress(progress: StudentProgress): void {
  localStorage.setItem(KEYS.PROGRESS, JSON.stringify(progress));
}

export function loadSessionHistory(): SessionSummary[] {
  try {
    const raw = localStorage.getItem(KEYS.HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SessionSummary[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSessionHistory(history: SessionSummary[]): void {
  localStorage.setItem(KEYS.HISTORY, JSON.stringify(history.slice(0, 30)));
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export function clearAllLocalData(): void {
  localStorage.removeItem(KEYS.PACK);
  localStorage.removeItem(KEYS.PROGRESS);
  localStorage.removeItem(KEYS.SETTINGS);
  localStorage.removeItem(KEYS.HISTORY);
}

export function normalizeAnswerText(value: string): string {
  return value
    .trim()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function checkQuestionAnswer(
  question: ExerciseQuestion,
  selectedIndex: number | null,
  typedValue: string,
  orderedWords: string[]
): boolean {
  if (question.interaction === 'choice') {
    return selectedIndex !== null && selectedIndex === question.correctOptionIndex;
  }

  if (question.interaction === 'error-correction') {
    const indexOk =
      selectedIndex !== null && selectedIndex === question.correctOptionIndex;
    const corrList = question.correctionAnswers ?? [];
    if (corrList.length === 0) return indexOk;
    const norm = normalizeAnswerText(typedValue);
    return indexOk && corrList.some((c) => normalizeAnswerText(c) === norm);
  }

  if (question.interaction === 'sentence-ordering') {
    const built = normalizeAnswerText(orderedWords.join(' '));
    if (!built) return false;
    return (question.acceptedAnswers ?? []).some(
      (ans) => normalizeAnswerText(ans) === built
    );
  }

  const normalizedInput = normalizeAnswerText(typedValue);
  if (!normalizedInput) return false;
  return (question.acceptedAnswers ?? []).some(
    (ans) => normalizeAnswerText(ans) === normalizedInput
  );
}

export function speakEnglish(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = 0.88; // Slightly slower & clearer for Grade 4 students
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore if speech synthesis unavailable
  }
}

export function parseTeacherPackJson(jsonText: string): {
  pack?: TeacherPack;
  error?: string;
} {
  try {
    const raw = JSON.parse(jsonText) as Partial<TeacherPack>;
    if (!raw || !Array.isArray(raw.units) || !Array.isArray(raw.questions)) {
      return {
        error: 'Invalid Teacher Pack JSON: must include "units" and "questions" arrays.',
      };
    }

    const validGroups: ExerciseGroup[] = [
      'vocabulary',
      'sentence-patterns',
      'grammar',
      'reading',
      'error-correction',
      'sentence-ordering',
    ];
    const validInteractions: InteractionMode[] = [
      'choice',
      'fill-blank',
      'error-correction',
      'sentence-ordering',
    ];

    const sanitizedQuestions: ExerciseQuestion[] = raw.questions.map((q, idx) => {
      const group: ExerciseGroup = validGroups.includes(q.group)
        ? q.group
        : 'vocabulary';
      const sectionType = q.sectionType || EXERCISE_GROUP_META[group].sectionType;
      const interaction: InteractionMode = validInteractions.includes(q.interaction)
        ? q.interaction
        : group === 'sentence-ordering'
          ? 'sentence-ordering'
          : group === 'error-correction'
            ? 'error-correction'
            : 'choice';

      return {
        id: q.id || `q-${Date.now()}-${idx}`,
        unitId: q.unitId || raw.units![0]?.id || 'unit-1',
        sectionType,
        group,
        interaction,
        prompt: String(q.prompt || '').trim(),
        instruction: q.instruction ? String(q.instruction).trim() : undefined,
        hint: q.hint ? String(q.hint).trim() : undefined,
        audioText: q.audioText ? String(q.audioText).trim() : undefined,
        passageTitle: q.passageTitle ? String(q.passageTitle).trim() : undefined,
        passageText: q.passageText ? String(q.passageText).trim() : undefined,
        options: Array.isArray(q.options) ? q.options.map(String) : undefined,
        correctOptionIndex:
          typeof q.correctOptionIndex === 'number' ? q.correctOptionIndex : undefined,
        correctionAnswers: Array.isArray(q.correctionAnswers)
          ? q.correctionAnswers.map(String)
          : undefined,
        acceptedAnswers: Array.isArray(q.acceptedAnswers)
          ? q.acceptedAnswers.map(String)
          : undefined,
        wordTiles: Array.isArray(q.wordTiles) ? q.wordTiles.map(String) : undefined,
        cueText: q.cueText ? String(q.cueText).trim() : undefined,
        explanation: String(q.explanation || 'Verified by teacher.').trim(),
        sourceLabel: String(q.sourceLabel || 'Teacher Import').trim(),
        verifiedBy: String(q.verifiedBy || raw.teacherName || 'Teacher').trim(),
        verifiedAt: String(q.verifiedAt || new Date().toISOString().slice(0, 10)),
        provenance: 'teacher-verified',
      };
    });

    const pack: TeacherPack = {
      packTitle: String(raw.packTitle || DEFAULT_TEACHER_PACK.packTitle).trim(),
      semesterLabel: String(raw.semesterLabel || DEFAULT_TEACHER_PACK.semesterLabel).trim(),
      teacherName: String(raw.teacherName || 'Teacher').trim(),
      updatedAt: String(raw.updatedAt || new Date().toISOString().slice(0, 10)),
      units: raw.units.length > 0 ? raw.units : SEMESTER_1_UNITS,
      questions: sanitizedQuestions.filter((q) => q.prompt.length > 0),
    };

    return { pack };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Unable to parse JSON file.',
    };
  }
}

function splitCsvRow(row: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < row.length; i++) {
    const ch = row[i];
    if (ch === '"') {
      if (inQuotes && row[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseQuestionsCsv(
  csvText: string,
  defaultUnitId: string,
  teacherName: string
): { questions: ExerciseQuestion[]; error?: string } {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) {
    return {
      questions: [],
      error: 'CSV must include a header row and at least one question row.',
    };
  }

  const headers = splitCsvRow(lines[0]).map((h) => h.toLowerCase());
  const idx = (name: string) => headers.indexOf(name.toLowerCase());

  const promptIdx = idx('prompt');
  const keyIdx = idx('answerkey');
  if (promptIdx === -1 || keyIdx === -1) {
    return {
      questions: [],
      error: 'CSV header must include at least "prompt" and "answerKey" columns.',
    };
  }

  const questions: ExerciseQuestion[] = [];
  const today = new Date().toISOString().slice(0, 10);

  for (let r = 1; r < lines.length; r++) {
    const cols = splitCsvRow(lines[r]);
    const prompt = cols[promptIdx] || '';
    const rawKey = cols[keyIdx] || '';
    if (!prompt || !rawKey) continue;

    const rawGroup = (cols[idx('group')] || 'vocabulary').toLowerCase() as ExerciseGroup;
    const group: ExerciseGroup =
      rawGroup in EXERCISE_GROUP_META ? rawGroup : 'vocabulary';
    const rawInteraction = (cols[idx('interaction')] || 'choice').toLowerCase();
    const interaction: InteractionMode = (
      ['choice', 'fill-blank', 'error-correction', 'sentence-ordering'].includes(rawInteraction)
        ? rawInteraction
        : 'choice'
    ) as InteractionMode;

    const unitId = cols[idx('unitid')] || defaultUnitId;
    const hint = cols[idx('hint')] || undefined;
    const explanation = cols[idx('explanation')] || 'Verified against teacher answer key.';
    const sourceLabel = cols[idx('sourcelabel')] || 'Teacher CSV Import';
    const verifiedBy = cols[idx('verifiedby')] || teacherName || 'Teacher';

    if (interaction === 'choice' || interaction === 'error-correction') {
      const options = [
        cols[idx('optiona')] || '',
        cols[idx('optionb')] || '',
        cols[idx('optionc')] || '',
        cols[idx('optiond')] || '',
      ].filter((o) => o.length > 0);
      const letterMap: Record<string, number> = { A: 0, B: 1, C: 2, D: 3 };
      const upper = rawKey.trim().toUpperCase();
      const correctOptionIndex =
        upper in letterMap
          ? letterMap[upper]
          : Math.max(0, Math.min(options.length - 1, Number(upper) - 1 || 0));

      questions.push({
        id: `q-csv-${Date.now()}-${r}`,
        unitId,
        sectionType: EXERCISE_GROUP_META[group].sectionType,
        group,
        interaction,
        prompt,
        hint,
        options,
        correctOptionIndex,
        explanation,
        sourceLabel,
        verifiedBy,
        verifiedAt: today,
        provenance: 'teacher-verified',
      });
    } else {
      const acceptedAnswers = rawKey
        .split('|')
        .map((a) => a.trim())
        .filter(Boolean);
      const wordTiles =
        interaction === 'sentence-ordering' && acceptedAnswers[0]
          ? acceptedAnswers[0].split(/\s+/).sort(() => 0.5 - Math.random())
          : undefined;
      questions.push({
        id: `q-csv-${Date.now()}-${r}`,
        unitId,
        sectionType: EXERCISE_GROUP_META[group].sectionType,
        group,
        interaction,
        prompt,
        hint,
        wordTiles,
        acceptedAnswers,
        explanation,
        sourceLabel,
        verifiedBy,
        verifiedAt: today,
        provenance: 'teacher-verified',
      });
    }
  }

  return { questions };
}

export function parsePlainTextMcqBlocks(
  rawText: string,
  unitId: string,
  group: ExerciseGroup,
  sourceLabel: string,
  verifiedBy: string
): ExerciseQuestion[] {
  const blocks = rawText
    .trim()
    .split(/\n\s*\n+/)
    .map((b) => b.trim())
    .filter(Boolean);

  const today = new Date().toISOString().slice(0, 10);
  const results: ExerciseQuestion[] = [];

  blocks.forEach((block, index) => {
    const lines = block
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 3) return;

    const promptLines: string[] = [];
    const options: string[] = [];
    let keyLetter = '';
    let note = '';
    let hint = '';

    for (const line of lines) {
      const optMatch = line.match(/^([A-Da-d])[.)]\s*(.+)$/);
      const keyMatch = line.match(/^(?:key|answer|đáp án)\s*[:\-]\s*([A-Da-d])/i);
      const noteMatch = line.match(/^(?:note|explanation|giải thích)\s*[:\-]\s*(.+)$/i);
      const hintMatch = line.match(/^(?:hint|gợi ý)\s*[:\-]\s*(.+)$/i);

      if (keyMatch) keyLetter = keyMatch[1].toUpperCase();
      else if (noteMatch) note = noteMatch[1].trim();
      else if (hintMatch) hint = hintMatch[1].trim();
      else if (optMatch) options.push(optMatch[2].trim());
      else if (options.length === 0) promptLines.push(line.replace(/^\d+[.)]\s*/, ''));
    }

    const letterMap: Record<string, number> = { A: 0, B: 1, C: 2, D: 3 };
    if (promptLines.length > 0 && options.length >= 2 && keyLetter in letterMap) {
      const correctIdx = letterMap[keyLetter];
      if (correctIdx < options.length) {
        results.push({
          id: `q-paste-${Date.now()}-${index}`,
          unitId,
          sectionType: EXERCISE_GROUP_META[group].sectionType,
          group,
          interaction: 'choice',
          prompt: promptLines.join(' '),
          hint: hint || undefined,
          options,
          correctOptionIndex: correctIdx,
          explanation: note || `Verified answer key: ${keyLetter}.`,
          sourceLabel: sourceLabel || 'Teacher Pasted Set',
          verifiedBy: verifiedBy || 'Teacher',
          verifiedAt: today,
          provenance: 'teacher-verified',
        });
      }
    }
  });

  return results;
}

export function encodePackToShareUrl(pack: TeacherPack): string {
  const json = JSON.stringify(pack);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const url = new URL(window.location.href);
  url.hash = `pack=${base64}`;
  return url.toString();
}

export function decodePackFromHash(hash: string): TeacherPack | null {
  if (!hash || !hash.includes('pack=')) return null;
  try {
    const raw = hash.replace(/^#/, '');
    const params = new URLSearchParams(raw);
    const encoded = params.get('pack');
    if (!encoded) return null;
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4 ? '='.repeat(4 - (base64.length % 4)) : '';
    const binary = atob(base64 + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = parseTeacherPackJson(json);
    return parsed.pack ?? null;
  } catch {
    return null;
  }
}
