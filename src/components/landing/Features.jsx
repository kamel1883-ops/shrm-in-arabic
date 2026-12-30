import React from "react";
import { Clock, Globe, BadgeCheck, LineChart, FileQuestion, GraduationCap, Award, BookOpen } from "lucide-react";
import { SUBSCRIPTION_MONTHS } from "@/data/brand";

const FEATURES = [
  {
    icon: GraduationCap,
    title: "شهادة إكمال رسمية",
    desc: "اجتز الامتحان النهائي (الامتحان رقم 10) بنسبة 70% أو أكثر لتحصل على شهادة إكمال باسمك، فيها باركود وتوقيعان وختمان رسميان وتواريخ، جاهزة للطباعة PDF.",
    highlight: true,
  },
  {
    icon: BadgeCheck,
    title: "محاكاة حقيقية للامتحان",
    desc: "10 امتحانات كاملة لكل شهادة: 134 سؤالاً (80 معرفياً + 54 سؤال حكم ظرفي) في 220 دقيقة على قسمين، مع تحليل الأداء حسب المجال — والامتحان العاشر نهائي رسمي.",
  },
  { icon: BookOpen, title: "كتب علمية عربية في 5 أجزاء", desc: "لكل شهادة كتاب من خمسة أجزاء (≈42 صفحة لكل جزء) مع بيانات ومخططات وحالات موظفين وشرح صوتي." },
  { icon: Globe, title: "شرح كامل بالعربية", desc: "محتوى تعليمي حصري باللغة العربية يغطّي كل مجالات SHRM Learning System." },
  { icon: LineChart, title: "تتبّع تقدم دقيق", desc: "تقارير أداء حسب المجالات (المنظمة، الأفراد، القيادة، الأعمال) لمعرفة نقاط قوتك وضعفك." },
  { icon: FileQuestion, title: "شروحات لكل إجابة", desc: "نُظهر لك الإجابة الصحيحة وسببها بعد كل امتحان تدريبي — التعلّم من الخطأ أساس الإتقان." },
  {
    icon: Clock,
    title: `اشتراك فعّال ${SUBSCRIPTION_MONTHS} شهراً`,
    desc: `ادفع مرة واحدة واحصل على وصول كامل لكل المحتوى والامتحانات لمدة ${SUBSCRIPTION_MONTHS} شهراً من تاريخ التفعيل. بعد انتهاء المدة يُقفل الوصول تلقائياً حتى التجديد.`,
  },
  { icon: Award, title: "مدرب معتمد", desc: "إشراف مؤسس حاصل على SHRM-SCP وOTHM Level 7 in HR وCMI Level 7 in HR وماجستير جامعة بورتسموث بتقدير ممتاز." },
];

export default function Features() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="text-center mb-10 sm:mb-12">
        <p className="text-[#b0761a] text-sm font-semibold mb-2">لماذا شرم بالعربي؟</p>
        <h2 className="font-heading text-3xl md:text-4xl font-bold text-[#0a1f56] mb-3">منصّة بنيت خصيصاً لاجتياز SHRM</h2>
        <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed">
          لا مجرد فيديوهات، بل نظام متكامل للتحضير يضمن فهمك العميق وتمرّنك على واقع الامتحان — مع شهادة إكمال عند اجتياز الامتحان النهائي.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {FEATURES.map((f, i) => (
          <div
            key={i}
            className={`rounded-2xl border p-5 sm:p-6 transition-all hover:shadow-md ${
              f.highlight ? "bg-white border-[#C8941E]/45 ring-1 ring-[#C8941E]/15" : "bg-white border-slate-200"
            }`}
          >
            <div className={`w-11 h-11 rounded-xl mb-4 flex items-center justify-center border ${f.highlight ? "bg-[#C8941E]/10 border-[#C8941E]/25" : "bg-[#0a1f56]/5 border-[#0a1f56]/10"}`}>
              <f.icon className={`w-5 h-5 ${f.highlight ? "text-[#b0761a]" : "text-[#0a1f56]"}`} />
            </div>
            <h3 className="font-heading text-base font-bold text-[#0a1f56] mb-2">{f.title}</h3>
            <p className="text-slate-600 text-sm leading-relaxed">{f.desc}</p>
            {f.highlight && (
              <a href="#certificate" className="inline-flex items-center mt-3 text-xs font-bold text-[#b0761a] hover:underline">
                شاهد نموذج الشهادة ←
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
