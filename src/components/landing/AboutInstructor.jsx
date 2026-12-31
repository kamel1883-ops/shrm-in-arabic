import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, BookOpen } from "lucide-react";
import { FOUNDER, FOUNDER_CREDENTIALS, FOUNDER_BOOKS, FOUNDER_JADARA } from "@/data/founder";

const HIGHLIGHTS = [
  "خبرة عملية في إدارة الموارد البشرية والتطوير المؤسسي",
  "محتوى مبني على SHRM Learning System وإطار SHRM BASK",
  "تدريب عملي على أسئلة السيناريو والحكم الموقفي (SJT)",
  "متابعة أكاديمية من الأساسيات حتى المستوى الاستراتيجي",
];

// صفوف المؤهلات: المؤهلات ثم التعريف بمؤسس جدارة
const ROWS = [...FOUNDER_CREDENTIALS, { ...FOUNDER_JADARA, note: "" }];

export default function AboutInstructor() {
  return (
    <section id="about" className="border-y border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="grid lg:grid-cols-5 gap-8 lg:gap-12 items-start">
          {/* النص */}
          <div className="lg:col-span-2">
            <p className="text-[#b0761a] text-sm font-semibold mb-2">نبذة عني</p>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-[#0a1f56] mb-4 leading-snug">
              {FOUNDER.headline}
            </h2>
            {FOUNDER.paragraphs.slice(0, 3).map((p, i) => (
              <p key={i} className="text-slate-600 text-sm sm:text-base leading-relaxed mb-3">
                {p}
              </p>
            ))}
            <ul className="space-y-2.5 mt-4 mb-6">
              {HIGHLIGHTS.map((h) => (
                <li key={h} className="flex items-start gap-2.5 text-slate-700 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-[#b0761a] shrink-0 mt-0.5" />
                  {h}
                </li>
              ))}
            </ul>
            <Link to="/instructor-about" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0a1f56] hover:text-[#b0761a] transition-colors">
              المزيد عني <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          {/* المؤهلات والمؤلفات */}
          <div className="lg:col-span-3 space-y-3.5">
            <div className="rounded-2xl border border-slate-200 bg-[#f4f7fb] overflow-hidden">
              {ROWS.map((c, i) => (
                <div
                  key={i}
                  className={`flex items-center gap-3.5 px-4 py-4 sm:px-5 sm:min-h-[92px] ${i > 0 ? "border-t border-slate-200" : ""}`}
                >
                  <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    <c.icon className="w-5 h-5 text-[#b0761a]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-heading font-bold text-[#0a1f56] text-[15px] sm:text-base leading-snug" dir="auto">{c.title}</h3>
                    <p className="text-slate-600 text-xs mt-1 leading-relaxed">{c.sub}</p>
                    {c.note && <p className="text-[#8a5c12] text-xs mt-1 font-medium">{c.note}</p>}
                  </div>
                </div>
              ))}
            </div>

            {/* المؤلفات — أسماء الكتب فقط */}
            <div className="rounded-2xl border border-slate-200 bg-[#f4f7fb] p-4 sm:p-5">
              <h3 className="font-heading font-bold text-[#0a1f56] text-base mb-3 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#b0761a]" /> المؤلفات
              </h3>
              <div className="space-y-4">
                {FOUNDER_BOOKS.map((b) => (
                  <div key={b.cert}>
                    <p className="text-[#0a1f56] font-bold text-sm">مؤلف كتاب «{b.title}»</p>
                    <ul className="mt-2 space-y-1.5">
                      {b.parts.map((p) => (
                        <li key={p} className="flex items-start gap-2 text-slate-700 text-xs sm:text-sm leading-relaxed">
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#b0761a] shrink-0" />
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
