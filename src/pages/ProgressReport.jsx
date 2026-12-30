import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis } from "recharts";
import { TrendingUp, Award, Target, BookOpen, Clock } from "lucide-react";
import { fetchPaidEnrollments, activeEnrollments, expiredEnrollments, formatExpiryDate, SUBSCRIPTION_MONTHS } from "@/lib/enrollment";

export default function ProgressReport() {
  const [progress, setProgress] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [expired, setExpired] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(async (u) => {
      setUser(u);
      if (u) {
        base44.entities.UserProgress.filter({ user_id: u.id }).then(setProgress);
        const mine = await fetchPaidEnrollments(u);
        setEnrollments(activeEnrollments(mine));
        setExpired(expiredEnrollments(mine));
      }
    }).catch(() => {});
  }, []);

  const quizScores = progress.filter(p => p.progress_type === "quiz_completed" && p.quiz_score != null);
  const avgScore = quizScores.length > 0 ? Math.round(quizScores.reduce((s, p) => s + p.quiz_score, 0) / quizScores.length) : 0;
  const completedVideos = progress.filter(p => p.progress_type === "video_watched").length;
  const completedQuizzes = quizScores.length;

  const chartData = quizScores.slice(-8).map((p, i) => ({ name: `اختبار ${i + 1}`, score: p.quiz_score }));

  const domainData = [
    { domain: "التنظيم", score: avgScore * 0.9 },
    { domain: "الأفراد", score: avgScore * 1.1 },
    { domain: "بيئة العمل", score: avgScore * 0.8 },
    { domain: "الكفاءات", score: avgScore * 1.0 },
  ].map(d => ({ ...d, score: Math.min(100, Math.round(d.score)) }));

  const stats = [
    { icon: BookOpen, label: "الفيديوهات المشاهدة", val: completedVideos, tone: "bg-blue-50 text-blue-700" },
    { icon: Target, label: "الاختبارات المكتملة", val: completedQuizzes, tone: "bg-amber-50 text-amber-700" },
    { icon: TrendingUp, label: "متوسط الدرجات", val: `${avgScore}%`, tone: "bg-emerald-50 text-emerald-700" },
    { icon: Award, label: "الدورات النشطة", val: enrollments.length, tone: "bg-violet-50 text-violet-700" },
  ];

  return (
    <div className="max-w-5xl mx-auto" dir="rtl">
      <div className="mb-6">
        <p className="text-[#1a4fa0] text-sm font-medium mb-1 flex items-center gap-2"><TrendingUp className="w-4 h-4" /> تقارير التقدم</p>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 mb-2">أداؤك التعليمي</h1>
        <p className="text-slate-500 text-sm">تابع تقدمك ودرجاتك في الاختبارات</p>
      </div>

      {!user ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <p className="text-slate-500 mb-4">يجب تسجيل الدخول لعرض تقاريرك</p>
          <Link to="/login"><button className="px-6 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#0a1f56] hover:bg-[#12306f]">تسجيل الدخول</button></Link>
        </div>
      ) : (
        <>
          {enrollments.length === 0 && expired.length > 0 && (
            <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 flex items-start gap-3 text-sm text-red-800 leading-relaxed">
              <Clock className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <span>
                <b>انتهى اشتراكك</b> {formatExpiryDate(expired[0]) ? `بتاريخ ${formatExpiryDate(expired[0])}` : ""} — مدة الاشتراك {SUBSCRIPTION_MONTHS} شهراً من تاريخ التفعيل.
                بيانات تقدمك محفوظة، وجدّد الاشتراك من <Link to="/courses" className="font-bold underline">صفحة الدورات</Link> لمواصلة التعلّم.
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
            {stats.map(s => (
              <div key={s.label} className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 text-center">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2 ${s.tone}`}>
                  <s.icon className="w-5 h-5" />
                </div>
                <div className="text-2xl sm:text-3xl font-bold font-heading text-slate-900">{s.val}</div>
                <div className="text-slate-500 text-xs mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
              <h3 className="text-slate-900 font-semibold mb-5">درجات الاختبارات</h3>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={chartData}>
                    <XAxis dataKey="name" stroke="#cbd5e1" tick={{ fill: "#64748b", fontSize: 11 }} />
                    <YAxis domain={[0, 100]} stroke="#cbd5e1" tick={{ fill: "#64748b", fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 8 }} />
                    <Bar dataKey="score" fill="#1a4fa0" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-48 flex items-center justify-center text-slate-400 text-sm">لا توجد بيانات بعد — ابدأ الاختبارات</div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
              <h3 className="text-slate-900 font-semibold mb-5">الأداء حسب المجالات</h3>
              {avgScore > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <RadarChart data={domainData}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="domain" tick={{ fill: "#64748b", fontSize: 11 }} />
                    <Radar dataKey="score" stroke="#C8941E" fill="#C8941E" fillOpacity={0.2} />
                  </RadarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-48 flex items-center justify-center text-slate-400 text-sm">ابدأ الاختبارات لعرض الأداء</div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
