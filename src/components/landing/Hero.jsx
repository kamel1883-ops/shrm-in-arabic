import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import SHRMLogo from "@/components/SHRMLogo";
import {
  ArrowLeft, GraduationCap, Award, BadgeCheck, Star, Clock, FileCheck, ShieldCheck, Calculator, Users,
} from "lucide-react";
import { JADARA_URL, SUBSCRIPTION_MONTHS } from "@/data/brand";

const SCENE_M = "https://media.base44.com/images/public/6a6dcc665d711f7ab11f51c9/097be9a94_generated_image.png";
const SCENE_F = "https://media.base44.com/images/public/6a6dcc665d711f7ab11f51c9/74bab51a5_generated_image.png";

const highlights = [
  { icon: GraduationCap, text: "شهادة إكمال رسمية بعد الامتحان النهائي" },
  { icon: Clock, text: `اشتراك فعّال لمدة ${SUBSCRIPTION_MONTHS} شهراً` },
  { icon: FileCheck, text: "امتحان نهائي رقم 10 بزمن محدد ومراقبة" },
  { icon: ShieldCheck, text: "134 سؤالاً لكل امتحان محاكاة" },
];

const credentials = [
  { icon: Award, text: "SHRM-SCP معتمد" },
  { icon: BadgeCheck, text: "OTHM Level 7 in HR" },
  { icon: BadgeCheck, text: "CMI Level 7 in HR" },
  { icon: GraduationCap, text: "ماجستير بورتسموث — بتقدير ممتاز" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-slate-200" style={{ background: "linear-gradient(165deg,#ffffff 0%,#f4f7fb 55%,#eaf0f9 100%)" }}>
      {/* توهجات خفيفة بالهوية */}
      <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at 88% 12%,rgba(200,148,30,0.10) 0%,transparent 38%), radial-gradient(circle at 8% 85%,rgba(10,31,86,0.08) 0%,transparent 42%)" }} />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 md:py-20 grid lg:grid-cols-2 gap-9 lg:gap-14 items-center">
        {/* النص */}
        <div className="text-center lg:text-right order-2 lg:order-1">
          <div className="flex justify-center lg:justify-start mb-6">
            <SHRMLogo size={68} />
          </div>
          <p className="inline-flex items-center gap-2 text-[#b0761a] text-xs sm:text-sm font-semibold bg-white border border-[#C8941E]/30 rounded-full px-3.5 py-1.5 mb-4 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C8941E]" />
            منصة SHRM in Arabic للتحضير لامتحاني SHRM-CP و SHRM-SCP
          </p>
          <h1 className="font-heading font-extrabold text-[#0a1f56] mb-5" style={{ lineHeight: 1.45, fontSize: "clamp(2rem,4.4vw,3.5rem)" }}>
            <span className="block">إتقان الموارد البشرية</span>
            <span className="block mt-1">والاستعداد لامتحان <span className="text-[#b0761a]">SHRM</span></span>
          </h1>
          <p className="text-slate-600 text-base md:text-lg max-w-xl lg:max-w-none mb-6 leading-relaxed">
            منصة تعليمية متكاملة بالعربية لتحضير شهادتي SHRM-CP و SHRM-SCP — فيديوهات بشرح صوتي، فلاش كاردز، كتب علمية،
            و10 امتحانات محاكاة كاملة، والامتحان النهائي يمنحك <b className="text-[#0a1f56]">شهادة إكمال رسمية</b>.
          </p>

          <div className="flex flex-wrap gap-2 justify-center lg:justify-start mb-6">
            {highlights.map((h, i) => (
              <span key={i} className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 text-xs sm:text-[13px] shadow-sm">
                <h.icon className="w-4 h-4 text-[#b0761a] shrink-0" />
                {h.text}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 justify-center lg:justify-start mb-7">
            <Link to="/courses">
              <Button size="lg" className="bg-[#0a1f56] hover:bg-[#12306f] text-white font-bold shadow-sm">
                ابدأ التعلّم الآن <ArrowLeft className="w-4 h-4 mr-1" />
              </Button>
            </Link>
            <a href="#certificate">
              <Button size="lg" variant="outline" className="border-[#C8941E] text-[#8a5c12] bg-white hover:bg-[#C8941E]/10 font-semibold">
                <GraduationCap className="w-4 h-4 ml-1.5" /> شاهد نموذج الشهادة
              </Button>
            </a>
          </div>

          <div className="grid grid-cols-2 gap-2.5 max-w-lg mx-auto lg:mx-0">
            {credentials.map((c, i) => (
              <div key={i} className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 text-xs sm:text-[13px] text-right shadow-sm">
                <c.icon className="w-4 h-4 text-[#b0761a] shrink-0" />
                <span>{c.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* مشاهد الدراسة */}
        <div className="order-1 lg:order-2 flex justify-center lg:mt-8">
          <div className="relative w-full max-w-md">
            <div className="absolute -inset-4 rounded-[2.2rem] opacity-40 blur-3xl" style={{ background: "radial-gradient(circle at 50% 40%,#c9d7ee 0%,transparent 70%)" }} />
            <div className="relative rounded-[1.75rem] border border-slate-200 bg-white p-4 shadow-xl">
              <div className="grid grid-cols-2 gap-3.5">
                <div className="relative overflow-hidden rounded-2xl">
                  <div className="absolute inset-0 ring-1 ring-slate-200 rounded-2xl pointer-events-none z-10" />
                  <img src={SCENE_F} alt="طالبة تدرس كتاب SHRM Learning System" loading="lazy" className="w-full h-56 sm:h-80 rounded-2xl object-cover" />
                </div>
                <div className="relative overflow-hidden rounded-2xl">
                  <div className="absolute inset-0 ring-1 ring-[#C8941E]/30 rounded-2xl pointer-events-none z-10" />
                  <img src={SCENE_M} alt="طالب يدرس كتب SHRM Learning System" loading="lazy" className="w-full h-56 sm:h-80 rounded-2xl object-cover" />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 mt-4 px-1">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star key={j} className="w-4 h-4 fill-[#C8941E] text-[#C8941E]" />
                    ))}
                  </div>
                  <span className="text-slate-600 text-xs font-medium">SHRM Learning System</span>
                </div>
                <span className="text-[#b0761a] text-xs font-bold">منهج رسمي معتمد</span>
              </div>
            </div>

            {/* بطاقات عائمة مختصرة */}
            <div className="hidden sm:flex items-center gap-2 absolute -bottom-12 -right-2 bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 shadow-lg">
              <div className="w-9 h-9 rounded-xl bg-[#0a1f56] flex items-center justify-center">
                <Users className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-[11px] text-slate-500 leading-none">جدارة للموارد البشرية</p>
                <a href={JADARA_URL} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-[#0a1f56] hover:underline">www.jadara-finance.com</a>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2 absolute -top-5 -left-3 bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 shadow-lg">
              <div className="w-9 h-9 rounded-xl bg-[#b0761a] flex items-center justify-center">
                <Calculator className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-[11px] text-slate-500 leading-none">جدارة للمحاسبة المالية</p>
                <p className="text-xs font-bold text-[#0a1f56]">نظام محاسبي متكامل</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
