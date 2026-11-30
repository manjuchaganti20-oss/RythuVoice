import { useState } from 'react';
import { Bell, Check, Plus, Trash2 } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';

const CATEGORIES = ['irrigation', 'fertilizer', 'pest', 'harvest', 'other'];

export function RemindersView({
  language,
  reminders,
  crops,
  onAddReminder,
  onToggleReminder,
  onRemoveReminder,
}) {
  const t = TRANSLATIONS[language];
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('irrigation');
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [cropName, setCropName] = useState(crops[0]?.cropName || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !dueDate) return;
    setSaving(true);
    try {
      await onAddReminder({
        title: title.trim(),
        category,
        dueDate,
        cropName: cropName.trim(),
      });
      setTitle('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14532D]">
          {t.reminders.title}
        </h1>
        <p className="text-sm text-[#1F2937]/75 mt-1">{t.reminders.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 glass-panel rounded-3xl p-5 sm:p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-[#14532D] flex items-center gap-2">
            <Plus className="w-5 h-5" />
            <span>{t.reminders.addReminder}</span>
          </h2>

          <div className="space-y-3">
            <div>
              <label htmlFor="rem-title" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                {t.reminders.reminderTitle} *
              </label>
              <input
                id="rem-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Drip irrigation for chilli plot"
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="rem-cat" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                  {t.reminders.category}
                </label>
                <select
                  id="rem-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {t.reminders.categories[cat]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="rem-date" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                  {t.reminders.dueDate} *
                </label>
                <input
                  id="rem-date"
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm font-mono-num"
                />
              </div>
            </div>

            <div>
              <label htmlFor="rem-crop" className="block text-xs font-semibold text-[#1F2937]/75 mb-1">
                {t.reminders.cropName}
              </label>
              <input
                id="rem-crop"
                type="text"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                placeholder="e.g., Chilli"
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#14532D]/20 glass-input text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving || !title.trim()}
            className="w-full min-h-[48px] rounded-xl bg-[#14532D] text-white font-semibold text-sm hover:bg-[#14532D]/90 disabled:opacity-45"
          >
            {t.reminders.saveReminder}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {reminders.length === 0 ? (
            <div className="glass-panel rounded-3xl p-8 text-center space-y-2">
              <Bell className="w-8 h-8 text-[#14532D]/60 mx-auto" />
              <p className="text-sm text-[#1F2937]/75">{t.reminders.emptyState}</p>
            </div>
          ) : (
            reminders.map((rem) => (
              <div
                key={rem.id}
                className={`glass-panel rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 ${
                  rem.completed ? 'opacity-70' : ''
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => void onToggleReminder(rem)}
                    aria-label={t.reminders.markDone}
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                      rem.completed
                        ? 'bg-[#22C55E] border-[#22C55E] text-[#14532D]'
                        : 'bg-[#F8FAF0] border-[#14532D]/25 text-transparent hover:border-[#14532D]'
                    }`}
                  >
                    <Check className="w-5 h-5" />
                  </button>
                  <div className="min-w-0">
                    <p
                      className={`font-semibold text-base truncate ${
                        rem.completed ? 'line-through text-[#1F2937]/60' : 'text-[#1F2937]'
                      }`}
                    >
                      {rem.title}
                    </p>
                    <p className="text-xs text-[#1F2937]/70 mt-0.5">
                      {t.reminders.categories[rem.category] || rem.category}
                      {rem.cropName ? ` · ${rem.cropName}` : ''} ·{' '}
                      <span className="font-mono-num">{rem.dueDate}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void onRemoveReminder(rem.id)}
                  aria-label="Delete reminder"
                  className="min-w-[44px] min-h-[44px] rounded-xl border border-red-200 text-red-700 hover:bg-red-50 flex items-center justify-center shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
