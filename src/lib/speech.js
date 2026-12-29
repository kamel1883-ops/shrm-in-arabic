import { base44 } from "@/api/base44Client";

// صوت دروس الفيديو: صوت رجل عربي فصيح واضح (يُولَّد عبر AI Gateway في دالة generateLessonAudio).
export const SPEECH_VOICES = [
  { id: "ar_male_onyx", label: "راوي — صوت رجل عربي فصيح" },
];

export const DEFAULT_VOICE = "ar_male_onyx";

// إصدار نص النطق: نرفعه عند تغيير قواعد النطق أو الصوت حتى يعيد المالك توليد الصوت المخزّن.
export const SPEECH_VERSION = 3;

export function getSavedVoice() {
  try {
    const v = localStorage.getItem("shrm_voice");
    return SPEECH_VOICES.some((x) => x.id === v) ? v : DEFAULT_VOICE;
  } catch {
    return DEFAULT_VOICE;
  }
}

export function saveVoice(voice) {
  try { localStorage.setItem("shrm_voice", voice); } catch {}
}

// مصطلحات لاتينية شائعة تُنطق بالعربية بدل ترك الحروف اللاتينية لمحرّك الصوت.
const LATIN_TERMS = [
  [/\bSHRM\s*[-–—]?\s*SCP\b/gi, " إس إتش آر إم سينيور سيرتيفايد بروفيشونال "],
  [/\bSHRM\s*[-–—]?\s*CP\b/gi, " إس إتش آر إم سيرتيفايد بروفيشونال "],
  [/\bSHRM\s+BASK\b/gi, " إس إتش آر إم باسك "],
  [/\bSHRM\b/gi, " إس إتش آر إم "],
  [/\bBASK\b/gi, " باسك "],
  [/\bHRIS\b/gi, " إتش آر آي إس "],
  [/\bHRMS\b/gi, " إتش آر إم إس "],
  [/\bHRBP\b/gi, " إتش آر بي بي "],
  [/\bHRM\b/gi, " إتش آر إم "],
  [/\bHRD\b/gi, " إتش آر دي "],
  [/\bHR\b/gi, " إتش آر "],
  [/\bKPIs?\b/gi, " مؤشرات الأداء الرئيسية "],
  [/\bROI\b/gi, " العائد على الاستثمار "],
  [/\bSWOT\b/gi, " سوات "],
  [/\bPESTLE?\b/gi, " بستل "],
  [/\bSMART\b/gi, " سمارت "],
  [/\bSTAR\b/gi, " ستار "],
  [/\bADKAR\b/gi, " أدكار "],
  [/\bSJT\b/gi, " إس جيه تي "],
  [/\bDEI\b/gi, " التنوع والمساواة والشمول "],
  [/\bEEO\b/gi, " إي إي أو "],
  [/\bOSHA\b/gi, " أوشا "],
  [/\bFLSA\b/gi, " إف إل إس إيه "],
  [/\bFMLA\b/gi, " إف إم إل إيه "],
  [/\bHIPAA\b/gi, " هيبا "],
  [/\bATS\b/gi, " إيه تي إس "],
  [/\bLMS\b/gi, " إل إم إس "],
  [/\bLXP\b/gi, " إل إكس بي "],
  [/\bSOPs?\b/gi, " إجراءات التشغيل القياسية "],
  [/\bRFP\b/gi, " طلب عرض سعر "],
  [/\bMOU\b/gi, " مذكرة تفاهم "],
  [/\bNDA\b/gi, " اتفاقية سرية "],
  [/\bESG\b/gi, " إي إس جي "],
  [/\bCSR\b/gi, " المسؤولية الاجتماعية للشركات "],
  [/\bCHRO\b/gi, " مدير الموارد البشرية "],
  [/\bCEO\b/gi, " الرئيس التنفيذي "],
  [/\bCFO\b/gi, " المدير المالي "],
  [/\bCOO\b/gi, " مدير العمليات "],
  [/\bCTO\b/gi, " مدير التقنية "],
  [/\bSVP\b/gi, " نائب رئيس أول "],
  [/\bVP\b/gi, " نائب الرئيس "],
  [/\bMBA\b/gi, " ماجستير إدارة الأعمال "],
  [/\bPhD\b/gi, " دكتوراه "],
  [/\bL&D\b/gi, " التعلم والتطوير "],
  [/\bT&D\b/gi, " التدريب والتطوير "],
  [/\bC&B\b/gi, " التعويضات والمزايا "],
  [/\bO\*NET\b/gi, " أو نت "],
  [/\bONET\b/gi, " أو نت "],
  [/\bKSAOs?\b/gi, " كيه إس إيه أو "],
  [/\bADDIE\b/gi, " أدي "],
  [/\bQ1\b/gi, " الربع الأول "],
  [/\bQ2\b/gi, " الربع الثاني "],
  [/\bQ3\b/gi, " الربع الثالث "],
  [/\bQ4\b/gi, " الربع الرابع "],
];

/**
 * يحوّل النص إلى نص عربي خالص مناسب للنطق:
 * - يستبدل الاختصارات والمصطلحات اللاتينية المعروفة بصيغتها العربية.
 * - يحذف أي حروف أو كلمات إنجليزية متبقية (كانت تسبب نطقاً غريباً).
 * - يحذف الرموز والروابط والإيموجي والتنسيق، ويحوّل & إلى «و» و % إلى «بالمئة».
 * يُستخدم عند توليد الصوت فقط؛ النص المعروض للطالب يبقى كما هو.
 */
export function toSpeechText(text) {
  let s = String(text || "");
  if (!s.trim()) return "";
  // محارف اتجاه/عرض وروابط وتنسيق
  s = s.replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, " ");
  s = s.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, " ");
  s = s.replace(/https?:\/\/\S+|www\.\S+/gi, " ");
  s = s.replace(/[\*_#`>~|^]/g, " ");
  // عروض الأسعار والشرطات والرموز بين الأرقام
  s = s.replace(/(\d)[,٬](\d)/g, "$1$2").replace(/(\d)[,٬](\d)/g, "$1$2");
  // المصطلحات المعروفة قبل حذف اللاتينية
  for (const [re, rep] of LATIN_TERMS) s = s.replace(re, rep);
  // أي كلمة لاتينية متبقية (تشمل اختصارات وأسماء إنجليزية) تُحذف
  s = s.replace(/[A-Za-z0-9]*[A-Za-z][A-Za-z0-9'’._-]*/g, " ");
  // رموز أخرى
  s = s.replace(/&/g, " و ");
  s = s.replace(/%/g, " بالمئة ");
  s = s.replace(/\s*[\/\\]\s*/g, "، ");
  s = s.replace(/[=+]/g, " ");
  s = s.replace(/[\(\)\[\]\{\}<>«»"“”'’`]/g, " ");
  // إبقاء العربية والأرقام وعلامات الوقف فقط
  s = s.replace(/[^\u0600-\u06FF\u0750-\u077F0-9\s\.،؛:!?؟]/g, " ");
  // تنظيف علامات الوقف والمسافات
  s = s.replace(/\s+([،؛:!?؟.])/g, "$1");
  s = s.replace(/([،؛:!?؟])(?=[^\s\d])/g, "$1 ");
  s = s.replace(/([،؛:])(?:\s*[،؛:])+/g, "$1");
  s = s.replace(/\.{2,}/g, ".");
  s = s.replace(/(^|\s)و\s*([،؛:!?؟.])/g, "$1$2");
  s = s.replace(/^[\s،؛:.,\-–—]+/, "").replace(/[\s،؛:\-–—]+$/, "");
  s = s.replace(/\s{2,}/g, " ").trim();
  return s;
}

/**
 * يولّد صوتاً عربياً للنص ويخزّنه في المتصفح حسب (مفتاح + صوت).
 * يعيد رابط MP3 أو null عند الفشل.
 */
export async function fetchSpeechUrl({ text, voice = DEFAULT_VOICE, cacheKey }) {
  const clean = toSpeechText(text);
  if (!clean) return null;
  const key = cacheKey ? `${cacheKey}:${voice}` : null;
  if (key) {
    try {
      const cached = localStorage.getItem(key);
      if (cached) return cached;
    } catch {}
  }
  const res = await base44.integrations.Core.GenerateSpeech({
    text: clean.slice(0, 4900),
    voice,
    language_code: "ar",
  });
  const url = res?.url || null;
  if (url && key) {
    try { localStorage.setItem(key, url); } catch {}
  }
  return url;
}

export function buildNarrationText(slide) {
  if (!slide) return "";
  if (slide.narration) return slide.narration;
  if (slide.body) return slide.body;
  const bullets = Array.isArray(slide.bullets) ? slide.bullets.join(". ") : "";
  return bullets;
}

/** النص المرسل لمحرّك الصوت (نطق واضح للأسماء والمصطلحات). */
export function buildSpeechText(slide) {
  return toSpeechText(buildNarrationText(slide));
}

/**
 * تقسيم نص الشرح إلى مقاطع قصيرة تظهر كنصّ مصاحب (ترجمة) على الفيديو.
 * كل مقطع جملة أو جزء قصير منها (حتى maxLen حرفاً).
 */
export function splitCaptionChunks(text, maxLen = 120) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const sentences = clean.split(/(?<=[.!؟?؛;:])\s+/).map((s) => s.trim()).filter(Boolean);
  const chunks = [];
  const splitLong = (sentence) => {
    const out = [];
    let line = "";
    for (const w of sentence.split(" ")) {
      const test = line ? `${line} ${w}` : w;
      if (test.length > maxLen && line) { out.push(line); line = w; } else line = test;
    }
    if (line) out.push(line);
    return out;
  };
  for (const sent of sentences) {
    const parts = sent.length > maxLen ? splitLong(sent) : [sent];
    for (const p of parts) {
      const last = chunks[chunks.length - 1];
      if (last && (last.length + 1 + p.length) <= maxLen) chunks[chunks.length - 1] = `${last} ${p}`;
      else chunks.push(p);
    }
  }
  return chunks;
}

/** فهرس المقطع الظاهر عند نسبة تقدّم معيّنة (0..1) من صوت الشريحة. */
export function captionIndexAt(chunks, ratio) {
  if (!Array.isArray(chunks) || chunks.length === 0) return -1;
  const weights = chunks.map((c) => c.length + 8);
  const total = weights.reduce((a, b) => a + b, 0);
  const target = Math.max(0, Math.min(0.9999, Number(ratio) || 0)) * total;
  let acc = 0;
  for (let i = 0; i < chunks.length; i++) {
    acc += weights[i];
    if (target < acc) return i;
  }
  return chunks.length - 1;
}
