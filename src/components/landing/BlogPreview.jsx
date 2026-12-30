import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Clock } from "lucide-react";
import { BLOG_POSTS } from "@/data/blogPosts";

export default function BlogPreview() {
  const featured = BLOG_POSTS.slice(0, 3);
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="flex items-end justify-between mb-8 sm:mb-10 flex-wrap gap-4">
        <div>
          <p className="text-[#b0761a] text-sm font-semibold mb-2">المدونة</p>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-[#0a1f56]">مقالات متميّزة في SHRM</h2>
        </div>
        <Link to="/blog" className="flex items-center gap-1 text-[#0a1f56] hover:text-[#b0761a] text-sm font-semibold">
          كل المقالات <ArrowLeft className="w-4 h-4" />
        </Link>
      </div>
      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
        {featured.map((post) => (
          <Link
            key={post.slug}
            to={`/blog/${post.slug}`}
            className="group rounded-2xl border border-slate-200 bg-white overflow-hidden hover:shadow-md hover:border-[#C8941E]/40 transition-all"
          >
            <div className="h-36 relative flex items-center justify-center" style={{ background: post.gradient }}>
              <span className="text-5xl opacity-90">{post.emoji}</span>
              <span className="absolute top-3 right-3 text-xs bg-black/30 text-white px-2 py-0.5 rounded">{post.category}</span>
            </div>
            <div className="p-5">
              <h3 className="font-heading text-base font-bold text-[#0a1f56] mb-2 leading-snug group-hover:text-[#b0761a] transition-colors">{post.title}</h3>
              <p className="text-slate-600 text-xs leading-relaxed line-clamp-3 mb-3">{post.excerpt}</p>
              <div className="flex items-center gap-1 text-slate-400 text-xs"><Clock className="w-3 h-3" /> {post.readTime}</div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
