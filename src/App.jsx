import { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  Calculator,
  CloudSun,
  Droplets,
  FlaskConical,
  History,
  Home,
  Landmark,
  Leaf,
  Menu,
  Mic,
  Presentation,
  Satellite,
  Settings,
  Sprout,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { AmbientAgriBackground } from './components/AmbientAgriBackground';
import { CommunityView } from './components/CommunityView';
import { CropDoctorView } from './components/CropDoctorView';
import { CropSoilAdvisorView } from './components/CropSoilAdvisorView';
import { DashboardView } from './components/DashboardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HackathonDemoModal } from './components/HackathonDemoModal';
import { HistoryView } from './components/HistoryView';
import { InteractiveCursor } from './components/InteractiveCursor';
import { IrrigationAdvisorView } from './components/IrrigationAdvisorView';
import { MarketPricesView } from './components/MarketPricesView';
import { PageTransition } from './components/MotionPrimitives';
import { MyFarmView } from './components/MyFarmView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProfitAnalyzerView } from './components/ProfitAnalyzerView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RemindersView } from './components/RemindersView';
import { SatelliteFarmView } from './components/SatelliteFarmView';
import { SchemesView } from './components/SchemesView';
import { SettingsView } from './components/SettingsView';
import { VoiceAssistantView } from './components/VoiceAssistantView';
import { WeatherAlertsPanel } from './components/WeatherAlertsPanel';
import { WeatherView } from './components/WeatherView';
import { WelcomeView } from './components/WelcomeView';
import { DEMO_TELUGU_CONVERSATION } from './data/demoData';
import { useFarmData } from './hooks/useFarmData';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useVoiceAssistant } from './hooks/useVoiceAssistant';
import { useWeatherAlerts } from './hooks/useWeatherAlerts';
import { TRANSLATIONS } from './i18n/translations';

const SAMPLE_GREETINGS = {
  te: 'నమస్కారం! నేను రైతువాయిస్. మీ పొలం, పంటలు, వాతావరణం లేదా మార్కెట్ ధరల గురించి తెలుగులో అడగండి.',
  hi: 'नमस्ते! मैं RythuVoice हूँ। अपनी फसल, मौसम, मंडी भाव या सरकारी योजनाओं के बारे में हिंदी में पूछें।',
  en: 'Namaste! I am RythuVoice. Tap the microphone and ask me about your crops, weather, market prices, or schemes.',
};

function RythuVoiceApp() {
  const farm = useFarmData();
  const isOnline = useOnlineStatus();
  const voice = useVoiceAssistant(farm.language, farm.profile.voiceAutoPlay !== false);

  const [currentPage, setCurrentPage] = useState(() =>
    farm.hasSelectedLanguage ? 'dashboard' : 'welcome'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Active conversation state
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);

  // Live weather state
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState(null);
  const [alertsPanelOpen, setAlertsPanelOpen] = useState(false);

  // Hackathon Demo modal & triggers
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoCropTrigger, setDemoCropTrigger] = useState(0);

  const weatherAlerts = useWeatherAlerts(farm.crops, weather, farm.language);

  const t = TRANSLATIONS[farm.language] || TRANSLATIONS.en;

  const fetchWeatherByLocation = useCallback(
    async (loc) => {
      setWeatherLoading(true);
      setWeatherError(null);
      try {
        const resp = await fetch(
          `/api/weather?location=${encodeURIComponent(loc)}&lang=${farm.language}`
        );
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Weather unavailable');
        setWeather(data);
      } catch (err) {
        setWeatherError(err instanceof Error ? err.message : 'Unable to load weather.');
      } finally {
        setWeatherLoading(false);
      }
    },
    [farm.language]
  );

  const fetchWeatherByCoords = useCallback(
    async (lat, lon) => {
      setWeatherLoading(true);
      setWeatherError(null);
      try {
        const resp = await fetch(`/api/weather?lat=${lat}&lon=${lon}&lang=${farm.language}`);
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Weather unavailable');
        setWeather(data);
      } catch (err) {
        setWeatherError(err instanceof Error ? err.message : 'Unable to load weather.');
      } finally {
        setWeatherLoading(false);
      }
    },
    [farm.language]
  );

  useEffect(() => {
    const defaultLoc = farm.profile.village || farm.profile.district || 'Vijayawada';
    void fetchWeatherByLocation(defaultLoc);
  }, [farm.language, farm.profile.village, farm.profile.district, fetchWeatherByLocation]);

  const sendAssistantQuery = useCallback(
    async (queryText, attachment) => {
      const trimmed = (queryText || '').trim();
      if (!trimmed && !attachment) return;

      if (!isOnline) {
        setCurrentPage('voice');
        voice.setVoiceError(
          farm.language === 'te'
            ? 'ఇంటర్నెట్ అందుబాటులో లేదు. మీరు పాత సంభాషణలను చరిత్రలో చూడవచ్చు, కానీ కొత్త AI సమాధానాల కోసం నెట్‌వర్క్ అవసరం.'
            : farm.language === 'hi'
              ? 'अभी इंटरनेट उपलब्ध नहीं है। आप इतिहास में पिछली बातचीत देख सकते हैं, लेकिन नए AI जवाब के लिए नेटवर्क ज़रूरी है।'
              : 'You are currently offline. You can read previous cached chats in History, while new AI replies require a connection.'
        );
        return;
      }

      const userMsg = {
        id: `u_${Date.now()}`,
        role: 'user',
        text: trimmed || 'Crop photo question',
        language: farm.language,
        imagePreview: attachment?.imagePreview,
        createdAt: new Date().toISOString(),
      };

      const updatedMessages = [...messages, userMsg];
      setMessages(updatedMessages);
      setCurrentPage('voice');
      voice.setVoiceState('processing');
      voice.setVoiceError(null);

      try {
        const resp = await fetch('/api/assistant/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            language: farm.language,
            imageBase64: attachment?.imageBase64,
            imageMimeType: attachment?.imageMimeType,
            history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
            farmContext: {
              village: farm.profile.village,
              district: farm.profile.district,
              state: farm.profile.state,
              soilType: farm.profile.soilType,
              farmSizeAcres: farm.profile.farmSizeAcres,
              irrigationMethod: farm.profile.irrigationMethod,
              crops: farm.crops.map((c) => c.cropName),
            },
          }),
        });
        const data = await resp.json();
        if (!resp.ok) {
          throw new Error(data.error || 'Assistant failed to respond.');
        }

        const assistantMsg = {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: String(data.reply || ''),
          language: farm.language,
          intent: typeof data.intent === 'string' ? data.intent : 'general',
          sources: Array.isArray(data.sources) ? data.sources : [],
          createdAt: new Date().toISOString(),
        };

        setMessages([...updatedMessages, assistantMsg]);
        const newConvId = await farm.saveConversationExchange(activeConvId, userMsg, assistantMsg);
        setActiveConvId(newConvId);

        voice.setVoiceState('idle');
        await voice.speakText(assistantMsg.text);
      } catch (err) {
        voice.setVoiceState('idle');
        voice.setVoiceError(
          err instanceof Error ? err.message : 'Network error. Please try again.'
        );
      }
    },
    [activeConvId, farm, isOnline, messages, voice]
  );

  const handleMainMicTap = useCallback(async () => {
    if (voice.voiceState === 'listening') {
      const transcript = await voice.stopListeningAndTranscribe();
      if (transcript) {
        await sendAssistantQuery(transcript);
      }
      return;
    }
    if (voice.voiceState === 'speaking') {
      voice.stopPlayback();
      return;
    }
    if (voice.voiceState === 'idle') {
      setCurrentPage('voice');
      await voice.startListening();
    }
  }, [sendAssistantQuery, voice]);

  const handleContinueConversation = useCallback(
    async (convId) => {
      const loaded = await farm.loadConversationMessages(convId);
      setActiveConvId(convId);
      setMessages(loaded);
      setCurrentPage('voice');
    },
    [farm]
  );

  const handleGetStarted = async () => {
    await farm.selectLanguage(farm.language);
    setCurrentPage('dashboard');
    void voice.speakText(SAMPLE_GREETINGS[farm.language], true);
  };

  // Hackathon Demo launchers
  const handleActivateFullDemo = () => {
    farm.activateDemoMode();
    setCurrentPage('dashboard');
  };

  const handleDemoVoice = () => {
    farm.activateDemoMode();
    void farm.selectLanguage('te');
    setActiveConvId(DEMO_TELUGU_CONVERSATION.conv.id);
    setMessages(DEMO_TELUGU_CONVERSATION.messages);
    setCurrentPage('voice');
  };

  const handleDemoCropDoctor = () => {
    farm.activateDemoMode();
    setCurrentPage('crop-doctor');
    setDemoCropTrigger((c) => c + 1);
  };

  const handleDemoWeather = () => {
    farm.activateDemoMode();
    void fetchWeatherByLocation('Mangalagiri, Guntur');
    setCurrentPage('weather');
  };

  const handleDemoCropPlan = () => {
    farm.activateDemoMode();
    setCurrentPage('soil-crop');
  };

  const handleDemoProfit = () => {
    farm.activateDemoMode();
    setCurrentPage('profit');
  };

  const handleDemoMandi = () => {
    farm.activateDemoMode();
    setCurrentPage('market');
  };

  const navItems = [
    { id: 'dashboard', label: t.nav.dashboard, icon: Home },
    { id: 'voice', label: t.nav.voice, icon: Mic },
    { id: 'crop-doctor', label: t.nav['crop-doctor'], icon: Leaf },
    { id: 'soil-crop', label: t.nav['soil-crop'], icon: FlaskConical },
    { id: 'irrigation', label: t.nav.irrigation, icon: Droplets },
    { id: 'weather', label: t.nav.weather, icon: CloudSun },
    { id: 'market', label: t.nav.market, icon: TrendingUp },
    { id: 'satellite', label: t.nav.satellite, icon: Satellite },
    { id: 'schemes', label: t.nav.schemes, icon: Landmark },
    { id: 'profit', label: t.nav.profit, icon: Calculator },
    { id: 'community', label: t.nav.community, icon: Users },
    { id: 'my-farm', label: t.nav['my-farm'], icon: Sprout },
    { id: 'reminders', label: t.nav.reminders, icon: Bell },
    { id: 'history', label: t.nav.history, icon: History },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  const mobileBottomTabs = ['dashboard', 'voice', 'crop-doctor', 'market', 'my-farm'];

  return (
    <>
      {currentPage === 'welcome' ? (
        <WelcomeView
          language={farm.language}
          onSelectLanguage={(lang) => {
            void farm.selectLanguage(lang);
          }}
          onGetStarted={() => {
            void handleGetStarted();
          }}
          onStartTalking={() => {
            void farm.selectLanguage(farm.language);
            setCurrentPage('voice');
            void voice.startListening();
          }}
          onQuickStartQuery={(query) => {
            void farm.selectLanguage(farm.language);
            void sendAssistantQuery(query);
          }}
          onSpeakSampleGreeting={(lang) => {
            void fetch('/api/speech/tts', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ text: SAMPLE_GREETINGS[lang], language: lang }),
            })
              .then((r) => r.json())
              .then((d) => {
                if (d.audioBase64) {
                  const audio = new Audio(`data:audio/wav;base64,${d.audioBase64}`);
                  void audio.play();
                }
              })
              .catch(() => {
                // Silent fallback
              });
          }}
          onOpenDemoModal={() => setDemoModalOpen(true)}
        />
      ) : (
        <div className="relative min-h-screen bg-[#F4FAF5] text-[#1F2937] flex flex-col lg:flex-row">
          <AmbientAgriBackground />
          <InteractiveCursor />

          {/* Desktop Sidebar */}
          <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 glass-nav border-r border-[#14532D]/12 z-30">
            <div className="p-5 border-b border-[#14532D]/10 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentPage('dashboard')}
                className="flex items-center gap-2.5 text-left"
              >
                <div className="w-9 h-9 rounded-xl bg-[#14532D] text-[#FACC15] flex items-center justify-center shrink-0">
                  <Sprout className="w-5 h-5" />
                </div>
                <span className="font-display text-xl font-bold text-[#14532D] whitespace-nowrap">
                  RythuVoice
                </span>
              </button>
            </div>

            <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Main Navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentPage(item.id)}
                    className={`w-full min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-3 transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#14532D] text-white'
                        : 'text-[#1F2937]/80 hover:bg-[#14532D]/5 hover:text-[#14532D]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#FACC15]' : ''}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-[#14532D]/10 space-y-2">
              <div className="grid grid-cols-3 gap-1 bg-[#F8FAF0] p-1 rounded-xl border border-[#14532D]/10">
                {['te', 'hi', 'en'].map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => void farm.selectLanguage(code)}
                    className={`py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      farm.language === code ? 'bg-[#14532D] text-white' : 'text-[#1F2937]/75'
                    }`}
                  >
                    {code === 'te' ? 'తెలుగు' : code === 'hi' ? 'हिंदी' : 'EN'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setCurrentPage('welcome')}
                className="w-full text-xs font-medium text-[#14532D]/80 hover:underline py-1"
              >
                {t.nav.welcome}
              </button>
              <PWAInstallButton language={farm.language} variant="sidebar" />
            </div>
          </aside>

          {/* Main Content Area */}
          <div className="relative z-10 flex-1 lg:pl-64 flex flex-col min-h-screen pb-20 lg:pb-8">
            {/* Persistent Demonstration Mode Banner */}
            {farm.isDemoMode && (
              <div className="bg-[#FACC15] text-[#14532D] px-4 sm:px-8 py-2 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2 border-b border-[#14532D]/20">
                <div className="flex items-center gap-2">
                  <Presentation className="w-4 h-4 shrink-0" />
                  <span>
                    Demonstration Data Active — Sample Guntur farm profile, crops, reminders &amp; preset active.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={farm.exitDemoMode}
                  className="px-3 py-1 rounded-lg bg-[#14532D] text-white text-xs font-bold hover:bg-[#14532D]/90 whitespace-nowrap"
                >
                  Exit Demo Mode
                </button>
              </div>
            )}

            {/* Top Bar */}
            <header className="sticky top-0 z-20 h-14 glass-nav border-b border-[#14532D]/10 px-4 sm:px-8 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open menu"
                  className="lg:hidden min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center text-[#14532D]"
                >
                  <Menu className="w-6 h-6" />
                </button>
                <span className="font-display font-bold text-lg text-[#14532D] whitespace-nowrap truncate">
                  {t.nav[currentPage] || 'RythuVoice'}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setDemoModalOpen(true)}
                  aria-label="Hackathon Demo Mode"
                  className="min-h-[40px] px-3 rounded-xl border border-[#14532D]/20 bg-[#FACC15]/30 text-[#14532D] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#FACC15]/50 whitespace-nowrap"
                >
                  <Presentation className="w-4 h-4" />
                  <span className="hidden sm:inline">Demo</span>
                </button>
                <PWAInstallButton language={farm.language} variant="header" />
                <button
                  type="button"
                  onClick={() => setAlertsPanelOpen(true)}
                  aria-label="Crop weather alerts"
                  className={`relative min-h-[40px] min-w-[40px] px-2.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                    weatherAlerts.highSeverityCount > 0
                      ? 'border-red-300 bg-red-50/90 text-red-800 hover:bg-red-100'
                      : weatherAlerts.activeAlerts.length > 0
                        ? 'border-[#FACC15] bg-[#FACC15]/25 text-[#14532D] hover:bg-[#FACC15]/35'
                        : 'border-[#14532D]/20 bg-white/80 text-[#14532D] hover:bg-white'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                  {weatherAlerts.activeAlerts.length > 0 && (
                    <span className="font-mono-num text-[11px] font-bold">
                      {weatherAlerts.activeAlerts.length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  data-magnetic="true"
                  onClick={() => void handleMainMicTap()}
                  className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#14532D] text-white text-xs font-bold inline-flex items-center gap-2 hover:bg-[#14532D]/90 whitespace-nowrap shrink-0"
                >
                  <Mic className="w-3.5 h-3.5 text-[#FACC15]" />
                  <span>{t.nav.voice}</span>
                </button>
              </div>
            </header>

            <OfflineIndicator language={farm.language} />

            {/* Page Viewport */}
            <main className="flex-1 px-4 sm:px-8 py-6">
              <PageTransition pageKey={currentPage}>
                {currentPage === 'dashboard' && (
                  <DashboardView
                    language={farm.language}
                    userName={farm.user?.displayName || farm.profile.displayName || undefined}
                    profile={farm.profile}
                    defaultLocation={farm.profile.village || farm.profile.district || 'Vijayawada'}
                    voiceState={voice.voiceState}
                    liveTranscript={voice.liveTranscript}
                    onMicTap={() => void handleMainMicTap()}
                    onNavigate={setCurrentPage}
                    onQuickPrompt={(prompt) => void sendAssistantQuery(prompt)}
                    onOpenDemoModal={() => setDemoModalOpen(true)}
                    weather={weather}
                    weatherLoading={weatherLoading}
                    crops={farm.crops}
                    reminders={farm.reminders}
                    conversations={farm.conversations}
                    expenses={farm.expenses}
                    weatherAlerts={weatherAlerts.activeAlerts}
                    onOpenAlerts={() => setAlertsPanelOpen(true)}
                    onSpeakAlert={(text) => void voice.speakText(text, true)}
                  />
                )}

                {currentPage === 'voice' && (
                  <VoiceAssistantView
                    language={farm.language}
                    profile={farm.profile}
                    onChangeLanguage={(lang) => void farm.selectLanguage(lang)}
                    messages={messages}
                    voiceState={voice.voiceState}
                    liveTranscript={voice.liveTranscript}
                    voiceError={voice.voiceError}
                    onMicTap={() => void handleMainMicTap()}
                    onSendText={(text, att) => void sendAssistantQuery(text, att)}
                    onStopAudio={voice.stopPlayback}
                    onReplayLast={voice.replayLast}
                    onSpeakMessage={(text) => void voice.speakText(text, true)}
                    onNewConversation={() => {
                      setActiveConvId(null);
                      setMessages([]);
                      voice.setLiveTranscript('');
                      voice.setVoiceError(null);
                    }}
                  />
                )}

                {currentPage === 'crop-doctor' && (
                  <CropDoctorView
                    language={farm.language}
                    voiceState={voice.voiceState}
                    diagnoses={farm.diagnoses}
                    demoSampleTrigger={demoCropTrigger}
                    onRecordSymptoms={async () => {
                      await voice.startListening();
                      return null;
                    }}
                    onStopListening={voice.stopListeningAndTranscribe}
                    onSpeakText={(text) => void voice.speakText(text, true)}
                    onSaveDiagnosis={(res) => void farm.saveDiagnosis(res)}
                    onAskFollowUp={(q) => void sendAssistantQuery(q)}
                  />
                )}

                {currentPage === 'soil-crop' && (
                  <CropSoilAdvisorView
                    language={farm.language}
                    profile={farm.profile}
                    onSpeakText={(text) => void voice.speakText(text, true)}
                    onAddCrop={farm.addCrop}
                  />
                )}

                {currentPage === 'irrigation' && (
                  <IrrigationAdvisorView
                    language={farm.language}
                    profile={farm.profile}
                    crops={farm.crops}
                    weather={weather}
                    onSpeakText={(text) => void voice.speakText(text, true)}
                    onAddReminder={farm.addReminder}
                  />
                )}

                {currentPage === 'weather' && (
                  <WeatherView
                    language={farm.language}
                    weather={weather}
                    loading={weatherLoading}
                    error={weatherError}
                    onFetchByLocation={(loc) => void fetchWeatherByLocation(loc)}
                    onFetchByCoords={(lat, lon) => void fetchWeatherByCoords(lat, lon)}
                    onSpeakText={(text) => void voice.speakText(text, true)}
                    cropAlerts={weatherAlerts.activeAlerts}
                    onOpenAlerts={() => setAlertsPanelOpen(true)}
                  />
                )}

                {currentPage === 'market' && (
                  <MarketPricesView
                    language={farm.language}
                    onVoiceSearchPrice={() => {
                      setCurrentPage('voice');
                      void voice.startListening();
                    }}
                    onSpeakText={(text) => void voice.speakText(text, true)}
                  />
                )}

                {currentPage === 'satellite' && (
                  <SatelliteFarmView
                    language={farm.language}
                    profile={farm.profile}
                    weather={weather}
                  />
                )}

                {currentPage === 'schemes' && (
                  <SchemesView
                    language={farm.language}
                    voiceState={voice.voiceState}
                    onRecordQuestion={async () => {
                      await voice.startListening();
                      return null;
                    }}
                    onStopListening={voice.stopListeningAndTranscribe}
                    onSpeakText={(text) => void voice.speakText(text, true)}
                  />
                )}

                {currentPage === 'profit' && (
                  <ProfitAnalyzerView
                    language={farm.language}
                    crops={farm.crops}
                    expenses={farm.expenses}
                    onSaveExpense={farm.saveExpense}
                    onRemoveExpense={farm.removeExpense}
                  />
                )}

                {currentPage === 'community' && (
                  <CommunityView
                    language={farm.language}
                    user={farm.user}
                    profile={farm.profile}
                  />
                )}

                {currentPage === 'my-farm' && (
                  <MyFarmView
                    language={farm.language}
                    crops={farm.crops}
                    weather={weather}
                    weatherAlerts={weatherAlerts.activeAlerts}
                    onOpenAlerts={() => setAlertsPanelOpen(true)}
                    onAddCrop={farm.addCrop}
                    onRemoveCrop={farm.removeCrop}
                  />
                )}

                {currentPage === 'reminders' && (
                  <RemindersView
                    language={farm.language}
                    reminders={farm.reminders}
                    crops={farm.crops}
                    onAddReminder={farm.addReminder}
                    onToggleReminder={farm.toggleReminder}
                    onRemoveReminder={farm.removeReminder}
                  />
                )}

                {currentPage === 'history' && (
                  <HistoryView
                    language={farm.language}
                    conversations={farm.conversations}
                    onContinueConversation={(id) => void handleContinueConversation(id)}
                    onReplaySummary={(text) => void voice.speakText(text, true)}
                    onDeleteConversation={farm.deleteConversation}
                    onClearAll={farm.clearAllConversations}
                  />
                )}

                {currentPage === 'settings' && (
                  <SettingsView
                    language={farm.language}
                    user={farm.user}
                    authError={farm.authError}
                    profile={farm.profile}
                    notificationPrefs={weatherAlerts.preferences}
                    onUpdateNotificationPref={weatherAlerts.updatePreference}
                    onSelectLanguage={farm.selectLanguage}
                    onSaveProfile={farm.saveProfile}
                    onSignIn={farm.signInWithGoogle}
                    onSignOut={farm.logout}
                    onClearLocalData={farm.clearLocalData}
                  />
                )}
              </PageTransition>
            </main>
          </div>

          {/* Mobile Full Navigation Drawer */}
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <div
                className="fixed inset-0 bg-black/50 backdrop-blur-xs"
                onClick={() => setMobileMenuOpen(false)}
              />
              <div className="relative z-10 w-72 max-w-[85vw] glass-nav h-full flex flex-col p-4 space-y-4">
                <div className="flex items-center justify-between border-b border-[#14532D]/10 pb-3">
                  <span className="font-display text-lg font-bold text-[#14532D]">RythuVoice</span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close menu"
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#1F2937]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <nav className="flex-1 space-y-1 overflow-y-auto">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = currentPage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setCurrentPage(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-3 ${
                          active ? 'bg-[#14532D] text-white' : 'text-[#1F2937] hover:bg-[#14532D]/5'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
                <div className="pt-2 border-t border-[#14532D]/10">
                  <PWAInstallButton language={farm.language} variant="sidebar" />
                </div>
              </div>
            </div>
          )}

          {/* Mobile Bottom Tab Bar */}
          <nav
            aria-label="Mobile Navigation"
            className="lg:hidden fixed bottom-0 left-0 right-0 z-30 glass-nav border-t border-[#14532D]/15 grid grid-cols-5 h-16"
          >
            {mobileBottomTabs.map((id) => {
              const item = navItems.find((n) => n.id === id);
              if (!item) return null;
              const Icon = item.icon;
              const active = currentPage === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCurrentPage(id)}
                  className={`flex flex-col items-center justify-center gap-1 min-h-[44px] ${
                    active ? 'text-[#14532D] font-bold' : 'text-[#1F2937]/65'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${id === 'voice' ? 'text-[#22C55E]' : ''}`} />
                  <span className="text-[10px] truncate max-w-[64px]">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <WeatherAlertsPanel
            open={alertsPanelOpen}
            onClose={() => setAlertsPanelOpen(false)}
            language={farm.language}
            crops={farm.crops}
            reminders={farm.reminders}
            weather={weather}
            alerts={weatherAlerts.activeAlerts}
            dismissedCount={weatherAlerts.dismissedCount}
            notificationsEnabled={weatherAlerts.notificationsEnabled}
            permissionState={weatherAlerts.permissionState}
            preferences={weatherAlerts.preferences}
            onUpdatePreference={weatherAlerts.updatePreference}
            onEnableNotifications={weatherAlerts.enableNotifications}
            onDisableNotifications={weatherAlerts.disableNotifications}
            onSendTestNotification={weatherAlerts.sendTestAlertNotification}
            onDismissAlert={weatherAlerts.dismissAlert}
            onRestoreDismissed={weatherAlerts.restoreDismissed}
            onSpeakText={(text) => void voice.speakText(text, true)}
            onCreateReminder={farm.addReminder}
            onNavigate={setCurrentPage}
          />
        </div>
      )}

      <HackathonDemoModal
        open={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        language={farm.language}
        isDemoMode={farm.isDemoMode}
        onActivateFullDemo={handleActivateFullDemo}
        onExitDemo={farm.exitDemoMode}
        onDemoVoice={handleDemoVoice}
        onDemoCropDoctor={handleDemoCropDoctor}
        onDemoWeather={handleDemoWeather}
        onDemoCropPlan={handleDemoCropPlan}
        onDemoProfit={handleDemoProfit}
        onDemoMandi={handleDemoMandi}
      />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <RythuVoiceApp />
    </ErrorBoundary>
  );
}
