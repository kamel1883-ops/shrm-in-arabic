import React from "react";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { Clock, ArrowRight, ArrowLeft, Home } from "lucide-react";
import SHRMLogo from "@/components/SHRMLogo";
import { Button } from "@/components/ui/button";
import { getPostBySlug, BLOG_POSTS } from "@/data/blogPosts";
import { usePageSeo, SITE_URL, SITE_LD } from "@/lib/seo";

export default function BlogPost() {
  const { slug } = useParams();
  const post = getPostBySlug(slug);

  usePageSeo({
    title: post?.title,
    description: post?.excerpt,
    path: `/blog/${slug}`,
    type: "article",
    jsonLd: post
      ? {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          "headline": post.title,
          "description": post.excerpt,
          "datePublished": post.date,
          "inLanguage": "ar",
          "articleSection": post.category,
          "keywords": post.tags.join(", "),
          "author": { "@id": SITE_LD.founder["@id"] },
          "publisher": { "@id": SITE_LD.org["@id"] },
          "url": `${SITE_URL}/blog/${post.slug}`,
          "mainEntityOfPage": { "@type": "WebPage", "@id": `${SITE_URL}/blog/${post.slug}` },
        }
      : undefined,
  });

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f7fb] font-body px-4" dir="rtl">
        <div className="text-center bg-white rounded-2xl border border-slate-200 shadow-sm p-8 max-w-md w-full">
          <p className="text-[#0a1f56] font-heading text-xl font-bold mb-4">المقال غير موجود</p>
          <Link to="/blog">
            <Button className="bg-[#0a1f56] hover:bg-[#12306f] text-white font-semibold">العودة للمدونة</Button>
          </Link>
        </div>
      </div>
    );
  }

  const related = BLOG_POSTS.filter((p) => p.slug !== slug).slice(0, 2);

  return (
    <div className="min-h-screen bg-[#f4f7fb] font-body text-slate-800 flex flex-col" dir="rtl">
      <header className="bg-white/95 border-b border-slate-200 sticky top-0 z-50 backdrop-blur">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-2 min-w-0">
            <SHRMLogo size={52} />
          </Link>
          <div className="flex items-center gap-1">
            <Link to="/" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-slate-600 hover:text-[#0a1f56] hover:bg-slate-50 font-medium">
              <Home className="w-4 h-4" /> الرئيسية
            </Link>
            <Link to="/blog" className="px-3 py-2 rounded-lg text-sm text-[#0a1f56] bg-[#0a1f56]/5 font-semibold">
              كل المقالات
            </Link>
          </div>
        </div>
      </header>

      {/* الغلاف */}
      <div className="relative h-48 md:h-64 flex items-center justify-center" style={{ background: post.gradient }}>
        <span className="text-7xl md:text-8xl opacity-90">{post.emoji}</span>
      </div>

      <article className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <Link to="/blog" className="inline-flex items-center gap-1 text-[#0a1f56] hover:text-[#b0761a] text-sm font-semibold mb-5">
          <ArrowRight className="w-4 h-4" /> العودة للمدونة
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-8">
          <span className="inline-block text-xs px-3 py-1 rounded-full mb-3 font-medium" style={{ background: "rgba(200,148,30,0.1)", border: "1px solid rgba(200,148,30,0.35)", color: "#8a5c12" }}>
            {post.category}
          </span>
          <h1 className="font-heading text-2xl sm:text-4xl font-bold text-[#0a1f56] mb-4 leading-tight">{post.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-slate-500 text-sm mb-7 pb-5 border-b border-slate-200">
            <span>بقلم كامل إسماعيل</span>
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {post.readTime}</span>
          </div>

          <div className="prose max-w-none text-slate-700 leading-relaxed
            [&_h2]:text-[#0a1f56] [&_h2]:font-heading [&_h2]:font-bold [&_h2]:text-2xl [&_h2]:mt-8 [&_h2]:mb-4
            [&_h3]:text-[#b0761a] [&_h3]:font-heading [&_h3]:font-bold [&_h3]:text-lg [&_h3]:mt-6 [&_h3]:mb-3
            [&_p]:my-4 [&_p]:text-slate-600 [&_strong]:text-[#0a1f56]
            [&_ul]:my-4 [&_ul]:text-slate-600 [&_ul]:list-disc [&_ul]:pr-5 [&_li]:my-1
            [&_ol]:my-4 [&_ol]:text-slate-600 [&_ol]:list-decimal [&_ol]:pr-5
            [&_table]:w-full [&_table]:my-5 [&_table]:border [&_table]:border-slate-200 [&_table]:rounded-lg [&_table]:overflow-hidden
            [&_th]:bg-slate-50 [&_th]:p-3 [&_th]:text-right [&_th]:text-[#0a1f56] [&_th]:font-semibold [&_th]:border-b [&_th]:border-slate-200
            [&_td]:p-3 [&_td]:text-right [&_td]:text-slate-600 [&_td]:border-t [&_td]:border-slate-100
            [&_blockquote]:border-r-4 [&_blockquote]:border-[#C8941E] [&_blockquote]:bg-[#fdf8ec] [&_blockquote]:py-2 [&_blockquote]:pr-4 [&_blockquote]:rounded-l-lg [&_blockquote]:text-slate-700 [&_blockquote]:my-5">
            <ReactMarkdown>{post.content}</ReactMarkdown>
          </div>

          <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-slate-200">
            {post.tags.map((tag) => (
              <span key={tag} className="text-xs px-3 py-1 rounded-full bg-[#f4f7fb] text-slate-600 border border-slate-200">#{tag}</span>
            ))}
          </div>
        </div>

        <div className="mt-10">
          <h3 className="font-heading text-lg font-bold text-[#0a1f56] mb-4">مقالات ذات صلة</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {related.map((p) => (
              <Link
                key={p.slug}
                to={`/blog/${p.slug}`}
                className="group rounded-xl border border-slate-200 bg-white overflow-hidden hover:shadow-md hover:border-[#C8941E]/40 transition-all"
              >
                <div className="h-20 flex items-center justify-center" style={{ background: p.gradient }}>
                  <span className="text-3xl opacity-90">{p.emoji}</span>
                </div>
                <div className="p-4">
                  <p className="font-medium text-[#0a1f56] text-sm leading-snug group-hover:text-[#b0761a] transition-colors">{p.title}</p>
                  <p className="text-slate-400 text-xs mt-1 flex items-center gap-1"><Clock className="w-3 h-3" /> {p.readTime} <ArrowLeft className="w-3 h-3 mr-auto" /></p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </article>

      <footer className="border-t border-slate-200 bg-white py-5 text-center px-4">
        <p className="text-slate-400 text-xs">© 2026 شرم بالعربي · SHRM in Arabic — جميع الحقوق محفوظة</p>
      </footer>
    </div>
  );
}
