import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

const LABELS = {
  te: {
    installBtn: 'యాప్ ఇన్‌స్టాల్ చేయండి',
    iosBtn: 'హోమ్ స్క్రీన్‌కు జోడించండి',
    iosTitle: 'iPhone / iPad లో ఇన్‌స్టాల్ చేయండి',
    iosStep1: '1. Safari టూల్‌బార్‌లో Share బటన్ నొక్కండి.',
    iosStep2: '2. కిందకు స్క్రోల్ చేసి Add to Home Screen ఎంచుకోండి.',
    close: 'మూసివేయండి',
  },
  hi: {
    installBtn: 'ऐप इंस्टॉल करें',
    iosBtn: 'होम स्क्रीन पर जोड़ें',
    iosTitle: 'iPhone / iPad पर इंस्टॉल करें',
    iosStep1: '1. Safari टूलबार में Share बटन दबाएं।',
    iosStep2: '2. नीचे स्क्रॉल करें और Add to Home Screen चुनें।',
    close: 'बंद करें',
  },
  en: {
    installBtn: 'Install App',
    iosBtn: 'Add to Home',
    iosTitle: 'Install RythuVoice on iOS',
    iosStep1: '1. Tap the Share button in the Safari toolbar.',
    iosStep2: '2. Scroll down and tap Add to Home Screen.',
    close: 'Close',
  },
};

export function PWAInstallButton({ language, variant = 'sidebar' }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const copy = LABELS[language] || LABELS.en;

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    const className =
      variant === 'header'
        ? 'min-h-[40px] px-3 py-1.5 rounded-xl border border-[#14532D]/25 bg-white text-[#14532D] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#14532D]/5 whitespace-nowrap shrink-0'
        : variant === 'settings'
          ? 'min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14532D] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#14532D]/90'
          : 'w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#22C55E]/15 border border-[#14532D]/20 text-[#14532D] text-xs font-bold inline-flex items-center justify-center gap-2 hover:bg-[#22C55E]/25';

    return (
      <button type="button" onClick={() => void install()} className={className}>
        <Download className="w-4 h-4 shrink-0" />
        <span>{copy.installBtn}</span>
      </button>
    );
  }

  if (isIOS) {
    const className =
      variant === 'header'
        ? 'min-h-[40px] px-3 py-1.5 rounded-xl border border-[#14532D]/25 bg-white text-[#14532D] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#14532D]/5 whitespace-nowrap shrink-0'
        : variant === 'settings'
          ? 'min-h-[44px] px-5 py-2.5 rounded-xl border border-[#14532D]/25 bg-[#F8FAF0] text-[#14532D] text-sm font-semibold inline-flex items-center gap-2'
          : 'w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#14532D]/20 bg-[#F8FAF0] text-[#14532D] text-xs font-bold inline-flex items-center justify-center gap-2';

    return (
      <>
        <button type="button" onClick={() => setShowIOSGuide(true)} className={className}>
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>{copy.iosBtn}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white border border-[#14532D]/15 p-6 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#14532D]">{copy.iosTitle}</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={copy.close}
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#1F2937]/70 hover:bg-[#F8FAF0]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[#1F2937]/85 leading-relaxed">
                {copy.iosStep1}
                <br />
                {copy.iosStep2}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-xl bg-[#14532D] text-white text-sm font-semibold"
              >
                {copy.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
