// frontend/src/components/student/TimetableOverrideCard.jsx
import { useState } from 'react';
import { api } from '../../services/api.js';

const OPTIONS = [
  { value: 'none', label: 'No Change (Use Today)' },
  { value: 'Monday', label: 'Use Monday Order' },
  { value: 'Tuesday', label: 'Use Tuesday Order' },
  { value: 'Wednesday', label: 'Use Wednesday Order' },
  { value: 'Thursday', label: 'Use Thursday Order' },
  { value: 'Friday', label: 'Use Friday Order' }
];

export default function TimetableOverrideCard({ initialValue = 'none', onChanged }) {
  const [value, setValue] = useState(initialValue);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = async () => {
    if (!OPTIONS.find((o) => o.value === value)) {
      alert('Invalid selection');
      return;
    }

    setSaving(true);
    setSavedMsg('');

    try {
      await api.post('/student/override-day', {
        overrideDay: value === 'none' ? null : value
      });

      setSavedMsg('Timetable updated successfully ✓');

      onChanged?.(value);

      // remove message after 2s
      setTimeout(() => setSavedMsg(''), 2000);

    } catch (err) {
      console.error(err);
      alert('Failed to save override');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

      <h2 className="text-sm font-semibold text-slate-900">
        Any change in today’s timetable order?
      </h2>

      <p className="mt-1 text-[12px] text-slate-600 leading-relaxed">
        If the college is following a different weekday’s timetable (ex: today follow Friday order),
        select it here.
      </p>

      {/* SELECT + BUTTON (responsive) */}
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">

        <select
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="
            w-full sm:flex-1
            rounded-lg border border-slate-300 
            px-3 py-2 text-sm
            bg-slate-50
            focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none
          "
        >
          {OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <button
          onClick={handleSave}
          disabled={saving}
          className="
            w-full sm:w-auto
            rounded-lg 
            bg-blue-600 text-white text-sm font-medium 
            px-4 py-2 shadow-sm
            hover:bg-blue-700
            active:scale-95 
            disabled:opacity-60 disabled:cursor-not-allowed
            transition-all
          "
        >
          {saving ? 'Saving…' : 'Save'}
        </button>

      </div>

      {/* SUCCESS MESSAGE */}
      {savedMsg && (
        <p className="mt-2 text-[12px] font-medium text-emerald-600 animate-fadeIn">
          {savedMsg}
        </p>
      )}
    </div>
  );
}
