import { useEffect, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  ListChecks,
  Loader2,
  Mic,
  MicOff,
  Search,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import { VERIFIED_SCHEMES } from '../data/schemes';
import { TRANSLATIONS } from '../i18n/translations';

export function SchemesView({
  language,
  voiceState,
  onRecordQuestion,
  onStopListening,
  onSpeakText,
}) {
  const t = TRANSLATIONS[language];
  const [schemes, setSchemes] = useState(VERIFIED_SCHEMES);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedScheme, setSelectedScheme] = useState(VERIFIED_SCHEMES[0]);
  const [question, setQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState(null);
  const [aiSources, setAiSources] = useState([]);
  const [loadingAi, setLoadingAi] = useState(false);
  const [error, setError] = useState(null);
  const [recording, setRecording] = useState(false);

  // Eligibility questionnaire state
  const [showScreener, setShowScreener] = useState(false);
  const [eligForm, setEligForm] = useState({
    hasCultivableLand: true,
    isTenantOrSharecropper: false,
    isIncomeTaxPayer: false,
    needsCropInsurance: true,
    needsCropLoan: true,
    needsSolarPump: false,
    usesApmcMandi: true,
  });
  const [eligLoading, setEligLoading] = useState(false);
  const [eligResult, setEligResult] = useState(null);

  useEffect(() => {
    const q = searchTerm.trim();
    fetch(`/api/schemes?q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.schemes)) {
          setSchemes(d.schemes);
        }
      })
      .catch(() => {
        // Fallback to local registry
      });
  }, [searchTerm]);

  const askAi = async (promptText) => {
    if (!promptText.trim()) return;
    setLoadingAi(true);
    setError(null);
    try {
      const resp = await fetch('/api/schemes/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: promptText.trim(),
          schemeId: selectedScheme?.id,
          language,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Failed to get explanation.');
      }
      setAiAnswer(data.explanation || '');
      setAiSources(Array.isArray(data.sources) ? data.sources : []);
      if (data.explanation) {
        onSpeakText(data.explanation);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to explain scheme.');
    } finally {
      setLoadingAi(false);
    }
  };

  const handleVoiceToggle = async () => {
    if (recording || voiceState === 'listening') {
      const transcript = await onStopListening();
      setRecording(false);
      if (transcript) {
        setQuestion(transcript);
        void askAi(transcript);
      }
    } else {
      setRecording(true);
      await onRecordQuestion();
    }
  };

  const handleCheckEligibility = async (e) => {
    e.preventDefault();
    setEligLoading(true);
    try {
      const resp = await fetch('/api/schemes/eligibility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...eligForm, language }),
      });
      const data = await resp.json();
      if (resp.ok) {
        setEligResult(data);
      }
    } finally {
      setEligLoading(false);
    }
  };

  const labels =
    language === 'te'
      ? {
          screenerBtn: 'అర్హత తనిఖీ ప్రశ్నావళి',
          screenerTitle: 'త్వరిత అర్హత పరీక్ష',
          runEligBtn: 'అర్హత ఉన్న పథకాలు చూడండి',
          stepsTitle: 'దరఖాస్తు చేసే విధానం (Step-by-Step)',
          deadlineTitle: 'నమోదు & గడువు వివరాలు',
          qLand: 'నా పేరుమీద సాగు భూమి ఉంది',
          qTenant: 'నేను కౌలు రైతు / భాగస్వామ్య సాగుదారుడిని',
          qTax: 'నేను ఆదాయపు పన్ను చెల్లింపుదారుడిని',
          qBima: 'పంట బీమా (Crop Insurance) కావాలి',
          qLoan: 'తక్కువ వడ్డీ పంట రుణం (KCC) కావాలి',
          qSolar: 'సోలార్ పంపు సబ్సిడీ అవసరం',
          qMandi: 'APMC మార్కెట్‌లో పంట విక్రయిస్తాను',
        }
      : language === 'hi'
        ? {
            screenerBtn: 'पात्रता जांच प्रश्नावली',
            screenerTitle: 'त्वरित योजना पात्रता जांच',
            runEligBtn: 'पात्र योजनाएं देखें',
            stepsTitle: 'आवेदन करने की चरण-दर-चरण विधि',
            deadlineTitle: 'पंजीकरण व अंतिम तिथि स्थिति',
            qLand: 'मेरे नाम पर खेती योग्य भूमि है',
            qTenant: 'मैं बटाईदार / किरायेदार किसान हूँ',
            qTax: 'मैं आयकर (Income Tax) दाता हूँ',
            qBima: 'फसल बीमा सहायता चाहिए',
            qLoan: 'कम ब्याज वाला कृषि ऋण (KCC) चाहिए',
            qSolar: 'सोलर पंप सब्सिडी की जानकारी चाहिए',
            qMandi: 'मैं APMC मंडी में फसल बेचता हूँ',
          }
        : {
            screenerBtn: 'Eligibility Questionnaire',
            screenerTitle: 'Quick Scheme Eligibility Screener',
            runEligBtn: 'Check Matching Schemes',
            stepsTitle: 'Step-by-Step Application Guide',
            deadlineTitle: 'Deadline & Enrollment Status',
            qLand: 'I hold cultivable farm land in my name',
            qTenant: 'I am a tenant or sharecropper farmer',
            qTax: 'I am an income tax payer',
            qBima: 'I want crop insurance coverage',
            qLoan: 'I need short-term crop credit (KCC)',
            qSolar: 'I am interested in solar irrigation pump support',
            qMandi: 'I sell crops at APMC / digital mandis',
          };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14532D]">
            {t.schemes.title}
          </h1>
          <p className="text-sm text-[#1F2937]/75 mt-1">{t.schemes.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowScreener((prev) => !prev)}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-2 shrink-0 transition-colors ${
            showScreener
              ? 'bg-[#14532D] text-white'
              : 'bg-[#FACC15] text-[#14532D] hover:bg-[#fde047]'
          }`}
        >
          <ClipboardCheck className="w-4 h-4" />
          <span>{labels.screenerBtn}</span>
        </button>
      </div>

      {/* Interactive Eligibility Questionnaire */}
      {showScreener && (
        <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#14532D] flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-[#22C55E]" />
            <span>{labels.screenerTitle}</span>
          </h2>

          <form onSubmit={(e) => void handleCheckEligibility(e)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
              {[
                { key: 'hasCultivableLand', text: labels.qLand },
                { key: 'isTenantOrSharecropper', text: labels.qTenant },
                { key: 'isIncomeTaxPayer', text: labels.qTax },
                { key: 'needsCropInsurance', text: labels.qBima },
                { key: 'needsCropLoan', text: labels.qLoan },
                { key: 'needsSolarPump', text: labels.qSolar },
                { key: 'usesApmcMandi', text: labels.qMandi },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-white/80 border border-[#14532D]/15 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={eligForm[item.key]}
                    onChange={(e) =>
                      setEligForm((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#14532D]"
                  />
                  <span className="text-xs sm:text-sm font-medium text-[#1F2937]">{item.text}</span>
                </label>
              ))}
            </div>

            <button
              type="submit"
              disabled={eligLoading}
              className="min-h-[44px] px-5 rounded-xl bg-[#14532D] text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-[#14532D]/90"
            >
              {eligLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{labels.runEligBtn}</span>
            </button>
          </form>

          {eligResult && (
            <div className="pt-3 border-t border-[#14532D]/10 space-y-3">
              <p className="text-xs font-medium text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2">
                {eligResult.verificationNote}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(eligResult.matches || []).map((match) => (
                  <button
                    key={match.id}
                    type="button"
                    onClick={() => setSelectedScheme(match)}
                    className="text-left rounded-2xl bg-white border border-[#14532D]/15 p-4 hover:border-[#14532D] transition-colors space-y-1"
                  >
                    <p className="font-display font-bold text-sm text-[#14532D]">
                      {match.shortName} · <span className="font-normal text-xs">{match.officialDomain}</span>
                    </p>
                    <p className="text-xs text-[#1F2937]/80">{match.matchReason}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Voice / Text Scheme Q&A Bar */}
      <section className="glass-panel rounded-3xl p-5 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void askAi(question);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t.schemes.askVoicePlaceholder}
            className="flex-1 min-h-[48px] px-4 rounded-xl border border-[#14532D]/20 glass-input text-sm focus:outline-2 focus:outline-[#14532D]"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void handleVoiceToggle()}
              className={`min-h-[48px] px-4 rounded-xl font-semibold text-sm inline-flex items-center gap-2 ${
                recording
                  ? 'bg-[#22C55E] text-[#14532D]'
                  : 'bg-[#FACC15] text-[#14532D] hover:bg-[#fde047]'
              }`}
            >
              {recording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{recording ? t.stopAudio : 'Voice'}</span>
            </button>
            <button
              type="submit"
              disabled={!question.trim() || loadingAi}
              className="min-h-[48px] px-5 rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#14532D]/90 disabled:opacity-45 whitespace-nowrap"
            >
              {loadingAi ? <Loader2 className="w-4 h-4 animate-spin" /> : t.schemes.askBtn}
            </button>
          </div>
        </form>

        {error && <p className="text-sm text-red-700">{error}</p>}

        {aiAnswer && (
          <div className="rounded-2xl bg-[#F8FAF0] border border-[#14532D]/20 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#14532D]">{t.schemes.aiExplanationLabel}</span>
              <button
                type="button"
                onClick={() => onSpeakText(aiAnswer)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] hover:underline min-h-[32px]"
              >
                <Volume2 className="w-4 h-4" />
                {t.replayAudio}
              </button>
            </div>
            <p className="text-sm leading-relaxed text-[#1F2937] whitespace-pre-wrap">{aiAnswer}</p>
            {aiSources.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-2 border-t border-[#14532D]/10">
                {aiSources.map((src) => (
                  <a
                    key={src.uri}
                    href={src.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] underline"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span className="max-w-[220px] truncate">{src.title}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Schemes Master-Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#1F2937]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.schemes.searchPlaceholder}
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#14532D]/20 bg-white text-sm"
            />
          </div>

          <div className="space-y-2.5">
            {schemes.map((scheme) => {
              const active = selectedScheme?.id === scheme.id;
              return (
                <button
                  key={scheme.id}
                  type="button"
                  onClick={() => setSelectedScheme(scheme)}
                  className={`w-full text-left rounded-2xl p-4 border transition-colors ${
                    active
                      ? 'bg-[#14532D] text-white border-[#14532D]'
                      : 'bg-white text-[#1F2937] border-[#14532D]/15 hover:border-[#14532D]/45'
                  }`}
                >
                  <p className="font-display font-bold text-base">{scheme.shortName}</p>
                  <p
                    className={`text-xs mt-1 ${
                      active ? 'text-white/80' : 'text-[#1F2937]/65'
                    }`}
                  >
                    {scheme.name} · {scheme.officialDomain}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {selectedScheme && (
          <section className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#14532D]/10 pb-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D]">
                  <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
                  <span>{t.schemes.verifiedLabel}</span>
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#14532D]">
                  {selectedScheme.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onSpeakText(selectedScheme.verifiedSummary[language])}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#F8FAF0] border border-[#14532D]/20 text-xs font-bold text-[#14532D] inline-flex items-center gap-1.5"
              >
                <Volume2 className="w-4 h-4" />
                {t.replayAudio}
              </button>
            </div>

            <p className="text-sm sm:text-base text-[#1F2937] leading-relaxed">
              {selectedScheme.verifiedSummary[language]}
            </p>

            {selectedScheme.deadlineStatus && (
              <div className="rounded-2xl bg-[#F8FAF0] border border-[#14532D]/15 p-3.5 flex items-start gap-2.5">
                <CalendarClock className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" />
                <div className="text-xs text-[#1F2937]/85">
                  <p className="font-bold text-[#14532D]">{labels.deadlineTitle}</p>
                  <p className="mt-0.5">{selectedScheme.deadlineStatus[language]}</p>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#14532D] mb-2">{t.schemes.eligibility}</h3>
                <ul className="space-y-1.5 text-sm text-[#1F2937]/85">
                  {selectedScheme.eligibility[language].map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#14532D] mb-2">{t.schemes.benefits}</h3>
                <ul className="space-y-1.5 text-sm text-[#1F2937]/85 list-disc pl-5">
                  {selectedScheme.benefits[language].map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#14532D] mb-2">{t.schemes.documents}</h3>
                <p className="text-sm text-[#1F2937]/85">
                  {selectedScheme.documents[language].join(' · ')}
                </p>
              </div>

              {selectedScheme.applicationSteps && (
                <div>
                  <h3 className="text-sm font-bold text-[#14532D] mb-2">{labels.stepsTitle}</h3>
                  <ol className="space-y-1.5 text-sm text-[#1F2937]/85 list-decimal pl-5">
                    {selectedScheme.applicationSteps[language].map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-[#14532D]/10 flex flex-wrap gap-3">
              <a
                href={selectedScheme.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#14532D] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#14532D]/90"
              >
                <span>{t.schemes.officialPortal}</span>
                <ExternalLink className="w-4 h-4 text-[#FACC15]" />
              </a>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
