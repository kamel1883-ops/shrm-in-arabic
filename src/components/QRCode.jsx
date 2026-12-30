import React, { useMemo } from "react";
import { buildQRMatrix } from "@/lib/qrcode";

/**
 * رمز QR يُمسح بالجوال فيفتح رابط التحقق من الشهادة في الموقع.
 */
export default function QRCode({ value, size = 76, className = "" }) {
  const matrix = useMemo(() => {
    try {
      return buildQRMatrix(value);
    } catch {
      return null;
    }
  }, [value]);

  if (!matrix) return null;
  const n = matrix.length;
  const quiet = 2;
  const total = n + quiet * 2;
  let path = "";
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (matrix[y][x]) path += `M${x + quiet} ${y + quiet}h1v1h-1z`;
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${total} ${total}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="رمز QR للتحقق من الشهادة"
      className={className}
      style={{ display: "block", background: "#ffffff" }}
    >
      <rect width={total} height={total} fill="#ffffff" />
      <path d={path} fill="#0b1220" />
    </svg>
  );
}
