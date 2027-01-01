import React, { useId } from "react";

/**
 * الأختام الرسمية للشهادة:
 *  - LogoSeal: ختم رقمي دائري بالهوية (كحلي وذهبي) يحمل شعار SHRM وشرم بالعربي.
 *  - RedSeal: ختم حراري أحمر بأسلوب الأختام الرسمية للسفارات (حبر أحمر دائري مسنّن).
 *  - GreenSeal: ختم أخضر رسمي لنائب الرئيس التنفيذي.
 */

export function LogoSeal({ size = 120, className = "", style = {} }) {
  const uid = useId().replace(/:/g, "");
  const arcTop = `sealTop-${uid}`;
  const arcBottom = `sealBottom-${uid}`;
  const g = `sealGold-${uid}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      direction="ltr"
      className={className}
      style={style}
      role="img"
      aria-label="ختم شرم بالعربي الرقمي"
    >
      <defs>
        <linearGradient id={g} x1="30" y1="30" x2="170" y2="170" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F7CE6A" />
          <stop offset="55%" stopColor="#C8941E" />
          <stop offset="100%" stopColor="#9a6d12" />
        </linearGradient>
        <path id={arcTop} d="M 100,100 m -76,0 a 76,76 0 1,1 152,0" />
        <path id={arcBottom} d="M 100,100 m -79,0 a 79,79 0 1,0 158,0" />
      </defs>

      {/* الحلقات */}
      <circle cx="100" cy="100" r="96" fill="rgba(255,255,255,0.55)" stroke="#0a1f56" strokeWidth="3.5" />
      <circle cx="100" cy="100" r="90" fill="none" stroke={`url(#${g})`} strokeWidth="5" />
      <circle cx="100" cy="100" r="85" fill="none" stroke="#0a1f56" strokeWidth="1" strokeDasharray="2 3" />
      <circle cx="100" cy="100" r="62" fill="none" stroke="#0a1f56" strokeWidth="1.2" opacity="0.55" />

      {/* النص الدائري */}
      <text fontFamily="'IBM Plex Sans Arabic', 'Tajawal', Arial, sans-serif" fontSize="12.5" fontWeight="700" letterSpacing="2.4" fill="#0a1f56">
        <textPath href={`#${arcTop}`} startOffset="50%" textAnchor="middle">★ شرم بالعربي ★</textPath>
      </text>
      <text fontFamily="'IBM Plex Sans Arabic', 'Tajawal', Arial, sans-serif" fontSize="11" fontWeight="600" letterSpacing="2" fill="#9a6d12">
        <textPath href={`#${arcBottom}`} startOffset="50%" textAnchor="middle">★ OFFICIAL DIGITAL SEAL ★</textPath>
      </text>

      {/* شعار SHRM داخل الختم */}
      <rect x="72" y="66" width="56" height="56" rx="13" fill="#0a1f56" />
      <rect x="74.5" y="68.5" width="51" height="51" rx="11" fill="none" stroke="#d9b25c" strokeWidth="1" opacity="0.6" />
      <text x="100" y="94" textAnchor="middle" fontFamily="'IBM Plex Sans Arabic', 'Tajawal', Arial, sans-serif" fontSize="18" fontWeight="700" fill="#FFFFFF">SHRM</text>
      <rect x="82" y="100" width="36" height="3.4" rx="1.7" fill={`url(#${g})`} />
      <circle cx="100" cy="110.5" r="1.7" fill="#E6B84F" />

      {/* نص أسفل الشعار */}
      <text x="100" y="143" textAnchor="middle" fontFamily="'IBM Plex Sans Arabic', 'Tajawal', Arial, sans-serif" fontSize="14.5" fontWeight="700" fill="#0a1f56">شرم بالعربي</text>
      <text x="100" y="157" textAnchor="middle" fontFamily="'IBM Plex Sans Arabic', 'Tajawal', Arial, sans-serif" fontSize="8.5" fontWeight="600" letterSpacing="1.2" fill="#9a6d12">منصة شرم بالعربي</text>
      <text x="62" y="141" textAnchor="middle" fontSize="9" fill="#C8941E">★</text>
      <text x="138" y="141" textAnchor="middle" fontSize="9" fill="#C8941E">★</text>
    </svg>
  );
}

export function RedSeal({ size = 130, className = "", style = {} }) {
  const uid = useId().replace(/:/g, "");
  const arcTop = `redTop-${uid}`;
  const arcBottom = `redBottom-${uid}`;
  const RED = "#c4161c";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 220 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      direction="ltr"
      className={className}
      style={style}
      role="img"
      aria-label="الختم الرسمي الحراري الأحمر"
    >
      <defs>
        <path id={arcTop} d="M 110,110 m -82,0 a 82,82 0 1,1 164,0" />
        <path id={arcBottom} d="M 110,110 m -84,0 a 84,84 0 1,0 168,0" />
      </defs>

      {/* إطار مسنّن كالأختام الحرارية */}
      <circle cx="110" cy="110" r="104" fill="none" stroke={RED} strokeWidth="8" strokeDasharray="3.2 4.4" opacity="0.9" />
      <circle cx="110" cy="110" r="97" fill="none" stroke={RED} strokeWidth="3" opacity="0.95" />
      <circle cx="110" cy="110" r="72" fill="none" stroke={RED} strokeWidth="2.4" />
      <circle cx="110" cy="110" r="67" fill="none" stroke={RED} strokeWidth="1" opacity="0.8" />

      {/* النص الدائري */}
      <text fontFamily="'IBM Plex Sans Arabic', 'Tajawal', Arial, sans-serif" fontSize="13.5" fontWeight="700" letterSpacing="3" fill={RED}>
        <textPath href={`#${arcTop}`} startOffset="50%" textAnchor="middle">★ شرم بالعربي ★</textPath>
      </text>
      <text fontFamily="'IBM Plex Sans Arabic', 'Tajawal', Arial, sans-serif" fontSize="10.5" fontWeight="600" letterSpacing="1.6" fill={RED}>
        <textPath href={`#${arcBottom}`} startOffset="50%" textAnchor="middle">OFFICIAL SEAL · CERTIFICATE OF COMPLETION</textPath>
      </text>

      {/* النجمة الخماسية في المنتصف */}
      <g transform="translate(110 82)">
        <polygon
          points="0,-24 5.6,-7.8 23,-7.4 9,3.6 14.2,20.4 0,10.4 -14.2,20.4 -9,3.6 -23,-7.4 -5.6,-7.8"
          fill="none"
          stroke={RED}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <circle cx="0" cy="1" r="4.2" fill={RED} />
      </g>

      {/* نص عربي داخل الختم */}
      <text x="110" y="130" textAnchor="middle" fontFamily="'IBM Plex Sans Arabic', 'Tajawal', Arial, sans-serif" fontSize="21" fontWeight="700" fill={RED}>شرم بالعربي</text>
      <text x="110" y="147" textAnchor="middle" fontFamily="'IBM Plex Sans Arabic', 'Tajawal', Arial, sans-serif" fontSize="9.5" fontWeight="600" letterSpacing="1.5" fill={RED}>ختم رسمي معتمد</text>
      <line x1="70" y1="155" x2="150" y2="155" stroke={RED} strokeWidth="1.4" />
      <text x="110" y="168" textAnchor="middle" fontFamily="'IBM Plex Sans Arabic', 'Tajawal', Arial, sans-serif" fontSize="8.5" fontWeight="600" letterSpacing="1.6" fill={RED}>CERTIFIED · شرم بالعربي</text>
    </svg>
  );
}

export function GreenSeal({ size = 130, className = "", style = {} }) {
  const uid = useId().replace(/:/g, "");
  const arcTop = `greenTop-${uid}`;
  const arcBottom = `greenBottom-${uid}`;
  const GREEN = "#146c43";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 220 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      direction="ltr"
      className={className}
      style={style}
      role="img"
      aria-label="ختم نائب الرئيس التنفيذي"
    >
      <defs>
        <path id={arcTop} d="M 110,110 m -82,0 a 82,82 0 1,1 164,0" />
        <path id={arcBottom} d="M 110,110 m -84,0 a 84,84 0 1,0 168,0" />
      </defs>

      {/* إطار مسنّن */}
      <circle cx="110" cy="110" r="104" fill="none" stroke={GREEN} strokeWidth="8" strokeDasharray="3.2 4.4" opacity="0.9" />
      <circle cx="110" cy="110" r="97" fill="none" stroke={GREEN} strokeWidth="3" opacity="0.95" />
      <circle cx="110" cy="110" r="72" fill="none" stroke={GREEN} strokeWidth="2.4" />
      <circle cx="110" cy="110" r="67" fill="none" stroke={GREEN} strokeWidth="1" opacity="0.8" />

      {/* النص الدائري */}
      <text fontFamily="'IBM Plex Sans Arabic', 'Tajawal', Arial, sans-serif" fontSize="13.5" fontWeight="700" letterSpacing="3" fill={GREEN}>
        <textPath href={`#${arcTop}`} startOffset="50%" textAnchor="middle">★ شرم بالعربي ★</textPath>
      </text>
      <text fontFamily="'IBM Plex Sans Arabic', 'Tajawal', Arial, sans-serif" fontSize="10.5" fontWeight="600" letterSpacing="1.4" fill={GREEN}>
        <textPath href={`#${arcBottom}`} startOffset="50%" textAnchor="middle">OFFICIAL SEAL · EXECUTIVE VICE PRESIDENT</textPath>
      </text>

      {/* النجمة الخماسية */}
      <g transform="translate(110 82)">
        <polygon
          points="0,-24 5.6,-7.8 23,-7.4 9,3.6 14.2,20.4 0,10.4 -14.2,20.4 -9,3.6 -23,-7.4 -5.6,-7.8"
          fill="none"
          stroke={GREEN}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <circle cx="0" cy="1" r="4.2" fill={GREEN} />
      </g>

      {/* نص عربي داخل الختم */}
      <text x="110" y="131" textAnchor="middle" fontFamily="'IBM Plex Sans Arabic', 'Tajawal', Arial, sans-serif" fontSize="18" fontWeight="700" fill={GREEN}>نائب الرئيس</text>
      <text x="110" y="148" textAnchor="middle" fontFamily="'IBM Plex Sans Arabic', 'Tajawal', Arial, sans-serif" fontSize="14.5" fontWeight="700" fill={GREEN}>التنفيذي</text>
      <line x1="76" y1="155" x2="144" y2="155" stroke={GREEN} strokeWidth="1.4" />
      <text x="110" y="168" textAnchor="middle" fontFamily="'IBM Plex Sans Arabic', 'Tajawal', Arial, sans-serif" fontSize="8.5" fontWeight="600" letterSpacing="1.2" fill={GREEN}>EVP · OFFICIAL SEAL</text>
    </svg>
  );
}

export default LogoSeal;
