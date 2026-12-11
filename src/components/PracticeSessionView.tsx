import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Lightbulb,
  RotateCcw,
  Star,
  Volume2,
} from 'lucide-react';
import { EXERCISE_GROUP_META } from '../data/defaultCurriculum';
import {
  ExerciseQuestion,
  PracticeSessionConfig,
  SessionSummary,
  TextSize,
  UiLanguage,
} from '../types/curriculum';
import { pickText, UI_TEXT } from '../utils/i18n';
import { checkQuestionAnswer, speakEnglish } from '../utils/storage';

interface PracticeSessionViewProps {
  session: PracticeSessionConfig;
  allQuestions: ExerciseQuestion[];
  language: UiLanguage;
  textSize: TextSize;
  onRecordAttempt: (questionId: string, isCorrect: boolean) => void;
  onCompleteSession: (summary: SessionSummary) => void;
  onExitToUnit: () => void;
  onRetryMissedIds: (missedIds: string[]) => void;
  onRetryAll: () => void;
}

type QuestionState = 'answering' | 'incorrect-retryable' | 'resolved';

export const PracticeSessionView: React.FC<PracticeSessionViewProps> = ({
  session,
  allQuestions,
  language,
  textSize,
  onRecordAttempt,
  onCompleteSession,
  onExitToUnit,
  onRetryMissedIds,
  onRetryAll,
}) => {
  const sessionQuestions = useMemo(() => {
    const map = new Map(allQuestions.map((q) => [q.id, q]));
    return session.questionIds
      .map((id) => map.get(id))
      .filter((q): q is ExerciseQuestion => Boolean(q));
  }, [allQuestions, session.questionIds]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [orderedIndices, setOrderedIndices] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [state, setState] = useState<QuestionState>('answering');
  const [isCurrentCorrect, setIsCurrentCorrect] = useState(false);
  const [showPassageMobile, setShowPassageMobile] = useState(true);
  const [missedIds, setMissedIds] = useState<string[]>([]);
  const [solvedCount, setSolvedCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentQuestion = sessionQuestions[currentIndex];

  const textSizeClass =
    textSize === 'xlarge'
      ? 'text-xl md:text-2xl leading-relaxed'
      : textSize === 'large'
        ? 'text-lg md:text-xl leading-relaxed'
        : 'text-base md:text-lg leading-relaxed';

  const optionTextClass =
    textSize === 'xlarge'
      ? 'text-lg md:text-xl'
      : textSize === 'large'
        ? 'text-base md:text-lg'
        : 'text-[15px] md:text-base';

  if (sessionQuestions.length === 0) {
    return (
      <div className="app-surface border app-border rounded-3xl p-6 md:p-8 text-center space-y-4">
        <p className="text-base font-bold">
          {pickText(
            {
              en: 'No questions in this activity yet.',
              vi: 'Chưa có câu hỏi nào trong phần luyện tập này.',
            },
            language
          )}
        </p>
        <button
          type="button"
          onClick={onExitToUnit}
          className="min-h-[48px] px-6 py-3 rounded-2xl bg-sky-600 text-white text-sm font-bold"
        >
          {pickText(UI_TEXT.backToUnit, language)}
        </button>
      </div>
    );
  }

  const wordTiles = currentQuestion?.wordTiles ?? [];
  const orderedWords = orderedIndices.map((idx) => wordTiles[idx]);

  const resetInputs = () => {
    setSelectedOption(null);
    setTypedAnswer('');
    setOrderedIndices([]);
    setShowHint(false);
    setState('answering');
    setIsCurrentCorrect(false);
  };

  const handleCheck = () => {
    if (!currentQuestion) return;
    const ok = checkQuestionAnswer(
      currentQuestion,
      selectedOption,
      typedAnswer,
      orderedWords
    );
    onRecordAttempt(currentQuestion.id, ok);

    if (ok) {
      setIsCurrentCorrect(true);
      setState('resolved');
      setSolvedCount((prev) => prev + 1);
    } else {
      setIsCurrentCorrect(false);
      setState('incorrect-retryable');
      setMissedIds((prev) =>
        prev.includes(currentQuestion.id) ? prev : [...prev, currentQuestion.id]
      );
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < sessionQuestions.length) {
      setCurrentIndex((i) => i + 1);
      resetInputs();
    } else {
      const total = sessionQuestions.length;
      const pct = Math.round((solvedCount / total) * 100);
      onCompleteSession({
        sessionTitle: session.title,
        total,
        correctCount: solvedCount,
        incorrectCount: total - solvedCount,
        scorePercent: pct,
        missedIds,
        unitId: session.unitId,
        completedAt: new Date().toISOString(),
      });
      setFinished(true);
    }
  };

  if (finished) {
    const total = sessionQuestions.length;
    const incorrectCount = total - solvedCount;
    const scorePct = Math.round((solvedCount / total) * 100);
    const stars = scorePct >= 80 ? 3 : scorePct >= 50 ? 2 : 1;

    return (
      <div className="max-w-2xl mx-auto app-surface border app-border rounded-3xl p-6 md:p-9 space-y-6 text-center">
        <div className="flex items-center justify-center gap-2 text-amber-500">
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              className={`w-9 h-9 ${
                n <= stars ? 'fill-amber-400 text-amber-500' : 'text-slate-300 dark:text-slate-600'
              }`}
              aria-hidden="true"
            />
          ))}
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-extrabold text-sky-700 dark:text-sky-300">
            {pickText(UI_TEXT.wellDoneTitle, language)}
          </h1>
          <p className="text-base font-medium app-text-secondary">
            {pickText(UI_TEXT.wellDoneSubtitle, language)}
          </p>
          <p className="text-xs app-text-secondary pt-1">{session.title}</p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
            <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              {pickText({ en: 'Correct', vi: 'Đúng' }, language)}
            </p>
            <p className="text-2xl md:text-3xl font-extrabold font-mono-nums text-emerald-700 dark:text-emerald-300 mt-1">
              {solvedCount}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
            <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
              {pickText({ en: 'Needs Retry', vi: 'Cần luyện lại' }, language)}
            </p>
            <p className="text-2xl md:text-3xl font-extrabold font-mono-nums text-amber-700 dark:text-amber-300 mt-1">
              {incorrectCount}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800">
            <p className="text-xs font-semibold text-sky-800 dark:text-sky-300">
              {pickText({ en: 'Score', vi: 'Điểm' }, language)}
            </p>
            <p className="text-2xl md:text-3xl font-extrabold font-mono-nums text-sky-700 dark:text-sky-300 mt-1">
              {scorePct}%
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          {missedIds.length > 0 && (
            <button
              type="button"
              onClick={() => onRetryMissedIds(missedIds)}
              className="w-full min-h-[52px] px-6 py-3 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white text-sm md:text-base font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
              <span>
                {pickText(UI_TEXT.retryIncorrectBtn, language)} ({missedIds.length})
              </span>
            </button>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onRetryAll}
              className="min-h-[48px] px-5 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold flex items-center justify-center gap-2"
            >
              <Award className="w-4 h-4" aria-hidden="true" />
              <span>{pickText(UI_TEXT.retryAllBtn, language)}</span>
            </button>

            <button
              type="button"
              onClick={onExitToUnit}
              className="min-h-[48px] px-5 py-3 rounded-2xl border app-border app-subtle text-sm font-bold"
            >
              {pickText(UI_TEXT.backToUnit, language)}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const groupMeta = EXERCISE_GROUP_META[currentQuestion.group];
  const optionLetters = ['A', 'B', 'C', 'D'];
  const hasPassage = Boolean(currentQuestion.passageText && currentQuestion.passageText.trim());
  const needsCorrectionInput =
    currentQuestion.interaction === 'error-correction' &&
    (currentQuestion.correctionAnswers?.length ?? 0) > 0;

  const canCheck =
    currentQuestion.interaction === 'choice'
      ? selectedOption !== null
      : currentQuestion.interaction === 'error-correction'
        ? selectedOption !== null && (!needsCorrectionInput || typedAnswer.trim().length > 0)
        : currentQuestion.interaction === 'sentence-ordering'
          ? orderedIndices.length === wordTiles.length && wordTiles.length > 0
          : typedAnswer.trim().length > 0;

  const progressPct = Math.round(((currentIndex + 1) / sessionQuestions.length) * 100);

  const verifiedKeyDisplay =
    currentQuestion.interaction === 'choice'
      ? `${optionLetters[currentQuestion.correctOptionIndex ?? 0] ?? ''}. ${
          currentQuestion.options?.[currentQuestion.correctOptionIndex ?? 0] ?? ''
        }`
      : currentQuestion.interaction === 'error-correction'
        ? `${optionLetters[currentQuestion.correctOptionIndex ?? 0] ?? ''}. ${
            currentQuestion.options?.[currentQuestion.correctOptionIndex ?? 0] ?? ''
          }${
            currentQuestion.correctionAnswers?.length
              ? ` → ${currentQuestion.correctionAnswers.join(' / ')}`
              : ''
          }`
        : (currentQuestion.acceptedAnswers ?? []).join(' / ');

  return (
    <div className="space-y-5 pb-24 md:pb-6">
      {/* Top Progress Header */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onExitToUnit}
          className="min-h-[44px] px-3.5 py-2 rounded-xl border app-border app-surface text-sm font-semibold flex items-center gap-1.5 shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">{pickText(UI_TEXT.backToUnit, language)}</span>
        </button>

        <div className="flex-1 max-w-md space-y-1.5">
          <div className="flex items-center justify-between text-xs app-text-secondary font-mono-nums">
            <span className="truncate pr-2 font-semibold">
              {language === 'vi' ? groupMeta.titleVi : groupMeta.titleEn}
            </span>
            <span className="shrink-0 font-bold">
              {currentIndex + 1} / {sessionQuestions.length}
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full app-subtle overflow-hidden">
            <div
              className="h-full bg-sky-600 transition-all duration-200 rounded-full"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Split (Reading passage + question on desktop) */}
      <div className={hasPassage ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start' : 'max-w-3xl mx-auto'}>
        {hasPassage && (
          <aside className="lg:col-span-5 app-surface border app-border rounded-3xl p-4 md:p-6 space-y-3">
            <button
              type="button"
              onClick={() => setShowPassageMobile((v) => !v)}
              className="w-full flex items-center justify-between gap-2 text-left min-h-[40px] lg:cursor-default"
            >
              <span className="text-sm font-bold flex items-center gap-2 text-sky-700 dark:text-sky-300">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>
                  {currentQuestion.passageTitle ||
                    pickText({ en: 'Reading Passage', vi: 'Đoạn văn' }, language)}
                </span>
              </span>
              <span className="lg:hidden">
                {showPassageMobile ? (
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                )}
              </span>
            </button>
            <div
              className={`${
                showPassageMobile ? 'block' : 'hidden lg:block'
              } pt-2 border-t app-border whitespace-pre-line ${textSizeClass}`}
            >
              {currentQuestion.passageText}
            </div>
          </aside>
        )}

        <div className={`${hasPassage ? 'lg:col-span-7' : ''} space-y-4`}>
          <div className="app-surface border app-border rounded-3xl p-5 md:p-7 space-y-5">
            {/* Top Utility Row: Provenance + Audio Speak + Hint */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs app-text-secondary">
                {currentQuestion.sourceLabel} ·{' '}
                {currentQuestion.provenance === 'format-sandbox'
                  ? 'Format Demo (Not Textbook)'
                  : currentQuestion.verifiedBy}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    speakEnglish(currentQuestion.audioText || currentQuestion.prompt)
                  }
                  aria-label="Listen to English pronunciation"
                  className="min-h-[40px] px-3 py-1.5 rounded-xl border app-border app-subtle text-xs font-semibold flex items-center gap-1.5 hover:border-sky-500/60"
                >
                  <Volume2 className="w-4 h-4 text-sky-700 dark:text-sky-300" aria-hidden="true" />
                  <span>{pickText({ en: 'Listen', vi: 'Nghe' }, language)}</span>
                </button>

                {currentQuestion.hint && (
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl border app-border app-subtle text-xs font-semibold flex items-center gap-1.5 hover:border-amber-500/60"
                  >
                    <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    <span>{pickText(UI_TEXT.hintBtn, language)}</span>
                  </button>
                )}
              </div>
            </div>

            {currentQuestion.instruction && (
              <p className="text-sm app-text-secondary font-medium">
                {currentQuestion.instruction}
              </p>
            )}

            <h2 className={`font-bold ${textSizeClass}`}>{currentQuestion.prompt}</h2>

            {showHint && currentQuestion.hint && (
              <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300/70 dark:border-amber-800 text-sm text-amber-950 dark:text-amber-100">
                <span className="font-bold mr-1">
                  {pickText(UI_TEXT.hintBtn, language)}:
                </span>
                {currentQuestion.hint}
              </div>
            )}

            {currentQuestion.cueText && (
              <div className="p-3.5 rounded-2xl app-subtle text-sm font-semibold">
                {currentQuestion.cueText}
              </div>
            )}

            {/* INTERACTION 1 & 2: Choice / Error Identification */}
            {(currentQuestion.interaction === 'choice' ||
              currentQuestion.interaction === 'error-correction') && (
              <div className="space-y-3">
                <div className="space-y-2.5" role="radiogroup" aria-label="Choices">
                  {(currentQuestion.options ?? []).map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrectOption = idx === currentQuestion.correctOptionIndex;

                    let cardStyle = 'app-surface border app-border hover:border-sky-500/60';
                    if (state === 'resolved') {
                      if (isCorrectOption) {
                        cardStyle =
                          'border-2 border-emerald-600 bg-emerald-50/75 dark:bg-emerald-950/40';
                      } else if (isSelected && !isCorrectOption) {
                        cardStyle =
                          'border-2 border-amber-500 bg-amber-50/75 dark:bg-amber-950/40';
                      }
                    } else if (state === 'incorrect-retryable' && isSelected) {
                      cardStyle =
                        'border-2 border-amber-500 bg-amber-50/75 dark:bg-amber-950/40';
                    } else if (isSelected) {
                      cardStyle =
                        'border-2 border-sky-600 dark:border-sky-400 bg-sky-50/75 dark:bg-sky-950/40';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        disabled={state !== 'answering'}
                        onClick={() => setSelectedOption(idx)}
                        className={`w-full min-h-[56px] px-4 py-3.5 rounded-2xl text-left flex items-start gap-3 transition-colors ${cardStyle} disabled:cursor-default`}
                      >
                        <span className="font-mono-nums font-extrabold text-sm mt-0.5 shrink-0 w-6 text-sky-700 dark:text-sky-300">
                          {optionLetters[idx] ?? idx + 1}.
                        </span>
                        <span className={`flex-1 font-medium ${optionTextClass}`}>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {needsCorrectionInput && (
                  <div className="pt-2 space-y-1.5">
                    <label htmlFor="error-fix-input" className="block text-sm font-semibold">
                      {pickText(
                        {
                          en: 'Write the corrected word/phrase:',
                          vi: 'Viết lại từ/cụm từ đúng:',
                        },
                        language
                      )}
                    </label>
                    <input
                      id="error-fix-input"
                      type="text"
                      value={typedAnswer}
                      disabled={state !== 'answering'}
                      onChange={(e) => setTypedAnswer(e.target.value)}
                      placeholder={pickText(
                        { en: 'Type the correction...', vi: 'Nhập phần sửa đúng...' },
                        language
                      )}
                      className={`w-full min-h-[48px] px-4 py-2.5 rounded-2xl border app-border app-canvas focus:outline-none focus:ring-2 focus:ring-sky-600 ${optionTextClass}`}
                    />
                  </div>
                )}
              </div>
            )}

            {/* INTERACTION 3: Fill in the Blank */}
            {currentQuestion.interaction === 'fill-blank' && (
              <div className="space-y-2">
                <label htmlFor="fill-blank-input" className="block text-sm font-semibold">
                  {pickText(
                    { en: 'Type your answer:', vi: 'Điền câu trả lời của em:' },
                    language
                  )}
                </label>
                <input
                  id="fill-blank-input"
                  type="text"
                  value={typedAnswer}
                  disabled={state !== 'answering'}
                  onChange={(e) => setTypedAnswer(e.target.value)}
                  placeholder={pickText(
                    { en: 'Type word here...', vi: 'Gõ từ vào đây...' },
                    language
                  )}
                  className={`w-full min-h-[52px] px-4 py-3 rounded-2xl border app-border app-canvas focus:outline-none focus:ring-2 focus:ring-sky-600 ${optionTextClass}`}
                />
              </div>
            )}

            {/* INTERACTION 4: Sentence Ordering (Tap word tiles) */}
            {currentQuestion.interaction === 'sentence-ordering' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold app-text-secondary">
                      {pickText(
                        {
                          en: 'Tap words in order:',
                          vi: 'Nhấn các từ theo đúng thứ tự:',
                        },
                        language
                      )}
                    </span>
                    {orderedIndices.length > 0 && state === 'answering' && (
                      <button
                        type="button"
                        onClick={() => setOrderedIndices([])}
                        className="text-xs font-semibold text-sky-700 dark:text-sky-300 underline"
                      >
                        {pickText({ en: 'Clear all', vi: 'Xếp lại' }, language)}
                      </button>
                    )}
                  </div>

                  {/* Answer Sentence Slot */}
                  <div className="min-h-[68px] p-3.5 rounded-2xl border-2 border-dashed app-border app-subtle flex flex-wrap items-center gap-2">
                    {orderedIndices.length === 0 ? (
                      <span className="text-sm app-text-secondary">
                        {pickText(
                          {
                            en: 'Your sentence appears here...',
                            vi: 'Câu của em sẽ hiện ở đây...',
                          },
                          language
                        )}
                      </span>
                    ) : (
                      orderedIndices.map((tileIdx, pos) => (
                        <button
                          key={`${tileIdx}-${pos}`}
                          type="button"
                          disabled={state !== 'answering'}
                          onClick={() =>
                            setOrderedIndices((prev) => prev.filter((_, p) => p !== pos))
                          }
                          className={`min-h-[44px] px-4 py-2 rounded-xl bg-sky-600 text-white font-bold shadow-sm ${optionTextClass}`}
                        >
                          {wordTiles[tileIdx]}
                        </button>
                      ))
                    )}
                  </div>
                </div>

                {/* Available Word Bank */}
                <div className="flex flex-wrap gap-2.5">
                  {wordTiles.map((word, idx) => {
                    const isUsed = orderedIndices.includes(idx);
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isUsed || state !== 'answering'}
                        onClick={() => setOrderedIndices((prev) => [...prev, idx])}
                        className={`min-h-[48px] px-4 py-2 rounded-xl border app-border font-bold transition-all ${
                          isUsed
                            ? 'opacity-30 app-subtle cursor-default'
                            : 'app-surface hover:border-sky-600 active:scale-95'
                        } ${optionTextClass}`}
                      >
                        {word}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Gentle Feedback: Incorrect (Encourage Retry) */}
            {state === 'incorrect-retryable' && (
              <div
                role="status"
                aria-live="polite"
                className="p-4 rounded-2xl border border-amber-400/70 bg-amber-50/85 dark:bg-amber-950/40 space-y-3"
              >
                <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-bold text-base">
                  <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{pickText(UI_TEXT.incorrectTitle, language)}</span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={resetInputs}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold flex items-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>{pickText(UI_TEXT.tryAgainBtn, language)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setState('resolved')}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border border-amber-500/60 app-surface text-sm font-semibold flex items-center gap-2"
                  >
                    <Eye className="w-4 h-4" aria-hidden="true" />
                    <span>{pickText(UI_TEXT.showAnswerBtn, language)}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Feedback: Resolved (Correct or Revealed) */}
            {state === 'resolved' && (
              <div
                role="status"
                aria-live="polite"
                className={`p-4 rounded-2xl border space-y-2 ${
                  isCurrentCorrect
                    ? 'border-emerald-500/60 bg-emerald-50/80 dark:bg-emerald-950/40'
                    : 'border-slate-300 dark:border-slate-700 app-subtle'
                }`}
              >
                <div className="flex items-center gap-2 font-extrabold text-base">
                  {isCurrentCorrect ? (
                    <>
                      <CheckCircle2
                        className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-emerald-900 dark:text-emerald-200">
                        {pickText(UI_TEXT.correctTitle, language)}
                      </span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span>{pickText({ en: 'Answer & Tip', vi: 'Đáp án & Giải thích' }, language)}</span>
                    </>
                  )}
                </div>

                {!isCurrentCorrect && (
                  <p className="text-sm font-bold text-sky-800 dark:text-sky-300">
                    {verifiedKeyDisplay}
                  </p>
                )}

                <p className="text-sm leading-relaxed pt-1">{currentQuestion.explanation}</p>
              </div>
            )}

            {/* Desktop Primary CTA */}
            <div className="hidden md:flex justify-end pt-2">
              {state === 'answering' && (
                <button
                  type="button"
                  disabled={!canCheck}
                  onClick={handleCheck}
                  className="min-h-[50px] px-7 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-base font-bold transition-colors"
                >
                  {pickText(UI_TEXT.checkAnswer, language)}
                </button>
              )}
              {state === 'resolved' && (
                <button
                  type="button"
                  onClick={handleNext}
                  className="min-h-[50px] px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-base font-bold flex items-center gap-2 transition-colors"
                >
                  <span>
                    {currentIndex + 1 < sessionQuestions.length
                      ? pickText(UI_TEXT.nextQuestion, language)
                      : pickText(UI_TEXT.finishLesson, language)}
                  </span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA (Thumb Zone) */}
      {(state === 'answering' || state === 'resolved') && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 px-4 py-3 pb-safe app-surface/95 backdrop-blur-md border-t app-border">
          {state === 'answering' ? (
            <button
              type="button"
              disabled={!canCheck}
              onClick={handleCheck}
              className="w-full min-h-[50px] rounded-2xl bg-sky-600 hover:bg-sky-700 disabled:opacity-45 text-white text-base font-bold transition-colors"
            >
              {pickText(UI_TEXT.checkAnswer, language)}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="w-full min-h-[50px] rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-base font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <span>
                {currentIndex + 1 < sessionQuestions.length
                  ? pickText(UI_TEXT.nextQuestion, language)
                  : pickText(UI_TEXT.finishLesson, language)}
              </span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
