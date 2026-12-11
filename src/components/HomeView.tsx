import React, { useRef } from 'react';
import {
  ArrowRight,
  BookOpen,
  Eye,
  FileUp,
  GraduationCap,
  Play,
} from 'lucide-react';
import { LEARNING_SECTION_META } from '../data/defaultCurriculum';
import {
  LearningSectionType,
  StudentProgress,
  TeacherPack,
  UiLanguage,
  UnitDefinition,
} from '../types/curriculum';
import { pickText, UI_TEXT } from '../utils/i18n';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeViewProps {
  pack: TeacherPack;
  progress: StudentProgress;
  language: UiLanguage;
  sandboxMode: boolean;
  onToggleSandbox: (enabled: boolean) => void;
  onSelectUnit: (unit: UnitDefinition) => void;
  onGoToUnits: () => void;
  onGoToTeacher: () => void;
  onImportJsonFile: (file: File) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  pack,
  progress,
  language,
  sandboxMode,
  onToggleSandbox,
  onSelectUnit,
  onGoToUnits,
  onGoToTeacher,
  onImportJsonFile,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const totalQuestions = pack.questions.length;
  const masteredCount = pack.questions.filter((q) => {
    const p = progress.byQuestionId[q.id];
    return p && p.lastAttemptCorrect && !p.needsRetry;
  }).length;

  const sectionOrder: LearningSectionType[] = [
    'vocabulary',
    'sentence-patterns',
    'reading-writing',
  ];

  return (
    <div className="space-y-8">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onImportJsonFile(f);
          e.target.value = '';
        }}
      />

      {sandboxMode && (
        <div className="p-4 rounded-2xl border border-amber-400/70 bg-amber-50 dark:bg-amber-950/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-amber-950 dark:text-amber-100">
              {pickText(
                {
                  en: 'Format Demo Mode Active (Sample Layout Only — Not Textbook Content)',
                  vi: 'Đang bật Chế độ xem thử giao diện (Chỉ là mẫu tương tác — Không phải đề SGK)',
                },
                language
              )}
            </p>
            <p className="text-xs text-amber-900 dark:text-amber-200">
              {pickText(
                {
                  en: 'Open Unit 1 to test all 6 interactive exercise types, audio speaker, hints, and results screen.',
                  vi: 'Mở Unit 1 để thử cả 6 dạng bài tập tương tác, nút nghe phát âm, gợi ý và màn hình kết quả.',
                },
                language
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onToggleSandbox(false)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-800 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            {pickText({ en: 'Exit Demo', vi: 'Thoát xem thử' }, language)}
          </button>
        </div>
      )}

      {/* Hero Split Banner */}
      <section className="app-surface border app-border rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 md:p-9 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs md:text-sm font-bold text-sky-700 dark:text-sky-300">
              {pack.semesterLabel} · {pickText({ en: 'Free & No Login', vi: 'Miễn phí · Không cần đăng nhập' }, language)}
            </p>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-balance">
              {pack.packTitle}
            </h1>
            <p className="text-base md:text-lg font-medium app-text-secondary">
              {pickText(UI_TEXT.heroSlogan, language)}
            </p>
            <p className="text-xs md:text-sm app-text-secondary font-mono-nums">
              <span>10 Units</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>3 {pickText({ en: 'Learning Sections', vi: 'Phần học' }, language)}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>6 {pickText({ en: 'Exercise Groups', vi: 'Nhóm bài tập' }, language)}</span>
              {totalQuestions > 0 && (
                <>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>
                    {masteredCount}/{totalQuestions}{' '}
                    {pickText({ en: 'Completed', vi: 'Hoàn thành' }, language)}
                  </span>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onGoToUnits}
              className="min-h-[48px] px-6 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white text-sm md:text-base font-bold flex items-center gap-2 transition-colors"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>{pickText({ en: 'Choose a Unit (1–10)', vi: 'Chọn Unit (1–10)' }, language)}</span>
            </button>

            <PWAInstallButton language={language} />

            {totalQuestions === 0 && !sandboxMode && (
              <button
                type="button"
                onClick={() => onToggleSandbox(true)}
                className="min-h-[48px] px-4 py-3 rounded-2xl border app-border app-subtle text-sm font-semibold flex items-center gap-2 hover:border-sky-500/60"
              >
                <Eye className="w-4 h-4" aria-hidden="true" />
                <span>{pickText({ en: 'Try Format Demo', vi: 'Xem thử 6 dạng bài' }, language)}</span>
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full bg-gradient-to-br from-sky-100 via-amber-50 to-emerald-100 dark:from-sky-950 dark:via-slate-900 dark:to-emerald-950">
          <img
            src="/src/assets/images/hero_fun_quiz_kids_1797000723812.jpg"
            alt="Happy Grade 4 students learning English together with books and flashcards"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Teacher-Approved Content Guidance (when empty) */}
      {totalQuestions === 0 && !sandboxMode && (
        <section className="app-surface border app-border rounded-2xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-base md:text-lg font-bold">
              {pickText(UI_TEXT.emptyTeacherTitle, language)}
            </h2>
            <p className="text-sm app-text-secondary leading-relaxed">
              {pickText(UI_TEXT.emptyTeacherBody, language)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onGoToTeacher}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold flex items-center gap-2"
            >
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              <span>{pickText({ en: 'Teacher Studio', vi: 'Trang Giáo viên' }, language)}</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] px-4 py-2 rounded-xl border app-border app-subtle text-sm font-semibold flex items-center gap-2"
            >
              <FileUp className="w-4 h-4" aria-hidden="true" />
              <span>{pickText({ en: 'Import Pack', vi: 'Nhập bộ đề' }, language)}</span>
            </button>
          </div>
        </section>
      )}

      {/* 3 Learning Sections Overview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg md:text-xl font-extrabold">
            {pickText(UI_TEXT.chooseContentTitle, language)}
          </h2>
          <button
            type="button"
            onClick={onGoToUnits}
            className="text-sm font-semibold text-sky-700 dark:text-sky-300 flex items-center gap-1 hover:underline shrink-0"
          >
            <span>{pickText({ en: 'View all 10 Units', vi: 'Xem cả 10 Unit' }, language)}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {sectionOrder.map((secKey) => {
            const meta = LEARNING_SECTION_META[secKey];
            const secCount = pack.questions.filter((q) => q.sectionType === secKey).length;

            return (
              <div
                key={secKey}
                className="app-surface border app-border rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-[4/3] bg-sky-50 dark:bg-slate-800 overflow-hidden">
                  <img
                    src={meta.imageSrc}
                    alt={meta.titleEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <p className="text-xs font-mono-nums app-text-secondary">
                      0{meta.order} · {meta.groups.length}{' '}
                      {pickText({ en: 'activity groups', vi: 'nhóm bài tập' }, language)}
                      {secCount > 0 && ` · ${secCount} ${pickText({ en: 'questions', vi: 'câu' }, language)}`}
                    </p>
                    <h3 className="text-lg font-bold">
                      {language === 'vi' ? meta.titleVi : meta.titleEn}
                    </h3>
                    {language === 'bilingual' && (
                      <p className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                        {meta.titleVi}
                      </p>
                    )}
                    <p className="text-sm app-text-secondary">
                      {language === 'vi' ? meta.descriptionVi : meta.descriptionEn}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onGoToUnits}
                    className="mt-4 w-full min-h-[44px] px-4 py-2 rounded-xl border app-border app-subtle text-sm font-semibold flex items-center justify-center gap-2 hover:border-sky-500/60 transition-colors"
                  >
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                    <span>{pickText({ en: 'Pick a Unit', vi: 'Chọn Unit để học' }, language)}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Jump Unit 1 -> Unit 10 */}
      <section className="space-y-4">
        <h2 className="text-lg md:text-xl font-extrabold">
          {pickText(UI_TEXT.chooseUnitTitle, language)}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {pack.units.map((u) => {
            const count = pack.questions.filter((q) => q.unitId === u.id).length;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => onSelectUnit(u)}
                className="app-surface border app-border rounded-2xl p-4 text-left hover:border-sky-500/70 transition-colors flex flex-col justify-between min-h-[104px]"
              >
                <span className="text-xs font-mono-nums font-bold text-sky-700 dark:text-sky-300">
                  UNIT {u.unitNumber}
                </span>
                <span className="text-sm font-bold leading-snug mt-1">{u.titleEn}</span>
                <span className="text-xs app-text-secondary mt-2 font-mono-nums">
                  {count} {pickText({ en: 'qs', vi: 'câu' }, language)}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
