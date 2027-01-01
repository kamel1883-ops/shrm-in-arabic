import React from "react";
import { Link } from "react-router-dom";
import { Target, BookMarked, Building2, Award, ArrowRight, ExternalLink, Users, Calculator, Clock, GraduationCap as Cap, BookOpen } from "lucide-react";
import SHRMLogo from "@/components/SHRMLogo";
import { JADARA_SYSTEMS, JADARA_URL, JADARA_DOMAIN, SUBSCRIPTION_MONTHS } from "@/data/brand";
import { FINAL_EXAM_NUMBER, PASS_SCORE } from "@/lib/certificates";
import { FOUNDER_CREDENTIALS, FOUNDER_BOOKS, FOUNDER_JADARA, FOUNDER_NAME, FOUNDER_PLATFORMS } from "@/data/founder";
import { usePageSeo, SITE_URL, SITE_LD } from "@/lib/seo";

const standards = [
  { icon: BookMarked, title: "مبنية على SHRM Learning System", desc: "محتوانا مستوحى مباشرة من الكتب الرسمية ليضمن مطابقة كاملة لما يُختبر فيه فعلاً." },
  { icon: Target, title: "محاكاة حقيقية للامتحان", desc: "كل امتحان محاكاة: 134 سؤالاً (80 معرفياً + 54 ظرفياً) في 220 دقيقة على قسمين، تماماً كما في الامتحان الرسمي، مع شرح كامل بعد الانتهاء." },
  { icon: Cap, title: "شهادة إكمال رسمية", desc: `اجتز الامتحان النهائي (رقم ${FINAL_EXAM_NUMBER}) بنسبة ${PASS_SCORE}% أو أكثر لتصدر لك شهادة إكمال باسمك، فيها ثلاثة أختام رسمية ورمز QR للتحقق.` },
  { icon: Clock, title: `اشتراك ${SUBSCRIPTION_MONTHS} شهراً`, desc: `وصول كامل لمحتوى الدورة والامتحانات لمدة ${SUBSCRIPTION_MONTHS} شهراً من تاريخ التفعيل، ثم يُقفل الوصول تلقائياً حتى التجديد.` },
];

const SYSTEM_ICONS = { hr: Users, finance: Calculator };

export default function InstructorAbout() {
  usePageSeo({
    title: "كامل إسماعيل محمد الشيخ — مؤسس شرم بالعربي ومالك منصة جدارة ومدرب SHRM",
    description: "كامل إسماعيل محمد الشيخ (Kamel Ismail Mohamed Elshikh): مالك ومؤسس منصة «شرم بالعربي» ومدرب SHRM، ومالك ومؤسس منصة جدارة للموارد البشرية ومنصة جدارة للمحاسبة المالية، وماجستير إدارة الموارد البشرية من جامعة بورتسموث بتقدير ممتاز (Distinction)، وحاصل على SHRM-SCP وOTHM Level 7 in HR وCMI Level 7 in HR، ومؤلف سلسلتي «الممارسة المهنية في إدارة الموارد البشرية» و«القيادة الاستراتيجية وصناعة القرار في الموارد البشرية».",
    path: "/instructor-about",
    type: "profile",
    lang: "ar",
    alternates: [
      { hreflang: "ar", href: `${SITE_URL}/instructor-about` },
      { hreflang: "ar-SA", href: `${SITE_URL}/instructor-about` },
      { hreflang: "en", href: `${SITE_URL}/en/founder` },
      { hreflang: "x-default", href: `${SITE_URL}/instructor-about` },
    ],
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/instructor-about#page`,
      "url": `${SITE_URL}/instructor-about`,
      "name": `${FOUNDER_NAME.ar} — مؤسس شرم بالعربي`,
      "inLanguage": "ar",
      "isPartOf": { "@id": SITE_LD.website["@id"] },
      "mainEntity": {
        "@type": "Person",
        "@id": SITE_LD.founder["@id"],
        "name": FOUNDER_NAME.ar,
        "alternateName": [FOUNDER_NAME.en, ...FOUNDER_NAME.alternateNames],
        "url": `${SITE_URL}/instructor-about`,
        "jobTitle": "مالك ومؤسس منصة «شرم بالعربي» ومدرب SHRM",
        "description": "كامل إسماعيل محمد الشيخ (Kamel Ismail Mohamed Elshikh): مالك ومؤسس منصة «شرم بالعربي» ومدرب SHRM، ومالك ومؤسس منصة جدارة للموارد البشرية (Jadara HR) ومنصة جدارة للمحاسبة المالية (Jadara Finance)، وماجستير إدارة الموارد البشرية من جامعة بورتسموث بتقدير ممتاز (Distinction)، ومؤلف سلسلتين في إدارة الموارد البشرية.",
        "worksFor": { "@id": SITE_LD.org["@id"] },
        "owns": FOUNDER_PLATFORMS.map((p) => ({ "@id": p.id === "shrm" ? SITE_LD.org["@id"] : `${p.url.replace(/\/$/, "")}/#org` })),
        "alumniOf": { "@type": "CollegeOrUniversity", "name": "University of Portsmouth", "alternateName": "جامعة بورتسموث" },
        "hasCredential": [
          { "@type": "EducationalOccupationalCredential", "credentialCategory": "certification", "name": "SHRM-SCP" },
          { "@type": "EducationalOccupationalCredential", "credentialCategory": "certification", "name": "OTHM Level 7 in HR" },
          { "@type": "EducationalOccupationalCredential", "credentialCategory": "certification", "name": "CMI Level 7 in HR" },
          { "@type": "EducationalOccupationalCredential", "credentialCategory": "degree", "name": "ماجستير إدارة الموارد البشرية — جامعة بورتسموث" }
        ],
        "knowsAbout": ["إدارة الموارد البشرية", "SHRM-CP", "SHRM-SCP", "القيادة الاستراتيجية", "تحليلات الموارد البشرية"],
      },
    },
  });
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
          <p className="text-[#b0761a] text-sm font-semibold mb-2">عن المؤسس والمدرب</p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold mb-2 text-[#0a1f56]">{FOUNDER_NAME.ar}</h1>
          <p className="text-[#8a5c12] text-sm sm:text-base font-semibold mb-4" dir="ltr">{FOUNDER_NAME.en}</p>
          <p className="text-slate-600 text-base max-w-2xl mx-auto leading-relaxed">
            مالك ومؤسس منصة «شرم بالعربي» (SHRM in Arabic) ومدرب SHRM — منصة تعليمية متخصّصة في تحضير المتخصّصين العرب لاجتياز امتحاني SHRM-CP و SHRM-SCP، بشرح عربي كامل ومحاكاة مطابقة للامتحان الرسمي،
            مع شهادة إكمال بعد اجتياز الامتحان النهائي.
          </p>
          <p className="mt-4">
            <Link to="/en/founder" dir="ltr" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0a1f56] hover:text-[#b0761a] transition-colors">
              English profile — Kamel Ismail Mohamed Elshikh <span aria-hidden="true">↗</span>
            </Link>
          </p>
        </div>

        {/* نبذة عن المؤسس */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 mb-6">
          <h2 className="font-heading text-[#0a1f56] font-bold text-lg mb-3 flex items-center gap-2">
            <Award className="w-5 h-5 text-[#b0761a]" /> من هو كامل إسماعيل محمد الشيخ؟
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-3">
            <b className="text-[#0a1f56]">كامل إسماعيل محمد الشيخ</b> (Kamel Ismail Mohamed Elshikh) هو مالك ومؤسس منصة «شرم بالعربي» ومدرب SHRM، ومختص في الموارد البشرية بخبرة عملية في إدارة الموارد البشرية والتطوير المؤسسي.
          </p>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-3">
            حاصل على اعتماد <b className="text-[#0a1f56]">SHRM-SCP</b>، و<b className="text-[#0a1f56]">OTHM Level 7 in HR</b>،
            و<b className="text-[#0a1f56]">CMI Level 7 in HR</b>، وماجستير إدارة الموارد البشرية من
            <b className="text-[#0a1f56]"> جامعة بورتسموث</b> بالمملكة المتحدة
            <b className="text-[#b0761a]"> بتقدير ممتاز (Distinction)</b>، وهو حالياً
            <b className="text-[#0a1f56]"> طالب دكتوراه في إحدى أفضل 100 جامعة في العالم</b>.
          </p>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-3">
            وهو مالك ومؤسس منصة جدارة للموارد البشرية (Jadara HR)، ومالك ومؤسس منصة جدارة للمحاسبة المالية (Jadara Finance)، ومؤلف سلسلة «الممارسة المهنية في إدارة الموارد البشرية» وسلسلة «القيادة الاستراتيجية وصناعة القرار في الموارد البشرية».
          </p>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            الجمع بين التأهيل الأكاديمي والاعتمادات المهنية الدولية والخبرة العملية ينعكس مباشرة على محتوى المنصة:
            شرح مبسّط، أمثلة عملية، وتدريب مكثّف على أسئلة السيناريو والحكم الموقفي.
          </p>
        </div>

        {/* المؤهلات والاعتمادات */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 mb-6">
          <h2 className="font-heading text-[#0a1f56] font-bold text-lg mb-4">المؤهلات والاعتمادات</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {FOUNDER_CREDENTIALS.map((c, i) => (
              <div key={i} className={`flex items-start gap-3 rounded-xl p-4 border border-slate-200 bg-[#f4f7fb] ${i === FOUNDER_CREDENTIALS.length - 1 ? "sm:col-span-2" : ""}`}>
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                  <c.icon className="w-5 h-5 text-[#b0761a]" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-heading font-bold text-[#0a1f56] text-sm sm:text-base" dir="auto">{c.title}</h3>
                  <p className="text-slate-600 text-xs mt-0.5 leading-relaxed">{c.sub}</p>
                  <p className="text-[#8a5c12] text-xs mt-1 font-medium">{c.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* المؤلفات */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 mb-6">
          <h2 className="font-heading text-[#0a1f56] font-bold text-lg mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#b0761a]" /> المؤلفات
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {FOUNDER_BOOKS.map((b) => (
              <div key={b.id} className="rounded-xl border border-slate-200 bg-[#f4f7fb] p-4">
                <p className="text-[#0a1f56] font-bold text-sm mb-2">{b.label}</p>
                <ul className="space-y-1.5">
                  {b.parts.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-slate-700 text-xs sm:text-sm leading-relaxed">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#b0761a] shrink-0" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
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

        {/* أنظمة جدارة */}
        <div className="rounded-2xl border border-[#C8941E]/35 bg-white p-5 sm:p-8 mb-6">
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
          <p className="text-center text-xs text-slate-500 mt-4">{FOUNDER_JADARA.sub}</p>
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
