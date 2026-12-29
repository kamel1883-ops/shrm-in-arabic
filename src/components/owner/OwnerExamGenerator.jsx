import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, CheckCircle2, AlertCircle, RefreshCw, ListChecks } from "lucide-react";
import { EXAMS_PER_CERT, QUESTIONS_PER_EXAM, KNOWLEDGE_ITEMS, SJT_ITEMS } from "@/data/examQuestions";

const CERTS = ["SHRM-CP", "SHRM-SCP"];
const PART_LABELS = ["الجزء 1 (45 سؤالاً)", "الجزء 2 (45 سؤالاً)", "الجزء 3 (44 سؤالاً)"];

/**
 * مولّد مجموعات الامتحانات الفريدة: لكل شهادة 10 امتحانات، كل امتحان 134 سؤالاً
 * (80 معرفياً + 54 ظرفياً) يُولَّد على 3 أجزاء ويُخزَّن في Question.
 * عند اكتمال 134 سؤالاً يستخدمها ExamRunner تلقائياً بدل البنك المحلي.
 */
export default function OwnerExamGenerator({ courses = [] }) {
  const [cert, setCert] = useState("SHRM-CP");
  const [counts, setCounts] = useState({}); // `${cert}:${exam}` -> { total, sjt, knowledge }
  const [busy, setBusy] = useState(null);
  const [busyMsg, setBusyMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const qs = await base44.entities.Question.filter({ question_type: "exam_simulation" });
      const map = {};
      (qs || []).forEach((q) => {
        if (!q.exam_number || !q.certificate_type) return;
        const k = `${q.certificate_type}:${q.exam_number}`;
        if (!map[k]) map[k] = { total: 0, sjt: 0, knowledge: 0 };
        map[k].total += 1;
        if (q.item_type === "sjt") map[k].sjt += 1;
        else map[k].knowledge += 1;
      });
      setCounts(map);
    } catch (e) { console.error(e); }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function generateExam(n) {
    const key = `${cert}:${n}`;
    setBusy(key);
    setErr("");
    const courseId = courses.find((c) => c.certificate_type === cert)?.id || "";
    try {
      for (let part = 1; part <= 3; part++) {
        setBusyMsg(`${cert} — الامتحان ${n}: جارٍ توليد ${PART_LABELS[part - 1]}…`);
        const res = await base44.functions.invoke("generateExamSet", {
          cert_type: cert,
          exam_number: n,
          part,
          course_id: courseId,
        });
        if (res?.data?.error) throw new Error(res.data.error);
      }
      await load();
    } catch (e) {
      console.error(e);
      setErr(e.message || "تعذّر توليد الامتحان");
    }
    setBusy(null);
    setBusyMsg("");
  }

  async function generateMissing() {
    for (let n = 1; n <= EXAMS_PER_CERT; n++) {
      const c = counts[`${cert}:${n}`];
      if ((c?.total || 0) >= QUESTIONS_PER_EXAM) continue;
      await generateExam(n);
    }
  }

  const exams = Array.from({ length: EXAMS_PER_CERT }, (_, i) => i + 1);
  const isBusyAny = !!busy;

  return (
    <div dir="rtl">
      <div className="rounded-xl border border-white/10 p-4 mb-5 flex items-center justify-between flex-wrap gap-3" style={{ background: "rgba(10,15,30,0.5)" }}>
        <div className="flex items-center gap-3">
          <ListChecks className="w-5 h-5 text-yellow-400" />
          <div>
            <h3 className="font-heading font-bold text-white text-sm">امتحانات واقعية فريدة — لكل شهادة 10 امتحانات</h3>
            <p className="text-white/40 text-xs mt-0.5">
              كل امتحان {QUESTIONS_PER_EXAM} سؤالاً ({KNOWLEDGE_ITEMS} معرفي + {SJT_ITEMS} ظرفي) مولّد بأسئلة سيناريو SHRM واقعية وغير مكررة. يُستخدم تلقائياً في المحاكاة عند اكتماله.
            </p>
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
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {exams.map((n) => {
              const key = `${cert}:${n}`;
              const rec = counts[key] || { total: 0, sjt: 0, knowledge: 0 };
              const ready = rec.total >= QUESTIONS_PER_EXAM;
              const partial = rec.total > 0 && !ready;
              const isBusy = busy === key;
              return (
                <div key={n} className="rounded-xl border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3" style={{ background: "rgba(10,15,30,0.4)" }}>
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: "rgba(245,158,11,0.15)", color: "#F59E0B" }}>{n}</span>
                    <div className="min-w-0">
                      <p className="text-white/90 text-sm font-semibold">امتحان {n} — {cert}</p>
                      <p className={`text-xs mt-1 flex items-center gap-1.5 ${ready ? "text-green-400" : partial ? "text-amber-300" : "text-white/40"}`}>
                        {ready ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                        {ready
                          ? `فريد وجاهز · ${rec.total} سؤال (${rec.knowledge} معرفي + ${rec.sjt} ظرفي)`
                          : partial
                            ? `جزئي · ${rec.total}/${QUESTIONS_PER_EXAM} سؤال`
                            : "لم يُولّد — يُستخدم البنك المحلي حالياً"}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    disabled={isBusyAny}
                    onClick={() => generateExam(n)}
                    style={ready ? { background: "transparent", border: "1px solid rgba(245,158,11,0.4)", color: "#F59E0B" } : { background: "linear-gradient(135deg,#F59E0B,#D97706)", color: "#000" }}
                  >
                    {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : ready ? <RefreshCw className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                    <span className="mr-1">{isBusy ? "جارٍ التوليد…" : ready ? "إعادة توليد" : "توليد"}</span>
                  </Button>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between flex-wrap gap-3">
            <p className="text-white/30 text-xs">
              التوليد يستخدم الذكاء الاصطناعي: 3 نداءات لكل امتحان. قد يستغرق نحو دقيقة لكل امتحان.
            </p>
            <Button size="sm" variant="outline" className="border-white/20 text-white/70 hover:bg-white/10" disabled={isBusyAny} onClick={generateMissing}>
              <Sparkles className="w-4 h-4 ml-1" /> توليد كل الامتحانات الناقصة ({cert})
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
