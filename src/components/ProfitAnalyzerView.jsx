import { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  IndianRupee,
  Save,
  ShieldAlert,
  SlidersHorizontal,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export function ProfitAnalyzerView({
  language,
  crops = [],
  expenses = [],
  onSaveExpense,
  onRemoveExpense,
}) {
  const [cropName, setCropName] = useState(crops[0]?.cropName || 'Chilli');
  const [areaAcres, setAreaAcres] = useState(crops[0]?.areaAcres || 2);
  const [seedCost, setSeedCost] = useState(6500);
  const [fertilizerCost, setFertilizerCost] = useState(12500);
  const [labourCost, setLabourCost] = useState(20000);
  const [irrigationCost, setIrrigationCost] = useState(5000);
  const [otherCost, setOtherCost] = useState(4500);
  const [expectedYieldQtl, setExpectedYieldQtl] = useState(20);
  const [expectedPricePerQtl, setExpectedPricePerQtl] = useState(6000);

  // Interactive what-if sliders (% adjustment)
  const [yieldAdjPct, setYieldAdjPct] = useState(0);
  const [priceAdjPct, setPriceAdjPct] = useState(0);

  const [estimate, setEstimate] = useState(null);
  const [saving, setSaving] = useState(false);

  const adjYield = Math.max(0, Number(expectedYieldQtl) * (1 + yieldAdjPct / 100));
  const adjPrice = Math.max(0, Number(expectedPricePerQtl) * (1 + priceAdjPct / 100));

  useEffect(() => {
    let cancelled = false;
    const payload = {
      areaAcres: Number(areaAcres) || 1,
      seedCost: Number(seedCost) || 0,
      fertilizerCost: Number(fertilizerCost) || 0,
      labourCost: Number(labourCost) || 0,
      irrigationCost: Number(irrigationCost) || 0,
      otherCost: Number(otherCost) || 0,
      expectedYieldQtl: adjYield,
      expectedPricePerQtl: adjPrice,
    };

    const totalCost =
      payload.seedCost +
      payload.fertilizerCost +
      payload.labourCost +
      payload.irrigationCost +
      payload.otherCost;
    const baseRevenue = payload.expectedYieldQtl * payload.expectedPricePerQtl;
    const localCalc = {
      isEstimate: true,
      areaAcres: payload.areaAcres,
      totalCost,
      costPerAcre: Math.round(totalCost / payload.areaAcres),
      breakEvenPricePerQtl:
        payload.expectedYieldQtl > 0 ? Math.round(totalCost / payload.expectedYieldQtl) : null,
      breakEvenYieldQtl:
        payload.expectedPricePerQtl > 0
          ? Number((totalCost / payload.expectedPricePerQtl).toFixed(1))
          : null,
      scenarios: {
        conservative: {
          revenue: Math.round(baseRevenue * 0.8),
          profit: Math.round(baseRevenue * 0.8 - totalCost),
        },
        expected: {
          revenue: Math.round(baseRevenue),
          profit: Math.round(baseRevenue - totalCost),
        },
        optimistic: {
          revenue: Math.round(baseRevenue * 1.15),
          profit: Math.round(baseRevenue * 1.15 - totalCost),
        },
      },
    };
    setEstimate(localCalc);

    fetch('/api/profit/estimate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d && d.scenarios) setEstimate(d);
      })
      .catch(() => {
        // Offline deterministic fallback already active
      });

    return () => {
      cancelled = true;
    };
  }, [areaAcres, seedCost, fertilizerCost, labourCost, irrigationCost, otherCost, adjYield, adjPrice]);

  const costBreakdownData = useMemo(
    () => [
      { category: 'Seed', cost: Number(seedCost) || 0 },
      { category: 'Fertilizer', cost: Number(fertilizerCost) || 0 },
      { category: 'Labour', cost: Number(labourCost) || 0 },
      { category: 'Irrigation', cost: Number(irrigationCost) || 0 },
      { category: 'Other', cost: Number(otherCost) || 0 },
    ],
    [seedCost, fertilizerCost, labourCost, irrigationCost, otherCost]
  );

  const handleSave = async (e) => {
    e.preventDefault();
    if (!onSaveExpense) return;
    setSaving(true);
    try {
      await onSaveExpense({
        cropName: cropName.trim() || 'Crop',
        areaAcres: Number(areaAcres) || 1,
        seedCost: Number(seedCost) || 0,
        fertilizerCost: Number(fertilizerCost) || 0,
        labourCost: Number(labourCost) || 0,
        irrigationCost: Number(irrigationCost) || 0,
        otherCost: Number(otherCost) || 0,
        expectedYieldQtl: Number(expectedYieldQtl) || 0,
        expectedPricePerQtl: Number(expectedPricePerQtl) || 0,
      });
    } finally {
      setSaving(false);
    }
  };

  const loadPreset = (exp) => {
    setCropName(exp.cropName);
    setAreaAcres(exp.areaAcres);
    setSeedCost(exp.seedCost);
    setFertilizerCost(exp.fertilizerCost);
    setLabourCost(exp.labourCost);
    setIrrigationCost(exp.irrigationCost);
    setOtherCost(exp.otherCost);
    setExpectedYieldQtl(exp.expectedYieldQtl);
    setExpectedPricePerQtl(exp.expectedPricePerQtl);
    setYieldAdjPct(0);
    setPriceAdjPct(0);
  };

  const copy =
    language === 'te'
      ? {
          title: 'పంట ఖర్చు & లాభ అంచనా కాలిక్యులేటర్',
          subtitle: 'విత్తనాలు, ఎరువులు, కూలీ ఖర్చులు మరియు మార్కెట్ ధరల ఆధారంగా బ్రేక్-ఈవెన్ అంచనా.',
          disclaimer: 'అంచనా మాత్రమే — హామీ ఇవ్వబడిన ఆదాయం కాదు. వాతావరణం & మార్కెట్ ధరలను బట్టి ఫలితాలు మారవచ్చు.',
          saveBtn: 'ఖర్చు రికార్డు సేవ్ చేయండి',
          savedTitle: 'సేవ్ చేసిన ఖర్చు & అంచనా నివేదికలు',
        }
      : language === 'hi'
        ? {
            title: 'फसल खर्च व मुनाफा अनुमान कैलकुलेटर',
            subtitle: 'बीज, खाद, मजदूरी और अपेक्षित मंडी भाव के आधार पर ब्रेक-ईवन विश्लेषण।',
            disclaimer: 'केवल अनुमान — सुनिश्चित लाभ की गारंटी नहीं। वास्तविक आय मौसम और मंडी भाव पर निर्भर करती है।',
            saveBtn: 'खर्च अनुमान सहेजें',
            savedTitle: 'सहेजे गए फसल खर्च अनुमान',
          }
        : {
            title: 'Farm Expense & Profit Analyzer',
            subtitle: 'Calculate input costs, break-even thresholds, and market sensitivity scenarios.',
            disclaimer: 'Estimates Only — Not Guaranteed Returns. Actual harvest revenue depends on weather, yield, and real mandi prices.',
            saveBtn: 'Save Crop Estimate',
            savedTitle: 'Saved Farm Expense Logs',
          };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14532D] flex items-center gap-2.5">
          <Calculator className="w-7 h-7 text-[#22C55E]" />
          <span>{copy.title}</span>
        </h1>
        <p className="text-sm text-[#1F2937]/75 mt-1">{copy.subtitle}</p>
      </div>

      {/* Mandatory Estimates Only Disclaimer */}
      <div className="rounded-2xl bg-amber-50/95 border border-amber-300/80 p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm font-semibold text-amber-950 leading-relaxed">
          {copy.disclaimer}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Form */}
        <form onSubmit={(e) => void handleSave(e)} className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="prof-crop" className="block text-xs font-semibold text-[#14532D] mb-1">
                Crop Name
              </label>
              <input
                id="prof-crop"
                type="text"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
              />
            </div>
            <div>
              <label htmlFor="prof-acres" className="block text-xs font-semibold text-[#14532D] mb-1">
                Area (Acres)
              </label>
              <input
                id="prof-acres"
                type="number"
                step="0.5"
                min="0.1"
                value={areaAcres}
                onChange={(e) => setAreaAcres(Number(e.target.value))}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm font-mono-num"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'prof-seed', label: 'Seed Cost (₹)', val: seedCost, set: setSeedCost },
              { id: 'prof-fert', label: 'Fertilizer / Bio (₹)', val: fertilizerCost, set: setFertilizerCost },
              { id: 'prof-lab', label: 'Labour Cost (₹)', val: labourCost, set: setLabourCost },
              { id: 'prof-irr', label: 'Irrigation / Power (₹)', val: irrigationCost, set: setIrrigationCost },
              { id: 'prof-oth', label: 'Other / Transport (₹)', val: otherCost, set: setOtherCost },
            ].map((field) => (
              <div key={field.id}>
                <label htmlFor={field.id} className="block text-xs font-semibold text-[#1F2937]/80 mb-1">
                  {field.label}
                </label>
                <input
                  id={field.id}
                  type="number"
                  min="0"
                  step="100"
                  value={field.val}
                  onChange={(e) => field.set(Number(e.target.value))}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm font-mono-num"
                />
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#14532D]/10 grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="prof-yield" className="block text-xs font-semibold text-[#14532D] mb-1">
                Expected Yield (Qtl total)
              </label>
              <input
                id="prof-yield"
                type="number"
                min="0"
                step="0.5"
                value={expectedYieldQtl}
                onChange={(e) => setExpectedYieldQtl(Number(e.target.value))}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm font-mono-num"
              />
            </div>
            <div>
              <label htmlFor="prof-price" className="block text-xs font-semibold text-[#14532D] mb-1">
                Price Assumption (₹ / Qtl)
              </label>
              <input
                id="prof-price"
                type="number"
                min="0"
                step="50"
                value={expectedPricePerQtl}
                onChange={(e) => setExpectedPricePerQtl(Number(e.target.value))}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm font-mono-num"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[46px] rounded-xl bg-[#14532D] text-white font-bold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#14532D]/90"
          >
            <Save className="w-4 h-4 text-[#FACC15]" />
            <span>{copy.saveBtn}</span>
          </button>
        </form>

        {/* Results, Scenarios & Charts */}
        <section className="lg:col-span-7 space-y-5">
          {/* Interactive Sensitivity Sliders */}
          <div className="glass-panel rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#14532D] flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#22C55E]" />
                <span>What-If Yield &amp; Price Sensitivity</span>
              </h2>
              <span className="font-mono-num text-xs text-[#14532D]/75">
                {adjYield.toFixed(1)} Qtl @ ₹{Math.round(adjPrice)}/Qtl
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Yield Change</span>
                  <span className="font-mono-num text-[#14532D]">
                    {yieldAdjPct > 0 ? `+${yieldAdjPct}%` : `${yieldAdjPct}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-40"
                  max="40"
                  step="5"
                  value={yieldAdjPct}
                  onChange={(e) => setYieldAdjPct(Number(e.target.value))}
                  className="w-full accent-[#14532D]"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Price Change</span>
                  <span className="font-mono-num text-[#14532D]">
                    {priceAdjPct > 0 ? `+${priceAdjPct}%` : `${priceAdjPct}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-40"
                  max="40"
                  step="5"
                  value={priceAdjPct}
                  onChange={(e) => setPriceAdjPct(Number(e.target.value))}
                  className="w-full accent-[#14532D]"
                />
              </div>
            </div>
          </div>

          {estimate && (
            <>
              {/* Key Numbers & Break-Even */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="glass-card rounded-2xl p-4">
                  <p className="text-xs text-[#1F2937]/70">Total Cost</p>
                  <p className="font-mono-num text-lg sm:text-xl font-bold text-[#14532D] mt-1">
                    ₹{estimate.totalCost.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-4">
                  <p className="text-xs text-[#1F2937]/70">Cost / Acre</p>
                  <p className="font-mono-num text-lg sm:text-xl font-bold text-[#14532D] mt-1">
                    ₹{estimate.costPerAcre.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-4">
                  <p className="text-xs text-[#1F2937]/70">Break-Even Price</p>
                  <p className="font-mono-num text-lg sm:text-xl font-bold text-[#14532D] mt-1">
                    {estimate.breakEvenPricePerQtl != null ? `₹${estimate.breakEvenPricePerQtl}/q` : '—'}
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-4">
                  <p className="text-xs text-[#1F2937]/70">Break-Even Yield</p>
                  <p className="font-mono-num text-lg sm:text-xl font-bold text-[#14532D] mt-1">
                    {estimate.breakEvenYieldQtl != null ? `${estimate.breakEvenYieldQtl} Qtl` : '—'}
                  </p>
                </div>
              </div>

              {/* 3 Scenarios */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { key: 'conservative', title: 'Conservative (-20% Rev)', data: estimate.scenarios.conservative },
                  { key: 'expected', title: 'Expected Estimate', data: estimate.scenarios.expected },
                  { key: 'optimistic', title: 'Optimistic (+15% Rev)', data: estimate.scenarios.optimistic },
                ].map((sc) => {
                  const positive = sc.data.profit >= 0;
                  return (
                    <div
                      key={sc.key}
                      className={`rounded-2xl p-4 border ${
                        sc.key === 'expected'
                          ? 'bg-[#14532D] text-white border-[#14532D]'
                          : 'glass-panel border-[#14532D]/15'
                      }`}
                    >
                      <p className={`text-xs font-semibold ${sc.key === 'expected' ? 'text-[#FACC15]' : 'text-[#1F2937]/75'}`}>
                        {sc.title}
                      </p>
                      <p className="font-mono-num text-xl font-bold mt-1 flex items-center gap-1">
                        <IndianRupee className="w-4 h-4 shrink-0" />
                        <span>
                          {positive ? '' : '-'}
                          {Math.abs(sc.data.profit).toLocaleString('en-IN')}
                        </span>
                      </p>
                      <p className={`text-xs font-mono-num mt-1 ${sc.key === 'expected' ? 'text-white/80' : 'text-[#1F2937]/70'}`}>
                        Gross Est: ₹{sc.data.revenue.toLocaleString('en-IN')}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Recharts Input Cost Breakdown */}
              <div className="glass-panel rounded-3xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-[#14532D]">
                  <TrendingUp className="w-4 h-4 text-[#22C55E]" />
                  <h3 className="font-display text-sm font-bold">Input Cost Breakdown (₹)</h3>
                </div>
                <div className="h-[200px] w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <BarChart data={costBreakdownData} margin={{ top: 8, right: 12, left: -6, bottom: 0 }}>
                      <CartesianGrid stroke="#14532D" strokeOpacity={0.08} vertical={false} />
                      <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#1F2937' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#1F2937' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'rgba(255,255,255,0.95)',
                          borderColor: 'rgba(20, 83, 45, 0.2)',
                          borderRadius: '12px',
                          fontSize: '12px',
                        }}
                        formatter={(val) => [`₹${Number(val || 0).toLocaleString('en-IN')}`, 'Estimated Cost']}
                      />
                      <Bar dataKey="cost" fill="#14532D" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}

          {/* Saved Expense Logs */}
          {expenses.length > 0 && (
            <div className="glass-panel rounded-3xl p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-[#14532D]">{copy.savedTitle}</h3>
              <div className="divide-y divide-[#14532D]/10">
                {expenses.map((exp) => {
                  const total =
                    (exp.seedCost || 0) +
                    (exp.fertilizerCost || 0) +
                    (exp.labourCost || 0) +
                    (exp.irrigationCost || 0) +
                    (exp.otherCost || 0);
                  return (
                    <div key={exp.id} className="py-3 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => loadPreset(exp)}
                        className="text-left min-w-0 flex-1"
                      >
                        <p className="font-semibold text-sm text-[#14532D] truncate">
                          {exp.cropName} ({exp.areaAcres} ac)
                        </p>
                        <p className="text-xs font-mono-num text-[#1F2937]/75">
                          Cost: ₹{total.toLocaleString('en-IN')} · Est Yield: {exp.expectedYieldQtl} Qtl @ ₹{exp.expectedPricePerQtl}
                        </p>
                      </button>
                      {onRemoveExpense && !String(exp.id).startsWith('demo_') && (
                        <button
                          type="button"
                          onClick={() => void onRemoveExpense(exp.id)}
                          aria-label="Delete saved expense"
                          className="min-w-[38px] min-h-[38px] rounded-xl border border-red-200 text-red-700 hover:bg-red-50 flex items-center justify-center shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
