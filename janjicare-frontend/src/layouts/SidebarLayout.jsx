import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Toast from "@/components/Toast";
import Modal from "@/components/Modal";
import { useAuth } from "@/contexts/AuthContext";
import { BrandMark } from "@/components/Brand";
import { apiService } from "@/services/api";

// Ikon (path SVG) — gaya ikon lama dipertahankan
const I = {
  home: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  doctors: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
  patients: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z",
  calendar: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  clipboard: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01",
  queue: "M4 6h16M4 10h16M4 14h10M4 18h6",
  report: "M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
  settings: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065zM15 12a3 3 0 11-6 0 3 3 0 016 0z",
  stethoscope: "M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z",
  history: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  user: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
  search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z",
  plus: "M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z",
  ticket: "M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z",
  chat: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z",
};

/** Jumlah pesan belum dibaca untuk badge menu "Pesan" (diperbarui berkala & saat pesan dibaca). */
function useChatUnread(enabled) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    const load = () => apiService.chat.unread().then((r) => alive && setN(r.data?.unread || 0)).catch(() => {});
    load();
    const id = setInterval(() => { if (document.visibilityState === "visible") load(); }, 20000);
    window.addEventListener("chat:unread-changed", load);
    return () => { alive = false; clearInterval(id); window.removeEventListener("chat:unread-changed", load); };
  }, [enabled]);
  return n;
}

// Menu sesuai spesifikasi per role (fitur tanpa backend disembunyikan — lihat docs/ROADMAP.md)
const NAVIGATION = {
  admin: [
    { name: "Ringkasan", href: "/admin/dashboard", icon: I.home },
    { name: "Data Dokter", href: "/admin/doctors", icon: I.doctors },
    { name: "Data Pasien", href: "/admin/patients", icon: I.patients },
    { name: "Jadwal Praktik", href: "/admin/schedules", icon: I.calendar },
    { name: "Janji Temu", href: "/admin/appointments", icon: I.clipboard },
    { name: "Antrean", href: "/admin/queue", icon: I.queue },
    { name: "Pesan", href: "/admin/messages", icon: I.chat, badge: "chat" },
    { name: "Laporan", href: "/admin/reports", icon: I.report },
    { name: "Pengaturan", href: "/admin/settings", icon: I.settings },
  ],
  doctor: [
    { name: "Ringkasan", href: "/doctor/dashboard", icon: I.home },
    { name: "Jadwal Praktik", href: "/doctor/schedules", icon: I.calendar },
    { name: "Daftar Pasien", href: "/doctor/patients", icon: I.patients },
    { name: "Antrean Hari Ini", href: "/doctor/queue", icon: I.queue },
    { name: "Konsultasi", href: "/doctor/consultation", icon: I.stethoscope },
    { name: "Riwayat Pemeriksaan", href: "/doctor/history", icon: I.history },
    { name: "Pesan", href: "/doctor/messages", icon: I.chat, badge: "chat" },
    { name: "Profil Saya", href: "/doctor/profile", icon: I.user },
  ],
  patient: [
    { name: "Beranda", href: "/patient/dashboard", icon: I.home },
    { name: "Cari Dokter", href: "/patient/doctors", icon: I.search },
    { name: "Buat Janji Temu", href: "/patient/book", icon: I.plus },
    { name: "Janji Temu Saya", href: "/patient/appointments", icon: I.clipboard },
    { name: "Nomor Antrean", href: "/patient/queue", icon: I.ticket },
    { name: "Riwayat Konsultasi", href: "/patient/history", icon: I.history },
    { name: "Pesan", href: "/patient/messages", icon: I.chat, badge: "chat" },
    { name: "Profil Saya", href: "/patient/profile", icon: I.user },
  ],
};

const PROFILE_PATH = { admin: "/admin/settings", doctor: "/doctor/profile", patient: "/patient/profile" };

export default function SidebarLayout({ header: _header, children }) {
  const location = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const role = user?.role;
  const [loggingOut, setLoggingOut] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const moreMenuRef = useRef(null);

  const [isCollapsed, setIsCollapsed] = useState(() => {
    const saved = localStorage.getItem("sidebarCollapsed");
    return saved ? JSON.parse(saved) : false;
  });

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem("darkMode");
    if (saved !== null) {
      return JSON.parse(saved);
    }
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const url = location.pathname;

  useEffect(() => {
    localStorage.setItem("sidebarCollapsed", JSON.stringify(isCollapsed));
  }, [isCollapsed]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target)) {
        setShowMoreMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isVisuallyCollapsed = isCollapsed && !sidebarOpen;

  const links = NAVIGATION[role] || [];
  const chatUnread = useChatUnread(Boolean(role));

  const roleLabels = {
    admin: "Admin",
    doctor: "Dokter",
    patient: "Pasien"
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-950 font-sans antialiased text-gray-900 dark:text-slate-100 overflow-hidden transition-all duration-300">

      {/* Mobile Sidebar Overlay */}
      <div
        className={`fixed inset-0 bg-gray-900/80 z-40 lg:hidden transition-opacity duration-300 ${sidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 transform transition-all duration-300 ease-in-out flex flex-col 
          ${sidebarOpen ? "translate-x-0 w-72" : "-translate-x-full lg:translate-x-0 lg:static lg:inset-auto"} 
          ${isCollapsed && !sidebarOpen ? "lg:w-20" : "lg:w-72"}`}
      >
        {/* Logo Area */}
        <div
          onClick={() => isVisuallyCollapsed && setIsCollapsed(false)}
          className={`flex items-center h-20 border-b border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all duration-300 relative group ${isVisuallyCollapsed ? "justify-center px-0 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800" : "px-6"}`}
        >
          <div className={`flex items-center w-full overflow-hidden whitespace-nowrap ${isVisuallyCollapsed ? "justify-center" : "gap-3"}`}>
            <div className="relative flex items-center justify-center w-8 h-8 flex-shrink-0">
              <BrandMark size={32} className={`absolute inset-0 transition-opacity duration-300 ${isVisuallyCollapsed ? "group-hover:opacity-0" : ""}`} />
              {isVisuallyCollapsed && (
                <div className="absolute inset-0 flex items-center justify-center text-gray-400 group-hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <svg className="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14v-14" />
                  </svg>
                </div>
              )}
            </div>
            <span className={`font-serif text-xl font-semibold text-ink dark:text-white truncate transition-all duration-300 ${isVisuallyCollapsed ? "opacity-0 w-0 hidden" : "opacity-100"}`}>
              JanjiCare
            </span>
          </div>

          {/* Tombol Ciutkan Sidebar (Hanya Desktop) */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsCollapsed(true);
            }}
            className={`hidden lg:flex absolute right-4 w-8 h-8 rounded-lg items-center justify-center text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800 transition-all z-50 ${isVisuallyCollapsed ? "opacity-0 pointer-events-none scale-0" : "opacity-100 scale-100"}`}
            title="Ciutkan Menu Samping"
            aria-label="Ciutkan Menu Samping"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 19l-7-7 7-7m8 14v-14" />
            </svg>
          </button>
        </div>

        {/* Tautan Navigasi */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-6 px-3 space-y-1.5 custom-scrollbar">
          {links.map((item) => {
            const isActive = (() => {
              const currentPath = (url || (typeof window !== "undefined" ? window.location.pathname : ""));
              let itemPath = "";
              try {
                itemPath = item.href ? new URL(item.href, window.location.origin).pathname : "";
              } catch {
                itemPath = item.href || "";
              }
              return itemPath && itemPath !== "/" ? currentPath.startsWith(itemPath) : currentPath === itemPath;
            })();

            return (
              <Link
                key={item.name}
                to={item.href}
                title={isVisuallyCollapsed ? item.name : undefined}
                className={`flex items-center rounded-md transition-[color,background-color,transform] duration-150 active:scale-[0.97] group font-medium border relative ${
                  isActive
                    ? "bg-heather/60 dark:bg-mauve-800/60 text-ink dark:text-white border-transparent before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r before:bg-plum dark:before:bg-heather"
                    : "border-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white"
                } ${isVisuallyCollapsed ? "justify-center py-3 px-0" : "gap-3 px-4 py-3"}`}
              >
                <svg className={`w-5 h-5 flex-shrink-0 transition-transform duration-200 ${isActive ? "scale-110" : "group-hover:translate-x-0.5 group-hover:scale-110"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon} />
                </svg>
                <span className={`whitespace-nowrap transition-opacity duration-300 ${isVisuallyCollapsed ? "opacity-0 w-0 hidden" : "opacity-100"}`}>
                  {item.name}
                </span>
                {item.badge === "chat" && chatUnread > 0 && (
                  <motion.span key={chatUnread} initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }}
                    className={`${isVisuallyCollapsed ? "absolute top-1.5 right-2" : "ml-auto"} min-w-[1.25rem] h-5 px-1.5 rounded-full bg-plum text-white dark:bg-heather dark:text-ink text-[11px] font-bold flex items-center justify-center`}
                    aria-label={`${chatUnread} pesan belum dibaca`} data-testid="chat-unread-badge">
                    {chatUnread > 99 ? "99+" : chatUnread}
                  </motion.span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Informasi Pengguna & Pengaturan */}
        <div className="p-3 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between">
          <Link
            to={PROFILE_PATH[role] || "/"}
            title={isVisuallyCollapsed ? "Pengaturan Profil" : undefined}
            className={`flex items-center flex-1 min-w-0 rounded-xl transition-all duration-200 group hover:bg-gray-50 dark:hover:bg-slate-800 ${isVisuallyCollapsed ? "justify-center py-2 px-0" : "gap-3 px-3 py-2"}`}
          >
            <div className={`rounded-full overflow-hidden bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-700 dark:text-blue-400 font-bold group-hover:bg-blue-600 dark:group-hover:bg-blue-500 group-hover:text-white dark:group-hover:text-white transition-all flex-shrink-0 ${isVisuallyCollapsed ? "w-10 h-10" : "w-10 h-10"}`}>
              {user?.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user?.name || "Pengguna"}
                  className="h-full w-full object-cover"
                />
              ) : (
                (user?.name || "U").charAt(0)
              )}
            </div>
            <div className={`flex-1 min-w-0 transition-opacity duration-300 ${isVisuallyCollapsed ? "opacity-0 w-0 hidden" : "opacity-100"}`}>
              <p className="text-sm font-bold text-gray-900 dark:text-white truncate group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-all">
                {user?.name || "Pengguna"}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {roleLabels[role] || role}
              </p>
            </div>
          </Link>

          {!isVisuallyCollapsed && (
            <div className="flex flex-shrink-0 items-center gap-1">
              {/* Menu Opsi Lainnya */}
              <div className="relative" ref={moreMenuRef}>
                <button
                  onClick={() => setShowMoreMenu(!showMoreMenu)}
                  title="Opsi Lainnya"
                  aria-label="Opsi Lainnya"
                  className={`p-2 rounded-xl transition-all outline-none ${showMoreMenu ? "bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-200" : "text-gray-400 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800"}`}
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <circle cx="12" cy="6" r="1.5" />
                    <circle cx="12" cy="12" r="1.5" />
                    <circle cx="12" cy="18" r="1.5" />
                  </svg>
                </button>

                {showMoreMenu && (
                  <div className="absolute bottom-full left-0 mb-2 w-48 bg-white/90 dark:bg-slate-900/90 rounded-2xl shadow-sm dark:shadow-black/50 border border-white/20 dark:border-slate-700/50 overflow-hidden z-[60] py-1.5 transform transition-all">
                    {/* Ganti Tema */}
                    <button
                      onClick={() => {
                        setIsDarkMode(!isDarkMode);
                        setShowMoreMenu(false);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50/80 dark:hover:bg-slate-800/80 transition-all group"
                    >
                      <div className="p-1 rounded-lg bg-gray-100 dark:bg-slate-800 group-hover:bg-white dark:group-hover:bg-slate-700 transition-colors">
                        {isDarkMode ? (
                          <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                          </svg>
                        ) : (
                          <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                          </svg>
                        )}
                      </div>
                      <span>{isDarkMode ? "Mode Terang" : "Mode Gelap"}</span>
                    </button>

                    <div className="h-px bg-blue-700 my-1" />

                    {/* Tombol Keluar */}
                    <button
                      onClick={() => {
                        setShowMoreMenu(false);
                        setShowLogoutModal(true);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50/50 dark:hover:bg-rose-900/10 transition-all group cursor-pointer"
                    >
                      <div className="p-1 rounded-lg bg-rose-50 dark:bg-rose-900/30 group-hover:bg-rose-100 dark:group-hover:bg-rose-900/50 transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                      </div>
                      <span>Keluar</span>
                    </button>
                  </div>
                )}
              </div>

            </div>
          )}
        </div>
      </div>

      {/* Konten Utama */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden bg-gray-50 dark:bg-slate-950 relative w-full transition-all duration-300">
        <button
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden print:hidden fixed top-4 left-4 z-40 p-2 rounded-xl bg-white/50 dark:bg-slate-900/50 border border-gray-100 dark:border-slate-800 text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800 shadow-sm outline-none"
          aria-label="Buka navigasi menu"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Isi Halaman */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pt-16 sm:pt-20 z-10 w-full">
          {/* Transisi halus setiap pindah halaman */}
          <motion.div key={location.pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
            {children}
          </motion.div>
        </main>
      </div>

      <Toast />

      {/* Modal Konfirmasi Keluar */}
      <Modal show={showLogoutModal} onClose={() => setShowLogoutModal(false)} maxWidth="sm">
        <div className="p-8">
          <div className="flex items-center justify-center w-16 h-16 mx-auto bg-rose-50 dark:bg-rose-900/20 rounded-2xl mb-6 shadow-inner">
            <svg className="w-8 h-8 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center mb-3">
            Yakin ingin keluar?
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-8 leading-relaxed">
            Anda perlu memasukkan email dan kata sandi lagi untuk mengakses portal klinik.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setShowLogoutModal(false)}
              className="flex-1 px-4 py-3 bg-gray-50 dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-200 font-bold rounded-xl transition-all shadow-sm cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={loggingOut}
              onClick={async () => {
                setLoggingOut(true);
                await logout();
                navigate("/login", { replace: true });
              }}
              className="flex-1 px-4 py-3 bg-rose-700 text-white font-bold rounded-xl transition-all text-center shadow-md cursor-pointer disabled:opacity-60"
            >
              {loggingOut ? "Keluar..." : "Keluar"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
