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
 * يولّد صوتاً عربياً للنص ويخزّنه في المتصفح حسب (مفتاح + صوت).
 * يعيد رابط MP3 أو null عند الفشل.
 */
export async function fetchSpeechUrl({ text, voice = DEFAULT_VOICE, cacheKey }) {
  const clean = String(text || "").trim();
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
