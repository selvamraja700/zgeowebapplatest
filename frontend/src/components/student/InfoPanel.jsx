// src/components/student/InfoPanel.jsx
import { useEffect, useState } from "react";
import moment from "moment";

// ----------------------------------------------------
// 1. OLD STATUS LOGIC (10–5 + lunch) → Reusable function
// ----------------------------------------------------
function computeStatus() {
  const now = new Date();
  const day = now.getDay(); // 0 = Sunday
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const totalMinutes = hours * 60 + minutes;

  const start = 10 * 60;
  const lunchStart = 13 * 60;
  const lunchEnd = 14 * 60;
  const end = 17 * 60;

  if (day === 0) return "Today is Sunday – college holiday. Relax 😌";

  if (totalMinutes < start) return "College has not started yet. First period begins at 10:00 AM.";
  if (totalMinutes >= end) return "College hours are over for today.";
  if (totalMinutes >= lunchStart && totalMinutes < lunchEnd) return "Lunch break (1:00 PM – 2:00 PM). Attendance paused.";

  const offset = totalMinutes - start;
  const period = Math.floor(offset / 60) + 1;

  if (period >= 1 && period <= 3) return `Currently inside Period ${period}. Stay in class for attendance.`;
  if (period >= 4 && period <= 6) return `Afternoon session – Period ${period}. Keep GPS ON until 5:00 PM.`;

  return "College hours in progress.";
}

// ----------------------------------------------------
// 2. FINAL CLEANED INFO PANEL COMPONENT
// ----------------------------------------------------
export default function InfoPanel({ timetable, nowMessage }) {
  const [dynamicStatus, setDynamicStatus] = useState(computeStatus());

  // Update time-based status every minute
  useEffect(() => {
    const id = setInterval(() => setDynamicStatus(computeStatus()), 60000);
    return () => clearInterval(id);
  }, []);

  // Human-readable date
  const today = new Date();
  const dayName = today.toLocaleDateString(undefined, { weekday: "long" });
  const dateStr = today.toLocaleDateString();

  // Find current active timetable period
  const now = moment();
  const current = timetable?.find(p =>
    now.isBetween(
      moment(p.startTime, "HH:mm"),
      moment(p.endTime, "HH:mm")
    )
  );

  return (
    <section className="rounded-2xl border bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase text-slate-600">Today's Info</p>

      <p className="mt-1 text-xs font-medium text-slate-700">
        {dayName}, {dateStr}
      </p>

      {/* Backend message */}
      {nowMessage && (
        <p className="mt-1 text-sm text-slate-800">{nowMessage}</p>
      )}

      {/* Current period from timetable */}
      {current ? (
        <>
          <p className="mt-2 text-sm font-semibold text-green-700">
            Current Period: {current.subject}
          </p>
          <p className="text-xs text-slate-600">Faculty: {current.staff}</p>
          <p className="text-xs text-slate-600">
            Time: {current.startTime} – {current.endTime}
          </p>
        </>
      ) : (
        <p className="mt-2 text-sm text-slate-700">
          No class right now (Break / Holiday / Sunday)
        </p>
      )}

      {/* Dynamic time-based status */}
      <p className="mt-2 text-[11px] text-slate-600">{dynamicStatus}</p>

      {/* Tip */}
      <p className="mt-1 text-[11px] text-slate-500">
        Tip: Keep GPS ON from <span className="font-semibold">10:00 AM</span> to{" "}
        <span className="font-semibold">5:00 PM</span> so every period can be tracked.
      </p>
    </section>
  );
}
