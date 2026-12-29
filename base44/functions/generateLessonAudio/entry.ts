import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";

/**
 * يحوّل النص إلى نص عربي خالص مناسب للنطق (نفس القواعد في src/lib/speech.js).
 */
function toSpeechText(text: string) {
  let s = String(text || "");
  if (!s.trim()) return "";
  s = s.replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, " ");
  s = s.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, " ");
  s = s.replace(/https?:\/\/\S+|www\.\S+/gi, " ");
  s = s.replace(/[\*_#`>~|^]/g, " ");
  s = s.replace(/(\d)[,٬](\d)/g, "$1$2").replace(/(\d)[,٬](\d)/g, "$1$2");

  const terms: [RegExp, string][] = [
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
  for (const [re, rep] of terms) s = s.replace(re, rep);

  // حذف أي كلمة لاتينية متبقية (كانت تسبب نطقاً غريباً)
  s = s.replace(/[A-Za-z0-9]*[A-Za-z][A-Za-z0-9'’._-]*/g, " ");
  s = s.replace(/&/g, " و ");
  s = s.replace(/%/g, " بالمئة ");
  s = s.replace(/\s*[\/\\]\s*/g, "، ");
  s = s.replace(/[=+]/g, " ");
  s = s.replace(/[\(\)\[\]\{\}<>«»"“”'’`]/g, " ");
  s = s.replace(/[^\u0600-\u06FF\u0750-\u077F0-9\s\.،؛:!?؟]/g, " ");
  s = s.replace(/\s+([،؛:!?؟.])/g, "$1");
  s = s.replace(/([،؛:!?؟])(?=[^\s\d])/g, "$1 ");
  s = s.replace(/([،؛:])(?:\s*[،؛:])+/g, "$1");
  s = s.replace(/\.{2,}/g, ".");
  s = s.replace(/(^|\s)و\s*([،؛:!?؟.])/g, "$1$2");
  s = s.replace(/^[\s،؛:.,\-–—]+/, "").replace(/[\s،؛:\-–—]+$/, "");
  s = s.replace(/\s{2,}/g, " ").trim();
  return s;
}

// ملف الصوت: رجل عربي فصيح واضح عبر AI Gateway (OpenAI gpt-4o-mini-tts — صوت onyx).
const VOICE_ID = "ar_male_onyx";
const TTS_MODEL = "gpt_4o_mini_tts";
const TTS_VOICE = "onyx";
const TTS_INSTRUCTIONS =
  "اقرأ النص بالعربية الفصحى بصوت رجل واضح ودافئ ومتمكّن، بأسلوب معلّم محترف، بسرعة متوسطة ونطق سليم. لا تنطق أي رمز أو حرف إنجليزي، ولا تضف أي كلمات من عندك.";
const FALLBACK_VOICE = "storm";
const MAX_INPUT = 3800;

function splitForTts(text: string): string[] {
  if (text.length <= MAX_INPUT) return [text];
  const sentences = text.split(/(?<=[.!؟?؛:])\s+/).filter(Boolean);
  const chunks: string[] = [];
  let cur = "";
  for (const s of sentences) {
    if (cur && `${cur} ${s}`.length > MAX_INPUT) {
      chunks.push(cur.trim());
      cur = s;
    } else {
      cur = cur ? `${cur} ${s}` : s;
    }
  }
  if (cur.trim()) chunks.push(cur.trim());
  const out: string[] = [];
  for (const c of chunks) {
    if (c.length <= MAX_INPUT) out.push(c);
    else for (let i = 0; i < c.length; i += MAX_INPUT) out.push(c.slice(i, i + MAX_INPUT));
  }
  return out;
}

async function gatewaySpeech(base44: any, text: string): Promise<string> {
  const gw = base44.asServiceRole.aiGateway?.connection?.();
  if (!gw?.baseURL || !gw?.token) throw new Error("aiGateway connection unavailable");
  const chunks = splitForTts(text);
  const parts: Uint8Array[] = [];
  for (const chunk of chunks) {
    const res = await fetch(`${String(gw.baseURL).replace(/\/$/, "")}/audio/speech`, {
      method: "POST",
      headers: {
        ...(gw.headers || {}),
        Authorization: `Bearer ${gw.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: TTS_MODEL,
        input: chunk,
        voice: TTS_VOICE,
        instructions: TTS_INSTRUCTIONS,
        language: "ar",
        response_format: "mp3",
      }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`AI gateway TTS error (${res.status}): ${detail.slice(0, 200)}`);
    }
    parts.push(new Uint8Array(await res.arrayBuffer()));
  }
  const total = parts.reduce((n, b) => n + b.length, 0);
  const merged = new Uint8Array(total);
  let off = 0;
  for (const b of parts) { merged.set(b, off); off += b.length; }
  const file = new File([merged], "lesson-audio.mp3", { type: "audio/mpeg" });
  const up = await base44.asServiceRole.integrations.Core.UploadFile({ file });
  const url = up?.file_url || up?.url;
  if (!url) throw new Error("لم يُرجع رفع الصوت رابطاً");
  return url;
}

async function synthesize(base44: any, text: string): Promise<string> {
  try {
    return await gatewaySpeech(base44, text);
  } catch (err: any) {
    console.warn("AI gateway TTS failed, falling back to GenerateSpeech:", err?.message);
    const res = await base44.asServiceRole.integrations.Core.GenerateSpeech({
      text: text.slice(0, 4900),
      voice: FALLBACK_VOICE,
      language_code: "ar",
    });
    const url = res?.url;
    if (!url) throw new Error("لم يُرجع محرك الصوت رابطاً");
    return url;
  }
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
    const { cert_type, lesson_order, slide_index, text, text_version } = body || {};
    if (!cert_type || lesson_order === undefined || slide_index === undefined || !text) {
      return Response.json({ error: "missing fields" }, { status: 400 });
    }
    const version = Number(text_version) || 3;
    const clean = toSpeechText(String(text).trim()).slice(0, 4900);
    if (!clean) return Response.json({ error: "empty text" }, { status: 400 });

    const order = Number(lesson_order);
    const idx = Number(slide_index);
    const voice = VOICE_ID;

    const existing = await base44.asServiceRole.entities.LessonAudio.filter({
      cert_type,
      lesson_order: order,
      slide_index: idx,
      voice,
    });
    if (existing.length && existing[0].url && (Number(existing[0].text_version) || 1) >= version) {
      return Response.json({ url: existing[0].url, cached: true });
    }

    const url = await synthesize(base44, clean);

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
