import React, { useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, FileCheck, Play, Brain, GraduationCap, Clock } from "lucide-react";
import { useLocalizedPrice, formatLocalizedPrice, COURSE_PRICES_SAR } from "@/utils/currency";
import { SUBSCRIPTION_MONTHS } from "@/data/brand";

export default function HomeCourses() {
  const { currency } = useLocalizedPrice();
  const [activeTab, setActiveTab] = useState("SHRM-CP");

  const mainPrice = formatLocalizedPrice(COURSE_PRICES_SAR[activeTab].main, currency);
  const simPrice = formatLocalizedPrice(COURSE_PRICES_SAR[activeTab].simulation, currency);

  return (
    <section id="courses" className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6">
      <div className="flex items-center gap-2 mb-5 flex-wrap">
        <span className="w-9 h-9 rounded-xl bg-[#0a1f56]/5 border border-[#0a1f56]/10 flex items-center justify-center">
          <BookOpen className="w-4 h-4 text-[#0a1f56]" />
        </span>
        <h2 className="font-heading text-[#0a1f56] font-bold text-lg">الدورات التعليمية</h2>
        <span className="text-slate-400 text-xs mr-auto">اختر الشهادة ثم الدورة المناسبة لك</span>
      </div>

      {/* اختيار الشهادة */}
      <div className="flex justify-center mb-6">
        <div className="bg-[#f4f7fb] border border-slate-200 rounded-xl p-1 flex gap-1">
          {["SHRM-CP", "SHRM-SCP"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 sm:px-8 py-2 rounded-lg text-sm font-bold transition-all ${
                activeTab === tab ? "bg-[#0a1f56] text-white shadow-sm" : "text-slate-500 hover:text-[#0a1f56]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4 sm:gap-5">
        {/* الدورة الشاملة */}
        <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white flex flex-col">
          <div className="p-5 bg-[#0a1f56] text-white">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="text-white/85 text-xs bg-white/10 px-2.5 py-1 rounded-md">دورة شاملة</span>
            </div>
            <h3 className="font-heading text-xl font-bold text-white mb-1">دورة {activeTab} الشاملة</h3>
            <p className="text-blue-100/85 text-xs leading-relaxed">
              محتوى تعليمي متكامل: 10 دروس فيديو بشرح صوتي، كتب علمية في 5 أجزاء، فلاش كاردز، اختبارات وحدات،
              و10 امتحانات محاكاة كاملة — والامتحان النهائي يمنحك شهادة إكمال.
            </p>
            <div className="grid grid-cols-3 gap-2 mt-4 text-center">
              <div className="rounded-xl py-2 px-1 bg-white/10">
                <Play className="w-4 h-4 text-[#F7C948] mx-auto mb-1" />
                <div className="text-sm font-bold text-white">10</div>
                <div className="text-[11px] text-blue-100/70">دروس فيديو</div>
              </div>
              <div className="rounded-xl py-2 px-1 bg-white/10">
                <Brain className="w-4 h-4 text-[#F7C948] mx-auto mb-1" />
                <div className="text-sm font-bold text-white">100+</div>
                <div className="text-[11px] text-blue-100/70">فلاش كارد</div>
              </div>
              <div className="rounded-xl py-2 px-1 bg-white/10">
                <FileCheck className="w-4 h-4 text-[#F7C948] mx-auto mb-1" />
                <div className="text-sm font-bold text-white">10</div>
                <div className="text-[11px] text-blue-100/70">امتحان محاكاة</div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1 bg-[#C8941E]/20 border border-[#F7C948]/40 text-[#FBE3A6] rounded-lg px-2.5 py-1 font-semibold">
                <GraduationCap className="w-3.5 h-3.5" /> الامتحان النهائي + شهادة إكمال
              </span>
              <span className="inline-flex items-center gap-1 bg-white/10 text-blue-100/85 rounded-lg px-2.5 py-1">
                <Clock className="w-3.5 h-3.5" /> اشتراك {SUBSCRIPTION_MONTHS} شهراً
              </span>
            </div>
          </div>
          <div className="p-5 flex flex-col flex-1">
            <div className="flex items-baseline justify-between mb-4">
              <span className="text-2xl font-bold text-[#b0761a]">{mainPrice.full}</span>
              <span className="text-xs text-slate-500">اشتراك {SUBSCRIPTION_MONTHS} شهراً</span>
            </div>
            <div className="mt-auto">
              <Link to="/courses">
                <button className="w-full py-2.5 rounded-lg text-sm font-semibold bg-[#0a1f56] hover:bg-[#12306f] text-white transition-colors">
                  اشترك الآن
                </button>
              </Link>
            </div>
          </div>
        </div>

        {/* محاكاة الامتحان */}
        <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white flex flex-col">
          <div className="p-5" style={{ background: "linear-gradient(135deg,#3b1d6e 0%,#5b2c9e 100%)" }}>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                <FileCheck className="w-5 h-5 text-white" />
              </div>
              <span className="text-white/85 text-xs bg-white/10 px-2.5 py-1 rounded-md">محاكاة امتحان</span>
            </div>
            <h3 className="font-heading text-xl font-bold text-white mb-1">محاكاة امتحان {activeTab}</h3>
            <p className="text-purple-100/85 text-xs leading-relaxed">
              10 اختبارات محاكاة كاملة للامتحان الرسمي — كل اختبار 134 سؤالاً و220 دقيقة على قسمين،
              والامتحان رقم 10 هو الامتحان النهائي بشهادة إكمال.
            </p>
            <div className="grid grid-cols-3 gap-2 mt-4 text-center">
              <div className="rounded-xl py-2 px-1 bg-white/10">
                <div className="text-sm font-bold text-white">10</div>
                <div className="text-[11px] text-purple-100/70">اختبارات</div>
              </div>
              <div className="rounded-xl py-2 px-1 bg-white/10">
                <div className="text-sm font-bold text-white">134</div>
                <div className="text-[11px] text-purple-100/70">سؤال/اختبار</div>
              </div>
              <div className="rounded-xl py-2 px-1 bg-white/10">
                <div className="text-sm font-bold text-white">220</div>
                <div className="text-[11px] text-purple-100/70">دقيقة</div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1 bg-[#C8941E]/20 border border-[#F7C948]/40 text-[#FBE3A6] rounded-lg px-2.5 py-1 font-semibold">
                <GraduationCap className="w-3.5 h-3.5" /> الامتحان النهائي + شهادة إكمال
              </span>
              <span className="inline-flex items-center gap-1 bg-white/10 text-purple-100/85 rounded-lg px-2.5 py-1">
                <Clock className="w-3.5 h-3.5" /> اشتراك {SUBSCRIPTION_MONTHS} شهراً
              </span>
            </div>
          </div>
          <div className="p-5 flex flex-col flex-1">
            <div className="flex items-baseline justify-between mb-4">
              <span className="text-2xl font-bold text-[#b0761a]">{simPrice.full}</span>
              <span className="text-xs text-slate-500">اشتراك {SUBSCRIPTION_MONTHS} شهراً</span>
            </div>
            <div className="mt-auto">
              <Link to="/courses">
                <button className="w-full py-2.5 rounded-lg text-sm font-semibold bg-[#3b1d6e] hover:bg-[#4a2488] text-white transition-colors">
                  اشترك الآن
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-500 mt-4 flex items-start gap-2 bg-[#f4f7fb] border border-slate-200 rounded-xl px-3.5 py-2.5">
        <Clock className="w-4 h-4 text-[#b0761a] shrink-0 mt-0.5" />
        <span>
          <b className="text-[#0a1f56]">مدة الاشتراك {SUBSCRIPTION_MONTHS} شهراً:</b> يبدأ الاشتراك من تاريخ التفعيل ويبقى الوصول مفتوحاً لمدة {SUBSCRIPTION_MONTHS} شهراً كاملة،
          وبعد انتهاء المدة يُقفل الوصول إلى الدورة تلقائياً حتى التجديد.
        </span>
      </p>
    </section>
  );
}
