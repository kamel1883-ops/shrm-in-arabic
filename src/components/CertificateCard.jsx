import React, { useEffect, useRef, useState } from "react";
import SHRMLogo from "@/components/SHRMLogo";
import QRCode from "@/components/QRCode";
import { LogoSeal, RedSeal, GreenSeal } from "@/components/Stamp";
import {
  SIGNATORIES,
  formatGregorianDate,
  getVerifyUrl,
  getSiteOrigin,
  normalizeCertNo,
} from "@/lib/certificates";

const DESIGN_W = 1120;
const DESIGN_H = 792;

function Corner({ pos }) {
  const base = "absolute w-12 h-12 border-[#C8941E]";
  const cls = {
    tl: `${base} top-4 left-4 border-t-2 border-l-2`,
    tr: `${base} top-4 right-4 border-t-2 border-r-2`,
    bl: `${base} bottom-4 left-4 border-b-2 border-l-2`,
    br: `${base} bottom-4 right-4 border-b-2 border-r-2`,
  }[pos];
  return <div className={cls} />;
}

/** نسخة الجوال (عمودية) من الشهادة — خطوط كبيرة تُقرأ على شاشة الهاتف. */
function MobileCertificate({ studentName, certType, score, certNo, gregorian, verifyHost, verifyUrl, ceo, evp, gm }) {
  const signatories = [
    { data: ceo, seal: <RedSeal size={54} />, rotate: -9 },
    { data: evp, seal: <GreenSeal size={54} />, rotate: 4 },
    { data: gm, seal: <LogoSeal size={52} />, rotate: 7 },
  ];
  return (
    <div
      dir="rtl"
      className="relative w-full overflow-hidden rounded-md"
      style={{
        background: "linear-gradient(140deg, #ffffff 0%, #fdfaf3 55%, #fffdf8 100%)",
        border: "2px solid #C8941E",
        boxShadow: "0 8px 28px rgba(15, 23, 42, 0.10)",
        color: "#0f172a",
        fontFamily: "'IBM Plex Sans Arabic', 'Tajawal', sans-serif",
      }}
    >
      <div className="pointer-events-none absolute inset-2 rounded-sm" style={{ border: "1px solid rgba(200,148,30,0.5)" }} />
      <div className="relative px-4 py-5">
        {/* الرأس */}
        <div className="flex items-center justify-between gap-3">
          <SHRMLogo size={34} />
          <div className="text-left" dir="ltr">
            <div style={{ fontFamily: "'IBM Plex Sans Arabic', 'Tajawal', sans-serif", fontSize: 13, color: "#b0761a", fontWeight: 700 }}>شرم بالعربي</div>
            <div style={{ fontSize: 10, color: "#64748b", marginTop: 1 }}>Certificate of Completion</div>
          </div>
        </div>

        {/* العنوان */}
        <div className="text-center mt-4">
          <div style={{ fontSize: 11, letterSpacing: 3, color: "#b0761a", fontWeight: 700, direction: "ltr" }}>CERTIFICATE OF COMPLETION</div>
          <div style={{ fontFamily: "'IBM Plex Sans Arabic', 'Tajawal', sans-serif", fontSize: 30, fontWeight: 700, color: "#0a1f56", lineHeight: 1.2 }}>شهادة إكمال</div>
          <div className="flex items-center justify-center gap-2 mt-1.5">
            <span style={{ width: 70, height: 1.5, background: "linear-gradient(90deg, transparent, #C8941E)" }} />
            <span style={{ width: 6, height: 6, background: "#C8941E", transform: "rotate(45deg)" }} />
            <span style={{ width: 70, height: 1.5, background: "linear-gradient(90deg, #C8941E, transparent)" }} />
          </div>
        </div>

        {/* اسم الطالب */}
        <div className="text-center mt-3">
          <div style={{ fontSize: 13, color: "#475569" }}>تشهد منصة شرم بالعربي بأن</div>
          <div style={{ fontFamily: "'IBM Plex Sans Arabic', 'Tajawal', sans-serif", fontSize: 26, fontWeight: 700, color: "#0a1f56", lineHeight: 1.4 }}>{studentName}</div>
          <div className="mx-auto" style={{ width: "70%", height: 2, background: "linear-gradient(90deg, transparent, #C8941E, transparent)" }} />
        </div>

        {/* نص الشهادة */}
        <p className="text-center mt-3" style={{ fontSize: 13.5, lineHeight: 1.9, color: "#334155" }}>
          قد أتمّ بنجاح متطلبات برنامج التحضير لشهادة <b style={{ color: "#0a1f56" }}>{certType}</b> في منصة شرم بالعربي،
          واجتاز <b style={{ color: "#0a1f56" }}>الامتحان النهائي</b> بنسبة <b style={{ color: "#b0761a" }}>{score}%</b>.
        </p>
        <p className="text-center mx-auto mt-1" style={{ fontSize: 10.5, lineHeight: 1.7, color: "#64748b", direction: "ltr", maxWidth: 420 }}>
          This is to certify that the above named student has successfully completed the {certType} Preparation Program at شرم بالعربي
          and passed the Final Examination with a score of {score}%.
        </p>

        {/* الأختام وأسماء المسؤولين */}
        <div className="mt-5 grid grid-cols-3 gap-2">
          {signatories.map(({ data: s, seal, rotate }, idx) => (
            <div key={idx} className="text-center">
              <div style={{ height: 60, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ transform: `rotate(${rotate}deg)`, display: "flex", mixBlendMode: "multiply", opacity: 0.92 }}>{seal}</div>
              </div>
              <div style={{ borderTop: "1.5px solid #94a3b8", paddingTop: 5 }}>
                <div style={{ fontFamily: "'IBM Plex Sans Arabic', 'Tajawal', sans-serif", fontSize: 13, fontWeight: 700, color: "#0a1f56", lineHeight: 1.3 }}>{s.nameAr}</div>
                <div style={{ fontSize: 8.8, color: "#475569", marginTop: 2, lineHeight: 1.45 }}>{s.roleAr}</div>
                <div style={{ fontSize: 7.8, color: "#64748b", direction: "ltr", lineHeight: 1.35 }}>{s.roleEn}</div>
                <div style={{ display: "inline-block", marginTop: 4, fontSize: 7.6, fontWeight: 700, color: "#0a1f56", border: "1px solid rgba(10,31,86,0.25)", background: "rgba(10,31,86,0.05)", borderRadius: 999, padding: "2px 6px", direction: "ltr" }}>
                  {s.credential}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* تاريخ الإصدار ورقم الشهادة — أسفل الشهادة */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1" style={{ fontSize: 10, color: "#475569" }}>
          <span><b style={{ color: "#0a1f56" }}>تاريخ الإصدار:</b> <span style={{ direction: "ltr", display: "inline-block" }}>{gregorian}</span></span>
          <span style={{ direction: "ltr" }}>Certificate No: <b style={{ color: "#0a1f56" }}>{normalizeCertNo(certNo)}</b></span>
        </div>
        <div className="mt-2 flex justify-center">
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 9.5, color: "#475569", border: "1px solid rgba(200,148,30,0.45)", background: "rgba(200,148,30,0.08)", borderRadius: 8, padding: "3px 8px" }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#b0761a" }} /> شهادة موثّقة — يمكن التحقق منها عبر الموقع
          </span>
        </div>

        {/* رمز QR للتحقق */}
        <div className="mt-4 flex items-center justify-center gap-3">
          <QRCode value={verifyUrl} size={62} />
          <div className="text-left" dir="ltr">
            <div style={{ fontSize: 10, color: "#475569", fontWeight: 600 }}>Verify certificate</div>
            <div style={{ fontSize: 10, color: "#0a1f56", fontWeight: 700 }}>{verifyHost}/verify</div>
          </div>
        </div>
        <div className="mt-3 text-center" style={{ fontSize: 9.5, color: "#94a3b8", letterSpacing: 0.3 }}>
          شرم بالعربي · {verifyHost}
        </div>
      </div>
    </div>
  );
}

/**
 * شهادة الإكمال الرسمية — A4 أفقية (1120×792) تتكيّف مع عرض الشاشة.
 * تحتوي: الشعار، اسم الطالب، نوع الشهادة، الدرجة، التاريخ، رقم الشهادة الفريد،
 * رمز QR مربع صغير بخلفية شفافة أسفل اليمين يفتح صفحة التحقق،
 * وثلاثة مسؤولين: تحت كل اسم ختمٌ رسمي ثم خط ثم الاسم والمنصب والمؤهل، والتاريخ ورقم الشهادة أسفلهم.
 */
export default function CertificateCard({ certificate }) {
  const wrapRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      // عند إخفاء النسخة الأفقية على الجوال يكون العرض صفراً — نبقي المقياس كما هو
      if (w) setScale(Math.min(1, w / DESIGN_W));
    };
    update();
    let ro;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(update);
      ro.observe(el);
    } else {
      window.addEventListener("resize", update);
    }
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  const certNo = certificate?.certificate_no || "";
  const verifyUrl = certNo ? getVerifyUrl(certNo) : "";
  // النطاق يُقرأ من رابط الموقع الحي، فيتحدّث تلقائياً عند تغيير الدومين
  const verifyHost = getSiteOrigin().replace(/^https?:\/\//, "");

  if (!certificate) return null;

  const certType = certificate.certificate_type || "SHRM-CP";
  const studentName = certificate.student_name || "الطالب";
  const issuedAt = certificate.issued_at || certificate.created_date;
  const score = Math.round(Number(certificate.score) || 0);
  const gregorian = formatGregorianDate(issuedAt);
  const ceo = SIGNATORIES.ceo;
  const evp = SIGNATORIES.evp;
  const gm = SIGNATORIES.gm;
  const signers = [
    { data: ceo, seal: <RedSeal size={84} />, rotate: -9 },
    { data: evp, seal: <GreenSeal size={84} />, rotate: 4 },
    { data: gm, seal: <LogoSeal size={82} />, rotate: 7 },
  ];

  return (
    <>
    {/* النسخة الأفقية (A4) — للحاسوب والطباعة */}
    <div className="cert-desktop hidden sm:block">
    <div ref={wrapRef} className="cert-wrap w-full overflow-hidden" style={{ height: DESIGN_H * scale }}>
      <div
        id="certificate-print"
        className="cert-scale"
        dir="rtl"
        style={{
          width: DESIGN_W,
          height: DESIGN_H,
          transform: `scale(${scale})`,
          transformOrigin: "top right",
          position: "relative",
          background: "linear-gradient(140deg, #ffffff 0%, #fdfaf3 55%, #fffdf8 100%)",
          color: "#0f172a",
          fontFamily: "'IBM Plex Sans Arabic', 'Tajawal', sans-serif",
          boxShadow: "0 10px 40px rgba(15, 23, 42, 0.12)",
          overflow: "hidden",
        }}
      >
        {/* إطار ذهبي مزدوج */}
        <div style={{ position: "absolute", inset: 14, border: "3px solid #C8941E", borderRadius: 6 }} />
        <div style={{ position: "absolute", inset: 24, border: "1px solid rgba(200,148,30,0.55)", borderRadius: 4 }} />
        <Corner pos="tl" /><Corner pos="tr" /><Corner pos="bl" /><Corner pos="br" />

        {/* خلفية زخرفية خفيفة */}
        <div style={{ position: "absolute", top: -120, left: -120, width: 360, height: 360, borderRadius: "50%", background: "radial-gradient(circle, rgba(26,79,160,0.07), transparent 70%)" }} />
        <div style={{ position: "absolute", bottom: -140, right: -120, width: 380, height: 380, borderRadius: "50%", background: "radial-gradient(circle, rgba(200,148,30,0.09), transparent 70%)" }} />

        <div style={{ position: "relative", padding: "42px 62px 112px", height: "100%", display: "flex", flexDirection: "column" }}>
          {/* الرأس: اللوغو + عنوان الشهادة */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <SHRMLogo size={52} />
            <div style={{ textAlign: "right", direction: "rtl" }}>
              <div style={{ fontFamily: "'IBM Plex Sans Arabic', 'Tajawal', sans-serif", fontSize: 20, color: "#b0761a", fontWeight: 700 }}>شرم بالعربي</div>
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 3 }}>منصة تعلّم احترافية · السعودية</div>
            </div>
          </div>

          {/* العنوان */}
          <div style={{ textAlign: "center", marginTop: 14 }}>
            <div style={{ fontSize: 14, letterSpacing: 5, color: "#b0761a", fontWeight: 700, direction: "ltr" }}>
              CERTIFICATE OF COMPLETION
            </div>
            <div style={{ fontFamily: "'IBM Plex Sans Arabic', 'Tajawal', sans-serif", fontSize: 52, fontWeight: 700, color: "#0a1f56", lineHeight: 1.12, marginTop: 4 }}>
              شهادة إكمال
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginTop: 6 }}>
              <span style={{ flex: "0 0 140px", height: 1.5, background: "linear-gradient(90deg, transparent, #C8941E)" }} />
              <span style={{ width: 8, height: 8, background: "#C8941E", transform: "rotate(45deg)" }} />
              <span style={{ flex: "0 0 140px", height: 1.5, background: "linear-gradient(90deg, #C8941E, transparent)" }} />
            </div>
          </div>

          {/* اسم الطالب */}
          <div style={{ textAlign: "center", marginTop: 12 }}>
            <div style={{ fontSize: 19, color: "#475569" }}>تشهد منصة شرم بالعربي بأن</div>
            <div style={{ fontFamily: "'IBM Plex Sans Arabic', 'Tajawal', sans-serif", fontSize: 46, fontWeight: 700, color: "#0a1f56", lineHeight: 1.3, margin: "6px 0 2px" }}>
              {studentName}
            </div>
            <div style={{ width: 320, height: 2, margin: "0 auto", background: "linear-gradient(90deg, transparent, #C8941E, transparent)" }} />
          </div>

          {/* نص الشهادة */}
          <div style={{ textAlign: "center", maxWidth: 850, margin: "12px auto 0" }}>
            <p style={{ fontSize: 19, lineHeight: 1.85, color: "#334155" }}>
              قد أتمّ بنجاح متطلبات برنامج التحضير لشهادة <b style={{ color: "#0a1f56" }}>{certType}</b> في منصة شرم بالعربي،
              واجتاز <b style={{ color: "#0a1f56" }}>الامتحان النهائي</b> بنسبة <b style={{ color: "#b0761a" }}>{score}%</b>.
            </p>
            <p style={{ fontSize: 13.5, lineHeight: 1.7, color: "#64748b", direction: "ltr", marginTop: 4 }}>
              This is to certify that the above named student has successfully completed the {certType} Preparation Program at شرم بالعربي
              and passed the Final Examination with a score of {score}%.
            </p>
          </div>

          {/* الجزء السفلي: الأختام والأسماء ثم التاريخ ورقم الشهادة */}
          <div style={{ marginTop: "auto" }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
              {signers.map(({ data: s, seal, rotate }, idx) => (
                <div key={idx} style={{ textAlign: "center", flex: "1 1 0", minWidth: 0 }}>
                  <div style={{ height: 84, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <div style={{ transform: `rotate(${rotate}deg)`, display: "flex", mixBlendMode: "multiply", opacity: 0.92 }}>{seal}</div>
                  </div>
                  <div style={{ borderTop: "1.5px solid #94a3b8", marginTop: 0, paddingTop: 7 }}>
                    <div style={{ fontFamily: "'IBM Plex Sans Arabic', 'Tajawal', sans-serif", fontSize: 19, fontWeight: 700, color: "#0a1f56", lineHeight: 1.25 }}>{s.nameAr}</div>
                    <div style={{ fontSize: 11.5, color: "#475569", marginTop: 1, lineHeight: 1.4 }}>{s.roleAr} · {s.roleEn}</div>
                    <div style={{ display: "inline-block", marginTop: 5, fontSize: 10.5, fontWeight: 700, color: "#0a1f56", border: "1px solid rgba(10,31,86,0.25)", background: "rgba(10,31,86,0.05)", borderRadius: 999, padding: "2px 10px", direction: "ltr" }}>
                      {s.credential}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* تاريخ الإصدار ورقم الشهادة — أسفل الشهادة */}
            <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "4px 18px", fontSize: 12.5, color: "#475569" }}>
              <span><b style={{ color: "#0a1f56" }}>تاريخ الإصدار:</b> <span style={{ direction: "ltr", display: "inline-block" }}>{gregorian}</span></span>
              <span style={{ color: "#cbd5e1" }}>•</span>
              <span style={{ direction: "ltr", fontSize: 12, color: "#64748b" }}>Certificate No: <b style={{ color: "#0a1f56" }}>{normalizeCertNo(certNo)}</b></span>
              <span style={{ color: "#cbd5e1" }}>•</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, color: "#475569", border: "1px solid rgba(200,148,30,0.45)", background: "rgba(200,148,30,0.08)", borderRadius: 8, padding: "4px 10px" }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#b0761a" }} />
                شهادة موثّقة — يمكن التحقق منها عبر الموقع
              </span>
            </div>
          </div>

          {/* التذييل */}
          <div style={{ textAlign: "center", marginTop: 8, fontSize: 11, color: "#94a3b8", letterSpacing: 0.4 }}>
            شرم بالعربي · {verifyHost}
          </div>
        </div>

        {/* رمز QR المربع الصغير — أسفل الشهادة يميناً بخلفية شفافة مثل خلفية الشهادة */}
        <div
          style={{
            position: "absolute",
            right: 42,
            bottom: 26,
            textAlign: "center",
            direction: "ltr",
            background: "transparent",
            padding: 0,
          }}
        >
          <QRCode value={verifyUrl} size={72} />
          <div style={{ marginTop: 2, fontSize: 8.5, color: "#475569", lineHeight: 1.35 }}>
            Verify: <span style={{ direction: "ltr", fontWeight: 600 }}>{verifyHost}/verify</span>
          </div>
        </div>
      </div>
    </div>
    </div>

    {/* نسخة الجوال (عمودية) */}
    <div className="cert-mobile sm:hidden">
      <MobileCertificate
        studentName={studentName}
        certType={certType}
        score={score}
        certNo={certNo}
        gregorian={gregorian}
        verifyHost={verifyHost}
        verifyUrl={verifyUrl}
        ceo={ceo}
        evp={evp}
        gm={gm}
      />
    </div>
    </>
  );
}
