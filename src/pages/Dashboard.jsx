import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Award, BookOpen, FileCheck, BarChart2, ArrowLeft, Lock, Clock, AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  fetchPaidEnrollments, activeEnrollments, expiredEnrollments, formatExpiryDate, SUBSCRIPTION_MONTHS,
} from "@/lib/enrollment";
import { ensureStudentCode, getStudentName, getMyStudentProfile } from "@/lib/studentName";

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [studentCode, setStudentCode] = useState("");

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try {
      const u = await base44.auth.me();
      setUser(u);
      const prof = await getMyStudentProfile(u).catch(() => null);
      setProfile(prof);
      ensureStudentCode(u, prof).then((code) => { if (code) setStudentCode(code); }).catch(() => {});
      const [enrs, allCourses, prog] = await Promise.all([
        fetchPaidEnrollments(u),
        base44.entities.Course.filter({ is_active: true }),
        base44.entities.UserProgress.filter({ user_id: u.id }),
      ]);
      setEnrollments(enrs);
      setCourses(allCourses || []);
      setProgress(prog || []);
    } catch {
      setEnrollments([]); setCourses([]); setProgress([]);
    }
    setLoading(false);
  }

  const active = activeEnrollments(enrollments);
  const expired = expiredEnrollments(enrollments);

  const enrolledCourses = courses.filter((c) => active.some((e) => e.course_id === c.id));
  const expiredCourses = courses.filter(
    (c) => !active.some((e) => e.course_id === c.id) && expired.some((e) => e.course_id === c.id)
  );

  const expiryFor = (courseId) => {
    const e = active.find((x) => x.course_id === courseId);
    return e ? formatExpiryDate(e) : "";
  };
  const expiredFor = (courseId) => expired.find((x) => x.course_id === courseId);

  const getProgress = (courseId) => {
    const prog = progress.filter((p) => p.course_id === courseId);
    const quizzes = prog.filter((p) => p.progress_type === "quiz_completed");
    const avgScore = quizzes.length > 0 ? Math.round(quizzes.reduce((s, p) => s + (p.quiz_score || 0), 0) / quizzes.length) : null;
    return { completed: prog.length, avgScore };
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-700 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8" dir="rtl">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#0a1f56] mb-1">أهلاً، {getStudentName(user, profile) || "طالب"} 👋</h1>
        <p className="text-slate-500 text-sm">دوراتك المشتراة — كل ما تبنيه يظهر هنا. مدة الاشتراك {SUBSCRIPTION_MONTHS} شهراً من تاريخ التفعيل.</p>
        {studentCode && (
          <p className="text-xs text-slate-500 mt-2">
            الرمز المرجعي للطالب: <span className="font-mono font-bold text-[#0a1f56]" dir="ltr">{studentCode}</span>
          </p>
        )}
      </div>

      {expiredCourses.length > 0 && active.length === 0 && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
          <div className="text-sm text-red-800 leading-relaxed flex-1">
            <b>انتهى اشتراكك.</b> بعد انتهاء مدة الاشتراك ({SUBSCRIPTION_MONTHS} شهراً) يُقفل الوصول إلى الدورة ومحتواها. جدّد اشتراكك لاستعادة الوصول.
          </div>
          <Link to="/courses" className="shrink-0">
            <Button size="sm" className="bg-[#0a1f56] hover:bg-[#12306f] text-white">
              <RefreshCw className="w-4 h-4 ml-1.5" /> تجديد الاشتراك
            </Button>
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {[
          { icon: BookOpen, label: "الدورات النشطة", val: enrolledCourses.length, color: "blue" },
          { icon: FileCheck, label: "نشاط مكتمل", val: progress.filter((p) => p.progress_type === "quiz_completed").length, color: "green" },
          { icon: BarChart2, label: "متوسط الدرجات", val: progress.filter((p) => p.quiz_score).length > 0 ? `${Math.round(progress.filter((p) => p.quiz_score).reduce((s, p) => s + p.quiz_score, 0) / progress.filter((p) => p.quiz_score).length)}%` : "—", color: "purple" },
          { icon: Award, label: "الشهادات المستهدفة", val: [...new Set(enrolledCourses.map((c) => c.certificate_type))].length, color: "orange" },
        ].map((item) => (
          <div key={item.label} className="bg-white rounded-xl border border-slate-200 p-3 sm:p-4">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${item.color === "blue" ? "bg-blue-50" : item.color === "green" ? "bg-emerald-50" : item.color === "purple" ? "bg-violet-50" : "bg-amber-50"}`}>
              <item.icon className={`w-4 h-4 ${item.color === "blue" ? "text-blue-700" : item.color === "green" ? "text-emerald-700" : item.color === "purple" ? "text-violet-700" : "text-amber-700"}`} />
            </div>
            <div className="text-2xl font-bold text-[#0a1f56] font-heading">{item.val}</div>
            <div className="text-xs text-slate-500 mt-0.5">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Enrolled Courses */}
      <div>
        <h2 className="font-heading text-xl font-bold text-[#0a1f56] mb-4">دوراتي</h2>
        {enrolledCourses.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-slate-300 p-6 sm:p-12 text-center">
            <Lock className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 mb-1">لا تملك دورات نشطة حالياً</p>
            <p className="text-slate-400 text-sm mb-5">اختر دورة واشترك (اشتراك {SUBSCRIPTION_MONTHS} شهراً) للوصول الكامل للمحتوى</p>
            <Link to="/courses"><Button className="bg-[#0a1f56] hover:bg-[#12306f] text-white">تصفّح الدورات</Button></Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-5">
            {enrolledCourses.map((course) => {
              const { completed, avgScore } = getProgress(course.id);
              const isExam = course.course_type === "exam_simulation";
              const expiry = expiryFor(course.id);
              return (
                <div key={course.id} className="bg-white rounded-xl border border-slate-200 p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <Badge className={`text-xs mb-2 ${isExam ? "bg-violet-50 text-violet-700 border-0" : "bg-[#0a1f56]/5 text-[#0a1f56] border-0"}`}>
                        {isExam ? "محاكاة امتحان" : "دورة تعليمية"} · {course.certificate_type}
                      </Badge>
                      <h3 className="font-semibold text-slate-900 text-sm leading-snug">{course.title}</h3>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2 py-0.5 shrink-0">
                      فعّال
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mb-4">
                    {expiry && <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-[#b0761a]" /> ينتهي في {expiry}</span>}
                    {completed > 0 && <span className="flex items-center gap-1"><FileCheck className="w-3 h-3" />{completed} نشاط</span>}
                    {avgScore !== null && <span className="flex items-center gap-1"><BarChart2 className="w-3 h-3" />متوسط {avgScore}%</span>}
                  </div>
                  <Link to={isExam ? `/exam/${course.id}` : `/course/${course.id}`}>
                    <Button size="sm" className={`w-full ${isExam ? "bg-[#3b1d6e] hover:bg-[#4a2488]" : "bg-[#0a1f56] hover:bg-[#12306f]"} text-white`}>
                      {isExam ? "دخول الامتحان" : "متابعة التعلم"} <ArrowLeft className="w-3 h-3 mr-1" />
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* الدورات المنتهية */}
      {expiredCourses.length > 0 && (
        <div>
          <h2 className="font-heading text-xl font-bold text-[#0a1f56] mb-1 flex items-center gap-2">
            <Lock className="w-5 h-5 text-red-500" /> دورات منتهية الاشتراك
          </h2>
          <p className="text-slate-500 text-sm mb-4">هذه الدورات أُقفل الوصول إليها لانتهاء مدة الاشتراك ({SUBSCRIPTION_MONTHS} شهراً). جدّد الاشتراك لاستعادة الوصول.</p>
          <div className="grid sm:grid-cols-2 gap-5">
            {expiredCourses.map((course) => {
              const enr = expiredFor(course.id);
              const isExam = course.course_type === "exam_simulation";
              const expiryDate = enr ? formatExpiryDate(enr) : "";
              return (
                <div key={course.id} className="bg-slate-50 rounded-xl border border-red-200 p-5">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <Badge className="text-xs mb-2 bg-slate-200 text-slate-600 border-0">
                        {isExam ? "محاكاة امتحان" : "دورة تعليمية"} · {course.certificate_type}
                      </Badge>
                      <h3 className="font-semibold text-slate-700 text-sm leading-snug">{course.title}</h3>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-2 py-0.5 shrink-0">
                      منتهي
                    </span>
                  </div>
                  <p className="text-xs text-red-700 mb-4 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {expiryDate ? `انتهى الاشتراك في ${expiryDate}` : "انتهت مدة الاشتراك"} — الوصول مقفل حتى التجديد.
                  </p>
                  <Link to="/courses">
                    <Button size="sm" className="w-full bg-[#0a1f56] hover:bg-[#12306f] text-white">
                      <RefreshCw className="w-3.5 h-3.5 ml-1.5" /> تجديد الاشتراك
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
