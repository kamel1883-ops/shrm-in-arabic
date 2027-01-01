import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { activateEnrollment, createEnrollment } from '../../shared/enrollmentUtils.ts';
import { paypalApi } from '../../shared/paypal.ts';

/**
 * التحقق من الدفع عبر PayPal بعد عودة العميل من صفحة PayPal:
 *  - يقرأ الطلب من PayPal.
 *  - إن كان APPROVED يلتقط المبلغ (capture).
 *  - لا يُفعّل الاشتراك إلا إذا صار الطلب COMPLETED والالتقاط COMPLETED.
 */
export default async function(req: Request): Promise<Response> {
  try {
    const { paypal_order_id, course_id } = await req.json();
    const orderId = String(paypal_order_id || '').trim();

    if (!orderId) {
      return Response.json({ error: 'Missing fields' }, { status: 400 });
    }

    let order = await paypalApi(`/v2/checkout/orders/${encodeURIComponent(orderId)}`);

    if (order.status === 'APPROVED') {
      try {
        order = await paypalApi(`/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, { method: 'POST' });
      } catch (err: any) {
        console.error('PayPal capture error:', err?.message);
        return Response.json({ enrolled: false, error: 'PAYMENT_FAILED' });
      }
    }

    const capture = order?.purchase_units?.[0]?.payments?.captures?.[0];
    const paid = order.status === 'COMPLETED' && (!capture || capture.status === 'COMPLETED');
    if (!paid) {
      return Response.json({ enrolled: false });
    }

    const base44 = createClientFromRequest(req);
    const enrollments = await base44.asServiceRole.entities.Enrollment.filter({
      paypal_order_id: orderId,
    });
    const payerEmail = order?.payer?.email_address || '';

    if (enrollments.length > 0) {
      const enr = enrollments[0];
      const email = payerEmail || enr.customer_email || '';
      if (enr.payment_status !== 'paid') {
        await activateEnrollment(base44, enr, { email });
      }
      return Response.json({ enrolled: true, customer_email: email });
    }

    if (course_id) {
      const created = await createEnrollment({
        base44, course_id, paypal_order_id: orderId, customer_email: payerEmail,
        payment_status: "pending", payment_method: "paypal",
      });
      await activateEnrollment(base44, created, { email: payerEmail });
      return Response.json({ enrolled: true, customer_email: payerEmail });
    }

    return Response.json({ enrolled: false });
  } catch (error) {
    console.error('Verify enrollment error:', error.message);
    if (error.message === 'PAYPAL_NOT_CONFIGURED' || error.message === 'PAYPAL_AUTH_FAILED') {
      return Response.json({ error: 'الدفع عبر باي بال غير مفعّل حالياً.' }, { status: 503 });
    }
    return Response.json({ error: 'تعذّر التحقق من الدفع حالياً.' }, { status: 500 });
  }
}
