import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Cake,
  CalendarDays,
  ChevronRight,
  Clock,
  GraduationCap,
  ListChecks,
  Palmtree,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import {
  EXERCISE_GROUP_META,
  LEARNING_SECTION_META,
} from '../data/defaultCurriculum';
import {
  ExerciseGroup,
  LearningSectionType,
  StudentProgress,
  TeacherPack,
  TextSize,
  UiLanguage,
  UnitDefinition,
} from '../types/curriculum';
import { pickText, UI_TEXT } from '../utils/i18n';

interface UnitsViewProps {
  pack: TeacherPack;
  progress: StudentProgress;
  language: UiLanguage;
  textSize: TextSize;
  selectedUnitId: string | null;
  onSelectUnitId: (unitId: string | null) => void;
  onStartUnitSection: (
    unit: UnitDefinition,
    sectionType: LearningSectionType,
    onlyMistakes?: boolean
  ) => void;
  onStartUnitGroup: (unit: UnitDefinition, group: ExerciseGroup) => void;
  onGoToTeacher: () => void;
}

function renderUnitIcon(unitNumber: number) {
  const cls = 'w-6 h-6 text-sky-700 dark:text-sky-300';
  switch (unitNumber) {
    case 1:
      return <Users className={cls} aria-hidden="true" />;
    case 2:
      return <Clock className={cls} aria-hidden="true" />;
    case 3:
      return <CalendarDays className={cls} aria-hidden="true" />;
    case 4:
      return <Cake className={cls} aria-hidden="true" />;
    case 5:
      return <Sparkles className={cls} aria-hidden="true" />;
    case 6:
      return <Building2 className={cls} aria-hidden="true" />;
    case 7:
      return <ListChecks className={cls} aria-hidden="true" />;
    case 8:
      return <GraduationCap className={cls} aria-hidden="true" />;
    case 9:
      return <Trophy className={cls} aria-hidden="true" />;
    default:
      return <Palmtree className={cls} aria-hidden="true" />;
  }
}

export const UnitsView: React.FC<UnitsViewProps> = ({
  pack,
  progress,
  language,
  textSize,
  selectedUnitId,
  onSelectUnitId,
  onStartUnitSection,
  onStartUnitGroup,
  onGoToTeacher,
}) => {
  const activeUnit = pack.units.find((u) => u.id === selectedUnitId) || null;
  const textClass =
    textSize === 'xlarge'
      ? 'text-lg leading-relaxed'
      : textSize === 'large'
        ? 'text-[17px] leading-relaxed'
        : 'text-[15px] leading-relaxed';

  if (activeUnit) {
    const unitQuestions = pack.questions.filter((q) => q.unitId === activeUnit.id);
    const sectionOrder: LearningSectionType[] = [
      'vocabulary',
      'sentence-patterns',
      'reading-writing',
    ];
    const allGroups: ExerciseGroup[] = [
      'vocabulary',
      'sentence-patterns',
      'grammar',
      'reading',
      'error-correction',
      'sentence-ordering',
    ];

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectUnitId(null)}
            className="min-h-[44px] px-4 py-2 rounded-xl border app-border app-surface text-sm font-semibold flex items-center gap-2 hover:border-sky-500/60"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{pickText(UI_TEXT.backToUnits, language)}</span>
          </button>
          <span className="text-xs font-mono-nums app-text-secondary">
            UNIT {activeUnit.unitNumber} · {unitQuestions.length}{' '}
            {pickText({ en: 'questions', vi: 'câu hỏi' }, language)}
          </span>
        </div>

        {/* Unit Header Banner */}
        <section className="app-surface border app-border rounded-3xl p-5 md:p-7 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-sky-100 dark:bg-sky-950 flex items-center justify-center shrink-0">
            {renderUnitIcon(activeUnit.unitNumber)}
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-sky-700 dark:text-sky-300 font-mono-nums">
              UNIT {activeUnit.unitNumber}
            </p>
            <h1 className="text-xl md:text-2xl font-extrabold">{activeUnit.titleEn}</h1>
            <p className="text-sm app-text-secondary">
              {language === 'en'
                ? activeUnit.focusSummary
                : `${activeUnit.titleVi} — ${activeUnit.focusSummary}`}
            </p>
          </div>
        </section>

        {/* 3 Uniform Learning Sections inside the Unit */}
        <section className="space-y-4">
          <h2 className="text-base md:text-lg font-extrabold">
            {pickText(UI_TEXT.chooseContentTitle, language)}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {sectionOrder.map((secKey) => {
              const meta = LEARNING_SECTION_META[secKey];
              const secQuestions = unitQuestions.filter((q) => q.sectionType === secKey);
              const secMistakes = secQuestions.filter(
                (q) => progress.byQuestionId[q.id]?.needsRetry
              ).length;
              const secNotes = activeUnit.notes.filter((n) => n.sectionType === secKey);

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
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <p className="text-xs font-mono-nums app-text-secondary">
                        0{meta.order} · {secQuestions.length}{' '}
                        {pickText({ en: 'questions', vi: 'câu hỏi' }, language)}
                        {secNotes.length > 0 &&
                          ` · ${secNotes.length} ${pickText({ en: 'notes', vi: 'ghi chú' }, language)}`}
                      </p>
                      <h3 className="text-lg font-extrabold">
                        {language === 'vi' ? meta.titleVi : meta.titleEn}
                      </h3>
                      <p className="text-sm app-text-secondary">
                        {language === 'vi' ? meta.descriptionVi : meta.descriptionEn}
                      </p>
                    </div>

                    <div className="space-y-2">
                      {secMistakes > 0 && (
                        <button
                          type="button"
                          onClick={() => onStartUnitSection(activeUnit, secKey, true)}
                          className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-amber-500/60 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-xs font-bold flex items-center justify-center gap-1.5"
                        >
                          <RotateCcw className="w-4 h-4" aria-hidden="true" />
                          <span>
                            {pickText({ en: 'Retry Mistakes', vi: 'Làm lại câu sai' }, language)} ({secMistakes})
                          </span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={secQuestions.length === 0}
                        onClick={() => onStartUnitSection(activeUnit, secKey, false)}
                        className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                      >
                        <Play className="w-4 h-4" aria-hidden="true" />
                        <span>{pickText(UI_TEXT.startLearning, language)}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6 Interactive Exercise Groups inside this Unit */}
        <section className="space-y-3">
          <h2 className="text-base md:text-lg font-extrabold">
            {pickText(
              { en: '6 Interactive Exercise Groups', vi: '6 Nhóm bài tập tương tác' },
              language
            )}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {allGroups.map((groupKey) => {
              const gMeta = EXERCISE_GROUP_META[groupKey];
              const gQs = unitQuestions.filter((q) => q.group === groupKey);
              return (
                <button
                  key={groupKey}
                  type="button"
                  disabled={gQs.length === 0}
                  onClick={() => onStartUnitGroup(activeUnit, groupKey)}
                  className="app-surface border app-border rounded-2xl p-4 text-left flex items-center justify-between gap-3 hover:border-sky-500/60 disabled:opacity-55 disabled:cursor-not-allowed transition-colors min-h-[76px]"
                >
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-xs font-mono-nums app-text-secondary">
                      {pickText({ en: 'Group', vi: 'Nhóm' }, language)} {gMeta.groupNumber} ·{' '}
                      {gQs.length} {pickText({ en: 'items', vi: 'câu' }, language)}
                    </p>
                    <p className="text-sm font-bold truncate">
                      {language === 'vi' ? gMeta.titleVi : gMeta.titleEn}
                    </p>
                    <p className="text-xs app-text-secondary truncate">
                      {language === 'vi' ? gMeta.shortDescVi : gMeta.shortDescEn}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 shrink-0 app-text-secondary" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </section>

        {/* Teacher Revision Notes for this Unit */}
        <section className="space-y-3">
          <h2 className="text-base md:text-lg font-extrabold flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-sky-700 dark:text-sky-300" aria-hidden="true" />
            <span>
              {pickText({ en: 'Unit Study Notes', vi: 'Tóm tắt kiến thức Unit' }, language)}
            </span>
          </h2>
          {activeUnit.notes.length === 0 ? (
            <div className="app-surface border app-border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm app-text-secondary">
                {pickText(
                  {
                    en: 'No teacher study notes added for this unit yet.',
                    vi: 'Chưa có tóm tắt từ vựng/mẫu câu của giáo viên cho Unit này.',
                  },
                  language
                )}
              </p>
              <button
                type="button"
                onClick={onGoToTeacher}
                className="min-h-[44px] px-4 py-2 rounded-xl border app-border app-subtle text-xs font-semibold shrink-0"
              >
                {pickText({ en: 'Add in Teacher Studio', vi: 'Thêm tại mục Giáo viên' }, language)}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {activeUnit.notes.map((note) => (
                <article
                  key={note.id}
                  className="app-surface border app-border rounded-2xl p-5 space-y-3"
                >
                  <div>
                    <p className="text-xs app-text-secondary">
                      {LEARNING_SECTION_META[note.sectionType].titleEn}
                      {note.sourceLabel ? ` · ${note.sourceLabel}` : ''}
                    </p>
                    <h3 className="text-base font-bold">{note.title}</h3>
                  </div>
                  {note.summary && <p className={textClass}>{note.summary}</p>}
                  {note.keyRules.length > 0 && (
                    <ul className={`list-disc pl-5 space-y-1 ${textClass}`}>
                      {note.keyRules.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  )}
                  {note.examples.length > 0 && (
                    <div className="p-3.5 rounded-xl app-subtle space-y-1">
                      {note.examples.map((ex, i) => (
                        <p key={i} className={`font-medium ${textClass}`}>
                          {ex}
                        </p>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl md:text-2xl font-extrabold">
          {pickText(UI_TEXT.chooseUnitTitle, language)}
        </h1>
        <p className="text-sm app-text-secondary">
          {pickText(
            {
              en: 'All 10 units follow the exact order of English 4 – Global Success (Semester 1).',
              vi: '10 Unit được sắp xếp đúng thứ tự sách Tiếng Anh 4 – Global Success (Học kì 1).',
            },
            language
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {pack.units.map((unit) => {
          const qs = pack.questions.filter((q) => q.unitId === unit.id);
          const mastered = qs.filter((q) => {
            const p = progress.byQuestionId[q.id];
            return p && p.lastAttemptCorrect && !p.needsRetry;
          }).length;
          const pct = qs.length > 0 ? Math.round((mastered / qs.length) * 100) : 0;

          return (
            <button
              key={unit.id}
              type="button"
              onClick={() => onSelectUnitId(unit.id)}
              className="app-surface border app-border rounded-2xl p-5 text-left flex flex-col justify-between gap-4 hover:border-sky-500/70 transition-colors"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-sky-100 dark:bg-sky-950 flex items-center justify-center shrink-0">
                  {renderUnitIcon(unit.unitNumber)}
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-mono-nums font-bold text-sky-700 dark:text-sky-300">
                    UNIT {unit.unitNumber} · {qs.length}{' '}
                    {pickText({ en: 'qs', vi: 'câu' }, language)}
                  </p>
                  <h2 className="text-base md:text-lg font-extrabold leading-snug">
                    {unit.titleEn}
                  </h2>
                  <p className="text-xs font-medium app-text-secondary">{unit.titleVi}</p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs app-text-secondary line-clamp-2">{unit.focusSummary}</p>
                {qs.length > 0 && (
                  <div className="w-full h-1.5 rounded-full app-subtle overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
