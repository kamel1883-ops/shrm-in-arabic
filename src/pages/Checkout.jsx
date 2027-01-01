import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ShieldCheck, ArrowRight, Loader2, BookOpen, FileCheck, Mail, Ticket, CheckCircle2, XCircle, Clock, CreditCard, Building2 } from "lucide-react";
import { SUBSCRIPTION_MONTHS, CONTACT_EMAIL } from "@/data/brand";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SHRMLogo from "@/components/SHRMLogo";
import PaymentBadges from "@/components/PaymentBadges";
import { useToast } from "@/components/ui/use-toast";
import { useLocalizedPrice, convertFromSAR, formatAmount } from "@/utils/currency";

export default function Checkout() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [email, setEmail] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [couponOk, setCouponOk] = useState(false);
  const [validating, setValidating] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("paypal");
  const [paymentNote, setPaymentNote] = useState("");
  const { currency } = useLocalizedPrice();

  useEffect(() => { loadData(); }, [courseId]);

  async function loadData() {
    try {
      const c = await base44.entities.Course.get(courseId);
      setCourse(c);
      const u = await base44.auth.me().catch(() => null);
      if (u?.email) setEmail(u.email);
    } catch {
      navigate("/courses");
    }
    setLoading(false);
  }

  async function applyCoupon() {
    setCouponMsg(""); setCoupon(null); setCouponOk(false);
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    setValidating(true);
    try {
      const found = await base44.entities.DiscountCode.filter({ code, active: true });
      const c = found[0];
      if (!c) {
        setCouponMsg("كود الخصم غير صالح"); setCouponOk(false);
      } else if (c.max_uses && (c.uses_count || 0) >= c.max_uses) {
        setCouponMsg("انتهت صلاحية هذا الكود"); setCouponOk(false);
      } else {
        setCoupon(c); setCouponMsg(`تم تطبيق خصم ${c.percentage}%`); setCouponOk(true);
      }
    } catch (e) {
      setCouponMsg("تعذّر التحقق من الكود"); setCouponOk(false);
    }
    setValidating(false);
  }

  function clearCoupon() {
    setCouponCode(""); setCoupon(null); setCouponMsg(""); setCouponOk(false);
  }

  async function handleCheckout(e) {
    e.preventDefault();
    if (window.self !== window.top) {
      alert("الدفع يعمل فقط من التطبيق المنشور. يرجى فتحه في نافذة مستقلة.");
      return;
    }
    if (!email || !email.includes("@")) {
      toast({ title: "أدخل بريداً صحيحاً", variant: "destructive" });
      return;
    }
    setPaying(true);
    try {
      const res = await base44.functions.invoke("createPaypalCheckout", {
        course_id: courseId,
        currency,
        customer_email: email.trim(),
        coupon_code: coupon ? coupon.code : "",
        payment_method: isFree ? "coupon" : paymentMethod,
        payment_note: paymentMethod === "manual" ? paymentNote : "",
      });
      if (res.data?.url) {
        window.location.href = res.data.url;
      } else {
        throw new Error(res.data?.error || "فشل إنشاء الطلب");
      }
    } catch (err) {
      toast({ title: "خطأ في الدفع", description: err.message, variant: "destructive" });
      setPaying(false);
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-700 rounded-full animate-spin" />
    </div>
  );

  if (!course) return null;

  const isExam = course.course_type === "exam_simulation";
  const discountPct = coupon?.percentage || 0;
  const baseLocal = convertFromSAR(course.price, currency);
  const discountLocal = (baseLocal * discountPct) / 100;
  const finalLocal = Math.max(0, baseLocal - discountLocal);
  const isFree = finalLocal === 0;
  const baseUsd = convertFromSAR(course.price, "USD");
  const finalUsd = Math.max(0, baseUsd - (baseUsd * discountPct) / 100);

  return (
    <div className="min-h-screen bg-gray-50 font-body flex items-center justify-center px-4 py-10" dir="rtl">
      <div className="bg-white rounded-2xl border border-gray-200 p-8 max-w-md w-full shadow-sm">
        <div className="flex items-center gap-2 mb-8">
          <Link to="/" className="flex items-center gap-2">
            <SHRMLogo size={44} showText={true} />
          </Link>
        </div>

        <h1 className="font-heading text-2xl font-bold text-gray-900 mb-6">تأكيد الاشتراك</h1>

        <div className={`rounded-xl p-4 mb-6 flex gap-4 items-start ${isExam ? 'bg-purple-50 border border-purple-100' : 'bg-blue-50 border border-blue-100'}`}>
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${isExam ? 'bg-purple-100' : 'bg-blue-100'}`}>
            {isExam ? <FileCheck className="w-5 h-5 text-purple-600" /> : <BookOpen className="w-5 h-5 text-blue-600" />}
          </div>
          <div>
            <p className={`text-xs font-medium mb-1 ${isExam ? 'text-purple-600' : 'text-blue-600'}`}>
              {course.certificate_type} · {isExam ? "محاكاة امتحان" : "دورة تعليمية"}
            </p>
            <h2 className="font-semibold text-gray-900 text-sm leading-snug">{course.title}</h2>
          </div>
        </div>

        {/* كود الخصم */}
        <div className="rounded-xl border border-gray-100 p-4 mb-5">
          <Label className="text-sm text-gray-700 flex items-center gap-1.5 mb-2">
            <Ticket className="w-4 h-4 text-gray-400" /> كود خصم (إن وجد)
          </Label>
          {coupon ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-green-700" dir="ltr">{coupon.code}</span>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">خصم {coupon.percentage}%</span>
              </div>
              <button onClick={clearCoupon} className="text-xs text-gray-500 hover:text-red-600">إزالة</button>
            </div>
          ) : (
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="أدخل الكود"
                  className="h-11 uppercase"
                  dir="ltr"
                />
              </div>
              <Button type="button" onClick={applyCoupon} disabled={validating || !couponCode.trim()} variant="outline" className="h-11 px-4">
                {validating ? <Loader2 className="w-4 h-4 animate-spin" /> : "تطبيق"}
              </Button>
            </div>
          )}
          {couponMsg && (
            <p className={`text-xs mt-2 flex items-center gap-1 ${couponOk ? "text-green-600" : "text-red-500"}`}>
              {couponOk ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
              {couponMsg}
            </p>
          )}
        </div>

        {/* طريقة الدفع — تظهر إذا كان هناك مبلغ مستحق */}
        {!isFree && (
          <div className="rounded-xl border border-gray-100 p-4 mb-5">
            <Label className="text-sm text-gray-700 mb-2 block">طريقة الدفع</Label>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setPaymentMethod("paypal")}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium border transition ${paymentMethod === "paypal" ? "border-[#0a1f56] bg-[#0a1f56]/5 text-[#0a1f56]" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
                <CreditCard className="w-4 h-4" /> باي بال
              </button>
              <button type="button" onClick={() => setPaymentMethod("manual")}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium border transition ${paymentMethod === "manual" ? "border-[#0a1f56] bg-[#0a1f56]/5 text-[#0a1f56]" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
                <Building2 className="w-4 h-4" /> تحويل بنكي / يدوي
              </button>
            </div>
            {paymentMethod === "paypal" && (
              <div className="mt-3 space-y-2">
                <p className="text-xs text-slate-600 bg-slate-50 border border-gray-200 rounded-lg px-3 py-2 leading-relaxed">
                  سيتم تحويلك إلى صفحة باي بال الآمنة لإتمام الدفع. يُخصم المبلغ بالدولار الأمريكي ({formatAmount(finalUsd, "USD")}).
                </p>
                <PaymentBadges className="pt-1" />
                <p className="text-[11px] text-gray-400 text-center leading-relaxed">
                  البطاقات المتاحة (فيزا / ماستركارد) تظهر داخل صفحة باي بال حسب حسابك.
                </p>
              </div>
            )}
            {paymentMethod === "manual" && (
              <div className="mt-3 space-y-2">
                <p className="text-xs text-slate-600 bg-slate-50 border border-gray-200 rounded-lg px-3 py-2 leading-relaxed">
                  حوّل المبلغ ثم أرسل إثبات التحويل إلى{" "}
                  <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#0a1f56] font-semibold underline" dir="ltr">{CONTACT_EMAIL}</a>{" "}
                  مع بريدك الإلكتروني. لن يُفعَّل الاشتراك إلا بعد مراجعة الإدارة وتأكيد استلام المبلغ.
                </p>
                <Textarea
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  placeholder="اسم المحوِّل / رقم الحوالة / ملاحظات (اختياري)"
                  className="min-h-20 text-sm"
                />
              </div>
            )}
          </div>
        )}

        {isFree && (
          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-5 leading-relaxed">
            كود الخصم يغطي 100% من السعر. سيُرسل طلبك للإدارة للمراجعة، ويُفعَّل الاشتراك بعد موافقة الإدارة.
          </p>
        )}

        {/* ملخص السعر */}
        <div className="border-t border-b border-gray-100 py-4 mb-6">
          <div className="flex justify-between items-center text-sm text-gray-500 mb-2">
            <span>سعر الدورة</span>
            <span>{formatAmount(baseLocal, currency)}</span>
          </div>
          {discountPct > 0 && (
            <div className="flex justify-between items-center text-sm text-green-600 mb-2">
              <span>خصم ({discountPct}%)</span>
              <span>- {formatAmount(discountLocal, currency)}</span>
            </div>
          )}
          <div className="flex justify-between items-center font-bold text-gray-900 text-lg">
            <span>الإجمالي</span>
            <span>{isFree ? "مجاني" : formatAmount(finalLocal, currency)}</span>
          </div>
          <p className="mt-3 flex items-start gap-2 text-xs text-slate-600 bg-slate-50 border border-gray-200 rounded-lg px-3 py-2 leading-relaxed">
            <Clock className="w-3.5 h-3.5 text-[#b0761a] shrink-0 mt-0.5" />
            <span>مدة الاشتراك {SUBSCRIPTION_MONTHS} شهراً من تاريخ التفعيل، ثم يُقفل الوصول تلقائياً حتى التجديد.</span>
          </p>
        </div>

        <form onSubmit={handleCheckout} className="space-y-4 mb-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm text-gray-700">بريدك الإلكتروني (للدفع وإنشاء الحساب)</Label>
            <div className="relative">
              <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                id="email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pr-10 h-12"
              />
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              {isFree
                ? "ستحتاج إلى حساب بهذا البريد للوصول إلى دورتك بعد الموافقة. فعّل حسابك من صفحة إنشاء الحساب إن لم يكن لديك حساب."
                : paymentMethod === "manual"
                  ? "استخدم البريد نفسه عند إنشاء حسابك — به تُربط دورتك بك بعد موافقة الإدارة."
                  : "استخدم البريد نفسه عند إنشاء حسابك بعد الدفع — به تُربط دورتك بك."}
            </p>
          </div>
          <Button type="submit" disabled={paying} className="w-full text-white py-6 text-base font-semibold"
            style={{ background: isFree ? "linear-gradient(135deg,#16a34a,#15803d)" : paymentMethod === "manual" ? "linear-gradient(135deg,#0a1f56,#12306f)" : "linear-gradient(135deg,#F59E0B,#D97706)" }}>
            {paying ? (
              <><Loader2 className="w-4 h-4 ml-2 animate-spin" />جارٍ الإرسال...</>
            ) : paymentMethod === "manual" && !isFree ? (
              <><Building2 className="w-5 h-5 ml-2" /> إرسال طلب الاشتراك — بانتظار الموافقة</>
            ) : isFree ? (
              <><CheckCircle2 className="w-5 h-5 ml-2" /> إرسال طلب التفعيل — بانتظار الموافقة</>
            ) : (
              `إتمام الدفع — ${formatAmount(finalLocal, currency)}`
            )}
          </Button>
        </form>

        <div className="flex items-center justify-center gap-2 text-xs text-gray-400 mb-4">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{isFree || (paymentMethod === "manual" && !isFree) ? "لا يُفعّل الاشتراك تلقائياً — تتم الموافقة من الإدارة" : "مدفوعات آمنة ومشفرة عبر باي بال"}</span>
        </div>

        <Link to="/courses" className="flex items-center justify-center gap-1 text-sm text-blue-600 hover:text-blue-800">
          <ArrowRight className="w-4 h-4" />
          العودة للدورات
        </Link>
      </div>
    </div>
  );
}