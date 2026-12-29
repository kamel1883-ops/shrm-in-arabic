import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import pptxgen from "pptxgenjs";
import { downloadWordDoc, esc } from "@/lib/wordExport";
import { getBookParts, getSeedSlides } from "@/data/bookLibrary";
import { Sparkles, Loader2, Download, FileText, Eye, CheckCircle2, AlertCircle, BookOpen, RefreshCw } from "lucide-react";

const CERTS = ["SHRM-CP", "SHRM-SCP"];

function visualLines(v) {
  if (!v || !v.type) return [];
  const lines = [];
  if (v.type === "stat") lines.push(`${v.stat || ""} — ${v.statLabel || ""}`);
  if (v.type === "bars") (v.items || []).forEach((i) => lines.push(`${i.label}: ${i.display ?? i.value}${i.unit || ""}`));
  if (v.type === "steps") (v.items || v.steps || []).forEach((s, i) => lines.push(`${i + 1}. ${typeof s === "string" ? s : s.label}`));
  if (v.type === "compare") {
    if (v.left) lines.push(`${v.left.title}: ${(v.left.points || []).join("، ")}`);
    if (v.right) lines.push(`${v.right.title}: ${(v.right.points || []).join("، ")}`);
  }
  if (v.type === "persona") lines.push(`${v.name} (${v.role || ""}): «${v.quote || ""}»`);
  if (v.type === "table") (v.rows || []).forEach((r) => lines.push(r.join(" | ")));
  if (v.type === "quote") lines.push(`«${v.text || ""}» — ${v.author || ""}`);
  if (v.type === "image") lines.push(v.caption || "");
  if (v.source) lines.push(`المصدر: ${v.source}`);
  return lines.filter(Boolean);
}

function partToHtml(cert, outline, slides) {
  let body = `<h1>${esc(outline.title)}</h1>`;
  body += `<p><b>الشهادة:</b> ${esc(cert)} · <b>الجزء:</b> ${esc(outline.part)} من 5 · <b>عدد الصفحات:</b> ${slides.length}</p>`;
  body += `<p><b>الملخص:</b> ${esc(outline.summary)}</p><hr/>`;
  slides.forEach((s, i) => {
    body += `<h2>الصفحة ${i + 1}: ${esc(s.heading)}</h2>`;
    (s.bullets || []).forEach((b) => { body += `<p>• ${esc(b)}</p>`; });
    body += `<p>${esc(s.body)}</p>`;
    const vl = visualLines(s.visual);
    if (vl.length) body += `<p><b>العنصر المرئي:</b> ${vl.map(esc).join(" · ")}</p>`;
    if (s.takeaway) body += `<p><b>الخلاصة:</b> ${esc(s.takeaway)}</p>`;
  });
  return body;
}

// ---------- تخطيط PowerPoint عربي (RTL) بلا تداخل ----------
const SLIDE_W = 13.333;
const SLIDE_H = 7.5;
const MARGIN = 0.55;
const CONTENT_W = SLIDE_W - MARGIN * 2;
const RTL_TEXT = { rtlMode: true, lang: "ar-SA", fontFace: "Arial" };

function estimateLines(text, widthIn, fontSize) {
  const charsPerLine = Math.max(6, Math.floor((widthIn * 72) / (fontSize * 0.6)));
  return String(text || "").split("\n").reduce((sum, line) => {
    if (!line.trim()) return sum + 0.4;
    return sum + Math.ceil(line.length / charsPerLine);
  }, 0);
}

// ارتفاع تقديري بالبوصة مع هامش أمان حتى لا تتداخل الصناديق
function textHeight(text, widthIn, fontSize, lineMult = 1.25) {
  const lines = estimateLines(text, widthIn, fontSize);
  const raw = (lines * fontSize * 1.5 * lineMult) / 72 + 0.12;
  return raw * 1.08 + 0.06;
}

// تقسيم النص إلى أجزاء كل جزء يتسع في ارتفاع محدد
function splitToFit(text, widthIn, fontSize, lineMult, maxHeight) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  if (textHeight(text, widthIn, fontSize, lineMult) <= maxHeight) return [text];
  const pieces = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (cur && textHeight(test, widthIn, fontSize, lineMult) > maxHeight) {
      pieces.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) pieces.push(cur);
  return pieces;
}

// اختيار حجم خط للعنصر المرئي بحيث يتسع في عموده
function fitVisual(text, widthIn, heightIn) {
  let font = 11.5;
  while (font > 8 && textHeight(text, widthIn - 0.3, font, 1.15) > heightIn - 0.3) font -= 0.5;
  let out = String(text || "");
  if (textHeight(out, widthIn - 0.3, font, 1.15) > heightIn - 0.3) {
    const lines = out.split("\n");
    while (lines.length > 1 && textHeight(`${lines.join("\n")}\n…`, widthIn - 0.3, font, 1.15) > heightIn - 0.3) lines.pop();
    if (lines.length < String(text).split("\n").length) lines.push("…");
    out = lines.join("\n");
  }
  return { font, text: out };
}

export default function OwnerBookManager() {
  const [cert, setCert] = useState("SHRM-CP");
  const [records, setRecords] = useState({});
  const [busy, setBusy] = useState(null);
  const [busyMsg, setBusyMsg] = useState("");
  const [err, setErr] = useState("");
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const list = await base44.entities.BookPart.list("-generated_at", 50);
      const map = {};
      (list || []).forEach((r) => { map[`${r.cert_type}:${r.part_number}`] = r; });
      setRecords(map);
    } catch (e) { console.error(e); }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function slidesFor(c, p) {
    const rec = records[`${c}:${p}`];
    if (rec?.slides?.length) return rec.slides;
    return getSeedSlides(c, p);
  }

  async function generatePart(c, outline, force = false) {
    const key = `${c}:${outline.part}`;
    setBusy(key);
    setErr("");
    try {
      for (const half of [1, 2]) {
        setBusyMsg(`جارٍ توليد ${outline.title} — النصف ${half === 1 ? "الأول (1–21)" : "الثاني (22–42)"}…`);
        const res = await base44.functions.invoke("generateBookPart", {
          cert_type: c,
          part_number: outline.part,
          half,
          force: force && half === 1,
          outline: {
            title: outline.title,
            subtitle: outline.subtitle,
            summary: outline.summary,
            objectives: outline.objectives,
            chapters: outline.chapters,
          },
        });
        if (res?.data?.error) throw new Error(res.data.error);
      }
      await load();
    } catch (e) {
      console.error(e);
      setErr(e.message || "تعذّر توليد الجزء");
    }
    setBusy(null);
    setBusyMsg("");
  }

  function exportWord(c, outline) {
    const slides = slidesFor(c, outline.part);
    downloadWordDoc(`كتاب-${c}-الجزء-${outline.part}.doc`, outline.title, partToHtml(c, outline, slides));
  }

  async function exportPptx(c, outline) {
    const slides = slidesFor(c, outline.part);
    if (!slides.length) { setErr("لا توجد صفحات لتصديرها."); return; }
    setErr("");
    try {
      const pptx = new pptxgen();
      pptx.layout = "LAYOUT_WIDE"; // 13.333 × 7.5 بوصة (16:9)
      pptx.rtlMode = true;
      pptx.author = "شرم بالعربي";
      pptx.title = outline.title;

      const cover = pptx.addSlide();
      cover.background = { color: "0A0F1E" };
      cover.addText("شرم بالعربي", { ...RTL_TEXT, x: 0.6, y: 1.4, w: CONTENT_W, h: 0.95, align: "center", fontSize: 40, bold: true, color: "F59E0B" });
      cover.addText(outline.title, { ...RTL_TEXT, x: 0.9, y: 2.5, w: SLIDE_W - 1.8, h: 1.1, align: "center", fontSize: 26, color: "FFFFFF", bold: true, lineSpacingMultiple: 1.15 });
      cover.addText(`${c} · الجزء ${outline.part} من 5 · ${slides.length} صفحة`, { ...RTL_TEXT, x: 0.6, y: 3.9, w: CONTENT_W, h: 0.5, align: "center", fontSize: 16, color: "9DB4FF" });

      let pageNo = 0;
      slides.forEach((s) => {
        const heading = String(s.heading || "").trim();
        const bullets = (s.bullets || []).map((b) => `• ${String(b).trim()}`).filter((b) => b.length > 2);
        const bodyText = String(s.body || "").trim();
        const vl = visualLines(s.visual);
        const visualText = vl.length ? `${s.visual?.title ? s.visual.title + "\n" : ""}${vl.join("\n")}` : "";
        const takeaway = s.takeaway ? `الخلاصة: ${s.takeaway}` : "";

        // حساب المواضع الرأسية أولاً حتى لا يتداخل أي صندوق مع الآخر
        const titleH = Math.min(1.25, Math.max(0.55, textHeight(heading, CONTENT_W, 23, 1.15)));
        const contentTop = 0.85 + titleH + 0.22;
        const takeH = takeaway ? Math.min(0.85, Math.max(0.5, textHeight(takeaway, CONTENT_W - 0.3, 12, 1.1))) : 0;
        const takeY = SLIDE_H - 0.3 - takeH;
        const contentBottom = takeaway ? takeY - 0.16 : SLIDE_H - 0.35;
        const availH = contentBottom - contentTop;

        const hasVisual = !!visualText;
        const visualW = 4.2;
        const gapX = 0.28;
        const firstW = hasVisual ? CONTENT_W - visualW - gapX : CONTENT_W;
        const firstX = hasVisual ? MARGIN + visualW + gapX : MARGIN;

        // تدفّق المحتوى (نقاط + فقرات) موزّع على صفحات متتابعة بلا اقتطاع
        const queue = [];
        bullets.forEach((b) => queue.push({ text: b, bullet: true }));
        bodyText.split(/\n+/).forEach((p) => { if (p.trim()) queue.push({ text: p.trim(), bullet: false }); });

        const pages = [];
        let pageIdx = 0;
        let guard = 0;
        while (queue.length && guard++ < 500) {
          const width = pageIdx === 0 ? firstW : CONTENT_W;
          const x = pageIdx === 0 ? firstX : MARGIN;
          const placed = [];
          let used = 0;
          while (queue.length) {
            const b = queue[0];
            const fontSize = b.bullet ? 13 : 12.5;
            const lineMult = b.bullet ? 1.3 : 1.35;
            const gap = placed.length ? 0.12 : 0;
            const h = textHeight(b.text, width - 0.24, fontSize, lineMult);
            const capacity = availH - used - gap;
            if (h <= capacity) {
              placed.push({ ...b, fontSize, lineMult, h, x, w: width, y: contentTop + used + gap });
              used += gap + h;
              queue.shift();
              continue;
            }
            if (placed.length) break;
            const pieces = splitToFit(b.text, width - 0.24, fontSize, lineMult, availH);
            if (pieces.length > 1) {
              queue.splice(0, 1, ...pieces.map((t) => ({ ...b, text: t })));
              continue;
            }
            placed.push({ ...b, fontSize, lineMult, h: Math.min(h, availH), x, w: width, y: contentTop });
            used = availH;
            queue.shift();
          }
          pages.push(placed);
          pageIdx++;
        }
        if (!pages.length) pages.push([]);

        pages.forEach((placed, pIdx) => {
          const isFirst = pIdx === 0;
          const isLast = pIdx === pages.length - 1;
          const sl = pptx.addSlide();
          sl.background = { color: "0D1A35" };
          pageNo++;
          sl.addText(String(pageNo), { ...RTL_TEXT, x: MARGIN, y: 0.3, w: 0.6, h: 0.42, align: "center", valign: "middle", fontSize: 14, bold: true, color: "F59E0B", fill: { color: "1B2440" } });
          sl.addText(`${outline.title} · ${c}`, { ...RTL_TEXT, x: MARGIN + 0.75, y: 0.3, w: CONTENT_W - 0.75, h: 0.42, align: "right", valign: "middle", fontSize: 10.5, color: "9DB4FF" });
          sl.addText(isFirst ? heading : `${heading} (تابع)`, { ...RTL_TEXT, x: MARGIN, y: 0.85, w: CONTENT_W, h: titleH, align: "right", valign: "middle", fontSize: 23, bold: true, color: "F59E0B", lineSpacingMultiple: 1.1 });

          if (isFirst && hasVisual) {
            const v = fitVisual(visualText, visualW, availH);
            sl.addText(v.text, { ...RTL_TEXT, x: MARGIN, y: contentTop, w: visualW, h: availH, align: "right", valign: "top", fontSize: v.font, color: "FDE68A", fill: { color: "16264A" }, lineSpacingMultiple: 1.15 });
          }

          placed.forEach((b) => {
            sl.addText(b.text, { ...RTL_TEXT, x: b.x, y: b.y, w: b.w, h: Math.max(0.3, b.h), align: "right", valign: "top", fontSize: b.fontSize, color: b.bullet ? "FFFFFF" : "D7DEEA", lineSpacingMultiple: b.lineMult });
          });

          if (isLast && takeaway) {
            sl.addText(takeaway, { ...RTL_TEXT, x: MARGIN, y: takeY, w: CONTENT_W, h: takeH, align: "right", valign: "middle", fontSize: 12, bold: true, color: "111827", fill: { color: "F59E0B" } });
          }
        });
      });

      await pptx.writeFile({ fileName: `كتاب-${c}-الجزء-${outline.part}.pptx` });
    } catch (e) {
      console.error(e);
      setErr(e.message || "تعذّر تصدير العرض التقديمي");
    }
  }

  const parts = getBookParts(cert);

  return (
    <div dir="rtl">
      <div className="rounded-xl border border-white/10 p-4 mb-5 flex items-center justify-between flex-wrap gap-3" style={{ background: "rgba(10,15,30,0.5)" }}>
        <div className="flex items-center gap-3">
          <BookOpen className="w-5 h-5 text-yellow-400" />
          <div>
            <h3 className="font-heading font-bold text-white text-sm">المكتبة العلمية — كتب SHRM-CP وSHRM-SCP (5 أجزاء لكل شهادة)</h3>
            <p className="text-white/40 text-xs mt-0.5">كل جزء ≈ 42 صفحة. التوليد يتم على نصفين (21 صفحة لكل نصف) ويُخزَّن في المنصة ليراه الطلاب.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {CERTS.map((c) => (
            <button
              key={c}
              onClick={() => setCert(c)}
              className={`px-3 py-1.5 rounded-lg text-sm font-bold border transition ${cert === c ? "border-yellow-400 text-black" : "border-white/15 text-white/60 hover:text-white"}`}
              style={cert === c ? { background: "linear-gradient(135deg,#F59E0B,#D97706)" } : { background: "rgba(255,255,255,0.04)" }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {err && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 mb-4 flex items-center gap-2 text-red-300 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" /> {err}
        </div>
      )}

      {busyMsg && (
        <div className="rounded-lg border border-yellow-400/30 bg-yellow-400/10 p-3 mb-4 flex items-center gap-2 text-yellow-200 text-sm">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" /> {busyMsg}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 text-yellow-400 animate-spin" /></div>
      ) : (
        <div className="space-y-3">
          {parts.map((p) => {
            const key = `${cert}:${p.part}`;
            const rec = records[key];
            const slides = slidesFor(cert, p.part);
            const ready = rec?.status === "ready";
            const isBusy = busy === key;
            return (
              <div key={p.part} className="rounded-xl border border-white/10 p-4" style={{ background: "rgba(10,15,30,0.4)" }}>
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: "rgba(245,158,11,0.15)", color: "#F59E0B" }}>{p.part}</span>
                    <div className="min-w-0">
                      <h4 className="text-white/90 text-sm font-semibold">{p.title}</h4>
                      <p className="text-white/40 text-xs mt-0.5">{p.subtitle}</p>
                      <p className={`text-xs mt-1.5 flex items-center gap-1.5 ${ready ? "text-green-400" : slides.length ? "text-amber-300" : "text-white/40"}`}>
                        {ready ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                        {ready ? `جاهز · ${slides.length} صفحة` : slides.length ? `معاينة مبدئية · ${slides.length} صفحة (لم يُولّد بعد)` : "غير مولّد بعد"}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <Button size="sm" variant="outline" className="border-white/15 text-white/60 hover:bg-white/10" onClick={() => setPreview({ cert, outline: p, slides })}>
                      <Eye className="w-4 h-4 ml-1" /> معاينة
                    </Button>
                    <Button size="sm" variant="outline" className="border-white/15 text-white/60 hover:bg-white/10" onClick={() => exportWord(cert, p)}>
                      <FileText className="w-4 h-4 ml-1" /> Word
                    </Button>
                    <Button size="sm" variant="outline" className="border-white/15 text-white/60 hover:bg-white/10" disabled={!slides.length} onClick={() => exportPptx(cert, p)}>
                      <Download className="w-4 h-4 ml-1" /> PowerPoint
                    </Button>
                    <Button
                      size="sm"
                      disabled={isBusy || !!busy}
                      onClick={() => generatePart(cert, p, !!rec?.slides?.length)}
                      style={ready ? { background: "transparent", border: "1px solid rgba(245,158,11,0.4)", color: "#F59E0B" } : { background: "linear-gradient(135deg,#F59E0B,#D97706)", color: "#000" }}
                    >
                      {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : ready ? <RefreshCw className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                      <span className="mr-1">{isBusy ? "جارٍ التوليد…" : ready ? "إعادة توليد" : "توليد الجزء"}</span>
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-white/30 text-xs mt-4">
        التوليد يستخدم الذكاء الاصطناعي (21 صفحة لكل نصف) ويستهلك رصيد التكاملات. يُنصح بتوليد جزء واحد في كل مرة والتأكد من جودته قبل الانتقال للجزء التالي.
      </p>

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }} onClick={() => setPreview(null)}>
          <div className="max-w-3xl w-full max-h-[85vh] overflow-y-auto rounded-2xl border border-white/15 p-4 sm:p-6" style={{ background: "rgba(13,26,53,0.97)" }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="font-heading font-bold text-white text-base sm:text-lg">{preview.outline.title} · {preview.slides.length} صفحة</h3>
              <button className="text-white/50 hover:text-white text-xl" onClick={() => setPreview(null)}>✕</button>
            </div>
            <div className="space-y-4">
              {preview.slides.map((s, i) => (
                <div key={i} className="rounded-lg border border-white/10 p-4" style={{ background: "rgba(6,14,30,0.6)" }}>
                  <h4 className="text-yellow-300 font-semibold text-sm mb-1.5">{i + 1}. {s.heading}</h4>
                  <p className="text-white/70 text-xs leading-relaxed">{s.body}</p>
                  {s.takeaway && <p className="text-amber-200/80 text-xs mt-2">الخلاصة: {s.takeaway}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
