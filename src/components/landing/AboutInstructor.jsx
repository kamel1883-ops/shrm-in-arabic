import React from "react";
import { Link } from "react-router-dom";
import { Award, BadgeCheck, GraduationCap, Building2, ArrowLeft, CheckCircle2 } from "lucide-react";

const CREDENTIALS = [
  { icon: Award, title: "SHRM-SCP", sub: "SHRM Senior Certified Professional", note: "اعتماد احترافي متقدم في الموارد البشرية من جمعية SHRM" },
  { icon: BadgeCheck, title: "OTHM Level 7 in HR", sub: "OTHM — المستوى السابع في الموارد البشرية", note: "مؤهل مهني متقدم معترف به دولياً" },
  { icon: BadgeCheck, title: "CMI Level 7 in HR", sub: "Chartered Management Institute — المستوى السابع في الموارد البشرية", note: "مؤهل قيادي متقدم في إدارة الموارد البشرية" },
  { icon: GraduationCap, title: "ماجستير إدارة الموارد البشرية", sub: "جامعة بورتسموث — المملكة المتحدة", note: "بتقدير ممتاز (Distinction)" },
  { icon: Building2, title: "مؤسس منصة جدارة", sub: "جدارة للموارد البشرية وجدارة للمحاسبة المالية", note: "أنظمة عملية لتطبيق ما تتعلّمه في بيئة العمل" },
];

const HIGHLIGHTS = [
  "خبرة عملية في إدارة الموارد البشرية والتطوير المؤسسي",
  "محتوى مبني على SHRM Learning System وإطار SHRM BASK",
  "تدريب عملي على أسئلة السيناريو والحكم الموقفي (SJT)",
  "متابعة أكاديمية من الأساسيات حتى المستوى الاستراتيجي",
];

export default function AboutInstructor() {
  return (
    <section id="about" className="border-y border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="grid lg:grid-cols-5 gap-8 lg:gap-12 items-start">
          {/* النص */}
          <div className="lg:col-span-2">
            <p className="text-[#b0761a] text-sm font-semibold mb-2">نبذة عني</p>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-[#0a1f56] mb-4 leading-snug">
              مؤسس «شرم بالعربي» ومدرب SHRM
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-4">
              منصة «شرم بالعربي» أنشئت على يد مختص في الموارد البشرية، حاصل على اعتماد <b className="text-[#0a1f56]">SHRM-SCP</b>،
              و<b className="text-[#0a1f56]">OTHM Level 7 in HR</b>، و<b className="text-[#0a1f56]">CMI Level 7 in HR</b>،
              وأكمل <b className="text-[#0a1f56]">الماجستير في إدارة الموارد البشرية من جامعة بورتسموث</b> بالمملكة المتحدة
              <b className="text-[#b0761a]"> بتقدير ممتاز</b>.
            </p>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-5">
              الجمع بين التأهيل الأكاديمي والاعتمادات المهنية الدولية والخبرة العملية هو ما يجعل محتوى المنصة عملياً ومباشراً،
              ويجهّزك لامتحان SHRM الرسمي بثقة — من فهم الإطار إلى إتقان أسئلة السيناريو.
            </p>
            <ul className="space-y-2.5 mb-6">
              {HIGHLIGHTS.map((h) => (
                <li key={h} className="flex items-start gap-2.5 text-slate-700 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-[#b0761a] shrink-0 mt-0.5" />
                  {h}
                </li>
              ))}
            </ul>
            <Link to="/instructor-about" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0a1f56] hover:text-[#b0761a] transition-colors">
              المزيد عن المنصة <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          {/* المؤهلات */}
          <div className="lg:col-span-3 grid sm:grid-cols-2 gap-3.5">
            {CREDENTIALS.map((c, i) => (
              <div
                key={i}
                className={`rounded-2xl border p-5 bg-[#f4f7fb] border-slate-200 ${i === 4 ? "sm:col-span-2" : ""}`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    <c.icon className="w-5 h-5 text-[#b0761a]" />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-[#0a1f56] text-base" dir="auto">{c.title}</h3>
                    <p className="text-slate-600 text-xs mt-0.5 leading-relaxed">{c.sub}</p>
                    <p className="text-[#8a5c12] text-xs mt-1.5 font-medium">{c.note}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
