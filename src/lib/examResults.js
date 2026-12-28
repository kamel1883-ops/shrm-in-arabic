export const DOMAIN_LABELS = {
  Organization: "المنظمة",
  People: "الأفراد",
  Workplace: "بيئة العمل",
  Leadership: "القيادة",
  Interpersonal: "العلاقات بين الأشخاص",
  Business: "الأعمال",
};

export const TYPE_LABELS = {
  sjt: "أسئلة الحكم الموقفي (SJT)",
  knowledge: "أسئلة معرفية",
};

/**
 * يحسب أداء الطالب حسب المجال ونوع السؤال.
 * questions: [{ id, domain, type }] — answers: { [id]: "a" }
 */
export function computeExamBreakdown(questions, answers) {
  const byDomain = {};
  const byType = {};

  questions.forEach((q) => {
    const correctKey = q.correct || q.correct_answer;
    const isCorrect = answers[q.id] === correctKey;
    const dKey = q.domain || "Organization";
    const tKey = q.type || q.item_type || "knowledge";
    if (!byDomain[dKey]) byDomain[dKey] = { key: dKey, label: DOMAIN_LABELS[dKey] || dKey, correct: 0, total: 0 };
    byDomain[dKey].total += 1;
    if (isCorrect) byDomain[dKey].correct += 1;
    if (!byType[tKey]) byType[tKey] = { key: tKey, label: TYPE_LABELS[tKey] || tKey, correct: 0, total: 0 };
    byType[tKey].total += 1;
    if (isCorrect) byType[tKey].correct += 1;
  });

  const finish = (obj) =>
    Object.values(obj)
      .map((x) => ({ ...x, pct: x.total ? Math.round((x.correct / x.total) * 100) : 0 }))
      .sort((a, b) => b.total - a.total);

  return { byDomain: finish(byDomain), byType: finish(byType) };
}
