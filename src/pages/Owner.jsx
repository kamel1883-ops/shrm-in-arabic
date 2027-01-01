import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SHRMLogo from "@/components/SHRMLogo";
import { Mail, Lock, Loader2, LogOut, Users, BookOpen, FileCheck, ShieldAlert, LayoutDashboard, Settings, Ticket, Rocket, Wallet, FileText, Download, ExternalLink } from "lucide-react";
import OwnerManagement from "@/components/owner/OwnerManagement";
import OwnerApprovals from "@/components/owner/OwnerApprovals";
import OwnerCouponManager from "@/components/owner/OwnerCouponManager";
import OwnerDeploy from "@/components/owner/OwnerDeploy";
import useIdleLogout from "@/hooks/useIdleLogout";
import { officialHomeUrl } from "@/lib/authReturnTo";

const NAV_ITEMS = [
  { key: "stats", label: "الإحصائيات", icon: LayoutDashboard },
  { key: "approvals", label: "الموافقات المالية", icon: Wallet },
  { key: "manage", label: "إدارة المحتوى", icon: Settings },
  { key: "coupons", label: "أكواد الخصم", icon: Ticket },
  { key: "deploy", label: "النشر", icon: Rocket },
];

export default function Owner() {
  const [authed, setAuthed] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [denied, setDenied] = useState(false);
  const [section, setSection] = useState("stats"); // "stats" | "manage" | "coupons" | "deploy"
  const [profileTs] = useState(() => Date.now());

  // تسجيل الخروج تلقائياً بعد 5 دقائق من عدم النشاط في بوابة المالك
  useIdleLogout({ enabled: authed });

  useEffect(() => {
    (async () => {
      const u = await base44.auth.me().catch(() => null);
      if (u) {
        setAuthed(true);
        setEmail(u.email);
        loadStats();
      }
    })();
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const returnUrl = "/owner-portal";
      window.history.replaceState({}, "", `/owner-portal?returnTo=${encodeURIComponent(returnUrl)}`);
      await base44.auth.loginViaEmailPassword(email, password);
      // SDK hard-redirects to returnTo (/owner-portal) — page reloads and re-mounts
    } catch (err) {
      setError(err.message || "فشل تسجيل الدخول");
      setLoading(false);
    }
  }

  async function loadStats() {
    setStatsLoading(true); setError(""); setDenied(false);
    try {
      const res = await base44.functions.invoke("getOwnerStats", {});
      if (res.status === 403 || res.data?.error?.includes("Forbidden")) {
        setDenied(true);
      } else if (res.data?.error) {
        setError(res.data.error);
      } else {
        setStats(res.data);
      }
    } catch (err) {
      setDenied(true);
    } finally {
      setStatsLoading(false);
    }
  }

  async function handleLogout() {
    await base44.auth.logout(officialHomeUrl());
  }

  // ===== LOGIN SCREEN =====
  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-10 font-body bg-[#f4f7fb]" dir="rtl">
        <div className="w-full max-w-md">
          <div className="flex justify-center mb-6"><SHRMLogo size={60} /></div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 shadow-sm">
            <div className="text-center mb-6">
              <div className="inline-flex w-11 h-11 rounded-xl items-center justify-center mb-3 bg-[#0a1f56]/5 border border-[#0a1f56]/10">
                <ShieldAlert className="w-5 h-5 text-[#0a1f56]" />
              </div>
              <h1 className="font-heading text-2xl font-bold text-slate-900">دخول المالك</h1>
              <p className="text-slate-500 text-sm mt-1">صفحة إدارة خاصة بمالك المنصة فقط</p>
            </div>

            {error && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-100">{error}</div>}

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm text-slate-700">بريد المالك</Label>
                <div className="relative">
                  <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input id="email" type="email" required autoFocus placeholder="owner@example.com"
                    value={email} onChange={(e) => setEmail(e.target.value)} className="pr-10 h-12 bg-white" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm text-slate-700">كلمة المرور</Label>
                <div className="relative">
                  <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input id="password" type="password" required placeholder="••••••••"
                    value={password} onChange={(e) => setPassword(e.target.value)} className="pr-10 h-12 bg-white" />
                </div>
              </div>
              <Button type="submit" disabled={loading} className="w-full h-12 font-semibold text-white bg-[#0a1f56] hover:bg-[#12306f]">
                {loading ? <><Loader2 className="w-4 h-4 ml-2 animate-spin" />جارٍ الدخول...</> : "دخول صفحة المالك"}
              </Button>
            </form>
            <div className="text-center mt-3">
              <Link to="/forgot-password" className="text-sm text-[#1a4fa0] hover:underline">نسيت كلمة المرور؟</Link>
            </div>
            <p className="text-center text-xs text-slate-400 mt-5">يُسمح بالدخول لبريد المالك المحدد فقط.</p>
          </div>
        </div>
      </div>
    );
  }

  // ===== DENIED (logged in but not owner) =====
  if (denied) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-10 font-body bg-[#f4f7fb]" dir="rtl">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
          <div className="flex justify-center mb-6"><SHRMLogo size={56} /></div>
          <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
            <ShieldAlert className="w-7 h-7 text-red-500" />
          </div>
          <h1 className="font-heading text-xl font-bold text-slate-900 mb-2">لا تملك صلاحية المالك</h1>
          <p className="text-slate-500 text-sm mb-6">هذا الحساب غير مصرّح له بالدخول لصفحة المالك.</p>
          <Button onClick={handleLogout} variant="outline" className="w-full py-5 border-slate-300 text-slate-700 hover:bg-slate-50"><LogOut className="w-4 h-4 ml-2" /> تسجيل الخروج</Button>
        </div>
      </div>
    );
  }

  // ===== OWNER DASHBOARD =====
  const breakdown = stats?.breakdown || {};
  const cards = [
    { icon: Users, label: "إجمالي العملاء", val: stats?.total_customers ?? "—", tone: "bg-blue-50 text-blue-700" },
    { icon: FileCheck, label: "إجمالي الاشتراكات", val: stats?.total_enrollments ?? "—", tone: "bg-emerald-50 text-emerald-700" },
    { icon: BookOpen, label: "CP — دورة شاملة", val: breakdown["SHRM-CP-main"] ?? 0, tone: "bg-indigo-50 text-indigo-700" },
    { icon: FileCheck, label: "CP — محاكاة امتحان", val: breakdown["SHRM-CP-exam_simulation"] ?? 0, tone: "bg-violet-50 text-violet-700" },
    { icon: BookOpen, label: "SCP — دورة شاملة", val: breakdown["SHRM-SCP-main"] ?? 0, tone: "bg-amber-50 text-amber-700" },
    { icon: FileCheck, label: "SCP — محاكاة امتحان", val: breakdown["SHRM-SCP-exam_simulation"] ?? 0, tone: "bg-rose-50 text-rose-700" },
  ];

  return (
    <div className="min-h-screen font-body bg-[#f4f7fb]" dir="rtl">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <SHRMLogo size={48} />
            <div className="min-w-0 border-r border-slate-200 pr-3">
              <p className="font-heading font-bold text-slate-900 text-sm leading-tight">لوحة المالك</p>
              <p className="text-slate-400 text-xs truncate max-w-[150px] sm:max-w-none" dir="ltr">{email}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {NAV_ITEMS.map((item) => (
              <button key={item.key} onClick={() => setSection(item.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors border ${section === item.key ? "bg-[#0a1f56] text-white border-[#0a1f56]" : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900"}`}>
                <item.icon className="w-4 h-4" /> {item.label}
              </button>
            ))}
            <Link to="/" className="px-3 py-1.5 rounded-lg text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors">الرئيسية</Link>
            <button onClick={handleLogout} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors">
              <LogOut className="w-4 h-4" /> خروج
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 sm:py-10">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 mb-1">مرحباً بك</h1>
        <p className="text-slate-500 mb-6 sm:mb-8 text-sm sm:text-base">
          {section === "stats" ? "إحصائيات حقيقية لعملاء المنصة واشتراكاتهم"
            : section === "approvals" ? "طلبات الاشتراك (أكواد الخصم والتحويل البنكي) — لا تُفعّل إلا بموافقتك"
            : section === "coupons" ? "إنشاء وإدارة أكواد الخصم الممنوحة للعملاء"
            : section === "deploy" ? "نشر آخر نسخة من GitHub على الموقع الحي"
            : "إدارة الدورات والوحدات والفلاش كاردز والامتحانات"}
        </p>

        {section === "approvals" ? (
          <OwnerApprovals />
        ) : section === "coupons" ? (
          <OwnerCouponManager />
        ) : section === "deploy" ? (
          <OwnerDeploy />
        ) : section === "manage" ? (
          <OwnerManagement />
        ) : statsLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#0a1f56] animate-spin" />
          </div>
        ) : (
          <>
            {error && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-100">{error}</div>}

            {/* الملف التعريفي للمؤسس — يُحدَّث تلقائياً عند نشر نسخة جديدة من الملف */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#0a1f56] flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-heading font-bold text-slate-900 text-base sm:text-lg">الملف التعريفي — كامل إسماعيل</h2>
                <p className="text-slate-500 text-xs sm:text-sm mt-0.5 leading-relaxed">
                  ملف تعريفي مهني بالعربية عن المؤسس ومنصة «شرم بالعربي» (18 صفحة): مجلس الإدارة والمدربون، والبرامج الأربعة وأسعارها، وتفاصيل لوحة الطالب والدروس والكتب والامتحانات، ونموذج شهادة الإكمال، وملفات Word وPowerPoint، والتواصل. أي تعديل على الملف يظهر هنا مباشرة بعد النشر.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <a
                  href={`/founder-profile.pdf?t=${profileTs}`}
                  download="الملف-التعريفي-كامل-إسماعيل.pdf"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-sm bg-[#0a1f56] hover:bg-[#12306f] text-white transition-colors"
                >
                  <Download className="w-4 h-4" /> تحميل PDF
                </a>
                <a
                  href={`/founder-profile.pdf?t=${profileTs}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-sm bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" /> عرض
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mb-8 sm:mb-10">
              {cards.map(card => (
                <div key={card.label} className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${card.tone}`}>
                    <card.icon className="w-5 h-5" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold text-slate-900 font-heading">{card.val}</div>
                  <div className="text-xs text-slate-500 mt-1">{card.label}</div>
                </div>
              ))}
            </div>

            <h2 className="font-heading text-xl font-bold text-slate-900 mb-4">قائمة العملاء</h2>
            {(!stats?.customers || stats.customers.length === 0) ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500">لا يوجد عملاء مشتركون بعد</p>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-right text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50">
                      <tr>
                        <th className="py-3 px-4 font-medium text-slate-500">#</th>
                        <th className="py-3 px-4 font-medium text-slate-500">الطالب</th>
                        <th className="py-3 px-4 font-medium text-slate-500">البريد</th>
                        <th className="py-3 px-4 font-medium text-slate-500">عدد الاشتراكات</th>
                        <th className="py-3 px-4 font-medium text-slate-500">الدورات المشتراة</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.customers.map((c, i) => (
                        <tr key={c.email} className="border-b border-slate-100 last:border-0">
                          <td className="py-3 px-4 text-slate-400">{i + 1}</td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-slate-900">{c.name || "—"}</div>
                            {c.student_code && <div className="text-xs font-mono text-slate-400" dir="ltr">{c.student_code}</div>}
                          </td>
                          <td className="py-3 px-4 font-medium text-slate-900" dir="ltr">{c.email}</td>
                          <td className="py-3 px-4 text-slate-600">{c.enrollments}</td>
                          <td className="py-3 px-4">
                            <div className="flex flex-wrap gap-1">
                              {c.courses.map((co, idx) => (
                                <span key={idx} className={`text-xs px-2 py-0.5 rounded border ${co.type === 'exam_simulation' ? 'bg-violet-50 text-violet-700 border-violet-100' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                                  {co.cert} · {co.type === 'exam_simulation' ? 'محاكاة' : 'شاملة'}
                                </span>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
