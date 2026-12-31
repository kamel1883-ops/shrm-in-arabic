import { base44 } from "@/api/base44Client";
import { fetchPaidEnrollments, activeEnrollments } from "@/lib/enrollment";

/**
 * اكتمال مشاهدة الدورة التدريبية للشهادة:
 * - يُشترط اشتراك فعّال في الدورة التدريبية (course_type = main) للشهادة نفسها.
 * - ويُشترط مشاهدة جميع دروس/وحدات الدورة (كل وحدة لها سجل video_watched).
 * الاختبارات التجريبية لا تشترط هذا الشرط.
 */
export async function getTrainingCompletion(user, certType) {
  const empty = { complete: false, done: 0, total: 0, mainCourseId: null, firstIncompleteOrder: null };
  if (!user?.id || !certType) return empty;

  const mains = await base44.entities.Course
    .filter({ certificate_type: certType, course_type: "main" })
    .catch(() => []);
  const main = (mains || []).find((c) => c.is_active !== false) || (mains || [])[0];
  if (!main) return empty;

  const [units, progress, mine] = await Promise.all([
    base44.entities.Unit.filter({ course_id: main.id }).catch(() => []),
    base44.entities.UserProgress.filter({ user_id: user.id, course_id: main.id }).catch(() => []),
    fetchPaidEnrollments(user).catch(() => []),
  ]);

  const enrolledInMain = activeEnrollments(mine).some((e) => e.course_id === main.id);
  const watched = new Set(
    (progress || []).filter((p) => p.progress_type === "video_watched").map((p) => p.unit_id)
  );
  const list = (units || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
  const done = list.filter((u) => watched.has(u.id)).length;
  const firstIncomplete = list.find((u) => !watched.has(u.id)) || null;

  return {
    complete: enrolledInMain && list.length > 0 && done === list.length,
    enrolledInMain,
    done,
    total: list.length,
    mainCourseId: main.id,
    firstIncompleteOrder: firstIncomplete?.order ?? null,
  };
}
