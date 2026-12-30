import React from "react";
import { Link } from "react-router-dom";
import { Target, BookMarked, Building2, Award, GraduationCap, BadgeCheck, ArrowRight, ExternalLink, Users, Calculator, Clock, GraduationCap as Cap } from "lucide-react";
import SHRMLogo from "@/components/SHRMLogo";
import { JADARA_SYSTEMS, JADARA_URL, JADARA_DOMAIN, SUBSCRIPTION_MONTHS } from "@/data/brand";
import { FINAL_EXAM_NUMBER, PASS_SCORE } from "@/lib/certificates";

const standards = [
  { icon: BookMarked, title: "مبنية على SHRM Learning System", desc: "محتوانا مستوحى مباشرة من الكتب الرسمية ليضمن مطابقة كاملة لما يُختبر فيه فعلاً." },
  { icon: Target, title: "محاكاة حقيقية للامتحان", desc: "كل امتحان محاكاة: 134 سؤالاً (80 معرفياً + 54 ظرفياً) في 220 دقيقة على قسمين، تماماً كما في الامتحان الرسمي، مع شرح كامل بعد الانتهاء." },
  { icon: Cap, title: "شهادة إكمال رسمية", desc: `اجتز الامتحان النهائي (رقم ${FINAL_EXAM_NUMBER}) بنسبة ${PASS_SCORE}% أو أكثر لتصدر لك شهادة إكمال باسمك، فيها باركود ورمز QR للتحقق، وتوقيعان بالقلم، وختمان رسميان.` },
  { icon: Clock, title: `اشتراك ${SUBSCRIPTION_MONTHS} شهراً`, desc: `وصول كامل لمحتوى الدورة والامتحانات لمدة ${SUBSCRIPTION_MONTHS} شهراً من تاريخ التفعيل، ثم يُقفل الوصول تلقائياً حتى التجديد.` },
];

const credentials = [
  { icon: Award, title: "SHRM-SCP", sub: "SHRM Senior Certified Professional — اعتماد احترافي متقدم في الموارد البشرية" },
  { icon: BadgeCheck, title: "OTHM Level 7 in HR", sub: "OTHM — المستوى السابع في الموارد البشرية" },
  { icon: BadgeCheck, title: "CMI Level 7 in HR", sub: "Chartered Management Institute — المستوى السابع في الموارد البشرية" },
  { icon: GraduationCap, title: "ماجستير إدارة الموارد البشرية — بتقدير ممتاز", sub: "جامعة بورتسموث — المملكة المتحدة (Distinction)" },
  { icon: Building2, title: "مؤسس منصة جدارة لإدارة الموارد البشرية والمحاسبة المالية", sub: `أنظمة عملية لتطبيق ما تتعلّمه — ${JADARA_DOMAIN}` },
];

const SYSTEM_ICONS = { hr: Users, finance: Calculator };

export default function InstructorAbout() {
  return (
    <div className="min-h-screen bg-[#f4f7fb] font-body text-slate-800" dir="rtl">
      <header className="bg-white/95 border-b border-slate-200 sticky top-0 z-40 backdrop-blur">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-3"><SHRMLogo size={48} /></Link>
          <Link to="/" className="text-sm text-slate-600 hover:text-[#0a1f56] flex items-center gap-1 font-medium"><ArrowRight className="w-4 h-4" /> رجوع</Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-10 sm:py-12">
        <div className="text-center mb-10">
          <p className="text-[#b0761a] text-sm font-semibold mb-2">نبذة عني</p>
          <h1 className="font-heading text-4xl font-bold mb-3 text-[#0a1f56]">شرم بالعربي</h1>
          <p className="text-slate-600 text-base max-w-2xl mx-auto leading-relaxed">
            منصة تعليمية متخصّصة في تحضير المتخصّصين العرب لاجتياز امتحاني SHRM-CP و SHRM-SCP، بشرح عربي كامل ومحاكاة مطابقة للامتحان الرسمي،
            مع شهادة إكمال بعد اجتياز الامتحان النهائي.
          </p>
        </div>

        {/* نبذة عن المؤسس */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 mb-6">
          <h2 className="font-heading text-[#0a1f56] font-bold text-lg mb-3 flex items-center gap-2">
            <Award className="w-5 h-5 text-[#b0761a]" /> نبذة عن المؤسس والمدرب
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-2">
            مؤسس «شرم بالعربي» مختص في الموارد البشرية، حاصل على اعتماد <b className="text-[#0a1f56]">SHRM-SCP</b>،
            و<b className="text-[#0a1f56]">OTHM Level 7 in HR</b>، و<b className="text-[#0a1f56]">CMI Level 7 in HR</b>،
            وأكمل <b className="text-[#0a1f56]">الماجستير في إدارة الموارد البشرية من جامعة بورتسموث</b> بالمملكة المتحدة
            <b className="text-[#b0761a]"> بتقدير ممتاز</b>.
          </p>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            الجمع بين التأهيل الأكاديمي والاعتمادات المهنية الدولية والخبرة العملية ينعكس مباشرة على محتوى المنصة:
            شرح مبسّط، أمثلة عملية، وتدريب مكثّف على أسئلة السيناريو والحكم الموقفي.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          {standards.map((s, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="w-11 h-11 rounded-xl mb-4 flex items-center justify-center bg-[#0a1f56]/5 border border-[#0a1f56]/10">
                <s.icon className="w-5 h-5 text-[#0a1f56]" />
              </div>
              <h3 className="font-heading text-[#0a1f56] font-bold text-sm mb-2">{s.title}</h3>
              <p className="text-slate-600 text-xs leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 mb-6">
          <h2 className="font-heading text-[#0a1f56] font-bold text-lg mb-5 flex items-center gap-2">
            <BadgeCheck className="w-5 h-5 text-[#b0761a]" /> المؤهلات والاعتمادات
          </h2>
          <div className="space-y-3">
            {credentials.map((c, i) => (
              <div key={i} className="flex items-start gap-3 rounded-xl p-4 border border-slate-200 bg-[#f4f7fb]">
                <c.icon className="w-5 h-5 mt-0.5 shrink-0 text-[#b0761a]" />
                <div>
                  <p className="text-[#0a1f56] font-semibold text-sm" dir="auto">{c.title}</p>
                  <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">{c.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* أنظمة جدارة */}
        <div className="rounded-2xl border border-[#C8941E]/35 bg-white p-6 md:p-8 mb-6">
          <h2 className="font-heading text-[#0a1f56] font-bold text-lg mb-1 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#b0761a]" /> أنظمتنا — منظومة جدارة
          </h2>
          <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-5">
            رابط الأنظمة:{" "}
            <a href={JADARA_URL} target="_blank" rel="noopener noreferrer" className="font-bold text-[#0a1f56] hover:text-[#b0761a] underline" dir="ltr">{JADARA_DOMAIN}</a>
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            {JADARA_SYSTEMS.map((s) => {
              const Icon = SYSTEM_ICONS[s.key] || Users;
              return (
                <div key={s.key} className="rounded-xl border border-slate-200 bg-[#f4f7fb] p-5 flex flex-col">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-[#0a1f56] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="font-heading font-bold text-[#0a1f56] text-base">{s.name}</h3>
                  </div>
                  <p className="text-slate-600 text-xs leading-relaxed mb-4 flex-1">{s.desc}</p>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-white text-sm bg-[#0a1f56] hover:bg-[#12306f] transition-colors"
                  >
                    زيارة {s.name} <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              );
            })}
          </div>
        </div>

        <div className="text-center">
          <Link to="/courses" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0a1f56] hover:bg-[#12306f] text-white font-bold text-sm transition-colors">
            تصفّح الدورات <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
