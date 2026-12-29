import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import SHRMLogo from "@/components/SHRMLogo";
import SlideVisual, { resolveSlideScene } from "@/components/SlideVisual";
import { Button } from "@/components/ui/button";
import { Play, Pause, ChevronRight, ChevronLeft, Loader2, CheckCircle2, Volume2, RotateCcw, Rewind, FastForward, Settings2, Captions } from "lucide-react";
import { DEFAULT_VOICE, buildNarrationText, splitCaptionChunks, captionIndexAt } from "@/lib/speech";
import { loadLessonAudioMap } from "@/lib/lessonAudio";
import { getSlideVisual } from "@/data/slideVisuals";

const RATES = [0.85, 1, 1.15, 1.3];
const SKIP_SECONDS = 10;

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

/**
 * مشغّل درس الفيديو:
 * - شريحة غنية (نقاط + عنصر مرئي + صورة خلفية حسب حدث الشريحة).
 * - صوت عربي مخزّن مسبقاً (بدون توليد للطالب).
 * - نص المتحدث ظاهر على الفيديو بشكل متزامن مع الصوت (ترجمة مصاحبة).
 * - تحكم كامل: تشغيل/إيقاف، إعادة، تقديم/تأخير 10 ثوانٍ، سحب شريط التقدّم، والتنقل بين الشرائح.
 */
export default function VideoLessonPlayer({ lesson, certType, enrolled, user, courseId, unitId, onComplete }) {
  const slides = lesson?.slides || [];
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [audioUrls, setAudioUrls] = useState({});
  const [audioLoading, setAudioLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [segDur, setSegDur] = useState(0);
  const [watched, setWatched] = useState(false);
  const [genError, setGenError] = useState("");
  const [rate, setRate] = useState(1);
  const [showSettings, setShowSettings] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const audioRef = useRef(null);

  const voice = DEFAULT_VOICE;
  const slide = slides[idx];
  const visual = slide?.visual || getSlideVisual(certType, lesson?.order, idx);
  const bgImage = resolveSlideScene({ ...slide, visual }, idx);
  const hasPanel = visual && visual.type !== "image";

  // تحميل الصوت المجهّز مسبقاً من قاعدة البيانات — بدون أي توليد أو استهلاك للرصيد
  useEffect(() => {
    if (!lesson) return;
    let active = true;
    setIdx(0);
    setPlaying(false);
    setProgress(0);
    setSegDur(0);
    setWatched(false);
    setGenError("");
    setAudioUrls({});
    setAudioLoading(true);
    loadLessonAudioMap(certType, lesson.order, voice).then((map) => {
      if (!active) return;
      setAudioUrls(map);
      setAudioLoading(false);
    });
    return () => { active = false; };
  }, [lesson?.order, certType, voice]);

  function audioMissing() {
    setGenError("لم يُجهّز صوت هذا الدرس بعد. يُرجى المحاولة لاحقاً.");
    setPlaying(false);
  }

  // وجّه الصوت عند تغيّر الحالة
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.playbackRate = rate;
    if (playing && audioUrls[idx]) {
      a.play().catch(() => {});
    } else if (!playing) {
      a.pause();
    }
  }, [playing, idx, audioUrls, rate]);

  function togglePlay() {
    if (!playing) {
      if (!audioUrls[idx]) { audioMissing(); return; }
      setGenError("");
      setPlaying(true);
    } else {
      setPlaying(false);
    }
  }

  function handleEnded() {
    if (idx < slides.length - 1) {
      setIdx(idx + 1);
      setProgress(0);
      setSegDur(0);
    } else {
      setPlaying(false);
      markWatched();
    }
  }

  async function markWatched() {
    if (watched) return;
    setWatched(true);
    if (!enrolled || !user) return;
    try {
      await base44.entities.UserProgress.create({
        user_id: user.id,
        course_id: courseId,
        unit_id: unitId,
        progress_type: "video_watched",
        completed_at: new Date().toISOString(),
      });
      onComplete && onComplete();
    } catch (e) { console.error(e); }
  }

  function goTo(n) {
    if (n < 0 || n >= slides.length) return;
    setIdx(n);
    setProgress(0);
    setSegDur(0);
    setPlaying(false);
  }

  function replayCurrent() {
    const a = audioRef.current;
    if (!a) return;
    if (!audioUrls[idx]) { audioMissing(); return; }
    setPlaying(true);
    try { a.currentTime = 0; a.playbackRate = rate; a.play().catch(() => {}); setProgress(0); } catch {}
  }

  // تقديم/تأخير الصوت داخل الشريحة الحالية
  function seekBy(delta) {
    const a = audioRef.current;
    if (!a) return;
    if (!audioUrls[idx]) { audioMissing(); return; }
    const dur = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : segDur;
    if (!dur) return;
    const target = Math.max(0, Math.min(dur - 0.05, (a.currentTime || 0) + delta));
    try { a.currentTime = target; setProgress(target); } catch {}
  }

  // السحب على شريط التقدّم أو النقر عليه
  function seekTo(t) {
    const a = audioRef.current;
    if (!a) return;
    if (!audioUrls[idx]) { audioMissing(); return; }
    const dur = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : segDur;
    if (!dur) return;
    const target = Math.max(0, Math.min(dur, Number(t) || 0));
    try { a.currentTime = target; setProgress(target); } catch {}
  }

  // اختصارات لوحة المفاتيح
  useEffect(() => {
    function onKey(e) {
      const tag = (e.target?.tagName || "").toLowerCase();
      if (["input", "textarea", "select"].includes(tag)) return;
      if (e.code === "Space") { e.preventDefault(); togglePlay(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); if (e.shiftKey) seekBy(SKIP_SECONDS); else goTo(idx + 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); if (e.shiftKey) seekBy(-SKIP_SECONDS); else goTo(idx - 1); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!lesson || slides.length === 0) {
    return (
      <div className="bg-gray-100 rounded-xl h-64 flex flex-col items-center justify-center mb-4 text-gray-400">
        <Play className="w-12 h-12 mb-2 opacity-40" />
        <p className="text-sm">الدرس غير متاح حالياً</p>
      </div>
    );
  }

  const pct = segDur ? Math.min(100, (progress / segDur) * 100) : 0;
  const overallPct = ((idx + (pct / 100)) / slides.length) * 100;
  const allDone = idx === slides.length - 1 && !playing && watched;
  const narration = buildNarrationText(slide);
  const chunks = splitCaptionChunks(narration);
  const ratio = segDur > 0 ? progress / segDur : 0;
  const captionText = showCaptions && chunks.length ? chunks[Math.max(0, captionIndexAt(chunks, ratio))] : "";

  return (
    <div>
      {/* خشبة الفيديو */}
      <div
        className="relative rounded-2xl overflow-hidden border border-white/10 mb-4 min-h-[280px] sm:min-h-[360px]"
        style={{ aspectRatio: "16/9", background: "linear-gradient(160deg,#0a0f1e 0%,#0d1a35 55%,#0a1628 100%)" }}
      >
        {/* صورة الخلفية حسب حدث الشريحة */}
        <img
          src={bgImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: visual?.type === "image" ? 1 : 0.45 }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: visual?.type === "image"
              ? "linear-gradient(180deg, rgba(6,12,28,0.72) 0%, rgba(6,12,28,0.35) 40%, rgba(6,12,28,0.94) 100%)"
              : "linear-gradient(120deg, rgba(6,12,28,0.94) 0%, rgba(8,17,38,0.86) 50%, rgba(6,12,28,0.72) 100%)",
          }}
        />

        {/* شريط علوي */}
        <div className="absolute top-0 inset-x-0 flex items-center justify-between px-3 sm:px-5 py-2 sm:py-3 z-10">
          <SHRMLogo size={28} showText={false} />
          <span className="text-white/60 text-xs font-medium tracking-wide">{certType} · شرم بالعربي</span>
        </div>

        {/* بطاقة معلومات مشهد الصورة (لشريحة نوع image) */}
        {visual?.type === "image" && (visual.stat || visual.caption) && (
          <div className="absolute top-14 right-5 z-10 max-w-[45%] rounded-xl px-4 py-2.5" style={{ background: "rgba(6,12,28,0.55)", border: "1px solid rgba(245,158,11,0.3)" }} dir="rtl">
            {visual.stat && <div className="text-2xl font-bold text-amber-400 font-heading leading-none">{visual.stat}</div>}
            {visual.statLabel && <div className="text-white/75 text-[11px] mt-1">{visual.statLabel}</div>}
            {visual.caption && <p className="text-white/80 text-xs mt-1 leading-relaxed">{visual.caption}</p>}
          </div>
        )}

        {/* المحتوى */}
        <div className="absolute inset-0 z-10 flex items-center px-4 sm:px-6 md:px-10 pt-9 sm:pt-10 pb-16 sm:pb-24" dir="rtl">
          <div className={`w-full grid ${hasPanel ? "md:grid-cols-2" : "grid-cols-1 max-w-3xl mx-auto"} gap-5 md:gap-8 items-center`}>
            <div className={hasPanel ? "text-right" : "text-center"}>
              <div className={`mb-3 flex items-center gap-2 ${hasPanel ? "justify-start" : "justify-center"}`}>
                <span className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.35)", color: "#FBBF24" }}>
                  {idx + 1}
                </span>
                <span className="text-white/45 text-[11px]">شريحة {idx + 1} من {slides.length}</span>
              </div>
              <h3 className="font-heading font-bold mb-4" style={{ color: "#F59E0B", fontSize: "clamp(1.1rem,2vw,1.65rem)", lineHeight: 1.45 }}>
                {slide.heading}
              </h3>
              <ul className={`space-y-2 ${hasPanel ? "" : "inline-block text-right"}`}>
                {(slide.bullets || []).map((b, i) => (
                  <li key={i} className="text-white/85 text-xs md:text-sm flex items-start gap-2 leading-relaxed">
                    <span className="text-yellow-400 mt-1 shrink-0">◆</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
            {hasPanel && (
              <div className="hidden md:block h-full max-h-[240px]">
                <SlideVisual visual={visual} dark={true} />
              </div>
            )}
          </div>
        </div>

        {/* النص المصاحب: كلام المتحدث أثناء التشغيل */}
        {captionText && (
          <div className="absolute bottom-9 inset-x-5 md:inset-x-9 z-20 flex justify-center pointer-events-none">
            <p
              className="text-center text-white text-xs md:text-sm leading-relaxed px-4 py-2 rounded-lg max-w-3xl"
              style={{ background: "rgba(4,9,22,0.78)", border: "1px solid rgba(245,158,11,0.25)", textShadow: "0 1px 2px rgba(0,0,0,0.6)" }}
              dir="rtl"
            >
              {captionText}
            </p>
          </div>
        )}
        {!showCaptions && !audioLoading && (
          <span className="absolute bottom-3 right-4 z-20 text-[10px] text-white/55 bg-black/40 rounded px-2 py-0.5">النص المصاحب مخفي</span>
        )}

        {/* الماء */}
        <div className="absolute bottom-3 right-16 z-10 opacity-30">
          <SHRMLogo size={28} showText={false} />
        </div>

        {/* مؤشّر الشرائح */}
        <div className="absolute bottom-3 left-4 z-10 flex items-center gap-1.5 flex-wrap max-w-[50%] justify-end">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`الانتقال إلى الشريحة ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${i === idx ? "w-6 bg-yellow-400" : i < idx ? "w-1.5 bg-yellow-400/60" : "w-1.5 bg-white/30"}`}
            />
          ))}
        </div>

        {/* تحميل الصوت المجهّز */}
        {audioLoading && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3" style={{ background: "rgba(10,15,30,0.75)" }}>
            <Loader2 className="w-8 h-8 text-yellow-400 animate-spin" />
            <p className="text-white/80 text-sm">جارٍ تحميل صوت الشرح…</p>
          </div>
        )}

        {/* زر التشغيل الوسطي */}
        {!playing && !audioLoading && (
          <button onClick={togglePlay} className="absolute inset-0 z-20 flex items-center justify-center group" aria-label="تشغيل الدرس">
            <span className="w-20 h-20 rounded-full flex items-center justify-center transition-transform group-hover:scale-105 shadow-2xl" style={{ background: "linear-gradient(135deg,#F59E0B,#D97706)" }}>
              <Play className="w-9 h-9 text-black mr-[-4px]" fill="black" />
            </span>
          </button>
        )}
      </div>

      {/* شريط السحب داخل الشريحة الحالية */}
      <div className="flex items-center gap-3 mb-2" dir="rtl">
        <span className="text-[11px] text-gray-500 tabular-nums w-10 text-center">{fmtTime(progress)}</span>
        <input
          type="range"
          min={0}
          max={segDur || 0}
          step={0.1}
          value={Math.min(progress, segDur || 0)}
          onChange={(e) => seekTo(e.target.value)}
          disabled={!segDur || audioLoading}
          aria-label="السحب داخل الشرح الصوتي للشريحة"
          className="flex-1 h-1.5 cursor-pointer accent-amber-500 disabled:cursor-not-allowed"
        />
        <span className="text-[11px] text-gray-500 tabular-nums w-10 text-center">{fmtTime(segDur)}</span>
      </div>

      {/* شريط التقدّم الكلي */}
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-3">
        <div className="h-full bg-amber-500 transition-all" style={{ width: `${overallPct}%` }} />
      </div>

      {/* أدوات التحكم */}
      <div className="flex items-center justify-between gap-2 sm:gap-3 mb-3 flex-wrap">
        <Button variant="outline" size="sm" onClick={() => goTo(idx - 1)} disabled={idx === 0}>
          <ChevronRight className="w-4 h-4 ml-1" /> السابق
        </Button>

        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-center">
          <Button size="icon" variant="outline" onClick={() => seekBy(-SKIP_SECONDS)} disabled={audioLoading} className="rounded-full h-9 w-9" aria-label="إرجاع 10 ثوانٍ" title="إرجاع 10 ثوانٍ">
            <Rewind className="w-4 h-4" />
          </Button>
          <Button size="icon" onClick={togglePlay} disabled={audioLoading} className="rounded-full h-11 w-11 text-black" style={{ background: "linear-gradient(135deg,#F59E0B,#D97706)" }} aria-label={playing ? "إيقاف مؤقت" : "تشغيل"}>
            {audioLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : playing ? <Pause className="w-5 h-5" fill="black" /> : <Play className="w-5 h-5" fill="black" />}
          </Button>
          <Button size="icon" variant="outline" onClick={() => seekBy(SKIP_SECONDS)} disabled={audioLoading} className="rounded-full h-9 w-9" aria-label="تقديم 10 ثوانٍ" title="تقديم 10 ثوانٍ">
            <FastForward className="w-4 h-4" />
          </Button>
          <Button size="icon" variant="outline" onClick={replayCurrent} disabled={audioLoading} className="rounded-full h-9 w-9" aria-label="إعادة الشريحة الحالية" title="إعادة">
            <RotateCcw className="w-4 h-4" />
          </Button>
          <Button
            size="icon"
            variant="outline"
            onClick={() => setShowCaptions((s) => !s)}
            className={`rounded-full h-9 w-9 ${showCaptions ? "border-amber-500 text-amber-600" : "text-gray-400"}`}
            aria-label={showCaptions ? "إخفاء النص المصاحب" : "إظهار النص المصاحب"}
            aria-pressed={showCaptions}
            title="النص المصاحب"
          >
            <Captions className="w-4 h-4" />
          </Button>
          <Button size="icon" variant="outline" onClick={() => setShowSettings((s) => !s)} className="rounded-full h-9 w-9" aria-label="إعدادات السرعة">
            <Settings2 className="w-4 h-4" />
          </Button>
        </div>

        <Button variant="outline" size="sm" onClick={() => goTo(idx + 1)} disabled={idx === slides.length - 1}>
          التالي <ChevronLeft className="w-4 h-4 mr-1" />
        </Button>
      </div>

      {/* إعدادات الصوت والسرعة */}
      {showSettings && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-3 space-y-3" dir="rtl">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-1.5">سرعة القراءة</p>
            <div className="flex gap-2">
              {RATES.map((r) => (
                <button
                  key={r}
                  onClick={() => setRate(r)}
                  className={`px-3 py-1.5 rounded-lg text-xs border transition ${rate === r ? "bg-blue-700 text-white border-blue-700" : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"}`}
                >
                  {r}x
                </button>
              ))}
            </div>
          </div>
          <p className="text-[11px] text-slate-400">اختصارات: مسافة = تشغيل/إيقاف، السهم الأيسر = التالي، الأيمن = السابق، Shift + السهم = تقديم/تأخير 10 ثوانٍ.</p>
        </div>
      )}

      {/* نص الشرح الكامل */}
      <details className="mb-3 group">
        <summary className="cursor-pointer list-none flex items-center gap-2 text-xs text-gray-500 hover:text-gray-700 mb-1.5">
          <Captions className="w-4 h-4" /> نص الشرح المنطوق كاملاً
        </summary>
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 max-h-36 overflow-y-auto">
          <p className="text-sm text-gray-700 leading-relaxed">{narration}</p>
          {slide.takeaway && (
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 mt-2">
              <span className="font-bold">الخلاصة: </span>{slide.takeaway}
            </p>
          )}
        </div>
      </details>

      {/* الحالة */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        {genError ? (
          <p className="text-red-500">{genError}</p>
        ) : allDone ? (
          <p className="text-green-600 flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> تمّت مشاهدة الدرس بالكامل.</p>
        ) : (
          <p className="text-gray-400 flex items-center gap-1.5"><Volume2 className="w-4 h-4" /> شرح صوتي عربي — اضبط السرعة من الإعدادات.</p>
        )}
        <span className="text-xs text-gray-400 font-medium shrink-0">شريحة {idx + 1} / {slides.length}</span>
      </div>

      {/* عنصر الصوت */}
      <audio
        key={idx}
        ref={audioRef}
        src={audioUrls[idx] || ""}
        preload="metadata"
        onCanPlay={(e) => {
          const a = e.currentTarget;
          a.playbackRate = rate;
          if (playing && audioUrls[idx]) a.play().catch(() => {});
        }}
        onEnded={handleEnded}
        onTimeUpdate={(e) => { setProgress(e.currentTarget.currentTime || 0); setSegDur(e.currentTarget.duration || 0); }}
        onLoadedMetadata={(e) => { setSegDur(e.currentTarget.duration || 0); }}
        className="hidden"
      />
    </div>
  );
}
