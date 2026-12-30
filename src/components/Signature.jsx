import React from "react";

/**
 * توقيع ثابت محفوظ لكل شهادة:
 *  - vp: كامل الشيخ (نائب الرئيس)
 *  - gm: محمد المشتبه (المدير العام)
 */
export default function Signature({ variant = "vp" }) {
  const name = variant === "vp" ? "كامل الشيخ" : "محمد المشتبه";
  const d = variant === "vp"
    ? "M4 11 C 36 3, 74 15, 112 7 S 160 11, 176 5"
    : "M6 9 C 34 14, 70 3, 108 9 S 156 5, 178 10";
  return (
    <div className="relative inline-block px-2 select-none" style={{ transform: "rotate(-4deg)" }} aria-hidden="true">
      <span
        style={{
          fontFamily: "'Aref Ruqaa', 'Tajawal', 'Times New Roman', serif",
          fontSize: 30,
          fontWeight: 700,
          color: "#0b1f4b",
          lineHeight: 1.5,
          display: "inline-block",
          whiteSpace: "nowrap",
        }}
      >
        {name}
      </span>
      <svg viewBox="0 0 184 16" className="absolute -bottom-1.5 right-0 w-full" style={{ height: 14 }}>
        <path d={d} fill="none" stroke="#0b1f4b" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
      </svg>
    </div>
  );
}
