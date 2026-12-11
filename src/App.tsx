import { useEffect, useState } from 'react';
import { Play, RotateCcw, ShieldCheck } from 'lucide-react';
import { HomeView } from './components/HomeView';
import { OfflineIndicator } from './components/PWAInstallButton';
import { PracticeSessionView } from './components/PracticeSessionView';
import { ResultsView } from './components/ResultsView';
import { SettingsModal } from './components/SettingsModal';
import { TeacherStudioView } from './components/TeacherStudioView';
import { TopBar } from './components/TopBar';
import { UnitsView } from './components/UnitsView';
import {
  DEFAULT_TEACHER_PACK,
  EXERCISE_GROUP_META,
  FORMAT_SANDBOX_PACK,
  LEARNING_SECTION_META,
} from './data/defaultCurriculum';
import {
  ActiveTab,
  AppSettings,
  ExerciseGroup,
  LearningSectionType,
  PracticeSessionConfig,
  SessionSummary,
  StudentProgress,
  TeacherPack,
  UnitDefinition,
} from './types/curriculum';
import { pickText, UI_TEXT } from './utils/i18n';
import {
  clearAllLocalData,
  decodePackFromHash,
  DEFAULT_PROGRESS,
  DEFAULT_SETTINGS,
  loadSessionHistory,
  loadSettings,
  loadStudentProgress,
  loadTeacherPack,
  parseTeacherPackJson,
  saveSessionHistory,
  saveSettings,
  saveStudentProgress,
  saveTeacherPack,
} from './utils/storage';

export default function App() {
  const [teacherPack, setTeacherPack] = useState<TeacherPack>(() => loadTeacherPack());
  const [progress, setProgress] = useState<StudentProgress>(() => loadStudentProgress());
  const [history, setHistory] = useState<SessionSummary[]>(() => loadSessionHistory());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [activeSession, setActiveSession] = useState<PracticeSessionConfig | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'theme-sepia');
    if (settings.theme === 'dark') root.classList.add('dark');
    if (settings.theme === 'sepia') root.classList.add('theme-sepia');
  }, [settings.theme]);

  useEffect(() => {
    const shared = decodePackFromHash(window.location.hash);
    if (shared) {
      setTeacherPack(shared);
      saveTeacherPack(shared);
      setSettings((prev) => {
        const next = { ...prev, sandboxMode: false };
        saveSettings(next);
        return next;
      });
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      setStatusBanner(`Loaded teacher pack: ${shared.packTitle}`);
    }
  }, []);

  const showBanner = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(null), 5000);
  };

  const activePack = settings.sandboxMode ? FORMAT_SANDBOX_PACK : teacherPack;

  const updatePack = (next: TeacherPack) => {
    setTeacherPack(next);
    saveTeacherPack(next);
  };

  const updateSettings = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleImportJsonFile = async (file: File) => {
    try {
      const text = await file.text();
      const { pack, error } = parseTeacherPackJson(text);
      if (error || !pack) {
        showBanner(error || 'Unable to import Teacher Pack.');
        return;
      }
      updatePack(pack);
      if (settings.sandboxMode) {
        updateSettings({ ...settings, sandboxMode: false });
      }
      setActiveSession(null);
      setActiveTab('units');
      showBanner(`Imported "${pack.packTitle}" (${pack.questions.length} verified questions).`);
    } catch {
      showBanner('Failed to read JSON file.');
    }
  };

  const handleRecordAttempt = (questionId: string, isCorrect: boolean) => {
    setProgress((prev) => {
      const existing = prev.byQuestionId[questionId];
      const next: StudentProgress = {
        ...prev,
        byQuestionId: {
          ...prev.byQuestionId,
          [questionId]: {
            questionId,
            attempts: (existing?.attempts ?? 0) + 1,
            correctCount: (existing?.correctCount ?? 0) + (isCorrect ? 1 : 0),
            incorrectCount: (existing?.incorrectCount ?? 0) + (isCorrect ? 0 : 1),
            lastAttemptCorrect: isCorrect,
            needsRetry: isCorrect ? false : true,
            lastAttemptAt: new Date().toISOString(),
          },
        },
      };
      saveStudentProgress(next);
      return next;
    });
  };

  const handleCompleteSession = (summary: SessionSummary) => {
    setProgress((prev) => {
      const next = { ...prev, completedSessions: prev.completedSessions + 1 };
      saveStudentProgress(next);
      return next;
    });
    setHistory((prev) => {
      const next = [summary, ...prev].slice(0, 30);
      saveSessionHistory(next);
      return next;
    });
  };

  const handleMarkCleared = (questionId: string) => {
    setProgress((prev) => {
      const existing = prev.byQuestionId[questionId];
      if (!existing) return prev;
      const next: StudentProgress = {
        ...prev,
        byQuestionId: {
          ...prev.byQuestionId,
          [questionId]: { ...existing, needsRetry: false },
        },
      };
      saveStudentProgress(next);
      return next;
    });
  };

  const startSession = (config: PracticeSessionConfig) => {
    setActiveSession(config);
    setActiveTab('practice');
  };

  const handleStartUnitSection = (
    unit: UnitDefinition,
    sectionType: LearningSectionType,
    onlyMistakes = false
  ) => {
    const qs = activePack.questions.filter((q) => {
      if (q.unitId !== unit.id || q.sectionType !== sectionType) return false;
      if (onlyMistakes) return Boolean(progress.byQuestionId[q.id]?.needsRetry);
      return true;
    });
    const secLabel =
      settings.language === 'vi'
        ? LEARNING_SECTION_META[sectionType].titleVi
        : LEARNING_SECTION_META[sectionType].titleEn;

    startSession({
      mode: onlyMistakes ? 'mistakes' : 'unit-section',
      unitId: unit.id,
      sectionType,
      title: `Unit ${unit.unitNumber} · ${secLabel}`,
      questionIds: qs.map((q) => q.id),
    });
  };

  const handleStartUnitGroup = (unit: UnitDefinition, group: ExerciseGroup) => {
    const qs = activePack.questions.filter(
      (q) => q.unitId === unit.id && q.group === group
    );
    const gLabel =
      settings.language === 'vi'
        ? EXERCISE_GROUP_META[group].titleVi
        : EXERCISE_GROUP_META[group].titleEn;

    startSession({
      mode: 'unit-group',
      unitId: unit.id,
      group,
      title: `Unit ${unit.unitNumber} · ${gLabel}`,
      questionIds: qs.map((q) => q.id),
    });
  };

  const mistakeCount = activePack.questions.filter(
    (q) => progress.byQuestionId[q.id]?.needsRetry
  ).length;

  const isInActiveQuiz = activeTab === 'practice' && activeSession !== null;

  return (
    <div className="min-h-screen flex flex-col app-canvas transition-colors duration-150">
      <TopBar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab !== 'practice') setActiveSession(null);
          setActiveTab(tab);
        }}
        onOpenSettings={() => setSettingsOpen(true)}
        mistakeCount={mistakeCount}
        language={settings.language}
        hideBottomBar={isInActiveQuiz}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-6 py-5 md:py-8 pb-24 md:pb-12">
        {statusBanner && (
          <div
            role="status"
            className="mb-5 p-3.5 rounded-2xl border border-sky-500/50 bg-sky-50/85 dark:bg-sky-950/40 text-sm font-semibold flex items-center justify-between gap-3"
          >
            <span>{statusBanner}</span>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="text-xs font-bold underline shrink-0"
            >
              OK
            </button>
          </div>
        )}

        {activeTab === 'home' && (
          <HomeView
            pack={activePack}
            progress={progress}
            language={settings.language}
            sandboxMode={settings.sandboxMode}
            onToggleSandbox={(enabled) => {
              setActiveSession(null);
              updateSettings({ ...settings, sandboxMode: enabled });
              if (enabled) {
                setSelectedUnitId('unit-1');
              }
            }}
            onSelectUnit={(unit) => {
              setSelectedUnitId(unit.id);
              setActiveTab('units');
            }}
            onGoToUnits={() => {
              setSelectedUnitId(null);
              setActiveTab('units');
            }}
            onGoToTeacher={() => setActiveTab('teacher')}
            onImportJsonFile={(file) => void handleImportJsonFile(file)}
          />
        )}

        {activeTab === 'units' && (
          <UnitsView
            pack={activePack}
            progress={progress}
            language={settings.language}
            textSize={settings.textSize}
            selectedUnitId={selectedUnitId}
            onSelectUnitId={setSelectedUnitId}
            onStartUnitSection={handleStartUnitSection}
            onStartUnitGroup={handleStartUnitGroup}
            onGoToTeacher={() => setActiveTab('teacher')}
          />
        )}

        {activeTab === 'practice' && activeSession && (
          <PracticeSessionView
            key={`${activeSession.title}-${activeSession.questionIds.join(',')}-${Date.now()}`}
            session={activeSession}
            allQuestions={activePack.questions}
            language={settings.language}
            textSize={settings.textSize}
            onRecordAttempt={handleRecordAttempt}
            onCompleteSession={handleCompleteSession}
            onExitToUnit={() => {
              if (activeSession.unitId) setSelectedUnitId(activeSession.unitId);
              setActiveSession(null);
              setActiveTab('units');
            }}
            onRetryMissedIds={(missedIds) => {
              startSession({
                mode: 'mistakes',
                unitId: activeSession.unitId,
                title: pickText(UI_TEXT.retryIncorrectBtn, settings.language),
                questionIds: missedIds,
              });
            }}
            onRetryAll={() => {
              startSession({ ...activeSession });
            }}
          />
        )}

        {activeTab === 'practice' && !activeSession && (
          <div className="space-y-6">
            <section className="app-surface border app-border rounded-3xl p-5 md:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h1 className="text-xl md:text-2xl font-extrabold">
                  {pickText({ en: 'Practice Hub', vi: 'Góc luyện tập' }, settings.language)}
                </h1>
                <p className="text-sm app-text-secondary">
                  {pickText(
                    {
                      en: 'Pick a unit with verified questions to start practising right away.',
                      vi: 'Chọn một Unit có câu hỏi để bắt đầu làm bài ngay.',
                    },
                    settings.language
                  )}
                </p>
              </div>
              {activePack.questions.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    startSession({
                      mode: 'all',
                      title: activePack.packTitle,
                      questionIds: activePack.questions.map((q) => q.id),
                    })
                  }
                  className="min-h-[48px] px-5 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold flex items-center justify-center gap-2 shrink-0"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {pickText({ en: 'Practise All', vi: 'Làm tất cả' }, settings.language)} (
                    {activePack.questions.length})
                  </span>
                </button>
              )}
            </section>

            {activePack.questions.length === 0 ? (
              <div className="app-surface border app-border rounded-2xl p-6 text-center space-y-3">
                <p className="text-base font-bold">
                  {pickText(UI_TEXT.emptyTeacherTitle, settings.language)}
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('units')}
                    className="min-h-[44px] px-4 py-2 rounded-xl border app-border app-subtle text-sm font-semibold"
                  >
                    {pickText(UI_TEXT.backToUnits, settings.language)}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('teacher')}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-600 text-white text-sm font-bold"
                  >
                    {pickText({ en: 'Open Teacher Studio', vi: 'Mở trang Giáo viên' }, settings.language)}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activePack.units.map((u) => {
                  const qs = activePack.questions.filter((q) => q.unitId === u.id);
                  if (qs.length === 0) return null;
                  const unitMistakes = qs.filter(
                    (q) => progress.byQuestionId[q.id]?.needsRetry
                  ).length;

                  return (
                    <div
                      key={u.id}
                      className="app-surface border app-border rounded-2xl p-5 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="text-xs font-mono-nums font-bold text-sky-700 dark:text-sky-300">
                          UNIT {u.unitNumber}
                        </p>
                        <p className="text-base font-bold truncate">{u.titleEn}</p>
                        <p className="text-xs app-text-secondary font-mono-nums">
                          {qs.length} {pickText({ en: 'questions', vi: 'câu' }, settings.language)}
                          {unitMistakes > 0 && ` · ${unitMistakes} to retry`}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {unitMistakes > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              startSession({
                                mode: 'mistakes',
                                unitId: u.id,
                                title: `Unit ${u.unitNumber} · Retry`,
                                questionIds: qs
                                  .filter((q) => progress.byQuestionId[q.id]?.needsRetry)
                                  .map((q) => q.id),
                              })
                            }
                            aria-label={`Retry mistakes in Unit ${u.unitNumber}`}
                            className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl border border-amber-500/50 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center gap-1"
                          >
                            <RotateCcw className="w-4 h-4" aria-hidden="true" />
                            <span>{unitMistakes}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            startSession({
                              mode: 'unit-section',
                              unitId: u.id,
                              title: `Unit ${u.unitNumber}: ${u.titleEn}`,
                              questionIds: qs.map((q) => q.id),
                            })
                          }
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold flex items-center gap-1.5"
                        >
                          <Play className="w-4 h-4" aria-hidden="true" />
                          <span>{pickText({ en: 'Start', vi: 'Làm' }, settings.language)}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'results' && (
          <ResultsView
            units={activePack.units}
            questions={activePack.questions}
            progress={progress}
            history={history}
            language={settings.language}
            onRetryQuestions={(ids, title) =>
              startSession({ mode: 'mistakes', title, questionIds: ids })
            }
            onMarkCleared={handleMarkCleared}
            onGoToUnits={() => setActiveTab('units')}
          />
        )}

        {activeTab === 'teacher' && (
          <TeacherStudioView
            pack={teacherPack}
            settings={settings}
            language={settings.language}
            onUpdatePack={updatePack}
            onUpdateSettings={updateSettings}
            onImportJsonFile={(file) => void handleImportJsonFile(file)}
          />
        )}
      </main>

      <footer className="hidden md:block border-t app-border py-5 px-6">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs app-text-secondary">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-sky-700 dark:text-sky-300 shrink-0" aria-hidden="true" />
            <span>{pickText(UI_TEXT.privacyFooter, settings.language)}</span>
          </div>
          <span>FUN QUIZ · English 4 Global Success (Semester 1)</span>
        </div>
      </footer>

      <OfflineIndicator language={settings.language} />

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={updateSettings}
        onResetProgressOnly={() => {
          setProgress(DEFAULT_PROGRESS);
          setHistory([]);
          saveStudentProgress(DEFAULT_PROGRESS);
          saveSessionHistory([]);
          showBanner('Cleared local study progress.');
        }}
        onResetAllData={() => {
          clearAllLocalData();
          setTeacherPack(DEFAULT_TEACHER_PACK);
          setProgress(DEFAULT_PROGRESS);
          setHistory([]);
          setSettings(DEFAULT_SETTINGS);
          setSelectedUnitId(null);
          setActiveSession(null);
          setActiveTab('home');
          showBanner('Cleared all local data on this device.');
        }}
      />
    </div>
  );
}
