import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Droplets,
  FlaskConical,
  ImagePlus,
  Loader2,
  MapPin,
  Plus,
  ShieldAlert,
  Sprout,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import { RevealBlock, TiltGlassCard } from './MotionPrimitives';

const SOIL_TYPES = [
  'Black Cotton Soil',
  'Red Loamy Soil',
  'Alluvial Soil',
  'Sandy Loam',
  'Clay Loam',
];

const SEASONS = ['Kharif (Monsoon)', 'Rabi (Winter)', 'Zaid (Summer)'];

const WATER_OPTIONS = [
  'Rainfed only',
  'Borewell / Open Well',
  'Canal Irrigation',
  'Drip / Sprinkler',
];

export function CropSoilAdvisorView({
  language,
  profile,
  onSpeakText,
  onAddCrop,
}) {
  const [activeTab, setActiveTab] = useState('crop');

  // Crop Recommendation state
  const [location, setLocation] = useState(
    [profile.village, profile.district, profile.state].filter(Boolean).join(', ') || 'Vijayawada, Andhra Pradesh'
  );
  const [soilType, setSoilType] = useState(profile.soilType || 'Black Cotton Soil');
  const [season, setSeason] = useState(SEASONS[0]);
  const [waterAvailability, setWaterAvailability] = useState(
    profile.irrigationMethod || WATER_OPTIONS[1]
  );
  const [farmSizeAcres, setFarmSizeAcres] = useState(String(profile.farmSizeAcres ?? 2));
  const [notes, setNotes] = useState('');
  const [cropLoading, setCropLoading] = useState(false);
  const [cropError, setCropError] = useState(null);
  const [cropResult, setCropResult] = useState(null);
  const [addedCrops, setAddedCrops] = useState([]);

  // Soil Health state
  const [soilName, setSoilName] = useState(profile.soilType || 'Black Cotton Soil');
  const [plannedCrop, setPlannedCrop] = useState('');
  const [ph, setPh] = useState('');
  const [nitrogen, setNitrogen] = useState('');
  const [phosphorus, setPhosphorus] = useState('');
  const [potassium, setPotassium] = useState('');
  const [organicCarbon, setOrganicCarbon] = useState('');
  const [reportNotes, setReportNotes] = useState('');
  const [soilImagePreview, setSoilImagePreview] = useState(null);
  const [soilImageBase64, setSoilImageBase64] = useState(null);
  const [soilImageMime, setSoilImageMime] = useState('image/jpeg');
  const [soilLoading, setSoilLoading] = useState(false);
  const [soilError, setSoilError] = useState(null);
  const [soilResult, setSoilResult] = useState(null);

  const copy =
    language === 'te'
      ? {
          title: 'పంట & నేల AI సలహాదారు',
          subtitle: 'మీ నేల రకం, సీజన్ మరియు నీటి వనరుల ఆధారంగా పంట సిఫార్సులు & నేల ఆరోగ్య విశ్లేషణ.',
          tabCrop: 'AI పంట సిఫార్సు',
          tabSoil: 'నేల ఆరోగ్య సహాయకుడు',
          locationLabel: 'గ్రామం / జిల్లా / రాష్ట్రం',
          soilTypeLabel: 'నేల రకం',
          seasonLabel: 'పంట కాలం (సీజన్)',
          waterLabel: 'నీటి లభ్యత',
          areaLabel: 'పొలం విస్తీర్ణం (ఎకరాలు)',
          notesLabel: 'అదనపు వివరాలు (ఐచ్ఛికం)',
          notesPlaceholder: 'ఉదా: గతంలో పత్తి వేసాము, మార్కెట్‌కు సమీపంలో ఉంది...',
          recommendBtn: 'పంటలు సూచించండి',
          recommending: 'సూచనలు సిద్ధం చేస్తున్నాము...',
          speakSummary: 'వినండి',
          idealCond: 'అనుకూల పరిస్థితులు',
          waterNeed: 'నీటి అవసరాలు',
          risksLabel: 'గమనించాల్సిన నష్టాలు / జాగ్రత్తలు',
          careTips: 'ప్రాథమిక సంరక్షణ సూచనలు',
          addFarmBtn: 'నా పొలంలో చేర్చండి',
          addedFarm: 'పొలంలో చేర్చబడింది',
          plannedCropLabel: 'వేయాలనుకునే / ప్రస్తుత పంట (ఐచ్ఛికం)',
          uploadCardLabel: 'నేల ఆరోగ్య కార్డు (Soil Health Card) ఫోటో అప్‌లోడ్ చేయండి (ఐచ్ఛికం)',
          uploadCardBtn: 'ఫోటో ఎంచుకోండి',
          phLabel: 'pH విలువ',
          nLabel: 'నత్రజని (N)',
          pLabel: 'భాస్వరం (P)',
          kLabel: 'పొటాష్ (K)',
          ocLabel: 'సేంద్రీయ కర్బనం (OC %)',
          reportNotesLabel: 'మట్టి పరీక్ష వివరాలు / గమనికలు',
          analyzeSoilBtn: 'నేల ఆరోగ్యం విశ్లేషించండి',
          analyzingSoil: 'నేల వివరాలను పరిశీలిస్తున్నాము...',
          observationsTitle: 'పోషకాల పరిశీలనలు',
          stepsTitle: 'నేల మెరుగుదల సూచనలు',
          suitableCropsTitle: 'ఈ నేలకు అనుకూలమైన పంటలు',
          disclaimer: 'ఖచ్చితమైన NPK మోతాదు కోసం మీ సమీప కృషి విజ్ఞాన కేంద్రం (KVK) లేదా మట్టి పరీక్ష ప్రయోగశాల సలహా తీసుకోండి.',
        }
      : language === 'hi'
        ? {
            title: 'फसल और मिट्टी AI सलाहकार',
            subtitle: 'आपकी मिट्टी, मौसम और पानी के अनुसार सही फसल सुझाव और मिट्टी स्वास्थ्य जांच।',
            tabCrop: 'AI फसल सुझाव',
            tabSoil: 'मिट्टी स्वास्थ्य सहायक',
            locationLabel: 'गाँव / जिला / राज्य',
            soilTypeLabel: 'मिट्टी का प्रकार',
            seasonLabel: 'फसल मौसम (सीज़न)',
            waterLabel: 'सिंचाई / पानी की सुविधा',
            areaLabel: 'खेत का रकबा (एकड़)',
            notesLabel: 'अतिरिक्त जानकारी (वैकल्पिक)',
            notesPlaceholder: 'उदा: पिछली फसल गेहूं थी, कम पानी वाली फसल चाहिए...',
            recommendBtn: 'उपयुक्त फसलें जानें',
            recommending: 'सुझाव तैयार हो रहे हैं...',
            speakSummary: 'सुनें',
            idealCond: 'अनुकूल परिस्थितियां',
            waterNeed: 'पानी की आवश्यकता',
            risksLabel: 'संभावित जोखिम व सावधानियां',
            careTips: 'मुख्य देखभाल सुझाव',
            addFarmBtn: 'मेरे खेत में जोड़ें',
            addedFarm: 'खेत में जोड़ा गया',
            plannedCropLabel: 'वर्तमान या अगली फसल (वैकल्पिक)',
            uploadCardLabel: 'सॉइल हेल्थ कार्ड फोटो अपलोड करें (वैकल्पिक)',
            uploadCardBtn: 'फोटो चुनें',
            phLabel: 'मिट्टी का pH',
            nLabel: 'नाइट्रोजन (N)',
            pLabel: 'फास्फोरस (P)',
            kLabel: 'पोटाश (K)',
            ocLabel: 'ऑर्गेनिक कार्बन (%)',
            reportNotesLabel: 'मिट्टी रिपोर्ट के अन्य विवरण',
            analyzeSoilBtn: 'मिट्टी की जांच करें',
            analyzingSoil: 'मिट्टी रिपोर्ट का विश्लेषण हो रहा है...',
            observationsTitle: 'पोषक तत्वों का अवलोकन',
            stepsTitle: 'मिट्टी सुधार के उपाय',
            suitableCropsTitle: 'इस मिट्टी के लिए उपयुक्त फसलें',
            disclaimer: 'सटीक उर्वरक मात्रा के लिए नजदीकी कृषि विज्ञान केंद्र (KVK) या मृदा परीक्षण प्रयोगशाला से पुष्टि करें।',
          }
        : {
            title: 'Crop & Soil AI Advisor',
            subtitle: 'Tailored crop planning and Soil Health Card analysis grounded in your farm profile.',
            tabCrop: 'AI Crop Planning',
            tabSoil: 'Soil Health Assistant',
            locationLabel: 'Village / District / State',
            soilTypeLabel: 'Soil Type',
            seasonLabel: 'Cropping Season',
            waterLabel: 'Water & Irrigation Source',
            areaLabel: 'Farm Area (Acres)',
            notesLabel: 'Additional Notes (optional)',
            notesPlaceholder: 'e.g., Looking for short-duration pulse or drought-tolerant variety...',
            recommendBtn: 'Get Crop Recommendations',
            recommending: 'Analyzing local soil & season...',
            speakSummary: 'Speak',
            idealCond: 'Growing Conditions',
            waterNeed: 'Water Requirements',
            risksLabel: 'Possible Risks',
            careTips: 'Starter Care Tips',
            addFarmBtn: 'Add to My Farm',
            addedFarm: 'Added to Farm',
            plannedCropLabel: 'Planned or Current Crop (optional)',
            uploadCardLabel: 'Upload Soil Health Card Photo (optional)',
            uploadCardBtn: 'Choose Photo',
            phLabel: 'Soil pH',
            nLabel: 'Nitrogen (N)',
            pLabel: 'Phosphorus (P)',
            kLabel: 'Potassium (K)',
            ocLabel: 'Organic Carbon (%)',
            reportNotesLabel: 'Soil Report Notes',
            analyzeSoilBtn: 'Analyze Soil Health',
            analyzingSoil: 'Reviewing soil health details...',
            observationsTitle: 'Nutrient Observations',
            stepsTitle: 'Soil Improvement Plan',
            suitableCropsTitle: 'Suitable Crops for This Soil',
            disclaimer: 'Consult your nearest Krishi Vigyan Kendra (KVK) or Soil Testing Lab before finalizing fertilizer dosages.',
          };

  const handleCropRecommend = async (e) => {
    e.preventDefault();
    setCropLoading(true);
    setCropError(null);
    try {
      const resp = await fetch('/api/crop-recommendation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location,
          soilType,
          season,
          waterAvailability,
          farmSizeAcres: Number(farmSizeAcres) || 2,
          notes,
          language,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Failed to generate crop recommendations.');
      setCropResult(data);
    } catch (err) {
      setCropError(err instanceof Error ? err.message : 'Unable to fetch recommendations.');
    } finally {
      setCropLoading(false);
    }
  };

  const handleAddRecommendedCrop = async (cropName, idealConditions) => {
    await onAddCrop({
      cropName,
      areaAcres: Number(farmSizeAcres) || 1,
      sowingDate: new Date().toISOString().slice(0, 10),
      stage: 'Planned',
      notes: (idealConditions || '').slice(0, 220),
    });
    setAddedCrops((prev) => [...prev, cropName]);
  };

  const handleSoilImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setSoilError('Please choose a JPEG, PNG, or WEBP photo.');
      return;
    }
    setSoilError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx > -1) {
        setSoilImagePreview(dataUrl);
        setSoilImageBase64(dataUrl.slice(commaIdx + 1));
        setSoilImageMime(file.type || 'image/jpeg');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzeSoil = async (e) => {
    e.preventDefault();
    setSoilLoading(true);
    setSoilError(null);
    try {
      const resp = await fetch('/api/soil-health/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          soilType: soilName,
          cropName: plannedCrop,
          ph,
          nitrogen,
          phosphorus,
          potassium,
          organicCarbon,
          reportNotes,
          imageBase64: soilImageBase64 || undefined,
          imageMimeType: soilImageBase64 ? soilImageMime : undefined,
          language,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Soil analysis failed.');
      setSoilResult(data);
    } catch (err) {
      setSoilError(err instanceof Error ? err.message : 'Unable to analyze soil report.');
    } finally {
      setSoilLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14532D]">
            {copy.title}
          </h1>
          <p className="text-sm text-[#1F2937]/75 mt-1">{copy.subtitle}</p>
        </div>

        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label={copy.title}
          className="inline-flex p-1 rounded-2xl glass-panel self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'crop'}
            onClick={() => setActiveTab('crop')}
            className={`min-h-[42px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'crop'
                ? 'bg-[#14532D] text-white shadow-sm'
                : 'text-[#14532D] hover:bg-[#14532D]/5'
            }`}
          >
            <Sprout className="w-4 h-4" />
            <span>{copy.tabCrop}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'soil'}
            onClick={() => setActiveTab('soil')}
            className={`min-h-[42px] px-4 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeTab === 'soil'
                ? 'bg-[#14532D] text-white shadow-sm'
                : 'text-[#14532D] hover:bg-[#14532D]/5'
            }`}
          >
            <FlaskConical className="w-4 h-4" />
            <span>{copy.tabSoil}</span>
          </button>
        </div>
      </div>

      {activeTab === 'crop' ? (
        <div className="space-y-6">
          <form onSubmit={(e) => void handleCropRecommend(e)} className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label htmlFor="rec-loc" className="block text-xs font-semibold text-[#14532D] mb-1.5">
                  <MapPin className="w-3.5 h-3.5 inline mr-1" />
                  {copy.locationLabel}
                </label>
                <input
                  id="rec-loc"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#14532D]/20 glass-input text-sm"
                />
              </div>

              <div>
                <label htmlFor="rec-soil" className="block text-xs font-semibold text-[#14532D] mb-1.5">
                  {copy.soilTypeLabel}
                </label>
                <select
                  id="rec-soil"
                  value={soilType}
                  onChange={(e) => setSoilType(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#14532D]/20 glass-input text-sm"
                >
                  {SOIL_TYPES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                  {profile.soilType && !SOIL_TYPES.includes(profile.soilType) && (
                    <option value={profile.soilType}>{profile.soilType}</option>
                  )}
                </select>
              </div>

              <div>
                <label htmlFor="rec-season" className="block text-xs font-semibold text-[#14532D] mb-1.5">
                  <Sun className="w-3.5 h-3.5 inline mr-1" />
                  {copy.seasonLabel}
                </label>
                <select
                  id="rec-season"
                  value={season}
                  onChange={(e) => setSeason(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#14532D]/20 glass-input text-sm"
                >
                  {SEASONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="rec-water" className="block text-xs font-semibold text-[#14532D] mb-1.5">
                  <Droplets className="w-3.5 h-3.5 inline mr-1" />
                  {copy.waterLabel}
                </label>
                <select
                  id="rec-water"
                  value={waterAvailability}
                  onChange={(e) => setWaterAvailability(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#14532D]/20 glass-input text-sm"
                >
                  {WATER_OPTIONS.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                  {!WATER_OPTIONS.includes(waterAvailability) && waterAvailability && (
                    <option value={waterAvailability}>{waterAvailability}</option>
                  )}
                </select>
              </div>

              <div>
                <label htmlFor="rec-area" className="block text-xs font-semibold text-[#14532D] mb-1.5">
                  {copy.areaLabel}
                </label>
                <input
                  id="rec-area"
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={farmSizeAcres}
                  onChange={(e) => setFarmSizeAcres(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#14532D]/20 glass-input text-sm font-mono-num"
                />
              </div>

              <div>
                <label htmlFor="rec-notes" className="block text-xs font-semibold text-[#14532D] mb-1.5">
                  {copy.notesLabel}
                </label>
                <input
                  id="rec-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={copy.notesPlaceholder}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#14532D]/20 glass-input text-sm"
                />
              </div>
            </div>

            {cropError && (
              <p className="text-sm text-red-800 bg-red-50/90 border border-red-200 rounded-xl px-4 py-2.5">
                {cropError}
              </p>
            )}

            <button
              type="submit"
              disabled={cropLoading}
              data-magnetic="true"
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#14532D] hover:bg-[#14532D]/90 text-white text-sm font-bold inline-flex items-center gap-2 disabled:opacity-50"
            >
              {cropLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sprout className="w-4 h-4 text-[#FACC15]" />}
              <span>{cropLoading ? copy.recommending : copy.recommendBtn}</span>
            </button>
          </form>

          {cropResult && (
            <RevealBlock className="space-y-5">
              {cropResult.guidanceNotice && (
                <div className="rounded-2xl bg-amber-50/90 border border-amber-300/80 p-4 flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                    {cropResult.guidanceNotice}
                  </p>
                </div>
              )}

              <div className="glass-panel rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm sm:text-base text-[#1F2937] leading-relaxed">
                  {cropResult.summary}
                </p>
                <button
                  type="button"
                  onClick={() => onSpeakText(cropResult.summary)}
                  className="min-h-[42px] px-4 rounded-xl border border-[#14532D]/20 bg-white/80 text-[#14532D] text-xs font-bold inline-flex items-center gap-2 shrink-0 hover:bg-white"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{copy.speakSummary}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {(cropResult.recommendations || []).map((rec, idx) => {
                  const isAdded = addedCrops.includes(rec.cropName);
                  return (
                    <TiltGlassCard
                      key={`${rec.cropName}-${idx}`}
                      className="rounded-3xl p-5 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="font-display text-lg font-bold text-[#14532D]">
                            {rec.cropName}
                          </h2>
                          <span className="font-mono-num text-xs font-semibold text-[#14532D]/80 shrink-0">
                            ~{rec.expectedDurationDays}d
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm text-[#1F2937]/85 leading-relaxed">
                          {rec.suitabilityNote}
                        </p>

                        <div className="pt-2 border-t border-[#14532D]/10 space-y-1">
                          <p className="text-xs font-semibold text-[#14532D]">{copy.idealCond}</p>
                          <p className="text-xs text-[#1F2937]/80 leading-relaxed">
                            {rec.idealConditions}
                          </p>
                        </div>

                        {rec.waterRequirements && (
                          <div className="pt-2 border-t border-[#14532D]/10 space-y-1">
                            <p className="text-xs font-semibold text-[#14532D] flex items-center gap-1">
                              <Droplets className="w-3.5 h-3.5 text-sky-700" />
                              <span>{copy.waterNeed}</span>
                            </p>
                            <p className="text-xs text-[#1F2937]/80 leading-relaxed">
                              {rec.waterRequirements}
                            </p>
                          </div>
                        )}

                        {rec.possibleRisks && (
                          <div className="pt-2 border-t border-[#14532D]/10 space-y-1">
                            <p className="text-xs font-semibold text-amber-900 flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                              <span>{copy.risksLabel}</span>
                            </p>
                            <p className="text-xs text-[#1F2937]/80 leading-relaxed">
                              {rec.possibleRisks}
                            </p>
                          </div>
                        )}

                        {rec.careTips && rec.careTips.length > 0 && (
                          <div className="pt-2 border-t border-[#14532D]/10 space-y-1.5">
                            <p className="text-xs font-semibold text-[#14532D]">{copy.careTips}</p>
                            <ul className="space-y-1 text-xs text-[#1F2937]/80 list-disc pl-4">
                              {rec.careTips.slice(0, 3).map((tip, i) => (
                                <li key={i}>{tip}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      <div className="pt-2 flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isAdded}
                          onClick={() => void handleAddRecommendedCrop(rec.cropName, rec.idealConditions)}
                          className={`flex-1 min-h-[42px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                            isAdded
                              ? 'bg-[#DCFCE7] text-[#14532D] border border-[#22C55E]/40'
                              : 'bg-[#14532D] text-white hover:bg-[#14532D]/90'
                          }`}
                        >
                          {isAdded ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5 text-[#FACC15]" />}
                          <span>{isAdded ? copy.addedFarm : copy.addFarmBtn}</span>
                        </button>
                      </div>
                    </TiltGlassCard>
                  );
                })}
              </div>
            </RevealBlock>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <form onSubmit={(e) => void handleAnalyzeSoil(e)} className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label htmlFor="soil-type-in" className="block text-xs font-semibold text-[#14532D] mb-1.5">
                  {copy.soilTypeLabel}
                </label>
                <input
                  id="soil-type-in"
                  type="text"
                  value={soilName}
                  onChange={(e) => setSoilName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#14532D]/20 glass-input text-sm"
                />
              </div>

              <div>
                <label htmlFor="soil-crop-in" className="block text-xs font-semibold text-[#14532D] mb-1.5">
                  {copy.plannedCropLabel}
                </label>
                <input
                  id="soil-crop-in"
                  type="text"
                  value={plannedCrop}
                  onChange={(e) => setPlannedCrop(e.target.value)}
                  placeholder="e.g., Chilli, Paddy, Groundnut"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#14532D]/20 glass-input text-sm"
                />
              </div>

              <div>
                <label htmlFor="soil-ph-in" className="block text-xs font-semibold text-[#14532D] mb-1.5">
                  {copy.phLabel}
                </label>
                <input
                  id="soil-ph-in"
                  type="text"
                  value={ph}
                  onChange={(e) => setPh(e.target.value)}
                  placeholder="e.g., 6.8"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#14532D]/20 glass-input text-sm font-mono-num"
                />
              </div>

              <div>
                <label htmlFor="soil-n-in" className="block text-xs font-semibold text-[#14532D] mb-1.5">
                  {copy.nLabel}
                </label>
                <input
                  id="soil-n-in"
                  type="text"
                  value={nitrogen}
                  onChange={(e) => setNitrogen(e.target.value)}
                  placeholder="e.g., Low / 180 kg/ha"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#14532D]/20 glass-input text-sm"
                />
              </div>

              <div>
                <label htmlFor="soil-p-in" className="block text-xs font-semibold text-[#14532D] mb-1.5">
                  {copy.pLabel}
                </label>
                <input
                  id="soil-p-in"
                  type="text"
                  value={phosphorus}
                  onChange={(e) => setPhosphorus(e.target.value)}
                  placeholder="e.g., Medium / 22 kg/ha"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#14532D]/20 glass-input text-sm"
                />
              </div>

              <div>
                <label htmlFor="soil-k-in" className="block text-xs font-semibold text-[#14532D] mb-1.5">
                  {copy.kLabel}
                </label>
                <input
                  id="soil-k-in"
                  type="text"
                  value={potassium}
                  onChange={(e) => setPotassium(e.target.value)}
                  placeholder="e.g., High / 260 kg/ha"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#14532D]/20 glass-input text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-4">
                <label htmlFor="soil-oc-in" className="block text-xs font-semibold text-[#14532D] mb-1.5">
                  {copy.ocLabel}
                </label>
                <input
                  id="soil-oc-in"
                  type="text"
                  value={organicCarbon}
                  onChange={(e) => setOrganicCarbon(e.target.value)}
                  placeholder="e.g., 0.45%"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#14532D]/20 glass-input text-sm font-mono-num"
                />
              </div>

              <div className="lg:col-span-8">
                <label htmlFor="soil-notes-in" className="block text-xs font-semibold text-[#14532D] mb-1.5">
                  {copy.reportNotesLabel}
                </label>
                <input
                  id="soil-notes-in"
                  type="text"
                  value={reportNotes}
                  onChange={(e) => setReportNotes(e.target.value)}
                  placeholder={copy.notesPlaceholder}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#14532D]/20 glass-input text-sm"
                />
              </div>
            </div>

            {/* Optional Soil Health Card Photo Upload */}
            <div className="pt-2 border-t border-[#14532D]/10 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#14532D]">{copy.uploadCardLabel}</p>
                <div className="flex items-center gap-3">
                  <label className="min-h-[42px] px-4 rounded-xl border border-[#14532D]/25 bg-white/80 hover:bg-white text-xs font-bold text-[#14532D] inline-flex items-center gap-2 cursor-pointer">
                    <ImagePlus className="w-4 h-4" />
                    <span>{copy.uploadCardBtn}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleSoilImageChange}
                      className="sr-only"
                    />
                  </label>
                  {soilImagePreview && (
                    <div className="flex items-center gap-2">
                      <img
                        src={soilImagePreview}
                        alt="Uploaded Soil Health Card"
                        className="w-11 h-11 rounded-lg object-cover border border-[#14532D]/20"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setSoilImagePreview(null);
                          setSoilImageBase64(null);
                        }}
                        aria-label="Remove soil report photo"
                        className="min-w-[34px] min-h-[34px] rounded-lg border border-red-200 text-red-700 flex items-center justify-center hover:bg-red-50"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={soilLoading}
                data-magnetic="true"
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#14532D] hover:bg-[#14532D]/90 text-white text-sm font-bold inline-flex items-center gap-2 disabled:opacity-50"
              >
                {soilLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FlaskConical className="w-4 h-4 text-[#FACC15]" />}
                <span>{soilLoading ? copy.analyzingSoil : copy.analyzeSoilBtn}</span>
              </button>
            </div>

            {soilError && (
              <p className="text-sm text-red-800 bg-red-50/90 border border-red-200 rounded-xl px-4 py-2.5">
                {soilError}
              </p>
            )}
          </form>

          {soilResult && (
            <RevealBlock className="space-y-5">
              <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <p className="text-sm sm:text-base text-[#1F2937] leading-relaxed flex-1">
                    {soilResult.soilSummary}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSpeakText(soilResult.spokenSummary || soilResult.soilSummary)}
                    className="min-h-[42px] px-4 rounded-xl border border-[#14532D]/20 bg-white/80 text-[#14532D] text-xs font-bold inline-flex items-center gap-2 shrink-0 hover:bg-white"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{copy.speakSummary}</span>
                  </button>
                </div>
                <p className="text-xs text-[#14532D]/75 border-t border-[#14532D]/10 pt-2.5">
                  {copy.disclaimer}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="glass-card rounded-3xl p-5 space-y-3">
                  <h2 className="font-display text-base font-bold text-[#14532D]">
                    {copy.observationsTitle}
                  </h2>
                  <ul className="space-y-2 text-xs sm:text-sm text-[#1F2937]/85 list-disc pl-4">
                    {(soilResult.nutrientObservations || []).map((obs, i) => (
                      <li key={i}>{obs}</li>
                    ))}
                  </ul>
                </div>

                <div className="glass-card rounded-3xl p-5 space-y-3">
                  <h2 className="font-display text-base font-bold text-[#14532D]">
                    {copy.stepsTitle}
                  </h2>
                  <ul className="space-y-2 text-xs sm:text-sm text-[#1F2937]/85 list-disc pl-4">
                    {(soilResult.improvementSteps || []).map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ul>
                </div>

                <div className="glass-card rounded-3xl p-5 space-y-3">
                  <h2 className="font-display text-base font-bold text-[#14532D]">
                    {copy.suitableCropsTitle}
                  </h2>
                  <ul className="divide-y divide-[#14532D]/10 text-sm">
                    {(soilResult.suitableCrops || []).map((cropItem, i) => (
                      <li key={i} className="py-2 flex items-center justify-between gap-2">
                        <span className="font-medium text-[#1F2937]">{cropItem}</span>
                        <button
                          type="button"
                          onClick={() => void handleAddRecommendedCrop(cropItem, soilResult.soilSummary)}
                          disabled={addedCrops.includes(cropItem)}
                          className="text-xs font-bold text-[#14532D] hover:underline disabled:opacity-50"
                        >
                          {addedCrops.includes(cropItem) ? copy.addedFarm : `+ ${copy.addFarmBtn}`}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </RevealBlock>
          )}
        </div>
      )}
    </div>
  );
}
