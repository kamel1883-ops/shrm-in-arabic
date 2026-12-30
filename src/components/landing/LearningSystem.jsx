import React from "react";

const DOMAINS = [
  { key: "organization", color: "#b0761a", label: "المنظمة", labelEn: "ORGANIZATION", topics: ["بنية دالة HR", "الفعالية التنظيمية", "إدارة القوى العاملة", "علاقات الموظفين والعمال", "إدارة التقنية"] },
  { key: "people", color: "#1d4ed8", label: "الأفراد", labelEn: "PEOPLE", topics: ["استراتيجية HR", "التوظيف", "الالتزام والاحتفاظ", "التدريب والتطوير", "المكافآت الشاملة"] },
  { key: "workplace", color: "#047857", label: "بيئة العمل", labelEn: "WORKPLACE", topics: ["إدارة قوى عاملة عالمية", "إدارة المخاطر", "الإسناد الاجتماعي", "قوانين العمل"] },
  { key: "competencies", color: "#6d28d9", label: "الكفاءات", labelEn: "COMPETENCIES", topics: ["القيادة والملاحة", "الممارسة الأخلاقية", "الشمول والتنوّع", "الحسّ التجاري", "الكفاءة التحليلية"] },
];

export default function LearningSystem() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="text-center mb-10 sm:mb-12">
        <p className="text-[#b0761a] text-sm font-semibold mb-2">SHRM Learning System</p>
        <h2 className="font-heading text-3xl md:text-4xl font-bold text-[#0a1f56] mb-3">المنهج الرسمي المتبع في التحضير</h2>
        <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed">أربعة مجالات معرفية تتقاطع مع تسع كفاءات سلوكية — أساس كل سؤال في امتحان SHRM.</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {DOMAINS.map((d) => (
          <div key={d.key} className="rounded-2xl border border-slate-200 bg-white p-5 hover:shadow-md transition-all">
            <div className="w-10 h-10 rounded-lg mb-4 flex items-center justify-center" style={{ background: `${d.color}14`, border: `1px solid ${d.color}40` }}>
              <span className="text-lg" style={{ color: d.color }}>●</span>
            </div>
            <p className="text-slate-400 text-xs mb-1" dir="ltr">{d.labelEn}</p>
            <h3 className="font-heading text-lg font-bold text-[#0a1f56] mb-3">{d.label}</h3>
            <ul className="space-y-1.5">
              {d.topics.map((t) => (
                <li key={t} className="flex items-start gap-2 text-slate-600 text-xs leading-relaxed">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: d.color }} />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
