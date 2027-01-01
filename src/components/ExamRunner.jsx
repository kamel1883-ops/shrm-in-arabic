import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, ChevronLeft, ChevronRight, Clock, RotateCcw, Flag, Timer, Sparkles, ListChecks, GraduationCap, ShieldAlert, Maximize, Award } from "lucide-react";
import { getExamQuestions, EXAM_MINUTES, SECTION_MINUTES, QUESTIONS_PER_EXAM, KNOWLEDGE_ITEMS, SJT_ITEMS } from "@/data/examQuestions";
import { computeExamBreakdown } from "@/lib/examResults";
import { issueCertificate, PASS_SCORE } from "@/lib/certificates";

/**
 * مشغّل الامتحان الكامل — 134 سؤالاً (80 معرفياً + 54 ظرفياً) في 220 دقيقة على قسمين.
 * إن وُجدت مجموعة مولّدة فريدة لهذه الشهادة ورقم الامتحان في قاعدة البيانات فتُستخدم أولاً،
 * وإلا يُستخدم البنك المحلي وفق بنية SHRM.
 * feedbackMode: "instant" (شرح فوري بعد كل سؤال كوضع تدريب) أو "final" (محاكاة رسمية).
 * finalExam: الامتحان النهائي الرسمي — بزمن ومراقبة، وعند الاجتياز (70%) تُصدر شهادة إكمال.
 */
export default function ExamRunner({
  examNumber = 1,
  durationMinutes = EXAM_MINUTES,
  totalQuestions = QUESTIONS_PER_EXAM,
  feedbackMode = "instant",
  certType = "SHRM-CP",
  finalExam = false,
  courseId = "",
  onBack,
}) {
  const [phase, setPhase] = useState("intro"); // intro | loading | running | done
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState(new Set());
  const [instant, setInstant] = useState(null); // { selected, isCorrect } for current question
  const [score, setScore] = useState(0);
  const [source, setSource] = useState("local");
  const [timeLeft, setTimeLeft] = useState(durationMinutes * 60);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [awayCount, setAwayCount] = useState(0);
  const [issuing, setIssuing] = useState(false);
  const [certificate, setCertificate] = useState(null);
  const timerRef = useRef(null);
  const answersRef = useRef({});
  const questionsRef = useRef([]);
  const isFinalMode = feedbackMode === "final";

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);
  useEffect(() => { answersRef.current = answers; }, [answers]);
  useEffect(() => { questionsRef.current = questions; }, [questions]);

  // مراقبة مغادرة صفحة الامتحان الرسمي (تبديل التبويب أو تصغير النافذة)
  useEffect(() => {
    if (phase !== "running" || !isFinalMode) return;
    const onVisibility = () => { if (document.hidden) setAwayCount((c) => c + 1); };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [phase, isFinalMode]);

  const fmt = (s) => {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  async function loadQuestions() {
    try {
      const dbQs = await base44.entities.Question.filter({
        certificate_type: certType,
        exam_number: Number(examNumber),
        question_type: "exam_simulation",
      });
      if (dbQs && dbQs.length >= QUESTIONS_PER_EXAM) {
        return {
          list: dbQs
            .sort((a, b) => (a.order || 0) - (b.order || 0))
            .slice(0, QUESTIONS_PER_EXAM)
            .map((q) => ({
              id: q.id,
              text: q.question_text,
              options: { a: q.option_a, b: q.option_b, c: q.option_c, d: q.option_d },
              correct: q.correct_answer,
              explanation: q.explanation,
              type: q.item_type || "knowledge",
              domain: q.domain || "Organization",
            })),
          source: "generated",
        };
      }
    } catch (e) { console.error(e); }
    return { list: getExamQuestions(examNumber, certType), source: "local" };
  }

  async function startExam() {
    setPhase("loading");
    const { list, source: src } = await loadQuestions();
    setQuestions(list);
    setSource(src);
    setCurrent(0);
    setAnswers({});
    setFlagged(new Set());
    setInstant(null);
    setScore(0);
    setAwayCount(0);
    setCertificate(null);
    setTimeLeft(durationMinutes * 60);
    setShowSubmitModal(false);
    setPhase("running");
    if (feedbackMode === "final") {
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            finishExam();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
  }

  function handleAnswer(key) {
    const q = questions[current];
    if (!q) return;
    if (feedbackMode === "instant") {
      if (instant) return; // locked after first answer
      const isCorrect = key === q.correct;
      setAnswers((prev) => ({ ...prev, [q.id]: key }));
      setInstant({ selected: key, isCorrect, correctAnswer: q.correct, explanation: q.explanation });
    } else {
      setAnswers((prev) => ({ ...prev, [q.id]: key }));
    }
  }

  function buildInstant(q, ans) {
    if (!ans) return null;
    return { selected: ans, isCorrect: ans === q.correct, correctAnswer: q.correct, explanation: q.explanation };
  }

  function nextQuestion() {
    if (current < questions.length - 1) {
      setCurrent(current + 1);
      if (feedbackMode === "instant") setInstant(buildInstant(questions[current + 1], answers[questions[current + 1].id]));
    } else {
      finishExam();
    }
  }

  function prevQuestion() {
    if (current > 0) {
      setCurrent(current - 1);
      if (feedbackMode === "instant") setInstant(buildInstant(questions[current - 1], answers[questions[current - 1].id]));
    }
  }

  async function finishExam() {
    clearInterval(timerRef.current);
    // نقرأ الإجابات والأسئلة من الـ refs حتى يعمل التسليم التلقائي عند انتهاء الوقت بشكل صحيح
    const qs = questionsRef.current;
    const ans = answersRef.current;
    let correct = 0;
    qs.forEach((q) => { if (ans[q.id] === q.correct) correct++; });
    const pct = qs.length ? Math.round((correct / qs.length) * 100) : 0;
    setScore(correct);
    setShowSubmitModal(false);
    setPhase("done");
    if (finalExam && pct >= PASS_SCORE) {
      setIssuing(true);
      try {
        const u = await base44.auth.me().catch(() => null);
        if (u) {
          const cert = await issueCertificate({ user: u, certType, courseId, score: pct, examNumber });
          setCertificate(cert);
        }
      } finally {
        setIssuing(false);
      }
    }
  }

  // ===== INTRO SCREEN =====
  if (phase === "intro") {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-8" dir="rtl">
        <div className="text-center">
          <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 ${finalExam ? "bg-amber-50 border border-amber-200" : "bg-blue-100"}`}>
            {finalExam ? <Award className="w-7 h-7 text-[#b0761a]" /> : <Clock className="w-7 h-7 text-blue-700" />}
          </div>
          {finalExam && (
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-full px-3 py-1 mb-3">
              <GraduationCap className="w-3.5 h-3.5" /> الامتحان النهائي الرسمي · شهادة إكمال
            </div>
          )}
          <h3 className="font-heading text-xl font-bold text-gray-900 mb-1">
            {finalExam ? `الامتحان النهائي — ${certType}` : `امتحان ${certType} الكامل — رقم ${examNumber}`}
          </h3>
          <p className="text-gray-500 text-sm mb-5">
            {totalQuestions} سؤالاً · {durationMinutes} دقيقة · قسمان × {SECTION_MINUTES} دقيقة
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-5">
          {[
            { label: "أسئلة معرفية", val: `${KNOWLEDGE_ITEMS}` },
            { label: "أسئلة حكم ظرفي SJT", val: `${SJT_ITEMS}` },
            { label: "زمن الاختبار الفعلي", val: "3:40" },
          ].map((s) => (
            <div key={s.label} className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
              <div className="text-xl font-bold text-[#1a3a6b] font-heading">{s.val}</div>
              <div className="text-[11px] text-gray-500 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {finalExam ? (
          <div className="rounded-lg p-4 mb-6 text-right text-sm leading-relaxed bg-amber-50 border border-amber-200 text-amber-900">
            <strong className="block mb-1 text-amber-900">تعليمات الامتحان النهائي الرسمي:</strong>
            <ul className="space-y-1.5">
              <li>• {totalQuestions} سؤالاً على قسمين، والزمن المتاح {durationMinutes} دقيقة، ويتوقف الامتحان تلقائياً عند انتهاء الوقت.</li>
              <li>• لا تظهر الإجابات الصحيحة أو الشرح أثناء الامتحان؛ تُعرض النتيجة فقط بعد التسليم.</li>
              <li>• يمكنك تعليم الأسئلة للمراجعة والتنقل بينها بحرية قبل التسليم.</li>
              <li>• يُسجَّل الخروج من صفحة الامتحان أثناء الاختبار (تبديل التبويب أو تصغير النافذة).</li>
              <li className="font-semibold">• عند اجتياز الامتحان بنسبة {PASS_SCORE}% أو أكثر تُصدر شهادة إكمال باسمك فوراً مع رقم شهادة فريد ورمز QR للتحقق.</li>
            </ul>
          </div>
        ) : (
          <div className={`rounded-lg p-4 mb-6 text-right text-sm leading-relaxed ${feedbackMode === "instant" ? "bg-blue-50 border border-blue-200 text-blue-900" : "bg-purple-50 border border-purple-200 text-purple-900"}`}>
            {feedbackMode === "instant" ? (
              <>
                <strong className="block mb-1">وضع التدريب والتعلّم الفوري:</strong>
                عند الإجابة على كل سؤال تظهر النتيجة فوراً مع الإجابة الصحيحة والشرح المفصّل، ثم تنتقل إلى السؤال التالي. استخدم زر «إنهاء» في أي وقت لرؤية تحليل الأداء حسب المجال.
              </>
            ) : (
              <>
                <strong className="block mb-1">وضع المحاكاة الرسمية:</strong>
                لا تُظهر النتيجة إلا بعد تسليم كامل الامتحان، مع مراجعة كاملة لكل الأسئلة والإجابات الصحيحة والشروحات وتحليل الأداء حسب المجال ونوع السؤال.
              </>
            )}
          </div>
        )}

        <p className="text-xs text-gray-400 text-center mb-4">
          ترتيب الأسئلة ثابت لرقم الامتحان {examNumber}. كل امتحان يُبنى بترتيب مختلف عن الامتحانات الأخرى.
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          {onBack && <Button variant="outline" onClick={onBack}>رجوع</Button>}
          <Button onClick={startExam} className={finalExam ? "bg-[#0a1f56] hover:bg-[#12306f] text-white" : "bg-blue-700 hover:bg-blue-800 text-white"}>
            {finalExam ? "بدء الامتحان النهائي" : "ابدأ الامتحان الآن"}
          </Button>
        </div>
      </div>
    );
  }

  if (phase === "loading") {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-16 flex flex-col items-center justify-center" dir="rtl">
        <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-700 rounded-full animate-spin mb-3" />
        <p className="text-gray-500 text-sm">جارٍ تجهيز أسئلة الامتحان…</p>
      </div>
    );
  }

  // ===== DONE SCREEN =====
  if (phase === "done" && questions.length > 0) {
    const correct = score;
    const total = questions.length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    const passed = pct >= 70;
    const breakdown = computeExamBreakdown(questions, answers);

    return (
      <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-6 md:p-8" dir="rtl">
        <div className="text-center mb-7">
          <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4 ${passed ? "bg-green-100" : "bg-red-100"}`}>
            <span className={`text-3xl font-bold ${passed ? "text-green-600" : "text-red-600"}`}>{pct}%</span>
          </div>
          <h3 className="font-heading text-2xl font-bold text-gray-900 mb-2">
            {finalExam
              ? (passed ? "أحسنت! اجتزت الامتحان النهائي" : "لم تجتز الامتحان النهائي بعد")
              : (passed ? "أحسنت! مستوى واعد للاجتياز 🎉" : "محتاج مراجعة أكثر — لا تستسلم")}
          </h3>
          <p className="text-gray-500 text-sm">
            {correct} / {total} إجابة صحيحة · {finalExam ? `الامتحان النهائي · ${certType}` : `امتحان رقم ${examNumber} · ${certType}`}
            {source === "generated" ? " · مجموعة مولّدة فريدة" : " · بنك محلي"}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {finalExam
              ? `درجة الاجتياز ${PASS_SCORE}% — عند الاجتياز تُصدر شهادة إكمال رسمية باسمك.`
              : "المعيار التقديري 70% — المعيار الرسمي لـ SHRM يعتمد درجة مقيّسة 120–200 (الاجتياز = 200)."}
          </p>
        </div>

        {finalExam && passed && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 mb-7 text-center">
            <GraduationCap className="w-10 h-10 text-[#b0761a] mx-auto mb-2" />
            <h4 className="font-heading text-xl font-bold text-[#0a1f56] mb-1">شهادة الإكمال جاهزة</h4>
            <p className="text-slate-600 text-sm mb-4">
              {issuing
                ? "جارٍ إصدار شهادتك…"
                : (certificate?.certificate_no ? `رقم الشهادة: ${certificate.certificate_no}` : "تم تسجيل اجتيازك للامتحان النهائي.")}
            </p>
            <Link to="/certificate">
              <Button className="bg-[#0a1f56] hover:bg-[#12306f] text-white font-semibold">
                <Award className="w-4 h-4 ml-1.5" /> عرض الشهادة وطباعتها
              </Button>
            </Link>
          </div>
        )}
        {finalExam && !passed && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 mb-7 text-center text-sm text-slate-600">
            لم تحقق درجة الاجتياز ({PASS_SCORE}%) في هذه المحاولة. راجع الأداء أدناه ثم أعد المحاولة — شهادة الإكمال تُصدر عند اجتياز الامتحان النهائي.
          </div>
        )}

        {/* تحليل الأداء */}
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h4 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-1.5"><ListChecks className="w-4 h-4 text-blue-700" /> الأداء حسب المجال</h4>
            <div className="space-y-2.5">
              {breakdown.byDomain.map((d) => (
                <div key={d.key}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600">{d.label}</span>
                    <span className="font-bold text-slate-800">{d.correct}/{d.total} · {d.pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div className={`h-full rounded-full ${d.pct >= 70 ? "bg-green-500" : d.pct >= 50 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${d.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h4 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-amber-600" /> الأداء حسب نوع السؤال</h4>
            <div className="space-y-3">
              {breakdown.byType.map((t) => (
                <div key={t.key}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600">{t.label}</span>
                    <span className="font-bold text-slate-800">{t.correct}/{t.total} · {t.pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div className={`h-full rounded-full ${t.pct >= 70 ? "bg-green-500" : t.pct >= 50 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${t.pct}%` }} />
                  </div>
                </div>
              ))}
              <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
                أسئلة الحكم الموقفي تشكّل 40% من الامتحان الرسمي — راجعها جيداً قبل الامتحان.
              </p>
            </div>
          </div>
        </div>

        {/* Full review — يُخفى في الامتحان النهائي حتى لا تُكشف الإجابات */}
        {!finalExam && (
        <div className="space-y-4 mb-8">
          {questions.map((q, i) => {
            const userAnswer = answers[q.id];
            const isCorrect = userAnswer === q.correct;
            return (
              <div key={q.id} className={`border rounded-lg p-4 ${isCorrect ? "border-green-200 bg-green-50" : userAnswer ? "border-red-200 bg-red-50" : "border-gray-200 bg-gray-50"}`}>
                <div className="flex items-start gap-3 mb-2">
                  <div className={`w-7 h-7 rounded flex items-center justify-center shrink-0 ${isCorrect ? "bg-green-600" : "bg-red-600"}`}>
                    {isCorrect ? <CheckCircle className="w-5 h-5 text-white" /> : <XCircle className="w-5 h-5 text-white" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-[11px] px-2 py-0.5 rounded bg-white border border-gray-200 text-gray-500">{q.type === "sjt" ? "حكم ظرفي SJT" : "معرفي"}</span>
                      {q.domain && <span className="text-[11px] px-2 py-0.5 rounded bg-white border border-gray-200 text-gray-500">{q.domain}</span>}
                    </div>
                    <p className="font-semibold text-gray-800 text-sm leading-relaxed">
                      <span className="text-blue-600 ml-1">{i + 1}.</span> {q.text}
                    </p>
                  </div>
                </div>
                <div className="space-y-1.5 mb-3">
                  {Object.entries(q.options).map(([key, val]) => {
                    const isAns = key === q.correct;
                    const isPicked = key === userAnswer;
                    const cls = isAns
                      ? "bg-green-100 text-green-800 border border-green-200"
                      : isPicked
                        ? "bg-red-100 text-red-800 border border-red-200"
                        : "bg-white text-gray-600 border border-gray-100";
                    return (
                      <div key={key} className={`flex items-center gap-2 p-2.5 rounded text-sm ${cls}`}>
                        <span className="font-bold uppercase shrink-0">{key})</span>
                        <span className="flex-1">{val}</span>
                        {isAns && <CheckCircle className="w-4 h-4 text-green-600" />}
                        {isPicked && !isAns && <XCircle className="w-4 h-4 text-red-600" />}
                      </div>
                    );
                  })}
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-900">
                  <strong>الشرح:</strong> {q.explanation}
                </div>
              </div>
            );
          })}
        </div>
        )}

        <div className="flex flex-wrap justify-center gap-3">
          {onBack && <Button onClick={onBack} variant="outline">رجوع لقائمة الامتحانات</Button>}
          <Button onClick={startExam} className={finalExam ? "bg-[#0a1f56] hover:bg-[#12306f] text-white" : "bg-blue-700 hover:bg-blue-800 text-white"}>
            <RotateCcw className="w-4 h-4 ml-1" /> {finalExam ? "إعادة المحاولة" : "إعادة المحاولة"}
          </Button>
        </div>
      </div>
    );
  }

  // ===== RUNNING SCREEN =====
  if (phase === "running" && questions.length > 0) {
    const q = questions[current];
    const isFinal = feedbackMode === "final";
    const answeredCount = Object.keys(answers).length;
    const flaggedCount = flagged.size;
    const section = current < Math.ceil(questions.length / 2) ? 1 : 2;

    return (
      <div className="bg-white border border-gray-200 rounded-xl p-3 sm:p-4 md:p-6" dir="rtl">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-gray-100 flex-wrap">
          <div className="flex items-center gap-2 text-sm font-bold text-gray-700">
            {finalExam && (
              <span className="bg-amber-50 border border-amber-200 text-amber-800 rounded-lg px-2.5 py-1 text-xs flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" /> امتحان نهائي
              </span>
            )}
            <span className="bg-slate-100 rounded-lg px-2.5 py-1 text-xs">القسم {section} من 2</span>
            <span>السؤال {current + 1} / {questions.length}</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {isFinal && (
              <button
                type="button"
                onClick={() => document.documentElement.requestFullscreen?.().catch(() => {})}
                className="flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200"
                title="تكبير الشاشة"
              >
                <Maximize className="w-3.5 h-3.5" /> تكبير
              </button>
            )}
            {isFinal ? (
              <div className={`flex items-center gap-1.5 text-sm font-bold px-3 py-1.5 rounded-lg ${timeLeft < 300 ? "bg-red-100 text-red-700" : "bg-blue-100 text-blue-700"}`}>
                <Timer className="w-4 h-4" /> {fmt(timeLeft)}
              </div>
            ) : (
              <div className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded font-medium">وضع التدريب الفوري</div>
            )}
            <button
              onClick={() => {
                const f = new Set(flagged);
                f.has(q.id) ? f.delete(q.id) : f.add(q.id);
                setFlagged(f);
              }}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${flagged.has(q.id) ? "bg-amber-400 text-black" : "bg-slate-100 text-slate-500 hover:bg-slate-200"}`}
            >
              <Flag className="w-3.5 h-3.5" /> {flagged.has(q.id) ? "معلّم" : "علّم للمراجعة"}
            </button>
            <button
              onClick={() => setShowSubmitModal(true)}
              className="px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-bold"
            >
              إنهاء
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1.5 bg-gray-100 rounded-full mb-5 overflow-hidden">
          <div className="h-full bg-blue-700 transition-all" style={{ width: `${(answeredCount / questions.length) * 100}%` }} />
        </div>

        {isFinal && awayCount > 0 && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 flex items-center gap-2">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" /> تم تسجيل الخروج من صفحة الامتحان {awayCount} مرة أثناء الاختبار.
          </div>
        )}

        {/* Question + Options */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={`text-[11px] px-2 py-0.5 rounded border ${q.type === "sjt" ? "bg-indigo-50 border-indigo-200 text-indigo-700" : "bg-slate-50 border-slate-200 text-slate-600"}`}>
              {q.type === "sjt" ? "سؤال حكم ظرفي (SJT)" : "سؤال معرفي"}
            </span>
            {q.domain && <span className="text-[11px] px-2 py-0.5 rounded border bg-slate-50 border-slate-200 text-slate-500">{q.domain}</span>}
            <span className="text-[11px] text-gray-400">{answeredCount} / {questions.length} مُجاب{flaggedCount ? ` · ${flaggedCount} معلّم` : ""}</span>
          </div>
          <p className="font-medium text-gray-900 mb-5 text-base leading-relaxed">{q.text}</p>
          <div className="space-y-2.5">
            {Object.entries(q.options).map(([key, val]) => {
              const selected = answers[q.id];
              const isSelected = selected === key;
              const isAns = q.correct === key;
              const showAns = !isFinal && instant && isAns;
              const showWrong = !isFinal && instant && isSelected && !isAns;

              let cls = "border-gray-200 hover:border-blue-400 hover:bg-blue-50 text-gray-700";
              if (isFinal && isSelected) cls = "border-2 border-blue-500 bg-blue-50 text-blue-900";
              if (showAns) cls = "border-2 border-green-500 bg-green-50 text-green-900";
              if (showWrong) cls = "border-2 border-red-500 bg-red-50 text-red-900";

              return (
                <button
                  key={key}
                  onClick={() => handleAnswer(key)}
                  disabled={!isFinal && !!instant}
                  className={`w-full text-right flex items-center gap-3 p-3.5 rounded-lg border transition-all text-sm ${cls}`}
                >
                  <span className="font-bold uppercase shrink-0 w-5">{key})</span>
                  <span className="flex-1">{val}</span>
                  {showAns && <CheckCircle className="w-5 h-5 text-green-600" />}
                  {showWrong && <XCircle className="w-5 h-5 text-red-600" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Instant feedback block */}
        {!isFinal && instant && (
          <div className={`border rounded-xl p-5 mb-5 ${instant.isCorrect ? "border-green-300 bg-green-50" : "border-red-300 bg-red-50"}`}>
            <div className="flex items-center gap-2 mb-3">
              {instant.isCorrect
                ? <><CheckCircle className="w-6 h-6 text-green-600" /><span className="font-bold text-green-800 text-base">إجابة صحيحة! ✓</span></>
                : <><XCircle className="w-6 h-6 text-red-600" /><span className="font-bold text-red-800 text-base">إجابة خاطئة ✗</span></>}
            </div>
            {!instant.isCorrect && (
              <p className="text-sm text-gray-800 mb-2">
                <strong>الإجابة الصحيحة:</strong> {q.options[q.correct]}
              </p>
            )}
            <p className="text-sm text-gray-800 leading-relaxed">
              <strong>الشرح:</strong> {instant.explanation}
            </p>
          </div>
        )}

        {/* Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <Button variant="outline" onClick={prevQuestion} disabled={current === 0 || (!isFinal && !instant)}>
            <ChevronRight className="w-4 h-4 ml-1" /> السابق
          </Button>
          <span className="text-xs text-gray-400">
            {isFinal ? `${answeredCount} / ${questions.length} مُجاب` : "وضع التعلم"}
          </span>
          <Button
            onClick={nextQuestion}
            disabled={!isFinal && !instant}
            className={`${isFinal ? "bg-green-700 hover:bg-green-800" : "bg-blue-700 hover:bg-blue-800"} text-white`}
          >
            {current < questions.length - 1 ? "السؤال التالي" : "إنهاء الامتحان"}
            <ChevronLeft className="w-4 h-4 mr-1" />
          </Button>
        </div>

        {/* Submit modal */}
        {showSubmitModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4" onClick={() => setShowSubmitModal(false)}>
            <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl p-7 max-w-md w-full text-center" onClick={(e) => e.stopPropagation()}>
              <h3 className="font-heading text-xl font-bold text-gray-900 mb-2">إنهاء الامتحان؟</h3>
              <p className="text-sm text-gray-500 mb-5">سيظهر تحليل الأداء ومراجعة كل الأسئلة بعد التسليم.</p>
              <div className="flex gap-3">
                <button onClick={() => setShowSubmitModal(false)} className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-600 text-sm font-medium hover:bg-gray-50">العودة</button>
                <button onClick={finishExam} className="flex-1 py-2.5 rounded-xl bg-[#1a3a6b] text-white text-sm font-bold">تسليم</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
}
