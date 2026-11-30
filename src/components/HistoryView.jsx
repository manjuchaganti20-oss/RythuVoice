import { useState } from 'react';
import { History, MessageSquare, Search, Trash2, Volume2, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { TRANSLATIONS } from '../i18n/translations';

export function HistoryView({
  language,
  conversations,
  onContinueConversation,
  onReplaySummary,
  onDeleteConversation,
  onClearAll,
}) {
  const t = TRANSLATIONS[language];
  const isOnline = useOnlineStatus();
  const [search, setSearch] = useState('');

  const filtered = conversations.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return c.title.toLowerCase().includes(q) || c.lastMessage.toLowerCase().includes(q);
  });

  const offlineHistoryNote =
    language === 'te'
      ? 'ఆఫ్‌లైన్ మోడ్‌లో ఉన్నారు — మీ ఇటీవలి సంభాషణలు స్థానికంగా సేవ్ చేయబడ్డాయి. మీరు వాటిని ఎప్పుడైనా తెరిచి చదవవచ్చు.'
      : language === 'hi'
        ? 'आप ऑफ़लाइन हैं — आपकी हाल की बातचीत कैश में सुरक्षित हैं, जिन्हें आप कभी भी खोलकर पढ़ सकते हैं।'
        : 'Offline access active — your recent conversations are cached locally so you can open and read past chats without internet.';

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14532D]">
            {t.history.title}
          </h1>
          <p className="text-sm text-[#1F2937]/75 mt-1">{t.history.subtitle}</p>
        </div>

        {conversations.length > 0 && (
          <button
            type="button"
            onClick={() => void onClearAll()}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-red-200 text-red-700 text-sm font-semibold hover:bg-red-50 inline-flex items-center gap-2 shrink-0"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.history.clearAllBtn}</span>
          </button>
        )}
      </div>

      {!isOnline && (
        <div className="rounded-2xl bg-[#FACC15]/20 border border-[#FACC15]/60 px-4 py-3 text-xs sm:text-sm font-medium text-[#14532D] flex items-center gap-2.5">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>{offlineHistoryNote}</span>
        </div>
      )}

      <div className="relative">
        <Search className="w-4 h-4 text-[#1F2937]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.history.searchPlaceholder}
          className="w-full min-h-[48px] pl-10 pr-4 rounded-2xl border border-[#14532D]/20 bg-white text-sm focus:outline-2 focus:outline-[#14532D]"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-3xl p-10 text-center space-y-2">
          <History className="w-8 h-8 text-[#14532D]/60 mx-auto" />
          <p className="text-sm text-[#1F2937]/75">{t.history.emptyState}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((conv) => (
            <div
              key={conv.id}
              className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <h2 className="font-display font-bold text-base text-[#14532D] truncate">
                  {conv.title}
                </h2>
                <p className="text-sm text-[#1F2937]/80 line-clamp-2">{conv.lastMessage}</p>
                <p className="text-xs text-[#1F2937]/60 font-mono-num">
                  {String(conv.language || 'te').toUpperCase()} · {new Date(conv.updatedAt).toLocaleString()} ·{' '}
                  {conv.messageCount} msgs
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onReplaySummary(conv.lastMessage, conv.language)}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl border border-[#14532D]/20 bg-[#F8FAF0] text-[#14532D] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{t.history.replayBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onContinueConversation(conv.id)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#14532D] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#14532D]/90"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{t.history.continueBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void onDeleteConversation(conv.id)}
                  aria-label={t.history.deleteBtn}
                  className="min-w-[42px] min-h-[42px] rounded-xl border border-red-200 text-red-700 hover:bg-red-50 flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
