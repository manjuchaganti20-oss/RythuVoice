import { useState } from 'react';
import { ExternalLink, Loader2, Mic, Search, Volume2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TRANSLATIONS } from '../i18n/translations';

const POPULAR_CROPS = ['Tomato', 'Chilli', 'Paddy', 'Onion', 'Cotton', 'Turmeric'];

export function MarketPricesView({
  language,
  onVoiceSearchPrice,
  onSpeakText,
}) {
  const t = TRANSLATIONS[language];
  const [crop, setCrop] = useState('Tomato');
  const [state, setState] = useState('Andhra Pradesh');
  const [district, setDistrict] = useState('Vijayawada');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const runSearch = async (targetCrop = crop, targetState = state, targetDistrict = district) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        crop: targetCrop.trim() || 'Tomato',
        state: targetState.trim(),
        district: targetDistrict.trim(),
        lang: language,
      });
      const resp = await fetch(`/api/market-prices?${params.toString()}`);
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Failed to fetch market prices.');
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load market prices.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    void runSearch();
  };

  const chartData = (result?.records || [])
    .filter((r) => r.modalPrice != null || r.minPrice != null || r.maxPrice != null)
    .slice(0, 6)
    .map((r) => ({
      market: r.market.length > 14 ? `${r.market.slice(0, 12)}…` : r.market,
      minPrice: r.minPrice ?? 0,
      modalPrice: r.modalPrice ?? 0,
      maxPrice: r.maxPrice ?? 0,
    }));

  const chartHeading =
    language === 'te'
      ? 'మార్కెట్ల వారీగా ధరల పోలిక (₹ / క్వింటాల్)'
      : language === 'hi'
        ? 'मंडियों के अनुसार मूल्य तुलना (₹ / क्विंटल)'
        : 'Market Price Comparison (₹ / Quintal)';

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14532D]">
            {t.market.title}
          </h1>
          <p className="text-sm text-[#1F2937]/75 mt-1">{t.market.subtitle}</p>
        </div>

        <button
          type="button"
          data-magnetic="true"
          onClick={onVoiceSearchPrice}
          className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#FACC15] text-[#14532D] font-bold text-sm inline-flex items-center gap-2 hover:bg-[#fde047] shrink-0 shadow-sm"
        >
          <Mic className="w-4 h-4" />
          <span>{t.market.voiceSearchBtn}</span>
        </button>
      </div>

      {/* Header Visual + Search Form */}
      <section className="glass-panel rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-4 aspect-[4/3] lg:aspect-auto bg-[#14532D]">
          <img
            src="/src/assets/images/mandi_market_produce_1796009775682.jpg"
            alt="Fresh Indian agricultural produce at a sunlit mandi"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-8 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {POPULAR_CROPS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setCrop(item);
                  void runSearch(item, state, district);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors min-h-[36px] ${
                  crop.toLowerCase() === item.toLowerCase()
                    ? 'bg-[#14532D] text-white'
                    : 'bg-white/75 text-[#14532D] border border-[#14532D]/15 hover:border-[#14532D]/40'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="market-crop" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                {t.market.cropLabel}
              </label>
              <input
                id="market-crop"
                type="text"
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
              />
            </div>
            <div>
              <label htmlFor="market-state" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                {t.market.stateLabel}
              </label>
              <input
                id="market-state"
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
              />
            </div>
            <div>
              <label htmlFor="market-district" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                {t.market.districtLabel}
              </label>
              <input
                id="market-district"
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-[#1F2937]/65">{t.market.unavailableNotice}</p>
            <button
              type="submit"
              disabled={loading}
              data-magnetic="true"
              className="min-h-[46px] px-5 rounded-xl bg-[#14532D] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#14532D]/90"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>{t.market.searchBtn}</span>
            </button>
          </div>
        </form>
      </section>

      {error && (
        <div className="rounded-2xl bg-red-50/90 border border-red-200 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {result && (
        <section className="glass-panel rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#14532D]">
                {result.query.crop}
                {result.query.district ? ` · ${result.query.district}` : ''}
                {result.query.state ? `, ${result.query.state}` : ''}
              </h2>
              <p className="text-xs text-[#1F2937]/65 font-mono-num mt-1">
                Checked: {new Date(result.checkedAt).toLocaleString()} ·{' '}
                {result.dataMode === 'agmarknet-api' ? 'Agmarknet API' : 'Grounded Mandi Search'}
              </p>
            </div>
            {result.summary && (
              <button
                type="button"
                onClick={() => onSpeakText(result.summary)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/80 border border-[#14532D]/20 text-xs font-bold text-[#14532D] inline-flex items-center gap-1.5"
              >
                <Volume2 className="w-4 h-4" />
                {t.replayAudio}
              </button>
            )}
          </div>

          {chartData.length > 0 && (
            <div className="rounded-2xl bg-white/65 border border-[#14532D]/10 p-4 space-y-2">
              <p className="text-xs font-bold text-[#14532D]">{chartHeading}</p>
              <div className="h-[220px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <BarChart data={chartData} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
                    <CartesianGrid stroke="#14532D" strokeOpacity={0.08} vertical={false} />
                    <XAxis
                      dataKey="market"
                      tick={{ fill: '#1F2937', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#1F2937', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(255,255,255,0.95)',
                        borderColor: 'rgba(20, 83, 45, 0.2)',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                      formatter={(value, name) => [
                        `₹${value ?? 0} / qtl`,
                        name === 'minPrice'
                          ? t.market.minPrice
                          : name === 'maxPrice'
                            ? t.market.maxPrice
                            : t.market.modalPrice,
                      ]}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="minPrice" name={t.market.minPrice} fill="#86EFAC" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="modalPrice" name={t.market.modalPrice} fill="#14532D" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="maxPrice" name={t.market.maxPrice} fill="#22C55E" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {result.records && result.records.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#14532D]/15 text-xs text-[#1F2937]/70">
                    <th className="py-2.5 pr-4">{t.market.marketCol}</th>
                    <th className="py-2.5 pr-4">{t.market.dateCol}</th>
                    <th className="py-2.5 pr-4 text-right">{t.market.minPrice}</th>
                    <th className="py-2.5 pr-4 text-right">{t.market.maxPrice}</th>
                    <th className="py-2.5 text-right">{t.market.modalPrice}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#14532D]/10">
                  {result.records.map((rec, idx) => (
                    <tr key={idx}>
                      <td className="py-3 pr-4 font-medium text-[#1F2937]">
                        {rec.market} ({rec.variety})
                      </td>
                      <td className="py-3 pr-4 font-mono-num text-[#1F2937]/75">
                        {rec.arrivalDate}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono-num">
                        {rec.minPrice != null ? `₹${rec.minPrice}` : '—'}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono-num">
                        {rec.maxPrice != null ? `₹${rec.maxPrice}` : '—'}
                      </td>
                      <td className="py-3 text-right font-mono-num font-bold text-[#14532D]">
                        {rec.modalPrice != null ? `₹${rec.modalPrice} / qtl` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm sm:text-base leading-relaxed text-[#1F2937] whitespace-pre-wrap">
              {result.summary}
            </p>
          )}

          {result.sources && result.sources.length > 0 && (
            <div className="pt-3 border-t border-[#14532D]/10 flex flex-wrap gap-3">
              {result.sources.map((src) => (
                <a
                  key={src.uri}
                  href={src.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{src.title}</span>
                </a>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
