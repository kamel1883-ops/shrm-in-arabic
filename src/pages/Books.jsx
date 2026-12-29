import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import SlideVisual from "@/components/SlideVisual";
import {
  BookOpen, Lock, ArrowRight, ChevronLeft, ChevronRight, Play, Pause, Loader2,
  CheckCircle2, Library, Layers, VolumeX,
} from "lucide-react";
import { getBook, getBookParts, getSeedSlides } from "@/data/bookLibrary";
import { SPEECH_VOICES, getSavedVoice, saveVoice, fetchSpeechUrl, buildNarrationText } from "@/lib/speech";

/**
 * المكتبة العلمية العربية لشهادتي SHRM-CP وSHRM-SCP:
 * لكل شهادة كتاب في 5 أجزاء (كل جزء ≈ 42 صفحة/شريحة). المحتوى المولّد في BookPart،
 * ويظهر المحتوى المبدئي للجزء الأول قبل التوليد.
 */
export default function Books() {
  const [cert, setCert] = useState("SHRM-CP");
  const [dbParts, setDbParts] = useState({}); // `cert:part` -> record
  const [courses, setCourses] = useState([]);
  const [enrolledCerts, setEnrolledCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openPart, setOpenPart] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [records, courseList] = await Promise.all([
          base44.entities.BookPart.list("-generated_at", 50).catch(() => []),
          base44.entities.Course.list().catch(() => []),
        ]);
        const map = {};
        (records || []).forEach((r) => { map[`${r.cert_type}:${r.part_number}`] = r; });
        setDbParts(map);
        setCourses(courseList || []);
        try {
          const u = await base44.auth.me();
          if (u) {
            const enrs = await base44.entities.Enrollment.filter({ customer_email: u.email, payment_status: "paid" }).catch(() => []);
            const valid = (enrs || []).filter((e) => (e.customer_email || "").trim().toLowerCase() === (u.email || "").trim().toLowerCase());
            const certs = new Set();
            (courseList || []).forEach((c) => {
              if (c.course_type === "main" && valid.some((e) => e.course_id === c.id)) certs.add(c.certificate_type);
            });
            setEnrolledCerts([...certs]);
          }
        } catch (e) { console.error(e); }
      } catch (e) { console.error(e); }
      setLoading(false);
    })();
  }, []);

  const book = getBook(cert);
  const parts = getBookParts(cert);
  const hasAccess = enrolledCerts.includes(cert);
  const mainCourse = courses.find((c) => c.certificate_type === cert && c.course_type === "main");

  function slidesFor(partNumber) {
    const rec = dbParts[`${cert}:${partNumber}`];
    if (rec?.slides?.length) return rec.slides;
    return getSeedSlides(cert, partNumber);
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-700 animate-spin" />
      </div>
    );
  }

  if (openPart) {
    return (
      <BookReader
        cert={cert}
        partOutline={parts.find((p) => p.part === openPart)}
        slides={slidesFor(openPart)}
        hasAccess={hasAccess}
        mainCourseId={mainCourse?.id}
        onClose={() => setOpenPart(null)}
      />
    );
  }

  return (
    <div dir="rtl">
      <div className="mb-6">
        <p className="text-blue-700 text-sm font-medium mb-1 flex items-center gap-2"><Library className="w-4 h-4" /> المكتبة العلمية العربية</p>
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-slate-900 mb-2">كتب SHRM-CP وSHRM-SCP — خمسة أجزاء لكل شهادة</h1>
        <p className="text-slate-500 text-sm leading-relaxed max-w-3xl">
          كتب دراسية عربية مبنية على إطار SHRM BASK. كل كتاب مقسّم إلى خمسة أجزاء، وكل جزء عرض علمي متكامل من نحو 42 صفحة (شريحة) مع
          بيانات ومخططات وخطوات وحالات موظفين، وشرح صوتي لكل صفحة.
        </p>
      </div>

      {/* اختيار الشهادة */}
      <div className="flex items-center gap-2 mb-6">
        {["SHRM-CP", "SHRM-SCP"].map((c) => (
          <button
            key={c}
            onClick={() => setCert(c)}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold border transition ${cert === c ? "bg-[#1a3a6b] text-white border-[#1a3a6b]" : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"}`}
          >
            {c}
          </button>
        ))}
        {enrolledCerts.includes(cert) && (
          <span className="text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-2.5 py-1 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> وصول كامل
          </span>
        )}
      </div>

      {/* بطاقة الكتاب */}
      <div className="rounded-2xl p-6 mb-6 text-white" style={{ background: "linear-gradient(135deg,#1a3a6b 0%,#0d2a55 60%,#091d40 100%)" }}>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <span className="text-xs font-bold text-amber-300 border border-amber-300/40 bg-amber-400/10 rounded-lg px-2.5 py-1">{book.level}</span>
            <h2 className="font-heading text-xl md:text-2xl font-bold mt-3">{book.title}</h2>
            <p className="text-blue-100/70 text-sm mt-1">{book.subtitle}</p>
          </div>
          <div className="text-left">
            <div className="text-3xl font-bold text-amber-400 font-heading">5</div>
            <div className="text-xs text-blue-100/60">أجزاء</div>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
          {[
            { label: "أجزاء الكتاب", val: "5 أجزاء" },
            { label: "صفحات كل جزء", val: "≈ 42 صفحة" },
            { label: "المحتوى", val: "إطار SHRM BASK" },
            { label: "الشرح الصوتي", val: "عربي لكل صفحة" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-white/5 border border-white/10 px-3 py-2.5">
              <div className="text-white font-bold text-sm">{s.val}</div>
              <div className="text-white/45 text-[11px] mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* الأجزاء */}
      <div className="grid md:grid-cols-2 gap-4">
        {parts.map((p) => {
          const rec = dbParts[`${cert}:${p.part}`];
          const slides = slidesFor(p.part);
          const ready = rec?.status === "ready";
          const hasSeed = slides.length > 0;
          return (
            <div key={p.part} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col hover:border-blue-300 hover:shadow-sm transition">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 font-bold">{p.part}</div>
                  <div>
                    <h3 className="font-heading font-bold text-slate-900 text-sm leading-snug">{p.title}</h3>
                    <p className="text-slate-400 text-xs mt-0.5">{p.subtitle}</p>
                  </div>
                </div>
                <span className={`shrink-0 text-[11px] px-2 py-1 rounded-lg border ${ready ? "text-green-700 bg-green-50 border-green-200" : hasSeed ? "text-amber-700 bg-amber-50 border-amber-200" : "text-slate-500 bg-slate-50 border-slate-200"}`}>
                  {ready ? `${slides.length} صفحة` : hasSeed ? "معاينة مبدئية" : "قيد الإعداد"}
                </span>
              </div>
              <p className="text-slate-500 text-xs leading-relaxed mb-3 flex-1">{p.summary}</p>
              <div className="flex flex-wrap gap-1.5 mb-4">
                {p.chapters.map((ch, i) => (
                  <span key={i} className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-md px-2 py-0.5">
                    {ch.title.replace(/^الفصل [^:]+: /, "")}
                  </span>
                ))}
              </div>
              <Button onClick={() => setOpenPart(p.part)} className="w-full bg-[#1a3a6b] hover:bg-[#15305a] text-white">
                <BookOpen className="w-4 h-4 ml-1.5" /> {hasSeed ? "ابدأ القراءة" : "عرض المحاور"}
              </Button>
            </div>
          );
        })}
      </div>

      {!hasAccess && (
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3 flex-wrap">
          <Lock className="w-5 h-5 text-amber-700 shrink-0" />
          <p className="text-sm text-amber-800 flex-1">
            أنت في وضع المعاينة: أول 3 صفحات من كل جزء متاحة. اشترك في دورة {cert} للوصول إلى الكتب كاملة مع الفيديوهات والامتحانات.
          </p>
          {mainCourse?.id && (
            <Link to={`/checkout/${mainCourse.id}`}>
              <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white">اشترك الآن</Button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

function BookReader({ cert, partOutline, slides, hasAccess, mainCourseId, onClose }) {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [audioUrls, setAudioUrls] = useState({});
  const [err, setErr] = useState("");
  const [voice, setVoice] = useState(getSavedVoice());
  const [rate, setRate] = useState(1);
  const audioRef = useRef(null);

  const hasSlides = slides.length > 0;
  const visibleSlides = useMemo(() => {
    if (!hasSlides) return [];
    return hasAccess ? slides : slides.slice(0, 3);
  }, [slides, hasAccess, hasSlides]);
  const lockedCount = hasSlides && !hasAccess ? Math.max(0, slides.length - 3) : 0;
  const slide = visibleSlides[idx];
  const total = visibleSlides.length;

  const cacheKey = (i) => `shrm_book:${cert}:${partOutline?.part}:${i}`;

  async function ensureAudio(i) {
    if (audioUrls[i]) return audioUrls[i];
    try {
      setErr("");
      const url = await fetchSpeechUrl({ text: buildNarrationText(visibleSlides[i]), voice, cacheKey: cacheKey(i) });
      if (!url) throw new Error("no url");
      setAudioUrls((p) => ({ ...p, [i]: url }));
      return url;
    } catch (e) {
      console.error(e);
      setErr("تعذّر تجهيز الصوت. حاول مرة أخرى.");
      return null;
    }
  }

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.playbackRate = rate;
    if (playing && audioUrls[idx]) a.play().catch(() => {});
    else if (!playing) a.pause();
  }, [playing, idx, audioUrls, rate]);

  useEffect(() => {
    setPlaying(false);
    setErr("");
  }, [idx, voice]);

  async function togglePlay() {
    if (!slide) return;
    if (playing) { setPlaying(false); return; }
    if (!audioUrls[idx]) {
      setPreparing(true);
      const url = await ensureAudio(idx);
      setPreparing(false);
      if (!url) return;
    }
    setPlaying(true);
  }

  function changeVoice(v) {
    setVoice(v);
    saveVoice(v);
    setAudioUrls({});
  }

  if (!hasSlides) {
    return (
      <div dir="rtl">
        <button onClick={onClose} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-700 mb-4">
          <ArrowRight className="w-4 h-4" /> عودة إلى المكتبة
        </button>
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h1 className="font-heading text-xl font-bold text-slate-900 mb-1">{partOutline?.title}</h1>
          <p className="text-slate-500 text-sm mb-5">{partOutline?.summary}</p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
              <h3 className="font-bold text-blue-900 text-sm mb-2">أهداف التعلّم</h3>
              <ul className="space-y-1.5">
                {(partOutline?.objectives || []).map((o, i) => (
                  <li key={i} className="text-sm text-blue-900/80 flex items-start gap-2"><span className="text-blue-500 mt-0.5">•</span> {o}</li>
                ))}
              </ul>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <h3 className="font-bold text-slate-900 text-sm mb-2">فصول الجزء</h3>
              <ol className="space-y-2">
                {(partOutline?.chapters || []).map((ch, i) => (
                  <li key={i} className="text-sm text-slate-700">
                    <span className="font-medium">{ch.title}</span>
                    <span className="block text-xs text-slate-400 mt-0.5">{ch.topics.join(" · ")}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div className="mt-5 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800 flex items-start gap-2">
            <Layers className="w-4 h-4 mt-0.5 shrink-0" />
            محتوى هذا الجزء (42 صفحة) قيد التجهيز من لوحة المالك. سيتوفّر تلقائياً هنا بعد اكتمال التوليد.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl">
      <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
        <button onClick={onClose} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-700">
          <ArrowRight className="w-4 h-4" /> عودة إلى المكتبة
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-100 font-bold">{cert}</span>
          <span className="text-sm text-slate-600 font-medium hidden md:inline">{partOutline?.title}</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {/* شريط تقدّم */}
        <div className="h-1.5 bg-slate-100">
          <div className="h-full bg-amber-500 transition-all" style={{ width: `${((idx + 1) / total) * 100}%` }} />
        </div>

        <div className="p-5 md:p-8" style={{ background: "linear-gradient(160deg,#f8fafc 0%,#ffffff 60%)" }}>
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs text-slate-400">صفحة {idx + 1} من {total}</span>
            <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">
              {partOutline?.title}
            </span>
          </div>

          <div className="grid md:grid-cols-5 gap-5 md:gap-7 items-start">
            <div className="md:col-span-3">
              <h2 className="font-heading text-xl md:text-2xl font-bold text-[#1a3a6b] mb-3 leading-snug">{slide.heading}</h2>
              {slide.bullets?.length > 0 && (
                <ul className="space-y-1.5 mb-4">
                  {slide.bullets.map((b, i) => (
                    <li key={i} className="text-sm text-slate-700 flex items-start gap-2 leading-relaxed">
                      <span className="text-amber-500 mt-0.5 shrink-0">◆</span> {b}
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-[15px] text-slate-700 leading-8 text-justify">{slide.body}</p>
              {slide.takeaway && (
                <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-900">
                  <span className="font-bold">الخلاصة: </span>{slide.takeaway}
                </div>
              )}
            </div>
            <div className="md:col-span-2">
              {slide.visual ? (
                <SlideVisual visual={slide.visual} dark={false} />
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center text-slate-400 text-xs">لا توجد بيانات مرئية لهذه الصفحة</div>
              )}
            </div>
          </div>
        </div>

        {/* أدوات السمع والتنقل */}
        <div className="border-t border-slate-100 p-4 flex items-center justify-between gap-3 flex-wrap bg-slate-50">
          <Button variant="outline" size="sm" onClick={() => setIdx(Math.max(0, idx - 1))} disabled={idx === 0} className="bg-white">
            <ChevronRight className="w-4 h-4 ml-1" /> السابقة
          </Button>

          <div className="flex items-center gap-2 flex-wrap justify-center">
            <Button onClick={togglePlay} disabled={preparing} className="rounded-xl bg-[#1a3a6b] hover:bg-[#15305a] text-white">
              {preparing ? <Loader2 className="w-4 h-4 ml-1.5 animate-spin" /> : playing ? <Pause className="w-4 h-4 ml-1.5" /> : <Play className="w-4 h-4 ml-1.5" />}
              {preparing ? "تجهيز الصوت…" : playing ? "إيقاف الشرح" : "استمع لهذه الصفحة"}
            </Button>
            <select
              value={voice}
              onChange={(e) => changeVoice(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white text-slate-600 text-xs px-2"
              aria-label="صوت الراوي"
            >
              {SPEECH_VOICES.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
            </select>
            <select
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="h-9 rounded-lg border border-slate-200 bg-white text-slate-600 text-xs px-2"
              aria-label="سرعة القراءة"
            >
              {[0.85, 1, 1.15, 1.3].map((r) => <option key={r} value={r}>{r}x</option>)}
            </select>
          </div>

          <Button variant="outline" size="sm" onClick={() => setIdx(Math.min(total - 1, idx + 1))} disabled={idx === total - 1} className="bg-white">
            التالية <ChevronLeft className="w-4 h-4 mr-1" />
          </Button>
        </div>
      </div>

      {err && <p className="text-red-500 text-sm mt-3 flex items-center gap-1.5"><VolumeX className="w-4 h-4" /> {err}</p>}

      {lockedCount > 0 && (
        <div className="mt-4 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3 flex-wrap">
          <Lock className="w-5 h-5 text-amber-700 shrink-0" />
          <p className="text-sm text-amber-800 flex-1">
            المعاينة تعرض أول 3 صفحات. تبقّى {lockedCount} صفحة ضمن هذا الجزء — اشترك في {cert} لفتح الكتاب كاملاً.
          </p>
          {mainCourseId && (
            <Link to={`/checkout/${mainCourseId}`}>
              <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white">اشترك الآن</Button>
            </Link>
          )}
        </div>
      )}

      <audio
        key={`${idx}-${voice}`}
        ref={audioRef}
        src={audioUrls[idx] || ""}
        onEnded={() => setPlaying(false)}
        className="hidden"
      />
    </div>
  );
}
