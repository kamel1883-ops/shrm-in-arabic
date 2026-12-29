import React from "react";
import { BarChart3, ListOrdered, Columns2, UserRound, Table2, Quote } from "lucide-react";

/**
 * يرسم العنصر المرئي لشريحة تعليمية: بيانات، مخطط أعمدة، خطوات، مقارنة، حالة موظف، جدول، اقتباس، أو مشهد مصوّر.
 * visual = {
 *   type: "stat" | "bars" | "steps" | "compare" | "persona" | "table" | "quote" | "image",
 *   title, stat, statLabel, source, items:[{label,value,display}], steps:[..] | items:[..],
 *   left:{title,points:[]}, right:{title,points:[]}, columns:[], rows:[[]],
 *   name, role, quote, context, text, author, scene, caption
 * }
 */

// مشاهد الصور حسب حدث الشريحة — تُستخدم في بطاقة "image" وكخلفية لكل شريحة في مشغّل الفيديو.
export const SCENES = {
  strategy: "/images/scene-strategy.jpg",
  data: "/images/scene-data.jpg",
  training: "/images/scene-training.jpg",
  people: "/images/scene-people.jpg",
  interview: "/images/scene-interview.jpg",
  leadership: "/images/scene-leadership.jpg",
  conflict: "/images/scene-conflict.jpg",
  change: "/images/scene-change.jpg",
  compensation: "/images/scene-compensation.jpg",
  safety: "/images/scene-safety.jpg",
};

export const SCENE_KEYS = Object.keys(SCENES);

// كلمات مفتاحية عربية/إنجليزية لاختيار الصورة المناسبة لموضوع الشريحة.
const SCENE_KEYWORDS = [
  ["interview", ["مقابل", "مرشح", "توظيف", "استقطاب", "تعيين", "Onboarding", "اندماج", "فحص", "عرض وظيفي"]],
  ["compensation", ["أجر", "رواتب", "راتب", "تعويض", "حوافز", "حافز", "مزايا", "مكافآ", "العلاو", "عدالة داخلية"]],
  ["safety", ["سلامة", "صحة مهنية", "حوادث", "حادث", "وقاية", "طوارئ", "مخاطر", "بيئة عمل آمنة"]],
  ["conflict", ["نزاع", "خلاف", "شكوى", "تأديب", "تحقيق", "أخلاق", "سلوك مهني", "إبلاغ", "انتقام", "وساطة", "تحرش", "تمييز"]],
  ["change", ["تغيير", "تحوّل", "التحول", "إعادة تنظيم", "دمج", "استحواذ", "مقاومة", "ADKAR", "إطلاق نظام"]],
  ["data", ["بيانات", "تحليل", "تحليلات", "مؤشر", "قياس", "إحصاء", "تقرير", "تقارير", "مقاييس", "لوحة قيادة"]],
  ["training", ["تدريب", "تعلّم", "تعلم", "تطوير", "كفايات", "كفاءات", "مهار", "تأهيل", "كيركباتريك"]],
  ["leadership", ["قياد", "قائد", "قادة", "مدير", "نفوذ", "مجلس", "حوكمة", "شراكة", "اجتماع"]],
  ["strategy", ["استراتيج", "تخطيط", "رؤية", "رسالة", "أهداف", "تنافس", "مستقبل", "قوى عاملة", "نموذج العمل"]],
  ["people", ["موظف", "فريق", "مواهب", "ثقافة", "انخراط", "احتفاظ", "علاقات", "موارد بشرية", "تواصل", "إدارة الأداء"]],
];

function sceneKeyFromText(text) {
  const hay = String(text || "");
  if (!hay.trim()) return "";
  for (const [key, words] of SCENE_KEYWORDS) {
    if (words.some((w) => hay.includes(w))) return key;
  }
  return "";
}

export function resolveScene(scene) {
  if (!scene) return SCENES.strategy;
  const s = String(scene).trim();
  if (SCENES[s]) return SCENES[s];
  if (/^(https?:)?\//.test(s)) return s;
  const byText = sceneKeyFromText(s);
  return byText ? SCENES[byText] : SCENES.strategy;
}

/**
 * يختار صورة الخلفية للشريحة حسب حدثها:
 * bgScene المحدّد من المحتوى، ثم مشهد العنصر المرئي، ثم كلمات العنوان/النقاط/النص.
 */
export function resolveSlideScene(slide, idx = 0) {
  const visual = slide?.visual || {};
  if (visual.type === "image" && visual.scene) {
    const s = String(visual.scene).trim();
    if (SCENES[s]) return SCENES[s];
    if (/^(https?:)?\//.test(s)) return s;
  }
  const raw = String(slide?.bgScene || visual.scene || "").trim();
  if (SCENES[raw]) return SCENES[raw];
  if (/^(https?:)?\//.test(raw)) return raw;
  const byRaw = sceneKeyFromText(raw);
  if (byRaw) return SCENES[byRaw];

  const hay = [
    slide?.heading,
    slide?.takeaway,
    visual.title,
    visual.caption,
    visual.context,
    visual.statLabel,
    visual.quote,
    visual.text,
    ...(Array.isArray(slide?.bullets) ? slide.bullets : []),
  ].filter(Boolean).join(" ");
  const byText = sceneKeyFromText(hay);
  if (byText) return SCENES[byText];
  return SCENES[SCENE_KEYS[Math.abs(Number(idx) || 0) % SCENE_KEYS.length]];
}

export default function SlideVisual({ visual, dark = true, className = "" }) {
  if (!visual || !visual.type) return null;

  const card = dark
    ? "bg-white/[0.04] border-white/10 text-white"
    : "bg-white border-slate-200 text-slate-800 shadow-sm";
  const muted = dark ? "text-white/55" : "text-slate-500";
  const strong = dark ? "text-white" : "text-slate-900";
  const accent = "text-amber-400";
  const frame = `rounded-2xl border p-4 md:p-5 h-full flex flex-col ${card} ${className}`;

  if (visual.type === "image") {
    return (
      <div className={`relative overflow-hidden rounded-2xl border ${dark ? "border-white/10" : "border-slate-200"} h-full min-h-[180px]`}>
        <img src={resolveScene(visual.scene)} alt={visual.title || "مشهد تدريبي"} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(6,12,28,0.15) 0%, rgba(6,12,28,0.88) 100%)" }} />
        <div className="relative h-full flex flex-col justify-end p-4 md:p-5 min-h-[180px]">
          {visual.stat && (
            <div className="mb-2">
              <div className="text-3xl md:text-4xl font-bold text-amber-400 font-heading leading-none">{visual.stat}</div>
              {visual.statLabel && <div className="text-white/80 text-xs mt-1">{visual.statLabel}</div>}
            </div>
          )}
          {visual.caption && <p className="text-white/85 text-sm leading-relaxed">{visual.caption}</p>}
          {visual.source && <p className="text-white/45 text-[10px] mt-1">{visual.source}</p>}
        </div>
      </div>
    );
  }

  if (visual.type === "stat") {
    return (
      <div className={frame}>
        <div className={`flex items-center gap-2 text-xs font-medium mb-3 ${muted}`}>
          <BarChart3 className={`w-4 h-4 ${accent}`} /> {visual.title || "رقم يستحق الانتباه"}
        </div>
        <div className="flex-1 flex flex-col items-center justify-center text-center py-2">
          <div className="text-5xl md:text-6xl font-bold font-heading text-amber-400 leading-none">{visual.stat}</div>
          {visual.statLabel && <p className={`mt-3 text-sm leading-relaxed max-w-xs ${dark ? "text-white/80" : "text-slate-600"}`}>{visual.statLabel}</p>}
        </div>
        {visual.source && <p className={`text-[11px] mt-2 ${muted}`}>المصدر: {visual.source}</p>}
      </div>
    );
  }

  if (visual.type === "bars") {
    const items = Array.isArray(visual.items) ? visual.items : [];
    const max = Math.max(1, ...items.map(i => Number(i.value) || 0));
    const palette = ["#F59E0B", "#60A5FA", "#34D399", "#A78BFA", "#F472B6", "#FBBF24"];
    return (
      <div className={frame}>
        <div className={`flex items-center gap-2 text-xs font-medium mb-4 ${muted}`}>
          <BarChart3 className={`w-4 h-4 ${accent}`} /> {visual.title || "بيانات"}
        </div>
        <div className="flex-1 flex flex-col justify-center space-y-3">
          {items.map((item, i) => (
            <div key={i}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className={dark ? "text-white/80" : "text-slate-700"}>{item.label}</span>
                <span className={`font-bold ${strong}`}>{item.display ?? item.value}{item.unit || ""}</span>
              </div>
              <div className={`h-2.5 rounded-full overflow-hidden ${dark ? "bg-white/10" : "bg-slate-100"}`}>
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${Math.max(4, ((Number(item.value) || 0) / max) * 100)}%`, background: palette[i % palette.length] }}
                />
              </div>
            </div>
          ))}
        </div>
        {visual.source && <p className={`text-[11px] mt-3 ${muted}`}>المصدر: {visual.source}</p>}
      </div>
    );
  }

  if (visual.type === "steps") {
    const items = Array.isArray(visual.items) ? visual.items : Array.isArray(visual.steps) ? visual.steps : [];
    return (
      <div className={frame}>
        <div className={`flex items-center gap-2 text-xs font-medium mb-4 ${muted}`}>
          <ListOrdered className={`w-4 h-4 ${accent}`} /> {visual.title || "خطوات"}
        </div>
        <ol className="flex-1 flex flex-col justify-center space-y-2.5">
          {items.map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="shrink-0 w-6 h-6 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-400 text-xs font-bold flex items-center justify-center">
                {i + 1}
              </span>
              <span className={`text-sm leading-relaxed ${dark ? "text-white/85" : "text-slate-700"}`}>
                {typeof step === "string" ? step : step.label}
              </span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  if (visual.type === "compare") {
    const col = (side, tone) => (
      <div className={`rounded-xl p-3 border ${dark ? "bg-white/[0.03] border-white/10" : "bg-slate-50 border-slate-200"}`}>
        <p className={`text-xs font-bold mb-2 ${tone}`}>{side?.title}</p>
        <ul className="space-y-1.5">
          {(side?.points || []).map((p, i) => (
            <li key={i} className={`text-xs leading-relaxed flex items-start gap-1.5 ${dark ? "text-white/80" : "text-slate-700"}`}>
              <span className="mt-1.5 w-1 h-1 rounded-full bg-current opacity-60 shrink-0" /> {p}
            </li>
          ))}
        </ul>
      </div>
    );
    return (
      <div className={frame}>
        <div className={`flex items-center gap-2 text-xs font-medium mb-3 ${muted}`}>
          <Columns2 className={`w-4 h-4 ${accent}`} /> {visual.title || "مقارنة"}
        </div>
        <div className="flex-1 grid grid-cols-2 gap-3 items-stretch">
          {col(visual.left, "text-amber-400")}
          {col(visual.right, dark ? "text-sky-300" : "text-sky-600")}
        </div>
      </div>
    );
  }

  if (visual.type === "persona") {
    const initials = String(visual.name || "؟").trim().slice(0, 2);
    return (
      <div className={frame}>
        <div className={`flex items-center gap-2 text-xs font-medium mb-3 ${muted}`}>
          <UserRound className={`w-4 h-4 ${accent}`} /> {visual.title || "موقف من بيئة العمل"}
        </div>
        <div className="flex-1 flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-black font-bold flex items-center justify-center text-sm shrink-0">
              {initials}
            </div>
            <div>
              <p className={`text-sm font-bold ${strong}`}>{visual.name}</p>
              {visual.role && <p className={`text-xs ${muted}`}>{visual.role}</p>}
            </div>
          </div>
          {visual.quote && (
            <p className={`text-sm leading-relaxed italic border-r-2 border-amber-400 pr-3 ${dark ? "text-white/90" : "text-slate-700"}`}>
              «{visual.quote}»
            </p>
          )}
          {visual.context && <p className={`text-xs mt-3 leading-relaxed ${muted}`}>{visual.context}</p>}
        </div>
      </div>
    );
  }

  if (visual.type === "table") {
    const columns = visual.columns || [];
    const rows = visual.rows || [];
    return (
      <div className={frame}>
        <div className={`flex items-center gap-2 text-xs font-medium mb-3 ${muted}`}>
          <Table2 className={`w-4 h-4 ${accent}`} /> {visual.title || "جدول"}
        </div>
        <div className="flex-1 overflow-auto">
          <table className="w-full text-xs text-right">
            {columns.length > 0 && (
              <thead>
                <tr className={dark ? "text-amber-300" : "text-amber-600"}>
                  {columns.map((c, i) => <th key={i} className="py-2 px-2 font-bold border-b border-current/20">{c}</th>)}
                </tr>
              </thead>
            )}
            <tbody>
              {rows.map((row, r) => (
                <tr key={r} className={dark ? "border-b border-white/5" : "border-b border-slate-100"}>
                  {row.map((cell, c) => (
                    <td key={c} className={`py-2 px-2 leading-relaxed ${c === 0 ? "font-medium " + strong : muted}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (visual.type === "quote") {
    return (
      <div className={frame}>
        <div className={`flex items-center gap-2 text-xs font-medium mb-3 ${muted}`}>
          <Quote className={`w-4 h-4 ${accent}`} /> {visual.title || "فكرة مفتاحية"}
        </div>
        <div className="flex-1 flex flex-col justify-center">
          <p className={`text-base md:text-lg font-heading font-semibold leading-relaxed ${strong}`}>«{visual.text}»</p>
          {visual.author && <p className={`text-xs mt-3 ${muted}`}>— {visual.author}</p>}
        </div>
      </div>
    );
  }

  return null;
}
