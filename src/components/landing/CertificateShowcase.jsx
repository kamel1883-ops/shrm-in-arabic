import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { GraduationCap, QrCode, PenLine, Stamp, CalendarDays, Printer, FileCheck, BadgeCheck, ShieldCheck, ArrowLeft } from "lucide-react";
import { FINAL_EXAM_NUMBER, PASS_SCORE } from "@/lib/certificates";

const POINTS = [
  { icon: FileCheck, title: "الامتحان النهائي الرسمي", desc: `هو الامتحان رقم ${FINAL_EXAM_NUMBER} (الأخير) من الامتحانات الموجودة نفسها: 134 سؤالاً، 220 دقيقة، بزمن محدد ومراقبة للخروج من الصفحة وتسليم تلقائي. درجة الاجتياز ${PASS_SCORE}%.` },
  { icon: QrCode, title: "باركود ورمز QR للتحقق", desc: "لكل شهادة رقم تسلسلي فريد، وفي أسفلها يميناً باركود ورمز QR مثل الشهادات الجامعية البريطانية؛ مسح الرمز يفتح صفحة التحقق من الشهادة في موقعنا." },
  { icon: PenLine, title: "توقيعان بالقلم", desc: "توقيع نائب الرئيس كامل الشيخ (Vice President — SHRM-SCP Certified)، وتوقيع المدير العام محمد المجتبي (General Manager — CIPD Level 5 Certified)." },
  { icon: Stamp, title: "ختمان رسميان", desc: "ختم رقمي دائري بهوية وشعار شرم بالعربي، وختم حراري أحمر بأسلوب الأختام الرسمية." },
  { icon: CalendarDays, title: "التواريخ", desc: "تاريخ الإصدار بالتقويم الميلادي والهجري، واسم الطالب والدرجة ونوع الشهادة (SHRM-CP أو SHRM-SCP)." },
  { icon: Printer, title: "جاهزة للطباعة", desc: "الشهادة بمقاس A4 أفقي تُطبع أو تُحفظ PDF بضغطة واحدة من صفحة «الشهادة النهائية» في لوحة الطالب." },
];

export default function CertificateShowcase() {
  return (
    <section id="certificate" className="border-y border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="text-center mb-10">
          <p className="inline-flex items-center gap-2 text-[#b0761a] text-sm font-semibold mb-2">
            <GraduationCap className="w-4 h-4" /> شهادة الإكمال — Certificate of Completion
          </p>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-[#0a1f56] mb-3">شهادة إكمال رسمية باسمك بعد الامتحان النهائي</h2>
          <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed">
            أكمل برنامج التحضير واجتز الامتحان النهائي (رقم {FINAL_EXAM_NUMBER}) بنسبة {PASS_SCORE}% أو أكثر،
            فتصدر لك المنصة شهادة إكمال موقّعة ومختومة ومرقّمة بباركود — نموذجها أدناه.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8 items-start">
          {/* نموذج الشهادة */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border-2 border-[#C8941E]/50 bg-[#f4f7fb] p-3 sm:p-4 shadow-sm">
              <img
                src="/certificate-sample.png"
                alt="نموذج شهادة إكمال شرم بالعربي — موقّعة ومختومة وفيها باركود"
                className="w-full h-auto rounded-lg block"
                loading="lazy"
              />
            </div>
            <p className="text-xs text-slate-500 text-center mt-3">
              نموذج استرشادي من شهادة الإكمال (الاسم والبيانات في الشهادة الفعلية تخص الطالب ودرجته وتاريخ إصداره).
            </p>
          </div>

          {/* التفاصيل */}
          <div className="lg:col-span-2 space-y-3">
            {POINTS.map((p, i) => (
              <div key={i} className="flex items-start gap-3 bg-[#f4f7fb] border border-slate-200 rounded-xl p-4">
                <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                  <p.icon className="w-4 h-4 text-[#0a1f56]" />
                </div>
                <div>
                  <h3 className="font-bold text-[#0a1f56] text-sm mb-0.5">{p.title}</h3>
                  <p className="text-slate-600 text-xs leading-relaxed">{p.desc}</p>
                </div>
              </div>
            ))}
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <Link to="/courses" className="flex-1">
                <Button className="w-full bg-[#0a1f56] hover:bg-[#12306f] text-white font-semibold">
                  اشترك وابدأ التحضير <ArrowLeft className="w-4 h-4 mr-1" />
                </Button>
              </Link>
              <Link to="/verify" className="flex-1">
                <Button variant="outline" className="w-full border-[#C8941E] text-[#8a5c12] bg-white hover:bg-[#C8941E]/10">
                  <BadgeCheck className="w-4 h-4 ml-1.5" /> التحقق من شهادة
                </Button>
              </Link>
            </div>
            <p className="text-[11px] text-slate-500 flex items-start gap-1.5 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#b0761a] shrink-0 mt-0.5" />
              شهادة إكمال من منصة شرم بالعربي (SHRM in Arabic) لإتمام برنامج التحضير. شهادة SHRM الرسمية تمنحها جمعية SHRM بعد اجتياز امتحانها الرسمي.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
