import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";

/**
 * generateExamSet — يولّد/يكمّل مجموعة امتحان فريد لشهادة ورقم امتحان محددين وفق بنية SHRM الرسمية:
 * 134 سؤالاً = 80 سؤالاً معرفياً + 54 سؤال حكم ظرفي (SJT)، على ثلاثة أجزاء (45 + 45 + 44).
 * يخزّن الأسئلة في Question مع set_key = "CERT-EXAM-PART". لوحة المالك فقط.
 *
 * - يكمّل أي نقص تلقائياً داخل الجزء المطلوب (لا يحذف الأسئلة الصحيحة عند إعادة المحاولة).
 * - fresh=true يحذف أسئلة الجزء المطلوب فقط ثم يولّده من جديد.
 * - يمنع تكرار الأسئلة (نصاً أو إعادة صياغة قريبة) بين جميع امتحانات الشهادة.
 */

const QUESTIONS_PER_EXAM = 134;

const PART_PLANS = {
  1: {
    knowledge: 27,
    sjt: 18,
    knowledgeDesc: "27 سؤالاً معرفياً: الأفراد (People) 11، المنظمة (Organization) 10، بيئة العمل (Workplace) 6",
    sjtDesc: "18 سؤال حكم ظرفي موزعة: القيادة 6، العلاقات بين الأشخاص 6، الأعمال 6",
    offset: 0,
    count: 45,
  },
  2: {
    knowledge: 27,
    sjt: 18,
    knowledgeDesc: "27 سؤالاً معرفياً: الأفراد (People) 11، المنظمة (Organization) 10، بيئة العمل (Workplace) 6",
    sjtDesc: "18 سؤال حكم ظرفي موزعة: القيادة 6، العلاقات بين الأشخاص 6، الأعمال 6",
    offset: 45,
    count: 45,
  },
  3: {
    knowledge: 26,
    sjt: 18,
    knowledgeDesc: "26 سؤالاً معرفياً: الأفراد 2، المنظمة 3، بيئة العمل 1، ثم كفاءات سلوكية تأسيسية: القيادة 9، الأعمال 6، العلاقات بين الأشخاص 5",
    sjtDesc: "18 سؤال حكم ظرفي موزعة: القيادة 6، العلاقات بين الأشخاص 6، الأعمال 6",
    offset: 90,
    count: 44,
  },
};

const MAX_ROUNDS_PER_CALL = 3;

// ===== أدوات منع تكرار الأسئلة =====

function normalizeArabic(input) {
  return String(input || "")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[إأآٱا]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .toLowerCase();
}

function tokenSet(norm) {
  return new Set(norm.split(" ").filter((w) => w.length > 2));
}

function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const t of a) if (b.has(t)) inter += 1;
  return inter / (a.size + b.size - inter);
}

function makePrint(text) {
  const norm = normalizeArabic(text);
  return { norm, tokens: tokenSet(norm) };
}

function isDuplicate(print, seen) {
  if (!print.norm) return true;
  for (const s of seen) {
    if (s.norm === print.norm) return true;
    if (s.norm.length > 25 && print.norm.length > 25 && jaccard(print.tokens, s.tokens) >= 0.62) return true;
  }
  return false;
}

// أخذ عيّنة موزّعة من النصوص لتضمينها في التوجيه (منع إعادة الصياغة)
function sampleTexts(list, limit) {
  const uniq = [...new Set(list.filter(Boolean))];
  if (uniq.length <= limit) return uniq;
  const step = uniq.length / limit;
  const out = [];
  for (let i = 0; i < limit; i++) out.push(uniq[Math.floor(i * step)]);
  return out;
}

function buildPrompt({ certType, examNo, partNo, levelInstruction, needK, needSjt, avoidTexts }) {
  const lines = [
    `أنت خبير معتمد في كتابة أسئلة امتحانات SHRM (${certType}) باللغة العربية الفصحى.`,
    `اكتب ${needK + needSjt} سؤالاً جديداً وفريداً لامتحان رقم ${examNo} (الجزء ${partNo} من 3) لشهادة ${certType}.`,
    `التوزيع المطلوب بدقة في هذه الدفعة:`,
    ...(needK > 0 ? [`- ${needK} سؤالاً معرفياً (item_type: "knowledge")`] : []),
    ...(needSjt > 0 ? [`- ${needSjt} سؤال حكم ظرفي (item_type: "sjt")`] : []),
    `توجيه التوزيع العام للجزء: ${PART_PLANS[partNo].knowledgeDesc}؛ ${PART_PLANS[partNo].sjtDesc}.`,
    levelInstruction,
    `قواعد إلزامية للتجويد الواقعي:`,
    `1) الأسئلة الظرفية (item_type: "sjt") تبدأ بموقف عمل واقعي تفصيلي من 2–4 أسطر (أسماء عربية، شركة، أرقام، ضغط وقت) ثم سؤال من نوع: ما الإجراء الأكثر فعالية؟ ما الإجراء الأنسب أولاً؟ ما الذي كان يجب فعله؟ وتكون الخيارات سلوكيات/إجراءات متقاربة، والإجابة الصحيحة هي الأمثل المتاح لا الحل المثالي. حذار من الخيارات السخيفة أو الواضحة الخطأ.`,
    `2) الأسئلة المعرفية (item_type: "knowledge") ليست تعريفات حفظ جافة؛ اكتبها كتطبيق أو موقف قصير يختبر فهماً حقيقياً (مثل: موقف يتطلب اختيار الإجراء الصحيح وفق قانون/نموذج/مؤشر). بمستوى CP تكون تطبيقية تشغيلية، وبمستوى SCP تكون تحليلية استراتيجية.`,
    `3) لا تستخدم أي سؤال من الأسئلة الشائعة العامة مثل "ما المقصود بـ HR؟" أو "ما هو التوظيف؟".`,
    `4) وزّع الإجابات الصحيحة تقريباً بالتساوي بين a وb وc وd، وضع الخيار الصحيح في مواضع مختلفة.`,
    `5) لكل سؤال شرح (explanation) من سطرين إلى ثلاثة يوضح لماذا الإجابة صحيحة ولماذا الخيار الأقرب خطأ.`,
    `6) الحقول: question_text، option_a، option_b، option_c، option_d، correct_answer (a/b/c/d)، explanation، item_type (sjt أو knowledge)، domain (للـ knowledge: People أو Organization أو Workplace أو Leadership أو Interpersonal أو Business؛ للـ sjt: Leadership أو Interpersonal أو Business)، competency (اسم الكفاءة).`,
    `7) المحتوى القانوني: التزم بقوانين العمل الفيدرالية الأمريكية المعروفة (Title VII، ADA، FMLA، FLSA، ADEA، OSHA، ERISA، GINA، USERRA، NLRA، WARN، COBRA، HIPAA) دون اختلاق مواد أو قضايا وهمية.`,
    `8) التنويع إلزامي: لا تكرر أي سؤال أو سيناريو أو فكرة من الأسئلة الموجودة أدناه، ولا تعد صياغة سؤال موجود بكلمات مختلفة.`,
    `9) أخرج JSON فقط: كائن فيه مصفوفة questions بعدد ${needK + needSjt} سؤالاً بالضبط.`,
  ];
  if (avoidTexts.length) {
    lines.push(`أسئلة موجودة مسبقاً في بنك ${certType} — ممنوع تكرارها أو إعادة صياغتها أو نسخ سيناريوهاتها:`);
    avoidTexts.forEach((t) => lines.push(`- ${t}`));
  }
  return lines.join("\n");
}

const QUESTION_SCHEMA = {
  type: "object",
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question_text: { type: "string" },
          option_a: { type: "string" },
          option_b: { type: "string" },
          option_c: { type: "string" },
          option_d: { type: "string" },
          correct_answer: { type: "string", enum: ["a", "b", "c", "d"] },
          explanation: { type: "string" },
          item_type: { type: "string", enum: ["knowledge", "sjt"] },
          domain: { type: "string" },
          competency: { type: "string" },
        },
        required: ["question_text", "option_a", "option_b", "option_c", "option_d", "correct_answer", "explanation", "item_type", "domain"],
      },
    },
  },
  required: ["questions"],
};

const KNOWLEDGE_DOMAINS = ["People", "Organization", "Workplace", "Leadership", "Interpersonal", "Business"];
const SJT_DOMAINS = ["Leadership", "Interpersonal", "Business"];

function cleanQuestion(q) {
  const itemType = q?.item_type === "sjt" ? "sjt" : q?.item_type === "knowledge" ? "knowledge" : null;
  const correct = String(q?.correct_answer || "").toLowerCase();
  if (!itemType || !["a", "b", "c", "d"].includes(correct)) return null;
  const domainRaw = String(q?.domain || "");
  const allowed = itemType === "sjt" ? SJT_DOMAINS : KNOWLEDGE_DOMAINS;
  const domain = allowed.includes(domainRaw) ? domainRaw : itemType === "sjt" ? "Leadership" : "People";
  return {
    question_text: String(q.question_text || "").trim(),
    option_a: String(q.option_a || "").trim(),
    option_b: String(q.option_b || "").trim(),
    option_c: String(q.option_c || "").trim(),
    option_d: String(q.option_d || "").trim(),
    correct_answer: correct,
    explanation: String(q.explanation || "").trim(),
    item_type: itemType,
    domain,
    competency: String(q.competency || ""),
  };
}

async function listExamQuestions(base44, certType, examNo) {
  return await base44.asServiceRole.entities.Question.filter({
    certificate_type: certType,
    exam_number: examNo,
    question_type: "exam_simulation",
  });
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const { cert_type, exam_number, part = 1, course_id = "", fresh = false } = body || {};
    const examNo = Number(exam_number);
    const partNo = Number(part);
    if (!cert_type || !examNo || !PART_PLANS[partNo]) {
      return Response.json({ error: "missing or invalid fields" }, { status: 400 });
    }
    const plan = PART_PLANS[partNo];
    const setKey = `${cert_type}-${examNo}-${partNo}`;
    const levelInstruction = cert_type === "SHRM-SCP"
      ? "مستوى SHRM-SCP: المرشح قائد موارد بشرية/شريك أعمال أول يتخذ قرارات استراتيجية. اجعل الأسئلة الظرفية متعددة الأطراف وغامضة وتقيس الموازنة بين الاستراتيجية والمخاطر والامتثال وأصحاب المصلحة، وأجعل المعرفة الوظيفية مرتبطة بالأثر المؤسسي."
      : "مستوى SHRM-CP: المرشح ممارس تشغيلي/تنفيذي ينفّذ السياسات والبرامج. اجعل الأسئلة الظرفية واقعية في مستوى الفريق والمدير المباشر والأخصائي، وأجعل المعرفة الوظيفية تطبيقية دقيقة.";

    // 1) قراءة الحالة الحالية لكل أسئلة الشهادة (لمنع التكرار عبر جميع الامتحانات)
    const certAllBefore = await base44.asServiceRole.entities.Question.filter({
      certificate_type: cert_type,
      question_type: "exam_simulation",
    });

    // 2) الجزء الحالي: حذفه عند الطلب (إعادة توليد كاملة) وإلا نُكمل الناقص فقط
    let partQs = certAllBefore.filter((q) => q.set_key === setKey);
    if (fresh && partQs.length > 0) {
      for (const rec of partQs) {
        try { await base44.asServiceRole.entities.Question.delete(rec.id); } catch (e) { console.error("delete failed", rec.id, e); }
      }
      partQs = [];
    }
    const partIds = new Set(partQs.map((q) => q.id));

    // بنك الأسئلة الموجودة (كل الامتحانات ما عدا هذا الجزء)
    const otherQs = certAllBefore.filter((q) => !partIds.has(q.id) && q.set_key !== setKey);

    const seen = [];
    const seenNorms = new Set();
    const addSeen = (text) => {
      const print = makePrint(text);
      if (!print.norm || seenNorms.has(print.norm)) return;
      seenNorms.add(print.norm);
      seen.push(print);
    };
    otherQs.forEach((q) => addSeen(q.question_text));
    partQs.forEach((q) => addSeen(q.question_text));

    // نصوص للتوجيه: عيّنة من الامتحانات الأخرى + الجزء الحالي
    const avoidTexts = [
      ...sampleTexts(otherQs.map((q) => String(q.question_text || "").slice(0, 130)), 70),
      ...sampleTexts(partQs.map((q) => String(q.question_text || "").slice(0, 130)), 40),
    ];

    let knowledgeCount = partQs.filter((q) => q.item_type !== "sjt").length;
    let sjtCount = partQs.filter((q) => q.item_type === "sjt").length;
    let created = 0;
    let lastError = "";

    // 3) حلقة الإكمال: نطلب الناقص فقط ونعيد المحاولة حتى يكتمل الجزء أو تنتهي الجولات
    for (let round = 0; round < MAX_ROUNDS_PER_CALL; round++) {
      const needK = plan.knowledge - knowledgeCount;
      const needSjt = plan.sjt - sjtCount;
      if (needK <= 0 && needSjt <= 0) break;
      if (partQs.length >= plan.count) break;

      const prompt = buildPrompt({
        certType: cert_type,
        examNo,
        partNo,
        levelInstruction,
        needK: Math.max(0, needK),
        needSjt: Math.max(0, needSjt),
        avoidTexts,
      });

      let res = null;
      try {
        res = await base44.asServiceRole.integrations.Core.InvokeLLM({
          prompt,
          model: "gemini_3_flash",
          add_context_from_internet: true,
          response_json_schema: QUESTION_SCHEMA,
        });
      } catch (llmErr) {
        lastError = llmErr?.message || "تعذّر الاتصال بمحرك التوليد";
        console.error("InvokeLLM failed:", llmErr);
        break; // نترك المتابعة للمحاولة التالية من الواجهة حتى لا نتجاوز زمن الدالة
      }

      const incoming = (Array.isArray(res?.questions) ? res.questions : [])
        .map(cleanQuestion)
        .filter((q) => q && q.question_text.length > 25 && q.option_a && q.option_b && q.option_c && q.option_d && q.explanation.length > 10);

      let acceptedThisRound = 0;
      for (const q of incoming) {
        if (knowledgeCount >= plan.knowledge && sjtCount >= plan.sjt) break;
        if (partQs.length >= plan.count) break;
        if (q.item_type === "sjt" && sjtCount >= plan.sjt) continue;
        if (q.item_type === "knowledge" && knowledgeCount >= plan.knowledge) continue;
        const print = makePrint(q.question_text);
        if (isDuplicate(print, seen)) continue;

        const order = plan.offset + partQs.length + 1;
        await base44.asServiceRole.entities.Question.create({
          ...q,
          course_id: course_id || "",
          question_type: "exam_simulation",
          certificate_type: cert_type,
          exam_number: examNo,
          set_key: setKey,
          order,
        });
        partQs.push({ ...q, order });
        seenNorms.add(print.norm);
        seen.push(print);
        avoidTexts.push(q.question_text.slice(0, 130));
        if (q.item_type === "sjt") sjtCount += 1;
        else knowledgeCount += 1;
        created += 1;
        acceptedThisRound += 1;
      }

      if (acceptedThisRound === 0 && round >= 1) break; // دفعتان بلا نتيجة جديدة: نترك المتابعة للواجهة
    }

    // 4) إجمالي أسئلة الامتحان بعد العملية
    const all = await listExamQuestions(base44, cert_type, examNo);
    const examTotal = all.length;
    const partTotal = all.filter((q) => q.set_key === setKey).length;

    return Response.json({
      set_key: setKey,
      created,
      part_total: partTotal,
      part_target: plan.count,
      exam_total: examTotal,
      total_for_exam: examTotal,
      exam_ready: examTotal >= QUESTIONS_PER_EXAM,
      ...(partTotal < plan.count && lastError ? { error: lastError } : {}),
    });
  } catch (error) {
    console.error("generateExamSet error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
