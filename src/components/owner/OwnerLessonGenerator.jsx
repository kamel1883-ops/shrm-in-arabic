import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { COURSE_LESSONS, getLesson } from "@/data/courseLessons";
import { DEFAULT_VOICE, SPEECH_VERSION } from "@/lib/speech";
import { loadAllLessonAudioCounts, loadLessonAudioMap, ensureLessonAudio } from "@/lib/lessonAudio";
import { Sparkles, RefreshCw, CheckCircle2, Loader2, Clock, AlertCircle, Volume2 } from "lucide-react";

/**
 * مولّد دروس الفيديو بالذكاء الاصطناعي — يُولّد لكل درس محتوى شرح كامل (~20 دقيقة)
 * مخصص حسب الشهادة (CP/SCP) ويخزّنه في LessonContent.
 * ثم يولّد صوت الشرح مرة واحدة ويحفظه في LessonAudio؛ الطلاب يستمعون للصوت المخزّن
 * بلا أي توليد أو استهلاك لرصيد التكاملات.
 * خاص بالمالك فقط.
 */
export default function OwnerLessonGenerator() {
  const [records, setRecords] = useState({});
  const [audioCounts, setAudioCounts] = useState({});
  const [busy, setBusy] = useState(null); // `${cert}-${order}`
  const [audioBusy, setAudioBusy] = useState(null); // `${cert}-${order}` أو "all"
  const [audioMsg, setAudioMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      const [list, counts] = await Promise.all([
        base44.entities.LessonContent.list("-generated_date", 100),
        loadAllLessonAudioCounts(DEFAULT_VOICE, SPEECH_VERSION),
      ]);
      const map = {};
      list.forEach((r) => { map[`${r.cert_type}-${r.lesson_order}`] = r; });
      setRecords(map);
      setAudioCounts(counts);
    } catch (e) { console.error(e); }
  }

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  function slidesFor(cert, lesson) {
    const rec = records[`${cert}-${lesson.order}`];
    const dbSlides = rec?.status === "ready" ? rec.slides : null;
    return dbSlides?.length ? dbSlides : (getLesson(cert, lesson.order)?.slides || lesson.slides || []);
  }

  async function generateAudio(cert, lesson) {
    const key = `${cert}-${lesson.order}`;
    const slides = slidesFor(cert, lesson);
    if (!slides.length) return;
    setAudioBusy(key);
    setAudioMsg(`جارٍ توليد الصوت: ${lesson.title}`);
    try {
      // يجلب فقط الصوت المولّد بإصدار النطق الحالي؛ القديم يُعاد توليده تلقائياً
      const existing = await loadLessonAudioMap(cert, lesson.order, DEFAULT_VOICE, SPEECH_VERSION);
      await ensureLessonAudio({
        certType: cert,
        lessonOrder: lesson.order,
        slides,
        existing,
        voice: DEFAULT_VOICE,
        onProgress: ({ done, total }) => {
          if (total > 0) setAudioMsg(`جارٍ توليد الصوت (${done}/${total}): ${lesson.title}`);
        },
      });
      await load();
    } catch (e) {
      console.error(e);
      setError(e.message || "تعذّر توليد الصوت");
    }
    setAudioMsg("");
    setAudioBusy(null);
  }

  async function generate(cert, lesson) {
    const key = `${cert}-${lesson.order}`;
    setBusy(key);
    setError("");
    try {
      const res = await base44.functions.invoke("generateLesson", {
        cert_type: cert,
        lesson_order: lesson.order,
        lesson_title: lesson.title,
        lesson_summary: lesson.summary,
      });
      if (res?.data?.error) throw new Error(res.data.error);
      await load();
      // الصوت يُولَّد مرة واحدة بعد المحتوى ويُخزَّن لكل الطلاب
      await generateAudio(cert, lesson);
    } catch (e) {
      console.error(e);
      setError(e.message || "تعذّر توليد الدرس");
    }
    setBusy(null);
  }

  const allLessons = [
    ...COURSE_LESSONS["SHRM-CP"].map((l) => ({ ...l, cert: "SHRM-CP" })),
    ...COURSE_LESSONS["SHRM-SCP"].map((l) => ({ ...l, cert: "SHRM-SCP" })),
  ];
  const readyCount = allLessons.filter((l) => records[`${l.cert}-${l.order}`]?.status === "ready").length;
  const audioReadyCount = allLessons.filter((l) => {
    const total = slidesFor(l.cert, l).length;
    return total > 0 && (audioCounts[`${l.cert}:${l.order}`] || 0) >= total;
  }).length;
  const audioPending = audioReadyCount < allLessons.length;

  async function generateAllAudio() {
    setAudioBusy("all");
    setError("");
    for (const l of allLessons) {
      const total = slidesFor(l.cert, l).length;
      const have = audioCounts[`${l.cert}:${l.order}`] || 0;
      if (total === 0 || have >= total) continue;
      await generateAudio(l.cert, l);
    }
    setAudioBusy(null);
  }

  return (
    <div dir="rtl">
      <div className="rounded-xl border border-slate-200 p-4 mb-5 flex items-center justify-between flex-wrap gap-3 bg-slate-50/60">
        <div className="flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-[#b0761a]" />
          <div>
            <h3 className="font-heading font-bold text-slate-900 text-sm">دروس الفيديو (~20 دقيقة) — مولّدة بالذكاء الاصطناعي</h3>
            <p className="text-slate-500 text-xs mt-0.5">المحتوى مخصّص لكل شهادة ويغطّي إطار SHRM Learning System.</p>
          </div>
        </div>
        <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
          <div className="text-[#0a1f56] font-bold text-sm">{readyCount} / {allLessons.length} دروس جاهزة</div>
          <div className="text-emerald-700 font-bold text-sm">{audioReadyCount} / {allLessons.length} صوت جاهز</div>
        </div>
      </div>

      {audioPending && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 mb-4 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-start gap-2 text-slate-600 text-xs leading-relaxed">
            <Volume2 className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
            <span>
              اضغط توليد الصوت مرة واحدة لكل الدروس. الصوت يُخزَّن مدى الحياة، والطلاب يستمعون له بلا أي توليد أو استهلاك لرصيد التكاملات. الصوت القديم (قبل تحسين النطق) يُعاد توليده تلقائياً.
            </span>
          </div>
          <Button
            size="sm"
            disabled={!!audioBusy}
            onClick={generateAllAudio}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {audioBusy === "all" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
            <span className="mr-1">{audioBusy === "all" ? "جارٍ توليد الصوت..." : "توليد الصوت لكل الدروس (مرة واحدة)"}</span>
          </Button>
        </div>
      )}

      {audioMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 mb-4 flex items-center gap-2 text-emerald-700 text-xs">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" /> {audioMsg}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 mb-4 flex items-center gap-2 text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-7 h-7 text-[#0a1f56] animate-spin" /></div>
      ) : (
        <div className="space-y-5">
          {["SHRM-CP", "SHRM-SCP"].map((cert) => (
            <div key={cert}>
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-[#0a1f56]/5 text-[#0a1f56] border border-[#0a1f56]/15">{cert}</span>
                <span className="text-slate-500 text-xs">{COURSE_LESSONS[cert].length} دروس</span>
              </div>
              <div className="space-y-2">
                {COURSE_LESSONS[cert].map((lesson) => {
                  const key = `${cert}-${lesson.order}`;
                  const rec = records[key];
                  const ready = rec?.status === "ready";
                  const isBusy = busy === key;
                  const isAudioBusy = audioBusy === key || audioBusy === "all";
                  const totalSlides = slidesFor(cert, lesson).length;
                  const audioHave = audioCounts[`${cert}:${lesson.order}`] || 0;
                  const audioReady = totalSlides > 0 && audioHave >= totalSlides;
                  return (
                    <div key={key} className="rounded-lg border border-slate-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-[#0a1f56]/5 text-[#0a1f56]">{lesson.order}</span>
                          <h4 className="text-slate-900 text-sm font-medium truncate">{lesson.title}</h4>
                        </div>
                        <p className="text-slate-500 text-xs mt-1 truncate">{lesson.summary}</p>
                        {ready && (
                          <p className="flex items-center gap-2 text-emerald-700 text-xs mt-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5" /> جاهز · {rec.slides?.length || 0} شريحة · ~{rec.duration_minutes || 20} دقيقة
                          </p>
                        )}
                        <p className={`flex items-center gap-1.5 text-xs mt-1 ${audioReady ? "text-emerald-700" : "text-slate-500"}`}>
                          <Volume2 className="w-3.5 h-3.5" />
                          {audioReady ? `الصوت جاهز ومخزَّن (${audioHave} شريحة)` : `الصوت: ${audioHave} / ${totalSlides} شريحة`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        <Button
                          size="sm"
                          disabled={isAudioBusy || totalSlides === 0}
                          onClick={() => generateAudio(cert, lesson)}
                          variant="outline"
                          className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                        >
                          {isAudioBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
                          <span className="mr-1">{audioReady ? "إعادة توليد الصوت" : "توليد الصوت"}</span>
                        </Button>
                        <Button
                          size="sm"
                          disabled={isBusy || isAudioBusy}
                          onClick={() => generate(cert, lesson)}
                          variant={ready ? "outline" : "default"}
                          className={ready ? "border-slate-300 text-slate-600 hover:bg-slate-50" : "bg-[#0a1f56] hover:bg-[#12306f] text-white"}
                        >
                          {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : ready ? <RefreshCw className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                          <span className="mr-1">{isBusy ? "جارٍ التوليد..." : ready ? "إعادة توليد الدرس" : "توليد الدرس"}</span>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-slate-400 text-xs mt-5 flex items-start gap-1.5">
        <Clock className="w-3.5 h-3.5 mt-0.5 shrink-0" />
        توليد الدرس بالذكاء الاصطناعي يستهلك رصيد تكاملات مرة واحدة لكل درس. توليد الصوت يستهلك الرصيد مرة واحدة لكل شريحة ثم يُحفظ في قاعدة البيانات لكل الطلاب مدى الحياة.
      </p>
    </div>
  );
}
