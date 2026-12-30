import { base44 } from "@/api/base44Client";

// التوقيعات الثابتة الظاهرة على كل شهادة إكمال
export const SIGNATORIES = {
  vp: {
    nameAr: "كامل الشيخ",
    nameEn: "Kamel Al-Sheikh",
    roleAr: "نائب الرئيس",
    roleEn: "Vice President",
    credential: "SHRM SCCB Certified",
  },
  gm: {
    nameAr: "محمد المشتبه",
    nameEn: "Mohammed Al-Mushtabih",
    roleAr: "المدير العام",
    roleEn: "General Manager",
    credential: "CIPD Level 5 Certified",
  },
};

export const FINAL_EXAM_NUMBER = 10;
export const PASS_SCORE = 70;

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateCertificateNo(certType = "SHRM-CP") {
  const d = new Date();
  const year = d.getFullYear();
  let rand = "";
  for (let i = 0; i < 6; i++) rand += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  return `${certType === "SHRM-SCP" ? "SHRMSCP" : "SHRMCP"}-${year}-${rand}`;
}

export function formatGregorianDate(iso) {
  const d = iso ? new Date(iso) : new Date();
  try {
    return d.toLocaleDateString("ar-SA-u-ca-gregory", { day: "numeric", month: "long", year: "numeric" });
  } catch {
    return d.toLocaleDateString("ar-SA");
  }
}

export function formatHijriDate(iso) {
  const d = iso ? new Date(iso) : new Date();
  try {
    return d.toLocaleDateString("ar-SA-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric" });
  } catch {
    return "";
  }
}

/**
 * يُصدر شهادة الإكمال للطالب بعد اجتياز الامتحان النهائي (الامتحان رقم 10).
 * إذا كانت لديه شهادة سابقة لنفس الشهادة تُعاد نفسها بثبات (نفس الرقم والتاريخ).
 */
export async function issueCertificate({ user, certType, courseId, score, examNumber = FINAL_EXAM_NUMBER }) {
  if (!user?.id) return null;
  const existing = await base44.entities.Certificate
    .filter({ user_id: user.id, certificate_type: certType })
    .catch(() => []);
  if (Array.isArray(existing) && existing.length > 0) {
    return existing.sort((a, b) => new Date(a.issued_at || a.created_date) - new Date(b.issued_at || b.created_date))[0];
  }
  const studentName = (user.full_name || "").trim() || (user.email || "").split("@")[0] || "الطالب";
  const record = {
    user_id: user.id,
    user_email: user.email || "",
    student_name: studentName,
    certificate_type: certType,
    course_id: courseId || "",
    exam_number: examNumber,
    score: Math.round(Number(score) || 0),
    certificate_no: generateCertificateNo(certType),
    issued_at: new Date().toISOString(),
  };
  try {
    return await base44.entities.Certificate.create(record);
  } catch (e) {
    console.error(e);
    // نعيد السجل محلياً حتى تظهر الشهادة للطالب فوراً حتى لو تعذّر الحفظ
    return record;
  }
}
