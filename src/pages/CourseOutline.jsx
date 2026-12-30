import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { BookOpen, ChevronDown, ChevronLeft, Play } from "lucide-react";

const DOMAINS = [
  { label: "ORGANIZATION", labelAr: "التنظيم", color: "#3B82F6", topics: ["Structure of the HR Function", "Organizational Effectiveness & Development", "Workforce Management", "Employee & Labor Relations", "Technology Management"] },
  { label: "PEOPLE", labelAr: "الأفراد", color: "#F59E0B", topics: ["HR Strategy", "Talent Acquisition", "Employee Engagement & Retention", "Learning & Development", "Total Rewards"] },
  { label: "WORKPLACE", labelAr: "بيئة العمل", color: "#10B981", topics: ["Managing a Global Workforce", "Risk Management", "Corporate Social Responsibility", "U.S. Employment Law & Regulations"] },
  { label: "COMPETENCIES", labelAr: "الكفاءات", color: "#8B5CF6", topics: ["Leadership & Navigation", "Ethical Practice", "Inclusion & Diversity", "Relationship Management", "Communication", "Global Mindset", "Business Acumen", "Consultation", "Analytical Aptitude"] },
];

export default function CourseOutline() {
  const [courses, setCourses] = useState([]);
  const [units, setUnits] = useState([]);
  const [selectedCert, setSelectedCert] = useState("SHRM-CP");
  const [openDomain, setOpenDomain] = useState(0);

  useEffect(() => {
    base44.entities.Course.filter({ is_active: true }).then(setCourses);
    base44.entities.Unit.list().then(setUnits);
  }, []);

  const course = courses.find(c => c.certificate_type === selectedCert && c.course_type === "main");
  const courseUnits = units.filter(u => u.course_id === course?.id).sort((a, b) => a.order - b.order);

  return (
    <div className="max-w-4xl mx-auto" dir="rtl">
      <div className="mb-6">
        <p className="text-[#1a4fa0] text-sm font-medium mb-1 flex items-center gap-2"><BookOpen className="w-4 h-4" /> قائمة المحتويات</p>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 mb-2">منهج SHRM Learning System</h1>
        <p className="text-slate-500 text-sm">المحتوى مستوحى من الكتب الرسمية لـ SHRM</p>
      </div>

      {/* Tab */}
      <div className="flex justify-start mb-6">
        <div className="bg-white border border-slate-200 rounded-xl p-1 flex gap-1 shadow-sm">
          {["SHRM-CP", "SHRM-SCP"].map(t => (
            <button key={t} onClick={() => setSelectedCert(t)}
              className={`px-5 sm:px-8 py-2 rounded-lg text-sm font-bold transition-all ${selectedCert === t ? "bg-[#0a1f56] text-white" : "text-slate-500 hover:text-slate-900"}`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Official SHRM Domains */}
      <div className="space-y-3 mb-8">
        {DOMAINS.map((d, i) => (
          <div key={d.label} className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
            <button className="w-full flex items-center justify-between gap-2 p-4 sm:p-5 text-right hover:bg-slate-50 transition-colors" onClick={() => setOpenDomain(openDomain === i ? -1 : i)}>
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-1.5 h-9 rounded-full shrink-0" style={{ background: d.color }} />
                <div>
                  <p className="text-slate-900 font-semibold">{d.labelAr}</p>
                  <p className="text-slate-500 text-xs">{d.label} · {d.topics.length} موضوع</p>
                </div>
              </div>
              <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform shrink-0 ${openDomain === i ? "rotate-180" : ""}`} />
            </button>
            {openDomain === i && (
              <div className="px-3 sm:px-5 pb-4 sm:pb-5 space-y-2 border-t border-slate-100 pt-3">
                {d.topics.map((t, j) => (
                  <div key={t} className="flex items-center gap-3 rounded-xl p-3 border border-slate-200 bg-slate-50/60">
                    <span className="text-slate-400 text-xs w-5 text-center shrink-0">{j + 1}</span>
                    <Play className="w-3.5 h-3.5 text-[#1a4fa0] shrink-0" />
                    <span className="text-slate-700 text-sm min-w-0 break-words">{t}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Units from DB if exist */}
      {courseUnits.length > 0 && (
        <div>
          <h3 className="text-slate-900 font-semibold mb-4">الوحدات التعليمية المتاحة</h3>
          <div className="space-y-2">
            {courseUnits.map((u, i) => (
              <div key={u.id} className="flex items-center gap-4 rounded-xl p-4 border border-slate-200 bg-white">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-700 text-sm font-bold shrink-0">{i + 1}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-slate-900 font-medium text-sm">{u.title}</p>
                  {u.video_duration_minutes && <p className="text-slate-500 text-xs">{u.video_duration_minutes} دقيقة</p>}
                </div>
                {course?.id && <Link to={`/course/${course.id}`}><ChevronLeft className="w-5 h-5 text-slate-400 hover:text-[#0a1f56]" /></Link>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
