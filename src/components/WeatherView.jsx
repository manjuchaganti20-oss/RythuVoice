import { useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  Loader2,
  MapPin,
  Search,
  Thermometer,
  Volume2,
  Wind,
} from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { HazardIcon } from './WeatherAlertsPanel';

export function WeatherView({
  language,
  weather,
  loading,
  error,
  onFetchByLocation,
  onFetchByCoords,
  onSpeakText,
  cropAlerts = [],
  onOpenAlerts,
}) {
  const t = TRANSLATIONS[language];
  const [query, setQuery] = useState('');
  const [geoError, setGeoError] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setGeoError(null);
    onFetchByLocation(query.trim());
  };

  const handleUseGps = () => {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onFetchByCoords(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        setGeoError('Location permission denied. Please enter your village or town name.');
      }
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14532D]">
          {t.weather.title}
        </h1>
        <p className="text-sm text-[#1F2937]/75 mt-1">{t.weather.subtitle}</p>
      </div>

      {/* Location Search Bar */}
      <section className="glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#1F2937]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.weather.searchPlaceholder}
              className="w-full min-h-[48px] pl-10 pr-4 rounded-xl border border-[#14532D]/20 glass-input text-sm text-[#1F2937] focus:outline-2 focus:outline-[#14532D]"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={loading}
              className="min-h-[48px] px-5 rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#14532D]/90 whitespace-nowrap"
            >
              {t.weather.searchBtn}
            </button>
            <button
              type="button"
              onClick={handleUseGps}
              disabled={loading}
              className="min-h-[48px] px-4 rounded-xl border border-[#14532D]/25 bg-[#F8FAF0] text-[#14532D] text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-[#14532D]/5 whitespace-nowrap"
            >
              <Compass className="w-4 h-4" />
              <span>{t.weather.useGps}</span>
            </button>
          </div>
        </form>
        {(error || geoError) && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
            {geoError || error}
          </p>
        )}
      </section>

      {loading && (
        <div className="glass-panel rounded-3xl p-10 flex items-center justify-center gap-3 text-[#14532D]">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="font-medium">Fetching live Open-Meteo weather...</span>
        </div>
      )}

      {!loading && weather && (
        <>
          {/* Current Conditions + Farming Advisory */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-[#14532D] font-semibold text-sm">
                    <MapPin className="w-4 h-4" />
                    <span>
                      {weather.locationName}
                      {weather.region ? `, ${weather.region}` : ''}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-3 mt-2">
                    <span className="font-mono-num text-5xl font-bold text-[#14532D]">
                      {Math.round(weather.current.temperatureC)}°C
                    </span>
                    <span className="text-base font-medium text-[#1F2937]/75">
                      {weather.current.conditionLabel}
                    </span>
                  </div>
                </div>
                <CloudSun className="w-12 h-12 text-[#14532D] shrink-0" />
              </div>

              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#14532D]/10">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-[#1F2937]/70">
                    <Droplets className="w-3.5 h-3.5 text-[#14532D]" />
                    <span>{t.weather.humidity}</span>
                  </div>
                  <p className="font-mono-num text-lg font-bold text-[#1F2937] mt-1">
                    {weather.current.humidityPercent}%
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-[#1F2937]/70">
                    <Wind className="w-3.5 h-3.5 text-[#14532D]" />
                    <span>{t.weather.wind}</span>
                  </div>
                  <p className="font-mono-num text-lg font-bold text-[#1F2937] mt-1">
                    {Math.round(weather.current.windKmh)} km/h
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-[#1F2937]/70">
                    <CloudRain className="w-3.5 h-3.5 text-[#14532D]" />
                    <span>{t.weather.rainProb}</span>
                  </div>
                  <p className="font-mono-num text-lg font-bold text-[#1F2937] mt-1">
                    {weather.daily[0]?.rainProbability ?? 0}%
                  </p>
                </div>
              </div>

              <p className="text-xs text-[#1F2937]/65 font-mono-num">
                {t.weather.updatedAt}: {weather.updatedAt} · {t.weather.sourceLabel}: {weather.source}
              </p>
            </div>

            {/* Farming Weather Guidance */}
            <div className="lg:col-span-5 bg-[#14532D] text-white rounded-3xl p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[#FACC15]">
                  <Thermometer className="w-5 h-5" />
                  <h2 className="font-display text-lg font-bold">{t.weather.guidanceTitle}</h2>
                </div>
                <p className="text-base leading-relaxed text-white/95">{weather.farmingAdvisory}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onSpeakText(weather.farmingAdvisory)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FACC15] text-[#14532D] text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#fde047]"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{t.replayAudio}</span>
                </button>
                {onOpenAlerts && (
                  <button
                    type="button"
                    onClick={onOpenAlerts}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/15 border border-white/25 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-white/25"
                  >
                    <BellRing className="w-4 h-4 text-[#FACC15]" />
                    <span>
                      {language === 'te'
                        ? `పంట హెచ్చరికలు (${cropAlerts.length})`
                        : language === 'hi'
                          ? `फसल अलर्ट (${cropAlerts.length})`
                          : `Crop Alerts (${cropAlerts.length})`}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </section>

          {cropAlerts.length > 0 && (
            <section className="rounded-3xl border border-amber-300 bg-amber-50/90 p-5 sm:p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#14532D]">
                  <AlertTriangle className="w-5 h-5 text-red-700" />
                  <h2 className="font-display text-base sm:text-lg font-bold">
                    {language === 'te'
                      ? 'మీ పంటలకు వాతావరణ హెచ్చరికలు'
                      : language === 'hi'
                        ? 'आपकी फसलों के लिए मौसम चेतावनियां'
                        : 'Crop-Specific Unfavorable Weather Alerts'}
                  </h2>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {cropAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`rounded-2xl bg-white border p-4 space-y-2 ${
                      alert.severity === 'high' ? 'border-red-300' : 'border-amber-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 font-display font-bold text-sm text-[#14532D]">
                        <HazardIcon hazard={alert.hazard} className="w-4 h-4 text-red-700" />
                        <span>{alert.title}</span>
                      </span>
                      <span className="font-mono-num text-xs font-bold text-red-700 shrink-0">
                        {alert.metricBadge}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#1F2937]/80">{alert.reason}</p>
                    <p className="text-xs font-semibold text-[#14532D]">{alert.action}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 7-Day Forecast Table */}
          <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#14532D]">
                {t.weather.forecastTitle}
              </h2>
              <span className="text-xs text-[#1F2937]/65 font-mono-num">{weather.forecastPeriod}</span>
            </div>

            <div className="divide-y divide-[#14532D]/10">
              {weather.daily.map((day) => (
                <div
                  key={day.date}
                  className="py-3 grid grid-cols-12 items-center gap-2 text-sm"
                >
                  <span className="col-span-4 sm:col-span-3 font-mono-num font-semibold text-[#1F2937]">
                    {day.date}
                  </span>
                  <span className="col-span-4 sm:col-span-4 text-[#1F2937]/80 truncate">
                    {day.conditionLabel}
                  </span>
                  <span className="col-span-2 text-right font-mono-num text-[#14532D] font-medium">
                    {day.rainProbability}%
                  </span>
                  <span className="col-span-2 sm:col-span-3 text-right font-mono-num font-bold text-[#1F2937]">
                    {Math.round(day.tempMin)}° / {Math.round(day.tempMax)}°C
                  </span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
