import React, { useState } from "react";
import { BookOpen, ExternalLink, Search } from "lucide-react";

const RESOURCES = [
  { title: "SHRM Learning System — Organization", desc: "Structure of the HR Function, Organizational Effectiveness & Development, Workforce Management, Employee & Labor Relations, Technology Management", type: "كتاب رسمي", tag: "SHRM", color: "blue", url: "https://www.shrm.org/store/products/Pages/LearningSystemContent.aspx" },
  { title: "SHRM Learning System — People", desc: "HR Strategy, Talent Acquisition, Employee Engagement & Retention, Learning & Development, Total Rewards", type: "كتاب رسمي", tag: "SHRM", color: "blue", url: "https://www.shrm.org/store/products/Pages/LearningSystemContent.aspx" },
  { title: "SHRM Learning System — Workplace", desc: "Managing a Global Workforce, Risk Management, Corporate Social Responsibility, U.S. Employment Law & Regulations", type: "كتاب رسمي", tag: "SHRM", color: "blue", url: "https://www.shrm.org/store/products/Pages/LearningSystemContent.aspx" },
  { title: "SHRM Learning System — Competencies", desc: "Leadership & Navigation, Ethical Practice, Inclusion & Diversity, Relationship Management, Communication, Global Mindset, Business Acumen", type: "كتاب رسمي", tag: "SHRM", color: "blue", url: "https://www.shrm.org/store/products/Pages/LearningSystemContent.aspx" },
  { title: "SHRM BoCK — Body of Competency & Knowledge", desc: "الإطار الرسمي لكفاءات ومعارف متخصصي الموارد البشرية", type: "مرجع أساسي", tag: "SHRM", color: "yellow", url: "https://www.shrm.org/certification/documents/body-of-competency-and-knowledge.pdf" },
  { title: "SHRM-CP & SHRM-SCP Exam Window Guide", desc: "دليل الاختبار الرسمي: الشروط، التسجيل، وأسلوب الأسئلة", type: "دليل الاختبار", tag: "SHRM", color: "green", url: "https://www.shrm.org/certification/steps-to-certification/exam-cycle/Pages/default.aspx" },
  { title: "CMI Level 7 — Strategic Management", desc: "استراتيجيات القيادة والإدارة على المستوى السابع من CMI", type: "شهادة مهنية", tag: "CMI", color: "purple", url: "https://www.managers.org.uk/qualifications-and-courses/qualifications/level-7/" },
  { title: "OTHM Level 7 — Human Resource Management", desc: "مناهج إدارة الموارد البشرية على المستوى السابع من OTHM", type: "شهادة مهنية", tag: "OTHM", color: "purple", url: "https://othm.org.uk/othm-level-7-diploma-in-human-resource-management/" },
];

const tagColors = {
  blue: "bg-blue-50 text-blue-700 border-blue-100",
  yellow: "bg-amber-50 text-amber-700 border-amber-100",
  green: "bg-emerald-50 text-emerald-700 border-emerald-100",
  purple: "bg-violet-50 text-violet-700 border-violet-100",
};

export default function ResourceLibrary() {
  const [search, setSearch] = useState("");
  const filtered = RESOURCES.filter(r => r.title.toLowerCase().includes(search.toLowerCase()) || r.tag.includes(search));

  return (
    <div className="max-w-5xl mx-auto" dir="rtl">
      <div className="mb-6">
        <p className="text-[#1a4fa0] text-sm font-medium mb-1 flex items-center gap-2"><BookOpen className="w-4 h-4" /> مكتبة المصادر</p>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 mb-2">مكتبة المصادر الرسمية</h1>
        <p className="text-slate-500 text-sm">الكتب والمراجع المعتمدة لشهادات SHRM-CP وSHRM-SCP</p>
      </div>

      <div className="relative mb-6 max-w-md">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="ابحث في المصادر..."
          className="w-full pr-10 pl-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-[#0a1f56]/40 focus:ring-2 focus:ring-[#0a1f56]/10"
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {filtered.map((r, i) => (
          <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-xs font-medium border ${tagColors[r.color]}`}>{r.tag}</span>
                <span className="text-slate-400 text-xs">{r.type}</span>
              </div>
            </div>
            <h3 className="text-slate-900 font-semibold text-sm mb-2 leading-relaxed">{r.title}</h3>
            <p className="text-slate-500 text-xs leading-relaxed mb-4">{r.desc}</p>
            <div className="flex gap-2">
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-[#0a1f56] border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors">
                <ExternalLink className="w-3 h-3" /> فتح المصدر
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
