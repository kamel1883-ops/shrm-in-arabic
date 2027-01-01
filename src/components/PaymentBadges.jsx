import React from "react";

/**
 * شعارات طرق الدفع المعروضة: PayPal + البطاقات التي تظهر في صفحة PayPal (فيزا / ماستركارد).
 * ملاحظة: مدى وApple Pay غير مدعومين عبر حساب PayPal السعودي.
 */
export default function PaymentBadges({ className = "" }) {
  return (
    <div dir="ltr" className={`flex items-center justify-center gap-2 flex-wrap ${className}`}>
      <span className="inline-flex items-center rounded-md bg-[#003087] text-white text-xs font-bold px-2.5 py-1 tracking-wide">PayPal</span>
      <span className="inline-flex items-center rounded-md border border-slate-200 bg-white text-[#1a1f71] text-xs font-extrabold px-2.5 py-1 tracking-wider">VISA</span>
      <span className="inline-flex items-center rounded-md border border-slate-200 bg-white px-2.5 py-1 gap-1.5">
        <span className="relative inline-flex items-center">
          <span className="w-3.5 h-3.5 rounded-full bg-[#EB001B] inline-block" />
          <span className="w-3.5 h-3.5 rounded-full bg-[#F79E1B] inline-block -ml-1.5 opacity-90" />
        </span>
        <span className="text-[10px] font-semibold text-slate-600">Mastercard</span>
      </span>
    </div>
  );
}
