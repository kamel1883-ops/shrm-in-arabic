import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { BookOpen, FileCheck, Lock, ArrowLeft, Play, Brain } from "lucide-react";
import SHRMLogo from "@/components/SHRMLogo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocalizedPrice, formatLocalizedPrice, COURSE_PRICES_SAR } from "@/utils/currency";
import { fetchPaidEnrollments, activeEnrollments, expiredEnrollments, SUBSCRIPTION_MONTHS } from "@/lib/enrollment";
import { usePageSeo, SITE_URL, SITE_LD } from "@/lib/seo";

// SHRM Learning System 2025 — Official Structure
const SHRM_BOOKS = [
  {
    key: "organization",
    color: "#F59E0B",
    label: "ORGANIZATION",
    labelAr: "التنظيم",
    topics: [
      "Structure of the HR Function",
      "Organizational Effectiveness & Development",
      "Workforce Management",
      "Employee & Labor Relations",
      "Technology Management",
    ],
  },
  {
    key: "people",
    color: "#F59E0B",
    label: "PEOPLE",
    labelAr: "الأفراد",
    topics: [
      "HR Strategy",
      "Talent Acquisition",
      "Employee Engagement & Retention",
      "Learning & Development",
      "Total Rewards",
    ],
  },
  {
    key: "workplace",
    color: "#F59E0B",
    label: "WORKPLACE",
    labelAr: "بيئة العمل",
    topics: [
      "Managing a Global Workforce",
      "Risk Management",
      "Corporate Social Responsibility",
      "U.S. Employment Law & Regulations",
    ],
  },
  {
    key: "competencies",
    color: "#F59E0B",
    label: "COMPETENCIES",
    labelAr: "الكفاءات",
    subGroups: [
      {
        label: "LEADERSHIP",
        topics: ["Leadership & Navigation", "Ethical Practice", "Inclusion & Diversity"],
      },
      {
        label: "INTERPERSONAL",
        topics: ["Relationship Management", "Communication", "Global Mindset"],
      },
      {
        label: "BUSINESS",
        topics: ["Business Acumen", "Consultation", "Analytical Aptitude"],
      },
    ],
  },
];

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("SHRM-CP");

  usePageSeo({
    title: "دورات التحضير لامتحان SHRM-CP و SHRM-SCP بالعربي",
    description: "دورات شرم بالعربي للتحضير لامتحانَي SHRM-CP و SHRM-SCP بالعربي: دورة شاملة بدروس فيديو وكتب علمية وفلاش كاردز، ومحاكاة امتحان كاملة بـ10 اختبارات (134 سؤالاً و220 دقيقة لكل اختبار) مع امتحان نهائي وشهادة إكمال.",
    path: "/courses",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": "دورات التحضير لامتحان SHRM-CP و SHRM-SCP بالعربي",
      "url": `${SITE_URL}/courses`,
      "inLanguage": "ar",
      "isPartOf": { "@id": SITE_LD.website["@id"] },
      "mainEntity": {
        "@type": "ItemList",
        "itemListElement": [
          { "@type": "Course", "name": "دورة تحضير SHRM-CP الشاملة بالعربي", "url": `${SITE_URL}/courses`, "provider": { "@id": SITE_LD.org["@id"] } },
          { "@type": "Course", "name": "محاكاة امتحان SHRM-CP بالعربي", "url": `${SITE_URL}/courses`, "provider": { "@id": SITE_LD.org["@id"] } },
          { "@type": "Course", "name": "دورة تحضير SHRM-SCP الشاملة بالعربي", "url": `${SITE_URL}/courses`, "provider": { "@id": SITE_LD.org["@id"] } },
          { "@type": "Course", "name": "محاكاة امتحان SHRM-SCP بالعربي", "url": `${SITE_URL}/courses`, "provider": { "@id": SITE_LD.org["@id"] } },
        ],
      },
    },
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const coursesData = await base44.entities.Course.filter({ is_active: true });
      setCourses(coursesData);
      try {
        const u = await base44.auth.me();
        setUser(u);
        if (u) {
          setEnrollments(await fetchPaidEnrollments(u));
        }
      } catch {}
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  }

  const activeEnr = activeEnrollments(enrollments);
  const expiredEnr = expiredEnrollments(enrollments);
  const isEnrolled = (courseId) => activeEnr.some(e => e.course_id === courseId);
  const isExpired = (courseId) => !isEnrolled(courseId) && expiredEnr.some(e => e.course_id === courseId);
  const filtered = courses.filter(c => c.certificate_type === activeTab);
  const mainCourse = filtered.find(c => c.course_type === "main");
  const examCourse = filtered.find(c => c.course_type === "exam_simulation");

  return (
    <div className="min-h-screen font-body bg-[#f4f7fb]" dir="rtl">

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-2 min-w-0">
            <SHRMLogo size={46} />
          </Link>
          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <Link to="/dashboard"><Button size="sm" variant="outline" className="border-slate-300 text-slate-700 hover:bg-slate-50">لوحتي</Button></Link>
            ) : (
              <>
                <Link to="/login"><Button variant="ghost" size="sm" className="text-slate-600 hover:text-slate-900">دخول</Button></Link>
                <Link to="/register"><Button size="sm" className="bg-[#0a1f56] hover:bg-[#12306f] text-white">سجّل الآن</Button></Link>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8 sm:py-12">

        {/* Hero */}
        <div className="text-center mb-8 sm:mb-12">
          <p className="text-[#1a4fa0] font-medium text-sm mb-2">SHRM-CP® / SHRM-SCP® Exam Preparation</p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 mb-1">الدورات التعليمية</h1>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold mb-4 text-[#b0761a]">SHRM-CP / SHRM-SCP</h1>
          <p className="text-slate-500 text-sm">نظام تعليمي مستوحى من الكتب الرسمية لـ SHRM</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex justify-center mb-8 sm:mb-10">
          <div className="bg-white border border-slate-200 rounded-xl p-1 flex gap-1 shadow-sm">
            {["SHRM-CP", "SHRM-SCP"].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 sm:px-8 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === tab ? "bg-[#0a1f56] text-white" : "text-slate-500 hover:text-slate-900"}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-slate-200 border-t-[#0a1f56] rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* Course Cards */}
            <div className="grid md:grid-cols-2 gap-6 mb-14">
              <CourseCard course={mainCourse} enrolled={isEnrolled(mainCourse?.id)} expired={isExpired(mainCourse?.id)} user={user} type="main" certType={activeTab} />
              <CourseCard course={examCourse} enrolled={isEnrolled(examCourse?.id)} expired={isExpired(examCourse?.id)} user={user} type="exam_simulation" certType={activeTab} />
            </div>

            {/* SHRM Books Section */}
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-8">
                <div className="h-px flex-1 bg-slate-200" />
                <div className="text-center">
                  <p className="text-[#1a4fa0] text-xs font-medium mb-0.5">SHRM Learning System 2025</p>
                  <h2 className="text-slate-900 font-heading font-bold text-xl">هيكل المحتوى الدراسي الرسمي</h2>
                </div>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                {SHRM_BOOKS.map((book) => (
                  <BookCard key={book.key} book={book} />
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function BookCard({ book }) {
  return (
    <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white">
      <div className="p-5 pb-3 bg-[#0a1f56] text-white">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <SHRMLogo size={30} showText={false} />
            <div>
              <p className="text-white/70 text-[11px] leading-none">BETTER WORKPLACES</p>
              <p className="text-white/70 text-[11px] leading-none mt-0.5">BETTER WORLD™</p>
            </div>
          </div>
          <span className="text-amber-300 font-bold text-lg">SHRM</span>
        </div>
        <p className="text-blue-200 text-xs font-medium mb-0.5">SHRM-CP® / SHRM-SCP®</p>
        <p className="text-blue-200 text-xs mb-2">Exam Preparation</p>
        <p className="text-white font-bold text-2xl leading-tight">Learning System · <span className="text-amber-300">{book.labelAr}</span></p>
      </div>

      {/* Bottom: Topics */}
      <div className="px-5 pb-6 pt-4">
        <p className="font-bold text-sm mb-3 text-[#b0761a]">{book.label}</p>

        {book.subGroups ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {book.subGroups.map(sg => (
              <div key={sg.label}>
                <div className="inline-block px-2 py-0.5 rounded text-[11px] font-bold mb-2 bg-[#0a1f56]/5 text-[#0a1f56] border border-[#0a1f56]/10">
                  {sg.label}
                </div>
                {sg.topics.map(t => (
                  <p key={t} className="text-slate-600 text-xs leading-relaxed">{t}</p>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-1">
            {book.topics.map(t => (
              <p key={t} className="text-slate-600 text-xs leading-relaxed">{t}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CourseCard({ course, enrolled, expired, user, type, certType }) {
  const isMain = type === "main";
  const { currency } = useLocalizedPrice();
  const sarAmount = COURSE_PRICES_SAR[certType][isMain ? "main" : "simulation"];
  const priceInfo = formatLocalizedPrice(sarAmount, currency);
  const defaults = {
    title: isMain ? `دورة ${certType} الشاملة` : `محاكاة امتحان ${certType}`,
    description: isMain
      ? "محتوى تعليمي متكامل بالعربية: 10 دروس فيديو بشرح صوتي وصور وبيانات، كتب علمية في 5 أجزاء، اختبارات لكل وحدة، فلاش كاردز، و10 امتحانات محاكاة كاملة مع امتحان نهائي وشهادة إكمال"
      : "10 اختبارات محاكاة كاملة للامتحان الرسمي، كل اختبار 134 سؤالاً (80 معرفياً + 54 ظرفياً) و220 دقيقة على قسمين، مع تحليل الأداء حسب المجال ونوع السؤال، والامتحان العاشر امتحان نهائي بشهادة إكمال",
  };
  const c = course || defaults;

  const headerBg = isMain ? "bg-[#0a1f56]" : "bg-[#3b1d6e]";

  return (
    <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white flex flex-col">
      <div className={`p-5 text-white ${headerBg}`}>
        <div className="flex items-center justify-between mb-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
            {isMain ? <BookOpen className="w-5 h-5 text-white" /> : <FileCheck className="w-5 h-5 text-white" />}
          </div>
          <Badge className="bg-white/10 text-white border-0 text-xs hover:bg-white/10">{isMain ? "دورة تعليمية" : "محاكاة امتحان"}</Badge>
        </div>
        <h3 className="font-heading text-xl font-bold text-white mb-1">{c.title}</h3>
        <p className="text-blue-100/80 text-sm leading-relaxed">{c.description}</p>
      </div>

      <div className="p-5 flex flex-col flex-1">
        {isMain ? (
          <div className="grid grid-cols-3 gap-2 mb-5 text-center">
            {[
              { icon: Play, label: "فيديو", val: 10 },
              { icon: Brain, label: "فلاش كارد", val: "100+" },
              { icon: FileCheck, label: "اختبار", val: 10 },
            ].map(item => (
              <div key={item.label} className="rounded-xl py-3 px-2 border border-slate-200 bg-slate-50">
                <item.icon className="w-4 h-4 text-[#0a1f56] mx-auto mb-1" />
                <div className="text-base font-bold text-slate-900">{item.val}</div>
                <div className="text-xs text-slate-500">{item.label}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 mb-5 text-center">
            {[
              { label: "اختبارات", val: "10" },
              { label: "سؤال/اختبار", val: "134" },
              { label: "دقيقة/اختبار", val: "220" },
            ].map(item => (
              <div key={item.label} className="rounded-xl py-3 px-2 border border-slate-200 bg-slate-50">
                <div className="text-base font-bold text-slate-900">{item.val}</div>
                <div className="text-xs text-slate-500">{item.label}</div>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-baseline justify-between mb-4">
          <span className="text-2xl font-bold text-[#b0761a]">{priceInfo.full}</span>
          <span className="text-xs text-slate-500">اشتراك {SUBSCRIPTION_MONTHS} شهراً</span>
        </div>

        <div className="mt-auto">
          {expired && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-3">
              انتهى اشتراكك في هذه الدورة — جدّد للوصول من جديد.
            </p>
          )}
          {enrolled ? (
            <Link to={course?.id ? (type === "exam_simulation" ? `/exam/${course.id}` : `/course/${course.id}`) : "#"}>
              <Button className={`w-full text-white font-semibold ${headerBg} hover:opacity-90`}>
                متابعة التعلم <ArrowLeft className="w-4 h-4 mr-2" />
              </Button>
            </Link>
          ) : !user ? (
            <Link to="/register">
              <Button className={`w-full text-white font-semibold ${headerBg} hover:opacity-90`}>
                <Lock className="w-4 h-4 ml-2" /> سجّل للاشتراك
              </Button>
            </Link>
          ) : course?.id ? (
            <Link to={`/checkout/${course.id}`}>
              <Button className={`w-full text-white font-semibold ${headerBg} hover:opacity-90`}>
                {expired ? `جدّد الاشتراك — ${priceInfo.full}` : `اشترك الآن — ${priceInfo.full}`}
              </Button>
            </Link>
          ) : (
            <Button disabled className="w-full bg-slate-100 text-slate-400">قريباً</Button>
          )}
        </div>
      </div>
    </div>
  );
}
