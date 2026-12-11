import React from 'react';
import { Award, CheckCircle2, Play, RotateCcw } from 'lucide-react';
import {
  ExerciseQuestion,
  SessionSummary,
  StudentProgress,
  UiLanguage,
  UnitDefinition,
} from '../types/curriculum';
import { pickText, UI_TEXT } from '../utils/i18n';

interface ResultsViewProps {
  units: UnitDefinition[];
  questions: ExerciseQuestion[];
  progress: StudentProgress;
  history: SessionSummary[];
  language: UiLanguage;
  onRetryQuestions: (questionIds: string[], title: string) => void;
  onMarkCleared: (questionId: string) => void;
  onGoToUnits: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  units,
  questions,
  progress,
  history,
  language,
  onRetryQuestions,
  onMarkCleared,
  onGoToUnits,
}) => {
  const unitMap = new Map(units.map((u) => [u.id, u]));
  const mistakeQuestions = questions.filter((q) => progress.byQuestionId[q.id]?.needsRetry);
  const masteredCount = questions.filter((q) => {
    const p = progress.byQuestionId[q.id];
    return p && p.lastAttemptCorrect && !p.needsRetry;
  }).length;

  return (
    <div className="space-y-6">
      {/* Overall Summary Card */}
      <section className="app-surface border app-border rounded-3xl p-5 md:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1">
          <h1 className="text-xl md:text-2xl font-extrabold">
            {pickText(
              { en: 'My Learning Results & Review', vi: 'Kết quả học tập & Luyện lại' },
              language
            )}
          </h1>
          <p className="text-sm app-text-secondary">
            {pickText(
              {
                en: 'Track your completed lessons on this device and retry any questions you missed.',
                vi: 'Theo dõi kết quả các bài đã làm trên thiết bị và luyện lại các câu chưa đúng.',
              },
              language
            )}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0">
          <div className="px-4 py-3 rounded-2xl app-subtle text-center">
            <p className="text-[11px] app-text-secondary font-semibold">
              {pickText({ en: 'Lessons', vi: 'Lượt học' }, language)}
            </p>
            <p className="text-xl font-extrabold font-mono-nums mt-0.5">
              {progress.completedSessions}
            </p>
          </div>
          <div className="px-4 py-3 rounded-2xl app-subtle text-center">
            <p className="text-[11px] app-text-secondary font-semibold">
              {pickText({ en: 'Mastered', vi: 'Đã thuộc' }, language)}
            </p>
            <p className="text-xl font-extrabold font-mono-nums text-emerald-700 dark:text-emerald-400 mt-0.5">
              {masteredCount}
            </p>
          </div>
          <div className="px-4 py-3 rounded-2xl app-subtle text-center">
            <p className="text-[11px] app-text-secondary font-semibold">
              {pickText({ en: 'To Retry', vi: 'Cần làm lại' }, language)}
            </p>
            <p className="text-xl font-extrabold font-mono-nums text-amber-700 dark:text-amber-400 mt-0.5">
              {mistakeQuestions.length}
            </p>
          </div>
        </div>
      </section>

      {/* Retry Incorrect Questions Section */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold">
            {pickText(
              { en: 'Questions to Try Again', vi: 'Các câu em cần thử lại' },
              language
            )}
          </h2>
          {mistakeQuestions.length > 0 && (
            <button
              type="button"
              onClick={() =>
                onRetryQuestions(
                  mistakeQuestions.map((q) => q.id),
                  pickText(UI_TEXT.retryIncorrectBtn, language)
                )
              }
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>
                {pickText(UI_TEXT.retryIncorrectBtn, language)} ({mistakeQuestions.length})
              </span>
            </button>
          )}
        </div>

        {mistakeQuestions.length === 0 ? (
          <div className="app-surface border app-border rounded-2xl p-6 text-center space-y-3">
            <CheckCircle2
              className="w-9 h-9 text-emerald-600 dark:text-emerald-400 mx-auto"
              aria-hidden="true"
            />
            <p className="text-base font-bold">
              {pickText(
                {
                  en: 'Great job! No questions waiting for retry right now.',
                  vi: 'Tuyệt vời! Hiện không có câu nào cần làm lại.',
                },
                language
              )}
            </p>
            <button
              type="button"
              onClick={onGoToUnits}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-bold"
            >
              {pickText({ en: 'Go to 10 Units', vi: 'Chọn Unit để học' }, language)}
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {mistakeQuestions.map((q) => {
              const unit = unitMap.get(q.unitId);
              return (
                <div
                  key={q.id}
                  className="app-surface border app-border rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs app-text-secondary font-mono-nums">
                      {unit ? `Unit ${unit.unitNumber}: ${unit.titleEn}` : q.unitId} · {q.group}
                    </p>
                    <p className="text-sm md:text-base font-semibold">{q.prompt}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onRetryQuestions(
                          [q.id],
                          unit ? `Unit ${unit.unitNumber}` : 'Retry'
                        )
                      }
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5"
                    >
                      <Play className="w-4 h-4" aria-hidden="true" />
                      <span>{pickText({ en: 'Try Again', vi: 'Làm lại' }, language)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onMarkCleared(q.id)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl border app-border app-subtle text-xs font-semibold"
                    >
                      {pickText({ en: 'Done', vi: 'Đã hiểu' }, language)}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Lesson History */}
      {history.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <Award className="w-5 h-5 text-sky-700 dark:text-sky-300" aria-hidden="true" />
            <span>
              {pickText({ en: 'Recent Practice Sessions', vi: 'Lịch sử làm bài gần đây' }, language)}
            </span>
          </h2>
          <div className="app-surface border app-border rounded-2xl divide-y app-border">
            {history.slice(0, 8).map((item, idx) => (
              <div key={idx} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">{item.sessionTitle}</p>
                  <p className="text-xs app-text-secondary font-mono-nums">
                    {item.correctCount}/{item.total}{' '}
                    {pickText({ en: 'correct', vi: 'đúng' }, language)}
                  </p>
                </div>
                <span className="text-base font-extrabold font-mono-nums text-sky-700 dark:text-sky-300 shrink-0">
                  {item.scorePercent}%
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
