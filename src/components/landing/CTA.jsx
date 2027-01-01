import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, GraduationCap, Clock } from "lucide-react";
import { SUBSCRIPTION_MONTHS } from "@/data/brand";
import PaymentBadges from "@/components/PaymentBadges";

export default function CTA() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      <div className="relative overflow-hidden rounded-3xl border border-[#C8941E]/35 p-6 sm:p-10 md:p-14 text-center" style={{ background: "linear-gradient(140deg,#ffffff 0%,#f4f7fb 55%,#fdf6e7 100%)" }}>
        <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at 12% 15%,rgba(200,148,30,0.12) 0%,transparent 40%), radial-gradient(circle at 88% 85%,rgba(10,31,86,0.08) 0%,transparent 42%)" }} />
        <div className="relative">
          <div className="inline-flex items-center gap-2 text-[#b0761a] text-xs sm:text-sm font-semibold bg-white border border-[#C8941E]/30 rounded-full px-3.5 py-1.5 mb-4">
            <GraduationCap className="w-4 h-4" /> شهادة إكمال رسمية بانتظارك
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold text-[#0a1f56] mb-4">ابدأ رحلتك نحو اعتماد SHRM</h2>
          <p className="text-slate-600 max-w-2xl mx-auto mb-8 leading-relaxed">
            انضم إلى المتخصّصين الذين حضّروا بمنصّتنا بثقة. رحلتك تبدأ بخطوة واحدة — واشتراكك يمنحك وصولاً كاملاً لمدة {SUBSCRIPTION_MONTHS} شهراً.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/courses">
              <Button size="lg" className="bg-[#0a1f56] hover:bg-[#12306f] text-white font-bold shadow-sm">
                اشترك في دورة الآن <ArrowLeft className="w-4 h-4 mr-1" />
              </Button>
            </Link>
            <a href="#certificate">
              <Button size="lg" variant="outline" className="border-[#C8941E] text-[#8a5c12] bg-white hover:bg-[#C8941E]/10 font-semibold">
                نموذج الشهادة
              </Button>
            </a>
          </div>
          <p className="text-xs text-slate-500 mt-5 inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#b0761a]" /> مدة الاشتراك {SUBSCRIPTION_MONTHS} شهراً من تاريخ التفعيل، ثم يُقفل الوصول حتى التجديد.
          </p>
          <div className="mt-5">
            <PaymentBadges />
            <p className="text-[11px] text-slate-400 mt-1.5">الدفع الآمن عبر باي بال — البطاقات المتاحة تظهر في صفحة باي بال.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
