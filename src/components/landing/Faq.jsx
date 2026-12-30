import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FINAL_EXAM_NUMBER, PASS_SCORE } from "@/lib/certificates";
import { SUBSCRIPTION_MONTHS } from "@/data/brand";

const FAQS = [
  {
    q: "هل أحصل على شهادة إكمال؟",
    a: `نعم. الامتحان رقم ${FINAL_EXAM_NUMBER} هو الامتحان النهائي الرسمي، وإذا اجتزته بنسبة ${PASS_SCORE}% أو أكثر تصدر لك المنصة «شهادة إكمال» (Certificate of Completion) باسمك ودرجتك، فيها رقم شهادة فريد ورمز QR مربع صغير في أسفلها يميناً وتاريخ الإصدار، وتحت اسم نائب الرئيس كامل الشيخ (Vice President — SHRM-SCP Certified) ختمه الرسمي، وتحت اسم المدير العام محمد المجتبي (General Manager — CIPD Level 5 Certified) ختمه الرسمي، ويعلو كل اسم خط. تجدها في صفحة «الشهادة النهائية» بلوحة الطالب ويمكنك طباعتها أو حفظها PDF. (شهادة SHRM الرسمية تمنحها جمعية SHRM بعد اجتياز امتحانها الرسمي.)`,
  },
  {
    q: "كيف أتحقق من صحة الشهادة؟",
    a: "لكل شهادة رقم فريد. يمكن لأي شخص التحقق منها بطريقتين: كتابة رقم الشهادة في صفحة «التحقق من شهادة» في الموقع (/verify)، أو مسح رمز QR المطبوع أسفل الشهادة بالجوال فيفتح صفحة الشهادة مباشرة. تعرض صفحة التحقق حالة الشهادة (صحيحة)، واسم الطالب، ونوع الشهادة، والدرجة، وتاريخ الإصدار، وصورة الشهادة.",
  },
  {
    q: "كم مدة الاشتراك؟ وهل يُقفل بعدها؟",
    a: `الاشتراك فعّال لمدة ${SUBSCRIPTION_MONTHS} شهراً من تاريخ التفعيل. خلالها تصل إلى كل محتوى دورتك (الفيديوهات، الكتب، الفلاش كاردز، والامتحانات). بعد انتهاء المدة يُقفل الوصول تلقائياً حتى تجديد الاشتراك، مع بقاء شهادتك الصادرة محفوظة في حسابك.`,
  },
  { q: "ما الفرق بين الدورة الشاملة ومحاكاة الامتحان؟", a: "الدورة الشاملة تشمل فيديوهات بشرح صوتي وصور وبيانات + كتباً علمية في 5 أجزاء + فلاش كاردز + اختبارات وحدات + 10 امتحانات محاكاة والامتحان النهائي. محاكاة الامتحان تقتصر على 10 اختبارات محاكاة كاملة فقط — لمن أتقن المحتوى ويريد التمرّن." },
  { q: "كم سؤالاً وكم دقيقة في كل امتحان محاكاة؟", a: "كل امتحان يحتوي 134 سؤالاً: 80 سؤالاً معرفياً و54 سؤال حكم ظرفي (SJT)، ومدته 220 دقيقة على قسمين (110 دقائق لكل قسم) — مطابقاً لبنية امتحان SHRM الرسمية. الامتحان رقم 10 هو الامتحان النهائي بزمن محدد ومراقبة وتسليم تلقائي عند انتهاء الوقت، ولا يعرض الإجابات." },
  { q: "هل أحتاج خبرة سابقة في HR للتسجيل؟", a: "لا. الدورات تبدأ من الأساسيات وتتدرّج حتى المستوى الاستراتيجي. إلا أن امتحان SHRM الرسمي يشترط خبرة محددة لمنح الشهادة." },
  { q: "هل أصل للمحتوى بعد الدفع مباشرة؟", a: "نعم. بعد الدفع تنشئ حساباً ببريد الدفع نفسه، تُفعَّل تلقائياً برمز OTP، فتدخل لوحة الطالب وتصل لكل المحتوى فوراً، ويُحسب الاشتراك 12 شهراً من تاريخ التفعيل." },
  { q: "هل السعر يدفع مرة واحدة؟", a: `نعم، دفعة واحدة تمنحك وصولاً كاملاً لمدة ${SUBSCRIPTION_MONTHS} شهراً دون أي اشتراك شهري متجدّد.` },
];

export default function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="text-center mb-10 sm:mb-12">
        <p className="text-[#b0761a] text-sm font-semibold mb-2">الأسئلة الشائعة</p>
        <h2 className="font-heading text-3xl md:text-4xl font-bold text-[#0a1f56]">ما يهمّ معرفته قبل البدء</h2>
      </div>
      <div className="space-y-3">
        {FAQS.map((f, i) => (
          <div key={i} className={`rounded-xl border overflow-hidden bg-white transition-all ${open === i ? "border-[#C8941E]/50 shadow-sm" : "border-slate-200"}`}>
            <button onClick={() => setOpen(open === i ? -1 : i)} className="w-full flex items-center justify-between gap-3 p-5 text-right">
              <span className="font-semibold text-[#0a1f56] text-sm sm:text-[15px]">{f.q}</span>
              <ChevronDown className={`w-5 h-5 shrink-0 transition-transform ${open === i ? "rotate-180 text-[#b0761a]" : "text-slate-400"}`} />
            </button>
            {open === i && (
              <div className="px-5 pb-5 text-slate-600 text-sm leading-relaxed border-t border-slate-100 pt-4">
                {f.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
