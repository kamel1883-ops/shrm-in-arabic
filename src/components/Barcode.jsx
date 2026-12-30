import React, { useMemo } from "react";
import { buildCode39Bars, sanitizeCode39 } from "@/lib/barcode";

/**
 * باركود Code 39 مرسوم كـ SVG — ثابت الحجم ومطبوع بوضوح في الشهادة.
 */
export default function Barcode({ value, height = 56, maxWidth = 260, className = "" }) {
  const { bars, totalUnits } = useMemo(() => {
    const list = buildCode39Bars(value);
    const total = list.reduce((sum, b) => sum + b.width + b.gapAfter, 0);
    return { bars: list, totalUnits: total };
  }, [value]);

  if (!bars.length) return null;

  let x = 0;
  const rects = [];
  bars.forEach((b, i) => {
    if (b.isBar) {
      rects.push(
        <rect key={i} x={x} y={0} width={b.width} height={height} fill="#0b1220" />
      );
    }
    x += b.width + b.gapAfter;
  });

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <svg
        viewBox={`0 0 ${totalUnits} ${height}`}
        width="100%"
        height={height}
        preserveAspectRatio="none"
        role="img"
        aria-label={`باركود الشهادة ${value}`}
        style={{ maxWidth }}
      >
        {rects}
      </svg>
      <span className="mt-0.5 font-mono text-[9px] tracking-[0.14em] text-slate-700" dir="ltr">
        {sanitizeCode39(value)}
      </span>
    </div>
  );
}
