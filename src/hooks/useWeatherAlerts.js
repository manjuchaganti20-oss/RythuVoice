import { useCallback, useEffect, useMemo, useState } from 'react';
import { evaluateCropWeatherAlerts } from '../lib/cropWeatherAlerts';

const STORAGE_DISMISSED_KEY = 'rythuvoice_dismissed_weather_alerts';
const STORAGE_NOTIFIED_KEY = 'rythuvoice_notified_weather_alerts';
const STORAGE_NOTIFY_ENABLED_KEY = 'rythuvoice_weather_notify_enabled';
const STORAGE_NOTIFY_PREFS_KEY = 'rythuvoice_notification_prefs';

const DEFAULT_PREFS = {
  weatherAlerts: true,
  taskReminders: true,
  marketSchemeUpdates: true,
};

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_NOTIFY_PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw);
    return {
      weatherAlerts: parsed.weatherAlerts !== false,
      taskReminders: parsed.taskReminders !== false,
      marketSchemeUpdates: parsed.marketSchemeUpdates !== false,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function loadStringArray(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

async function triggerBrowserNotification(title, body, tag) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, {
          body,
          tag,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
        });
        return;
      }
    }
    new Notification(title, {
      body,
      tag,
      icon: '/pwa-192x192.png',
    });
  } catch {
    // Ignore notification restrictions in embedded iframes
  }
}

export function useWeatherAlerts(crops, weather, language) {
  const [dismissedIds, setDismissedIds] = useState(() =>
    loadStringArray(STORAGE_DISMISSED_KEY)
  );
  const [notifiedIds, setNotifiedIds] = useState(() =>
    loadStringArray(STORAGE_NOTIFIED_KEY)
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
    return localStorage.getItem(STORAGE_NOTIFY_ENABLED_KEY) === 'true';
  });
  const [preferences, setPreferences] = useState(() => loadPrefs());
  const [permissionState, setPermissionState] = useState(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  const allAlerts = useMemo(
    () => evaluateCropWeatherAlerts(crops, weather, language),
    [crops, weather, language]
  );

  const activeAlerts = useMemo(() => {
    if (!preferences.weatherAlerts) return [];
    return allAlerts.filter((a) => !dismissedIds.includes(a.id));
  }, [allAlerts, dismissedIds, preferences.weatherAlerts]);

  const highSeverityCount = useMemo(
    () => activeAlerts.filter((a) => a.severity === 'high').length,
    [activeAlerts]
  );

  const updatePreference = useCallback((key, value) => {
    setPreferences((prev) => {
      const next = { ...prev, [key]: value };
      localStorage.setItem(STORAGE_NOTIFY_PREFS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  useEffect(() => {
    if (
      !notificationsEnabled ||
      !preferences.weatherAlerts ||
      permissionState !== 'granted' ||
      activeAlerts.length === 0
    ) {
      return;
    }
    const unnotified = activeAlerts.filter((a) => !notifiedIds.includes(a.id));
    if (unnotified.length === 0) return;

    const topAlert = unnotified[0];
    void triggerBrowserNotification(topAlert.title, `${topAlert.reason} ${topAlert.action}`, topAlert.id);

    const updated = [...new Set([...notifiedIds, ...unnotified.map((a) => a.id)])].slice(-100);
    setNotifiedIds(updated);
    localStorage.setItem(STORAGE_NOTIFIED_KEY, JSON.stringify(updated));
  }, [activeAlerts, notificationsEnabled, notifiedIds, permissionState, preferences.weatherAlerts]);

  const dismissAlert = useCallback((alertId) => {
    setDismissedIds((prev) => {
      const next = [...new Set([...prev, alertId])].slice(-100);
      localStorage.setItem(STORAGE_DISMISSED_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const restoreDismissed = useCallback(() => {
    setDismissedIds([]);
    localStorage.removeItem(STORAGE_DISMISSED_KEY);
  }, []);

  const enableNotifications = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermissionState('unsupported');
      return 'unsupported';
    }
    let perm = Notification.permission;
    if (perm === 'default') {
      perm = await Notification.requestPermission();
    }
    setPermissionState(perm);
    if (perm === 'granted') {
      setNotificationsEnabled(true);
      localStorage.setItem(STORAGE_NOTIFY_ENABLED_KEY, 'true');
      return 'granted';
    }
    setNotificationsEnabled(false);
    localStorage.setItem(STORAGE_NOTIFY_ENABLED_KEY, 'false');
    return 'denied';
  }, []);

  const disableNotifications = useCallback(() => {
    setNotificationsEnabled(false);
    localStorage.setItem(STORAGE_NOTIFY_ENABLED_KEY, 'false');
  }, []);

  const sendTestAlertNotification = useCallback(async () => {
    const sample = activeAlerts[0];
    const title =
      sample?.title ||
      (language === 'te'
        ? 'RythuVoice వాతావరణ హెచ్చరిక పరీక్ష'
        : language === 'hi'
          ? 'RythuVoice मौसम चेतावनी परीक्षण'
          : 'RythuVoice Crop Weather Alert Test');
    const body =
      sample?.action ||
      (language === 'te'
        ? 'మీ పంటలకు తీవ్ర వేడి లేదా భారీ వర్షం వచ్చినప్పుడు ఇక్కడ హెచ్చరిక వస్తుంది.'
        : language === 'hi'
          ? 'आपकी फसलों के लिए तेज गर्मी या भारी बारिश होने पर आपको यहाँ अलर्ट मिलेगा।'
          : 'You will receive alerts here whenever extreme heat, heavy rain, or storms threaten your crops.');
    await triggerBrowserNotification(title, body, `test_${Date.now()}`);
  }, [activeAlerts, language]);

  return {
    allAlerts,
    activeAlerts,
    dismissedCount: preferences.weatherAlerts ? allAlerts.length - activeAlerts.length : 0,
    highSeverityCount,
    notificationsEnabled,
    permissionState,
    preferences,
    updatePreference,
    dismissAlert,
    restoreDismissed,
    enableNotifications,
    disableNotifications,
    sendTestAlertNotification,
  };
}
