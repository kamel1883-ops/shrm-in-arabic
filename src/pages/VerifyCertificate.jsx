import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import SHRMLogo from "@/components/SHRMLogo";
import CertificateCard from "@/components/CertificateCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { verifyCertificate, normalizeCertNo, formatGregorianDate } from "@/lib/certificates";
import { usePageSeo, SITE_URL, SITE_LD } from "@/lib/seo";
import { ShieldCheck, ShieldAlert, Search, Loader2, GraduationCap, ArrowLeft, Home, BadgeCheck, User } from "lucide-react";

/**
 * صفحة التحقق من الشهادات (عامة — بدون تسجيل دخول):
 *  - يكتب الزائر رقم الشهادة الفريد أو يمسح رمز QR/الباركود في الشهادة فيصل إلى /verify/الرقم.
 *  - تعرض نتيجة التحقق: صحة الشهادة، اسم الطالب، نوع الشهادة، الدرجة، تاريخ الإصدار، وصورة الشهادة.
 */
export default function VerifyCertificate() {
  const { certNo } = useParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState(certNo || "");
  const [loading, setLoading] = useState(false);

  usePageSeo({
    title: "التحقق من صحة شهادة الإكمال",
    description: "أدخل رقم الشهادة أو امسح رمز QR للتحقق من صحة شهادة الإكمال الصادرة من منصة شرم بالعربي: حالة الشهادة واسم الطالب ونوعها والدرجة وتاريخ الإصدار وصورة الشهادة.",
    path: "/verify",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": "التحقق من صحة شهادة الإكمال — شرم بالعربي",
      "url": `${SITE_URL}/verify`,
      "inLanguage": "ar",
      "isPartOf": { "@id": SITE_LD.website["@id"] },
      "about": { "@type": "EducationalOccupationalCredential", "name": "شهادة إكمال برنامج التحضير لشهادة SHRM-CP / SHRM-SCP" },
    },
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setQuery(certNo || "");
    if (!certNo) {
      setResult(null);
      setError("");
      return;
    }
    let alive = true;
    (async () => {
      setLoading(true);
      setError("");
      setResult(null);
      try {
        const data = await verifyCertificate(certNo);
        if (alive) setResult(data);
      } catch (e) {
        if (alive) setError(e?.message || "تعذّر التحقق من الشهادة حالياً. حاول مرة أخرى.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [certNo]);

  function handleSubmit(e) {
    e.preventDefault();
    const no = normalizeCertNo(query);
    if (!no) return;
    navigate(`/verify/${encodeURIComponent(no)}`);
  }

  const cert = result?.valid ? result.certificate : null;

  return (
    <div className="min-h-screen bg-[#f4f7fb] font-body text-slate-800 flex flex-col" dir="rtl">
      <header className="bg-white/95 border-b border-slate-200 sticky top-0 z-50 backdrop-blur">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-2 min-w-0">
            <SHRMLogo size={52} />
          </Link>
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <Link to="/" className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 rounded-lg text-xs sm:text-sm whitespace-nowrap text-slate-600 hover:text-[#0a1f56] hover:bg-slate-50 font-medium">
              <Home className="w-4 h-4 hidden sm:block" /> الرئيسية
            </Link>
            <Link to="/verify" className="px-2 sm:px-3 py-2 rounded-lg text-xs sm:text-sm whitespace-nowrap text-[#0a1f56] bg-[#0a1f56]/5 font-semibold">
              التحقق من شهادة
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="text-center mb-8">
          <p className="inline-flex items-center gap-2 text-[#b0761a] text-sm font-semibold mb-2">
            <ShieldCheck className="w-4 h-4" /> خدمة التحقق من الشهادات
          </p>
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-[#0a1f56] mb-3">تحقّق من صحة شهادة الإكمال</h1>
          <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed text-sm sm:text-base">
            أدخل رقم الشهادة المدوّن أسفلها، أو امسح رمز QR / الباركود المطبوع على الشهادة بالجوال.
            ستظهر لك حالة الشهادة وبيانات الطالب ونوع الشهادة وصورتها.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6 mb-8">
          <label htmlFor="cert-no" className="block text-sm font-semibold text-[#0a1f56] mb-2">
            رقم الشهادة
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                id="cert-no"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="مثال: SHRMCP-2026-ABC123"
                dir="ltr"
                className="pr-9 h-12 text-left font-mono tracking-wide bg-white"
                autoComplete="off"
              />
            </div>
            <Button type="submit" disabled={loading || !normalizeCertNo(query)} className="h-12 px-6 bg-[#0a1f56] hover:bg-[#12306f] text-white font-semibold">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><ShieldCheck className="w-4 h-4 ml-1.5" /> تحقّق الآن</>}
            </Button>
          </div>
          <p className="text-xs text-slate-500 mt-2.5">
            رقم الشهادة موجود أسفل الشهادة بجانب الباركود وبجوار تاريخ الإصدار (مثال: SHRMCP-2026-XXXXXX).
          </p>
        </form>

        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 flex flex-col items-center justify-center text-slate-500">
            <Loader2 className="w-7 h-7 animate-spin text-[#0a1f56] mb-3" />
            <p className="text-sm">جارٍ التحقق من الشهادة...</p>
          </div>
        )}

        {!loading && error && (
          <div className="bg-red-50 rounded-2xl border border-red-200 p-6 flex items-start gap-3 mb-8">
            <ShieldAlert className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-heading font-bold text-red-900">تعذّر إكمال التحقق</h2>
              <p className="text-red-800 text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        {!loading && result && !result.valid && certNo && (
          <div className="bg-white rounded-2xl border-2 border-red-200 p-6 sm:p-8 mb-8">
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-full px-3 py-1 mb-2">
                  غير صحيحة
                </div>
                <h2 className="font-heading text-xl font-bold text-slate-900">لا توجد شهادة بهذا الرقم</h2>
                <p className="text-slate-600 text-sm leading-relaxed mt-1.5">
                  لم نعثر على شهادة صادرة من منصة شرم بالعربي بالرقم{" "}
                  <span className="font-mono font-semibold text-slate-900" dir="ltr">{normalizeCertNo(certNo)}</span>.
                  تأكد من كتابة الرقم كما هو مدوّن على الشهادة، أو امسح رمز QR المطبوع عليها.
                </p>
                <p className="text-xs text-slate-500 mt-3">
                  إذا كنت تعتقد أن الرقم صحيح، تواصل مع إدارة المنصة.
                </p>
              </div>
            </div>
          </div>
        )}

        {!loading && cert && (
          <div className="space-y-6">
            {/* نتيجة التحقق */}
            <div className="bg-white rounded-2xl border-2 border-emerald-200 p-5 sm:p-7 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                    <BadgeCheck className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1 mb-2">
                      <ShieldCheck className="w-3.5 h-3.5" /> شهادة صحيحة وموثّقة
                    </div>
                    <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#0a1f56]">
                      {cert.student_name || "—"}
                    </h2>
                    <p className="text-slate-600 text-sm mt-1">
                      شهادة إكمال برنامج التحضير لشهادة <b className="text-[#0a1f56]">{cert.certificate_type}</b> — منصة شرم بالعربي
                    </p>
                  </div>
                </div>
                <div className="text-center shrink-0 rounded-xl border border-[#C8941E]/40 bg-[#fdf8ec] px-4 py-3">
                  <div className="text-[11px] text-slate-500">الدرجة</div>
                  <div className="font-heading text-2xl font-bold text-[#b0761a]">{Math.round(Number(cert.score) || 0)}%</div>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3 mt-5">
                <div className="rounded-xl bg-[#f4f7fb] border border-slate-200 p-3.5">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1"><User className="w-3 h-3" /> اسم الطالب</div>
                  <div className="text-sm font-semibold text-[#0a1f56] mt-1">{cert.student_name || "—"}</div>
                </div>
                <div className="rounded-xl bg-[#f4f7fb] border border-slate-200 p-3.5">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1"><GraduationCap className="w-3 h-3" /> نوع الشهادة</div>
                  <div className="text-sm font-semibold text-[#0a1f56] mt-1" dir="ltr">{cert.certificate_type || "—"}</div>
                </div>
                <div className="rounded-xl bg-[#f4f7fb] border border-slate-200 p-3.5">
                  <div className="text-[11px] text-slate-500">تاريخ الإصدار</div>
                  <div className="text-sm font-semibold text-[#0a1f56] mt-1" dir="ltr">
                    {formatGregorianDate(cert.issued_at) || "—"}
                  </div>
                </div>
                <div className="rounded-xl bg-[#f4f7fb] border border-slate-200 p-3.5 sm:col-span-3">
                  <div className="text-[11px] text-slate-500">رقم الشهادة الفريد</div>
                  <div className="text-sm font-mono font-semibold text-[#0a1f56] mt-1" dir="ltr">{normalizeCertNo(cert.certificate_no)}</div>
                </div>
              </div>
            </div>

            {/* صورة الشهادة */}
            <div>
              <h3 className="font-heading text-lg font-bold text-[#0a1f56] mb-3 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#b0761a]" /> صورة الشهادة الصادرة
              </h3>
              <div className="rounded-2xl border-2 border-[#C8941E]/45 bg-white p-2.5 sm:p-4 shadow-sm">
                <CertificateCard certificate={cert} />
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 justify-center pt-1">
              <Link to="/verify">
                <Button variant="outline" className="border-[#0a1f56] text-[#0a1f56] bg-white hover:bg-[#0a1f56]/5 font-semibold">
                  <Search className="w-4 h-4 ml-1.5" /> التحقق من شهادة أخرى
                </Button>
              </Link>
              <Link to="/">
                <Button className="bg-[#0a1f56] hover:bg-[#12306f] text-white font-semibold">
                  الرئيسية <ArrowLeft className="w-4 h-4 mr-1" />
                </Button>
              </Link>
            </div>
          </div>
        )}

        {!loading && !result && !error && !certNo && (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center">
            <ShieldCheck className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 text-sm">
              اكتب رقم الشهادة في الحقل أعلاه واضغط «تحقّق الآن»، أو امسح رمز QR المطبوع أسفل الشهادة بالكاميرا مباشرة.
            </p>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center px-4">
        <p className="text-slate-400 text-xs">© 2026 شرم بالعربي · SHRM in Arabic — خدمة التحقق من الشهادات</p>
      </footer>
    </div>
  );
}
