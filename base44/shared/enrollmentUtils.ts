/**
 * أدوات مشتركة لإنشاء سجل اشتراك (Enrollment) — يُستخدم في createCheckout وغيرها.
 * موضعها base44/shared/ لأنها منطق يُعاد استخدامه عبر أكثر من دالة خلفية.
 * الاشتراك فعّال لمدة 12 شهراً من تاريخ التفعيل، ثم يُقفل الوصول حتى التجديد.
 */

export const SUBSCRIPTION_MONTHS = 12;

/** إضافة عدد أشهر إلى تاريخ مع الحفاظ على اليوم (مع تصحيح نهاية الشهر). */
export function addMonths(date: Date | string, months: number): Date {
  const d = new Date(date);
  const day = d.getDate();
  d.setMonth(d.getMonth() + months);
  if (d.getDate() < day) d.setDate(0);
  return d;
}

/** تاريخ انتهاء الاشتراك = تاريخ التفعيل + 12 شهراً. */
export function calcExpiresAt(from: Date | string = new Date()): string {
  return addMonths(from, SUBSCRIPTION_MONTHS).toISOString();
}

export async function createEnrollment(input) {
  const now = new Date().toISOString();
  const paid = (input.payment_status ?? "pending") === "paid";
  return input.base44.asServiceRole.entities.Enrollment.create({
    user_id: input.user_id ?? null,
    customer_email: input.customer_email,
    course_id: input.course_id,
    stripe_session_id: input.stripe_session_id ?? null,
    payment_status: input.payment_status ?? "pending",
    enrolled_at: now,
    expires_at: paid ? calcExpiresAt(now) : null,
    coupon_code: input.coupon_code ?? null,
  });
}
