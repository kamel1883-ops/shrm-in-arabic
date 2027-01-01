import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, LogOut, Lock, BadgeCheck, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CONTACT_EMAIL } from "@/data/brand";
import { ensureStudentCode, getStudentName, getMyStudentProfile, NAME_LOCK_NOTE } from "@/lib/studentName";
import { officialHomeUrl } from "@/lib/authReturnTo";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [studentCode, setStudentCode] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const u = await base44.auth.me();
      setUser(u);
      const prof = await getMyStudentProfile(u).catch(() => null);
      setProfile(prof);
      setStudentCode(await ensureStudentCode(u, prof));
    } catch { /* تجاهل */ }
    setLoading(false);
  }

  async function logout() { await base44.auth.logout(officialHomeUrl()); }

  if (loading) return (
    <div className="flex justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
    </div>
  );

  if (!user) return <p className="text-center text-gray-500 py-20">تعذّر تحميل بيانات الحساب</p>;

  const approvedName = getStudentName(user, profile);
  const nameValid = !!approvedName;
  const nameLocked = nameValid;
  const displayName = approvedName || user.full_name || "بدون اسم بعد";

  return (
    <div className="max-w-2xl mx-auto space-y-6" dir="rtl">
      <div>
        <h1 className="font-heading text-3xl font-bold text-gray-900 mb-1">ملفي الشخصي</h1>
        <p className="text-gray-500">بيانات حسابك ورمزك المرجعي</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6">
        <div className="flex items-center gap-3 sm:gap-4 mb-6">
          <div className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-full flex items-center justify-center text-xl sm:text-2xl font-bold text-white" style={{ background: "linear-gradient(135deg,#1e3a8a,#1d4ed8)" }}>
            {(displayName || user.email || "?").charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 break-words">{displayName}</p>
            <p className="text-gray-500 text-sm break-all" dir="ltr">{user.email}</p>
            <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700">
              {user.role === "admin" ? "مدير" : "طالب"}
            </span>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-gray-100">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <p className="text-xs text-slate-500 mb-1 flex items-center gap-1.5"><BadgeCheck className="w-4 h-4 text-[#b0761a]" /> الرمز المرجعي للطالب</p>
            <p className="font-mono font-bold text-[#0a1f56] text-base" dir="ltr">{studentCode || "—"}</p>
            <p className="text-[11px] text-slate-400 mt-1">رمز فريد خاص بحسابك ومرتبط ببريدك واسمك.</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <p className="text-xs text-slate-500 mb-1 flex items-center gap-1.5"><Mail className="w-4 h-4 text-[#b0761a]" /> بريد الحساب</p>
            <p className="font-semibold text-[#0a1f56] text-sm break-all" dir="ltr">{user.email}</p>
            <p className="text-[11px] text-slate-400 mt-1">اشتراكاتك وشهاداتك مرتبطة بهذا البريد.</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4 sm:p-6">
        <h2 className="font-heading text-lg font-bold text-gray-900 mb-1">اسم الطالب (الاسم الرباعي)</h2>
        {nameValid ? (
          <>
            <p className="text-slate-800 font-semibold mt-2">{approvedName}</p>
            <p className="text-xs text-slate-500 mt-2 flex items-start gap-1.5 leading-relaxed">
              <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
              {nameLocked ? `الاسم معتمد ومقفل. ${NAME_LOCK_NOTE}` : `الاسم المعتمد في حسابك. ${NAME_LOCK_NOTE}`}
            </p>
            <p className="text-xs text-slate-500 mt-1.5">
              لأي تعديل تواصل مع الإدارة:{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#0a1f56] font-semibold underline" dir="ltr">{CONTACT_EMAIL}</a>
            </p>
          </>
        ) : (
          <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3 mt-2 leading-relaxed">
            لم يُعتمد اسمك الرباعي بعد. أدخل اسمك الرباعي كما في جواز السفر أو الشهادة الجامعية لإكمال حسابك — يُسمح بذلك مرة واحدة فقط.
          </p>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500">تسجيل الخروج وإنهاء الجلسة</p>
        <Button variant="ghost" onClick={logout} className="text-red-600 hover:bg-red-50">
          <LogOut className="w-4 h-4 ml-2" /> تسجيل الخروج
        </Button>
      </div>
    </div>
  );
}
