import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserCheck, Loader2, AlertTriangle } from "lucide-react";
import { CONTACT_EMAIL } from "@/data/brand";
import { NAME_RULE_HINT, normalizeFullName, isFourPartName, getStudentName, getMyStudentProfile } from "@/lib/studentName";

/**
 * إكمال الاسم الرباعي للطلاب القدامى أو حسابات Google التي لا تحمل اسماً رباعياً.
 * يُسمح بحفظ الاسم مرة واحدة فقط ثم يُقفل نهائياً.
 */
export default function StudentNameGate({ user, profile, onSaved }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(e) {
    e.preventDefault();
    setError("");
    const clean = normalizeFullName(name);
    if (!isFourPartName(clean)) {
      setError("اكتب الاسم الرباعي كاملاً (أربعة أسماء على الأقل، بدون أرقام).");
      return;
    }
    setSaving(true);
    try {
      if (getStudentName(user, profile)) {
        setError(`الاسم معتمد ومقفل ولا يمكن تعديله من الحساب. لأي تعديل تواصل مع الإدارة على ${CONTACT_EMAIL}.`);
        return;
      }
      const res = await base44.functions.invoke("updateStudentName", { full_name: clean });
      const payload = res?.data ?? res;
      if (payload?.error) {
        setError(payload.error);
        return;
      }
      // تحقق فعلي من أن الاسم أصبح محفوظاً وقابلاً للقراءة قبل إغلاق الشاشة
      const prof = await getMyStudentProfile(user).catch(() => null);
      const savedName = getStudentName({ ...user, student_name: payload?.full_name || user?.student_name }, prof);
      if (!savedName) {
        setError(`لم يتم حفظ الاسم في الحساب. حاول مرة أخرى، وإن استمرت المشكلة تواصل مع الإدارة على ${CONTACT_EMAIL}.`);
        return;
      }
      if (onSaved) onSaved(savedName);
    } catch (err) {
      setError(err?.response?.data?.error || err.message || "تعذّر حفظ الاسم. حاول مرة أخرى.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 shadow-sm">
        <div className="flex items-start gap-3 mb-5">
          <div className="w-11 h-11 rounded-xl bg-[#0a1f56]/5 border border-[#0a1f56]/10 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5 text-[#0a1f56]" />
          </div>
          <div>
            <h1 className="font-heading text-xl sm:text-2xl font-bold text-[#0a1f56]">إكمال اسم الطالب</h1>
            <p className="text-slate-500 text-sm mt-1">
              مرحباً <span dir="ltr">{user?.email}</span> — حسابك يحتاج إلى تسجيل الاسم الرباعي قبل المتابعة.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-amber-800 text-sm leading-relaxed mb-5 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p>{NAME_RULE_HINT}</p>
            <p className="mt-1.5 text-xs">
              سيظهر هذا الاسم في ملفك وفي شهادة الإكمال. <b>يمكن تعديل الاسم مرة واحدة فقط</b> ثم يُقفل.
              لأي تعديل لاحق تواصل مع <a className="underline font-semibold" href={`mailto:${CONTACT_EMAIL}`} dir="ltr">{CONTACT_EMAIL}</a>.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-100 text-red-700 text-sm">{error}</div>
        )}

        <form onSubmit={save} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName" className="text-slate-700">الاسم الرباعي</Label>
            <Input
              id="fullName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: محمد علي حسن أحمد"
              className="h-12 text-base"
              autoComplete="name"
              required
            />
          </div>
          <Button type="submit" disabled={saving} className="w-full h-12 bg-[#0a1f56] hover:bg-[#12306f] text-white font-semibold">
            {saving ? <><Loader2 className="w-4 h-4 ml-2 animate-spin" /> جارٍ الحفظ...</> : "اعتماد الاسم والمتابعة"}
          </Button>
        </form>
      </div>
    </div>
  );
}
