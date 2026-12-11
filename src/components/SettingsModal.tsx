import React, { useState } from 'react';
import { ShieldCheck, Trash2, X } from 'lucide-react';
import { AppSettings, TextSize, ThemeMode, UiLanguage } from '../types/curriculum';
import { pickText } from '../utils/i18n';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onResetProgressOnly: () => void;
  onResetAllData: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetProgressOnly,
  onResetAllData,
}) => {
  const [confirmClear, setConfirmClear] = useState<'none' | 'progress' | 'all'>('none');

  if (!isOpen) return null;

  const lang = settings.language;

  const themes: { id: ThemeMode; label: string }[] = [
    { id: 'light', label: pickText({ en: 'Light', vi: 'Sáng' }, lang) },
    { id: 'sepia', label: pickText({ en: 'Warm Paper', vi: 'Giấy dịu mắt' }, lang) },
    { id: 'dark', label: pickText({ en: 'Dark', vi: 'Tối' }, lang) },
  ];

  const sizes: { id: TextSize; label: string }[] = [
    { id: 'normal', label: pickText({ en: 'Standard', vi: 'Chuẩn' }, lang) },
    { id: 'large', label: pickText({ en: 'Large', vi: 'Lớn' }, lang) },
    { id: 'xlarge', label: pickText({ en: 'Extra Large', vi: 'Rất lớn' }, lang) },
  ];

  const languages: { id: UiLanguage; label: string }[] = [
    { id: 'bilingual', label: 'EN / VI' },
    { id: 'en', label: 'English' },
    { id: 'vi', label: 'Tiếng Việt' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg app-surface border app-border rounded-t-3xl sm:rounded-2xl max-h-[88vh] overflow-y-auto p-5 sm:p-6 shadow-xl">
        <div className="flex items-center justify-between gap-4 pb-4 border-b app-border">
          <h2 id="settings-modal-title" className="text-lg font-bold">
            {pickText(
              { en: 'Accessibility, Display & Privacy', vi: 'Hiển thị, Trợ năng & Quyền riêng tư' },
              lang
            )}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl app-subtle hover:opacity-80"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-6 py-5">
          {/* Theme */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              {pickText({ en: 'Reading Theme', vi: 'Giao diện đọc bài' }, lang)}
            </label>
            <div className="grid grid-cols-3 gap-2 p-1 app-subtle rounded-xl">
              {themes.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, theme: t.id })}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    settings.theme === t.id
                      ? 'app-surface shadow-sm text-teal-800 dark:text-teal-300 font-semibold'
                      : 'app-text-secondary'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Text size */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              {pickText({ en: 'Question & Reading Text Size', vi: 'Cỡ chữ đọc bài' }, lang)}
            </label>
            <div className="grid grid-cols-3 gap-2 p-1 app-subtle rounded-xl">
              {sizes.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, textSize: s.id })}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    settings.textSize === s.id
                      ? 'app-surface shadow-sm text-teal-800 dark:text-teal-300 font-semibold'
                      : 'app-text-secondary'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* UI Language */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              {pickText({ en: 'Interface Labels', vi: 'Ngôn ngữ hướng dẫn' }, lang)}
            </label>
            <div className="grid grid-cols-3 gap-2 p-1 app-subtle rounded-xl">
              {languages.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, language: l.id })}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    settings.language === l.id
                      ? 'app-surface shadow-sm text-teal-800 dark:text-teal-300 font-semibold'
                      : 'app-text-secondary'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {/* Data Privacy Notice & Reset */}
          <div className="p-4 rounded-2xl app-subtle border app-border space-y-3">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-sm space-y-1">
                <p className="font-semibold">
                  {pickText({ en: 'Student Data Privacy', vi: 'Bảo mật dữ liệu học sinh' }, lang)}
                </p>
                <p className="app-text-secondary leading-relaxed">
                  {pickText(
                    {
                      en: 'No student account, name, or email is required. Your practice answers and mistake bank are saved strictly in this browser on your device.',
                      vi: 'Không cần đăng nhập, không thu thập tên hay email. Lịch sử làm bài và câu sai chỉ được lưu trên thiết bị của bạn.',
                    },
                    lang
                  )}
                </p>
              </div>
            </div>

            {confirmClear === 'none' ? (
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmClear('progress')}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border app-border app-surface text-xs font-medium flex items-center gap-1.5 hover:border-amber-600"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {pickText({ en: 'Reset My Study Progress', vi: 'Xóa tiến độ làm bài' }, lang)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear('all')}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border app-border app-surface text-xs font-medium text-red-700 dark:text-red-400 flex items-center gap-1.5 hover:border-red-600"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {pickText({ en: 'Clear All Device Data', vi: 'Xóa toàn bộ dữ liệu trên máy' }, lang)}
                  </span>
                </button>
              </div>
            ) : (
              <div className="p-3 rounded-xl app-surface border border-red-300 dark:border-red-800 space-y-2">
                <p className="text-xs font-medium">
                  {confirmClear === 'progress'
                    ? pickText(
                        {
                          en: 'Confirm clearing your practice history and mistake bank?',
                          vi: 'Xác nhận xóa lịch sử luyện tập và kho câu sai?',
                        },
                        lang
                      )
                    : pickText(
                        {
                          en: 'Confirm clearing all imported teacher packs and local progress?',
                          vi: 'Xác nhận xóa toàn bộ bộ đề đã nhập và tiến độ trên máy?',
                        },
                        lang
                      )}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmClear === 'progress') onResetProgressOnly();
                      else onResetAllData();
                      setConfirmClear('none');
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-lg bg-red-700 text-white text-xs font-semibold"
                  >
                    {pickText({ en: 'Confirm Reset', vi: 'Xác nhận xóa' }, lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear('none')}
                    className="min-h-[40px] px-4 py-2 rounded-lg app-subtle text-xs font-medium"
                  >
                    {pickText({ en: 'Cancel', vi: 'Hủy' }, lang)}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
