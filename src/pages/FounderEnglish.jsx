import React from "react";
import { Link } from "react-router-dom";
import { Award, BadgeCheck, GraduationCap, Building2, BookOpen, ExternalLink } from "lucide-react";
import SHRMLogo from "@/components/SHRMLogo";
import { FOUNDER_NAME, FOUNDER_PLATFORMS, FOUNDER_BOOKS } from "@/data/founder";
import { usePageSeo, SITE_URL, SITE_LD } from "@/lib/seo";

const CREDENTIALS = [
  { icon: Award, title: "SHRM-SCP", sub: "SHRM Senior Certified Professional — advanced HR credential from SHRM.", note: "" },
  { icon: BadgeCheck, title: "OTHM Level 7 in HR", sub: "OTHM — Level 7 qualification in Human Resources.", note: "Internationally recognized" },
  { icon: BadgeCheck, title: "CMI Level 7 in HR", sub: "Chartered Management Institute — Level 7 in Human Resources.", note: "Advanced leadership qualification" },
  { icon: GraduationCap, title: "Master's in Human Resource Management", sub: "University of Portsmouth — United Kingdom.", note: "Distinction" },
  { icon: GraduationCap, title: "PhD candidate", sub: "At a top-100 university worldwide.", note: "Current" },
];

const PLATFORM_ICONS = { shrm: BookOpen, "jadara-hr": Building2, "jadara-finance": Building2 };

export default function FounderEnglish() {
  usePageSeo({
    title: `Kamel Ismail Mohamed Elshikh — Founder of SHRM in Arabic, Jadara HR and Jadara Finance | شرم بالعربي`,
    description: "Kamel Ismail Mohamed Elshikh (كامل إسماعيل محمد الشيخ) is the founder and owner of SHRM in Arabic (شرم بالعربي), founder and owner of Jadara HR (جدارة للموارد البشرية) and Jadara Finance (جدارة للمحاسبة المالية). He holds a Master's in Human Resource Management from the University of Portsmouth with Distinction, SHRM-SCP, OTHM Level 7 in HR and CMI Level 7 in HR, and he is the author of two HR book series.",
    path: "/en/founder",
    type: "profile",
    lang: "en",
    alternates: [
      { hreflang: "en", href: `${SITE_URL}/en/founder` },
      { hreflang: "ar", href: `${SITE_URL}/instructor-about` },
      { hreflang: "ar-SA", href: `${SITE_URL}/instructor-about` },
      { hreflang: "x-default", href: `${SITE_URL}/instructor-about` },
    ],
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/en/founder#page`,
      "url": `${SITE_URL}/en/founder`,
      "name": "Kamel Ismail Mohamed Elshikh — Founder of SHRM in Arabic, Jadara HR and Jadara Finance",
      "inLanguage": "en",
      "isPartOf": { "@id": SITE_LD.website["@id"] },
      "mainEntity": {
        "@type": "Person",
        "@id": SITE_LD.founder["@id"],
        "name": FOUNDER_NAME.en,
        "alternateName": [FOUNDER_NAME.ar, ...FOUNDER_NAME.alternateNames],
        "url": `${SITE_URL}/en/founder`,
        "jobTitle": "Founder and owner of SHRM in Arabic, founder and owner of Jadara HR and Jadara Finance, SHRM trainer",
        "description": "Kamel Ismail Mohamed Elshikh (كامل إسماعيل محمد الشيخ) is the founder and owner of SHRM in Arabic (شرم بالعربي), founder and owner of Jadara HR (جدارة للموارد البشرية) and Jadara Finance (جدارة للمحاسبة المالية). He holds a Master's in Human Resource Management from the University of Portsmouth (Distinction), SHRM-SCP, OTHM Level 7 in HR and CMI Level 7 in HR, and he is the author of two Human Resource Management book series.",
        "worksFor": { "@id": SITE_LD.org["@id"] },
        "owns": [
          { "@id": SITE_LD.org["@id"] },
          { "@id": "https://jadara-hr.com/#org" },
          { "@id": "https://www.jadara-finance.com/#org" },
        ],
        "alumniOf": { "@type": "CollegeOrUniversity", "name": "University of Portsmouth", "alternateName": "جامعة بورتسموث" },
        "hasCredential": [
          { "@type": "EducationalOccupationalCredential", "credentialCategory": "certification", "name": "SHRM-SCP" },
          { "@type": "EducationalOccupationalCredential", "credentialCategory": "certification", "name": "OTHM Level 7 in HR" },
          { "@type": "EducationalOccupationalCredential", "credentialCategory": "certification", "name": "CMI Level 7 in HR" },
          { "@type": "EducationalOccupationalCredential", "credentialCategory": "degree", "name": "Master's in Human Resource Management — University of Portsmouth" },
        ],
        "knowsAbout": ["Human Resource Management", "SHRM-CP", "SHRM-SCP", "Strategic Leadership", "HR Analytics", "Accounting Systems"],
      },
    },
  });

  return (
    <div className="min-h-screen bg-[#f4f7fb] font-body text-slate-800" dir="ltr" lang="en">
      <header className="bg-white/95 border-b border-slate-200 sticky top-0 z-40 backdrop-blur">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-3"><SHRMLogo size={48} /></Link>
          <Link to="/" className="text-sm text-slate-600 hover:text-[#0a1f56] font-medium">SHRM in Arabic — Home</Link>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-10 sm:py-12">
        <div className="text-center mb-10">
          <p className="text-[#b0761a] text-sm font-semibold mb-2">Founder &amp; Instructor</p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold mb-2 text-[#0a1f56]">{FOUNDER_NAME.en}</h1>
          <p className="text-[#8a5c12] text-base font-semibold mb-4" dir="rtl" lang="ar">{FOUNDER_NAME.ar}</p>
          <p className="text-slate-600 text-base max-w-2xl mx-auto leading-relaxed">
            Founder and owner of <b className="text-[#0a1f56]">SHRM in Arabic</b> (شرم بالعربي), an Arabic educational platform for
            SHRM-CP and SHRM-SCP exam preparation; founder and owner of <b className="text-[#0a1f56]">Jadara HR</b> and{" "}
            <b className="text-[#0a1f56]">Jadara Finance</b>; SHRM trainer.
          </p>
        </div>

        {/* Who is */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 mb-6">
          <h2 className="font-heading text-[#0a1f56] font-bold text-lg mb-3 flex items-center gap-2">
            <Award className="w-5 h-5 text-[#b0761a]" /> Who is Kamel Ismail Mohamed Elshikh?
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-3">
            <b className="text-[#0a1f56]">Kamel Ismail Mohamed Elshikh</b> (Arabic: كامل إسماعيل محمد الشيخ) is a Human Resource
            Management specialist, an SHRM trainer, and the founder and owner of the educational platform{" "}
            <b className="text-[#0a1f56]">SHRM in Arabic</b> (شرم بالعربي), which prepares Arabic-speaking professionals for the
            SHRM-CP and SHRM-SCP exams.
          </p>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-3">
            He is also the founder and owner of <b className="text-[#0a1f56]">Jadara HR</b> (جدارة للموارد البشرية), an integrated
            human resource management system, and the founder and owner of <b className="text-[#0a1f56]">Jadara Finance</b>{" "}
            (جدارة للمحاسبة المالية), an integrated accounting system for businesses and accounting firms.
          </p>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-3">
            He holds a <b className="text-[#0a1f56]">Master&apos;s degree in Human Resource Management from the University of
            Portsmouth</b>, United Kingdom, with <b className="text-[#b0761a]">Distinction</b>; the <b className="text-[#0a1f56]">SHRM-SCP</b>,{" "}
            <b className="text-[#0a1f56]">OTHM Level 7 in HR</b> and <b className="text-[#0a1f56]">CMI Level 7 in HR</b> credentials;
            and he is currently a <b className="text-[#0a1f56]">PhD candidate</b> at a top-100 university worldwide.
          </p>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            He is the author of two book series in Human Resource Management:{" "}
            <b className="text-[#0a1f56]">Professional Practice in Human Resource Management</b> (4 books) and{" "}
            <b className="text-[#0a1f56]">Strategic Leadership and Decision-Making in Human Resources</b> (5 books).
          </p>
          <p className="mt-4">
            <Link to="/instructor-about" dir="rtl" lang="ar" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0a1f56] hover:text-[#b0761a] transition-colors">
              الملف التعريفي بالعربية — كامل إسماعيل محمد الشيخ <span aria-hidden="true">↗</span>
            </Link>
          </p>
        </div>

        {/* Platforms */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 mb-6">
          <h2 className="font-heading text-[#0a1f56] font-bold text-lg mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#b0761a]" /> Platforms he founded and owns
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {FOUNDER_PLATFORMS.map((p) => {
              const Icon = PLATFORM_ICONS[p.id] || Building2;
              return (
                <div key={p.id} className="rounded-xl border border-slate-200 bg-[#f4f7fb] p-4 flex flex-col">
                  <div className="w-10 h-10 rounded-xl bg-[#0a1f56] flex items-center justify-center mb-3">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-[11px] font-bold text-[#b0761a] uppercase tracking-wide mb-1">{p.roleEn}</p>
                  <h3 className="font-heading font-bold text-[#0a1f56] text-base leading-snug">{p.nameEn}</h3>
                  <p className="text-slate-500 text-xs mt-0.5 mb-2" dir="rtl" lang="ar">{p.nameAr}</p>
                  <p className="text-slate-600 text-xs leading-relaxed mb-4 flex-1">{p.desc}</p>
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg font-bold text-white text-xs bg-[#0a1f56] hover:bg-[#12306f] transition-colors">
                    Visit {p.nameEn} <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              );
            })}
          </div>
        </div>

        {/* Credentials */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 mb-6">
          <h2 className="font-heading text-[#0a1f56] font-bold text-lg mb-4">Education and credentials</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {CREDENTIALS.map((c, i) => (
              <div key={i} className={`flex items-start gap-3 rounded-xl p-4 border border-slate-200 bg-[#f4f7fb] ${i === CREDENTIALS.length - 1 ? "sm:col-span-2" : ""}`}>
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                  <c.icon className="w-5 h-5 text-[#b0761a]" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-heading font-bold text-[#0a1f56] text-sm sm:text-base">{c.title}</h3>
                  <p className="text-slate-600 text-xs mt-0.5 leading-relaxed">{c.sub}</p>
                  {c.note && <p className="text-[#8a5c12] text-xs mt-1 font-medium">{c.note}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Books */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 mb-6">
          <h2 className="font-heading text-[#0a1f56] font-bold text-lg mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#b0761a]" /> Books by Kamel Ismail Mohamed Elshikh
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {FOUNDER_BOOKS.map((b) => (
              <div key={b.id} className="rounded-xl border border-slate-200 bg-[#f4f7fb] p-4">
                <p className="text-[#0a1f56] font-bold text-sm mb-1">{b.labelEn}</p>
                <p className="text-[#8a5c12] text-xs font-medium mb-3" dir="rtl" lang="ar">{b.label}</p>
                <ul className="space-y-2">
                  {b.partsEn.map((p, i) => (
                    <li key={p} className="flex items-start gap-2 text-slate-700 text-xs sm:text-sm leading-relaxed">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#b0761a] shrink-0" />
                      <span>
                        {p}
                        <span className="block text-slate-500 text-[11px]" dir="rtl" lang="ar">{b.parts[i]}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0a1f56] hover:bg-[#12306f] text-white font-bold text-sm transition-colors">
            SHRM in Arabic — Home
          </Link>
        </div>
      </div>
    </div>
  );
}
