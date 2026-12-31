import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import Stripe from 'npm:stripe@14.21.0';
import { secrets } from 'base44:runtime';
import { activateEnrollment, createEnrollment } from '../../shared/enrollmentUtils.ts';

export default async function(req: Request): Promise<Response> {
  try {
    const stripe = new Stripe(secrets.get("STRIPE_SECRET_KEY"), { apiVersion: '2023-10-16' });
    const { session_id, course_id } = await req.json();

    if (!session_id || !course_id) {
      return Response.json({ error: 'Missing fields' }, { status: 400 });
    }

    const session = await stripe.checkout.sessions.retrieve(session_id);
    const email = session.metadata?.customer_email || session.customer_email || session.customer_details?.email || '';

    if (session.payment_status === 'paid') {
      const base44 = createClientFromRequest(req);
      const enrollments = await base44.asServiceRole.entities.Enrollment.filter({
        stripe_session_id: session_id,
      });
      if (enrollments.length > 0) {
        const enr = enrollments[0];
        if (enr.payment_status !== 'paid') {
          await activateEnrollment(base44, enr, { email });
        }
        return Response.json({ enrolled: true, customer_email: email || enr.customer_email });
      }
      const created = await createEnrollment({
        base44, course_id, stripe_session_id: session_id, customer_email: email,
        payment_status: "pending", payment_method: "stripe",
        coupon_code: session.metadata?.coupon_code || null,
      });
      await activateEnrollment(base44, created, { email });
      return Response.json({ enrolled: true, customer_email: email });
    }

    return Response.json({ enrolled: false });
  } catch (error) {
    console.error('Verify enrollment error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
