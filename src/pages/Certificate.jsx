import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import CertificateCard from "@/components/CertificateCard";
import { GraduationCap, Printer, Clock, ArrowLeft, Lock, CheckCircle2, Award } from "lucide-react";
import { PASS_SCORE, FINAL_EXAM_NUMBER } from "@/lib/certificates";
import { fetchPaidEnrollments, activeEnrollments, expiredEnrollments, SUBSCRIPTION_MONTHS } from "@/lib/enrollment";
import { isFourPartName, getStudentName, getMyStudentProfile } from "@/lib/studentName";
import { getTrainingCompletion } from "@/lib/courseCompletion";

/**
 * صفحة الشهادة النهائية للطالب:
 *  - تعرض شهادة الإكمال بعد اجتياز الامتحان النهائي (الامتحان رقم 10).
 *  - وإلا تعرض بطاقة الامتحان النهائي للدخول إليه من نفس الامتحانات الموجودة.
 */
export default function Certificate() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [expired, setExpired] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [completion, setCompletion] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const u = await base44.auth.me().catch(() => null);
        setUser(u);
        if (u) {
          const prof = await getMyStudentProfile(u).catch(() => null);
          setProfile(prof);
        }
        const allCourses = await base44.entities.Course.filter({ is_active: true }).catch(() => []);
        setCourses(allCourses || []);
        if (u) {
          const mine = await fetchPaidEnrollments(u);
          const activeList = activeEnrollments(mine);
          setEnrollments(activeList);
          setExpired(expiredEnrollments(mine));
          const certs = await base44.entities.Certificate.filter({ user_id: u.id }).catch(() => []);
          setCertificates(certs || []);
          const activeCourses = (allCourses || []).filter((c) => activeList.some((e) => e.course_id === c.id));
          const types = [...new Set(activeCourses.map((c) => c.certificate_type).filter(Boolean))];
          const gates = {};
          for (const t of types) {
            gates[t] = await getTrainingCompletion(u, t).catch(() => null);
          }
          setCompletion(gates);
        }
      } catch (e) { console.error(e); }
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-[#0a1f56] rounded-full animate-spin" />
      </div>
    );
  }

  const certByType = {};
  certificates.forEach((c) => { if (c.certificate_type) certByType[c.certificate_type] = c; });

  // الدورات المشتراة: نفضّل الدورة الشاملة (main) ثم المحاكاة لكل شهادة
  const enrolledCourses = courses.filter((c) => enrollments.some((e) => e.course_id === c.id));
  const certTypes = [...new Set(enrolledCourses.map((c) => c.certificate_type))];
  const pendingCerts = certTypes.filter((t) => !certByType[t]);
  const earnedCerts = [...new Set([...certTypes, ...expired.map((e) => courses.find((c) => c.id === e.course_id)?.certificate_type).filter(Boolean)])]
    .filter((t) => certByType[t])
    .map((t) => certByType[t]);
  const expiredCourseIds = new Set(expired.map((e) => e.course_id));
  const expiredCertTypes = [...new Set(
    courses.filter((c) => expiredCourseIds.has(c.id)).map((c) => c.certificate_type)
  )].filter((t) => !certTypes.includes(t) && !certByType[t]);

  function finalExamLink(certType) {
    const main = enrolledCourses.find((c) => c.certificate_type === certType && c.course_type === "main");
    if (main) return `/course/${main.id}?final=1`;
    const sim = enrolledCourses.find((c) => c.certificate_type === certType && c.course_type === "exam_simulation");
    if (sim) return `/exam/${sim.id}?final=1`;
    return null;
  }

  return (
    <div className="max-w-5xl mx-auto" dir="rtl">
      <div className="mb-6">
        <p className="text-[#1a4fa0] text-sm font-medium mb-1 flex items-center gap-2"><GraduationCap className="w-4 h-4" /> الشهادة النهائية</p>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 mb-2">شهادة إكمال SHRM in Arabic</h1>
        <p className="text-slate-500 text-sm">
          اجتز الامتحان النهائي (الامتحان رقم {FINAL_EXAM_NUMBER}) بنسبة {PASS_SCORE}% أو أكثر لتحصل على شهادة الإكمال الرسمية.
        </p>
      </div>

      {expiredCertTypes.map((certType) => (
        <div key={`exp-${certType}`} className="bg-red-50 rounded-2xl border border-red-200 p-5 sm:p-7 mb-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white border border-red-200 flex items-center justify-center shrink-0">
                <Lock className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h2 className="font-heading text-lg font-bold text-red-900">الامتحان النهائي — {certType}</h2>
                <p className="text-red-800 text-sm leading-relaxed mt-1 max-w-xl">
                  انتهى اشتراكك في هذه الشهادة (مدة الاشتراك {SUBSCRIPTION_MONTHS} شهراً من تاريخ التفعيل)، وأُقفل الوصول إلى الامتحان النهائي.
                  جدّد الاشتراك لتتمكّن من أداء الامتحان النهائي والحصول على شهادة الإكمال.
                </p>
              </div>
            </div>
            <Link to="/courses" className="shrink-0">
              <Button className="w-full sm:w-auto bg-[#0a1f56] hover:bg-[#12306f] text-white font-semibold">تجديد الاشتراك</Button>
            </Link>
          </div>
        </div>
      ))}

      {certTypes.length === 0 && expiredCertTypes.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 sm:p-12 text-center">
          <Lock className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-700 font-medium mb-1">لا تملك دورة نشطة حالياً</p>
          <p className="text-slate-500 text-sm mb-5">اشترك في دورة SHRM-CP أو SHRM-SCP (اشتراك {SUBSCRIPTION_MONTHS} شهراً) للوصول إلى الامتحان النهائي وشهادة الإكمال.</p>
          <Link to="/courses"><Button className="bg-[#0a1f56] hover:bg-[#12306f] text-white">تصفّح الدورات</Button></Link>
        </div>
      )}

      {/* الشهادات الصادرة */}
      {earnedCerts.map((cert) => {
        const approvedName = getStudentName(user, profile);
        const displayCert = (!isFourPartName(cert.student_name) && approvedName)
          ? { ...cert, student_name: approvedName }
          : cert;
        return (
        <div key={cert.id || cert.certificate_no} className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 text-emerald-700 text-sm font-medium">
              <CheckCircle2 className="w-4 h-4" /> شهادة صادرة — {cert.certificate_type}
            </div>
            <Button onClick={() => window.print()} className="bg-[#0a1f56] hover:bg-[#12306f] text-white no-print">
              <Printer className="w-4 h-4 ml-2" /> طباعة / تحميل PDF
            </Button>
          </div>
          <CertificateCard certificate={displayCert} />
          <p className="text-xs text-slate-500 mt-3 no-print">
            اختر «حفظ بتنسيق PDF» من نافذة الطباعة للحصول على نسخة PDF جاهزة للطباعة (A4 أفقي).
            الباركود ورمز QR أسفل الشهادة يميناً يفتحان صفحة التحقق من شهادتك، ويمكن لأي جهة التحقق منها عبر{" "}
            <Link to={`/verify/${cert.certificate_no || ""}`} className="text-[#0a1f56] font-semibold underline">
              صفحة التحقق من الشهادات
            </Link>{" "}
            برقم الشهادة {" "}
            <span className="font-mono" dir="ltr">{cert.certificate_no}</span>.
          </p>
        </div>
        );
      })}

      {/* الامتحان النهائي المطلوب */}
      {pendingCerts.map((certType) => {
        const link = finalExamLink(certType);
        const gate = completion[certType];
        const locked = gate != null && !gate.complete;
        return (
          <div key={certType} className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 mb-5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#0a1f56]/5 border border-[#0a1f56]/10 flex items-center justify-center shrink-0">
                  <Award className="w-6 h-6 text-[#0a1f56]" />
                </div>
                <div>
                  <h2 className="font-heading text-lg font-bold text-slate-900">الامتحان النهائي — {certType}</h2>
                  <p className="text-slate-500 text-sm leading-relaxed mt-1 max-w-xl">
                    امتحان رسمي بالكامل: 134 سؤالاً، 220 دقيقة (قسمان × 110 دقائق)، بدون إظهار الإجابات أثناء الامتحان،
                    مع مراقبة الخروج من الصفحة وتسليم تلقائي عند انتهاء الوقت. عند اجتيازه بنسبة {PASS_SCORE}% تُصدر شهادتك فوراً.
                  </p>
                  <div className="flex flex-wrap gap-2 mt-3 text-xs">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600"><Clock className="w-3.5 h-3.5" /> 3 ساعات و40 دقيقة</span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600">134 سؤالاً</span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600">درجة الاجتياز {PASS_SCORE}%</span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800">من نفس الامتحانات الموجودة — الامتحان رقم {FINAL_EXAM_NUMBER}</span>
                  </div>
                  {locked && (
                    <p className="mt-3 text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 leading-relaxed">
                      الامتحان النهائي مغلق حتى مشاهدة جميع دروس الدورة التدريبية كاملة
                      {gate.total > 0 ? ` (أكملت ${gate.done} من ${gate.total} درساً)` : ""}.
                      {" "}الاختبارات التجريبية (1–9) متاحة لك الآن بدون هذا الشرط.
                    </p>
                  )}
                </div>
              </div>
              {locked ? (
                <Link to={gate.mainCourseId ? `/course/${gate.mainCourseId}` : "/courses"} className="shrink-0">
                  <Button className="w-full sm:w-auto bg-[#0a1f56] hover:bg-[#12306f] text-white font-semibold">
                    إكمال الدورة التدريبية
                  </Button>
                </Link>
              ) : link && (
                <Link to={link} className="shrink-0">
                  <Button className="w-full sm:w-auto bg-[#0a1f56] hover:bg-[#12306f] text-white font-semibold">
                    بدء الامتحان النهائي <ArrowLeft className="w-4 h-4 mr-1.5" />
                  </Button>
                </Link>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
