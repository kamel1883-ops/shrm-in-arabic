import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import Stripe from 'npm:stripe@14.21.0';
import { secrets } from 'base44:runtime';
import { createEnrollment, convertFromSAR, findValidCoupon, normalizeCoupon } from '../../shared/enrollmentUtils.ts';

/**
 * إنشاء طلب اشتراك:
 *  - السعر يُحسب في الخادم من سعر الدورة (لا يُقبل مبلغ من العميل).
 *  - كود الخصم يُتحقق منه في الخادم ولا يُستهلك إلا عند التفعيل النهائي.
 *  - الدفع بالبطاقة (Stripe): يُفعّل بعد تأكيد Stripe للدفع.
 *  - الدفع بالتحويل اليدوي أو بكود خصم 100%: يبقى الطلب "بانتظار موافقة المالك" ولا يُفعّل تلقائياً.
 */
export default async function(req: Request): Promise<Response> {
  try {
    const stripe = new Stripe(secrets.get("STRIPE_SECRET_KEY"), { apiVersion: '2023-10-16' });
    const body = await req.json();
    const { course_id, currency, customer_email, coupon_code, payment_method, payment_note } = body;
    const email = String(customer_email || '').trim();
    const method = payment_method === 'manual' ? 'manual' : 'stripe';

    if (!course_id || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: 'بيانات الطلب غير مكتملة (الدورة والبريد الإلكتروني مطلوبان)' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);
    const origin = req.headers.get('origin') || 'https://app.base44.com';

    // هوية المستخدم تُؤخذ من الجلسة نفسها وليس من العميل
    const me = await base44.auth.me().catch(() => null);
    const userId = me?.id || null;

    // السعر الرسمي من قاعدة البيانات
    const course = await base44.asServiceRole.entities.Course.get(course_id).catch(() => null);
    if (!course || course.is_active === false) {
      return Response.json({ error: 'الدورة غير متاحة' }, { status: 400 });
    }
    const converted = convertFromSAR(Number(course.price) || 0, currency);
    const cur = converted.currency.toLowerCase();
    const DECIMALS: Record<string, number> = {
      sar: 2, usd: 2, egp: 2, jod: 3, omr: 3, aed: 2, kwd: 3, bhd: 3, qar: 2,
      try: 2, gbp: 2, cad: 2, eur: 2, aud: 2, inr: 2, pkr: 2,
    };
    const decimals = DECIMALS[cur] ?? 2;
    const minorFactor = Math.pow(10, decimals);

    // التحقق من كود الخصم (بدون استهلاكه الآن)
    let finalAmount = converted.amount;
    let appliedCoupon: string | null = null;
    let discountPct = 0;
    if (normalizeCoupon(coupon_code)) {
      const result = await findValidCoupon(base44, coupon_code);
      if (result.error) {
        return Response.json({ error: result.error }, { status: 400 });
      }
      discountPct = result.percentage;
      finalAmount = Math.max(0, converted.amount - (converted.amount * discountPct / 100));
      appliedCoupon = result.code;
    }

    // طلب تحويل بنكي / يدوي: لا يُفعّل إلا بموافقة المالك
    if (method === 'manual') {
      await createEnrollment({
        base44, customer_email: email, course_id, user_id: userId,
        payment_status: "pending",
        payment_method: "manual",
        payment_note: String(payment_note || '').slice(0, 500),
        amount_due: Math.round(finalAmount * 100) / 100,
        currency: converted.currency,
        coupon_code: appliedCoupon,
      });
      const url = `${origin}/enrollment-success?status=manual&course_id=${course_id}&email=${encodeURIComponent(email)}`;
      return Response.json({ url, pending: true });
    }

    // خصم 100%: لا دفع عبر Stripe، لكن التفعيل يتطلب موافقة المالك
    if (finalAmount <= 0) {
      await createEnrollment({
        base44, customer_email: email, course_id, user_id: userId,
        payment_status: "pending",
        payment_method: "coupon",
        amount_due: 0,
        currency: converted.currency,
        coupon_code: appliedCoupon,
      });
      const url = `${origin}/enrollment-success?status=free&course_id=${course_id}&email=${encodeURIComponent(email)}`;
      return Response.json({ url, pending: true });
    }

    // الدفع بالبطاقة عبر Stripe — يُفعّل بعد تأكيد الدفع
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      customer_email: email,
      line_items: [{
        price_data: {
          currency: cur,
          product_data: { name: course.title || 'SHRM Course' },
          unit_amount: Math.round(finalAmount * minorFactor),
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: `${origin}/enrollment-success?session_id={CHECKOUT_SESSION_ID}&course_id=${course_id}&email=${encodeURIComponent(email)}`,
      cancel_url: `${origin}/courses`,
      metadata: {
        base44_app_id: secrets.get("BASE44_APP_ID"),
        user_id: userId || '',
        course_id,
        customer_email: email,
        coupon_code: appliedCoupon || '',
        discount_pct: String(discountPct),
      },
    });

    await createEnrollment({
      base44, customer_email: email, course_id, user_id: userId,
      payment_status: "pending",
      payment_method: "stripe",
      amount_due: Math.round(finalAmount * 100) / 100,
      currency: converted.currency,
      stripe_session_id: session.id,
      coupon_code: appliedCoupon,
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('Checkout error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
