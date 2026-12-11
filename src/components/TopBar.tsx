import React from 'react';
import {
  Award,
  BookOpen,
  CheckSquare,
  GraduationCap,
  Home,
  SlidersHorizontal,
} from 'lucide-react';
import { ActiveTab, UiLanguage } from '../types/curriculum';
import { pickText, UI_TEXT } from '../utils/i18n';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenSettings: () => void;
  mistakeCount: number;
  language: UiLanguage;
  hideBottomBar?: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  onOpenSettings,
  mistakeCount,
  language,
  hideBottomBar = false,
}) => {
  const shortLang = language === 'bilingual' ? 'en' : language;

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'home',
      label: pickText(UI_TEXT.navHome, shortLang),
      icon: <Home className="w-5 h-5" aria-hidden="true" />,
    },
    {
      id: 'units',
      label: pickText(UI_TEXT.navUnits, shortLang),
      icon: <BookOpen className="w-5 h-5" aria-hidden="true" />,
    },
    {
      id: 'practice',
      label: pickText(UI_TEXT.navPractice, shortLang),
      icon: <CheckSquare className="w-5 h-5" aria-hidden="true" />,
    },
    {
      id: 'results',
      label:
        mistakeCount > 0
          ? `${pickText(UI_TEXT.navResults, shortLang)} (${mistakeCount})`
          : pickText(UI_TEXT.navResults, shortLang),
      icon: <Award className="w-5 h-5" aria-hidden="true" />,
    },
    {
      id: 'teacher',
      label: pickText(UI_TEXT.navTeacher, shortLang),
      icon: <GraduationCap className="w-5 h-5" aria-hidden="true" />,
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 h-[52px] md:h-16 app-surface/95 backdrop-blur-md border-b app-border">
        <div className="max-w-6xl mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="font-display text-lg md:text-xl font-extrabold tracking-tight text-sky-700 dark:text-sky-300 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 rounded"
          >
            {UI_TEXT.brandName}
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 text-sm font-semibold"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 ${
                    isActive
                      ? 'border-sky-600 dark:border-sky-400 text-sky-700 dark:text-sky-300'
                      : 'border-transparent app-text-secondary hover:text-sky-700 dark:hover:text-sky-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label={pickText(UI_TEXT.navSettings, language)}
              className="min-h-[40px] md:min-h-[42px] px-3 md:px-4 py-2 rounded-xl border app-border app-subtle text-xs md:text-sm font-semibold flex items-center gap-2 hover:border-sky-500/60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">
                {pickText(UI_TEXT.navSettings, shortLang)}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (Thumb Zone) */}
      {!hideBottomBar && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 app-surface/95 backdrop-blur-md border-t app-border pb-safe"
        >
          <div className="grid grid-cols-5 h-[56px]">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`flex flex-col items-center justify-center min-h-[48px] px-1 transition-colors ${
                    isActive
                      ? 'text-sky-700 dark:text-sky-300 font-bold'
                      : 'app-text-secondary font-medium'
                  }`}
                >
                  {item.icon}
                  <span className="text-[10px] leading-tight mt-0.5 truncate max-w-full">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
};
