import { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BellOff,
  BellRing,
  CalendarClock,
  CalendarPlus,
  Check,
  CloudLightning,
  CloudRain,
  Droplets,
  ShieldCheck,
  Snowflake,
  Sprout,
  ThermometerSun,
  Volume2,
  Wind,
  X,
} from 'lucide-react';
import { getCropWeatherProfile } from '../lib/cropWeatherAlerts';

export function HazardIcon({ hazard, className = 'w-5 h-5' }) {
  switch (hazard) {
    case 'extreme_heat':
      return <ThermometerSun className={className} />;
    case 'heavy_rain':
      return <CloudRain className={className} />;
    case 'thunderstorm':
      return <CloudLightning className={className} />;
    case 'high_wind':
      return <Wind className={className} />;
    case 'cold_stress':
      return <Snowflake className={className} />;
    case 'high_humidity_blight':
    default:
      return <Droplets className={className} />;
  }
}

export function WeatherAlertsPanel({
  open,
  onClose,
  language,
  crops,
  reminders = [],
  weather,
  alerts,
  dismissedCount,
  notificationsEnabled,
  permissionState,
  preferences,
  onUpdatePreference,
  onEnableNotifications,
  onDisableNotifications,
  onSendTestNotification,
  onDismissAlert,
  onRestoreDismissed,
  onSpeakText,
  onCreateReminder,
  onNavigate,
}) {
  const [savedAlertIds, setSavedAlertIds] = useState([]);
  const [permFeedback, setPermFeedback] = useState(null);

  if (!open) return null;

  const copy =
    language === 'te'
      ? {
          title: 'పంట హెచ్చరికలు & నోటిఫికేషన్లు',
          subtitle: 'వాతావరణ హెచ్చరికలు, పంట పనుల రిమైండర్లు మరియు నోటిఫికేషన్ సెట్టింగ్స్.',
          enableAlerts: 'నోటిఫికేషన్లు ఆన్ చేయండి',
          alertsOn: 'హెచ్చరికలు ఆన్‌లో ఉన్నాయి',
          disableAlerts: 'ఆఫ్ చేయండి',
          testBtn: 'పరీక్ష హెచ్చరిక',
          deniedMsg: 'బ్రౌజర్ నోటిఫికేషన్ అనుమతి నిరాకరించబడింది. బ్రౌజర్ సెట్టింగ్స్‌లో అనుమతి ఇవ్వండి.',
          unsupportedMsg: 'ఈ బ్రౌజర్‌లో సిస్టమ్ నోటిఫికేషన్లకు మద్దతు లేదు; యాప్ లోపల హెచ్చరికలు కనిపిస్తాయి.',
          allClearTitle: 'మీ పంటలకు వాతావరణం అనుకూలంగా ఉంది',
          allClearDesc: 'రాబోయే 3 రోజుల్లో తీవ్ర వేడి, భారీ వర్షం లేదా బలమైన గాలుల ప్రమాదం గుర్తించబడలేదు.',
          addCropsHint: 'ప్రతి పంటకు ప్రత్యేక హెచ్చరికలు పొందడానికి "నా పొలం" లో పంటలను జోడించండి.',
          goToFarm: 'నా పొలం తెరవండి',
          monitoredTitle: 'పర్యవేక్షిస్తున్న పంటల పరిమితులు',
          speak: 'వినండి',
          addReminder: 'రిమైండర్ సేవ్ చేయండి',
          savedReminder: 'రిమైండర్ సేవ్ అయింది',
          dismiss: 'దాచండి',
          restore: 'దాచినవి చూపండి',
          highBadge: 'అధిక ప్రమాదం',
          watchBadge: 'జాగ్రత్త',
          prefsTitle: 'నోటిఫికేషన్ రకాలు',
          prefWeather: 'వాతావరణం & వర్షపు హెచ్చరికలు',
          prefTasks: 'పంట & నీటి పారుదల రిమైండర్లు',
          prefMarket: 'మార్కెట్ & పథకాల సమాచారం',
          dueTasksTitle: 'రాబోయే పొలం పనులు',
          openReminders: 'అన్నీ చూడండి',
        }
      : language === 'hi'
        ? {
            title: 'फसल अलर्ट और सूचनाएं',
            subtitle: 'मौसम चेतावनी, खेती कार्य रिमाइंडर और सूचना प्राथमिकताएं।',
            enableAlerts: 'अलर्ट चालू करें',
            alertsOn: 'अलर्ट सक्रिय हैं',
            disableAlerts: 'बंद करें',
            testBtn: 'टेस्ट अलर्ट',
            deniedMsg: 'ब्राउज़र नोटिफिकेशन की अनुमति बंद है। कृपया ब्राउज़र सेटिंग में अनुमति दें।',
            unsupportedMsg: 'इस डिवाइस पर सिस्टम नोटिफिकेशन उपलब्ध नहीं है; ऐप में सभी अलर्ट दिखेंगे।',
            allClearTitle: 'आपकी फसलों के लिए मौसम अनुकूल है',
            allClearDesc: 'अगले 3 दिनों में भीषण गर्मी, भारी बारिश या तेज आंधी का कोई बड़ा खतरा नहीं है।',
            addCropsHint: 'अपनी फसल के अनुसार सटीक अलर्ट पाने के लिए "मेरा खेत" में फसलें जोड़ें।',
            goToFarm: 'मेरा खेत खोलें',
            monitoredTitle: 'निगरानी की जा रही फसल सीमाएं',
            speak: 'सुनें',
            addReminder: 'रिमाइंडर जोड़ें',
            savedReminder: 'सहेजा गया',
            dismiss: 'हटाएं',
            restore: 'छिपे अलर्ट दिखाएं',
            highBadge: 'उच्च जोखिम',
            watchBadge: 'सावधानी',
            prefsTitle: 'सूचना प्राथमिकताएं',
            prefWeather: 'मौसम और बारिश अलर्ट',
            prefTasks: 'खेती और सिंचाई रिमाइंडर',
            prefMarket: 'मंडी भाव व योजना अपडेट',
            dueTasksTitle: 'आगामी खेती कार्य',
            openReminders: 'सभी देखें',
          }
        : {
            title: 'Notification & Alert Center',
            subtitle: 'Crop weather warnings, upcoming farming tasks, and notification preferences.',
            enableAlerts: 'Enable Device Alerts',
            alertsOn: 'Device Alerts Active',
            disableAlerts: 'Turn Off',
            testBtn: 'Test Alert',
            deniedMsg: 'Browser notification permission is blocked. Enable notifications in browser site settings.',
            unsupportedMsg: 'System push notifications are unavailable in this browser; alerts still appear inside the app.',
            allClearTitle: 'Weather Looks Favorable for Your Crops',
            allClearDesc: 'No extreme heat, heavy rainfall, or storm hazards detected for the next 3 days.',
            addCropsHint: 'Add your planted crops in My Farm for tailored heat and rainfall thresholds.',
            goToFarm: 'Open My Farm',
            monitoredTitle: 'Monitored Crop Thresholds',
            speak: 'Speak',
            addReminder: 'Save Reminder',
            savedReminder: 'Saved',
            dismiss: 'Dismiss',
            restore: 'Show dismissed',
            highBadge: 'High Risk',
            watchBadge: 'Advisory',
            prefsTitle: 'Notification Preferences',
            prefWeather: 'Weather & rainfall alerts',
            prefTasks: 'Crop & irrigation reminders',
            prefMarket: 'Market & scheme announcements',
            dueTasksTitle: 'Upcoming Task Reminders',
            openReminders: 'View all',
          };

  const upcomingReminders = reminders.filter((r) => !r.completed).slice(0, 4);

  const handleEnable = async () => {
    setPermFeedback(null);
    const res = await onEnableNotifications();
    if (res === 'denied') setPermFeedback(copy.deniedMsg);
    if (res === 'unsupported') setPermFeedback(copy.unsupportedMsg);
  };

  const handleSaveReminder = async (alert) => {
    await onCreateReminder({
      title: alert.title,
      category: alert.reminderCategory,
      cropName: alert.cropId === 'general_farm' ? '' : alert.cropName,
      dueDate: alert.dateIso,
      notes: alert.action,
    });
    setSavedAlertIds((prev) => [...prev, alert.id]);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={copy.title}
        className="relative z-10 w-full max-w-lg bg-[#F4FAF5]/95 backdrop-blur-xl h-full flex flex-col border-l border-[#14532D]/15 shadow-2xl"
      >
        <div className="bg-white/90 border-b border-[#14532D]/12 px-5 py-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#14532D] text-[#FACC15] flex items-center justify-center shrink-0">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#14532D]">{copy.title}</h2>
              <p className="text-xs text-[#1F2937]/75 mt-0.5">{copy.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close alerts"
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#1F2937]/70 hover:bg-[#14532D]/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="glass-panel rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#14532D]">
                {notificationsEnabled && permissionState === 'granted' ? (
                  <Bell className="w-4 h-4 text-[#22C55E]" />
                ) : (
                  <BellOff className="w-4 h-4 text-[#1F2937]/60" />
                )}
                <span>
                  {notificationsEnabled && permissionState === 'granted'
                    ? copy.alertsOn
                    : copy.enableAlerts}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {notificationsEnabled && permissionState === 'granted' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => void onSendTestNotification()}
                      className="min-h-[36px] px-3 rounded-xl border border-[#14532D]/20 bg-white text-[#14532D] text-xs font-semibold hover:bg-[#14532D]/5"
                    >
                      {copy.testBtn}
                    </button>
                    <button
                      type="button"
                      onClick={onDisableNotifications}
                      className="min-h-[36px] px-3 rounded-xl border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50"
                    >
                      {copy.disableAlerts}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleEnable()}
                    className="min-h-[38px] px-3.5 rounded-xl bg-[#14532D] text-white text-xs font-semibold hover:bg-[#14532D]/90"
                  >
                    {copy.enableAlerts}
                  </button>
                )}
              </div>
            </div>

            {(permFeedback || permissionState === 'denied') && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                {permFeedback || copy.deniedMsg}
              </p>
            )}

            {preferences && onUpdatePreference && (
              <div className="pt-2.5 border-t border-[#14532D]/10 space-y-2">
                <p className="text-[11px] font-bold text-[#14532D]/80 uppercase tracking-wide">
                  {copy.prefsTitle}
                </p>
                <label className="flex items-center justify-between gap-2 text-xs font-medium text-[#1F2937] cursor-pointer">
                  <span>{copy.prefWeather}</span>
                  <input
                    type="checkbox"
                    checked={preferences.weatherAlerts}
                    onChange={(e) => onUpdatePreference('weatherAlerts', e.target.checked)}
                    className="w-4 h-4 accent-[#14532D]"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 text-xs font-medium text-[#1F2937] cursor-pointer">
                  <span>{copy.prefTasks}</span>
                  <input
                    type="checkbox"
                    checked={preferences.taskReminders}
                    onChange={(e) => onUpdatePreference('taskReminders', e.target.checked)}
                    className="w-4 h-4 accent-[#14532D]"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 text-xs font-medium text-[#1F2937] cursor-pointer">
                  <span>{copy.prefMarket}</span>
                  <input
                    type="checkbox"
                    checked={preferences.marketSchemeUpdates}
                    onChange={(e) => onUpdatePreference('marketSchemeUpdates', e.target.checked)}
                    className="w-4 h-4 accent-[#14532D]"
                  />
                </label>
              </div>
            )}
          </div>

          {alerts.length === 0 ? (
            <div className="glass-panel rounded-2xl p-6 text-center space-y-3">
              <ShieldCheck className="w-9 h-9 text-[#22C55E] mx-auto" />
              <div className="space-y-1">
                <h3 className="font-display font-bold text-base text-[#14532D]">
                  {copy.allClearTitle}
                </h3>
                <p className="text-xs sm:text-sm text-[#1F2937]/75">{copy.allClearDesc}</p>
              </div>
              {crops.length === 0 && (
                <div className="pt-2 space-y-2">
                  <p className="text-xs text-[#1F2937]/70">{copy.addCropsHint}</p>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('my-farm');
                      onClose();
                    }}
                    className="min-h-[40px] px-4 rounded-xl bg-[#14532D] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Sprout className="w-4 h-4 text-[#FACC15]" />
                    <span>{copy.goToFarm}</span>
                  </button>
                </div>
              )}
              {dismissedCount > 0 && (
                <button
                  type="button"
                  onClick={onRestoreDismissed}
                  className="text-xs font-semibold text-[#14532D] underline"
                >
                  {copy.restore} ({dismissedCount})
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => {
                const isHigh = alert.severity === 'high';
                const isSaved = savedAlertIds.includes(alert.id);
                return (
                  <article
                    key={alert.id}
                    className={`rounded-2xl border p-4 space-y-3 bg-white/90 ${
                      isHigh ? 'border-red-300' : 'border-amber-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            isHigh
                              ? 'bg-red-100 text-red-700'
                              : 'bg-[#FACC15]/30 text-[#14532D]'
                          }`}
                        >
                          <HazardIcon hazard={alert.hazard} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                            <span
                              className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                                isHigh
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-amber-100 text-amber-900'
                              }`}
                            >
                              {isHigh ? copy.highBadge : copy.watchBadge}
                            </span>
                            <span className="text-[11px] font-mono-num font-bold text-[#14532D]">
                              {alert.metricBadge}
                            </span>
                          </div>
                          <h3 className="font-display font-bold text-sm text-[#14532D]">
                            {alert.title}
                          </h3>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDismissAlert(alert.id)}
                        aria-label={copy.dismiss}
                        className="min-w-[34px] min-h-[34px] rounded-lg text-[#1F2937]/50 hover:bg-[#F8FAF0] flex items-center justify-center shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-xs sm:text-sm text-[#1F2937]/85 leading-relaxed">
                      {alert.reason}
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-[#14532D] bg-[#F8FAF0] rounded-xl px-3 py-2 border border-[#14532D]/10">
                      {alert.action}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onSpeakText(`${alert.title}. ${alert.reason} ${alert.action}`)}
                        className="min-h-[38px] px-3 rounded-xl border border-[#14532D]/20 bg-[#F8FAF0] text-[#14532D] text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{copy.speak}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isSaved}
                        onClick={() => void handleSaveReminder(alert)}
                        className="min-h-[38px] px-3 rounded-xl bg-[#14532D] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
                      >
                        {isSaved ? (
                          <Check className="w-3.5 h-3.5 text-[#FACC15]" />
                        ) : (
                          <CalendarPlus className="w-3.5 h-3.5 text-[#FACC15]" />
                        )}
                        <span>{isSaved ? copy.savedReminder : copy.addReminder}</span>
                      </button>
                    </div>
                  </article>
                );
              })}

              {dismissedCount > 0 && (
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={onRestoreDismissed}
                    className="text-xs font-semibold text-[#14532D] underline"
                  >
                    {copy.restore} ({dismissedCount})
                  </button>
                </div>
              )}
            </div>
          )}

          {(!preferences || preferences.taskReminders) && upcomingReminders.length > 0 && (
            <div className="glass-panel rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-[#14532D] flex items-center gap-1.5">
                  <CalendarClock className="w-4 h-4 text-[#14532D]" />
                  <span>{copy.dueTasksTitle}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('reminders');
                    onClose();
                  }}
                  className="text-xs font-semibold text-[#14532D] hover:underline"
                >
                  {copy.openReminders}
                </button>
              </div>
              <ul className="divide-y divide-[#14532D]/10 text-xs">
                {upcomingReminders.map((rem) => (
                  <li key={rem.id} className="py-2 flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#1F2937] truncate">{rem.title}</span>
                    <span className="font-mono-num text-[#14532D] shrink-0">{rem.dueDate}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {crops.length > 0 && weather && (
            <div className="glass-panel rounded-2xl p-4 space-y-2.5">
              <h3 className="text-xs font-bold text-[#14532D] flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-[#14532D]" />
                <span>
                  {copy.monitoredTitle} ({weather.locationName})
                </span>
              </h3>
              <ul className="divide-y divide-[#14532D]/10 text-xs">
                {crops.map((crop) => {
                  const prof = getCropWeatherProfile(crop.cropName);
                  const hasCropAlert = alerts.some((a) => a.cropId === crop.id);
                  return (
                    <li key={crop.id} className="py-2 flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#1F2937]">{crop.cropName}</span>
                      <span className="font-mono-num text-[#1F2937]/75">
                        Max &lt; {prof.heatThresholdC}°C · Rain &lt; {prof.heavyRainMm}mm
                      </span>
                      <span
                        className={`font-bold ${
                          hasCropAlert ? 'text-red-700' : 'text-[#14532D]'
                        }`}
                      >
                        {hasCropAlert ? 'Alert' : 'Safe'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
