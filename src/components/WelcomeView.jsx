import { useState } from 'react';
import {
  ArrowRight,
  BellRing,
  Calculator,
  Check,
  CloudSun,
  Compass,
  Droplets,
  FlaskConical,
  Globe,
  Landmark,
  Leaf,
  Mic,
  Satellite,
  Search,
  Sparkles,
  Sprout,
  TrendingUp,
  Users,
  Volume2,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { AmbientAgriBackground } from './AmbientAgriBackground';
import { InteractiveCursor } from './InteractiveCursor';
import { RevealBlock, TiltGlassCard, VoiceWaveform } from './MotionPrimitives';

const LANGUAGE_OPTIONS = [
  {
    code: 'te',
    nativeTitle: 'తెలుగు',
    englishLabel: 'Telugu',
    sampleLine: 'నమస్కారం! మీ పొలం గురించి తెలుగులో అడగండి.',
  },
  {
    code: 'hi',
    nativeTitle: 'हिंदी',
    englishLabel: 'Hindi',
    sampleLine: 'नमस्ते! अपने खेत के बारे में हिंदी में पूछें।',
  },
  {
    code: 'en',
    nativeTitle: 'English',
    englishLabel: 'English',
    sampleLine: 'Namaste! Ask anything about your crops by voice.',
  },
];

export function WelcomeView({
  language,
  onSelectLanguage,
  onGetStarted,
  onStartTalking,
  onQuickStartQuery,
  onSpeakSampleGreeting,
  onOpenDemoModal,
}) {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const [heroQuery, setHeroQuery] = useState('');
  const [micPreviewActive, setMicPreviewActive] = useState(false);

  const heroCopy =
    language === 'te'
      ? {
          nativeSub: 'తెలుగు, హిందీ మరియు ఇంగ్లీష్‌లో మాట్లాడి పంటలు, నీటిపారుదల, వాతావరణం, మార్కెట్ ధరలు తెలుసుకోండి.',
          startTalking: 'మాట్లాడటం ప్రారంభించండి',
          exploreFeatures: 'ఫీచర్లు చూడండి',
          demoModeBtn: 'డెమో మోడ్ ప్రయత్నించండి',
          searchPlaceholder: 'ఉదా: వరి పంటలో ఆకు మచ్చలకు ఏమి చేయాలి?',
          askNow: 'అడగండి',
          liveVoiceDemo: 'వాయిస్ ప్రివ్యూ వినండి',
          featuresHeading: 'రైతుల కోసం AI వ్యవసాయ వేదిక',
          featuresSub: 'సరళమైన వాయిస్ సహాయం నుండి శాటిలైట్ పొలం పర్యవేక్షణ వరకు ప్రతి దశలో సహాయం.',
        }
      : language === 'hi'
        ? {
            nativeSub: 'तेलुगु, हिंदी और अंग्रेजी में बोलकर फसल, सिंचाई, मौसम, मंडी भाव और योजना सलाह पाएं।',
            startTalking: 'बोलना शुरू करें',
            exploreFeatures: 'सुविधाएं देखें',
            demoModeBtn: 'डेमो मोड देखें',
            searchPlaceholder: 'उदा: धान के पत्तों पर पीले धब्बे क्यों पड़ रहे हैं?',
            askNow: 'पूछें',
            liveVoiceDemo: 'आवाज़ सुनें',
            featuresHeading: 'किसानों के लिए संपूर्ण AI कृषि सहायक',
            featuresSub: 'आवाज़ से सवाल पूछने से लेकर सैटेलाइट खेत निगरानी और लाभ गणना तक हर सुविधा।',
          }
        : {
            nativeSub: 'Speak naturally in Telugu, Hindi, or English for instant crop intelligence, irrigation schedules, weather alerts, mandi prices, and farm profit clarity.',
            startTalking: 'Start Talking',
            exploreFeatures: 'Explore Features',
            demoModeBtn: 'Try Demo Mode',
            searchPlaceholder: 'Ask by text or voice: e.g., Tomato leaf curl remedy...',
            askNow: 'Ask AI',
            liveVoiceDemo: 'Preview Voice Assistant',
            featuresHeading: 'Built for Every Season on Your Farm',
            featuresSub: 'Real-time agricultural intelligence powered by voice, local forecasts, satellite boundaries, and verified portals.',
          };

  const featureCards = [
    {
      icon: Mic,
      title: t.nav.voice,
      desc:
        language === 'te'
          ? 'తెలుగు, హిందీ, ఇంగ్లీష్‌లో మాట్లాడి స్పష్టమైన ఆడియో సమాధానాలు పొందండి.'
          : language === 'hi'
            ? 'तेलुगु, हिंदी और अंग्रेजी में बोलकर सहज ऑडियो जवाब पाएं।'
            : 'Context-aware agricultural agent with follow-up intelligence, voice STT/TTS, and photo upload.',
    },
    {
      icon: Leaf,
      title: t.nav['crop-doctor'],
      desc:
        language === 'te'
          ? 'ఆకు ఫోటో అప్‌లోడ్ చేసి వ్యాధి లక్షణాలు, జాగ్రత్తలు మరియు ఆరోగ్య చరిత్ర చూడండి.'
          : language === 'hi'
            ? 'पत्ती की फोटो से संभावित रोग लक्षण, सुरक्षित उपाय और स्वास्थ्य इतिहास देखें।'
            : 'Upload crop leaf photos for symptom analysis, confidence indicators, KVK advice, and health history.',
    },
    {
      icon: FlaskConical,
      title: t.nav['soil-crop'],
      desc:
        language === 'te'
          ? 'నేల రకం, నీటి వనరులు మరియు సాయిల్ హెల్త్ కార్డు ఆధారంగా పంట సిఫార్సులు.'
          : language === 'hi'
            ? 'मिट्टी प्रकार, सिंचाई और सॉइल हेल्थ कार्ड के अनुसार फसल सुझाव।'
            : 'AI crop planning with duration, water needs, risks, and Soil Health Card report analysis.',
    },
    {
      icon: Droplets,
      title: t.nav.irrigation,
      desc:
        language === 'te'
          ? 'వర్షపు అంచనా & మీ పొలం తేమ ఆధారంగా 5 రోజుల నీటిపారుదల షెడ్యూల్.'
          : language === 'hi'
            ? 'बारिश के पूर्वानुमान और मिट्टी की नमी के आधार पर 5 दिन का सिंचाई शेड्यूल।'
            : 'Weather-integrated 5-day irrigation schedule and water estimation from your manual field check.',
    },
    {
      icon: CloudSun,
      title: t.nav.weather,
      desc:
        language === 'te'
          ? 'మీ పంటలకు హానికరమైన వేడి లేదా భారీ వర్షం వస్తే ముందుగానే హెచ్చరికలు.'
          : language === 'hi'
            ? 'तेज गर्मी या भारी बारिश से पहले फसल-विशिष्ट मौसम चेतावनी।'
            : 'Open-Meteo live forecasts paired with crop-specific extreme heat and rainfall alerts.',
    },
    {
      icon: TrendingUp,
      title: t.nav.market,
      desc:
        language === 'te'
          ? 'Agmarknet & e-NAM మూలాల నుండి ధృవీకరించిన మార్కెట్ ధరల సమాచారం.'
          : language === 'hi'
            ? 'Agmarknet और e-NAM से सत्यापित मंडी भाव और तुलना।'
            : 'Compare Agmarknet / e-NAM mandi prices by crop and district with verified timestamps.',
    },
    {
      icon: Satellite,
      title: t.nav.satellite,
      desc:
        language === 'te'
          ? 'ఇంటరాక్టివ్ మ్యాప్‌లో పొలం సరిహద్దు గీయండి మరియు వాతావరణ తేమ పోలిక చూడండి.'
          : language === 'hi'
            ? 'इंटरैक्टिव मैप पर खेत की सीमा चिह्नित करें और नमी रुझान देखें।'
            : 'Map farm plot boundaries on satellite imagery with area calculation and moisture trend charts.',
    },
    {
      icon: Landmark,
      title: t.nav.schemes,
      desc:
        language === 'te'
          ? 'PM-KISAN, PMFBY, KCC అర్హత పరీక్ష, పత్రాలు మరియు దరఖాస్తు దశలు.'
          : language === 'hi'
            ? 'PM-KISAN, PMFBY व KCC की पात्रता जांच, दस्तावेज़ और आवेदन चरण।'
            : 'Interactive eligibility questionnaire, document checklists, step-by-step guides, and .gov.in links.',
    },
    {
      icon: Calculator,
      title: t.nav.profit,
      desc:
        language === 'te'
          ? 'విత్తనాలు, ఎరువులు, కూలీ ఖర్చుల ఆధారంగా బ్రేక్-ఈవెన్ మరియు ఆదాయ అంచనాలు.'
          : language === 'hi'
            ? 'बीज, खाद, मजदूरी लागत के आधार पर ब्रेक-ईवन और आय अनुमान।'
            : 'Input cost breakdown, break-even price/yield calculator, and Conservative/Expected/Optimistic scenarios.',
    },
    {
      icon: Users,
      title: t.nav.community,
      desc:
        language === 'te'
          ? 'పంట మరియు ప్రాంతం వారీగా ఇతర రైతులతో అనుభవాలు & ప్రశ్నలు పంచుకోండి.'
          : language === 'hi'
            ? 'फसल और क्षेत्र के अनुसार अन्य किसानों के साथ अनुभव साझा करें।'
            : 'Ask farming questions, share field tips, filter by crop/region, and collaborate with fellow farmers.',
    },
  ];

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const clean = heroQuery.trim();
    if (!clean) return;
    if (onQuickStartQuery) {
      onQuickStartQuery(clean);
    } else {
      onGetStarted();
    }
  };

  return (
    <div className="relative min-h-screen bg-[#F4FAF5] text-[#1F2937] flex flex-col overflow-x-hidden">
      <AmbientAgriBackground />
      <InteractiveCursor />

      <header className="sticky top-0 z-30 px-4 sm:px-8 pt-3">
        <div className="max-w-6xl mx-auto glass-nav border border-[#14532D]/12 rounded-2xl px-4 sm:px-6 h-14 flex items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#14532D] text-[#FACC15] flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5" />
            </div>
            <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#14532D] whitespace-nowrap">
              RythuVoice AI
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:inline-flex p-1 rounded-xl bg-white/70 border border-[#14532D]/12">
              {['te', 'hi', 'en'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onSelectLanguage(code)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    language === code
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#1F2937]/75 hover:text-[#14532D]'
                  }`}
                >
                  {code === 'te' ? 'తెలుగు' : code === 'hi' ? 'हिंदी' : 'English'}
                </button>
              ))}
            </div>
            {onOpenDemoModal && (
              <button
                type="button"
                onClick={onOpenDemoModal}
                className="hidden md:inline-flex min-h-[38px] px-3.5 rounded-xl bg-[#FACC15] hover:bg-[#fde047] text-[#14532D] text-xs font-bold items-center gap-1.5 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{heroCopy.demoModeBtn}</span>
              </button>
            )}
            <button
              type="button"
              data-magnetic="true"
              onClick={onGetStarted}
              className="min-h-[38px] px-4 rounded-xl bg-[#14532D] hover:bg-[#14532D]/90 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>{t.nav.dashboard}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#FACC15]" />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 lg:py-12 space-y-16">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <p className="text-sm font-bold tracking-wide text-[#14532D] uppercase">
                {t.tagline}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-[#14532D] leading-[1.08]">
                Your Farm. Your Language. Your Voice.
              </h1>
              <p className="text-base sm:text-lg text-[#1F2937]/80 leading-relaxed max-w-2xl">
                {heroCopy.nativeSub}
              </p>
            </div>

            <form
              onSubmit={handleHeroSearch}
              className="glass-panel rounded-2xl p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl"
            >
              <div className="flex-1 flex items-center gap-2.5 px-3">
                <Search className="w-4 h-4 text-[#14532D]/60 shrink-0" />
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder={heroCopy.searchPlaceholder}
                  aria-label={heroCopy.searchPlaceholder}
                  className="w-full min-h-[42px] bg-transparent text-sm text-[#1F2937] placeholder:text-[#1F2937]/50 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                data-magnetic="true"
                className="min-h-[42px] px-5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-[#14532D] hover:text-white text-sm font-bold transition-colors whitespace-nowrap shrink-0"
              >
                {heroCopy.askNow}
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-magnetic="true"
                onClick={onStartTalking || onGetStarted}
                className="min-h-[54px] px-7 py-3.5 rounded-2xl bg-[#14532D] hover:bg-[#14532D]/92 text-white font-display font-bold text-base inline-flex items-center gap-3 shadow-lg shadow-[#14532D]/20 transition-transform active:scale-[0.98]"
              >
                <Mic className="w-5 h-5 text-[#FACC15]" />
                <span>{heroCopy.startTalking}</span>
              </button>

              <a
                href="#explore-features"
                data-magnetic="true"
                className="min-h-[54px] px-6 py-3.5 rounded-2xl glass-panel hover:bg-white text-[#14532D] font-display font-bold text-base inline-flex items-center gap-2 transition-colors"
              >
                <Compass className="w-5 h-5 text-[#22C55E]" />
                <span>{heroCopy.exploreFeatures}</span>
              </a>

              {onOpenDemoModal && (
                <button
                  type="button"
                  onClick={onOpenDemoModal}
                  className="md:hidden min-h-[54px] px-5 py-3.5 rounded-2xl bg-[#FACC15] text-[#14532D] font-display font-bold text-sm inline-flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{heroCopy.demoModeBtn}</span>
                </button>
              )}
            </div>

            <div className="glass-panel rounded-2xl p-3.5 max-w-xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setMicPreviewActive((prev) => !prev);
                    onSpeakSampleGreeting(language);
                  }}
                  aria-label={heroCopy.liveVoiceDemo}
                  className={`relative w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 ${
                    micPreviewActive
                      ? 'bg-[#22C55E] text-[#14532D] shadow-md shadow-[#22C55E]/40'
                      : 'bg-[#14532D] text-[#FACC15]'
                  }`}
                >
                  {micPreviewActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[#22C55E]/40 animate-ping"
                    />
                  )}
                  <Mic className="w-5 h-5 relative z-10" />
                </button>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#14532D] truncate">
                    {heroCopy.liveVoiceDemo}
                  </p>
                  <p className="text-xs text-[#1F2937]/70 truncate">
                    {LANGUAGE_OPTIONS.find((l) => l.code === language)?.sampleLine}
                  </p>
                </div>
              </div>
              <VoiceWaveform active={micPreviewActive} accent="emerald" />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="relative rounded-3xl overflow-hidden border border-[#14532D]/15 shadow-xl aspect-[16/9]">
              <img
                src="/src/assets/images/hero_indian_farmland_1796009774672.jpg"
                alt="Lush sunlit green Indian farmland with chili and paddy fields"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#14532D]/85 via-[#14532D]/15 to-transparent flex items-end justify-between p-4">
                <div className="text-white text-xs sm:text-sm font-semibold flex items-center gap-2">
                  <span>తెలుగు</span>
                  <span aria-hidden="true">·</span>
                  <span>हिंदी</span>
                  <span aria-hidden="true">·</span>
                  <span>English</span>
                </div>
                <BellRing className="w-4 h-4 text-[#FACC15]" />
              </div>
            </div>

            <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#14532D]">
                    {t.selectLanguageTitle}
                  </h2>
                  <p className="text-xs text-[#1F2937]/70 mt-0.5">{t.selectLanguageSubtitle}</p>
                </div>
                <Globe className="w-5 h-5 text-[#14532D]/70 shrink-0" />
              </div>

              <div className="space-y-2.5" role="radiogroup" aria-label="Preferred Language">
                {LANGUAGE_OPTIONS.map((opt) => {
                  const selected = language === opt.code;
                  return (
                    <div
                      key={opt.code}
                      className={`rounded-2xl border transition-all p-3.5 flex items-center justify-between gap-3 ${
                        selected
                          ? 'border-[#14532D] bg-[#DCFCE7]/55'
                          : 'border-[#14532D]/12 bg-white/60 hover:border-[#22C55E]/50'
                      }`}
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => onSelectLanguage(opt.code)}
                        className="flex-1 text-left flex items-center gap-3 min-h-[44px] rounded-xl"
                      >
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                            selected
                              ? 'bg-[#14532D] border-[#14532D] text-white'
                              : 'bg-white border-[#14532D]/30 text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-baseline gap-2">
                            <span className="text-lg font-bold text-[#14532D]">
                              {opt.nativeTitle}
                            </span>
                            <span className="text-xs font-medium text-[#1F2937]/65">
                              {opt.englishLabel}
                            </span>
                          </div>
                          <p className="text-xs text-[#1F2937]/75 truncate">{opt.sampleLine}</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onSelectLanguage(opt.code);
                          onSpeakSampleGreeting(opt.code);
                        }}
                        aria-label={`Listen greeting in ${opt.englishLabel}`}
                        className="min-w-[42px] min-h-[42px] rounded-xl border border-[#14532D]/15 bg-white/80 hover:bg-[#FACC15]/30 text-[#14532D] flex items-center justify-center shrink-0"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                data-magnetic="true"
                onClick={onGetStarted}
                className="w-full min-h-[50px] rounded-2xl bg-[#14532D] hover:bg-[#14532D]/90 text-white font-display font-bold text-base px-5 py-3 flex items-center justify-center gap-2.5 transition-transform active:scale-[0.99]"
              >
                <span>{t.getStarted}</span>
                <ArrowRight className="w-5 h-5 text-[#FACC15]" />
              </button>
            </div>
          </div>
        </section>

        <section id="explore-features" className="space-y-6 pt-4">
          <RevealBlock className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#14532D]">
              {heroCopy.featuresHeading}
            </h2>
            <p className="text-sm sm:text-base text-[#1F2937]/75">{heroCopy.featuresSub}</p>
          </RevealBlock>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {featureCards.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <RevealBlock key={feat.title} delay={idx * 0.04}>
                  <TiltGlassCard className="rounded-3xl p-6 h-full flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="w-11 h-11 rounded-2xl bg-[#DCFCE7] border border-[#22C55E]/30 text-[#14532D] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#14532D]">
                        {feat.title}
                      </h3>
                      <p className="text-sm text-[#1F2937]/80 leading-relaxed">{feat.desc}</p>
                    </div>
                  </TiltGlassCard>
                </RevealBlock>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
