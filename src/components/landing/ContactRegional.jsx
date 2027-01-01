import React from "react";
import { MessageCircle, Phone, Globe } from "lucide-react";
import { REGIONAL_CONTACTS, CONTACT_EMAIL } from "@/data/brand";

// التواصل حسب المنطقة — يظهر في صفحة الهبوط
export default function ContactRegional() {
  return (
    <section id="contact" className="scroll-mt-20 border-t border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="text-center mb-10 sm:mb-12">
          <p className="text-[#b0761a] text-sm font-semibold mb-2">تواصل معنا</p>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-[#0a1f56]">تواصل مع المسؤول عن منطقتك</h2>
          <p className="text-slate-600 text-sm sm:text-base mt-3 max-w-2xl mx-auto leading-relaxed">
            اختر منطقتك وتواصل مباشرة عبر واتساب مع المسؤول عنها للاستفسار عن البرامج والاشتراكات والكتب وطلبات التعاون.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-4 sm:gap-5">
          {REGIONAL_CONTACTS.map((c) => (
            <div key={c.id} className="rounded-2xl border border-slate-200 bg-[#f4f7fb] p-5 sm:p-6 flex flex-col">
              <span className="inline-flex self-start items-center gap-1.5 text-xs font-bold text-[#b0761a] bg-white border border-[#C8941E]/30 rounded-full px-3 py-1 mb-4">
                <Globe className="w-3.5 h-3.5" /> {c.region}
              </span>
              <h3 className="font-heading font-bold text-[#0a1f56] text-lg">{c.person}</h3>
              <p className="text-slate-600 text-sm mt-1 leading-relaxed flex-1">{c.role}</p>
              <a
                href={`https://wa.me/${c.wa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex self-start items-center gap-2 text-sm font-bold text-[#0a1f56] hover:text-[#b0761a] transition-colors"
                dir="ltr"
              >
                <MessageCircle className="w-4 h-4 text-[#b0761a]" /> {c.phone}
              </a>
              <div className="flex flex-wrap gap-2 mt-4">
                <a
                  href={`https://wa.me/${c.wa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0a1f56] hover:bg-[#12306f] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" /> واتساب
                </a>
                <a
                  href={`tel:${c.phone.replace(/\s+/g, "")}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold transition-colors"
                  dir="ltr"
                >
                  <Phone className="w-4 h-4" /> اتصال
                </a>
              </div>
            </div>
          ))}
        </div>

        <p className="text-center text-slate-500 text-sm mt-8">
          أو راسلنا بالبريد:{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#0a1f56] font-semibold hover:underline" dir="ltr">
            {CONTACT_EMAIL}
          </a>
        </p>
      </div>
    </section>
  );
}
