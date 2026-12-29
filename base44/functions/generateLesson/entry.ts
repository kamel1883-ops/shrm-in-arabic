import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";

/**
 * generateLesson — يولّد درس فيديو كاملاً (~20 دقيقة) لشهادة محدّدة (CP أو SCP):
 * 12 شريحة، لكل شريحة نص شرح صوتي مشكول + عنصر مرئي (بيانات/مخطط/خطوات/مقارنة/حالة موظف/جدول/مشهد)
 * + مشهد صورة خلفية (bgScene) مناسب لحدث الشريحة. يخزّنه في LessonContent. لوحة المالك فقط.
 */
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const { cert_type, lesson_order, lesson_title, lesson_summary, force } = body || {};
    if (!cert_type || !lesson_order || !lesson_title) {
      return Response.json({ error: "missing fields" }, { status: 400 });
    }

    const existing = await base44.asServiceRole.entities.LessonContent.filter({
      cert_type,
      lesson_order,
    });
    if (existing.length && existing[0].status === "ready" && !force) {
      return Response.json({ lesson: existing[0], cached: true });
    }

    const prompt = [
      `أنت خبير أكاديمي معتمد في إعداد المحتوى التدريبي لاختبارات SHRM (${cert_type}).`,
      `ألّف درس فيديو تعليمياً كاملاً يُلقّن باللغة العربية الفصحى، يستغرق نحو 20 دقيقة عند النطق الصوتي.`,
      `عنوان الدرس: "${lesson_title}".`,
      lesson_summary ? `الإطار العام للدرس: ${lesson_summary}` : "",
      `المطلوب:`,
      `1) المحتوى مبنيّ حصراً على نطاق SHRM Learning System / BASK لشهادة ${cert_type} (وليس للشهادة الأخرى).`,
      `2) غطِّ الموضوع بعمق وشمول: المفاهيم، المبادئ، الممارسات، أمثلة من شركات ومواقف عمل واقعية، وقوانين أو نماذج معترف بها، وربطها بمواقف الامتحان. لا تختلق أرقاماً أو إحصاءات؛ إن استخدمت رقماً توضيحياً فاذكر في المصدر أنه مثال توضيحي.`,
      `3) النطق والإملاء (إلزامي): اكتب نص السرد (narration) مشكولاً بالحركات والتوين مثل: فِرَقٌ، عِلْمٌ، عَلَمٌ، عُلِمَ، لتمييز الكلمات المتشابهة في الرسم، واضبط أواخر الكلمات بالتنوين حيث يقتضي الإعراب. اجعل التشكيل صحيحاً وواضحاً وتجنّب التشكيل العشوائي. لا تترك كلمة بلا تشكيل في نص السرد.`,
      `4) أسماء الشهادات في نص السرد تُكتب بصيغتها الصوتية العربية الكاملة فقط: «إس إتش آر إم — سيرتيفايد بروفيشونال» و«إس إتش آر إم — سينيور سيرتيفايد بروفيشونال»، ولا تكتب الرموز اللاتينية SHRM-CP أو SHRM-SCP داخل narration (يجوز كتابتها في heading وbullets وvisual فقط). اذكر الفرق بين المستويين ودور كل فئة أكثر من مرة: في بداية الدرس ووسطه ونهايته، ولا تختصر النطق إلى حروف متقطعة مثل «سي بي» أو «إس سي بي»، ولا تستخدم كلمة «مكسر» أو أي وصف عام مكان اسم المستوى.`,
      `5) نص السرد (narration) عربي خالص بحروف عربية فقط: ممنوع داخله أي حرف إنجليزي (A-Z) أو اختصار لاتيني (مثل KPIs أو ROI أو HR أو SWOT) أو رابط أو إيموجي. اكتب كل مصطلح إنجليزي بالعربية أو بصيغته الصوتية العربية، مثل «مؤشرات الأداء الرئيسية» بدل KPIs و«العائد على الاستثمار» بدل ROI، وإن لم يوجد مقابل عربي واضح فاحذف المصطلح من السرد واكتفِ بشرحه بالعربية.`,
      `6) في نص السرد اكتب النسب والأرقام بالكلمات العربية قدر الإمكان (مثل: خمسون بالمئة بدل %50)، واستخدم «و» بدل الرمز &، والفاصلة أو الوقف بدل الشرطات المائلة والأقواس والرموز مثل / * # _ = + @ -، ولا تستخدم نقاط تعداد أو رموزاً زخرفية داخل narration.`,
      `7) خاطب الطالب مباشرة بأسلوب محاضر محترف ومترابط.`,
      `8) أخرج JSON يحتوي: title (عنوان موجز)، slides (مصفوفة من 12 شريحة).`,
      `9) كل شريحة: heading (عنوان قصير)، bullets (3-5 نقاط قصيرة تظهر على الشاشة)، narration (فقرة شرح تفصيلية بالعربية بين 2800 و3600 حرف)، takeaway (خلاصة بجملة)، visual (عنصر مرئي إلزامي لهذه الشريحة)، bgScene (مفتاح مشهد صورة).`,
      `10) visual كائن فيه type واحد من: "stat" (حقول: stat, statLabel, source)، "bars" (items: [{label, value, display}])، "steps" (items: نصوص قصيرة)، "compare" (left/right: {title, points[]})، "persona" (name, role, quote, context لحالة موظف واقعية)، "table" (columns[], rows[[]])، "quote" (text, author)، "image" (scene + caption). أضف title لكل visual.`,
      `11) وزّع أنواع visual على الشرائح: لا تكرر النوع مرتين متتاليتين، واستخدم persona مرتين على الأقل (موظف/مدير/مرشح) وimage في ثلاث شرائح على الأقل وbars أو stat مرة على الأقل.`,
      `12) bgScene وimage.scene: اختر لكل شريحة مفتاح مشهد صورة يطابق حدث الشريحة ومحتواها من هذه القائمة فقط: "strategy" (استراتيجية وتخطيط)، "data" (بيانات وتحليلات)، "training" (تدريب وتعلّم)، "people" (موظفون وفريق وثقافة)، "interview" (مقابلة وتوظيف واختيار)، "leadership" (قيادة واجتماعات إدارة)، "conflict" (نزاع وشكوى وأخلاقيات)، "change" (تغيير وتحوّل ودمج)، "compensation" (أجور وتعويضات ومزايا)، "safety" (سلامة وصحة مهنية ومخاطر). نوّع المشاهد بين شرائح الدرس ولا تكرر المشهد الواحد أكثر من ثلاث مرات.`,
      `13) مجموع نصوص narration يجب أن يقترب من 38000 حرف لتغطية ~20 دقيقة.`,
      `14) لا تكتب أي حرف لاتيني داخل narration إطلاقاً (كما في البند 5)؛ المصطلحات الإنجليزية المسموحة تكون في heading وbullets وvisual فقط.`,
    ].filter(Boolean).join("\n");

    const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      model: "gemini_3_flash",
      add_context_from_internet: true,
      response_json_schema: {
        type: "object",
        properties: {
          title: { type: "string" },
          slides: {
            type: "array",
            items: {
              type: "object",
              properties: {
                heading: { type: "string" },
                bullets: { type: "array", items: { type: "string" } },
                narration: { type: "string" },
                takeaway: { type: "string" },
                bgScene: { type: "string" },
                visual: {
                  type: "object",
                  properties: {
                    type: { type: "string" },
                    title: { type: "string" },
                    stat: { type: "string" },
                    statLabel: { type: "string" },
                    source: { type: "string" },
                    items: { type: "array", items: { type: "object", properties: { label: { type: "string" }, value: { type: "number" }, display: { type: "string" }, unit: { type: "string" } } } },
                    steps: { type: "array", items: { type: "string" } },
                    left: { type: "object", properties: { title: { type: "string" }, points: { type: "array", items: { type: "string" } } } },
                    right: { type: "object", properties: { title: { type: "string" }, points: { type: "array", items: { type: "string" } } } },
                    columns: { type: "array", items: { type: "string" } },
                    rows: { type: "array", items: { type: "array", items: { type: "string" } } },
                    name: { type: "string" },
                    role: { type: "string" },
                    quote: { type: "string" },
                    context: { type: "string" },
                    text: { type: "string" },
                    author: { type: "string" },
                    scene: { type: "string" },
                    caption: { type: "string" },
                  },
                },
              },
              required: ["heading", "narration"],
            },
          },
        },
        required: ["slides"],
      },
    });

    const slides = (Array.isArray(res?.slides) ? res.slides : [])
      .map((s) => ({
        heading: String(s.heading || s.title || "").slice(0, 200),
        bullets: (Array.isArray(s.bullets) ? s.bullets : []).map((b) => String(b).slice(0, 200)).slice(0, 6),
        narration: String(s.narration || "").slice(0, 4900),
        takeaway: String(s.takeaway || "").slice(0, 300),
        bgScene: s.bgScene ? String(s.bgScene).slice(0, 40) : "",
        visual: s.visual && typeof s.visual === "object" ? s.visual : null,
      }))
      .filter((s) => s.narration.trim().length > 50);

    if (slides.length === 0) throw new Error("لم يُولّد المحرك أي محتوى صالح");

    const payload = {
      cert_type,
      lesson_order,
      title: lesson_title,
      summary: lesson_summary || "",
      slides,
      duration_minutes: 20,
      status: "ready",
      generated_at: new Date().toISOString(),
    };

    let lesson;
    if (existing.length) {
      lesson = await base44.asServiceRole.entities.LessonContent.update(existing[0].id, payload);
    } else {
      lesson = await base44.asServiceRole.entities.LessonContent.create(payload);
    }

    return Response.json({ lesson, slidesCount: slides.length });
  } catch (error) {
    console.error("generateLesson error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
