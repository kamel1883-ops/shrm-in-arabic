import React from "react";
import { Users, Calculator, ExternalLink } from "lucide-react";
import { JADARA_SYSTEMS, JADARA_DOMAIN } from "@/data/brand";

const ICONS = { hr: Users, finance: Calculator };

export default function Systems() {
  return (
    <section id="systems" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="text-center mb-10">
        <p className="text-[#b0761a] text-sm font-semibold mb-2">أنظمتنا</p>
        <h2 className="font-heading text-3xl md:text-4xl font-bold text-[#0a1f56] mb-3">منظومة جدارة — أنظمة عملية للموارد البشرية والمحاسبة</h2>
        <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed">
          إلى جانب «شرم بالعربي»، لدى المؤسس نظامان مستقلان: جدارة للموارد البشرية، وجدارة للمحاسبة المالية.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {JADARA_SYSTEMS.map((s) => {
          const Icon = ICONS[s.key] || Users;
          return (
            <div key={s.key} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 hover:shadow-md transition-all flex flex-col">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-[#0a1f56] flex items-center justify-center">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-xs font-bold text-[#b0761a] bg-[#C8941E]/10 border border-[#C8941E]/25 rounded-lg px-2.5 py-1" dir="ltr">{s.nameEn}</span>
              </div>
              <h3 className="font-heading text-xl font-bold text-[#0a1f56] mb-2">{s.name}</h3>
              <p className="text-slate-600 text-sm leading-relaxed mb-5 flex-1">{s.desc}</p>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl font-bold text-sm bg-[#0a1f56] hover:bg-[#12306f] text-white transition-colors"
              >
                زيارة {s.name} <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          );
        })}
      </div>

      <p className="text-center text-xs text-slate-500 mt-5">
        رابط الأنظمة:{" "}
        <a href={JADARA_SYSTEMS[0].href} target="_blank" rel="noopener noreferrer" className="font-bold text-[#0a1f56] hover:text-[#b0761a] underline" dir="ltr">
          {JADARA_DOMAIN}
        </a>
      </p>
    </section>
  );
}
