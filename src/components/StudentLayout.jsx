import React, { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import SHRMLogo from "@/components/SHRMLogo";
import { LayoutDashboard, Zap, BookOpen, ListTree, BarChart3, Award, GraduationCap, Library, User, Bell, LogOut, Store, Home, Menu, X } from "lucide-react";


const NAV = [
  { to: "/dashboard", label: "لوحة الطالب", icon: LayoutDashboard },
  { to: "/certificate", label: "الشهادة النهائية", icon: GraduationCap },
  { to: "/flashcards", label: "فلاش كاردز", icon: Zap },
  { to: "/books", label: "الكتب العلمية", icon: BookOpen },
  { to: "/course-outline", label: "قائمة المحتويات", icon: ListTree },
  { to: "/progress-report", label: "تقارير التقدم", icon: BarChart3 },
  { to: "/certification-guide", label: "دليل الشهادات", icon: Award },
  { to: "/resource-library", label: "مكتبة المصادر", icon: Library },
  { to: "/profile", label: "الملف الشخصي", icon: User },
  { to: "/notifications", label: "الإشعارات", icon: Bell },
];

export default function StudentLayout() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  async function handleLogout() {
    await base44.auth.logout("/");
  }

  return (
    <div className="min-h-screen bg-[#f4f7fb] font-body" dir="rtl">
      {/* Top bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              aria-label="فتح القائمة"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/dashboard"><SHRMLogo size={48} /></Link>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <Link to="/" className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 hover:text-slate-900 font-medium whitespace-nowrap">
              <Home className="w-4 h-4" /> الرئيسية
            </Link>
            <Link to="/courses" className="hidden sm:flex items-center gap-1.5 text-sm text-[#0a1f56] hover:text-[#12306f] font-medium whitespace-nowrap">
              <Store className="w-4 h-4" /> تصفّح الدورات
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 right-0 w-72 max-w-[85vw] bg-white shadow-xl flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
              <SHRMLogo size={48} />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:bg-slate-50"
                aria-label="إغلاق القائمة"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-3 overflow-y-auto flex-1">
              {NAV.map(item => {
                const active = location.pathname === item.to;
                return (
                  <Link key={item.to} to={item.to}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm mb-1 transition-all ${active ? "bg-[#0a1f56] text-white font-medium" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}>
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
              <Link to="/courses" className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm mb-1 text-slate-600 hover:bg-slate-50 hover:text-slate-900">
                <Store className="w-4 h-4" /> تصفّح الدورات
              </Link>
              <button onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm mt-2 text-red-600 hover:bg-red-50 transition-all">
                <LogOut className="w-4 h-4" /> تسجيل الخروج
              </button>
            </nav>
          </div>
        </div>
      )}

      <div className="flex max-w-7xl mx-auto">
        {/* Sidebar */}
        <aside className="w-60 shrink-0 hidden md:block border-l border-slate-200 min-h-[calc(100vh-57px)] bg-white">
          <nav className="p-3 sticky top-[57px]">
            <p className="px-4 pt-2 pb-2 text-[11px] font-semibold tracking-wide text-slate-400">القائمة الرئيسية</p>
            {NAV.map(item => {
              const active = location.pathname === item.to;
              return (
                <Link key={item.to} to={item.to}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm mb-1 transition-all ${active ? "bg-[#0a1f56] text-white font-medium" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}>
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
            <div className="my-3 border-t border-slate-100" />
            <button onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all">
              <LogOut className="w-4 h-4" /> تسجيل الخروج
            </button>
          </nav>
        </aside>

        {/* Main */}
        <main className="flex-1 min-w-0 p-4 md:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
