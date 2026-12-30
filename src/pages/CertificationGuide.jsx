import React, { useState } from "react";
import { Award, ExternalLink, ChevronDown } from "lucide-react";

const STEPS = [
  { num: 1, title: "تحقق من متطلبات التأهل", desc: "SHRM-CP: درجة جامعية + سنة خبرة، أو بدون شهادة + 3 سنوات خبرة. SHRM-SCP: 3-6 سنوات خبرة حسب المؤهل.", color: "#1a4fa0" },
  { num: 2, title: "سجّل في SHRM", desc: "أنشئ حساباً على موقع SHRM.org وادفع رسوم التقديم لأعضاء وغير الأعضاء.", color: "#b0761a" },
  { num: 3, title: "ادرس مع SHRM Learning System", desc: "استخدم المحتوى الرسمي عبر هذه المنصة: فيديوهات، فلاش كاردز، واختبارات تجريبية.", color: "#0f766e" },
  { num: 4, title: "تدرب على المحاكاة", desc: "أجرِ اختبارات المحاكاة (134 سؤالاً في 220 دقيقة، قسمان × 110 دقائق) لتقييم جاهزيتك قبل الاختبار الفعلي.", color: "#6d28d9" },
  { num: 5, title: "احجز الاختبار في بيرسون فيو", desc: "بعد قبول طلبك، احجز موعد اختبارك في أحد مراكز بيرسون فيو أو عبر الإنترنت.", color: "#be185d" },
  { num: 6, title: "اجتز الاختبار واحتفل", desc: "تظهر نتيجة مبدئية في المركز، ثم النتيجة الرسمية في بوابة SHRM خلال أسبوعين إلى ثلاثة أسابيع.", color: "#b0761a" },
];

const FAQS = [
  { q: "كم عدد أسئلة الاختبار الفعلي؟", a: "134 سؤالاً: 80 سؤالاً معرفياً و54 سؤال حكم ظرفي، بينها نحو 24 سؤالاً تجريبياً غير محتسب. زمن الاختبار الفعلي 3 ساعات و40 دقيقة على قسمين (110 دقائق لكل قسم)." },
  { q: "كيف تُحتسب النتيجة؟", a: "تُعلَن النتيجة على درجة مقيّسة من 120 إلى 200، والاجتياز يعني الحصول على 200. لا تُنشر درجة القطع الخام." },
  { q: "ما صلاحية الشهادة؟", a: "3 سنوات. يمكن التجديد بجمع 60 ساعة تطوير مهني أو إعادة الاختبار." },
  { q: "أين يُؤدّى الاختبار؟", a: "في مراكز اختبار Prometric المعتمدة. راجع صفحة SHRM الرسمية لخيارات التقديم المحدّثة." },
];

export default function CertificationGuide() {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div className="max-w-4xl mx-auto" dir="rtl">
      <div className="mb-6 sm:mb-8">
        <p className="text-[#1a4fa0] text-sm font-medium mb-1 flex items-center gap-2"><Award className="w-4 h-4" /> دليل الشهادات</p>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 mb-2">خارطة طريق شهادة SHRM</h1>
        <p className="text-slate-500 text-sm sm:text-base">خطوات واضحة للحصول على شهادتك الاحترافية</p>
      </div>

      <div className="relative mb-8 sm:mb-10">
        <div className="absolute right-6 top-4 bottom-4 w-px bg-slate-200 hidden md:block" />
        <div className="space-y-3 sm:space-y-4">
          {STEPS.map((s, i) => (
            <div key={i} className="flex gap-3 sm:gap-5 relative">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center text-white font-bold text-lg sm:text-xl font-heading shrink-0 relative z-10 shadow-sm" style={{ background: s.color }}>
                {s.num}
              </div>
              <div className="flex-1 min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <h3 className="text-slate-900 font-semibold mb-1">{s.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FAQ */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 mb-8">
        <h2 className="font-heading text-slate-900 font-bold text-xl mb-5">الأسئلة الشائعة</h2>
        <div className="space-y-3">
          {FAQS.map((f, i) => (
            <div key={i} className="rounded-xl border border-slate-200 overflow-hidden">
              <button className="w-full flex items-center justify-between gap-3 p-4 text-right hover:bg-slate-50 transition-colors" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                <span className="text-slate-900 text-sm font-medium">{f.q}</span>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform shrink-0 ${openFaq === i ? "rotate-180" : ""}`} />
              </button>
              {openFaq === i && <div className="px-4 pb-4 text-slate-600 text-sm leading-relaxed border-t border-slate-100 pt-3">{f.a}</div>}
            </div>
          ))}
        </div>
      </div>

      <div className="text-center">
        <a href="https://www.shrm.org/credentials" target="_blank" rel="noreferrer"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-[#0a1f56] hover:bg-[#12306f] transition-colors">
          <ExternalLink className="w-4 h-4" /> التسجيل على SHRM.org
        </a>
      </div>
    </div>
  );
}
