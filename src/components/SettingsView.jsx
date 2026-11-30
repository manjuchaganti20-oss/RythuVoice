import { useEffect, useState } from 'react';
import { BellRing, Check, HardDriveDownload, LogIn, LogOut, Shield, Trash2 } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { getOfflineCacheStats } from '../lib/offlineCache';
import { PWAInstallButton } from './PWAInstallButton';

const IRRIGATION_METHODS = ['Drip', 'Sprinkler', 'Canal / Flood', 'Borewell Furrow', 'Rainfed Only'];

export function SettingsView({
  language,
  user,
  authError,
  profile,
  notificationPrefs,
  onUpdateNotificationPref,
  onSelectLanguage,
  onSaveProfile,
  onSignIn,
  onSignOut,
  onClearLocalData,
}) {
  const t = TRANSLATIONS[language];
  const [village, setVillage] = useState(profile.village || '');
  const [district, setDistrict] = useState(profile.district || '');
  const [stateName, setStateName] = useState(profile.state || '');
  const [soilType, setSoilType] = useState(profile.soilType || '');
  const [farmSize, setFarmSize] = useState(String(profile.farmSizeAcres ?? 2));
  const [irrigationMethod, setIrrigationMethod] = useState(profile.irrigationMethod || 'Drip');
  const [mainCropsSummary, setMainCropsSummary] = useState(profile.mainCropsSummary || '');
  const [primarySowingDate, setPrimarySowingDate] = useState(profile.primarySowingDate || '');
  const [autoPlay, setAutoPlay] = useState(profile.voiceAutoPlay !== false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [cacheStats, setCacheStats] = useState({
    swActive: false,
    cachedThreadsCount: 0,
    cachedMessagesCount: 0,
  });

  useEffect(() => {
    setVillage(profile.village || '');
    setDistrict(profile.district || '');
    setStateName(profile.state || '');
    setSoilType(profile.soilType || '');
    setFarmSize(String(profile.farmSizeAcres ?? 2));
    setIrrigationMethod(profile.irrigationMethod || 'Drip');
    setMainCropsSummary(profile.mainCropsSummary || '');
    setPrimarySowingDate(profile.primarySowingDate || '');
    setAutoPlay(profile.voiceAutoPlay !== false);
  }, [profile]);

  useEffect(() => {
    void getOfflineCacheStats().then(setCacheStats);
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    await onSaveProfile({
      village: village.trim(),
      district: district.trim(),
      state: stateName.trim(),
      soilType: soilType.trim(),
      farmSizeAcres: Number(farmSize) || 0,
      irrigationMethod: irrigationMethod.trim(),
      mainCropsSummary: mainCropsSummary.trim(),
      primarySowingDate: primarySowingDate.trim(),
      voiceAutoPlay: autoPlay,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const smartLabels =
    language === 'te'
      ? {
          irrigation: 'నీటిపారుదల పద్ధతి',
          mainCrops: 'ప్రధాన పంటలు',
          sowingDate: 'ప్రధాన విత్తన తేదీ',
          mainCropsPh: 'ఉదా: మిరప, టమాటా, వరి',
        }
      : language === 'hi'
        ? {
            irrigation: 'सिंचाई का तरीका',
            mainCrops: 'मुख्य फसलें',
            sowingDate: 'मुख्य बुवाई की तारीख',
            mainCropsPh: 'जैसे: टमाटर, धान, गेहूं',
          }
        : {
            irrigation: 'Irrigation Method',
            mainCrops: 'Main Crops',
            sowingDate: 'Primary Sowing Date',
            mainCropsPh: 'e.g., Chilli, Tomato, Paddy',
          };

  const notifLabels =
    language === 'te'
      ? {
          title: 'నోటిఫికేషన్ ప్రాధాన్యతలు',
          weather: 'వాతావరణం & వర్షపు హెచ్చరికలు',
          tasks: 'పంట పనులు & నీటిపారుదల రిమైండర్లు',
          market: 'మార్కెట్ ధరలు & ప్రభుత్వ పథకాల సమాచారం',
        }
      : language === 'hi'
        ? {
            title: 'अलर्ट और सूचना प्राथमिकताएं',
            weather: 'मौसम और भारी बारिश अलर्ट',
            tasks: 'खेती कार्य और सिंचाई रिमाइंडर',
            market: 'मंडी भाव व सरकारी योजना अपडेट',
          }
        : {
            title: 'Notification Preferences',
            weather: 'Weather & heavy rainfall alerts',
            tasks: 'Crop care & irrigation reminders',
            market: 'Market price & scheme announcements',
          };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14532D]">
          {t.settings.title}
        </h1>
        <p className="text-sm text-[#1F2937]/75 mt-1">{t.settings.subtitle}</p>
      </div>

      {/* Account Card */}
      <section className="glass-panel rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={user?.photoURL || '/src/assets/images/farmer_portrait_avatar_1796009776380.jpg'}
            alt="Farmer profile avatar"
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-2xl object-cover border border-[#14532D]/15 shrink-0"
          />
          <div>
            <p className="font-display font-bold text-lg text-[#14532D]">
              {user ? user.displayName || 'Farmer Account' : profile.displayName || 'Guest Mode'}
            </p>
            <p className="text-xs text-[#1F2937]/70">
              {user ? user.email : t.guestModeNotice}
            </p>
            {authError && <p className="text-xs text-red-700 mt-1">{authError}</p>}
          </div>
        </div>

        {user ? (
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#14532D]/25 text-[#14532D] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#14532D]/5 shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.signOut}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void onSignIn()}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14532D] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#14532D]/90 shrink-0"
          >
            <LogIn className="w-4 h-4 text-[#FACC15]" />
            <span>{t.continueWithGoogle}</span>
          </button>
        )}
      </section>

      {/* Language & Smart Farm Profile */}
      <form
        onSubmit={(e) => void handleSave(e)}
        className="glass-panel rounded-3xl p-6 space-y-5"
      >
        <div className="space-y-2">
          <label className="block text-sm font-bold text-[#14532D]">
            {t.settings.languageLabel}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {['te', 'hi', 'en'].map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => void onSelectLanguage(code)}
                className={`min-h-[48px] rounded-xl border text-sm font-bold transition-colors ${
                  language === code
                    ? 'bg-[#14532D] text-white border-[#14532D]'
                    : 'bg-white/75 text-[#14532D] border-[#14532D]/20 hover:border-[#14532D]/50'
                }`}
              >
                {code === 'te' ? 'తెలుగు' : code === 'hi' ? 'हिंदी' : 'English'}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-[#14532D]/10 space-y-4">
          <h2 className="font-display text-base font-bold text-[#14532D]">
            {t.settings.locationSection}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="set-village" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                {t.settings.village}
              </label>
              <input
                id="set-village"
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
              />
            </div>
            <div>
              <label htmlFor="set-district" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                {t.settings.district}
              </label>
              <input
                id="set-district"
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
              />
            </div>
            <div>
              <label htmlFor="set-state" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                {t.settings.state}
              </label>
              <input
                id="set-state"
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
              />
            </div>
            <div>
              <label htmlFor="set-soil" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                {t.settings.soilType}
              </label>
              <input
                id="set-soil"
                type="text"
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
              />
            </div>
            <div>
              <label htmlFor="set-acres" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                {t.settings.farmSize}
              </label>
              <input
                id="set-acres"
                type="number"
                step="0.5"
                min="0"
                value={farmSize}
                onChange={(e) => setFarmSize(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm font-mono-num"
              />
            </div>
            <div>
              <label htmlFor="set-irrigation" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                {smartLabels.irrigation}
              </label>
              <select
                id="set-irrigation"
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
              <label htmlFor="set-crops" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                {smartLabels.mainCrops}
              </label>
              <input
                id="set-crops"
                type="text"
                value={mainCropsSummary}
                onChange={(e) => setMainCropsSummary(e.target.value)}
                placeholder={smartLabels.mainCropsPh}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
              />
            </div>
            <div>
              <label htmlFor="set-sowing" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                {smartLabels.sowingDate}
              </label>
              <input
                id="set-sowing"
                type="date"
                value={primarySowingDate}
                onChange={(e) => setPrimarySowingDate(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm font-mono-num"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 pt-2 cursor-pointer min-h-[44px]">
            <input
              type="checkbox"
              checked={autoPlay}
              onChange={(e) => setAutoPlay(e.target.checked)}
              className="w-5 h-5 accent-[#14532D]"
            />
            <span className="text-sm font-medium text-[#1F2937]">{t.settings.autoPlayVoice}</span>
          </label>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            className="min-h-[48px] px-6 rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#14532D]/90"
          >
            {t.settings.saveSettings}
          </button>
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D]">
              <Check className="w-4 h-4 text-[#22C55E]" />
              {t.settings.savedSuccess}
            </span>
          )}
        </div>
      </form>

      {/* Notification Preferences */}
      {notificationPrefs && onUpdateNotificationPref && (
        <section className="glass-panel rounded-3xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#14532D]">
            <BellRing className="w-5 h-5" />
            <h2 className="font-display text-base font-bold">{notifLabels.title}</h2>
          </div>
          <div className="space-y-2.5">
            <label className="flex items-center justify-between gap-3 cursor-pointer min-h-[40px]">
              <span className="text-sm font-medium text-[#1F2937]">{notifLabels.weather}</span>
              <input
                type="checkbox"
                checked={notificationPrefs.weatherAlerts}
                onChange={(e) => onUpdateNotificationPref('weatherAlerts', e.target.checked)}
                className="w-5 h-5 accent-[#14532D]"
              />
            </label>
            <label className="flex items-center justify-between gap-3 cursor-pointer min-h-[40px]">
              <span className="text-sm font-medium text-[#1F2937]">{notifLabels.tasks}</span>
              <input
                type="checkbox"
                checked={notificationPrefs.taskReminders}
                onChange={(e) => onUpdateNotificationPref('taskReminders', e.target.checked)}
                className="w-5 h-5 accent-[#14532D]"
              />
            </label>
            <label className="flex items-center justify-between gap-3 cursor-pointer min-h-[40px]">
              <span className="text-sm font-medium text-[#1F2937]">{notifLabels.market}</span>
              <input
                type="checkbox"
                checked={notificationPrefs.marketSchemeUpdates}
                onChange={(e) => onUpdateNotificationPref('marketSchemeUpdates', e.target.checked)}
                className="w-5 h-5 accent-[#14532D]"
              />
            </label>
          </div>
        </section>
      )}

      {/* Offline Access & App Install Section */}
      <section className="glass-panel rounded-3xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-[#14532D]">
          <HardDriveDownload className="w-5 h-5" />
          <h2 className="font-display text-base font-bold">
            {language === 'te'
              ? 'ఆఫ్‌లైన్ యాక్సెస్ & యాప్ ఇన్‌స్టాల్'
              : language === 'hi'
                ? 'ऑफ़लाइन सुविधा और ऐप इंस्टॉल'
                : 'Offline Access & App Install'}
          </h2>
        </div>
        <p className="text-sm text-[#1F2937]/80">
          {language === 'te'
            ? `నెట్‌వర్క్ తక్కువగా ఉన్న గ్రామీణ ప్రాంతాల్లో కూడా పాత చాట్‌లు మరియు ప్రాథమిక సమాచారం చూడటానికి యాప్ ఫైళ్లు కాష్ చేయబడ్డాయి (${cacheStats.cachedThreadsCount} సంభాషణలు, ${cacheStats.cachedMessagesCount} చాట్ ట్రాన్స్క్రిప్ట్‌లు ఆఫ్‌లైన్ కోసం సిద్ధంగా ఉన్నాయి).`
            : language === 'hi'
              ? `कम नेटवर्क वाले ग्रामीण क्षेत्रों में भी पिछली बातचीत और बुनियादी खेती की जानकारी देखने के लिए ऐप डेटा सहेजा गया है (${cacheStats.cachedThreadsCount} बातचीत, ${cacheStats.cachedMessagesCount} चैट रिकॉर्ड ऑफ़लाइन उपलब्ध)।`
              : `Core app files, basic farm info, and recent chats are cached locally for low-connectivity rural areas (${cacheStats.cachedThreadsCount} recent threads and ${cacheStats.cachedMessagesCount} chat transcripts cached).`}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <PWAInstallButton language={language} variant="settings" />
          <span className="text-xs font-mono-num text-[#14532D]/80">
            {cacheStats.swActive
              ? language === 'te'
                ? 'సర్వీస్ వర్కర్ యాక్టివ్'
                : language === 'hi'
                  ? 'सर्विस वर्कर सक्रिय'
                  : 'Service Worker Active'
              : language === 'te'
                ? 'ఆఫ్‌లైన్ కాష్ సిద్ధం'
                : language === 'hi'
                  ? 'ऑफ़लाइन कैश तैयार'
                  : 'Offline Cache Ready'}
          </span>
        </div>
      </section>

      {/* Privacy Section */}
      <section className="glass-panel rounded-3xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-[#14532D]">
          <Shield className="w-5 h-5" />
          <h2 className="font-display text-base font-bold">{t.settings.privacyTitle}</h2>
        </div>
        <p className="text-sm text-[#1F2937]/80">{t.settings.privacyDesc}</p>
        <button
          type="button"
          onClick={onClearLocalData}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-red-200 text-red-700 text-sm font-semibold inline-flex items-center gap-2 hover:bg-red-50"
        >
          <Trash2 className="w-4 h-4" />
          <span>{t.settings.clearLocalData}</span>
        </button>
      </section>
    </div>
  );
}
