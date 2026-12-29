import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";

/**
 * يحوّل النص إلى صيغة نطق عربية واضحة (نفس القاعدة في src/lib/speech.js).
 */
function toSpeechText(text: string) {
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
 * generateLessonAudio — يولّد صوت شريحة واحدة من درس ويخزّن رابطه في LessonAudio
 * حتى يُعاد استخدامه لكل الطلاب مدى الحياة بلا استهلاك رصيد تكاملات.
 * لو الصوت موجود مسبقاً بنفس إصدار النص يعيد رابطه المخزّن. لوحة المالك فقط.
 */
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const { cert_type, lesson_order, slide_index, text, voice = "honey", text_version } = body || {};
    if (!cert_type || lesson_order === undefined || slide_index === undefined || !text) {
      return Response.json({ error: "missing fields" }, { status: 400 });
    }
    const version = Number(text_version) || 2;
    const clean = toSpeechText(String(text).trim()).slice(0, 4900);
    if (!clean) return Response.json({ error: "empty text" }, { status: 400 });

    const order = Number(lesson_order);
    const idx = Number(slide_index);

    const existing = await base44.asServiceRole.entities.LessonAudio.filter({
      cert_type,
      lesson_order: order,
      slide_index: idx,
      voice,
    });
    if (existing.length && existing[0].url && (Number(existing[0].text_version) || 1) >= version) {
      return Response.json({ url: existing[0].url, cached: true });
    }

    const res = await base44.asServiceRole.integrations.Core.GenerateSpeech({
      text: clean,
      voice,
      language_code: "ar",
    });
    const url = res?.url;
    if (!url) throw new Error("لم يُرجع محرك الصوت رابطاً");

    const payload = {
      cert_type,
      lesson_order: order,
      slide_index: idx,
      voice,
      url,
      text_version: version,
    };
    if (existing.length) {
      await base44.asServiceRole.entities.LessonAudio.update(existing[0].id, payload);
    } else {
      await base44.asServiceRole.entities.LessonAudio.create(payload);
    }
    return Response.json({ url });
  } catch (error) {
    console.error("generateLessonAudio error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
