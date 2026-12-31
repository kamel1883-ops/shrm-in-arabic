import { base44 } from "@/api/base44Client";
import { CONTACT_EMAIL } from "@/data/brand";

export const NAME_RULE_HINT = "اكتب اسمك الرباعي كما في جواز السفر أو الشهادة الجامعية أو الشهادة المهنية (أربعة أسماء على الأقل).";

export const NAME_LOCK_NOTE = `بعد اعتماد الاسم لا يمكن تعديله من الحساب. لأي تعديل لاحق تواصل مع الإدارة على ${CONTACT_EMAIL}.`;

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function normalizeFullName(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

/** الاسم الرباعي: أربعة أجزاء على الأقل، حروف فقط (عربية أو لاتينية) بدون أرقام أو رموز بريد. */
export function isFourPartName(name) {
  const n = normalizeFullName(name);
  if (!n) return false;
  if (/\d|@/.test(n)) return false;
  if (!/^[\p{L}\s'’.-]+$/u.test(n)) return false;
  const parts = n.split(" ").map((p) => p.replace(/['’.-]/g, "")).filter(Boolean);
  if (parts.length < 4) return false;
  return parts.every((p) => p.length >= 2);
}

/**
 * الاسم المعتمد للطالب:
 *  - `student_name` حقل مخصص يُحفظ من الخادم بعد اعتماد الاسم الرباعي (Base44 لا يسمح بتعديل full_name).
 *  - وإذا كان full_name القديم رباعياً أصلاً (حساب قديم/Google) يُعتد به أيضاً.
 *  - يرجع "" إذا لم يكن هناك اسم رباعي معتمد بعد (فتظهر شاشة إكمال الاسم).
 */
export function getStudentName(user) {
  const saved = normalizeFullName(user?.student_name);
  if (isFourPartName(saved)) return saved;
  const legacy = normalizeFullName(user?.full_name);
  if (isFourPartName(legacy)) return legacy;
  return "";
}

export function generateStudentCode() {
  const year = new Date().getFullYear();
  let rand = "";
  for (let i = 0; i < 6; i++) rand += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  return `SHRM-${year}-${rand}`;
}

/** إرجاع الرمز المرجعي الفريد للطالب، وإنشاؤه وحفظه إن لم يكن موجوداً. */
export async function ensureStudentCode(user) {
  if (user?.student_code) return user.student_code;
  let code = generateStudentCode();
  for (let i = 0; i < 5; i++) {
    const clash = await base44.entities.User.filter({ student_code: code }).catch(() => []);
    if (!Array.isArray(clash) || clash.length === 0) break;
    code = generateStudentCode();
  }
  try {
    await base44.auth.updateMe({ student_code: code });
  } catch (e) {
    console.error(e);
  }
  return code;
}
