// src/components/common/ProfilePanel.jsx
export default function ProfilePanel({ user, onClose }) {
  if (!user) return null;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/30 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Profile Information
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-2 py-1 text-xs text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <Row label="Username" value={user.username} />
          <Row label="Full Name" value={user.fullName} />
          <Row label="Email" value={user.email || "—"} />
          <Row label="Department" value={user.department || "—"} />
          <Row label="Semester" value={user.semester ?? "—"} />
          <Row label="Section" value={user.section || "—"} />
          <Row label="Role" value={user.role || "student"} />
          <Row label="Joined On" value={new Date(user.createdAt || user.updatedAt || Date.now()).toLocaleString()} />
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="w-24 text-[11px] font-medium text-slate-500">
        {label}
      </span>
      <span className="flex-1 text-[11px] text-slate-800 break-all">
        {value}
      </span>
    </div>
  );
}
