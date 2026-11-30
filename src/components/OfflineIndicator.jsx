import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

const OFFLINE_COPY = {
  te: 'ఆఫ్‌లైన్ మోడ్ — సేవ్ చేసిన సంభాషణలు మరియు ప్రాథమిక పొలం సమాచారం చూపబడుతున్నాయి.',
  hi: 'ऑफ़लाइन मोड — सहेजी गई बातचीत और बुनियादी खेती की जानकारी दिखाई जा रही है।',
  en: 'Offline Mode — Viewing cached recent chats and saved farm information.',
};

export function OfflineIndicator({ language }) {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-[#FACC15]/20 border-b border-[#FACC15]/60 text-[#14532D] px-4 sm:px-8 py-2 text-xs sm:text-sm font-semibold flex items-center gap-2"
    >
      <WifiOff className="w-4 h-4 text-[#14532D] shrink-0" />
      <span>{OFFLINE_COPY[language] || OFFLINE_COPY.en}</span>
    </div>
  );
}
