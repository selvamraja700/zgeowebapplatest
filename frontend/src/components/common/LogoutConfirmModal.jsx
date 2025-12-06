// src/components/common/LogoutConfirmModal.jsx
export default function LogoutConfirmModal({ onCancel, onConfirm }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
        <h2 className="text-sm font-semibold text-slate-900">
          Confirm Logout
        </h2>
        <p className="mt-2 text-xs text-slate-600">
          Are you sure you want to log out from Geo-based Attendance?
        </p>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            No, stay
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-rose-600"
          >
            Yes, logout
          </button>
        </div>
      </div>
    </div>
  );
}
