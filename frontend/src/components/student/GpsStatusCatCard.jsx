// src/components/student/GpsStatusCatCard.jsx
export default function GpsStatusCatCard({ status, isManual, onToggle }) {
  const gpsOn = status === "on";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col items-center sm:flex-row gap-4">
      {/* LEFT: CAT + CIRCLE + BOARD + BUTTON */}
      <div className="flex flex-col items-center sm:items-start">
        {/* Circle with cat */}
        <div
          className={`flex h-32 w-32 items-center justify-center rounded-full border-[6px] shadow-inner transition-all duration-300 
            ${gpsOn ? "border-emerald-400 bg-emerald-50" : "border-rose-400 bg-rose-50"}
          `}
        >
          {/* Tom-style cat silhouette (emoji substitute) */}
          <div className="text-[58px]">🐈‍⬛</div>
        </div>

        {/* Board under cat */}
        <div
          className={`mt-2 rounded-md px-4 py-1 text-xs font-bold shadow transition-all 
            ${gpsOn ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}
          `}
        >
          {gpsOn ? "GPS ON" : "GPS OFF"}
        </div>

        {/* Toggle button (UI side) */}
        <button
          type="button"
          onClick={onToggle}
          className={`mt-3 w-28 rounded-full px-3 py-1.5 text-sm font-semibold shadow 
            ${gpsOn ? "bg-emerald-500 text-white hover:bg-emerald-600" : "bg-rose-500 text-white hover:bg-rose-600"}
          `}
        >
          {gpsOn ? "Turn OFF" : "Turn ON"}
        </button>

        {isManual && (
          <p className="mt-1 text-[10px] text-slate-500">
            Manual mode enabled (UI only).
          </p>
        )}
      </div>

      {/* RIGHT: TEXT INFO */}
      <div className="flex flex-1 flex-col text-center sm:text-left">
        <p className="text-sm font-semibold text-slate-900">
          {gpsOn ? "GPS Status · ON" : "GPS Status · OFF"}
        </p>

        <p className="mt-1 text-xs text-slate-600">
          {gpsOn
            ? "Your GPS is active — attendance can be marked automatically."
            : "GPS is OFF — enable it so we can track your attendance correctly."}
        </p>

        <p className="mt-1 text-[11px] text-slate-500">
          {gpsOn
            ? "Keep GPS ON during college hours (10:00 AM – 5:00 PM) for accurate logs."
            : "Waiting for location permission… check your browser site settings."}
        </p>
      </div>
    </div>
  );
}
