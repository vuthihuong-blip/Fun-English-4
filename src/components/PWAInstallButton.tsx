import React, { useState } from 'react';
import { Download, Smartphone, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { UiLanguage } from '../types/curriculum';
import { pickText } from '../utils/i18n';

interface PWAInstallButtonProps {
  language: UiLanguage;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ language }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="min-h-[44px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{pickText({ en: 'Install App', vi: 'Cài vào máy' }, language)}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[44px] px-4 py-2 rounded-xl border app-border app-subtle text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{pickText({ en: 'Add to Home Screen', vi: 'Thêm vào màn hình chính' }, language)}</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          >
            <div className="w-full max-w-sm rounded-2xl app-surface border app-border p-6 shadow-xl space-y-4">
              <h3 className="text-lg font-bold">
                {pickText(
                  { en: 'Install on iPhone / iPad', vi: 'Cài đặt trên iPhone / iPad' },
                  language
                )}
              </h3>
              <ol className="text-sm app-text-secondary space-y-2 list-decimal pl-5">
                <li>
                  {pickText(
                    {
                      en: 'Tap the Share button in Safari.',
                      vi: 'Nhấn nút Chia sẻ (Share) ở thanh dưới cùng của Safari.',
                    },
                    language
                  )}
                </li>
                <li>
                  {pickText(
                    {
                      en: 'Scroll down and tap "Add to Home Screen".',
                      vi: 'Cuộn xuống và chọn "Thêm vào MH chính" (Add to Home Screen).',
                    },
                    language
                  )}
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-xl bg-sky-600 text-white text-sm font-semibold"
              >
                {pickText({ en: 'Close', vi: 'Đóng' }, language)}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC<{ language: UiLanguage }> = ({ language }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-16 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>
        {pickText(
          {
            en: 'Offline Mode — Saved lessons are available',
            vi: 'Chế độ ngoại tuyến — Đang dùng bài học đã lưu trên máy',
          },
          language
        )}
      </span>
    </div>
  );
};
