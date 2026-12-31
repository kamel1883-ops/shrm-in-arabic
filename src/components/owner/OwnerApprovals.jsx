import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw, CheckCircle2, XCircle, Wallet, Clock, Ticket, Building2, CreditCard } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

const METHOD_LABEL = {
  coupon: { label: "كود خصم", icon: Ticket, tone: "bg-amber-50 text-amber-800 border-amber-200" },
  manual: { label: "تحويل بنكي / يدوي", icon: Building2, tone: "bg-blue-50 text-blue-700 border-blue-200" },
  stripe: { label: "بطاقة (Stripe)", icon: CreditCard, tone: "bg-slate-50 text-slate-600 border-slate-200" },
};

const CURRENCY_SYMBOL = { SAR: "ر.س", USD: "$", EGP: "ج.م", AED: "د.إ", KWD: "د.ك", QAR: "ر.ق", JOD: "د.أ", OMR: "ر.ع", BHD: "د.ب", TRY: "₺", GBP: "£", EUR: "€" };

/**
 * الموافقات المالية في بوابة المالك:
 *  - كل طلب كود خصم أو تحويل يدوي يظهر هنا بحالة «بانتظار الموافقة».
 *  - لا يُفعّل الاشتراك إلا بعد ضغط المالك على «موافقة وتفعيل».
 */
export default function OwnerApprovals() {
  const { toast } = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const res = await base44.functions.invoke("manageEnrollments", { action: "list" });
      if (res.data?.error) {
        setError(res.data.error);
      } else {
        setRequests(res.data?.requests || []);
      }
    } catch (err) {
      setError(err?.response?.data?.error || err.message || "تعذّر تحميل الطلبات");
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function review(id, action) {
    if (action === "reject" && !confirm("رفض طلب الاشتراك هذا؟")) return;
    if (action === "approve" && !confirm("تأكيد استلام الدفع/الموافقة على الكوبون وتفعيل الاشتراك لهذا الطالب؟")) return;
    setBusyId(id);
    try {
      const res = await base44.functions.invoke("manageEnrollments", { action, enrollment_id: id });
      if (res.data?.error) {
        toast({ title: "تعذّر إتمام العملية", description: res.data.error, variant: "destructive" });
      } else {
        toast({ title: action === "approve" ? "تم تفعيل الاشتراك" : "تم رفض الطلب" });
        setRequests((prev) => prev.filter((r) => r.id !== id));
      }
    } catch (err) {
      toast({ title: "خطأ", description: err?.response?.data?.error || err.message, variant: "destructive" });
    }
    setBusyId(null);
  }

  if (loading) {
    return <div className="flex justify-center py-16"><Loader2 className="w-7 h-7 text-[#0a1f56] animate-spin" /></div>;
  }

  return (
    <div dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2">
          <Wallet className="w-5 h-5 text-[#b0761a]" />
          <h2 className="font-heading text-xl font-bold text-slate-900">طلبات الاشتراك بانتظار الموافقة</h2>
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#0a1f56]/5 text-[#0a1f56] border border-[#0a1f56]/10">{requests.length}</span>
        </div>
        <Button size="sm" variant="outline" onClick={load} className="border-slate-300 text-slate-600">
          <RefreshCw className="w-4 h-4 ml-1.5" /> تحديث
        </Button>
      </div>

      {error && <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-100 text-red-700 text-sm">{error}</div>}

      {requests.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
          <p className="text-slate-600 font-medium">لا توجد طلبات معلّقة حالياً</p>
          <p className="text-slate-400 text-sm mt-1">طلبات أكواد الخصم والتحويل البنكي تظهر هنا ولا تُفعّل إلا بموافقتك.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => {
            const m = METHOD_LABEL[r.payment_method] || METHOD_LABEL.stripe;
            const MIcon = m.icon;
            const amount = r.amount_due != null
              ? `${Number(r.amount_due).toLocaleString(undefined, { maximumFractionDigits: 3 })} ${CURRENCY_SYMBOL[r.currency] || r.currency || ""}`
              : "—";
            return (
              <div key={r.id} className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900">{r.student_name || "طالب جديد"} {r.student_code && <span className="text-xs font-mono text-slate-400" dir="ltr">({r.student_code})</span>}</p>
                    <p className="text-slate-500 text-sm" dir="ltr">{r.customer_email}</p>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg border ${m.tone}`}>
                    <MIcon className="w-3.5 h-3.5" /> {m.label}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-2 text-sm text-slate-600 mb-3">
                  <div><span className="text-slate-400">الدورة: </span>{r.course_title || r.course_id} {r.certificate_type ? `(${r.certificate_type}${r.course_type === "exam_simulation" ? " · محاكاة" : ""})` : ""}</div>
                  <div><span className="text-slate-400">المبلغ المطلوب: </span><b className="text-slate-800">{amount}</b></div>
                  {r.coupon_code && (
                    <div><span className="text-slate-400">كود الخصم: </span><span className="font-mono font-bold text-emerald-700" dir="ltr">{r.coupon_code}</span></div>
                  )}
                  {r.created_date && (
                    <div className="flex items-center gap-1.5 text-slate-500 text-xs">
                      <Clock className="w-3.5 h-3.5" /> {new Date(r.created_date).toLocaleString("ar-SA-u-ca-gregory")}
                    </div>
                  )}
                </div>

                {r.payment_note && (
                  <p className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 mb-3 whitespace-pre-wrap break-words">
                    <span className="text-slate-400">ملاحظات العميل: </span>{r.payment_note}
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => review(r.id, "approve")} disabled={busyId === r.id}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">
                    {busyId === r.id ? <Loader2 className="w-4 h-4 ml-1.5 animate-spin" /> : <CheckCircle2 className="w-4 h-4 ml-1.5" />}
                    موافقة وتفعيل الاشتراك
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => review(r.id, "reject")} disabled={busyId === r.id}
                    className="border-red-200 text-red-600 hover:bg-red-50">
                    <XCircle className="w-4 h-4 ml-1.5" /> رفض
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
