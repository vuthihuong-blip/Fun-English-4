import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  FileUp,
  Lock,
  Plus,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  EXERCISE_GROUP_META,
  TEACHER_CSV_TEMPLATE,
  TEACHER_JSON_TEMPLATE,
} from '../data/defaultCurriculum';
import {
  AppSettings,
  ExerciseGroup,
  ExerciseQuestion,
  InteractionMode,
  LearningSectionType,
  RevisionNote,
  TeacherPack,
  UiLanguage,
} from '../types/curriculum';
import { pickText } from '../utils/i18n';
import {
  encodePackToShareUrl,
  parsePlainTextMcqBlocks,
  parseQuestionsCsv,
} from '../utils/storage';

interface TeacherStudioViewProps {
  pack: TeacherPack;
  settings: AppSettings;
  language: UiLanguage;
  onUpdatePack: (next: TeacherPack) => void;
  onUpdateSettings: (next: AppSettings) => void;
  onImportJsonFile: (file: File) => void;
}

type StudioTab = 'notes' | 'questions' | 'import';

export const TeacherStudioView: React.FC<TeacherStudioViewProps> = ({
  pack,
  settings,
  language,
  onUpdatePack,
  onUpdateSettings,
  onImportJsonFile,
}) => {
  const [unlocked, setUnlocked] = useState(!settings.teacherPin);
  const [pinAttempt, setPinAttempt] = useState('');
  const [pinError, setPinError] = useState('');
  const [newPinInput, setNewPinInput] = useState(settings.teacherPin);

  const [studioTab, setStudioTab] = useState<StudioTab>('questions');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Study note form state
  const [noteUnitId, setNoteUnitId] = useState(pack.units[0]?.id ?? 'unit-1');
  const [noteSectionType, setNoteSectionType] =
    useState<LearningSectionType>('vocabulary');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteSummary, setNoteSummary] = useState('');
  const [noteRulesText, setNoteRulesText] = useState('');
  const [noteExamplesText, setNoteExamplesText] = useState('');
  const [noteSource, setNoteSource] = useState('Unit Handout');

  // Question form state
  const [qUnitId, setQUnitId] = useState(pack.units[0]?.id ?? 'unit-1');
  const [qGroup, setQGroup] = useState<ExerciseGroup>('vocabulary');
  const [qInteraction, setQInteraction] = useState<InteractionMode>('choice');
  const [qPrompt, setQPrompt] = useState('');
  const [qAudioText, setQAudioText] = useState('');
  const [qHint, setQHint] = useState('');
  const [qPassageTitle, setQPassageTitle] = useState('');
  const [qPassageText, setQPassageText] = useState('');
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qOptC, setQOptC] = useState('');
  const [qOptD, setQOptD] = useState('');
  const [qCorrectIdx, setQCorrectIdx] = useState(0);
  const [qCorrectionFix, setQCorrectionFix] = useState('');
  const [qAcceptedText, setQAcceptedText] = useState('');
  const [qWordTilesText, setQWordTilesText] = useState('');
  const [qExplanation, setQExplanation] = useState('');
  const [qSource, setQSource] = useState('Global Success 4 · Verified');
  const [qFilterUnit, setQFilterUnit] = useState('all');

  // Smart paste state
  const [pasteUnitId, setPasteUnitId] = useState(pack.units[0]?.id ?? 'unit-1');
  const [pasteGroup, setPasteGroup] = useState<ExerciseGroup>('vocabulary');
  const [pasteSourceLabel, setPasteSourceLabel] = useState('Teacher Worksheet');
  const [pasteText, setPasteText] = useState('');
  const [parsedPreview, setParsedPreview] = useState<ExerciseQuestion[]>([]);

  const jsonInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const notify = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 4500);
  };

  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto app-surface border app-border rounded-3xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Lock className="w-5 h-5 text-sky-700 dark:text-sky-300" aria-hidden="true" />
          <h1 className="text-lg font-bold">
            {pickText({ en: 'Teacher Studio Locked', vi: 'Mục Giáo viên đang khóa' }, language)}
          </h1>
        </div>
        <p className="text-sm app-text-secondary">
          {pickText(
            {
              en: 'Enter your local Teacher PIN to manage Units 1–10 questions and answer keys.',
              vi: 'Nhập mã PIN để quản lý câu hỏi và đáp án cho 10 Unit.',
            },
            language
          )}
        </p>
        <input
          type="password"
          inputMode="numeric"
          value={pinAttempt}
          onChange={(e) => {
            setPinAttempt(e.target.value);
            setPinError('');
          }}
          placeholder="PIN"
          className="w-full min-h-[48px] px-4 py-2 rounded-xl border app-border app-canvas text-base"
        />
        {pinError && <p className="text-xs text-red-600 dark:text-red-400">{pinError}</p>}
        <button
          type="button"
          onClick={() => {
            if (pinAttempt === settings.teacherPin) {
              setUnlocked(true);
              setPinAttempt('');
            } else {
              setPinError(pickText({ en: 'Incorrect PIN.', vi: 'Mã PIN không đúng.' }, language));
            }
          }}
          className="w-full min-h-[48px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold"
        >
          {pickText({ en: 'Unlock', vi: 'Mở khóa' }, language)}
        </button>
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);

  const handleGroupChange = (nextGroup: ExerciseGroup) => {
    setQGroup(nextGroup);
    if (nextGroup === 'sentence-ordering') setQInteraction('sentence-ordering');
    else if (nextGroup === 'error-correction') setQInteraction('error-correction');
    else setQInteraction('choice');
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim()) return;
    const newNote: RevisionNote = {
      id: `note-${Date.now()}`,
      sectionType: noteSectionType,
      title: noteTitle.trim(),
      summary: noteSummary.trim(),
      keyRules: noteRulesText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      examples: noteExamplesText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      sourceLabel: noteSource.trim() || 'Unit Handout',
      verifiedBy: pack.teacherName || 'Teacher',
      updatedAt: today,
    };

    onUpdatePack({
      ...pack,
      updatedAt: today,
      units: pack.units.map((u) =>
        u.id === noteUnitId ? { ...u, notes: [...u.notes, newNote] } : u
      ),
    });

    setNoteTitle('');
    setNoteSummary('');
    setNoteRulesText('');
    setNoteExamplesText('');
    notify('Saved study note to unit.');
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qPrompt.trim()) return;

    const sectionType = EXERCISE_GROUP_META[qGroup].sectionType;
    const isChoice = qInteraction === 'choice' || qInteraction === 'error-correction';
    const options = isChoice
      ? [qOptA, qOptB, qOptC, qOptD].map((o) => o.trim()).filter(Boolean)
      : undefined;

    if (isChoice && (!options || options.length < 2)) {
      notify('Please enter at least 2 options.');
      return;
    }

    const acceptedAnswers = !isChoice
      ? qAcceptedText
          .split('\n')
          .map((a) => a.trim())
          .filter(Boolean)
      : undefined;

    if (!isChoice && (!acceptedAnswers || acceptedAnswers.length === 0)) {
      notify('Please enter at least 1 accepted answer.');
      return;
    }

    let wordTiles: string[] | undefined;
    if (qInteraction === 'sentence-ordering') {
      const customTiles = qWordTilesText
        .split('|')
        .map((w) => w.trim())
        .filter(Boolean);
      const baseTokens =
        customTiles.length > 0
          ? customTiles
          : (acceptedAnswers?.[0] ?? '').split(/\s+/).filter(Boolean);
      wordTiles = [...baseTokens].sort(() => 0.5 - Math.random());
    }

    const correctionAnswers =
      qInteraction === 'error-correction' && qCorrectionFix.trim()
        ? qCorrectionFix
            .split('|')
            .map((c) => c.trim())
            .filter(Boolean)
        : undefined;

    const nextQ: ExerciseQuestion = {
      id: `q-${Date.now()}`,
      unitId: qUnitId,
      sectionType,
      group: qGroup,
      interaction: qInteraction,
      prompt: qPrompt.trim(),
      hint: qHint.trim() || undefined,
      audioText: qAudioText.trim() || undefined,
      passageTitle: qPassageTitle.trim() || undefined,
      passageText: qPassageText.trim() || undefined,
      options,
      correctOptionIndex: isChoice
        ? Math.min(qCorrectIdx, (options?.length ?? 1) - 1)
        : undefined,
      correctionAnswers,
      acceptedAnswers,
      wordTiles,
      explanation: qExplanation.trim() || 'Verified by teacher.',
      sourceLabel: qSource.trim() || 'Teacher Worksheet',
      verifiedBy: pack.teacherName || 'Teacher',
      verifiedAt: today,
      provenance: 'teacher-verified',
    };

    onUpdatePack({
      ...pack,
      updatedAt: today,
      questions: [...pack.questions, nextQ],
    });

    setQPrompt('');
    setQAudioText('');
    setQHint('');
    setQOptA('');
    setQOptB('');
    setQOptC('');
    setQOptD('');
    setQCorrectionFix('');
    setQAcceptedText('');
    setQWordTilesText('');
    setQExplanation('');
    notify('Added teacher-verified question.');
  };

  const handleDownloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCsvUpload = async (file: File) => {
    const text = await file.text();
    const { questions, error } = parseQuestionsCsv(text, 'unit-1', pack.teacherName);
    if (error) {
      notify(error);
      return;
    }
    if (questions.length === 0) {
      notify('No valid rows found in CSV.');
      return;
    }
    onUpdatePack({
      ...pack,
      updatedAt: today,
      questions: [...pack.questions, ...questions],
    });
    notify(`Imported ${questions.length} verified questions from CSV.`);
  };

  const handleCopyShareLink = async () => {
    try {
      const shareUrl = encodePackToShareUrl(pack);
      await navigator.clipboard.writeText(shareUrl);
      notify('Copied student share link.');
    } catch {
      notify('Unable to copy automatically — please export the .json pack instead.');
    }
  };

  const filteredQuestions =
    qFilterUnit === 'all'
      ? pack.questions
      : pack.questions.filter((q) => q.unitId === qFilterUnit);

  return (
    <div className="space-y-6">
      <input
        ref={jsonInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onImportJsonFile(f);
          e.target.value = '';
        }}
      />
      <input
        ref={csvInputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleCsvUpload(f);
          e.target.value = '';
        }}
      />

      {/* Studio Header */}
      <section className="app-surface border app-border rounded-3xl p-5 md:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold">
              {pickText(
                { en: 'Teacher & Parent Content Studio', vi: 'Trang soạn bài cho Giáo viên & Phụ huynh' },
                language
              )}
            </h1>
            <p className="text-sm app-text-secondary">
              {pickText(
                {
                  en: 'Add verified questions across Units 1–10 and the 6 interactive exercise groups.',
                  vi: 'Thêm câu hỏi và đáp án chuẩn theo sách Tiếng Anh 4 Global Success cho 10 Unit.',
                },
                language
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              handleDownloadFile(
                'fun-quiz-english-4-pack.json',
                JSON.stringify(pack, null, 2),
                'application/json'
              )
            }
            className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shrink-0"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{pickText({ en: 'Export Pack (.json)', vi: 'Xuất bộ đề (.json)' }, language)}</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5 p-1 app-subtle rounded-xl">
          {(
            [
              {
                id: 'questions',
                label: pickText({ en: '6 Exercise Types', vi: 'Thêm câu hỏi' }, language),
              },
              {
                id: 'notes',
                label: pickText({ en: 'Unit Study Notes', vi: 'Ghi chú Unit' }, language),
              },
              {
                id: 'import',
                label: pickText({ en: 'Import & Share', vi: 'Nhập & Chia sẻ' }, language),
              },
            ] as { id: StudioTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setStudioTab(t.id)}
              className={`min-h-[44px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors truncate ${
                studioTab === t.id
                  ? 'app-surface shadow-sm text-sky-700 dark:text-sky-300'
                  : 'app-text-secondary'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {feedbackMsg && (
          <div
            role="status"
            className="p-3 rounded-xl border border-emerald-500/60 bg-emerald-50/75 dark:bg-emerald-950/40 text-sm font-semibold flex items-center gap-2 text-emerald-900 dark:text-emerald-200"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{feedbackMsg}</span>
          </div>
        )}
      </section>

      {/* TAB 1: QUESTIONS & VERIFIED KEYS */}
      {studioTab === 'questions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddQuestion}
            className="lg:col-span-6 app-surface border app-border rounded-2xl p-5 space-y-3 h-fit"
          >
            <h2 className="text-base font-extrabold">
              {pickText({ en: 'Add Verified Question', vi: 'Thêm câu hỏi chuẩn' }, language)}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold app-text-secondary mb-1">
                  Unit (1–10)
                </label>
                <select
                  value={qUnitId}
                  onChange={(e) => setQUnitId(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border app-border app-canvas text-sm"
                >
                  {pack.units.map((u) => (
                    <option key={u.id} value={u.id}>
                      Unit {u.unitNumber}: {u.titleEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold app-text-secondary mb-1">
                  Exercise Group (1–6)
                </label>
                <select
                  value={qGroup}
                  onChange={(e) => handleGroupChange(e.target.value as ExerciseGroup)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border app-border app-canvas text-sm"
                >
                  {Object.entries(EXERCISE_GROUP_META).map(([k, meta]) => (
                    <option key={k} value={k}>
                      {meta.groupNumber}. {meta.titleEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold app-text-secondary mb-1">
                Interaction Mode
              </label>
              <select
                value={qInteraction}
                onChange={(e) => setQInteraction(e.target.value as InteractionMode)}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border app-border app-canvas text-sm"
              >
                <option value="choice">Multiple Choice (A/B/C/D)</option>
                <option value="fill-blank">Fill in the Blank (Type word)</option>
                <option value="error-correction">Error Correction (Tap mistake + optional fix)</option>
                <option value="sentence-ordering">Sentence Ordering (Tap word tiles)</option>
              </select>
            </div>

            <textarea
              rows={2}
              required
              value={qPrompt}
              onChange={(e) => setQPrompt(e.target.value)}
              placeholder="Question prompt..."
              className="w-full px-3.5 py-2 rounded-xl border app-border app-canvas text-sm"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={qAudioText}
                onChange={(e) => setQAudioText(e.target.value)}
                placeholder="Audio text (optional Listen button)"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border app-border app-canvas text-sm"
              />
              <input
                type="text"
                value={qHint}
                onChange={(e) => setQHint(e.target.value)}
                placeholder="Student Hint (optional)"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border app-border app-canvas text-sm"
              />
            </div>

            {qGroup === 'reading' && (
              <div className="space-y-2 p-3 rounded-xl app-subtle">
                <input
                  type="text"
                  value={qPassageTitle}
                  onChange={(e) => setQPassageTitle(e.target.value)}
                  placeholder="Reading Passage Title"
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border app-border app-canvas text-sm"
                />
                <textarea
                  rows={3}
                  value={qPassageText}
                  onChange={(e) => setQPassageText(e.target.value)}
                  placeholder="Short reading text for Grade 4..."
                  className="w-full px-3 py-2 rounded-lg border app-border app-canvas text-sm"
                />
              </div>
            )}

            {qInteraction === 'choice' || qInteraction === 'error-correction' ? (
              <div className="space-y-2">
                <p className="text-xs font-semibold app-text-secondary">
                  Options & Verified Answer Key
                </p>
                {[
                  { label: 'A', val: qOptA, set: setQOptA, idx: 0 },
                  { label: 'B', val: qOptB, set: setQOptB, idx: 1 },
                  { label: 'C', val: qOptC, set: setQOptC, idx: 2 },
                  { label: 'D', val: qOptD, set: setQOptD, idx: 3 },
                ].map((o) => (
                  <div key={o.label} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correctOpt"
                      checked={qCorrectIdx === o.idx}
                      onChange={() => setQCorrectIdx(o.idx)}
                      aria-label={`Option ${o.label}`}
                      className="w-5 h-5 accent-sky-600 shrink-0"
                    />
                    <input
                      type="text"
                      value={o.val}
                      onChange={(e) => o.set(e.target.value)}
                      placeholder={`Option ${o.label}`}
                      className="flex-1 min-h-[44px] px-3 py-2 rounded-xl border app-border app-canvas text-sm"
                    />
                  </div>
                ))}
                {qInteraction === 'error-correction' && (
                  <input
                    type="text"
                    value={qCorrectionFix}
                    onChange={(e) => setQCorrectionFix(e.target.value)}
                    placeholder="Optional corrected word(s) separated by | (e.g. gets up)"
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border app-border app-canvas text-sm"
                  />
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <textarea
                  rows={2}
                  value={qAcceptedText}
                  onChange={(e) => setQAcceptedText(e.target.value)}
                  placeholder={
                    qInteraction === 'sentence-ordering'
                      ? 'Correct full sentence (e.g. I get up at six o’clock.)'
                      : 'Accepted answer(s), one per line'
                  }
                  className="w-full px-3.5 py-2 rounded-xl border app-border app-canvas text-sm"
                />
                {qInteraction === 'sentence-ordering' && (
                  <input
                    type="text"
                    value={qWordTilesText}
                    onChange={(e) => setQWordTilesText(e.target.value)}
                    placeholder="Optional word chunks separated by | (auto-splits spaces if empty)"
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border app-border app-canvas text-sm"
                  />
                )}
              </div>
            )}

            <textarea
              rows={2}
              value={qExplanation}
              onChange={(e) => setQExplanation(e.target.value)}
              placeholder="Short encouraging explanation for students..."
              className="w-full px-3.5 py-2 rounded-xl border app-border app-canvas text-sm"
            />
            <input
              type="text"
              value={qSource}
              onChange={(e) => setQSource(e.target.value)}
              placeholder="Source label (e.g. Unit 2 · Lesson 1)"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border app-border app-canvas text-sm"
            />

            <button
              type="submit"
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold"
            >
              {pickText({ en: 'Verify & Save Question', vi: 'Xác nhận & Lưu câu hỏi' }, language)}
            </button>
          </form>

          {/* Question Bank List */}
          <div className="lg:col-span-6 app-surface border app-border rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold">
                Verified Questions ({filteredQuestions.length})
              </h2>
              <select
                value={qFilterUnit}
                onChange={(e) => setQFilterUnit(e.target.value)}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border app-border app-canvas text-xs font-semibold"
              >
                <option value="all">All 10 Units</option>
                {pack.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    Unit {u.unitNumber}: {u.titleEn}
                  </option>
                ))}
              </select>
            </div>

            {filteredQuestions.length === 0 ? (
              <p className="text-sm app-text-secondary py-8 text-center">
                No questions saved yet. Add questions using the form or import a teacher pack.
              </p>
            ) : (
              <div className="divide-y app-border max-h-[620px] overflow-y-auto pr-1">
                {filteredQuestions.map((q, idx) => (
                  <div key={q.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs app-text-secondary font-mono-nums">
                        #{idx + 1} · {q.unitId.toUpperCase()} · {q.group}
                      </p>
                      <p className="text-sm font-semibold">{q.prompt}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePack({
                          ...pack,
                          questions: pack.questions.filter((item) => item.id !== q.id),
                        })
                      }
                      aria-label="Delete question"
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-red-700 dark:text-red-400 hover:app-subtle shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: STUDY NOTES */}
      {studioTab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleAddNote}
            className="app-surface border app-border rounded-2xl p-5 space-y-3"
          >
            <h2 className="text-base font-extrabold">Add Study Note to Unit</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={noteUnitId}
                onChange={(e) => setNoteUnitId(e.target.value)}
                className="min-h-[44px] px-3 py-2 rounded-xl border app-border app-canvas text-sm"
              >
                {pack.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    Unit {u.unitNumber}: {u.titleEn}
                  </option>
                ))}
              </select>
              <select
                value={noteSectionType}
                onChange={(e) => setNoteSectionType(e.target.value as LearningSectionType)}
                className="min-h-[44px] px-3 py-2 rounded-xl border app-border app-canvas text-sm"
              >
                <option value="vocabulary">1. Vocabulary</option>
                <option value="sentence-patterns">2. Sentence Patterns</option>
                <option value="reading-writing">3. Reading & Writing</option>
              </select>
            </div>
            <input
              type="text"
              required
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Note Title (e.g. Key Words & Time Patterns)"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border app-border app-canvas text-sm"
            />
            <textarea
              rows={2}
              value={noteSummary}
              onChange={(e) => setNoteSummary(e.target.value)}
              placeholder="Short kid-friendly summary..."
              className="w-full px-3.5 py-2 rounded-xl border app-border app-canvas text-sm"
            />
            <textarea
              rows={3}
              value={noteRulesText}
              onChange={(e) => setNoteRulesText(e.target.value)}
              placeholder="Key vocabulary or grammar points (one per line)..."
              className="w-full px-3.5 py-2 rounded-xl border app-border app-canvas text-sm"
            />
            <textarea
              rows={2}
              value={noteExamplesText}
              onChange={(e) => setNoteExamplesText(e.target.value)}
              placeholder="Model sentences (one per line)..."
              className="w-full px-3.5 py-2 rounded-xl border app-border app-canvas text-sm"
            />
            <input
              type="text"
              value={noteSource}
              onChange={(e) => setNoteSource(e.target.value)}
              placeholder="Source label"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border app-border app-canvas text-sm"
            />
            <button
              type="submit"
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Save Study Note</span>
            </button>
          </form>

          <div className="app-surface border app-border rounded-2xl p-5 space-y-3">
            <h2 className="text-base font-extrabold">Teacher Name & Pack Info</h2>
            <input
              type="text"
              value={pack.teacherName}
              onChange={(e) =>
                onUpdatePack({ ...pack, teacherName: e.target.value, updatedAt: today })
              }
              placeholder="Teacher / School Name"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border app-border app-canvas text-sm"
            />
            <div className="pt-3 border-t app-border space-y-2">
              <p className="text-sm font-bold">Notes by Unit</p>
              <div className="divide-y app-border max-h-80 overflow-y-auto">
                {pack.units.map((u) => (
                  <div key={u.id} className="py-2.5 flex items-center justify-between text-sm">
                    <span>
                      Unit {u.unitNumber}: {u.titleEn}
                    </span>
                    <span className="font-mono-nums text-xs app-text-secondary">
                      {u.notes.length} notes
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: IMPORT & SHARE */}
      {studioTab === 'import' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="app-surface border app-border rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-extrabold">
              {pickText({ en: 'Quick Paste Verified MCQs', vi: 'Dán nhanh câu hỏi trắc nghiệm' }, language)}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={pasteUnitId}
                onChange={(e) => setPasteUnitId(e.target.value)}
                className="min-h-[44px] px-3 py-2 rounded-xl border app-border app-canvas text-sm"
              >
                {pack.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    Unit {u.unitNumber}: {u.titleEn}
                  </option>
                ))}
              </select>
              <select
                value={pasteGroup}
                onChange={(e) => setPasteGroup(e.target.value as ExerciseGroup)}
                className="min-h-[44px] px-3 py-2 rounded-xl border app-border app-canvas text-sm"
              >
                <option value="vocabulary">1. Vocabulary</option>
                <option value="sentence-patterns">2. Sentence Patterns</option>
                <option value="grammar">3. Grammar</option>
                <option value="reading">4. Reading Comprehension</option>
              </select>
            </div>
            <input
              type="text"
              value={pasteSourceLabel}
              onChange={(e) => setPasteSourceLabel(e.target.value)}
              placeholder="Source label"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border app-border app-canvas text-sm"
            />
            <textarea
              rows={6}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={`1. Question text...\nA. Option 1\nB. Option 2\nC. Option 3\nKey: A\nHint: Optional hint\nNote: Explanation`}
              className="w-full px-3.5 py-2.5 rounded-xl border app-border app-canvas text-sm font-mono"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const items = parsePlainTextMcqBlocks(
                    pasteText,
                    pasteUnitId,
                    pasteGroup,
                    pasteSourceLabel,
                    pack.teacherName
                  );
                  setParsedPreview(items);
                  if (items.length === 0) {
                    notify('No complete MCQ blocks found.');
                  }
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl border app-border app-subtle text-sm font-semibold"
              >
                Preview Parsed
              </button>
              {parsedPreview.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdatePack({
                      ...pack,
                      updatedAt: today,
                      questions: [...pack.questions, ...parsedPreview],
                    });
                    notify(`Published ${parsedPreview.length} questions.`);
                    setParsedPreview([]);
                    setPasteText('');
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-600 text-white text-sm font-bold"
                >
                  Publish ({parsedPreview.length})
                </button>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <section className="app-surface border app-border rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-extrabold">Import Files & Student Link</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => jsonInputRef.current?.click()}
                  className="min-h-[44px] px-4 py-2 rounded-xl border app-border app-subtle text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <FileUp className="w-4 h-4" aria-hidden="true" />
                  <span>Import JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => csvInputRef.current?.click()}
                  className="min-h-[44px] px-4 py-2 rounded-xl border app-border app-subtle text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <FileUp className="w-4 h-4" aria-hidden="true" />
                  <span>Import CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleDownloadFile('funquiz-template.json', TEACHER_JSON_TEMPLATE, 'application/json')
                  }
                  className="min-h-[44px] px-4 py-2 rounded-xl border app-border app-surface text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>JSON Template</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleDownloadFile('funquiz-template.csv', TEACHER_CSV_TEMPLATE, 'text/csv')
                  }
                  className="min-h-[44px] px-4 py-2 rounded-xl border app-border app-surface text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>CSV Template</span>
                </button>
              </div>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold flex items-center justify-center gap-2"
              >
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy Student Share Link</span>
              </button>
            </section>

            <section className="app-surface border app-border rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                {settings.teacherPin ? (
                  <Lock className="w-4 h-4 text-sky-700 dark:text-sky-300" aria-hidden="true" />
                ) : (
                  <Unlock className="w-4 h-4 app-text-secondary" aria-hidden="true" />
                )}
                <h2 className="text-base font-extrabold">Optional Local Teacher PIN</h2>
              </div>
              <div className="flex gap-2">
                <input
                  type="password"
                  inputMode="numeric"
                  value={newPinInput}
                  onChange={(e) => setNewPinInput(e.target.value)}
                  placeholder="Optional PIN"
                  className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border app-border app-canvas text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ ...settings, teacherPin: newPinInput.trim() });
                    notify(newPinInput.trim() ? 'PIN saved.' : 'PIN removed.');
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl border app-border app-subtle text-sm font-bold"
                >
                  Save
                </button>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
