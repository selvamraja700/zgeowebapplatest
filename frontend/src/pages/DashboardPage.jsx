import { useEffect, useState } from "react";
import Navbar from "../components/common/Navbar.jsx";
import GpsStatusCatCard from "../components/student/GpsStatusCatCard.jsx";
import TimetableOverrideCard from "../components/student/TimetableOverrideCard.jsx";
import InfoPanel from "../components/student/InfoPanel.jsx";
import AttendanceSummary from "../components/student/AttendanceSummary.jsx";
import AttendanceHistoryPanel from "../components/student/AttendanceHistoryPanel.jsx";
import { useGeolocation } from "../hooks/useGeolocation.js";
import { api } from "../services/api.js";
import LoadingSpinner from "../components/common/LoadingSpinner.jsx";

export default function DashboardPage() {
  // REAL GPS
  const { coords, status: realGpsStatus } = useGeolocation();

  // MANUAL GPS OVERRIDE
  const [gpsOverride, setGpsOverride] = useState(null);

  const gpsStatus =
    gpsOverride !== null
      ? gpsOverride
      : realGpsStatus === "success"
      ? "on"
      : "off";

  // MAIN STATES
  const [nowMessage, setNowMessage] = useState("");
  const [summary, setSummary] = useState(null);
  const [activeTab, setActiveTab] = useState("today");
  const [loading, setLoading] = useState(true);

  // NEW: Today timetable
  const [timetable, setTimetable] = useState([]);

  // MARK ATTENDANCE WHEN GPS WORKS
  useEffect(() => {
    if (coords) {
      api.post("/student/attendance/mark", coords).catch(() => {});
    }
  }, [coords]);

  // LOAD DASHBOARD DATA + TIMETABLE
  useEffect(() => {
    const loadData = async () => {
      try {
        const [msgRes, summaryRes, timetableRes] = await Promise.all([
          api.get("/student/info-message"),
          api.get("/student/attendance/summary"),
          api.get("/timetable/today")   // <-- NEW API CALL
        ]);

        setNowMessage(msgRes.data.message);
        setSummary(summaryRes.data);
        setTimetable(timetableRes.data.today || []);

      } catch (err) {
        setNowMessage("Welcome to your dashboard!");
        setSummary({ today: {}, week: {}, month: {} });
        setTimetable([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  // PAGE UI
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5">

        {/* TOP ROW */}
        <section className="grid gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <GpsStatusCatCard
            status={gpsStatus}
            isManual={gpsOverride !== null}
            onToggle={() =>
              setGpsOverride(prev =>
                prev === "on" ? "off" : prev === "off" ? "on" : "on"
              )
            }
          />
          <TimetableOverrideCard onChanged={() => {}} />
        </section>

        {/* INFO PANEL — PASS TIMETABLE */}
        <InfoPanel nowMessage={nowMessage} timetable={timetable} />

        {/* ATTENDANCE SUMMARY + HISTORY */}
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)]">
          <AttendanceSummary
            summary={summary}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
          <AttendanceHistoryPanel />
        </div>
      </main>
    </div>
  );
}
