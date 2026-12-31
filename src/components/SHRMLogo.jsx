import React, { useId } from "react";

/**
 * شعار "شرم بالعربي" الرسمي:
 * كتلة كحلية بحواف دائرية + كلمة SHRM بالبياض + شريط ذهبي + نقطة ذهبية،
 * وبجانبها "شرم بالعربي" بالذهبي وتحتها "SHRM in Arabic" بالأزرق الفاتح.
 * يُستخدم عبر كل الصفحات (بوابة الطالب، بوابة المالك، الصفحة الرئيسية، الشهادات).
 */
export default function SHRMLogo({ size = 40, showText = true, className = "" }) {
  const uid = useId().replace(/:/g, "");
  const navy = `shrmNavy-${uid}`;
  const gold = `shrmGold-${uid}`;
  const arabic = `shrmArabic-${uid}`;

  if (!showText) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        direction="ltr"
        aria-label="شرم بالعربي"
        className={className}
      >
        <defs>
          <linearGradient id={navy} x1="10" y1="10" x2="190" y2="190" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#12306f" />
            <stop offset="55%" stopColor="#0a1f56" />
            <stop offset="100%" stopColor="#06143a" />
          </linearGradient>
          <linearGradient id={gold} x1="64" y1="152" x2="136" y2="160" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F7CE6A" />
            <stop offset="100%" stopColor="#C8941E" />
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="192" height="192" rx="44" fill={`url(#${navy})`} />
        <rect x="12" y="12" width="176" height="176" rx="37" fill="none" stroke="#d9b25c" strokeWidth="2" opacity="0.55" />
        <text x="100" y="122" textAnchor="middle" fontFamily="'Tajawal', Arial, Helvetica, sans-serif" fontSize="58" fontWeight="800" letterSpacing="1" fill="#FFFFFF">SHRM</text>
        <rect x="54" y="146" width="92" height="7" rx="3.5" fill={`url(#${gold})`} />
        <circle cx="100" cy="172" r="3.2" fill="#E6B84F" />
      </svg>
    );
  }

  const height = Math.round(size * 1.05);
  const width = Math.round((height * 760) / 220);

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 760 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      direction="ltr"
      role="img"
      aria-label="شرم بالعربي — SHRM in Arabic"
      className={`shrink-0 max-w-full ${className}`}
      style={{ height: "auto" }}
    >
      <defs>
        <linearGradient id={navy} x1="568" y1="28" x2="732" y2="192" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#12306f" />
          <stop offset="55%" stopColor="#0a1f56" />
          <stop offset="100%" stopColor="#06143a" />
        </linearGradient>
        <linearGradient id={gold} x1="608" y1="150" x2="688" y2="158" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F7CE6A" />
          <stop offset="100%" stopColor="#C8941E" />
        </linearGradient>
        <linearGradient id={arabic} x1="160" y1="62" x2="530" y2="122" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E9A821" />
          <stop offset="55%" stopColor="#F7C948" />
          <stop offset="100%" stopColor="#E2A21F" />
        </linearGradient>
      </defs>
      <rect x="560" y="20" width="180" height="180" rx="40" fill={`url(#${navy})`} />
      <rect x="568" y="28" width="164" height="164" rx="33" fill="none" stroke="#d9b25c" strokeWidth="2" opacity="0.55" />
      <text x="650" y="126" textAnchor="middle" fontFamily="'Tajawal', Arial, Helvetica, sans-serif" fontSize="56" fontWeight="800" letterSpacing="1" fill="#FFFFFF">SHRM</text>
      <rect x="606" y="148" width="88" height="6.5" rx="3.25" fill={`url(#${gold})`} />
      <circle cx="650" cy="172" r="3.2" fill="#E6B84F" />
      <text x="530" y="118" textAnchor="end" fontFamily="'Tajawal', Arial, Helvetica, sans-serif" fontSize="86" fontWeight="800" fill={`url(#${arabic})`}>شرم بالعربي</text>
      <text x="530" y="182" textAnchor="end" fontFamily="'Tajawal', Arial, Helvetica, sans-serif" fontSize="40" fontWeight="500" letterSpacing="2.5" fill="#7EA6E8">SHRM in Arabic</text>
    </svg>
  );
}
