import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { secrets } from 'base44:runtime';
import { activateEnrollment, findValidCoupon } from '../../shared/enrollmentUtils.ts';

/**
 * إدارة الموافقات المالية — للمالك فقط:
 *  - action "list": قائمة طلبات الاشتراك المعلّقة (بانتظار موافقة المالك).
 *  - action "approve": تفعيل الاشتراك بعد التأكد من الدفع/الكوبون.
 *  - action "reject": رفض الطلب.
 * لا يُفعّل أي طلب كوبون أو تحويل يدوي إلا من هنا.
 */
export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const ownerEmail = (secrets.get("OWNER_EMAIL") || '').trim().toLowerCase();
    if (!ownerEmail || user.email.trim().toLowerCase() !== ownerEmail) {
      return Response.json({ error: 'Forbidden — owner only' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const action = body.action || 'list';

    if (action === 'list') {
      const [pending, courses, users] = await Promise.all([
        base44.asServiceRole.entities.Enrollment.filter({ payment_status: 'pending' }, '-created_date', 200),
        base44.asServiceRole.entities.Course.filter({}),
        base44.asServiceRole.entities.User.list().catch(() => []),
      ]);
      const courseMap: Record<string, any> = {};
      (courses || []).forEach((c: any) => { courseMap[c.id] = c; });
      const userByEmail: Record<string, any> = {};
      (users || []).forEach((u: any) => {
        const e = (u.email || '').trim().toLowerCase();
        if (e) userByEmail[e] = u;
      });
      const requests = (pending || []).map((e: any) => {
        const c = courseMap[e.course_id];
        const u = userByEmail[(e.customer_email || '').trim().toLowerCase()];
        return {
          id: e.id,
          customer_email: e.customer_email || '',
          student_name: u?.full_name || '',
          student_code: u?.student_code || '',
          course_id: e.course_id,
          course_title: c?.title || '',
          certificate_type: c?.certificate_type || '',
          course_type: c?.course_type || '',
          payment_method: e.payment_method || (e.coupon_code ? 'coupon' : 'stripe'),
          payment_status: e.payment_status,
          payment_note: e.payment_note || '',
          coupon_code: e.coupon_code || '',
          amount_due: e.amount_due ?? null,
          currency: e.currency || '',
          created_date: e.created_date || '',
        };
      });
      return Response.json({ requests });
    }

    if (action === 'approve' || action === 'reject') {
      const id = body.enrollment_id;
      if (!id) return Response.json({ error: 'رقم الطلب مطلوب' }, { status: 400 });
      const enrollment = await base44.asServiceRole.entities.Enrollment.get(id).catch(() => null);
      if (!enrollment) return Response.json({ error: 'الطلب غير موجود' }, { status: 404 });
      if (enrollment.payment_status === 'paid') {
        return Response.json({ error: 'هذا الاشتراك مفعّل مسبقاً' }, { status: 400 });
      }

      if (action === 'reject') {
        const updated = await base44.asServiceRole.entities.Enrollment.update(id, {
          payment_status: 'rejected',
          review_note: String(body.note || '').slice(0, 300),
          reviewed_at: new Date().toISOString(),
        });
        return Response.json({ ok: true, enrollment: updated });
      }

      // الموافقة: تحقق من الكوبون قبل التفعيل (إن وُجد)
      if (enrollment.coupon_code) {
        const couponCheck = await findValidCoupon(base44, enrollment.coupon_code);
        if (couponCheck.error) {
          return Response.json({ error: couponCheck.error }, { status: 400 });
        }
      }
      const updated = await activateEnrollment(base44, enrollment, {
        reviewNote: String(body.note || '').slice(0, 300),
      });
      await base44.asServiceRole.entities.Enrollment.update(id, { reviewed_at: new Date().toISOString() });
      return Response.json({ ok: true, enrollment: updated });
    }

    return Response.json({ error: 'إجراء غير معروف' }, { status: 400 });
  } catch (error) {
    console.error('Manage enrollments error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
