import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

/**
 * اعتماد الاسم الرباعي للطالب (مرة واحدة فقط) بشكل آمن من الخادم:
 *  - يسمح بالحفظ فقط إذا كان الاسم الحالي غير رباعي (حساب جديد / حساب قديم / محاولة سابقة لم تُحفظ).
 *  - بعد حفظ الاسم الرباعي يصبح الاسم مقفلاً ولا يمكن تعديله من الحساب إطلاقاً.
 *  - يولّد الرمز المرجعي الفريد للطالب إن لم يكن موجوداً.
 *  - يحدّث اسم الطالب في شهاداته الحالية إن وُجدت.
 */

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function normalizeFullName(value: unknown): string {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function isFourPartName(name: string): boolean {
  if (!name) return false;
  if (/\d|@/.test(name)) return false;
  const lettersOnly = new RegExp("^[\\p{L}\\s'’.-]+$", 'u');
  if (!lettersOnly.test(name)) return false;
  const parts = name.split(' ').map((p) => p.replace(/['’.-]/g, '')).filter(Boolean);
  if (parts.length < 4) return false;
  return parts.every((p) => p.length >= 2);
}

function generateStudentCode(): string {
  const year = new Date().getFullYear();
  let rand = '';
  for (let i = 0; i < 6; i++) rand += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  return `SHRM-${year}-${rand}`;
}

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const authUser = await base44.auth.me().catch(() => null);
    if (!authUser?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const fullName = normalizeFullName(body.full_name);
    if (!isFourPartName(fullName)) {
      return Response.json({ error: 'اكتب الاسم الرباعي كاملاً (أربعة أسماء على الأقل، بدون أرقام).' }, { status: 400 });
    }

    const current = await base44.asServiceRole.entities.User.get(authUser.id).catch(() => authUser);
    const existingName = normalizeFullName(current?.student_name);

    // الاسم الرباعي المعتمد لا يُعدّل أبداً من الحساب
    if (isFourPartName(existingName)) {
      return Response.json(
        { error: 'الاسم معتمد ومقفل ولا يمكن تعديله من الحساب. لأي تعديل تواصل مع الإدارة على info@shrm-in-arabic.com.' },
        { status: 409 },
      );
    }

    // الرمز المرجعي الفريد
    let studentCode = current?.student_code || '';
    if (!studentCode) {
      studentCode = generateStudentCode();
      for (let i = 0; i < 5; i++) {
        const clash = await base44.asServiceRole.entities.User.filter({ student_code: studentCode }).catch(() => []);
        if (!Array.isArray(clash) || clash.length === 0) break;
        studentCode = generateStudentCode();
      }
    }

    const now = new Date().toISOString();
    await base44.asServiceRole.entities.User.update(authUser.id, {
      student_name: fullName,
      student_code: studentCode,
      name_locked: true,
      name_change_used: true,
      name_updated_at: now,
    });

    // توحيد اسم الشهادة مع الاسم الرباعي المعتمد
    const certs = await base44.asServiceRole.entities.Certificate.filter({ user_id: authUser.id }).catch(() => []);
    for (const cert of (Array.isArray(certs) ? certs : [])) {
      if (cert.id && cert.student_name !== fullName) {
        await base44.asServiceRole.entities.Certificate.update(cert.id, { student_name: fullName }).catch(() => {});
      }
    }

    return Response.json({ ok: true, full_name: fullName, student_code: studentCode });
  } catch (error) {
    console.error('Update student name error:', error.message);
    return Response.json({ error: 'تعذّر حفظ الاسم. حاول مرة أخرى.' }, { status: 500 });
  }
}
