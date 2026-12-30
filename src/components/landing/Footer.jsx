import React from "react";
import { Link } from "react-router-dom";
import SHRMLogo from "@/components/SHRMLogo";
import { JADARA_SYSTEMS, JADARA_DOMAIN, SUBSCRIPTION_MONTHS } from "@/data/brand";

const COLS = [
  { title: "المنصة", links: [
    { label: "الدورات", to: "/courses" },
    { label: "المدونة", to: "/blog" },
    { label: "عن المدرب", to: "/instructor-about" },
    { label: "شهادة الإكمال", to: "/#certificate" },
    { label: "التحقق من شهادة", to: "/verify" },
    { label: "المؤلفات", to: "/#books" },
  ] },
  { title: "الطالب", links: [
    { label: "تسجيل الدخول", to: "/login" },
    { label: "إنشاء حساب", to: "/register" },
    { label: "لوحة الطالب", to: "/dashboard" },
    { label: "دليل الشهادات", to: "/certification-guide" },
  ] },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white" dir="rtl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <SHRMLogo size={48} />
          <p className="text-slate-500 text-xs mt-4 leading-relaxed">
            منصة تعليمية متخصّصة في التحضير لامتحانات SHRM-CP و SHRM-SCP بالعربية، مع شهادة إكمال بعد الامتحان النهائي.
            الاشتراك فعّال لمدة {SUBSCRIPTION_MONTHS} شهراً ثم يُقفل حتى التجديد.
          </p>
        </div>
        {COLS.map((col) => (
          <div key={col.title}>
            <h4 className="font-heading font-bold text-[#0a1f56] text-sm mb-4">{col.title}</h4>
            <ul className="space-y-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  {l.to.startsWith("/#") ? (
                    <a href={l.to} className="text-slate-600 hover:text-[#b0761a] text-sm transition-colors">{l.label}</a>
                  ) : (
                    <Link to={l.to} className="text-slate-600 hover:text-[#b0761a] text-sm transition-colors">{l.label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h4 className="font-heading font-bold text-[#0a1f56] text-sm mb-4">أنظمة جدارة</h4>
          <ul className="space-y-2.5">
            {JADARA_SYSTEMS.map((s) => (
              <li key={s.key}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-slate-600 hover:text-[#b0761a] text-sm transition-colors">
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
          <a href={JADARA_SYSTEMS[0].href} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-xs font-semibold text-[#b0761a] hover:underline" dir="ltr">
            {JADARA_DOMAIN}
          </a>
        </div>
      </div>
      <div className="border-t border-slate-200 py-5 text-center px-4">
        <p className="text-slate-400 text-xs">© 2026 شرم بالعربي · SHRM in Arabic — جميع الحقوق محفوظة</p>
      </div>
    </footer>
  );
}
