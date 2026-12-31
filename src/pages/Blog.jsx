import React from "react";
import { Link } from "react-router-dom";
import { Clock, ArrowLeft, Home, BookOpen } from "lucide-react";
import SHRMLogo from "@/components/SHRMLogo";
import { BLOG_POSTS } from "@/data/blogPosts";
import { usePageSeo, SITE_URL, SITE_LD } from "@/lib/seo";

export default function Blog() {
  const categories = ["الكل", ...Array.from(new Set(BLOG_POSTS.map((p) => p.category)))];
  const [active, setActive] = React.useState("الكل");
  const filtered = active === "الكل" ? BLOG_POSTS : BLOG_POSTS.filter((p) => p.category === active);

  usePageSeo({
    title: "مدونة شرم بالعربي — مقالات ودلائل شهادة SHRM بالعربي",
    description: "مقالات ودلائل عربية للتحضير لامتحان SHRM-CP و SHRM-SCP: بنية الامتحان، الفرق بين SHRM-CP و SHRM-SCP، أسئلة السيناريو، استراتيجيات آخر 30 يوماً، والكفاءات الأساسية.",
    path: "/blog",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": "مدونة شرم بالعربي — مقالات ودلائل SHRM بالعربي",
      "url": `${SITE_URL}/blog`,
      "inLanguage": "ar",
      "isPartOf": { "@id": SITE_LD.website["@id"] },
      "mainEntity": {
        "@type": "ItemList",
        "itemListElement": BLOG_POSTS.map((p, i) => ({
          "@type": "ListItem",
          "position": i + 1,
          "item": {
            "@type": "BlogPosting",
            "headline": p.title,
            "description": p.excerpt,
            "url": `${SITE_URL}/blog/${p.slug}`,
            "datePublished": p.date,
            "inLanguage": "ar",
            "author": { "@id": SITE_LD.founder["@id"] },
          },
        })),
      },
    },
  });

  return (
    <div className="min-h-screen bg-[#f4f7fb] font-body text-slate-800 flex flex-col" dir="rtl">
      <header className="bg-white/95 border-b border-slate-200 sticky top-0 z-50 backdrop-blur">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-2 min-w-0">
            <SHRMLogo size={52} />
          </Link>
          <nav className="flex items-center gap-1 shrink-0">
            <Link to="/" className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 rounded-lg text-xs sm:text-sm whitespace-nowrap text-slate-600 hover:text-[#0a1f56] hover:bg-slate-50 font-medium">
              <Home className="w-4 h-4 hidden sm:block" /> الرئيسية
            </Link>
            <Link to="/verify" className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 rounded-lg text-xs sm:text-sm whitespace-nowrap text-slate-600 hover:text-[#0a1f56] hover:bg-slate-50 font-medium">
              التحقق من شهادة
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-16">
        <div className="text-center mb-10">
          <p className="inline-flex items-center gap-2 text-[#b0761a] text-sm font-semibold mb-2">
            <BookOpen className="w-4 h-4" /> مدونة شرم بالعربي
          </p>
          <h1 className="font-heading text-3xl md:text-5xl font-bold text-[#0a1f56] mb-3">مقالات ومعلومات SHRM</h1>
          <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed">
            أدلّة، استراتيجيات، وشروحات معمّقة تساعدك في رحلة التحضير لشهادة SHRM.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${
                active === cat
                  ? "bg-[#0a1f56] text-white border-[#0a1f56]"
                  : "bg-white text-slate-600 border-slate-200 hover:border-[#C8941E]/50 hover:text-[#0a1f56]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((post) => (
            <Link
              key={post.slug}
              to={`/blog/${post.slug}`}
              className="group rounded-2xl border border-slate-200 bg-white overflow-hidden hover:shadow-md hover:border-[#C8941E]/40 transition-all"
            >
              <div className="h-40 relative flex items-center justify-center" style={{ background: post.gradient }}>
                <span className="text-6xl opacity-90">{post.emoji}</span>
                <span className="absolute top-3 right-3 text-xs bg-black/30 text-white px-2 py-0.5 rounded">{post.category}</span>
              </div>
              <div className="p-6">
                <h3 className="font-heading text-base font-bold text-[#0a1f56] mb-2 leading-snug group-hover:text-[#b0761a] transition-colors">{post.title}</h3>
                <p className="text-slate-600 text-xs leading-relaxed line-clamp-3 mb-4">{post.excerpt}</p>
                <div className="flex items-center justify-between text-slate-400 text-xs">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {post.readTime}</span>
                  <span className="flex items-center gap-1 text-[#0a1f56] font-semibold">قراءة <ArrowLeft className="w-3 h-3" /></span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center px-4">
        <p className="text-slate-400 text-xs">© 2026 شرم بالعربي · SHRM in Arabic — جميع الحقوق محفوظة</p>
        <div className="mt-2 flex justify-center gap-4 text-xs">
          <Link to="/" className="text-slate-500 hover:text-[#b0761a]">الرئيسية</Link>
          <Link to="/courses" className="text-slate-500 hover:text-[#b0761a]">الدورات</Link>
          <Link to="/verify" className="text-slate-500 hover:text-[#b0761a]">التحقق من شهادة</Link>
        </div>
      </footer>
    </div>
  );
}
