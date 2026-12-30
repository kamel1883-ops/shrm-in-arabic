import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

// التحقق العام من صحة شهادة الإكمال عبر رقمها الفريد.
// يعمل بدون تسجيل دخول ويُرجع البيانات العامة فقط (بدون بريد الطالب أو معرّفه).
export default async function (req: Request): Promise<Response> {
  try {
    const body = await req.json().catch(() => ({}));
    const certificateNo = String(body?.certificate_no || '').trim().toUpperCase().replace(/\s+/g, '');
    if (!certificateNo) {
      return Response.json({ error: 'Missing certificate number' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);
    const certs = await base44.asServiceRole.entities.Certificate.filter({ certificate_no: certificateNo });
    const cert = Array.isArray(certs) && certs.length > 0 ? certs[0] : null;
    if (!cert) {
      return Response.json({ valid: false, certificate_no: certificateNo });
    }

    return Response.json({
      valid: true,
      certificate: {
        certificate_no: cert.certificate_no,
        student_name: cert.student_name || '',
        certificate_type: cert.certificate_type || '',
        score: Number(cert.score) || 0,
        issued_at: cert.issued_at || cert.created_date || '',
        course_id: cert.course_id || '',
      },
    });
  } catch (error) {
    console.error('verifyCertificate error:', error?.message || error);
    return Response.json({ error: 'Verification failed' }, { status: 500 });
  }
}
