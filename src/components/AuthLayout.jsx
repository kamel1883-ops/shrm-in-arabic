import React from "react";
import SHRMLogo from "@/components/SHRMLogo";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children, dir = "ltr" }) {
  return (
    <div dir={dir} className="min-h-screen flex items-center justify-center bg-[#f4f7fb] px-4 py-8">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-6">
          <SHRMLogo size={56} />
        </div>
        <div className="text-center mb-6 sm:mb-8">
          {Icon && (
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#0a1f56]/5 border border-[#0a1f56]/10 mb-3">
              <Icon className="w-6 h-6 text-[#0a1f56]" aria-hidden="true" />
            </div>
          )}
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 font-heading">{title}</h1>
          {subtitle && <p className="text-slate-500 mt-2">{subtitle}</p>}
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-8">
          {children}
        </div>
        {footer && (
          <p className="text-center text-sm text-slate-500 mt-6">{footer}</p>
        )}
      </div>
    </div>
  );
}
