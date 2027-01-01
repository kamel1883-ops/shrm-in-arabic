import { base44 } from "@/api/base44Client";
import { isFourPartName, getStudentName, resolveStudentName } from "@/lib/studentName";

// التوقيعات الثابتة الظاهرة على كل شهادة إكمال
export const SIGNATORIES = {
  ceo: {
    nameAr: "كامل الشيخ",
    nameEn: "Kamel Al-Sheikh",
    roleAr: "الرئيس التنفيذي",
    roleEn: "Chief Executive Officer",
    credential: "SHRM-SCP Certified",
  },
  evp: {
    nameAr: "محمد حامد التوم",
    nameEn: "Mohammed Hamid Al-Toum",
    roleAr: "نائب الرئيس التنفيذي",
    roleEn: "Executive Vice President",
    credential: "SHRM-SCP Candidate",
  },
  gm: {
    nameAr: "محمد المجتبي",
    nameEn: "Mohammed Al-Mujtabi",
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

// ---------- رابط التحقق من الشهادة في الموقع ----------
export const SITE_ORIGIN = "https://shrm-in-arabic.com";

export function normalizeCertNo(value) {
  return String(value || "").trim().toUpperCase().replace(/\s+/g, "");
}

/** أصل الموقع المستخدم في رابط التحقق — الدومين الرسمي فقط (مع تجاهل بيئات التطوير المحلية). */
export function getSiteOrigin() {
  if (typeof window !== "undefined" && window.location?.origin) {
    const origin = window.location.origin;
    if (/localhost|127\.0\.0\.1|0\.0\.0\.0|freebuff\.site|agent37\.app/i.test(origin)) return origin;
  }
  return SITE_ORIGIN;
}

export function getVerifyUrl(certNo) {
  return `${getSiteOrigin()}/verify/${encodeURIComponent(normalizeCertNo(certNo))}`;
}

// تاريخ الإصدار بالأرقام الإنجليزية (يوم/شهر/سنة مثل: 20/12/2026) بدون كلمات وبدون هجري
// تُرجع "" إذا كان التاريخ غير صالح (مثل بيانات التحقق العامة بدون تاريخ).
export function formatGregorianDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}


/**
 * التحقق من صحة الشهادة عبر رقمها الفريد (دالة عامة تعمل بدون تسجيل دخول).
 * تُرجع البيانات العامة فقط: اسم الطالب، نوع الشهادة، الدرجة، تاريخ الإصدار.
 */
export async function verifyCertificate(certNo) {
  const no = normalizeCertNo(certNo);
  if (!no) return { valid: false };
  const res = await base44.functions.invoke("verifyCertificate", { certificate_no: no });
  const data = res?.data ?? res ?? {};
  if (data.error) throw new Error(data.error);
  return data;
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
    let cert = existing.sort((a, b) => new Date(a.issued_at || a.created_date) - new Date(b.issued_at || b.created_date))[0];
    // ترقية اسم الشهادة القديم إلى الاسم الرباعي المعتمد للطالب
    const approved = await resolveStudentName(user);
    if (!isFourPartName(cert.student_name) && approved) {
      try {
        await base44.entities.Certificate.update(cert.id, { student_name: approved });
        cert = { ...cert, student_name: approved };
      } catch { /* تجاهل */ }
    }
    return cert;
  }
  // رقم فريد لكل شهادة (نتحقق من عدم تكراره)
  let certificateNo = generateCertificateNo(certType);
  for (let i = 0; i < 4; i++) {
    const clash = await base44.entities.Certificate.filter({ certificate_no: certificateNo }).catch(() => []);
    if (!Array.isArray(clash) || clash.length === 0) break;
    certificateNo = generateCertificateNo(certType);
  }
  const studentName = (await resolveStudentName(user)) || getStudentName(user) || (user.full_name || "").trim() || (user.email || "").split("@")[0] || "الطالب";
  const record = {
    user_id: user.id,
    user_email: user.email || "",
    student_name: studentName,
    certificate_type: certType,
    course_id: courseId || "",
    exam_number: examNumber,
    score: Math.round(Number(score) || 0),
    certificate_no: certificateNo,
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
