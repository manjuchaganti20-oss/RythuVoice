import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Calculator,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  FlaskConical,
  History,
  Landmark,
  Leaf,
  Loader2,
  Mic,
  MicOff,
  Presentation,
  RefreshCw,
  Satellite,
  Sprout,
  Sun,
  TrendingUp,
  Users,
  Volume2,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TRANSLATIONS } from '../i18n/translations';
import {
  AnimatedCounter,
  RevealBlock,
  SkeletonCard,
  TiltGlassCard,
  VoiceWaveform,
} from './MotionPrimitives';
import { HazardIcon } from './WeatherAlertsPanel';

export function DashboardView({
  language,
  userName,
  profile,
  defaultLocation = 'Vijayawada',
  voiceState,
  liveTranscript,
  onMicTap,
  onNavigate,
  onQuickPrompt,
  onOpenDemoModal,
  weather,
  weatherLoading,
  crops,
  reminders,
  conversations,
  expenses = [],
  weatherAlerts = [],
  onOpenAlerts,
  onSpeakAlert,
}) {
  const t = TRANSLATIONS[language];
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? t.greetingMorning : hour < 17 ? t.greetingAfternoon : t.greetingEvening;

  const [localWeather, setLocalWeather] = useState(weather);
  const [localLoading, setLocalLoading] = useState(false);
  const [weatherError, setWeatherError] = useState(null);

  const loadWeatherFromApi = useCallback(async () => {
    setLocalLoading(true);
    setWeatherError(null);
    try {
      const resp = await fetch(
        `/api/weather?location=${encodeURIComponent(defaultLocation)}&lang=${language}`
      );
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Unable to load weather forecast.');
      }
      setLocalWeather(data);
    } catch (err) {
      setWeatherError(err instanceof Error ? err.message : 'Unable to fetch weather.');
    } finally {
      setLocalLoading(false);
    }
  }, [defaultLocation, language]);

  useEffect(() => {
    if (weather) {
      setLocalWeather(weather);
    }
  }, [weather]);

  useEffect(() => {
    if (!weather) {
      void loadWeatherFromApi();
    }
  }, [weather, loadWeatherFromApi]);

  const activeWeather = localWeather ?? weather;
  const isWeatherLoading = localLoading || (weatherLoading && !activeWeather);

  const allPendingReminders = reminders.filter((r) => !r.completed);
  const pendingReminders = allPendingReminders.slice(0, 3);
  const recentConversations = conversations.slice(0, 3);
  const latestExpense = expenses[0] || null;
  const latestExpenseTotal = latestExpense
    ? (latestExpense.seedCost || 0) +
      (latestExpense.fertilizerCost || 0) +
      (latestExpense.labourCost || 0) +
      (latestExpense.irrigationCost || 0) +
      (latestExpense.otherCost || 0)
    : 0;
  const nextRainDay = (activeWeather?.daily || []).find(
    (d) => (d.rainProbability ?? 0) >= 55 || (d.precipitationMm ?? 0) >= 6
  );

  const getWeatherIcon = (code, label) => {
    const props = { className: 'w-5 h-5 mx-auto', 'aria-label': label };
    if (code === 0) return <Sun {...props} className="w-5 h-5 mx-auto text-amber-500" />;
    if (code <= 3) return <CloudSun {...props} className="w-5 h-5 mx-auto text-[#14532D]" />;
    if (code === 45 || code === 48) {
      return <CloudFog {...props} className="w-5 h-5 mx-auto text-slate-500" />;
    }
    if (code >= 51 && code <= 57) {
      return <CloudDrizzle {...props} className="w-5 h-5 mx-auto text-sky-600" />;
    }
    if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
      return <CloudRain {...props} className="w-5 h-5 mx-auto text-sky-700" />;
    }
    if (code >= 95) {
      return <CloudLightning {...props} className="w-5 h-5 mx-auto text-amber-700" />;
    }
    return <Cloud {...props} className="w-5 h-5 mx-auto text-slate-600" />;
  };

  const forecastChartData = (activeWeather?.daily || []).slice(0, 5).map((day) => {
    const parsed = new Date(`${day.date}T00:00:00`);
    const label = Number.isNaN(parsed.getTime())
      ? day.date.slice(5)
      : parsed.toLocaleDateString(
          language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN',
          { weekday: 'short', day: 'numeric' }
        );
    return {
      label,
      maxTemp: Math.round(day.tempMax),
      minTemp: Math.round(day.tempMin),
      rainProb: day.rainProbability,
      weatherCode: day.weatherCode,
      conditionLabel: day.conditionLabel,
    };
  });

  const fiveDayTitle =
    language === 'te'
      ? '5 రోజుల ఉష్ణోగ్రత అంచనా'
      : language === 'hi'
        ? '5 दिन का तापमान पूर्वानुमान'
        : '5-Day Temperature Forecast';

  const kpiLabels =
    language === 'te'
      ? {
          crops: 'పంటలు',
          tasks: 'పెండింగ్ పనులు',
          chats: 'AI చాట్లు',
          alerts: 'వాతావరణ హెచ్చరికలు',
          soilCardDesc: 'నేల రకం & సాయిల్ కార్డు విశ్లేషణతో పంట సిఫార్సులు.',
        }
      : language === 'hi'
        ? {
            crops: 'दर्ज फसलें',
            tasks: 'लंबित कार्य',
            chats: 'AI बातचीत',
            alerts: 'मौसम अलर्ट',
            soilCardDesc: 'मिट्टी प्रकार व सॉइल हेल्थ कार्ड से फसल सुझाव पाएं।',
          }
        : {
            crops: 'Active Crops',
            tasks: 'Pending Tasks',
            chats: 'AI Conversations',
            alerts: 'Weather Alerts',
            soilCardDesc: 'Crop recommendations and Soil Health Card nutrient guidance.',
          };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Greeting + Focal Microphone Hero */}
      <RevealBlock>
        <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#14532D] via-[#166534] to-[#0F3F22] text-white border border-[#14532D]/40 shadow-xl shadow-[#14532D]/15">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-[#FACC15]">
                  {greeting}
                  {userName ? `, ${userName}` : ''}
                  {profile?.district ? ` · ${profile.village ? `${profile.village}, ` : ''}${profile.district}` : ''}
                </p>
                <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
                  {t.dashboard.askSectionTitle}
                </h1>
                <p className="text-sm sm:text-base text-white/85 max-w-xl">
                  {t.dashboard.askSectionSubtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {t.samplePrompts.slice(0, 2).map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onQuickPrompt(prompt)}
                    className="text-left text-xs sm:text-sm px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/22 backdrop-blur-md text-white border border-white/20 transition-colors min-h-[40px]"
                  >
                    “{prompt}”
                  </button>
                ))}
                {onOpenDemoModal && (
                  <button
                    type="button"
                    onClick={onOpenDemoModal}
                    className="text-xs sm:text-sm px-3.5 py-2 rounded-xl bg-[#FACC15] text-[#14532D] font-bold hover:bg-[#fde047] inline-flex items-center gap-1.5 min-h-[40px]"
                  >
                    <Presentation className="w-4 h-4" />
                    <span>Hackathon Demo</span>
                  </button>
                )}
              </div>
            </div>

            {/* Dominant Central Microphone Anchor */}
            <div className="lg:col-span-5 bg-black/20 backdrop-blur-sm p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-4">
              <div className="relative flex items-center justify-center">
                {voiceState === 'listening' && (
                  <span
                    aria-hidden="true"
                    className="absolute w-32 h-32 rounded-full bg-[#22C55E]/35 animate-ping"
                  />
                )}
                <button
                  type="button"
                  data-magnetic="true"
                  onClick={onMicTap}
                  disabled={voiceState === 'processing'}
                  aria-label={t.tapToSpeak}
                  className={`relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FACC15] shadow-lg ${
                    voiceState === 'listening'
                      ? 'bg-[#22C55E] text-[#14532D]'
                      : 'bg-[#FACC15] hover:bg-[#fde047] text-[#14532D]'
                  }`}
                >
                  {voiceState === 'listening' ? (
                    <MicOff className="w-10 h-10" />
                  ) : voiceState === 'processing' ? (
                    <Loader2 className="w-10 h-10 animate-spin" />
                  ) : voiceState === 'speaking' ? (
                    <Volume2 className="w-10 h-10" />
                  ) : (
                    <Mic className="w-10 h-10" />
                  )}
                </button>
              </div>
              <div className="space-y-1.5">
                <p className="font-display font-bold text-base sm:text-lg text-white">
                  {voiceState === 'listening'
                    ? t.listening
                    : voiceState === 'processing'
                      ? t.processing
                      : voiceState === 'speaking'
                        ? t.speaking
                        : t.tapToSpeak}
                </p>
                <VoiceWaveform
                  active={voiceState === 'listening' || voiceState === 'speaking'}
                  accent="yellow"
                />
                {liveTranscript && (
                  <p className="text-xs text-[#FACC15] line-clamp-2 max-w-xs">
                    “{liveTranscript}”
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      </RevealBlock>

      {/* Farm Telemetry Strip (Real Counts with Animated Counters) */}
      <RevealBlock delay={0.04}>
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => onNavigate('my-farm')}
            className="glass-card rounded-2xl p-4 text-left space-y-1"
          >
            <p className="text-xs font-semibold text-[#1F2937]/70">{kpiLabels.crops}</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#14532D]">
              <AnimatedCounter value={crops.length} />
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('reminders')}
            className="glass-card rounded-2xl p-4 text-left space-y-1"
          >
            <p className="text-xs font-semibold text-[#1F2937]/70">{kpiLabels.tasks}</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#14532D]">
              <AnimatedCounter value={allPendingReminders.length} />
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="glass-card rounded-2xl p-4 text-left space-y-1"
          >
            <p className="text-xs font-semibold text-[#1F2937]/70">{kpiLabels.chats}</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#14532D]">
              <AnimatedCounter value={conversations.length} />
            </p>
          </button>
          <button
            type="button"
            onClick={onOpenAlerts}
            className="glass-card rounded-2xl p-4 text-left space-y-1"
          >
            <p className="text-xs font-semibold text-[#1F2937]/70">{kpiLabels.alerts}</p>
            <p
              className={`text-2xl sm:text-3xl font-bold ${
                weatherAlerts.length > 0 ? 'text-red-700' : 'text-[#14532D]'
              }`}
            >
              <AnimatedCounter value={weatherAlerts.length} />
            </p>
          </button>
        </section>
      </RevealBlock>

      {/* Active Crop-Specific Unfavorable Weather Alerts */}
      {weatherAlerts.length > 0 && (
        <RevealBlock delay={0.06}>
          <section
            aria-label="Crop Weather Alerts"
            className="rounded-3xl border border-amber-300/80 bg-amber-50/85 backdrop-blur-md p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#14532D]">
                <AlertTriangle className="w-5 h-5 text-red-700 shrink-0" />
                <h2 className="font-display font-bold text-sm sm:text-base">
                  {language === 'te'
                    ? `పంట వాతావరణ హెచ్చరికలు (${weatherAlerts.length})`
                    : language === 'hi'
                      ? `फसल मौसम चेतावनी (${weatherAlerts.length})`
                      : `Crop Weather Alerts (${weatherAlerts.length})`}
                </h2>
              </div>
              {onOpenAlerts && (
                <button
                  type="button"
                  onClick={onOpenAlerts}
                  className="text-xs font-bold text-[#14532D] hover:underline inline-flex items-center gap-1 min-h-[36px]"
                >
                  <span>{t.dashboard.viewAll}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {weatherAlerts.slice(0, 2).map((alert) => {
                const isHigh = alert.severity === 'high';
                return (
                  <div
                    key={alert.id}
                    className={`rounded-2xl bg-white/90 border p-3.5 flex items-start justify-between gap-3 ${
                      isHigh ? 'border-red-300' : 'border-amber-300'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isHigh ? 'bg-red-100 text-red-700' : 'bg-[#FACC15]/35 text-[#14532D]'
                        }`}
                      >
                        <HazardIcon hazard={alert.hazard} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <p className="text-xs font-bold text-[#14532D]">
                          {alert.title}{' '}
                          <span className="font-mono-num text-red-700">({alert.metricBadge})</span>
                        </p>
                        <p className="text-xs text-[#1F2937]/80 line-clamp-2">{alert.action}</p>
                      </div>
                    </div>
                    {onSpeakAlert && (
                      <button
                        type="button"
                        onClick={() => onSpeakAlert(`${alert.title}. ${alert.reason} ${alert.action}`)}
                        aria-label={t.replayAudio}
                        className="min-w-[36px] min-h-[36px] rounded-lg border border-[#14532D]/15 text-[#14532D] hover:bg-[#F8FAF0] flex items-center justify-center shrink-0"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </RevealBlock>
      )}

      {/* Unified Weather Card with Live Conditions + 5-Day Recharts Temperature Forecast */}
      <RevealBlock delay={0.08}>
        <section className="glass-panel rounded-3xl p-5 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CloudSun className="w-5 h-5 text-[#14532D]" />
                  <span className="text-sm font-semibold text-[#14532D]">
                    {t.dashboard.weatherCard}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void loadWeatherFromApi()}
                  disabled={isWeatherLoading}
                  aria-label="Refresh weather forecast"
                  className="min-w-[36px] min-h-[36px] rounded-lg border border-[#14532D]/15 bg-white/75 text-[#14532D] hover:bg-white flex items-center justify-center disabled:opacity-40"
                >
                  <RefreshCw className={`w-4 h-4 ${isWeatherLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {isWeatherLoading ? (
                <SkeletonCard lines={3} />
              ) : weatherError ? (
                <p className="text-sm text-red-700">{weatherError}</p>
              ) : activeWeather ? (
                <div className="space-y-2">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-num text-4xl font-bold text-[#14532D]">
                      {Math.round(activeWeather.current.temperatureC)}°C
                    </span>
                    <div className="text-xs text-[#1F2937]/75">
                      <p className="font-semibold text-[#1F2937]">{activeWeather.locationName}</p>
                      <p>
                        {activeWeather.current.conditionLabel} ·{' '}
                        {activeWeather.current.humidityPercent}% RH
                      </p>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#1F2937]/80 leading-relaxed">
                    {activeWeather.farmingAdvisory}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-[#1F2937]/70">{t.weather.subtitle}</p>
              )}

              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('weather')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] hover:underline min-h-[36px]"
                >
                  <span>{t.dashboard.openModule}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Right: 5-Day Temperature Line Chart (Recharts) */}
            <div className="lg:col-span-7 min-w-0 space-y-3 border-t lg:border-t-0 lg:border-l border-[#14532D]/10 pt-4 lg:pt-0 lg:pl-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-bold text-sm sm:text-base text-[#14532D]">
                  {fiveDayTitle}
                </h2>
                <div className="flex items-center gap-3 text-xs text-[#1F2937]/75">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#14532D] inline-block" aria-hidden="true" />
                    <span>Max °C</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 bg-[#22C55E] inline-block" aria-hidden="true" />
                    <span>Min °C</span>
                  </span>
                </div>
              </div>

              {isWeatherLoading ? (
                <div className="h-[160px] flex items-center justify-center">
                  <SkeletonCard lines={3} className="w-full" />
                </div>
              ) : forecastChartData.length > 0 ? (
                <div className="space-y-3">
                  <div className="h-[150px] w-full min-w-0">
                    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                      <LineChart
                        data={forecastChartData}
                        margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
                      >
                        <CartesianGrid stroke="#14532D" strokeOpacity={0.08} vertical={false} />
                        <XAxis
                          dataKey="label"
                          tick={{ fill: '#1F2937', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: '#1F2937', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                          unit="°"
                          domain={['dataMin - 2', 'dataMax + 2']}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'rgba(255, 255, 255, 0.94)',
                            borderColor: 'rgba(20, 83, 45, 0.2)',
                            borderRadius: '12px',
                            fontSize: '12px',
                          }}
                          labelFormatter={(label, payload) => {
                            const entry = payload?.[0]?.payload;
                            if (!entry?.conditionLabel) return String(label);
                            return `${label} · ${entry.conditionLabel} (${entry.rainProb ?? 0}% rain)`;
                          }}
                          formatter={(value, name) => [
                            `${value ?? '--'}°C`,
                            name === 'maxTemp' ? 'Max' : 'Min',
                          ]}
                        />
                        <Line
                          type="monotone"
                          dataKey="maxTemp"
                          stroke="#14532D"
                          strokeWidth={2.5}
                          dot={{ r: 3, fill: '#14532D' }}
                          activeDot={{ r: 5 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="minTemp"
                          stroke="#22C55E"
                          strokeWidth={2}
                          strokeDasharray="4 4"
                          dot={{ r: 2.5, fill: '#22C55E' }}
                          activeDot={{ r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* 5-Day Weather Condition Icon Strip */}
                  <div className="grid grid-cols-5 gap-1.5 pt-2.5 border-t border-[#14532D]/10 text-center">
                    {forecastChartData.map((day) => (
                      <div
                        key={day.label}
                        title={`${day.label}: ${day.conditionLabel}`}
                        className="rounded-xl bg-white/65 border border-[#14532D]/10 px-1.5 py-2 space-y-1"
                      >
                        <p className="text-[11px] font-semibold text-[#1F2937] truncate">
                          {day.label}
                        </p>
                        {getWeatherIcon(day.weatherCode, day.conditionLabel)}
                        <p className="text-[10px] text-[#1F2937]/70 truncate">
                          {day.conditionLabel}
                        </p>
                        <p className="font-mono-num text-[11px] font-bold text-[#14532D]">
                          {day.maxTemp}° / {day.minTemp}°
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-[120px] flex items-center justify-center text-sm text-[#1F2937]/65">
                  {weatherError || t.weather.subtitle}
                </div>
              )}
            </div>
          </div>
        </section>
      </RevealBlock>

      {/* Core Agricultural Modules Grid (8 modules) */}
      <RevealBlock delay={0.1}>
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <TiltGlassCard className="rounded-3xl">
            <button
              type="button"
              onClick={() => onNavigate('soil-crop')}
              className="w-full h-full text-left p-5 flex flex-col justify-between gap-3 min-h-[152px]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#14532D]">{t.nav['soil-crop']}</span>
                <FlaskConical className="w-5 h-5 text-[#14532D]" />
              </div>
              <div>
                <p className="font-display font-bold text-base text-[#1F2937]">Crop Planning &amp; Soil</p>
                <p className="text-xs text-[#1F2937]/75 mt-1 line-clamp-2">{kpiLabels.soilCardDesc}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D]">
                {t.dashboard.openModule} <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </TiltGlassCard>

          <TiltGlassCard className="rounded-3xl">
            <button
              type="button"
              onClick={() => onNavigate('irrigation')}
              className="w-full h-full text-left p-5 flex flex-col justify-between gap-3 min-h-[152px]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#14532D]">{t.nav.irrigation}</span>
                <Droplets className="w-5 h-5 text-sky-700" />
              </div>
              <div>
                <p className="font-display font-bold text-base text-[#1F2937]">
                  {profile?.irrigationMethod || 'Drip'} Status
                </p>
                <p className="text-xs text-[#1F2937]/75 mt-1 line-clamp-2">
                  {nextRainDay
                    ? `Rain expected ${nextRainDay.date} (${nextRainDay.rainProbability}%). Plan watering check.`
                    : 'Dry window ahead — check 5-day crop irrigation schedule.'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D]">
                {t.dashboard.openModule} <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </TiltGlassCard>

          <TiltGlassCard className="rounded-3xl">
            <button
              type="button"
              onClick={() => onNavigate('crop-doctor')}
              className="w-full h-full text-left p-5 flex flex-col justify-between gap-3 min-h-[152px]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#14532D]">{t.dashboard.cropDoctorCard}</span>
                <Leaf className="w-5 h-5 text-[#22C55E]" />
              </div>
              <div>
                <p className="font-display font-bold text-base text-[#1F2937]">{t.cropDoctor.title}</p>
                <p className="text-xs text-[#1F2937]/75 mt-1 line-clamp-2">{t.cropDoctor.subtitle}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D]">
                {t.dashboard.openModule} <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </TiltGlassCard>

          <TiltGlassCard className="rounded-3xl">
            <button
              type="button"
              onClick={() => onNavigate('market')}
              className="w-full h-full text-left p-5 flex flex-col justify-between gap-3 min-h-[152px]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#14532D]">{t.dashboard.marketCard}</span>
                <TrendingUp className="w-5 h-5 text-[#14532D]" />
              </div>
              <div>
                <p className="font-display font-bold text-base text-[#1F2937]">Agmarknet · e-NAM</p>
                <p className="text-xs text-[#1F2937]/75 mt-1 line-clamp-2">{t.market.subtitle}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D]">
                {t.dashboard.openModule} <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </TiltGlassCard>

          <TiltGlassCard className="rounded-3xl">
            <button
              type="button"
              onClick={() => onNavigate('profit')}
              className="w-full h-full text-left p-5 flex flex-col justify-between gap-3 min-h-[152px]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#14532D]">{t.nav.profit}</span>
                <Calculator className="w-5 h-5 text-[#14532D]" />
              </div>
              <div>
                <p className="font-display font-bold text-base text-[#1F2937]">
                  {latestExpense ? `${latestExpense.cropName}` : 'Break-Even & Cost'}
                </p>
                <p className="text-xs text-[#1F2937]/75 mt-1 line-clamp-2">
                  {latestExpense
                    ? `Est. input cost: ₹${latestExpenseTotal.toLocaleString('en-IN')} (${latestExpense.areaAcres} ac)`
                    : 'Estimate seed, fertilizer & labour costs vs yield scenarios.'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D]">
                {t.dashboard.openModule} <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </TiltGlassCard>

          <TiltGlassCard className="rounded-3xl">
            <button
              type="button"
              onClick={() => onNavigate('schemes')}
              className="w-full h-full text-left p-5 flex flex-col justify-between gap-3 min-h-[152px]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#14532D]">{t.dashboard.schemesCard}</span>
                <Landmark className="w-5 h-5 text-[#14532D]" />
              </div>
              <div>
                <p className="font-display font-bold text-base text-[#1F2937]">PM-KISAN · PMFBY</p>
                <p className="text-xs text-[#1F2937]/75 mt-1 line-clamp-2">{t.schemes.subtitle}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D]">
                {t.dashboard.openModule} <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </TiltGlassCard>

          <TiltGlassCard className="rounded-3xl">
            <button
              type="button"
              onClick={() => onNavigate('satellite')}
              className="w-full h-full text-left p-5 flex flex-col justify-between gap-3 min-h-[152px]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#14532D]">{t.nav.satellite}</span>
                <Satellite className="w-5 h-5 text-[#22C55E]" />
              </div>
              <div>
                <p className="font-display font-bold text-base text-[#1F2937]">Field Boundary Map</p>
                <p className="text-xs text-[#1F2937]/75 mt-1 line-clamp-2">
                  Draw farm plot polygons on satellite imagery and calculate acreage.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D]">
                {t.dashboard.openModule} <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </TiltGlassCard>

          <TiltGlassCard className="rounded-3xl">
            <button
              type="button"
              onClick={() => onNavigate('community')}
              className="w-full h-full text-left p-5 flex flex-col justify-between gap-3 min-h-[152px]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#14532D]">{t.nav.community}</span>
                <Users className="w-5 h-5 text-[#14532D]" />
              </div>
              <div>
                <p className="font-display font-bold text-base text-[#1F2937]">Farmer Discussions</p>
                <p className="text-xs text-[#1F2937]/75 mt-1 line-clamp-2">
                  Ask local questions and share regional crop techniques with fellow farmers.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D]">
                {t.dashboard.openModule} <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </TiltGlassCard>
        </section>
      </RevealBlock>

      {/* Secondary Row: My Farm, Reminders, Recent Conversations */}
      <RevealBlock delay={0.14}>
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="glass-panel rounded-3xl p-5 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sprout className="w-5 h-5 text-[#14532D]" />
                <h2 className="font-display font-bold text-base text-[#14532D]">
                  {t.dashboard.myFarmCard}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('my-farm')}
                className="text-xs font-semibold text-[#14532D] hover:underline min-h-[36px] px-1"
              >
                {t.dashboard.viewAll}
              </button>
            </div>
            {crops.length === 0 ? (
              <p className="text-sm text-[#1F2937]/70">{t.dashboard.noCrops}</p>
            ) : (
              <ul className="divide-y divide-[#14532D]/10">
                {crops.slice(0, 3).map((c) => (
                  <li key={c.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1F2937] truncate">{c.cropName}</p>
                      <p className="text-xs text-[#1F2937]/65">
                        {c.sowingDate}
                        {c.areaAcres ? ` · ${c.areaAcres} ac` : ''}
                      </p>
                    </div>
                    {c.stage && (
                      <span className="text-xs font-medium text-[#14532D] shrink-0">{c.stage}</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="glass-panel rounded-3xl p-5 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#14532D]" />
                <h2 className="font-display font-bold text-base text-[#14532D]">
                  {t.dashboard.remindersCard}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('reminders')}
                className="text-xs font-semibold text-[#14532D] hover:underline min-h-[36px] px-1"
              >
                {t.dashboard.viewAll}
              </button>
            </div>
            {pendingReminders.length === 0 ? (
              <p className="text-sm text-[#1F2937]/70">{t.dashboard.noReminders}</p>
            ) : (
              <ul className="divide-y divide-[#14532D]/10">
                {pendingReminders.map((r) => (
                  <li key={r.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1F2937] truncate">{r.title}</p>
                      <p className="text-xs text-[#1F2937]/65">
                        {t.reminders.categories[r.category] || r.category} · {r.dueDate}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="glass-panel rounded-3xl p-5 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-[#14532D]" />
                <h2 className="font-display font-bold text-base text-[#14532D]">
                  {t.dashboard.historyCard}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="text-xs font-semibold text-[#14532D] hover:underline min-h-[36px] px-1"
              >
                {t.dashboard.viewAll}
              </button>
            </div>
            {recentConversations.length === 0 ? (
              <p className="text-sm text-[#1F2937]/70">{t.dashboard.noHistory}</p>
            ) : (
              <ul className="divide-y divide-[#14532D]/10">
                {recentConversations.map((conv) => (
                  <li key={conv.id} className="py-2.5">
                    <p className="text-sm font-semibold text-[#1F2937] truncate">{conv.title}</p>
                    <p className="text-xs text-[#1F2937]/65 truncate mt-0.5">{conv.lastMessage}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </RevealBlock>
    </div>
  );
}
