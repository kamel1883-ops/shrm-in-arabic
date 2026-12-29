import { base44 } from "@/api/base44Client";
import { DEFAULT_VOICE, buildNarrationText } from "@/lib/speech";

/**
 * صوت الدروس يُولَّد مرة واحدة فقط (من لوحة المالك) ويُحفظ في LessonAudio.
 * مشاهدة الطالب لا تنادي خدمة الصوت إطلاقاً — تجلب الروابط المخزّنة فقط.
 */

export function lessonAudioKey(certType, lessonOrder, slideIndex) {
  return `${certType}:${lessonOrder}:${slideIndex}`;
}

/** يجلب خريطة (رقم الشريحة → رابط الصوت) من قاعدة البيانات. */
export async function loadLessonAudioMap(certType, lessonOrder, voice = DEFAULT_VOICE) {
  try {
    const list = await base44.entities.LessonAudio.filter(
      { cert_type: certType, lesson_order: Number(lessonOrder), voice },
      "slide_index",
      200
    );
    const map = {};
    list.forEach((r) => {
      if (r.url && r.slide_index !== undefined) map[r.slide_index] = r.url;
    });
    return map;
  } catch (e) {
    console.error("loadLessonAudioMap", e);
    return {};
  }
}

/** يجلب حالة صوت كل الدروس (عدد الشرائح المجهّزة لكل درس). للمالك. */
export async function loadAllLessonAudioCounts(voice = DEFAULT_VOICE) {
  const counts = {};
  try {
    const list = await base44.entities.LessonAudio.filter({ voice }, "-created_date", 2000);
    list.forEach((r) => {
      if (!r.url) return;
      const key = `${r.cert_type}:${r.lesson_order}`;
      if (!counts[key]) counts[key] = new Set();
      counts[key].add(r.slide_index);
    });
  } catch (e) {
    console.error("loadAllLessonAudioCounts", e);
  }
  const out = {};
  Object.keys(counts).forEach((k) => { out[k] = counts[k].size; });
  return out;
}

/**
 * يولّد صوت الشرائح الناقصة فقط ويخزّنه في قاعدة البيانات. للمالك فقط.
 * يعيد خريطة كاملة (رقم الشريحة → رابط).
 */
export async function ensureLessonAudio({ certType, lessonOrder, slides, existing = {}, voice = DEFAULT_VOICE, onProgress }) {
  const out = { ...existing };
  const missing = [];
  (slides || []).forEach((s, i) => {
    if (!out[i] && buildNarrationText(s)) missing.push(i);
  });
  for (let k = 0; k < missing.length; k++) {
    const i = missing[k];
    onProgress?.({ done: k, total: missing.length });
    const res = await base44.functions.invoke("generateLessonAudio", {
      cert_type: certType,
      lesson_order: Number(lessonOrder),
      slide_index: i,
      text: buildNarrationText(slides[i]),
      voice,
    });
    if (res?.data?.error) throw new Error(res.data.error);
    if (res?.data?.url) out[i] = res.data.url;
    onProgress?.({ done: k + 1, total: missing.length });
  }
  return out;
}
