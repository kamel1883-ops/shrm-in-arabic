import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, CheckCircle2, AlertCircle, RefreshCw, ListChecks } from "lucide-react";
import { EXAMS_PER_CERT, QUESTIONS_PER_EXAM, KNOWLEDGE_ITEMS, SJT_ITEMS } from "@/data/examQuestions";

const CERTS = ["SHRM-CP", "SHRM-SCP"];
const PART_TARGETS = [45, 45, 44]; // 134 = 80 معرفي + 54 ظرفي
const MAX_ATTEMPTS_PER_PART = 8;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * مولّد مجموعات الامتحانات الفريدة: لكل شهادة 10 امتحانات، كل امتحان 134 سؤالاً
 * (80 معرفياً + 54 ظرفياً) يُولَّد على 3 أجزاء في Question.
 * - كل امتحان يجب أن يكتمل 134 سؤالاً: أي نقص يُكمَّل تلقائياً (لا حذف للأسئلة الصحيحة).
 * - عند اكتمال 134 سؤالاً يستخدمها ExamRunner تلقائياً بدل البنك المحلي.
 * - الخادم يمنع تكرار الأسئلة بين جميع امتحانات الشهادة.
 */
export default function OwnerExamGenerator({ courses = [] }) {
  const [cert, setCert] = useState("SHRM-CP");
  const [counts, setCounts] = useState({}); // `${cert}:${exam}` -> { total, sjt, knowledge }
  const [busy, setBusy] = useState(null);
  const [busyMsg, setBusyMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedExam, setSelectedExam] = useState("1");
  const [force, setForce] = useState(false);

  async function load(silent = false) {
    if (!silent) setLoading(true);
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
      return map;
    } catch (e) { console.error(e); return counts; }
    finally { if (!silent) setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  async function generateExam(n, { fresh = false } = {}) {
    const key = `${cert}:${n}`;
    setBusy(key);
    setErr("");
    const courseId = courses.find((c) => c.certificate_type === cert)?.id || "";
    let ready = false;
    try {
      for (let part = 1; part <= 3 && !ready; part++) {
        const target = PART_TARGETS[part - 1];
        let partDone = false;
        for (let attempt = 1; attempt <= MAX_ATTEMPTS_PER_PART && !partDone && !ready; attempt++) {
          setBusyMsg(`${cert} — الامتحان ${n}: الجزء ${part} من 3 (${target} سؤالاً) — جارٍ التوليد…`);
          let data = null;
          let lastErr = null;
          try {
            const res = await base44.functions.invoke("generateExamSet", {
              cert_type: cert,
              exam_number: n,
              part,
              course_id: courseId,
              fresh: fresh && attempt === 1, // إعادة التوليد الكاملة تُطبَّق مرة واحدة فقط لكل جزء
            });
            data = res?.data || {};
            if (data.error) lastErr = new Error(data.error);
          } catch (e) {
            lastErr = e;
          }
          if (data) {
            if (data.exam_ready) { ready = true; partDone = true; break; }
            if ((data.part_total || 0) >= (data.part_target || target)) { partDone = true; }
          }
          if (!partDone && attempt < MAX_ATTEMPTS_PER_PART) {
            setBusyMsg(`${cert} — الامتحان ${n}: الجزء ${part} من 3 — إكمال الأسئلة الناقصة (محاولة ${attempt + 1})…`);
            await sleep(lastErr ? 2500 : 800);
          }
        }
        await load(true);
        if (!partDone && !ready) {
          setErr(`لم يكتمل الجزء ${part} من الامتحان ${n} بعد. اضغط "إكمال التوليد" — سيُكمل الأسئلة الناقصة فقط دون حذف الموجود.`);
          break;
        }
      }
      const finalMap = await load(true);
      if (!ready) {
        const rec = finalMap?.[key];
        setErr(`لم يكتمل الامتحان ${n} بالكامل بعد (${rec?.total || 0}/${QUESTIONS_PER_EXAM}). اضغط "إكمال التوليد" — سيُكمل الأسئلة الناقصة فقط دون حذف الموجود.`);
      }
    } catch (e) {
      console.error(e);
      setErr(e.message || "تعذّر توليد الامتحان");
      await load();
    }
    setBusy(null);
    setBusyMsg("");
  }

  async function generateMissing() {
    for (let n = 1; n <= EXAMS_PER_CERT; n++) {
      const c = counts[`${cert}:${n}`];
      if ((c?.total || 0) >= QUESTIONS_PER_EXAM) continue;
      await generateExam(n, { fresh: false });
    }
    await load(true);
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    if (busy) return;
    if (selectedExam === "all") {
      if (force) {
        const ok = window.confirm("سيتم إعادة توليد جميع امتحانات هذه الشهادة (10 امتحانات) بأسئلة جديدة كلياً. هل تريد المتابعة؟");
        if (!ok) return;
        for (let n = 1; n <= EXAMS_PER_CERT; n++) {
          await generateExam(n, { fresh: true });
        }
      } else {
        await generateMissing();
      }
    } else {
      await generateExam(Number(selectedExam), { fresh: force });
    }
  }

  const exams = Array.from({ length: EXAMS_PER_CERT }, (_, i) => i + 1);
  const isBusyAny = !!busy;
  const selectedCount = selectedExam === "all" ? null : counts[`${cert}:${selectedExam}`];

  return (
    <div dir="rtl">
      <div className="rounded-xl border border-slate-200 p-4 mb-5 flex items-center justify-between flex-wrap gap-3 bg-slate-50/60">
        <div className="flex items-center gap-3">
          <ListChecks className="w-5 h-5 text-[#b0761a]" />
          <div>
            <h3 className="font-heading font-bold text-slate-900 text-sm">امتحانات واقعية فريدة — لكل شهادة 10 امتحانات</h3>
            <p className="text-slate-500 text-xs mt-0.5">
              كل امتحان {QUESTIONS_PER_EXAM} سؤالاً ({KNOWLEDGE_ITEMS} معرفي + {SJT_ITEMS} ظرفي). التوليد يكمّل أي نقص تلقائياً حتى الـ{QUESTIONS_PER_EXAM}، ولا يُكرِّر أي سؤال بين الامتحانات.
            </p>
          </div>
        </div>
      </div>

      {/* نموذج التوليد */}
      <form onSubmit={handleFormSubmit} className="rounded-xl border border-[#0a1f56]/15 bg-[#f7f9fd] p-4 mb-5">
        <h4 className="font-heading font-bold text-slate-900 text-sm mb-3 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#b0761a]" /> توليد امتحان كامل
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="block">
            <span className="block text-xs text-slate-600 mb-1">الشهادة</span>
            <select
              value={cert}
              disabled={isBusyAny}
              onChange={(e) => setCert(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white text-slate-900 px-3 py-2 text-sm"
            >
              {CERTS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="block text-xs text-slate-600 mb-1">الامتحان</span>
            <select
              value={selectedExam}
              disabled={isBusyAny}
              onChange={(e) => setSelectedExam(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white text-slate-900 px-3 py-2 text-sm"
            >
              {exams.map((n) => {
                const rec = counts[`${cert}:${n}`];
                const ready = (rec?.total || 0) >= QUESTIONS_PER_EXAM;
                return (
                  <option key={n} value={String(n)}>
                    امتحان {n} — {ready ? `جاهز (${rec.total})` : `(${rec?.total || 0}/${QUESTIONS_PER_EXAM})`}
                  </option>
                );
              })}
              <option value="all">كل الامتحانات الناقصة ({cert})</option>
            </select>
          </label>
          <label className="block">
            <span className="block text-xs text-slate-600 mb-1">عدد الأسئلة لكل امتحان</span>
            <input
              readOnly
              value={`${QUESTIONS_PER_EXAM} سؤالاً (${KNOWLEDGE_ITEMS} معرفي + ${SJT_ITEMS} ظرفي)`}
              className="w-full rounded-lg border border-slate-200 bg-slate-100 text-slate-600 px-3 py-2 text-sm"
            />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={force}
              disabled={isBusyAny}
              onChange={(e) => setForce(e.target.checked)}
              className="w-4 h-4 accent-[#0a1f56]"
            />
            توليد بأسئلة جديدة كلياً حتى لو الامتحان جاهز (إعادة توليد كاملة)
          </label>
          <Button
            type="submit"
            size="sm"
            disabled={isBusyAny}
            className="bg-[#0a1f56] hover:bg-[#12306f] text-white"
          >
            {isBusyAny ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span className="mr-1">
              {isBusyAny ? "جارٍ التوليد…" : selectedExam === "all"
                ? (force ? "إعادة توليد جميع الامتحانات" : "توليد كل الامتحانات الناقصة")
                : (selectedCount?.total || 0) >= QUESTIONS_PER_EXAM
                  ? (force ? "إعادة توليد الامتحان كاملاً" : "الامتحان جاهز — حدّد إعادة التوليد")
                  : (selectedCount?.total || 0) > 0 ? "إكمال توليد الامتحان" : "توليد الامتحان كاملاً"}
            </span>
          </Button>
        </div>
        {!force && selectedExam !== "all" && (selectedCount?.total || 0) >= QUESTIONS_PER_EXAM && (
          <p className="text-amber-700 text-xs mt-2">هذا الامتحان مكتمل ({selectedCount.total}/{QUESTIONS_PER_EXAM}). لإنشاء أسئلة جديدة بدلاً منه، فعّل خيار «إعادة توليد كاملة».</p>
        )}
      </form>

      {err && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 mb-4 flex items-center gap-2 text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" /> {err}
        </div>
      )}

      {busyMsg && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 mb-4 flex items-center gap-2 text-amber-800 text-sm">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" /> {busyMsg}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 text-[#0a1f56] animate-spin" /></div>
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
                <div key={n} className="rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 bg-white">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold bg-[#0a1f56]/5 text-[#0a1f56] border border-[#0a1f56]/10">{n}</span>
                    <div className="min-w-0">
                      <p className="text-slate-900 text-sm font-semibold">امتحان {n} — {cert}</p>
                      <p className={`text-xs mt-1 flex items-center gap-1.5 ${ready ? "text-emerald-700" : partial ? "text-amber-700" : "text-slate-500"}`}>
                        {ready ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                        {ready
                          ? `فريد وجاهز · ${rec.total} سؤال (${rec.knowledge} معرفي + ${rec.sjt} ظرفي)`
                          : partial
                            ? `جزئي · ${rec.total}/${QUESTIONS_PER_EXAM} سؤال — يحتاج إكمال`
                            : "لم يُولّد — يُستخدم البنك المحلي حالياً"}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    disabled={isBusyAny}
                    onClick={() => generateExam(n, { fresh: ready })}
                    variant={ready ? "outline" : "default"}
                    className={ready ? "border-slate-300 text-slate-600 hover:bg-slate-50" : "bg-[#0a1f56] hover:bg-[#12306f] text-white"}
                  >
                    {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : ready ? <RefreshCw className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                    <span className="mr-1">{isBusy ? "جارٍ التوليد…" : ready ? "إعادة توليد" : partial ? "إكمال التوليد" : "توليد"}</span>
                  </Button>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-slate-400 text-xs">
              التوليد يستخدم الذكاء الاصطناعي: 3 أجزاء لكل امتحان، ويُعاد تلقائياً إكمال أي جزء ناقص حتى يكتمل 134 سؤالاً.
            </p>
            <Button size="sm" variant="outline" className="border-slate-300 text-slate-600 hover:bg-slate-50" disabled={isBusyAny} onClick={generateMissing}>
              <Sparkles className="w-4 h-4 ml-1" /> توليد كل الامتحانات الناقصة ({cert})
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
