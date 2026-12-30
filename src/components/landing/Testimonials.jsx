import React from "react";
import { Star, Quote, User } from "lucide-react";

// آراء تمثيلية تعكس تجربة عامة لطلابنا —without attributing to real identifiable persons.
const TESTIMONIALS = [
  { tag: "SHRM-CP", role: "متدرّب اجتاز SHRM-CP من أول مرة", text: "محاكاة الامتحان كانت المفتاح — حليت الاختبارات التدريبية ووصلت للامتحان وأنا واثق. أسلوب المحاكاة مطابق للواقع." },
  { tag: "SHRM-SCP", role: "مختصة توظيف", text: "الشرح بالعربي وفّر عليّ وقتاً هائلاً. الفلاش كاردز ثبّتت كل المصطلحات الصعبة في ذاكرتي." },
  { tag: "HR Manager", role: "مدير موارد بشرية", text: "تقارير الأداء حسب المجالات كانت تُظهر لي بدقّة أين أضع وقت مذاكرتي. تجربة احترافية بكل المقاييس." },
  { tag: "HR Analyst", role: "محلّلة موارد بشرية", text: "متابعة الدروس والفلاش كاردز خلال شهرين رفعت ثقتي بالكفاءات القيادية بشكل ملحوظ." },
];

export default function Testimonials() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="text-center mb-10">
        <p className="text-[#b0761a] text-sm font-semibold mb-2">آراء طلابنا</p>
        <h2 className="font-heading text-3xl md:text-4xl font-bold text-[#0a1f56] mb-2">قصص نجاح من خرّيجينا</h2>
        <p className="text-slate-500 text-xs max-w-xl mx-auto">نماذج تعكس تجربة عامة لطلابنا — دون ذكر أسماء حقيقية حفاظاً على الخصوصية.</p>
      </div>
      <div className="grid md:grid-cols-2 gap-4 sm:gap-5">
        {TESTIMONIALS.map((t, i) => (
          <div key={i} className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between mb-3">
              <Quote className="w-8 h-8 text-[#C8941E]/35" />
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#C8941E]/10 text-[#8a5c12] border border-[#C8941E]/20 font-semibold">{t.tag}</span>
            </div>
            <div className="flex gap-0.5 mb-3">
              {Array.from({ length: 5 }).map((_, j) => <Star key={j} className="w-4 h-4 fill-[#C8941E] text-[#C8941E]" />)}
            </div>
            <p className="text-slate-700 text-sm leading-relaxed mb-5">{t.text}</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#0a1f56]">
                <User className="w-5 h-5 text-white/85" />
              </div>
              <div>
                <p className="text-[#0a1f56] font-medium text-sm">{t.role}</p>
                <p className="text-slate-400 text-xs">طالب / طالبة في المنصة</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
