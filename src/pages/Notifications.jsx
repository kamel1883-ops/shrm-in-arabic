import React, { useState } from "react";
import { Bell, CheckCheck, Info, BookOpen, Award, Calendar } from "lucide-react";

const SAMPLE_NOTIFS = [
  { icon: BookOpen, title: "محتوى جديد متاح", body: "تم إضافة فلاش كاردز جديدة لمجال ORGANIZATION — راجعها الآن!", time: "منذ ساعة", color: "blue", read: false },
  { icon: Award, title: "تذكير بموعد الاختبار", body: "تأكد من إنهاء مراجعة مجال PEOPLE قبل جلسة الاختبار القادمة.", time: "منذ 3 ساعات", color: "yellow", read: false },
  { icon: Calendar, title: "تحديث في المنصة", body: "تمت إضافة صفحة مكتبة المصادر ودليل الشهادات. استكشفهما الآن!", time: "أمس", color: "green", read: true },
  { icon: Info, title: "نصيحة دراسية", body: "الطلاب الذين يراجعون الفلاش كاردز يومياً يحققون درجات أعلى بنسبة 35%.", time: "منذ يومين", color: "purple", read: true },
];

const colorMap = {
  blue: "bg-blue-50 border-blue-100 text-blue-700",
  yellow: "bg-amber-50 border-amber-100 text-amber-700",
  green: "bg-emerald-50 border-emerald-100 text-emerald-700",
  purple: "bg-violet-50 border-violet-100 text-violet-700",
};

export default function Notifications() {
  const [notifs, setNotifs] = useState(SAMPLE_NOTIFS);

  function markAllRead() {
    setNotifs(n => n.map(x => ({ ...x, read: true })));
  }

  const unreadCount = notifs.filter(n => !n.read).length;

  return (
    <div className="max-w-3xl mx-auto" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <p className="text-[#1a4fa0] text-sm font-medium mb-1 flex items-center gap-2">
            <span className="relative inline-flex">
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && <span className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 bg-red-500 rounded-full text-white text-[9px] flex items-center justify-center">{unreadCount}</span>}
            </span>
            مركز التنبيهات
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900">التنبيهات</h1>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="flex items-center gap-1.5 text-xs text-[#1a4fa0] hover:text-[#12306f] transition-colors">
            <CheckCheck className="w-4 h-4" /> تحديد الكل كمقروء
          </button>
        )}
      </div>

      {unreadCount > 0 && (
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 mb-6 flex items-center gap-3">
          <Info className="w-4 h-4 text-blue-700 shrink-0" />
          <p className="text-blue-800 text-sm">لديك {unreadCount} تنبيه غير مقروء</p>
        </div>
      )}

      <div className="space-y-3">
        {notifs.map((n, i) => (
          <div
            key={i}
            className={`rounded-2xl border p-4 sm:p-5 flex items-start gap-4 transition-all cursor-pointer bg-white ${n.read ? "border-slate-200 opacity-70" : "border-slate-200 shadow-sm"}`}
            onClick={() => setNotifs(prev => prev.map((x, j) => j === i ? { ...x, read: true } : x))}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${colorMap[n.color]}`}>
              <n.icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className={`font-medium text-sm ${n.read ? "text-slate-500" : "text-slate-900"}`}>{n.title}</p>
                {!n.read && <div className="w-2 h-2 bg-blue-600 rounded-full shrink-0 mt-1.5" />}
              </div>
              <p className="text-slate-500 text-xs mt-1 leading-relaxed">{n.body}</p>
              <p className="text-slate-400 text-xs mt-2">{n.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
