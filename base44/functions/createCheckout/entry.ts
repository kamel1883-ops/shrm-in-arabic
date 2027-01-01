import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { secrets } from 'base44:runtime';
import { createEnrollment, convertFromSAR, findValidCoupon, normalizeCoupon } from '../../shared/enrollmentUtils.ts';
import { paypalApi } from '../../shared/paypal.ts';

/**
 * إنشاء طلب اشتراك:
 *  - السعر يُحسب في الخادم من سعر الدورة (لا يُقبل مبلغ من العميل).
 *  - كود الخصم يُتحقق منه في الخادم ولا يُستهلك إلا عند التفعيل النهائي.
 *  - الدفع عبر PayPal (Orders v2): العميل يُحوَّل إلى صفحة PayPal الآمنة، والتفعيل يتم بعد تأكيد الالتقاط (capture) في verifyEnrollment.
 *  - الدفع بالتحويل اليدوي أو بكود خصم 100%: يبقى الطلب "بانتظار موافقة المالك" ولا يُفعّل تلقائياً.
 *  - العملة: الدولار الأمريكي (PayPal لا يدعم الريال السعودي كعملة معاملة).
 */
export default async function(req: Request): Promise<Response> {
  try {
    const body = await req.json();
    const { course_id, customer_email, coupon_code, payment_method, payment_note } = body;
    const email = String(customer_email || '').trim();
    const method = payment_method === 'manual' ? 'manual' : 'paypal';

    if (!course_id || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: 'بيانات الطلب غير مكتملة (الدورة والبريد الإلكتروني مطلوبان)' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);
    const origin = (req.headers.get('origin') || 'https://shrm-in-arabic.com').trim();

    // هوية المستخدم تُؤخذ من الجلسة نفسها وليس من العميل
    const me = await base44.auth.me().catch(() => null);
    const userId = me?.id || null;

    // السعر الرسمي من قاعدة البيانات
    const course = await base44.asServiceRole.entities.Course.get(course_id).catch(() => null);
    if (!course || course.is_active === false) {
      return Response.json({ error: 'الدورة غير متاحة' }, { status: 400 });
    }
    const converted = convertFromSAR(Number(course.price) || 0, 'USD');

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

    // خصم 100%: لا دفع عبر PayPal، لكن التفعيل يتطلب موافقة المالك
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

    // الدفع عبر PayPal — يُفعّل بعد تأكيد الدفع
    const usdAmount = Math.round(finalAmount * 100) / 100;
    const order = await paypalApi('/v2/checkout/orders', {
      method: 'POST',
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [{
          description: String(course.title || 'SHRM Course').slice(0, 127),
          amount: { currency_code: 'USD', value: usdAmount.toFixed(2) },
        }],
        application_context: {
          brand_name: 'شرم بالعربي',
          locale: 'en_US',
          user_action: 'PAY_NOW',
          shipping_preference: 'NO_SHIPPING',
          return_url: `${origin}/enrollment-success?course_id=${encodeURIComponent(course_id)}&email=${encodeURIComponent(email)}`,
          cancel_url: `${origin}/checkout/${encodeURIComponent(course_id)}`,
        },
      }),
    });

    const approveLink = (order?.links || []).find((l: any) => l.rel === 'approve' || l.rel === 'payer-action')?.href;
    if (!order?.id || !approveLink) {
      console.error('PayPal order error: missing approve link');
      return Response.json({ error: 'تعذّر بدء عملية الدفع عبر باي بال. حاول مرة أخرى.' }, { status: 502 });
    }

    await createEnrollment({
      base44, customer_email: email, course_id, user_id: userId,
      payment_status: "pending",
      payment_method: "paypal",
      amount_due: usdAmount,
      currency: 'USD',
      paypal_order_id: order.id,
      coupon_code: appliedCoupon,
    });

    return Response.json({ url: approveLink, order_id: order.id });
  } catch (error) {
    console.error('Checkout error:', error.message);
    if (error.message === 'PAYPAL_NOT_CONFIGURED' || error.message === 'PAYPAL_AUTH_FAILED') {
      return Response.json(
        { error: 'الدفع عبر باي بال غير مفعّل حالياً. اختر التحويل البنكي أو تواصل مع الإدارة.' },
        { status: 503 },
      );
    }
    return Response.json({ error: 'تعذّر بدء عملية الدفع. حاول مرة أخرى أو اختر التحويل البنكي.' }, { status: 500 });
  }
}
