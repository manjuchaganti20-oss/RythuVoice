import { useState } from 'react';
import {
  CloudRain,
  Droplets,
  Info,
  Loader2,
  ShieldAlert,
  Sparkles,
  Sprout,
  Volume2,
} from 'lucide-react';
import { RevealBlock } from './MotionPrimitives';

const MOISTURE_LEVELS = [
  { id: 'Dry & Cracked', label: { en: 'Dry & Cracked', te: 'పొడిగా & పగుళ్లు', hi: 'सूखी व दरारें' } },
  { id: 'Slightly Dry', label: { en: 'Slightly Dry', te: 'కొంచెం పొడిగా', hi: 'हल्की सूखी' } },
  { id: 'Moderately Moist', label: { en: 'Moderately Moist', te: 'మధ్యస్థ తేమ', hi: 'मध्यम नमी' } },
  { id: 'Wet / Waterlogged', label: { en: 'Wet / Waterlogged', te: 'తడిగా / నీరు నిలిచి', hi: 'गीली / जलभराव' } },
];

const STAGES = ['Seedling / Nursery', 'Vegetative', 'Flowering', 'Fruiting / Grain Fill', 'Maturity'];
const IRRIGATION_METHODS = ['Drip Irrigation', 'Sprinkler', 'Furrow / Ridge', 'Canal / Flood', 'Rainfed Only'];

export function IrrigationAdvisorView({
  language,
  profile,
  crops = [],
  weather,
  onSpeakText,
  onAddReminder,
}) {
  const [cropName, setCropName] = useState(crops[0]?.cropName || 'Chilli');
  const [growthStage, setGrowthStage] = useState(crops[0]?.stage || 'Flowering');
  const [soilType, setSoilType] = useState(profile.soilType || 'Black Cotton Soil');
  const [irrigationMethod, setIrrigationMethod] = useState(profile.irrigationMethod || 'Drip Irrigation');
  const [soilMoistureInput, setSoilMoistureInput] = useState('Slightly Dry');
  const [farmSizeAcres, setFarmSizeAcres] = useState(String(profile.farmSizeAcres || 2));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [savedReminder, setSavedReminder] = useState(false);

  const upcomingRainDay = (weather?.daily || [])
    .slice(0, 3)
    .find((d) => (d.rainProbability ?? 0) >= 60 || (d.precipitationMm ?? 0) >= 8);

  const copy =
    language === 'te'
      ? {
          title: 'స్మార్ట్ నీటిపారుదల సలహాదారు',
          subtitle: 'రాబోయే 5 రోజుల వర్షపాతం అంచనా మరియు మీ పొలం తేమ పరిశీలన ఆధారంగా నీటి ప్రణాళిక.',
          sensorNote: 'హార్డ్‌వేర్ సెన్సార్ కనెక్ట్ చేయబడలేదు — నేల తేమ మీ ప్రత్యక్ష పరిశీలన ఆధారంగా నమోదు చేయబడుతుంది.',
          cropLabel: 'పంట పేరు',
          stageLabel: 'పంట దశ',
          soilLabel: 'నేల రకం',
          methodLabel: 'నీటిపారుదల పద్ధతి',
          acresLabel: 'విస్తీర్ణం (ఎకరాలు)',
          moistureLabel: 'ప్రస్తుత నేల తేమ (మీ పరిశీలన)',
          submitBtn: '5 రోజుల నీటి షెడ్యూల్ పొందండి',
          loadingBtn: 'వర్షం & పంట అవసరాలు లెక్కిస్తున్నాము...',
          waterNeedTitle: 'అంచనా నీటి అవసరం',
          scheduleTitle: '5 రోజుల నీటిపారుదల షెడ్యూల్',
          tipsTitle: 'నీటి పొదుపు సూచనలు',
          saveRemBtn: 'తదుపరి నీటిపారుదల రిమైండర్ సేవ్ చేయండి',
          savedRem: 'రిమైండర్ సేవ్ చేయబడింది',
          speakBtn: 'వినండి',
        }
      : language === 'hi'
        ? {
            title: 'स्मार्ट सिंचाई सलाहकार',
            subtitle: 'अगले 5 दिनों के बारिश पूर्वानुमान और खेत की नमी के आधार पर सिंचाई योजना।',
            sensorNote: 'कोई हार्डवेयर मिट्टी सेंसर जुड़ा नहीं है — मिट्टी की नमी आपके प्रत्यक्ष अवलोकन पर आधारित है।',
            cropLabel: 'फसल का नाम',
            stageLabel: 'फसल अवस्था',
            soilLabel: 'मिट्टी का प्रकार',
            methodLabel: 'सिंचाई तरीका',
            acresLabel: 'रकबा (एकड़)',
            moistureLabel: 'वर्तमान मिट्टी की नमी (आपका अवलोकन)',
            submitBtn: '5-दिन की सिंचाई योजना पाएं',
            loadingBtn: 'मौसम व सिंचाई जरूरत की गणना हो रही है...',
            waterNeedTitle: 'अनुमानित पानी की आवश्यकता',
            scheduleTitle: '5-दिन की सिंचाई समय-सारणी',
            tipsTitle: 'पानी बचाने के सुझाव',
            saveRemBtn: 'अगला सिंचाई रिमाइंडर सहेजें',
            savedRem: 'रिमाइंडर सहेजा गया',
            speakBtn: 'सुनें',
          }
        : {
            title: 'Smart Irrigation Advisor',
            subtitle: 'Weather-linked watering schedules, rainfall delay checks, and water-saving guidance.',
            sensorNote: 'No hardware soil moisture sensor is attached — soil status relies strictly on your manual field observation below.',
            cropLabel: 'Crop',
            stageLabel: 'Growth Stage',
            soilLabel: 'Soil Type',
            methodLabel: 'Irrigation Method',
            acresLabel: 'Plot Size (Acres)',
            moistureLabel: 'Manual Soil Moisture Observation',
            submitBtn: 'Generate 5-Day Irrigation Plan',
            loadingBtn: 'Calculating water & rainfall schedule...',
            waterNeedTitle: 'Estimated Water Requirement',
            scheduleTitle: '5-Day Irrigation Schedule',
            tipsTitle: 'Water-Saving Recommendations',
            saveRemBtn: 'Save Next Irrigation Reminder',
            savedRem: 'Reminder Saved',
            speakBtn: 'Speak Plan',
          };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSavedReminder(false);
    try {
      const resp = await fetch('/api/irrigation/advise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cropName,
          soilType,
          growthStage,
          irrigationMethod,
          soilMoistureInput,
          farmSizeAcres: Number(farmSizeAcres) || 2,
          weather,
          language,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Failed to generate irrigation schedule.');
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch irrigation advice.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveReminder = async () => {
    if (!onAddReminder || !result) return;
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    await onAddReminder({
      title: `Irrigation check: ${cropName} (${result.schedule?.[0]?.timing || 'Morning'})`,
      category: 'irrigation',
      cropName,
      dueDate: tomorrow,
      notes: result.recommendationHeadline,
    });
    setSavedReminder(true);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14532D]">
          {copy.title}
        </h1>
        <p className="text-sm text-[#1F2937]/75 mt-1">{copy.subtitle}</p>
      </div>

      {/* Explicit Sensor Limitation Notice */}
      <div className="rounded-2xl bg-amber-50/90 border border-amber-300/80 p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">{copy.sensorNote}</p>
      </div>

      {/* Live Weather Rainfall Forecast Strip */}
      {weather && (
        <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CloudRain className="w-5 h-5 text-sky-700 shrink-0" />
            <div className="text-xs sm:text-sm">
              <p className="font-bold text-[#14532D]">
                {weather.locationName} · {Math.round(weather.current.temperatureC)}°C ({weather.current.conditionLabel})
              </p>
              <p className="text-[#1F2937]/80">
                {upcomingRainDay
                  ? `Rain forecast on ${upcomingRainDay.date}: ${upcomingRainDay.rainProbability}% chance (${upcomingRainDay.precipitationMm} mm) — consider delaying irrigation.`
                  : `Low rain probability in the next 3 days (max ${(weather.daily?.[0]?.rainProbability ?? 0)}%).`}
              </p>
            </div>
          </div>
          <span className="font-mono-num text-xs text-[#14532D]/75">{weather.source}</span>
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label htmlFor="irr-crop" className="block text-xs font-semibold text-[#14532D] mb-1.5">
              {copy.cropLabel}
            </label>
            <input
              id="irr-crop"
              type="text"
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
            />
          </div>

          <div>
            <label htmlFor="irr-stage" className="block text-xs font-semibold text-[#14532D] mb-1.5">
              {copy.stageLabel}
            </label>
            <select
              id="irr-stage"
              value={growthStage}
              onChange={(e) => setGrowthStage(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
            >
              {STAGES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
              {!STAGES.includes(growthStage) && growthStage && (
                <option value={growthStage}>{growthStage}</option>
              )}
            </select>
          </div>

          <div>
            <label htmlFor="irr-soil" className="block text-xs font-semibold text-[#14532D] mb-1.5">
              {copy.soilLabel}
            </label>
            <input
              id="irr-soil"
              type="text"
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
            />
          </div>

          <div>
            <label htmlFor="irr-method" className="block text-xs font-semibold text-[#14532D] mb-1.5">
              {copy.methodLabel}
            </label>
            <select
              id="irr-method"
              value={irrigationMethod}
              onChange={(e) => setIrrigationMethod(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
            >
              {IRRIGATION_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
              {!IRRIGATION_METHODS.includes(irrigationMethod) && irrigationMethod && (
                <option value={irrigationMethod}>{irrigationMethod}</option>
              )}
            </select>
          </div>

          <div>
            <label htmlFor="irr-acres" className="block text-xs font-semibold text-[#14532D] mb-1.5">
              {copy.acresLabel}
            </label>
            <input
              id="irr-acres"
              type="number"
              step="0.5"
              min="0.2"
              value={farmSizeAcres}
              onChange={(e) => setFarmSizeAcres(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm font-mono-num"
            />
          </div>
        </div>

        {/* Manual Soil Moisture Selector */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#14532D]">{copy.moistureLabel}</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {MOISTURE_LEVELS.map((lvl) => {
              const active = soilMoistureInput === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setSoilMoistureInput(lvl.id)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[#14532D] text-white border-[#14532D]'
                      : 'bg-white/80 text-[#1F2937] border-[#14532D]/20 hover:border-[#14532D]'
                  }`}
                >
                  {lvl.label[language] || lvl.label.en}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          data-magnetic="true"
          className="min-h-[48px] px-6 py-3 rounded-xl bg-[#14532D] text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-[#14532D]/90 disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Droplets className="w-4 h-4 text-[#FACC15]" />}
          <span>{loading ? copy.loadingBtn : copy.submitBtn}</span>
        </button>
      </form>

      {result && (
        <RevealBlock className="space-y-5">
          <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1 flex-1">
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#14532D]">
                  {result.recommendationHeadline}
                </h2>
                <p className="text-xs sm:text-sm text-[#1F2937]/80">
                  <strong>{copy.waterNeedTitle}:</strong> {result.estimatedWaterNeed}
                </p>
                <p className="text-xs sm:text-sm text-sky-900 bg-sky-50/90 border border-sky-200 rounded-xl px-3.5 py-2 mt-2 inline-flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-sky-700" />
                  <span>{result.rainAdjustmentNote}</span>
                </p>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onSpeakText(result.spokenSummary || result.recommendationHeadline)}
                  className="min-h-[42px] px-4 rounded-xl bg-[#FACC15] text-[#14532D] text-xs font-bold inline-flex items-center gap-2 hover:bg-[#fde047]"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{copy.speakBtn}</span>
                </button>
                {onAddReminder && (
                  <button
                    type="button"
                    disabled={savedReminder}
                    onClick={() => void handleSaveReminder()}
                    className="min-h-[42px] px-4 rounded-xl border border-[#14532D]/25 bg-white text-[#14532D] text-xs font-bold inline-flex items-center gap-2 hover:bg-[#F8FAF0] disabled:opacity-60"
                  >
                    <Sprout className="w-4 h-4 text-[#22C55E]" />
                    <span>{savedReminder ? copy.savedRem : copy.saveRemBtn}</span>
                  </button>
                )}
              </div>
            </div>

            {result.sensorDisclaimer && (
              <p className="text-xs text-[#1F2937]/65 border-t border-[#14532D]/10 pt-2.5">
                {result.sensorDisclaimer}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* 5-Day Schedule */}
            <div className="lg:col-span-8 glass-panel rounded-3xl p-5 sm:p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-[#14532D]">
                {copy.scheduleTitle}
              </h3>
              <div className="divide-y divide-[#14532D]/10">
                {(result.schedule || []).map((row, idx) => (
                  <div key={idx} className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-sm">
                    <span className="sm:col-span-2 font-mono-num font-bold text-[#14532D]">
                      {row.dayLabel}
                    </span>
                    <span className="sm:col-span-5 font-medium text-[#1F2937]">{row.action}</span>
                    <span className="sm:col-span-3 text-xs text-[#1F2937]/75">{row.timing}</span>
                    <span className="sm:col-span-2 font-mono-num text-xs font-bold text-sky-800 sm:text-right">
                      {row.waterLevel}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Water-Saving Tips */}
            <div className="lg:col-span-4 glass-card rounded-3xl p-5 sm:p-6 space-y-3">
              <h3 className="font-display text-base font-bold text-[#14532D] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#22C55E]" />
                <span>{copy.tipsTitle}</span>
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-[#1F2937]/85 list-disc pl-4">
                {(result.waterSavingTips || []).map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        </RevealBlock>
      )}
    </div>
  );
}
