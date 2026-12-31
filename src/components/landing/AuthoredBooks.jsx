import React, { useState } from "react";
import { BookMarked, Lock, X, ChevronRight, ChevronLeft, Mail, FileText } from "lucide-react";
import { AUTHORED_SERIES, AUTHORED_BOOKS } from "@/data/authoredBooks";
import { CONTACT_EMAIL } from "@/data/brand";

/**
 * قسم «المؤلفات» في صفحة الهبوط:
 *  - يعرض لكل كتاب عيّنة مجانية تشمل الغلاف وصفحات المحتويات كاملة (صور PDF الأصلية).
 *  - بقية صفحات الكتاب محجوبة، ويظهر للزائر «لطلب الكتب تواصل مع الإدارة».
 *  - بريد الإدارة يظهر تلقائياً عند تعبئة CONTACT_EMAIL في src/data/brand.js.
 */
export default function AuthoredBooks() {
  const [active, setActive] = useState(null);
  const [pageIdx, setPageIdx] = useState(0);
  const books = AUTHORED_BOOKS || [];
  const series = AUTHORED_SERIES || [];

  function openBook(book) {
    setActive(book);
    setPageIdx(0);
  }

  const pages = active?.pages || [];
  const page = pages[pageIdx];
  const atEnd = pageIdx >= pages.length;

  return (
    <section id="books" className="border-y border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="text-center mb-10">
          <p className="inline-flex items-center gap-2 text-[#b0761a] text-sm font-semibold mb-2">
            <BookMarked className="w-4 h-4" /> المؤلفات
          </p>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-[#0a1f56] mb-3">كتب ومؤلفات المؤلف</h2>
          <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed">
            لكل كتاب عيّنة مجانية تشمل الغلاف وصفحات المحتويات كاملة، وبقية الصفحات محجوبة.
            <br className="hidden sm:block" />
            لطلب الكتاب كاملاً تواصل مع الإدارة.
          </p>
        </div>

        {books.length === 0 ? (
          <div className="max-w-2xl mx-auto rounded-2xl border border-dashed border-slate-300 bg-[#f4f7fb] p-8 sm:p-10 text-center">
            <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mx-auto mb-4">
              <FileText className="w-6 h-6 text-[#0a1f56]" />
            </div>
            <h3 className="font-heading font-bold text-lg text-[#0a1f56] mb-2">المؤلفات قريباً</h3>
            <p className="text-slate-600 text-sm leading-relaxed mb-1">
              ستُعرض هنا الكتب والمؤلفات مع نموذج من كل كتاب يغطي الغلاف وصفحات المحتويات كاملة، ثم تُحجب بقية الصفحات.
            </p>
            <p className="text-slate-500 text-xs">لطلب أي كتاب: تواصل مع الإدارة.</p>
            {CONTACT_EMAIL && (
              <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("طلب كتاب")}`} className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-xl bg-[#0a1f56] hover:bg-[#12306f] text-white text-sm font-semibold">
                <Mail className="w-4 h-4" /> {CONTACT_EMAIL}
              </a>
            )}
          </div>
        ) : (
          series.map((s) => (
            <div key={s.id} className="mb-10 last:mb-0">
              <div className="text-center mb-5">
                <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#0a1f56]">{s.title}</h3>
                {s.note && <p className="text-slate-500 text-xs sm:text-sm mt-1">{s.note}</p>}
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {s.books.map((b) => (
                  <div key={b.id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col hover:shadow-md transition-all">
                    <div className="aspect-[3/4] bg-[#f4f7fb] border-b border-slate-200 overflow-hidden">
                      {(b.cover || b.pages?.[0]) ? (
                        <img src={b.cover || b.pages[0]} alt={`غلاف كتاب ${b.title}`} className="w-full h-full object-cover" loading="lazy" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><BookMarked className="w-10 h-10 text-slate-300" /></div>
                      )}
                    </div>
                    <div className="p-4 flex flex-col flex-1">
                      {b.order && <span className="text-[11px] font-bold text-[#b0761a]">{b.order}</span>}
                      <h3 className="font-heading font-bold text-[#0a1f56] text-base leading-snug mt-1 mb-1">{b.title}</h3>
                      {b.subtitle && <p className="text-slate-600 text-xs leading-relaxed mb-4 flex-1">{b.subtitle}</p>}
                      <button
                        onClick={() => openBook(b)}
                        disabled={!b.pages?.length}
                        className="w-full py-2.5 rounded-xl text-sm font-semibold bg-[#0a1f56] hover:bg-[#12306f] disabled:bg-slate-200 disabled:text-slate-400 text-white transition-colors"
                      >
                        تصفّح العيّنة المجانية
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}

        <p className="text-center text-xs text-slate-500 mt-6">
          لطلب الكتب تواصل مع الإدارة
          {CONTACT_EMAIL ? (
            <> على <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold text-[#0a1f56] hover:underline" dir="ltr">{CONTACT_EMAIL}</a></>
          ) : (
            <> — وسيُعلن بريد الإدارة قريباً.</>
          )}
        </p>
      </div>

      {/* نافذة معاينة الكتاب (العيّنة ثم الحجب) */}
      {active && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6" dir="rtl">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setActive(null)} />
          <div className="relative bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-slate-200">
              <div className="min-w-0">
                <h3 className="font-heading font-bold text-[#0a1f56] text-sm sm:text-base truncate">{active.title}</h3>
                <p className="text-slate-500 text-[11px]">عيّنة مجانية — الغلاف وصفحات المحتويات كاملة</p>
              </div>
              <button onClick={() => setActive(null)} className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500 shrink-0" aria-label="إغلاق">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-[#f4f7fb] p-3 sm:p-5">
              {!atEnd ? (
                <img src={page} alt={`صفحة ${pageIdx + 1} من ${active.title}`} className="w-full h-auto rounded-lg border border-slate-200 bg-white mx-auto block" />
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-[#0a1f56]/5 border border-[#0a1f56]/10 flex items-center justify-center mx-auto mb-4">
                    <Lock className="w-6 h-6 text-[#0a1f56]" />
                  </div>
                  <h4 className="font-heading font-bold text-lg text-[#0a1f56] mb-2">بقية صفحات الكتاب محجوبة</h4>
                  <p className="text-slate-600 text-sm leading-relaxed mb-4">
                    انتهت العيّنة المجانية (الغلاف وصفحات المحتويات كاملة). للحصول على الكتاب كاملاً تواصل مع الإدارة لطلب الكتاب.
                  </p>
                  {CONTACT_EMAIL ? (
                    <a
                      href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`طلب كتاب: ${active.title}`)}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0a1f56] hover:bg-[#12306f] text-white text-sm font-semibold"
                    >
                      <Mail className="w-4 h-4" /> طلب الكتاب — {CONTACT_EMAIL}
                    </a>
                  ) : (
                    <p className="text-xs text-slate-500">سيُعلن بريد الإدارة قريباً لاستقبال طلبات الكتب.</p>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-t border-slate-200 bg-white">
              <button
                onClick={() => setPageIdx((i) => Math.max(0, i - 1))}
                disabled={pageIdx === 0}
                className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-[#0a1f56] disabled:text-slate-300"
              >
                <ChevronRight className="w-4 h-4" /> السابقة
              </button>
              <span className="text-xs text-slate-500">
                {atEnd ? "انتهت العيّنة — البقية محجوبة" : `صفحة ${pageIdx + 1} من ${pages.length}`}
              </span>
              <button
                onClick={() => setPageIdx((i) => Math.min(pages.length, i + 1))}
                disabled={atEnd}
                className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-[#0a1f56] disabled:text-slate-300"
              >
                التالية <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
