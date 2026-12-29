import { base44 } from "@/api/base44Client";
import { DEFAULT_VOICE, SPEECH_VERSION, buildSpeechText } from "@/lib/speech";

/**
 * صوت الدروس يُولَّد مرة واحدة فقط (من لوحة المالك) ويُحفظ في LessonAudio.
 * مشاهدة الطالب لا تنادي خدمة الصوت إطلاقاً — تجلب الروابط المخزّنة فقط.
 */

export function lessonAudioKey(certType, lessonOrder, slideIndex) {
  return `${certType}:${lessonOrder}:${slideIndex}`;
}

/**
 * يجلب خريطة (رقم الشريحة → رابط الصوت) من قاعدة البيانات.
 * minVersion: أقل إصدار نص مقبول (المالك يستخدمه لإعادة توليد الصوت القديم بعد تحسين النطق).
 */
export async function loadLessonAudioMap(certType, lessonOrder, voice = DEFAULT_VOICE, minVersion = 0) {
  try {
    const list = await base44.entities.LessonAudio.filter(
      { cert_type: certType, lesson_order: Number(lessonOrder), voice },
      "slide_index",
      200
    );
    const map = {};
    list.forEach((r) => {
      const v = Number(r.text_version) || 1;
      if (r.url && r.slide_index !== undefined && v >= minVersion) map[r.slide_index] = r.url;
    });
    return map;
  } catch (e) {
    console.error("loadLessonAudioMap", e);
    return {};
  }
}

/** يجلب حالة صوت كل الدروس (عدد الشرائح المجهّزة لكل درس). للمالك. */
export async function loadAllLessonAudioCounts(voice = DEFAULT_VOICE, minVersion = 0) {
  const counts = {};
  try {
    const list = await base44.entities.LessonAudio.filter({ voice }, "-created_date", 2000);
    list.forEach((r) => {
      const v = Number(r.text_version) || 1;
      if (!r.url || v < minVersion) return;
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
 * النص يُرسل بصيغة النطق (toSpeechText) مع رقم إصدار النص.
 * يعيد خريطة كاملة (رقم الشريحة → رابط).
 */
export async function ensureLessonAudio({ certType, lessonOrder, slides, existing = {}, voice = DEFAULT_VOICE, onProgress }) {
  const out = { ...existing };
  const missing = [];
  (slides || []).forEach((s, i) => {
    if (!out[i] && buildSpeechText(s)) missing.push(i);
  });
  for (let k = 0; k < missing.length; k++) {
    const i = missing[k];
    onProgress?.({ done: k, total: missing.length });
    const res = await base44.functions.invoke("generateLessonAudio", {
      cert_type: certType,
      lesson_order: Number(lessonOrder),
      slide_index: i,
      text: buildSpeechText(slides[i]),
      text_version: SPEECH_VERSION,
      voice,
    });
    if (res?.data?.error) throw new Error(res.data.error);
    if (res?.data?.url) out[i] = res.data.url;
    onProgress?.({ done: k + 1, total: missing.length });
  }
  return out;
}
