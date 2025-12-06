// src/components/common/Navbar.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import SupportQueryModal from "../student/SupportQueryModal.jsx";
import ProfileDropdown from "./ProfileDropdown.jsx";
import ProfilePanel from "./ProfilePanel.jsx";
import LogoutConfirmModal from "./LogoutConfirmModal.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [showQueryModal, setShowQueryModal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showProfilePanel, setShowProfilePanel] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const initial = user?.username?.[0]?.toUpperCase() || "?";

  const handleLogoutConfirm = async () => {
    try {
      await logout();
      setShowLogoutConfirm(false);
      navigate("/login");
    } catch {
      // ignore small errors
    }
  };

  const handleClearCache = () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
      if ("caches" in window) {
        caches.keys().then((names) => {
          names.forEach((name) => caches.delete(name));
        });
      }
      alert("Cache cleared for this app.");
    } catch (e) {
      console.error(e);
      alert("Unable to clear cache completely, but local storage was cleared.");
    }
  };

  return (
    <>
      <nav className="sticky top-0 z-20 border-b bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          {/* LEFT: Logo + Title */}
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 text-white shadow-sm">
              <span className="text-lg font-bold">G</span>
            </div>
            <div className="text-left leading-tight">
              <p className="text-sm font-semibold text-slate-900">
                Geo-based Attendance
              </p>
              <p className="text-[11px] text-slate-500">
                TrackTechBytezz · Student Panel
              </p>
            </div>
          </button>

          {/* RIGHT: Submit Query + Profile Avatar */}
          <div className="flex items-center gap-3">
            {/* Submit Query (desktop) */}
            <button
              type="button"
              onClick={() => setShowQueryModal(true)}
              className="hidden sm:inline-flex rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-white shadow hover:bg-emerald-600 active:scale-95 transition"
            >
              Submit Query
            </button>

            {/* Profile Avatar (opens dropdown) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowProfileMenu((s) => !s)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 active:scale-95 transition"
              >
                {initial}
              </button>

              {showProfileMenu && (
                <ProfileDropdown
                  onClose={() => setShowProfileMenu(false)}
                  onViewProfile={() => {
                    setShowProfileMenu(false);
                    setShowProfilePanel(true);
                  }}
                  onSettings={() => {
                    setShowProfileMenu(false);
                    navigate("/settings");
                  }}
                  onClearCache={() => {
                    setShowProfileMenu(false);
                    handleClearCache();
                  }}
                  onLogout={() => {
                    setShowProfileMenu(false);
                    setShowLogoutConfirm(true);
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Submit Query (mobile bar under navbar) */}
      <div className="sm:hidden border-b bg-white px-4 py-2">
        <button
          type="button"
          onClick={() => setShowQueryModal(true)}
          className="w-full rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-white shadow hover:bg-emerald-600 transition"
        >
          Submit Query to Admin
        </button>
      </div>

      {/* Modals */}
      {showQueryModal && (
        <SupportQueryModal onClose={() => setShowQueryModal(false)} />
      )}

      {showProfilePanel && (
        <ProfilePanel user={user} onClose={() => setShowProfilePanel(false)} />
      )}

      {showLogoutConfirm && (
        <LogoutConfirmModal
          onCancel={() => setShowLogoutConfirm(false)}
          onConfirm={handleLogoutConfirm}
        />
      )}
    </>
  );
}
