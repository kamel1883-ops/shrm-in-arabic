import React from "react";
import { Link } from "react-router-dom";
import { Building2, ArrowLeft, CheckCircle2, BookOpen, ExternalLink } from "lucide-react";
import { FOUNDER, FOUNDER_CREDENTIALS, FOUNDER_BOOKS, FOUNDER_JADARA } from "@/data/founder";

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

          {/* المؤهلات والأنظمة والمؤلفات */}
          <div className="lg:col-span-3 space-y-3.5">
            <div className="grid sm:grid-cols-2 gap-3.5">
              {FOUNDER_CREDENTIALS.map((c, i) => (
                <div
                  key={i}
                  className={`rounded-2xl border p-4 sm:p-5 bg-[#f4f7fb] border-slate-200 ${i === FOUNDER_CREDENTIALS.length - 1 ? "sm:col-span-2" : ""}`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                      <c.icon className="w-5 h-5 text-[#b0761a]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-heading font-bold text-[#0a1f56] text-base" dir="auto">{c.title}</h3>
                      <p className="text-slate-600 text-xs mt-0.5 leading-relaxed">{c.sub}</p>
                      <p className="text-[#8a5c12] text-xs mt-1.5 font-medium">{c.note}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* مؤسس جدارة */}
            <div className="rounded-2xl border border-[#C8941E]/35 bg-white p-4 sm:p-5">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#0a1f56] flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-heading font-bold text-[#0a1f56] text-base">{FOUNDER_JADARA.title}</h3>
                  <p className="text-slate-600 text-xs mt-0.5 leading-relaxed">{FOUNDER_JADARA.sub}</p>
                  <div className="flex flex-col sm:flex-row flex-wrap gap-2 mt-3">
                    {FOUNDER_JADARA.links.map((l) => (
                      <a
                        key={l.label}
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-white text-xs bg-[#0a1f56] hover:bg-[#12306f] transition-colors"
                      >
                        {l.label} <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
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
