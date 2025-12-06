// frontend/src/components/student/SupportQueryModal.jsx
import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth.js';

export default function SupportQueryModal({ onClose }) {
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!message.trim()) return;

    // TODO: plug real API later. For now we just simulate success.
    console.log('Support query from user:', user?.username, message);
    setSent(true);

    setTimeout(() => {
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/30 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Submit Query to Admin
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-slate-100 px-2 py-1 text-[11px] text-slate-500 hover:bg-slate-200"
          >
            Close
          </button>
        </div>

        {!sent ? (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <p className="text-[11px] text-slate-500">
              Explain your problem clearly. Admin can see your username and time.
            </p>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              placeholder="Example: Today my GPS was ON but attendance not marked for 3rd period..."
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-700 active:scale-95 transition"
            >
              Send to Admin
            </button>
          </form>
        ) : (
          <div className="mt-4 rounded-lg bg-emerald-50 p-3 text-center text-xs text-emerald-700 border border-emerald-200">
            Query sent (demo). Once backend API is added, admin will receive this.
          </div>
        )}
      </div>
    </div>
  );
}
