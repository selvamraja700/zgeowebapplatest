// frontend/src/components/student/AttendanceHistoryPanel.jsx
import { useEffect, useState } from 'react';
import { api } from '../../services/api.js';

export default function AttendanceHistoryPanel() {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [from, setFrom] = useState(todayStr);
  const [to, setTo] = useState(todayStr);
  const [loading, setLoading] = useState(false);
  const [days, setDays] = useState([]);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const res = await api.get('/student/attendance/history', {
        params: { from, to }
      });
      setDays(res.data.days || []);
    } catch (err) {
      console.error('History load error', err);
      setDays([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    loadHistory();
  };

  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Detailed Attendance
          </p>
          <p className="text-[11px] text-slate-500">
            Choose a date range to see period-wise present / absent.
          </p>
        </div>

        <form
          onSubmit={handleFilter}
          className="flex flex-wrap items-center gap-2 text-[11px]"
        >
          <div className="flex items-center gap-1">
            <span className="text-slate-500">From</span>
            <input
              type="date"
              value={from}
              max={to}
              onChange={(e) => setFrom(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-500">To</span>
            <input
              type="date"
              value={to}
              min={from}
              onChange={(e) => setTo(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-blue-700 active:scale-95 transition"
          >
            Apply
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="mt-2 max-h-72 overflow-auto rounded-xl border border-slate-100">
        <table className="min-w-full text-left text-[11px]">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-3 py-2 font-medium">Date</th>
              <th className="px-3 py-2 font-medium">Period</th>
              <th className="px-3 py-2 font-medium">Subject</th>
              <th className="px-3 py-2 font-medium">Time</th>
              <th className="px-3 py-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan="5" className="px-3 py-3 text-center text-slate-400">
                  Loading…
                </td>
              </tr>
            )}

            {!loading && days.length === 0 && (
              <tr>
                <td colSpan="5" className="px-3 py-3 text-center text-slate-400">
                  No attendance records in this range.
                </td>
              </tr>
            )}

            {!loading &&
              days.map((day) => {
                const dateLabel = new Date(day.date).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric'
                });

                return day.periods.map((p) => (
                  <tr
                    key={`${day._id}-${p.periodNumber}`}
                    className="border-t border-slate-100"
                  >
                    <td className="px-3 py-2 text-slate-700">{dateLabel}</td>
                    <td className="px-3 py-2 text-slate-700">P{p.periodNumber}</td>
                    <td className="px-3 py-2 text-slate-700">
                      {p.subjectCode} · {p.subjectName}
                    </td>
                    <td className="px-3 py-2 text-slate-500">
                      {p.startTime}–{p.endTime}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          p.status === 'present'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {p.status === 'present' ? 'Present' : 'Absent'}
                      </span>
                    </td>
                  </tr>
                ));
              })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
