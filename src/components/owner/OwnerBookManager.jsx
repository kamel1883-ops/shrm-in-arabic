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
      pptx.layout = "LAYOUT_16x9";
      pptx.rtlMode = true;
      pptx.author = "شرم بالعربي";
      pptx.title = outline.title;

      const cover = pptx.addSlide();
      cover.background = { color: "0A0F1E" };
      cover.addText("شرم بالعربي", { x: 0.6, y: 1.2, w: 8.8, h: 0.8, align: "center", fontSize: 40, bold: true, color: "F59E0B", fontFace: "Arial" });
      cover.addText(outline.title, { x: 0.6, y: 2.1, w: 8.8, h: 1.0, align: "center", fontSize: 26, color: "FFFFFF", fontFace: "Arial", bold: true });
      cover.addText(`${c} · الجزء ${outline.part} من 5 · ${slides.length} صفحة`, { x: 0.6, y: 3.3, w: 8.8, h: 0.5, align: "center", fontSize: 16, color: "9DB4FF", fontFace: "Arial" });

      slides.forEach((s, i) => {
        const sl = pptx.addSlide();
        sl.background = { color: "0D1A35" };
        sl.addText(`${i + 1}`, { x: 0.35, y: 0.3, w: 0.7, h: 0.5, align: "center", valign: "middle", fontSize: 16, bold: true, color: "F59E0B", fill: { color: "1B2440" }, fontFace: "Arial" });
        sl.addText(`${outline.title} · ${c}`, { x: 1.2, y: 0.3, w: 8.2, h: 0.4, align: "right", fontSize: 11, color: "9DB4FF", fontFace: "Arial" });
        sl.addText(s.heading || "", { x: 0.5, y: 0.95, w: 9.0, h: 0.75, align: "right", fontSize: 24, bold: true, color: "F59E0B", fontFace: "Arial" });

        const bullets = (s.bullets || []).map((b) => `• ${b}`).join("\n");
        if (bullets) {
          sl.addText(bullets, { x: 5.0, y: 1.85, w: 4.5, h: 2.6, align: "right", valign: "top", fontSize: 13, color: "FFFFFF", fontFace: "Arial", lineSpacingMultiple: 1.3 });
        }
        const body = String(s.body || "");
        sl.addText(body.slice(0, 1150) + (body.length > 1150 ? "…" : ""), {
          x: 0.5, y: 1.85, w: bullets ? 4.3 : 9.0, h: 2.6, align: "right", valign: "top",
          fontSize: 12, color: "D7DEEA", fontFace: "Arial", lineSpacingMultiple: 1.25,
        });

        const vl = visualLines(s.visual);
        if (vl.length) {
          sl.addText([{ text: (s.visual.title ? s.visual.title + "\n" : "") + vl.join("\n") }], {
            x: 0.5, y: 4.55, w: 9.0, h: 1.65, align: "right", valign: "top",
            fontSize: 11, color: "FDE68A", fill: { color: "16264A" }, fontFace: "Arial", lineSpacingMultiple: 1.2,
          });
        }
        if (s.takeaway) {
          sl.addText(`الخلاصة: ${s.takeaway}`, {
            x: 0.5, y: 6.3, w: 9.0, h: 0.55, align: "right", valign: "middle",
            fontSize: 11, bold: true, color: "111827", fill: { color: "F59E0B" }, fontFace: "Arial",
          });
        }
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
          <div className="max-w-3xl w-full max-h-[85vh] overflow-y-auto rounded-2xl border border-white/15 p-6" style={{ background: "rgba(13,26,53,0.97)" }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-bold text-white text-lg">{preview.outline.title} · {preview.slides.length} صفحة</h3>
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
