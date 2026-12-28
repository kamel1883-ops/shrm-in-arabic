import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";

/**
 * generateBookPart — يولّد نصف جزء من الكتاب العلمي العربي (21 صفحة/شريحة) وفق إطار SHRM BASK
 * ويخزّنه في BookPart. يُستدعى مرتين لكل جزء (half=1 ثم half=2) من لوحة المالك فقط.
 */
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin") return Response.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const { cert_type, part_number, half = 1, force = false, outline = {} } = body || {};
    if (!cert_type || !part_number) {
      return Response.json({ error: "missing fields" }, { status: 400 });
    }
    const part = Number(part_number);
    const halfNo = Number(half) === 2 ? 2 : 1;

    const existingList = await base44.asServiceRole.entities.BookPart.filter({
      cert_type,
      part_number: part,
    });
    const existing = existingList[0] || null;

    const rangeText = halfNo === 1
      ? "النصف الأول: الصفحات 1 إلى 21 (التمهيد والمفاهيم الأساسية والفصول الأولى بالتفصيل)"
      : "النصف الثاني: الصفحات 22 إلى 42 (تكملة الفصول، أمثلة محلولة، أخطاء شائعة، وخلاصة الجزء وأسئلة مراجعة)";

    const chaptersText = (Array.isArray(outline.chapters) ? outline.chapters : [])
      .map((c, i) => `${i + 1}) ${c.title}: ${(c.topics || []).join("، ")}`)
      .join("\n");
    const objectivesText = (Array.isArray(outline.objectives) ? outline.objectives : [])
      .map((o, i) => `${i + 1}) ${o}`)
      .join("\n");

    const prompt = [
      `أنت مؤلف كتب أكاديمية عربية متخصص في إعداد المحتوى العلمي لشهادات SHRM (${cert_type}).`,
      `ألّف ${rangeText} من كتاب دراسي علمي عربي رصين حول: "${outline.title || ""}".`,
      outline.subtitle ? `العنوان الفرعي: ${outline.subtitle}` : "",
      outline.summary ? `ملخص الجزء: ${outline.summary}` : "",
      objectivesText ? `أهداف التعلّم للجزء:\n${objectivesText}` : "",
      chaptersText ? `محاور الجزء:\n${chaptersText}` : "",
      `المطلوب بدقة:`,
      `1) اكتب بالعربية الفصحى الأكاديمية المبسّطة، واذكر المصطلح الإنجليزي بين قوسين عند أول ورود له.`,
      `2) المحتوى يجب أن يطابق إطار SHRM BASK لمستوى ${cert_type} (CP: تشغيلي/تنفيذي، SCP: استراتيجي/قيادي)، ولا تخلط بين مستويي الشهادتين.`,
      `3) أخرج JSON فقط بالبنية المطلوبة: مصفوفة slides من 21 شريحة/صفحة بالضبط.`,
      `4) لكل شريحة: heading (عنوان قصير جذّاب)، bullets (3–5 نقاط مختصرة)، body (فقرة علمية متكاملة من 110 إلى 180 كلمة تشرح الفكرة بعمق وتتضمن مثالاً عملياً من بيئة عمل واقعية)، takeaway (خلاصة بجملة واحدة)، وvisual (عنصر مرئي يلخّص الشريحة).`,
      `5) تنوّع أنواع visual بين: stat (رقم/معيار مهم مع statLabel وsource؛ لا تختلق إحصاءات، استخدم أرقاماً رسمية معروفة أو اكتب source: "مثال توضيحي")، bars (items [{label,value,display}] بحد أقصى 6 عناصر)، steps (items نصوص لخطوات أو مراحل)، compare (left/right: {title, points[]})، persona (name, role, quote, context لحالة موظف واقعية)، table (columns[], rows[[]])، quote (text, author)، image (scene: strategy|data|training|people مع caption).`,
      `6) وزّع الصفحات على فصول الجزء بالتساوي، واجعل أول صفحة تمهيدية وأخر صفحة خلاصة أو قائمة مراجعة.`,
      `7) لا تكرر العناوين، وتأكد أن كل صفحة تضيف قيمة جديدة للطالب.`,
    ].filter(Boolean).join("\n");

    const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      model: "gemini_3_flash",
      add_context_from_internet: true,
      response_json_schema: {
        type: "object",
        properties: {
          slides: {
            type: "array",
            items: {
              type: "object",
              properties: {
                heading: { type: "string" },
                bullets: { type: "array", items: { type: "string" } },
                body: { type: "string" },
                takeaway: { type: "string" },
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
              required: ["heading", "body"],
            },
          },
        },
        required: ["slides"],
      },
    });

    const newSlides = (Array.isArray(res?.slides) ? res.slides : [])
      .map((s) => ({
        heading: String(s.heading || "").slice(0, 200),
        bullets: (Array.isArray(s.bullets) ? s.bullets : []).map((b) => String(b).slice(0, 200)).slice(0, 5),
        body: String(s.body || "").slice(0, 2400),
        takeaway: String(s.takeaway || "").slice(0, 300),
        visual: s.visual && typeof s.visual === "object" ? s.visual : null,
      }))
      .filter((s) => s.heading && s.body.trim().length > 80);

    if (newSlides.length === 0) throw new Error("لم يُولّد المحرك أي صفحات صالحة");

    const baseSlides = halfNo === 1 ? [] : (existing?.slides || []);
    const merged = halfNo === 1 ? newSlides : [...baseSlides, ...newSlides];
    const slides = merged.slice(0, 60);

    const payload = {
      cert_type,
      part_number: part,
      title: outline.title || existing?.title || `الجزء ${part}`,
      subtitle: outline.subtitle || existing?.subtitle || "",
      summary: outline.summary || existing?.summary || "",
      slides,
      slide_count: slides.length,
      status: slides.length >= 40 ? "ready" : "partial",
      generated_at: new Date().toISOString(),
    };

    let record;
    if (existing) {
      record = await base44.asServiceRole.entities.BookPart.update(existing.id, payload);
    } else {
      record = await base44.asServiceRole.entities.BookPart.create(payload);
    }

    return Response.json({ part: record, added: newSlides.length, total: slides.length, half: halfNo });
  } catch (error) {
    console.error("generateBookPart error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
