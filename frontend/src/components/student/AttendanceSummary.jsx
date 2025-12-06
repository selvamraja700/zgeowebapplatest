// frontend/src/components/student/AttendanceSummary.jsx
const TabButton = ({ label, value, active, onClick }) => (
  <button
    type="button"
    onClick={() => onClick(value)}
    className={`flex-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
      active
        ? 'bg-blue-600 text-white shadow-sm'
        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
    }`}
  >
    {label}
  </button>
);

const StatCard = ({ label, value, colorClass }) => (
  <div className="flex flex-1 flex-col items-center justify-center rounded-2xl bg-slate-50 px-3 py-3 text-center">
    <p className="text-[11px] font-medium text-slate-500">{label}</p>
    <p className={`mt-1 text-lg font-semibold ${colorClass}`}>{value}</p>
  </div>
);

export default function AttendanceSummary({ summary, activeTab, onTabChange }) {
  const current = summary?.[activeTab] || { total: 0, present: 0, absent: 0, percentage: 0 };

  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      {/* Tabs */}
      <div className="flex gap-2">
        <TabButton
          label="Today"
          value="today"
          active={activeTab === 'today'}
          onClick={onTabChange}
        />
        <TabButton
          label="This Week"
          value="week"
          active={activeTab === 'week'}
          onClick={onTabChange}
        />
        <TabButton
          label="This Month"
          value="month"
          active={activeTab === 'month'}
          onClick={onTabChange}
        />
      </div>

      {/* Stats row */}
      <div className="mt-2 grid gap-2 sm:grid-cols-4">
        <StatCard label="Total Periods" value={current.total || 0} colorClass="text-slate-900" />
        <StatCard label="Present" value={current.present || 0} colorClass="text-emerald-600" />
        <StatCard label="Absent" value={current.absent || 0} colorClass="text-rose-500" />
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl bg-slate-50 px-3 py-3 text-center">
          <p className="text-[11px] font-medium text-slate-500">Attendance %</p>
          <p
            className={`mt-1 text-lg font-semibold ${
              (current.percentage || 0) >= 75 ? 'text-emerald-600' : 'text-amber-500'
            }`}
          >
            {(current.percentage || 0).toFixed(1)}%
          </p>
        </div>
      </div>
    </section>
  );
}
