/**
 * قواعد الاشتراك في المنصة:
 *  - الاشتراك فعّال لمدة 12 شهراً من تاريخ التفعيل (enrolled_at).
 *  - بعد انتهاء المدة يُقفل الوصول إلى الدورة حتى التجديد.
 *  - السجلات القديمة التي لا تحمل expires_at يُحسب لها تاريخ الانتهاء من enrolled_at + 12 شهراً.
 */

import { base44 } from "@/api/base44Client";

export const SUBSCRIPTION_MONTHS = 12;

export function addMonths(date, months) {
  const d = new Date(date);
  const day = d.getDate();
  d.setMonth(d.getMonth() + months);
  if (d.getDate() < day) d.setDate(0);
  return d;
}

/** تاريخ انتهاء الاشتراك (Date) أو null إذا تعذّر تحديده. */
export function getExpiresAt(enrollment) {
  if (!enrollment) return null;
  if (enrollment.expires_at) {
    const d = new Date(enrollment.expires_at);
    if (!isNaN(d.getTime())) return d;
  }
  const base = enrollment.enrolled_at || enrollment.created_date;
  if (!base) return null;
  const d = addMonths(base, SUBSCRIPTION_MONTHS);
  return isNaN(d.getTime()) ? null : d;
}

/** هل الاشتراك فعّال الآن؟ */
export function isEnrollmentActive(enrollment, now = new Date()) {
  if (!enrollment) return false;
  const end = getExpiresAt(enrollment);
  if (!end) return true;
  return end.getTime() > now.getTime();
}

/** هل انتهى الاشتراك (مدفوع لكن منتهي المدة)؟ */
export function isEnrollmentExpired(enrollment, now = new Date()) {
  if (!enrollment) return false;
  const end = getExpiresAt(enrollment);
  if (!end) return false;
  return end.getTime() <= now.getTime();
}

/** الاشتراكات التي تخص المستخدم (بالمعرّف أو بالبريد الإلكتروني). */
export function enrollmentsForUser(enrollments, user) {
  if (!user) return [];
  const email = (user.email || "").trim().toLowerCase();
  return (enrollments || []).filter((e) => {
    if (e.payment_status && e.payment_status !== "paid") return false;
    // العزل الصارم: إن كان الاشتراك مرتبطاً بحساب آخر فلا يظهر أبداً حتى لو تشابه البريد
    if (e.user_id) return e.user_id === user.id;
    return !!email && (e.customer_email || "").trim().toLowerCase() === email;
  });
}

export function activeEnrollments(enrollments, now = new Date()) {
  return (enrollments || []).filter((e) => (!e.payment_status || e.payment_status === "paid") && isEnrollmentActive(e, now));
}

export function expiredEnrollments(enrollments, now = new Date()) {
  return (enrollments || []).filter((e) => (!e.payment_status || e.payment_status === "paid") && isEnrollmentExpired(e, now));
}

/** جلب اشتراكات المستخدم المدفوعة (بالمعرّف أو بالبريد) — تشمل الفعّالة والمنتهية. */
export async function fetchPaidEnrollments(user) {
  if (!user) return [];
  const email = (user.email || "").trim().toLowerCase();
  const [byUser, byEmail] = await Promise.all([
    base44.entities.Enrollment.filter({ user_id: user.id, payment_status: "paid" }).catch(() => []),
    email ? base44.entities.Enrollment.filter({ customer_email: email, payment_status: "paid" }).catch(() => []) : Promise.resolve([]),
  ]);
  const map = new Map();
  [...(byUser || []), ...(byEmail || [])].forEach((e) => { if (e && e.id) map.set(e.id, e); });
  return enrollmentsForUser([...map.values()], user);
}

/** تنسيق تاريخ الانتهاء للعرض (ميلادي). */
export function formatExpiryDate(enrollment) {
  const end = getExpiresAt(enrollment);
  if (!end) return "";
  try {
    return end.toLocaleDateString("ar-SA-u-ca-gregory", { day: "numeric", month: "long", year: "numeric" });
  } catch {
    return end.toLocaleDateString("ar-SA");
  }
}
