import { useState } from 'react';
import { AlertTriangle, Calendar, CloudSun, Plus, Sprout, Trash2 } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { TRANSLATIONS } from '../i18n/translations';

const CROP_CYCLE_DAYS = [
  { match: /tomato|టమాటా|टमाटर/i, days: 95 },
  { match: /maize|corn|మొక్కజొన్న|मक्का/i, days: 105 },
  { match: /onion|ఉల్లి|प्याज/i, days: 110 },
  { match: /groundnut|peanut|వేరుశెనగ|मूंगफली/i, days: 115 },
  { match: /wheat|గోధుమ|गेहूं/i, days: 120 },
  { match: /paddy|rice|వరి|धान/i, days: 125 },
  { match: /chilli|chili|pepper|మిరప|मिर्च/i, days: 150 },
  { match: /cotton|పత్తి|कपास/i, days: 160 },
  { match: /turmeric|పసుపు|हल्दी/i, days: 240 },
  { match: /sugarcane|చెరకు|गन्ना/i, days: 300 },
];

function estimateCropGrowth(cropName, sowingDate) {
  const matched = CROP_CYCLE_DAYS.find((entry) => entry.match.test(cropName));
  const totalDays = matched ? matched.days : 120;
  const plantedMs = new Date(`${sowingDate}T00:00:00`).getTime();
  if (Number.isNaN(plantedMs)) {
    return { growthPercent: 0, daysElapsed: 0, totalDays };
  }
  const daysElapsed = Math.max(0, Math.floor((Date.now() - plantedMs) / 86400000));
  const growthPercent = Math.min(100, Math.max(0, Math.round((daysElapsed / totalDays) * 100)));
  return { growthPercent, daysElapsed, totalDays };
}

export function MyFarmView({
  language,
  crops,
  weather,
  weatherAlerts = [],
  onOpenAlerts,
  onAddCrop,
  onRemoveCrop,
}) {
  const t = TRANSLATIONS[language];
  const [cropName, setCropName] = useState('');
  const [variety, setVariety] = useState('');
  const [areaAcres, setAreaAcres] = useState('1.5');
  const [sowingDate, setSowingDate] = useState(new Date().toISOString().slice(0, 10));
  const [stage, setStage] = useState('Vegetative');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const growthLabel =
    language === 'te'
      ? 'అంచనా పెరుగుదల'
      : language === 'hi'
        ? 'अनुमानित विकास'
        : 'Estimated Growth';

  const daysLabel =
    language === 'te' ? 'రోజులు' : language === 'hi' ? 'दिन' : 'days';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!cropName.trim() || !sowingDate) return;
    setSaving(true);
    try {
      await onAddCrop({
        cropName: cropName.trim(),
        variety: variety.trim(),
        areaAcres: Number(areaAcres) || 1,
        sowingDate,
        stage: stage.trim(),
        notes: notes.trim(),
      });
      setCropName('');
      setVariety('');
      setNotes('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14532D]">
          {t.myFarm.title}
        </h1>
        <p className="text-sm text-[#1F2937]/75 mt-1">{t.myFarm.subtitle}</p>
      </div>

      {weather && (
        <div className="bg-[#14532D] text-white rounded-2xl p-4 sm:p-5 flex items-start gap-3">
          <CloudSun className="w-5 h-5 text-[#FACC15] shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold text-[#FACC15]">
              {weather.locationName} · {Math.round(weather.current.temperatureC)}°C
            </p>
            <p className="text-white/90 mt-0.5">{weather.farmingAdvisory}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Add Crop Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-[#14532D] flex items-center gap-2">
            <Plus className="w-5 h-5" />
            <span>{t.myFarm.addCrop}</span>
          </h2>

          <div className="space-y-3">
            <div>
              <label htmlFor="farm-crop-name" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                {t.myFarm.cropName} *
              </label>
              <input
                id="farm-crop-name"
                type="text"
                required
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                placeholder="e.g., Chilli, Paddy, Tomato"
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="farm-variety" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                  {t.myFarm.variety}
                </label>
                <input
                  id="farm-variety"
                  type="text"
                  value={variety}
                  onChange={(e) => setVariety(e.target.value)}
                  placeholder="e.g., Teja, BPT 5204"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
                />
              </div>
              <div>
                <label htmlFor="farm-acres" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                  {t.myFarm.areaAcres}
                </label>
                <input
                  id="farm-acres"
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={areaAcres}
                  onChange={(e) => setAreaAcres(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm font-mono-num"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="farm-sowing" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                  {t.myFarm.sowingDate} *
                </label>
                <input
                  id="farm-sowing"
                  type="date"
                  required
                  value={sowingDate}
                  onChange={(e) => setSowingDate(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm font-mono-num"
                />
              </div>
              <div>
                <label htmlFor="farm-stage" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                  {t.myFarm.stage}
                </label>
                <input
                  id="farm-stage"
                  type="text"
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="farm-notes" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                {t.myFarm.notes}
              </label>
              <textarea
                id="farm-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full p-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving || !cropName.trim()}
            className="w-full min-h-[48px] rounded-xl bg-[#14532D] text-white font-semibold text-sm hover:bg-[#14532D]/90 disabled:opacity-45"
          >
            {t.myFarm.saveCrop}
          </button>
        </form>

        {/* Crops List with Estimated Growth Progress */}
        <div className="lg:col-span-7 space-y-3">
          {crops.length === 0 ? (
            <div className="glass-panel rounded-3xl p-8 text-center space-y-2">
              <Sprout className="w-8 h-8 text-[#14532D]/60 mx-auto" />
              <p className="text-sm text-[#1F2937]/75">{t.myFarm.emptyState}</p>
            </div>
          ) : (
            crops.map((crop) => {
              const { growthPercent, daysElapsed, totalDays } = estimateCropGrowth(
                crop.cropName,
                crop.sowingDate
              );
              const barData = [{ name: crop.cropName, growth: growthPercent }];
              const cropAlert = weatherAlerts.find((a) => a.cropId === crop.id);

              return (
                <div
                  key={crop.id}
                  className="glass-panel rounded-2xl p-5 flex items-start justify-between gap-4"
                >
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3 className="font-display text-lg font-bold text-[#14532D]">
                        {crop.cropName}
                      </h3>
                      {crop.variety && (
                        <span className="text-xs font-medium text-[#1F2937]/65">
                          {crop.variety}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#1F2937]/75 font-mono-num">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#14532D]" />
                        {crop.sowingDate}
                      </span>
                      {crop.areaAcres != null && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{crop.areaAcres} acres</span>
                        </>
                      )}
                      {crop.stage && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-sans font-semibold text-[#14532D]">
                            {crop.stage}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Recharts Horizontal Growth Progress Bar */}
                    <div className="pt-2 space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#14532D]">{growthLabel}</span>
                        <span className="font-mono-num text-[#1F2937]/80">
                          <strong className="text-[#14532D]">{growthPercent}%</strong> · {daysElapsed}/
                          {totalDays} {daysLabel}
                        </span>
                      </div>
                      <div className="h-[22px] w-full min-w-0">
                        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                          <BarChart
                            data={barData}
                            layout="vertical"
                            margin={{ top: 4, right: 0, bottom: 4, left: 0 }}
                          >
                            <XAxis type="number" domain={[0, 100]} hide />
                            <YAxis type="category" dataKey="name" hide />
                            <Tooltip
                              cursor={false}
                              contentStyle={{
                                backgroundColor: '#FFFFFF',
                                borderColor: 'rgba(20, 83, 45, 0.2)',
                                borderRadius: '10px',
                                fontSize: '12px',
                              }}
                              formatter={(value) => [`${value ?? 0}%`, growthLabel]}
                            />
                            <Bar
                              dataKey="growth"
                              barSize={10}
                              radius={[6, 6, 6, 6]}
                              fill={growthPercent >= 90 ? '#FACC15' : '#22C55E'}
                              background={{ fill: '#E8F0E5', radius: 6 }}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {crop.notes && <p className="text-sm text-[#1F2937]/80">{crop.notes}</p>}

                    {cropAlert && (
                      <button
                        type="button"
                        onClick={onOpenAlerts}
                        className="w-full text-left rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-[#14532D] flex items-center justify-between gap-2 hover:bg-amber-100/70"
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" />
                          <span className="truncate">{cropAlert.title}</span>
                        </span>
                        <span className="font-mono-num text-red-700 shrink-0">
                          {cropAlert.metricBadge}
                        </span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => void onRemoveCrop(crop.id)}
                    aria-label={t.myFarm.deleteCrop}
                    className="min-w-[44px] min-h-[44px] rounded-xl border border-red-200 text-red-700 hover:bg-red-50 flex items-center justify-center shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
