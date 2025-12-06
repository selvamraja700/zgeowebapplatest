// src/components/common/ProfileDropdown.jsx
import { useEffect, useRef } from "react";

export default function ProfileDropdown({
  onClose,
  onViewProfile,
  onSettings,
  onClearCache,
  onLogout,
}) {
  const boxRef = useRef(null);

  // close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (!boxRef.current) return;
      if (!boxRef.current.contains(e.target)) onClose?.();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  return (
    <div
      ref={boxRef}
      className="absolute right-0 mt-2 w-44 rounded-xl border border-slate-200 bg-white py-2 text-xs shadow-lg"
    >
      <button
        type="button"
        onClick={onViewProfile}
        className="flex w-full items-center justify-between px-3 py-2 text-slate-700 hover:bg-slate-50"
      >
        <span>View Profile</span>
      </button>

      <button
        type="button"
        onClick={onSettings}
        className="flex w-full items-center justify-between px-3 py-2 text-slate-700 hover:bg-slate-50"
      >
        <span>Settings</span>
      </button>

      <button
        type="button"
        onClick={onClearCache}
        className="flex w-full items-center justify-between px-3 py-2 text-slate-700 hover:bg-slate-50"
      >
        <span>Clear Cache</span>
      </button>

      <div className="my-1 border-t border-slate-100" />

      <button
        type="button"
        onClick={onLogout}
        className="flex w-full items-center justify-between px-3 py-2 text-rose-600 hover:bg-rose-50"
      >
        <span>Logout</span>
      </button>
    </div>
  );
}
