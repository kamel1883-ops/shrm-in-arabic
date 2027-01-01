import React from "react";
import { UserPlus, CreditCard, BadgeCheck, Rocket } from "lucide-react";
import { SUBSCRIPTION_MONTHS } from "@/data/brand";

const STEPS = [
  { icon: Rocket, num: "01", title: "اختر دورتك", desc: "تصفّح دورات SHRM-CP أو SHRM-SCP واختر الشاملة أو محاكاة الامتحان." },
  { icon: CreditCard, num: "02", title: "أكمل الدفع ببريدك", desc: "ادفع بأمان عبر باي بال وأدخل بريدك الإلكتروني — يبدأ اشتراكك لمدة 12 شهراً من تاريخ التفعيل." },
  { icon: UserPlus, num: "03", title: "أنشئ حسابك", desc: "بعد الدفع الناجح، أنشئ حساباً بالبريد نفسه وأكّده برمز OTP يصلك تلقائياً." },
  { icon: BadgeCheck, num: "04", title: "ابدأ التعلّم والامتحان النهائي", desc: `ادخل لوحة الطالب: فيديوهات، فلاش كاردز، امتحانات محاكاة، ثم الامتحان النهائي (رقم 10) لتحصل على شهادة الإكمال. الوصول متاح ${SUBSCRIPTION_MONTHS} شهراً.` },
];

export default function HowItWorks() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="text-center mb-10 sm:mb-12">
        <p className="text-[#b0761a] text-sm font-semibold mb-2">كيف تبدأ؟</p>
        <h2 className="font-heading text-3xl md:text-4xl font-bold text-[#0a1f56] mb-3">أربع خطوات بسيطة</h2>
        <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed">من اختيار الدورة إلى أول امتحان محاكاة في أقل من عشر دقائق.</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {STEPS.map((s, i) => (
          <div key={i} className="relative rounded-2xl border border-slate-200 bg-white p-6">
            <span className="absolute top-4 left-4 text-4xl font-bold text-slate-100 font-heading">{s.num}</span>
            <div className="w-11 h-11 rounded-xl mb-4 flex items-center justify-center bg-[#0a1f56]/5 border border-[#0a1f56]/10">
              <s.icon className="w-5 h-5 text-[#0a1f56]" />
            </div>
            <h3 className="font-heading text-base font-bold text-[#0a1f56] mb-2">{s.title}</h3>
            <p className="text-slate-600 text-sm leading-relaxed">{s.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
