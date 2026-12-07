import React from 'react';
import { Download, Info, Smartphone, Usb } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = React.useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <div className="text-sm font-semibold text-[#2F7D4F]">
          Installed as standalone Android / Desktop app
        </div>
      );
    }
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'header'
            ? 'inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg bg-[#253342] hover:bg-[#324457] text-[#F8FAFB] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors'
            : 'inline-flex items-center justify-center gap-2 min-h-[48px] w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#17212B] hover:bg-[#253342] text-[#F8FAFB] text-sm font-bold whitespace-nowrap cursor-pointer transition-colors'
        }
      >
        <Download className="w-4 h-4" aria-hidden="true" />
        Install Android App
      </button>
    );
  }

  if (variant === 'header') {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex items-center justify-center gap-2 min-h-[48px] w-full sm:w-auto px-5 py-2.5 rounded-xl border-2 border-[#17212B] text-[#17212B] hover:bg-white text-sm font-bold whitespace-nowrap cursor-pointer transition-colors"
      >
        {isAndroid ? (
          <Smartphone className="w-4 h-4" aria-hidden="true" />
        ) : isIOS ? (
          <Info className="w-4 h-4" aria-hidden="true" />
        ) : (
          <Usb className="w-4 h-4" aria-hidden="true" />
        )}
        {isIOS ? 'Install on iPhone / iPad' : 'How to Install on Android'}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#17212B]/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#F8FAFB] border border-[#C5CED6] p-6 shadow-xl">
            <h3 id="install-guide-title" className="text-lg font-bold text-[#17212B]">
              {isIOS ? 'Install on iPhone / iPad' : 'Install on Android (Chrome)'}
            </h3>
            {isIOS ? (
              <ol className="mt-3 space-y-2 text-sm text-[#5A6775] list-decimal list-inside">
                <li>Tap the <strong className="text-[#17212B]">Share</strong> button in Safari.</li>
                <li>Scroll down and tap <strong className="text-[#17212B]">Add to Home Screen</strong>.</li>
                <li>Note: iOS Safari does not support WebUSB; use Chrome on Android for direct USB-OTG arm control.</li>
              </ol>
            ) : (
              <ol className="mt-3 space-y-2 text-sm text-[#5A6775] list-decimal list-inside">
                <li>Open this page in <strong className="text-[#17212B]">Chrome for Android</strong> over HTTPS.</li>
                <li>Tap the <strong className="text-[#17212B]">⋮ Menu</strong> in the top-right corner.</li>
                <li>Select <strong className="text-[#17212B]">Install app</strong> or <strong className="text-[#17212B]">Add to Home screen</strong>.</li>
                <li>Launch from your Android app drawer, then plug your OWI-535 arm into a USB-OTG adapter.</li>
              </ol>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-[#17212B] text-[#F8FAFB] text-sm font-bold hover:bg-[#253342] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};
