import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  ImagePlus,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { VoiceWaveform } from './MotionPrimitives';

function getFollowUpSuggestions(language, lastIntent) {
  if (language === 'te') {
    if (lastIntent === 'weather') {
      return ['ఈరోజు పిచికారీ చేయవచ్చా?', 'రాబోయే 3 రోజుల్లో వర్షం పడుతుందా?'];
    }
    if (lastIntent === 'market') {
      return ['సమీప మండీలో గరిష్ట ధర ఎంత?', 'పంట నిల్వ ఉంచాలా లేక అమ్మాలా?'];
    }
    return ['దీనికి సేంద్రీయ నివారణ ఏమిటి?', 'ప్రభుత్వ పథకాలకు ఎలా దరఖాస్తు చేయాలి?'];
  }
  if (language === 'hi') {
    if (lastIntent === 'weather') {
      return ['क्या आज छिड़काव करना सुरक्षित है?', 'अगले 3 दिनों में बारिश की संभावना क्या है?'];
    }
    if (lastIntent === 'market') {
      return ['नजदीकी मंडी में अधिकतम भाव कितना है?', 'फसल बेचने से पहले क्या ध्यान रखें?'];
    }
    return ['इसका जैविक या सुरक्षित उपाय क्या है?', 'सरकारी सहायता योजना की पात्रता बताएं।'];
  }
  if (lastIntent === 'weather') {
    return ['Is it safe to spray today?', 'How should I adjust irrigation this week?'];
  }
  if (lastIntent === 'market') {
    return ['Which nearby mandi has a higher modal price?', 'What factors should I check before selling?'];
  }
  return ['What safe organic preventive steps can I take?', 'Which government scheme helps with this?'];
}

export function VoiceAssistantView({
  language,
  profile,
  onChangeLanguage,
  messages,
  voiceState,
  liveTranscript,
  voiceError,
  onMicTap,
  onSendText,
  onStopAudio,
  onReplayLast,
  onSpeakMessage,
  onNewConversation,
}) {
  const [textInput, setTextInput] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const bottomRef = useRef(null);
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, voiceState]);

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setUploadError('Please upload a JPEG, PNG, or WEBP image.');
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx > -1) {
        setAttachment({
          imageBase64: dataUrl.slice(commaIdx + 1),
          imageMimeType: file.type || 'image/jpeg',
          imagePreview: dataUrl,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = textInput.trim();
    if ((!trimmed && !attachment) || voiceState === 'processing') return;
    onSendText(
      trimmed ||
        (language === 'te'
          ? 'ఈ ఫోటోను పరిశీలించి వ్యవసాయ సలహా చెప్పండి.'
          : language === 'hi'
            ? 'कृपया इस फोटो को देखकर खेती की सलाह दें।'
            : 'Please inspect this crop or field image and advise.'),
      attachment || undefined
    );
    setTextInput('');
    setAttachment(null);
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const stateLabel =
    voiceState === 'listening'
      ? t.listening
      : voiceState === 'processing'
        ? t.processing
        : voiceState === 'speaking'
          ? t.speaking
          : t.tapToSpeak;

  const lastAssistantMsg = [...messages].reverse().find((m) => m.role === 'assistant');
  const followUps = getFollowUpSuggestions(language, lastAssistantMsg?.intent);

  const copyLabel = language === 'te' ? 'కాపీ' : language === 'hi' ? 'कॉपी' : 'Copy';
  const copiedLabel = language === 'te' ? 'కాపీ అయింది' : language === 'hi' ? 'कॉपी हुआ' : 'Copied';
  const clearLabel = language === 'te' ? 'చాట్ క్లియర్' : language === 'hi' ? 'चैट साफ करें' : 'Clear Chat';
  const photoLabel = language === 'te' ? 'ఫోటో' : language === 'hi' ? 'फोटो' : 'Photo';

  const contextSummary = profile
    ? [profile.village, profile.soilType, profile.irrigationMethod].filter(Boolean).join(' · ')
    : '';

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-5">
      <div className="glass-panel rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#14532D] text-[#FACC15] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#14532D]">
              {t.nav.voice}
            </h1>
            <p className="text-xs sm:text-sm text-[#1F2937]/75">
              {t.dashboard.askSectionSubtitle}
              {contextSummary ? ` (${contextSummary})` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex p-1 rounded-xl bg-white/75 border border-[#14532D]/15">
            {['te', 'hi', 'en'].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLanguage(code)}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap min-h-[38px] ${
                  language === code
                    ? 'bg-[#14532D] text-white'
                    : 'text-[#1F2937]/75 hover:text-[#14532D]'
                }`}
              >
                {code === 'te' ? 'తెలుగు' : code === 'hi' ? 'हिंदी' : 'English'}
              </button>
            ))}
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={onNewConversation}
              className="px-3.5 py-2 rounded-xl border border-[#14532D]/20 bg-white/80 text-xs sm:text-sm font-semibold text-[#14532D] hover:bg-white min-h-[40px] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{clearLabel}</span>
            </button>
          )}
        </div>
      </div>

      <section className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="relative flex items-center justify-center">
            {voiceState === 'listening' && (
              <span
                aria-hidden="true"
                className="absolute w-24 h-24 rounded-full bg-[#22C55E]/30 animate-ping"
              />
            )}
            {voiceState === 'speaking' && (
              <span
                aria-hidden="true"
                className="absolute w-24 h-24 rounded-full bg-[#FACC15]/40 animate-pulse"
              />
            )}

            <button
              type="button"
              data-magnetic="true"
              onClick={onMicTap}
              disabled={voiceState === 'processing'}
              aria-label={stateLabel}
              className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D] ${
                voiceState === 'listening'
                  ? 'bg-[#22C55E] text-[#14532D] shadow-lg shadow-[#22C55E]/35'
                  : voiceState === 'processing'
                    ? 'bg-[#14532D]/85 text-white cursor-wait'
                    : voiceState === 'speaking'
                      ? 'bg-[#FACC15] text-[#14532D]'
                      : 'bg-[#14532D] text-[#FACC15] hover:bg-[#14532D]/90 shadow-lg shadow-[#14532D]/20'
              }`}
            >
              {voiceState === 'listening' ? (
                <MicOff className="w-8 h-8" />
              ) : voiceState === 'processing' ? (
                <Loader2 className="w-8 h-8 animate-spin" />
              ) : voiceState === 'speaking' ? (
                <Volume2 className="w-8 h-8" />
              ) : (
                <Mic className="w-8 h-8" />
              )}
            </button>
          </div>

          <div className="space-y-1">
            <p className="font-display text-base sm:text-lg font-bold text-[#14532D]">
              {stateLabel}
            </p>
            <VoiceWaveform
              active={voiceState === 'listening' || voiceState === 'speaking'}
              accent={voiceState === 'speaking' ? 'yellow' : 'emerald'}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {voiceState === 'speaking' && (
            <button
              type="button"
              onClick={onStopAudio}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 text-white text-xs sm:text-sm font-semibold hover:bg-red-700 min-h-[42px]"
            >
              <Square className="w-4 h-4 fill-current" />
              {t.stopAudio}
            </button>
          )}
          <button
            type="button"
            onClick={onReplayLast}
            disabled={!lastAssistantMsg}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#14532D]/20 bg-white/80 text-[#14532D] text-xs sm:text-sm font-semibold hover:bg-white disabled:opacity-40 min-h-[42px]"
          >
            <RotateCcw className="w-4 h-4" />
            {t.replayAudio}
          </button>
        </div>
      </section>

      {liveTranscript && (
        <div className="glass-card rounded-2xl px-4 py-3 text-sm text-[#14532D] font-medium">
          “{liveTranscript}”
        </div>
      )}

      {(voiceError || uploadError) && (
        <div className="text-sm font-medium text-amber-900 bg-amber-50/95 border border-amber-300 rounded-2xl px-4 py-3">
          {voiceError || uploadError}
        </div>
      )}

      {messages.length === 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-[#14532D]/80">{t.quickAskTitle}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {t.samplePrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => onSendText(prompt)}
                className="glass-card text-left p-4 rounded-2xl text-sm sm:text-base font-medium text-[#1F2937] min-h-[54px]"
              >
                {prompt}
              </button>
            ))}
          </div>
        </section>
      )}

      {messages.length > 0 && (
        <section className="space-y-4" aria-label="Conversation">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            const timeStr = msg.createdAt
              ? new Date(msg.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : '';
            const isCopied = copiedId === msg.id;

            return (
              <article
                key={msg.id}
                className={`rounded-3xl p-4 sm:p-5 border transition-all ${
                  isUser
                    ? 'bg-[#14532D] text-white border-[#14532D] ml-6 sm:ml-20 shadow-md shadow-[#14532D]/15'
                    : 'glass-panel text-[#1F2937] mr-2 sm:mr-14'
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold ${
                        isUser ? 'text-[#FACC15]' : 'text-[#14532D]'
                      }`}
                    >
                      {isUser ? 'Farmer' : 'RythuVoice AI'}
                    </span>
                    {timeStr && (
                      <span
                        className={`text-[11px] font-mono-num ${
                          isUser ? 'text-white/65' : 'text-[#1F2937]/50'
                        }`}
                      >
                        {timeStr}
                      </span>
                    )}
                  </div>

                  {!isUser && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleCopy(msg.id, msg.text)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] hover:bg-[#14532D]/5 rounded-lg min-h-[34px] px-2.5"
                      >
                        {isCopied ? (
                          <Check className="w-3.5 h-3.5 text-[#22C55E]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{isCopied ? copiedLabel : copyLabel}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSpeakMessage(msg.text)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] hover:bg-[#14532D]/5 rounded-lg min-h-[34px] px-2.5"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{t.replayAudio}</span>
                      </button>
                    </div>
                  )}
                </div>

                {msg.imagePreview && (
                  <img
                    src={msg.imagePreview}
                    alt="Attached crop photo"
                    className="w-40 h-28 object-cover rounded-2xl border border-white/25 mb-3"
                  />
                )}

                <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap">{msg.text}</p>

                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-[#14532D]/10 flex flex-wrap gap-3">
                    {msg.sources.map((src) => (
                      <a
                        key={src.uri}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#14532D] underline hover:opacity-80"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span className="max-w-[220px] truncate">{src.title}</span>
                      </a>
                    ))}
                  </div>
                )}
              </article>
            );
          })}

          {voiceState === 'processing' && (
            <div className="glass-panel rounded-3xl p-4 sm:p-5 mr-10 sm:mr-24 flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-label={t.processing}>
                <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-bounce" />
                <span
                  className="w-2 h-2 rounded-full bg-[#22C55E] animate-bounce"
                  style={{ animationDelay: '150ms' }}
                />
                <span
                  className="w-2 h-2 rounded-full bg-[#22C55E] animate-bounce"
                  style={{ animationDelay: '300ms' }}
                />
              </div>
              <span className="text-xs sm:text-sm font-medium text-[#14532D]">{t.processing}</span>
            </div>
          )}

          {voiceState !== 'processing' && lastAssistantMsg && (
            <div className="flex flex-wrap gap-2 pt-1">
              {followUps.map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => onSendText(sug)}
                  className="glass-card rounded-xl px-3.5 py-2 text-xs font-semibold text-[#14532D] hover:bg-white"
                >
                  {sug}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      <form
        onSubmit={handleSubmit}
        className="sticky bottom-16 lg:bottom-4 z-10 glass-panel rounded-3xl p-3 space-y-2.5 shadow-lg"
      >
        {attachment && (
          <div className="flex items-center gap-3 px-2">
            <img
              src={attachment.imagePreview}
              alt="Crop upload preview"
              className="w-14 h-14 rounded-xl object-cover border border-[#14532D]/20"
            />
            <button
              type="button"
              onClick={() => setAttachment(null)}
              aria-label="Remove attached photo"
              className="min-w-[34px] min-h-[34px] rounded-xl border border-red-200 bg-white text-red-700 flex items-center justify-center hover:bg-red-50"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          <label
            title={photoLabel}
            className="min-w-[46px] min-h-[46px] px-3 rounded-2xl border border-[#14532D]/20 bg-white/80 hover:bg-white text-[#14532D] flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <ImagePlus className="w-4 h-4" />
            <span className="hidden sm:inline text-xs font-bold">{photoLabel}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageSelect}
              className="sr-only"
            />
          </label>

          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder={t.typePlaceholder}
            className="flex-1 min-h-[46px] px-4 py-2 rounded-2xl border border-[#14532D]/15 glass-input text-sm sm:text-base text-[#1F2937] placeholder:text-[#1F2937]/50 focus:outline-2 focus:outline-[#14532D]"
          />

          <button
            type="submit"
            data-magnetic="true"
            disabled={(!textInput.trim() && !attachment) || voiceState === 'processing'}
            className="min-h-[46px] px-5 rounded-2xl bg-[#14532D] text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-[#14532D]/90 disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{t.send}</span>
          </button>
        </div>
      </form>

      <div ref={bottomRef} />
    </div>
  );
}
