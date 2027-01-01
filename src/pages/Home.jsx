import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import SHRMLogo from "@/components/SHRMLogo";
import Hero from "@/components/landing/Hero";
import HomeCourses from "@/components/HomeCourses";
import AboutPlatform from "@/components/landing/AboutPlatform";
import Features from "@/components/landing/Features";
import CertificateShowcase from "@/components/landing/CertificateShowcase";
import LearningSystem from "@/components/landing/LearningSystem";
import AboutInstructor from "@/components/landing/AboutInstructor";
import Systems from "@/components/landing/Systems";
import HowItWorks from "@/components/landing/HowItWorks";
import AuthoredBooks from "@/components/landing/AuthoredBooks";
import BlogPreview from "@/components/landing/BlogPreview";
import Testimonials from "@/components/landing/Testimonials";
import Faq from "@/components/landing/Faq";
import ContactRegional from "@/components/landing/ContactRegional";
import CTA from "@/components/landing/CTA";
import Footer from "@/components/landing/Footer";
import { usePageSeo } from "@/lib/seo";

const NAV_LINKS = [
  { to: "/courses", label: "الدورات" },
  { to: "/instructor-about", label: "عن المدرب" },
  { to: "/blog", label: "المدونة" },
];

// روابط القائمة على الجوال (تجمع صفحات الموقع وأقسام الصفحة الرئيسية)
const MOBILE_LINKS = [
  { to: "/courses", label: "الدورات" },
  { to: "/instructor-about", label: "عن المدرب" },
  { href: "#about-platform", label: "عن المنصة" },
  { href: "#certificate", label: "شهادة الإكمال" },
  { to: "/verify", label: "التحقق من شهادة" },
  { href: "#books", label: "المؤلفات" },
  { href: "#contact", label: "تواصل معنا" },
  { to: "/blog", label: "المدونة" },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  usePageSeo({ path: "/" });
  return (
    <div className="min-h-screen bg-[#f4f7fb] font-body text-slate-800" dir="rtl">
      <header className="bg-white/95 border-b border-slate-200 sticky top-0 z-50 backdrop-blur">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-2 min-w-0">
            <SHRMLogo size={52} />
          </Link>
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="px-3 py-2 rounded-lg text-sm text-slate-600 hover:text-[#0a1f56] hover:bg-slate-50 font-medium transition-colors"
              >
                {l.label}
              </Link>
            ))}
            <a href="#about-platform" className="px-3 py-2 rounded-lg text-sm text-slate-600 hover:text-[#0a1f56] hover:bg-slate-50 font-medium transition-colors">
              عن المنصة
            </a>
            <a href="#certificate" className="px-3 py-2 rounded-lg text-sm text-slate-600 hover:text-[#0a1f56] hover:bg-slate-50 font-medium transition-colors">
              شهادة الإكمال
            </a>
            <Link to="/verify" className="px-3 py-2 rounded-lg text-sm text-slate-600 hover:text-[#0a1f56] hover:bg-slate-50 font-medium transition-colors">
              التحقق من شهادة
            </Link>
            <a href="#books" className="px-3 py-2 rounded-lg text-sm text-slate-600 hover:text-[#0a1f56] hover:bg-slate-50 font-medium transition-colors">
              المؤلفات
            </a>
            <a href="#contact" className="px-3 py-2 rounded-lg text-sm text-slate-600 hover:text-[#0a1f56] hover:bg-slate-50 font-medium transition-colors">
              تواصل معنا
            </a>
          </nav>
          <div className="flex items-center gap-2 shrink-0">
            <Link to="/login">
              <Button size="sm" variant="outline" className="border-slate-300 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm">
                دخول
              </Button>
            </Link>
            <Link to="/register">
              <Button size="sm" className="bg-[#0a1f56] hover:bg-[#12306f] text-white font-semibold text-xs sm:text-sm">
                سجّل الآن
              </Button>
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-[#0a1f56] hover:bg-slate-50"
              aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="lg:hidden border-t border-slate-200 bg-white">
            <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2 flex flex-col">
              {MOBILE_LINKS.map((l) =>
                l.href ? (
                  <a
                    key={l.label}
                    href={l.href}
                    onClick={() => setMenuOpen(false)}
                    className="px-3 py-3 rounded-lg text-sm text-slate-700 hover:text-[#0a1f56] hover:bg-slate-50 font-medium"
                  >
                    {l.label}
                  </a>
                ) : (
                  <Link
                    key={l.label}
                    to={l.to}
                    onClick={() => setMenuOpen(false)}
                    className="px-3 py-3 rounded-lg text-sm text-slate-700 hover:text-[#0a1f56] hover:bg-slate-50 font-medium"
                  >
                    {l.label}
                  </Link>
                )
              )}
            </div>
          </nav>
        )}
      </header>

      <Hero />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-2 sm:-mt-4">
        <HomeCourses />
      </div>

      <AboutPlatform />
      <Features />
      <CertificateShowcase />
      <LearningSystem />
      <AboutInstructor />
      <Systems />
      <HowItWorks />
      <AuthoredBooks />
      <BlogPreview />
      <Testimonials />
      <Faq />
      <ContactRegional />
      <CTA />
      <Footer />
    </div>
  );
}
