/**
 * أدوات مشتركة لإنشاء سجل اشتراك (Enrollment) — تُستخدم في createCheckout وغيرها.
 * موضعها base44/shared/ لأنها منطق يُعاد استخدامه عبر أكثر من دالة خلفية.
 * قاعدة التفعيل: لا يُفعّل أي اشتراك إلا بعد تأكيد الدفع أو موافقة المالك من بوابة المالك.
 * الاشتراك فعّال لمدة 12 شهراً من تاريخ التفعيل، ثم يُقفل الوصول حتى التجديد.
 */

export const SUBSCRIPTION_MONTHS = 12;

/** عدد مرات استخدام كود الخصم لا يُستهلك إلا عند التفعيل النهائي. */

/** معدلات التحويل من الريال السعودي (نفس جدول الواجهة). */
export const CURRENCY_RATES: Record<string, number> = {
  SAR: 1, USD: 0.267, EGP: 13.2, JOD: 0.189, OMR: 0.103, AED: 0.98,
  KWD: 0.082, BHD: 0.1, QAR: 0.97, TRY: 9.6, GBP: 0.21, CAD: 0.37,
  EUR: 0.25, AUD: 0.41, INR: 22.4, PKR: 78,
};

/** تحويل السعر من الريال إلى العملة المطلوبة (السعر يُحسب في الخادم دائماً). */
export function convertFromSAR(sarAmount: number, currency?: string | null): { currency: string; amount: number } {
  const code = String(currency || 'SAR').trim().toUpperCase();
  const rate = CURRENCY_RATES[code] ?? CURRENCY_RATES.USD;
  return { currency: code in CURRENCY_RATES ? code : 'USD', amount: Number(sarAmount || 0) * rate };
}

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

export function normalizeCoupon(code: unknown): string {
  return String(code || '').trim().toUpperCase();
}

export async function createEnrollment(input) {
  const now = new Date().toISOString();
  const paid = (input.payment_status ?? "pending") === "paid";
  return input.base44.asServiceRole.entities.Enrollment.create({
    user_id: input.user_id ?? null,
    customer_email: input.customer_email,
    course_id: input.course_id,
    stripe_session_id: input.stripe_session_id ?? null,
    paypal_order_id: input.paypal_order_id ?? null,
    payment_status: input.payment_status ?? "pending",
    payment_method: input.payment_method ?? "paypal",
    payment_note: input.payment_note ?? "",
    amount_due: input.amount_due ?? null,
    currency: input.currency ?? null,
    enrolled_at: now,
    expires_at: paid ? calcExpiresAt(now) : null,
    coupon_code: input.coupon_code ?? null,
  });
}

/** استهلاك كود الخصم مرة واحدة عند تفعيل الاشتراك. */
export async function consumeCoupon(base44: any, code: string) {
  const normalized = normalizeCoupon(code);
  if (!normalized) return;
  const found = await base44.asServiceRole.entities.DiscountCode.filter({ code: normalized }).catch(() => []);
  const coupon = Array.isArray(found) ? found[0] : null;
  if (!coupon) return;
  await base44.asServiceRole.entities.DiscountCode.update(coupon.id, {
    uses_count: (coupon.uses_count || 0) + 1,
  });
}

/**
 * تفعيل اشتراك مدفوع (بعد تأكيد PayPal أو موافقة المالك).
 * يضبط تاريخ التفعيل والانتهاء (12 شهراً) ويستهلك الكوبون إن وُجد.
 */
export async function activateEnrollment(base44: any, enrollment: any, opts: { email?: string | null; reviewNote?: string | null } = {}) {
  const now = new Date().toISOString();
  const updated = await base44.asServiceRole.entities.Enrollment.update(enrollment.id, {
    payment_status: 'paid',
    customer_email: opts.email || enrollment.customer_email,
    enrolled_at: now,
    expires_at: calcExpiresAt(now),
    ...(opts.reviewNote != null ? { review_note: opts.reviewNote } : {}),
  });
  if (enrollment.coupon_code) {
    await consumeCoupon(base44, enrollment.coupon_code);
  }
  return updated;
}

/** التحقق من صلاحية كود خصم (بدون استهلاكه). */
export async function findValidCoupon(base44: any, code: unknown) {
  const normalized = normalizeCoupon(code);
  if (!normalized) return { error: 'كود الخصم غير صالح' };
  const found = await base44.asServiceRole.entities.DiscountCode.filter({ code: normalized, active: true }).catch(() => []);
  const coupon = Array.isArray(found) ? found[0] : null;
  if (!coupon) return { error: 'كود الخصم غير صالح' };
  if (coupon.max_uses && (coupon.uses_count || 0) >= coupon.max_uses) {
    return { error: 'تم استخدام كود الخصم للحد الأقصى' };
  }
  const percentage = Math.min(100, Math.max(0, Number(coupon.percentage) || 0));
  return { code: normalized, percentage };
}
