import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";

/**
 * generateExamSet — يولّد ثلث مجموعة امتحان فريد لشهادة ورقم امتحان محددين وفق بنية SHRM الرسمية:
 * 134 سؤالاً = 80 سؤالاً معرفياً + 54 سؤال حكم ظرفي (SJT)، على ثلاثة أجزاء (45 + 45 + 44).
 * يخزّن الأسئلة في Question مع set_key = "CERT-EXAM-PART". لوحة المالك فقط.
 */

const PART_PLANS = {
  1: {
    knowledge: "27 سؤالاً معرفياً: الأفراد (People) 11، المنظمة (Organization) 10، بيئة العمل (Workplace) 6",
    sjt: "18 سؤال حكم ظرفي موزعة: القيادة 6، العلاقات بين الأشخاص 6، الأعمال 6",
    offset: 0,
    count: 45,
  },
  2: {
    knowledge: "27 سؤالاً معرفياً: الأفراد (People) 11، المنظمة (Organization) 10، بيئة العمل (Workplace) 6",
    sjt: "18 سؤال حكم ظرفي موزعة: القيادة 6، العلاقات بين الأشخاص 6، الأعمال 6",
    offset: 45,
    count: 45,
  },
  3: {
    knowledge: "26 سؤالاً معرفياً: الأفراد 2، المنظمة 3، بيئة العمل 1، ثم كفاءات سلوكية تأسيسية: القيادة 9، الأعمال 6، العلاقات بين الأشخاص 5",
    sjt: "18 سؤال حكم ظرفي موزعة: القيادة 6، العلاقات بين الأشخاص 6، الأعمال 6",
    offset: 90,
    count: 44,
  },
};

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const { cert_type, exam_number, part = 1, course_id = "" } = body || {};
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

    const prompt = [
      `أنت خبير معتمد في كتابة أسئلة امتحانات SHRM (${cert_type}) باللغة العربية الفصحى.`,
      `اكتب ${plan.count} سؤالاً جديداً وفريداً لامتحان رقم ${examNo} (الجزء ${partNo} من 3) لشهادة ${cert_type}.`,
      `التوزيع المطلوب بدقة:`,
      `- ${plan.knowledge}`,
      `- ${plan.sjt}`,
      `${levelInstruction}`,
      `قواعد إلزامية للتجويد الواقعي:`,
      `1) الأسئلة الظرفية (item_type: "sjt") تبدأ بموقف عمل واقعي تفصيلي من 2–4 أسطر (أسماء عربية، شركة، أرقام، ضغط وقت) ثم سؤال من نوع: ما الإجراء الأكثر فعالية؟ ما الإجراء الأنسب أولاً؟ ما الذي كان يجب فعله؟ وتكون الخيارات سلوكيات/إجراءات متقاربة، والإجابة الصحيحة هي الأمثل المتاح لا الحل المثالي. حذار من الخيارات السخيفة أو الواضحة الخطأ.`,
      `2) الأسئلة المعرفية (item_type: "knowledge") ليست تعريفات حفظ جافة؛ اكتبها كتطبيق أو موقف قصير يختبر فهماً حقيقياً (مثل: موقف يتطلب اختيار الإجراء الصحيح وفق قانون/نموذج/مؤشر). بمستوى CP تكون تطبيقية تشغيلية، وبمستوى SCP تكون تحليلية استراتيجية.`,
      `3) لا تستخدم أي سؤال من الأسئلة الشائعة العامة مثل "ما المقصود بـ HR؟" أو "ما هو التوظيف؟".`,
      `4) وزّع الإجابات الصحيحة تقريباً بالتساوي بين a وb وc وd، وضع الخيار الصحيح في مواضع مختلفة.`,
      `5) لكل سؤال شرح (explanation) من سطرين إلى ثلاثة يوضح لماذا الإجابة صحيحة ولماذا الخيار الأقرب خطأ.`,
      `6) الحقول: question_text، option_a، option_b، option_c، option_d، correct_answer (a/b/c/d)، explanation، item_type (sjt أو knowledge)، domain (للـ knowledge: People أو Organization أو Workplace أو Leadership أو Interpersonal أو Business؛ للـ sjt: Leadership أو Interpersonal أو Business)، competency (اسم الكفاءة).`,
      `7) المحتوى القانوني: التزم بقوانين العمل الفيدرالية الأمريكية المعروفة (Title VII، ADA، FMLA، FLSA، ADEA، OSHA، ERISA، GINA، USERRA، NLRA، WARN، COBRA، HIPAA) دون اختلاق مواد أو قضايا وهمية.`,
      `8) أخرج JSON فقط: كائن فيه مصفوفة questions بعدد ${plan.count} سؤالاً بالضبط.`,
    ].join("\n");

    const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      model: "gemini_3_flash",
      add_context_from_internet: true,
      response_json_schema: {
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
      },
    });

    const cleaned = (Array.isArray(res?.questions) ? res.questions : [])
      .map((q) => ({
        question_text: String(q.question_text || "").trim(),
        option_a: String(q.option_a || "").trim(),
        option_b: String(q.option_b || "").trim(),
        option_c: String(q.option_c || "").trim(),
        option_d: String(q.option_d || "").trim(),
        correct_answer: ["a", "b", "c", "d"].includes(String(q.correct_answer).toLowerCase()) ? String(q.correct_answer).toLowerCase() : "a",
        explanation: String(q.explanation || "").trim(),
        item_type: q.item_type === "sjt" ? "sjt" : "knowledge",
        domain: String(q.domain || (q.item_type === "sjt" ? "Leadership" : "People")),
        competency: String(q.competency || ""),
      }))
      .filter((q) => q.question_text.length > 25 && q.option_a && q.option_b && q.option_c && q.option_d);

    if (cleaned.length === 0) throw new Error("لم يُولّد المحرك أي أسئلة صالحة");

    // احذف أسئلة هذا الجزء القديمة فقط (إعادة التوليد لا تمسّ الأجزاء الأخرى)
    const old = await base44.asServiceRole.entities.Question.filter({ set_key: setKey });
    for (const rec of old) {
      try { await base44.asServiceRole.entities.Question.delete(rec.id); } catch (e) { console.error("delete failed", rec.id, e); }
    }

    let order = plan.offset + 1;
    for (const q of cleaned.slice(0, plan.count)) {
      await base44.asServiceRole.entities.Question.create({
        ...q,
        course_id: course_id || "",
        question_type: "exam_simulation",
        certificate_type: cert_type,
        exam_number: examNo,
        set_key: setKey,
        order: order++,
      });
    }

    const all = await base44.asServiceRole.entities.Question.filter({
      certificate_type: cert_type,
      exam_number: examNo,
      question_type: "exam_simulation",
    });

    return Response.json({ set_key: setKey, created: cleaned.length, total_for_exam: all.length });
  } catch (error) {
    console.error("generateExamSet error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
