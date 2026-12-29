import { base44 } from "@/api/base44Client";

// أصوات Base44 المدعومة للعربية — نستخدم "honey" افتراضياً لأنه أدفأ وأنسب للشرح التعليمي.
export const SPEECH_VOICES = [
  { id: "honey", label: "هَني — دافئ وهادئ" },
  { id: "sunny", label: "سَني — مشرق" },
  { id: "river", label: "ريفر — متوازن" },
  { id: "storm", label: "ستورم — رسمي موثوق" },
  { id: "spark", label: "سبارك — نشيط" },
];

export const DEFAULT_VOICE = "honey";

// إصدار نص النطق: نرفعه عند تغيير قواعد النطق حتى يعيد المالك توليد الصوت المخزّن.
export const SPEECH_VERSION = 2;

export function getSavedVoice() {
  try {
    return localStorage.getItem("shrm_voice") || DEFAULT_VOICE;
  } catch {
    return DEFAULT_VOICE;
  }
}

export function saveVoice(voice) {
  try { localStorage.setItem("shrm_voice", voice); } catch {}
}

/**
 * يحوّل النص إلى صيغة نطق عربية واضحة:
 * - SHRM-CP تُنطق: إس إتش آر إم، سيرتيفايد بروفيشونال
 * - SHRM-SCP تُنطق: إس إتش آر إم، سينيور سيرتيفايد بروفيشونال
 * - الاختصارات اللاتينية الشائعة تُكتب صوتياً بالعربية.
 * يُستخدم عند توليد الصوت فقط؛ النص المعروض للطالب يبقى كما هو.
 */
export function toSpeechText(text) {
  let s = String(text || "");
  if (!s.trim()) return "";
  s = s.replace(/[«»"“”*_#]/g, " ");
  s = s.replace(/\bSHRM\s*[-–—]?\s*SCP\b/gi, " إس إتش آر إم، سينيور سيرتيفايد بروفيشونال ");
  s = s.replace(/\bSHRM\s*[-–—]?\s*CP\b/gi, " إس إتش آر إم، سيرتيفايد بروفيشونال ");
  s = s.replace(/\bSHRM\b/gi, " إس إتش آر إم ");
  s = s.replace(/\bSCP\b/g, " سينيور سيرتيفايد بروفيشونال ");
  s = s.replace(/\bCP\b/g, " سيرتيفايد بروفيشونال ");
  s = s.replace(/\bADKAR\b/g, " أدكار ");
  s = s.replace(/\bSJT\b/g, " إس جيه تي ");
  s = s.replace(/\bHR\b/g, " إتش آر ");
  s = s.replace(/\s+/g, " ").trim();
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
