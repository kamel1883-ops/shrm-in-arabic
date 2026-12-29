import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import SHRMLogo from "@/components/SHRMLogo";
import SlideVisual from "@/components/SlideVisual";
import { Button } from "@/components/ui/button";
import { Play, Pause, ChevronRight, ChevronLeft, Loader2, CheckCircle2, Volume2, RotateCcw, Settings2, Captions } from "lucide-react";
import { DEFAULT_VOICE, buildNarrationText } from "@/lib/speech";
import { loadLessonAudioMap } from "@/lib/lessonAudio";
import { getSlideVisual } from "@/data/slideVisuals";

const RATES = [0.85, 1, 1.15, 1.3];

/**
 * مشغّل درس الفيديو: شريحة غنية (نقاط + عنصر مرئي: بيانات/خطوات/مقارنة/حالة موظف/مشهد مصوّر)
 * مع شرح صوتي عربي (TTS) قابل لاختيار الصوت والسرعة، وتحميل مسبق لصوت الشريحة التالية.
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
  const audioRef = useRef(null);

  const voice = DEFAULT_VOICE;
  const slide = slides[idx];
  const visual = slide?.visual || getSlideVisual(certType, lesson?.order, idx);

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
    try { a.currentTime = 0; a.play().catch(() => {}); } catch {}
  }

  // اختصارات لوحة المفاتيح
  useEffect(() => {
    function onKey(e) {
      const tag = (e.target?.tagName || "").toLowerCase();
      if (["input", "textarea", "select"].includes(tag)) return;
      if (e.code === "Space") { e.preventDefault(); togglePlay(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goTo(idx + 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); goTo(idx - 1); }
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

  return (
    <div>
      {/* خشبة الفيديو */}
      <div
        className="relative rounded-2xl overflow-hidden border border-white/10 mb-4"
        style={{ aspectRatio: "16/9", minHeight: 380, background: "linear-gradient(160deg,#0a0f1e 0%,#0d1a35 55%,#0a1628 100%)" }}
      >
        <div className="absolute inset-0 opacity-60" style={{ backgroundImage: "radial-gradient(circle at 12% 18%,rgba(59,130,246,0.22) 0%,transparent 45%), radial-gradient(circle at 88% 80%,rgba(245,158,11,0.18) 0%,transparent 45%)" }} />

        {/* شريط علوي */}
        <div className="absolute top-0 inset-x-0 flex items-center justify-between px-5 py-3 z-10">
          <SHRMLogo size={28} showText={false} />
          <span className="text-white/60 text-xs font-medium tracking-wide">{certType} · شرم بالعربي</span>
        </div>

        {/* المحتوى */}
        <div className="absolute inset-0 z-10 flex items-center px-6 md:px-10 pt-10 pb-8" dir="rtl">
          <div className={`w-full grid ${visual ? "md:grid-cols-2" : "grid-cols-1 max-w-3xl mx-auto"} gap-5 md:gap-8 items-center`}>
            <div className={visual ? "text-right" : "text-center"}>
              <div className={`mb-3 flex items-center gap-2 ${visual ? "justify-start" : "justify-center"}`}>
                <span className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.35)", color: "#FBBF24" }}>
                  {idx + 1}
                </span>
                <span className="text-white/45 text-[11px]">شريحة {idx + 1} من {slides.length}</span>
              </div>
              <h3 className="font-heading font-bold mb-4" style={{ color: "#F59E0B", fontSize: "clamp(1.1rem,2vw,1.65rem)", lineHeight: 1.45 }}>
                {slide.heading}
              </h3>
              <ul className={`space-y-2 ${visual ? "" : "inline-block text-right"}`}>
                {(slide.bullets || []).map((b, i) => (
                  <li key={i} className="text-white/85 text-xs md:text-sm flex items-start gap-2 leading-relaxed">
                    <span className="text-yellow-400 mt-1 shrink-0">◆</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
            {visual && (
              <div className="hidden md:block h-full max-h-[300px]">
                <SlideVisual visual={visual} dark={true} />
              </div>
            )}
          </div>
        </div>

        {/* الماء */}
        <div className="absolute bottom-3 right-4 z-10 opacity-30">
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
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3" style={{ background: "rgba(10,15,30,0.75)" }}>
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

      {/* شريط التقدّم الكلي */}
      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mb-3">
        <div className="h-full bg-amber-500 transition-all" style={{ width: `${overallPct}%` }} />
      </div>

      {/* نص الشرح الصوتي */}
      <details className="mb-3 group" open={playing}>
        <summary className="cursor-pointer list-none flex items-center gap-2 text-xs text-gray-500 hover:text-gray-700 mb-1.5">
          <Captions className="w-4 h-4" /> نص الشرح المنطوق
        </summary>
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 max-h-28 overflow-y-auto">
          <p className="text-sm text-gray-700 leading-relaxed">{narration}</p>
          {slide.takeaway && (
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 mt-2">
              <span className="font-bold">الخلاصة: </span>{slide.takeaway}
            </p>
          )}
        </div>
      </details>

      {/* أدوات التحكم */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <Button variant="outline" size="sm" onClick={() => goTo(idx - 1)} disabled={idx === 0}>
          <ChevronRight className="w-4 h-4 ml-1" /> السابق
        </Button>

        <div className="flex items-center gap-2">
          <Button size="icon" onClick={togglePlay} disabled={audioLoading} className="rounded-full h-11 w-11 text-black" style={{ background: "linear-gradient(135deg,#F59E0B,#D97706)" }} aria-label={playing ? "إيقاف" : "تشغيل"}>
            {audioLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : playing ? <Pause className="w-5 h-5" fill="black" /> : <Play className="w-5 h-5" fill="black" />}
          </Button>
          <Button size="icon" variant="outline" onClick={replayCurrent} disabled={audioLoading} className="rounded-full h-9 w-9" aria-label="إعادة الشريحة الحالية">
            <RotateCcw className="w-4 h-4" />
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
          <p className="text-[11px] text-slate-400">اختصارات: مسافة = تشغيل/إيقاف، السهم الأيسر = التالي، الأيمن = السابق.</p>
        </div>
      )}

      {/* الحالة */}
      <div className="flex items-center justify-between gap-2 text-sm">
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
        onEnded={handleEnded}
        onTimeUpdate={(e) => { setProgress(e.currentTarget.currentTime || 0); setSegDur(e.currentTarget.duration || 0); }}
        className="hidden"
      />
    </div>
  );
}
