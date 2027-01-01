import React from "react";
import { Eye, Flag, BookOpen, BadgeCheck, ShieldCheck, LayoutDashboard } from "lucide-react";
import { PLATFORM_ABOUT } from "@/data/brand";

const GOAL_ICONS = {
  authentic: BookOpen,
  readiness: BadgeCheck,
  fairness: ShieldCheck,
  integrated: LayoutDashboard,
};

export default function AboutPlatform() {
  return (
    <section id="about-platform" className="scroll-mt-20 border-y border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* النبذة */}
          <div>
            <p className="text-[#b0761a] text-sm font-semibold mb-2">{PLATFORM_ABOUT.kicker}</p>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-[#0a1f56] mb-4 leading-snug">
              {PLATFORM_ABOUT.heading}
            </h2>
            {PLATFORM_ABOUT.intro.map((p, i) => (
              <p key={i} className="text-slate-600 text-sm sm:text-base leading-relaxed mb-3">
                {p}
              </p>
            ))}
          </div>

          {/* الرؤية والرسالة */}
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { ...PLATFORM_ABOUT.vision, icon: Eye },
              { ...PLATFORM_ABOUT.mission, icon: Flag },
            ].map((c) => (
              <div key={c.title} className="rounded-2xl border border-slate-200 bg-[#f4f7fb] p-5 sm:p-6">
                <div className="w-11 h-11 rounded-xl bg-white border border-[#C8941E]/25 flex items-center justify-center mb-4">
                  <c.icon className="w-5 h-5 text-[#b0761a]" />
                </div>
                <span className="inline-block text-xs font-bold text-[#b0761a] bg-[#C8941E]/10 border border-[#C8941E]/30 rounded-md px-2 py-0.5 mb-2">
                  {c.title}
                </span>
                <h3 className="font-heading text-base font-bold text-[#0a1f56] mb-2 leading-snug">{c.headline}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{c.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* الأهداف */}
        <div className="mt-10 sm:mt-12">
          <div className="flex items-center gap-2.5 mb-5">
            <span className="w-1.5 h-6 rounded-full bg-[#C8941E]" />
            <h3 className="font-heading text-2xl font-bold text-[#0a1f56]">{PLATFORM_ABOUT.goalsTitle}</h3>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {PLATFORM_ABOUT.goals.map((g) => {
              const Icon = GOAL_ICONS[g.id] || BookOpen;
              return (
                <div key={g.id} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 transition-all hover:shadow-md">
                  <div className="w-11 h-11 rounded-xl mb-4 flex items-center justify-center bg-[#0a1f56]/5 border border-[#0a1f56]/10">
                    <Icon className="w-5 h-5 text-[#0a1f56]" />
                  </div>
                  <h4 className="font-heading text-base font-bold text-[#0a1f56] mb-2">{g.title}</h4>
                  <p className="text-slate-600 text-sm leading-relaxed">{g.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
