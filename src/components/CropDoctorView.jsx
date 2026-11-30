import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ClipboardList,
  Image as ImageIcon,
  Loader2,
  Mic,
  MicOff,
  ShieldAlert,
  Volume2,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';

export function CropDoctorView({
  language,
  voiceState,
  diagnoses = [],
  demoSampleTrigger = 0,
  onRecordSymptoms,
  onStopListening,
  onSpeakText,
  onSaveDiagnosis,
  onAskFollowUp,
}) {
  const t = TRANSLATIONS[language];
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const lastDemoTriggerRef = useRef(0);

  const [previewUrl, setPreviewUrl] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [imageMime, setImageMime] = useState('image/jpeg');
  const [symptomsText, setSymptomsText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [isRecordingSymptoms, setIsRecordingSymptoms] = useState(false);

  const runAnalysis = useCallback(
    async (b64, mime, symptoms) => {
      if (!b64) return;
      setAnalyzing(true);
      setError(null);
      try {
        const resp = await fetch('/api/crop-doctor/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: b64,
            mimeType: mime,
            symptomsText: symptoms,
            language,
          }),
        });
        const data = await resp.json();
        if (!resp.ok) {
          throw new Error(data.error || 'Analysis failed.');
        }
        setResult(data);
        onSaveDiagnosis(data);
        if (data.spokenSummary) {
          onSpeakText(data.spokenSummary);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to analyze photo.');
      } finally {
        setAnalyzing(false);
      }
    },
    [language, onSaveDiagnosis, onSpeakText]
  );

  useEffect(() => {
    if (!demoSampleTrigger || demoSampleTrigger === lastDemoTriggerRef.current) return;
    lastDemoTriggerRef.current = demoSampleTrigger;
    let cancelled = false;

    const loadSampleLeafAndAnalyze = async () => {
      try {
        const imgResp = await fetch('/src/assets/images/crop_doctor_preview_1796009775275.jpg');
        if (!imgResp.ok) return;
        const blob = await imgResp.blob();
        const reader = new FileReader();
        reader.onloadend = () => {
          if (cancelled) return;
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          if (!dataUrl) return;
          const commaIdx = dataUrl.indexOf(',');
          const b64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
          const mime = blob.type || 'image/jpeg';
          const sampleNote =
            language === 'te'
              ? 'మిరప & టమాటా ఆకుల ఆరోగ్యం మరియు ప్రారంభ మచ్చల పరిశీలన (Demo sample leaf)'
              : language === 'hi'
                ? 'मिर्च और टमाटर की पत्तियों पर हल्के धब्बों और स्वास्थ्य की जांच (Demo sample)'
                : 'Sample chilli & tomato leaves inspection for early leaf spot or nutrient stress.';
          setPreviewUrl(dataUrl);
          setImageMime(mime);
          setImageBase64(b64);
          setSymptomsText(sampleNote);
          void runAnalysis(b64, mime, sampleNote);
        };
        reader.readAsDataURL(blob);
      } catch {
        // Ignore if asset read fails
      }
    };

    void loadSampleLeafAndAnalyze();
    return () => {
      cancelled = true;
    };
  }, [demoSampleTrigger, language, runAnalysis]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Please select a JPEG, PNG, or WEBP plant photograph.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('Image is too large (max 8 MB). Please choose a smaller photo.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl === 'string') {
        setPreviewUrl(dataUrl);
        setImageMime(file.type);
        const commaIdx = dataUrl.indexOf(',');
        setImageBase64(commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleVoiceSymptomToggle = async () => {
    if (isRecordingSymptoms || voiceState === 'listening') {
      const transcript = await onStopListening();
      setIsRecordingSymptoms(false);
      if (transcript) {
        setSymptomsText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    } else {
      setIsRecordingSymptoms(true);
      await onRecordSymptoms();
    }
  };

  const handleAnalyze = async () => {
    await runAnalysis(imageBase64, imageMime, symptomsText);
  };

  const historyTitle =
    language === 'te'
      ? 'పంట ఆరోగ్య పరీక్ష చరిత్ర'
      : language === 'hi'
        ? 'फसल स्वास्थ्य जांच इतिहास'
        : 'Crop Health History';

  const historyEmpty =
    language === 'te'
      ? 'మీరు పరీక్షించిన ఆకుల నివేదికలు ఇక్కడ సేవ్ చేయబడతాయి.'
      : language === 'hi'
        ? 'आपकी पिछली फसल जांच रिपोर्ट यहाँ सहेजी जाएंगी।'
        : 'Saved leaf analyses and preliminary guidance appear here for easy reference.';

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14532D]">
          {t.cropDoctor.title}
        </h1>
        <p className="text-sm text-[#1F2937]/75 mt-1">{t.cropDoctor.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Upload & Symptom Input */}
        <section className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#14532D]/15 bg-[#F8FAF0] relative">
            <img
              src={previewUrl || '/src/assets/images/crop_doctor_preview_1796009775275.jpg'}
              alt={previewUrl ? 'Uploaded crop sample' : 'Healthy green chili and tomato leaves reference'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            {!previewUrl && (
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-4">
                <p className="text-xs sm:text-sm text-white font-medium">
                  {t.cropDoctor.subtitle}
                </p>
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#14532D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#14532D]/90"
            >
              <Camera className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.cropDoctor.takePhoto}</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#14532D]/25 bg-[#F8FAF0] text-[#14532D] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#14532D]/5"
            >
              <ImageIcon className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.cropDoctor.uploadPhoto}</span>
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="crop-symptoms" className="text-sm font-semibold text-[#14532D]">
                {t.cropDoctor.describeSymptoms}
              </label>
              <button
                type="button"
                onClick={() => void handleVoiceSymptomToggle()}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 ${
                  isRecordingSymptoms
                    ? 'bg-[#22C55E] text-[#14532D]'
                    : 'bg-[#14532D]/10 text-[#14532D] hover:bg-[#14532D]/20'
                }`}
              >
                {isRecordingSymptoms ? (
                  <>
                    <MicOff className="w-4 h-4" />
                    <span>Stop</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" />
                    <span>Voice</span>
                  </>
                )}
              </button>
            </div>
            <textarea
              id="crop-symptoms"
              rows={3}
              value={symptomsText}
              onChange={(e) => setSymptomsText(e.target.value)}
              placeholder={t.cropDoctor.describeSymptoms}
              className="w-full rounded-2xl border border-[#14532D]/20 glass-input p-3 text-sm text-[#1F2937] focus:outline-2 focus:outline-[#14532D]"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleAnalyze()}
            disabled={!imageBase64 || analyzing}
            data-magnetic="true"
            className="w-full min-h-[52px] rounded-2xl bg-[#14532D] hover:bg-[#14532D]/90 disabled:opacity-45 text-white font-display font-bold text-base inline-flex items-center justify-center gap-2"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>{t.cropDoctor.analyzing}</span>
              </>
            ) : (
              <span>{t.cropDoctor.analyzeBtn}</span>
            )}
          </button>
        </section>

        {/* Diagnosis Result Panel */}
        <section className="lg:col-span-7 space-y-4">
          <div className="bg-amber-50 border border-amber-300/80 rounded-2xl p-4 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
              {t.cropDoctor.disclaimer}
            </p>
          </div>

          {result ? (
            <div className="glass-panel rounded-3xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#14532D]/10 pb-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#14532D]/70">
                    {t.cropDoctor.cropName} · {result.cropName}
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#14532D]">
                    {result.possibleIssue}
                  </h2>
                  <p className="text-xs font-medium text-[#1F2937]/75">
                    {t.cropDoctor.confidence}: {result.confidenceLevel}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSpeakText(result.spokenSummary)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FACC15] text-[#14532D] text-sm font-bold inline-flex items-center gap-2 hover:bg-[#fde047] shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                  {t.replayAudio}
                </button>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#14532D] mb-2">
                  {t.cropDoctor.observedSymptoms}
                </h3>
                <ul className="space-y-1.5 text-sm text-[#1F2937]/85 list-disc pl-5">
                  {(result.observedSymptoms || []).map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#14532D] mb-2">{t.cropDoctor.nextSteps}</h3>
                <ul className="space-y-2">
                  {(result.preliminaryGuidance || []).map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-[#1F2937]">
                      <CheckCircle2 className="w-4 h-4 text-[#22C55E] shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-[#14532D]/10 space-y-3">
                <div>
                  <h3 className="text-sm font-bold text-[#14532D] mb-1">
                    {t.cropDoctor.expertAdvice}
                  </h3>
                  <p className="text-sm text-[#1F2937]/85">{result.whenToConsultExpert}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onAskFollowUp(
                      `Follow-up about ${result.cropName} (${result.possibleIssue}): What safe preventive care should I follow this week?`
                    )
                  }
                  className="min-h-[44px] px-5 py-2.5 rounded-xl border border-[#14532D] text-[#14532D] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#14532D]/5"
                >
                  <Mic className="w-4 h-4" />
                  {t.cropDoctor.askFollowUp}
                </button>
              </div>
            </div>
          ) : (
            <div className="glass-panel rounded-3xl p-8 text-center space-y-3">
              <p className="font-display text-lg font-bold text-[#14532D]">{t.cropDoctor.title}</p>
              <p className="text-sm text-[#1F2937]/75 max-w-md mx-auto">
                {t.cropDoctor.subtitle}
              </p>
            </div>
          )}

          {/* Crop Health History */}
          <div className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-[#14532D]" />
                <h2 className="font-display text-base sm:text-lg font-bold text-[#14532D]">
                  {historyTitle}
                </h2>
              </div>
              <span className="font-mono-num text-xs font-bold text-[#14532D]/75">
                {diagnoses.length}
              </span>
            </div>

            {diagnoses.length === 0 ? (
              <p className="text-xs sm:text-sm text-[#1F2937]/70">{historyEmpty}</p>
            ) : (
              <div className="divide-y divide-[#14532D]/10">
                {diagnoses.slice(0, 6).map((item, idx) => (
                  <div
                    key={item.id || `${item.cropName}-${idx}`}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-semibold text-sm text-[#14532D] truncate">
                        {item.cropName} · {item.possibleIssue}
                      </p>
                      <p className="text-xs text-[#1F2937]/70 font-mono-num">
                        {t.cropDoctor.confidence}: {item.confidenceLevel} ·{' '}
                        {item.analyzedAt ? new Date(item.analyzedAt).toLocaleDateString() : 'Recent'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setResult(item)}
                        className="min-h-[36px] px-3 rounded-lg border border-[#14532D]/20 bg-white/80 text-xs font-semibold text-[#14532D] hover:bg-white"
                      >
                        {t.dashboard.openModule}
                      </button>
                      {item.spokenSummary && (
                        <button
                          type="button"
                          onClick={() => onSpeakText(item.spokenSummary)}
                          aria-label={t.replayAudio}
                          className="min-h-[36px] min-w-[36px] rounded-lg border border-[#14532D]/20 bg-[#F8FAF0] text-[#14532D] flex items-center justify-center"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
