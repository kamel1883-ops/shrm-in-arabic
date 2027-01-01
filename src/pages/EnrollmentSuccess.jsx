import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { CheckCircle, ArrowLeft, Loader2, UserPlus, LogIn, Clock, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import SHRMLogo from "@/components/SHRMLogo";
import { SUBSCRIPTION_MONTHS, CONTACT_EMAIL } from "@/data/brand";

export default function EnrollmentSuccess() {
  const [status, setStatus] = useState("verifying");
  const [courseId, setCourseId] = useState(null);
  const [customerEmail, setCustomerEmail] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [pendingKind, setPendingKind] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // PayPal يعيد العميل مع token = رقم الطلب
    const orderId = params.get("token") || params.get("paypal_order_id");
    const cId = params.get("course_id");
    const emailParam = params.get("email");
    const statusParam = params.get("status");
    setCourseId(cId);
    setCustomerEmail(emailParam || null);
    (async () => {
      const u = await base44.auth.me().catch(() => null);
      setCurrentUser(u);
      // طلبات الكوبون (100%) والتحويل اليدوي لا تُفعّل تلقائياً — بانتظار موافقة الإدارة
      if (statusParam === "manual" || statusParam === "free") {
        setPendingKind(statusParam === "manual" ? "manual" : "free");
        setStatus("pending");
        return;
      }
      if (orderId && cId) verify(orderId, cId, emailParam);
      else setStatus("error");
    })();
  }, []);

  async function verify(orderId, cId, emailParam) {
    try {
      const res = await base44.functions.invoke("verifyPaypalEnrollment", { paypal_order_id: orderId, course_id: cId });
      if (res.data?.enrolled) {
        setCustomerEmail(res.data.customer_email || emailParam || "");
        setStatus("success");
      } else if (res.data?.error === "PAYMENT_FAILED") {
        setStatus("failed");
      } else {
        setStatus("pending");
      }
    } catch {
      setStatus("pending");
    }
  }

  const loggedInAndMatches = currentUser && customerEmail &&
    currentUser.email.trim().toLowerCase() === customerEmail.trim().toLowerCase();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center font-body px-4 py-10" dir="rtl">
      <div className="bg-white rounded-2xl border border-gray-200 p-8 md:p-12 max-w-md w-full text-center shadow-sm">
        <div className="flex justify-center mb-6">
          <Link to="/"><SHRMLogo size={48} showText={true} /></Link>
        </div>

        {status === "verifying" && (
          <>
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
            <h2 className="font-heading text-xl font-bold text-gray-900">جارٍ التحقق من الدفع...</h2>
            <p className="text-gray-400 text-sm mt-2">لحظة من فضلك</p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-9 h-9 text-green-600" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-gray-900 mb-3">تم الدفع بنجاح! 🎉</h2>
            <p className="text-gray-500 text-sm mb-2">تم تسجيل اشتراكك وتفعيله. للوصول إلى دورتك:</p>
            <p className="text-xs text-[#8a5c12] bg-[#C8941E]/10 border border-[#C8941E]/25 rounded-lg px-3 py-2 mb-2">
              اشتراكك فعّال لمدة {SUBSCRIPTION_MONTHS} شهراً من تاريخ التفعيل، ثم يُقفل الوصول تلقائياً حتى التجديد.
            </p>

            {loggedInAndMatches ? (
              <div className="space-y-3 mt-6">
                <Link to="/dashboard">
                  <Button className="w-full bg-blue-700 hover:bg-blue-800 text-white py-5">
                    الذهاب إلى لوحة الطالب <ArrowLeft className="w-4 h-4 mr-2" />
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="mt-6 space-y-3 text-right">
                {customerEmail && (
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-4">
                    <p className="text-sm text-blue-800 mb-1">
                      أنشئ حساباً بالبريد: <span className="font-bold" dir="ltr">{customerEmail}</span>
                    </p>
                    <p className="text-xs text-blue-600">يجب أن يكون بريد حسابك مطابقاً لبريد الدفع لربط الدورة بك تلقائياً.</p>
                  </div>
                )}
                <Link to={customerEmail ? `/register?email=${encodeURIComponent(customerEmail)}&returnTo=/dashboard` : "/register"}>
                  <Button className="w-full bg-blue-700 hover:bg-blue-800 text-white py-5">
                    <UserPlus className="w-4 h-4 ml-2" /> إنشاء حساب بالبريد نفسه
                  </Button>
                </Link>
                <Link to="/login?returnTo=/dashboard">
                  <Button variant="outline" className="w-full py-5">
                    <LogIn className="w-4 h-4 ml-2" /> لديّ حساب — تسجيل الدخول
                  </Button>
                </Link>
              </div>
            )}
          </>
        )}

        {status === "pending" && (
          <>
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Clock className="w-9 h-9 text-amber-600" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-gray-900 mb-3">تم استلام طلبك</h2>
            <p className="text-gray-600 text-sm mb-2 leading-relaxed">
              {pendingKind === "manual"
                ? "طلب الاشتراك بالتحويل البنكي قيد المراجعة. لن يُفعّل الاشتراك إلا بعد تأكيد الإدارة استلام المبلغ."
                : pendingKind === "free"
                  ? "طلب التفعيل بكود الخصم قيد المراجعة. لن يُفعّل الاشتراك إلا بعد موافقة الإدارة."
                  : "جارٍ التحقق من الدفع. ستتم مراجعة الطلب وتفعيل الاشتراك خلال لحظات."}
            </p>
            <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 mb-6 leading-relaxed">
              لا يظهر الاشتراك في لوحتك قبل التفعيل. لأي استفسار تواصل مع الإدارة على{" "}
              <a className="underline font-semibold" href={`mailto:${CONTACT_EMAIL}`} dir="ltr">{CONTACT_EMAIL}</a>.
            </p>
            {pendingKind === "manual" && (
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-4 text-right">
                <p className="text-sm text-blue-800 mb-1">أرسل إثبات التحويل إلى:</p>
                <p className="text-xs text-blue-700">
                  <a className="underline font-semibold" href={`mailto:${CONTACT_EMAIL}`} dir="ltr">{CONTACT_EMAIL}</a>
                  {customerEmail && <> مع ذكر بريدك <span className="font-bold" dir="ltr">{customerEmail}</span></>}
                </p>
              </div>
            )}
            <div className="space-y-3">
              {currentUser ? (
                <Link to="/dashboard">
                  <Button className="w-full bg-blue-700 hover:bg-blue-800 text-white py-5">لوحة الطالب</Button>
                </Link>
              ) : (
                <Link to={customerEmail ? `/register?email=${encodeURIComponent(customerEmail)}` : "/register"}>
                  <Button className="w-full bg-blue-700 hover:bg-blue-800 text-white py-5">
                    <UserPlus className="w-4 h-4 ml-2" /> إنشاء حساب بالبريد نفسه
                  </Button>
                </Link>
              )}
              <Link to="/">
                <Button variant="outline" className="w-full py-5"><Home className="w-4 h-4 ml-2" /> الصفحة الرئيسية</Button>
              </Link>
            </div>
          </>
        )}

        {status === "failed" && (
          <>
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Clock className="w-9 h-9 text-red-600" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-gray-900 mb-3">تعذّر إتمام الدفع</h2>
            <p className="text-gray-500 text-sm mb-8 leading-relaxed">لم يكتمل الدفع عبر باي بال ولم يُخصم المبلغ. حاول مرة أخرى أو اختر التحويل البنكي.</p>
            <Link to={courseId ? `/checkout/${courseId}` : "/courses"}>
              <Button className="w-full bg-blue-700 hover:bg-blue-800 text-white py-5">إعادة المحاولة</Button>
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Clock className="w-9 h-9 text-yellow-600" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-gray-900 mb-3">تعذّر قراءة الطلب</h2>
            <p className="text-gray-500 text-sm mb-8">ارجع إلى صفحة الدورات واختر الدورة مرة أخرى.</p>
            <Link to="/courses">
              <Button className="w-full bg-blue-700 hover:bg-blue-800 text-white py-5">تصفّح الدورات</Button>
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
