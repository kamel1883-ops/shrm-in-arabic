import { Award, BadgeCheck, GraduationCap, Building2 } from "lucide-react";
import { BOOKS } from "@/data/bookLibrary";

// نبذة المؤسس والمدرب — تُستخدم في صفحة الهبوط وصفحة «عن المدرب»
export const FOUNDER = {
  headline: "مؤسس «شرم بالعربي» ومدرب SHRM",
  paragraphs: [
    "مؤسس «شرم بالعربي» ومدرب SHRM، ومختص في الموارد البشرية بخبرة عملية في إدارة الموارد البشرية والتطوير المؤسسي.",
    "حاصل على اعتماد SHRM-SCP، وOTHM Level 7 in HR، وCMI Level 7 in HR، وماجستير إدارة الموارد البشرية من جامعة بورتسموث بالمملكة المتحدة بتقدير ممتاز (Distinction)، وهو حالياً طالب دكتوراه في إحدى أفضل 100 جامعة في العالم.",
    "وهو مؤسس منصة جدارة لإدارة الموارد البشرية، ومؤسس منصة جدارة للمحاسبة المالية، ومؤلف سلسلة الكتب العلمية العربية لشهادتي SHRM-CP وSHRM-SCP.",
    "الجمع بين التأهيل الأكاديمي والاعتمادات المهنية الدولية والخبرة العملية هو ما يجعل محتوى المنصة عملياً ومباشراً، ويجهّزك لامتحان SHRM الرسمي بثقة — من فهم الإطار إلى إتقان أسئلة السيناريو.",
  ],
};

// المؤهلات والاعتمادات
export const FOUNDER_CREDENTIALS = [
  { icon: Award, title: "SHRM-SCP", sub: "SHRM Senior Certified Professional", note: "اعتماد احترافي متقدم في الموارد البشرية من جمعية SHRM" },
  { icon: BadgeCheck, title: "OTHM Level 7 in HR", sub: "OTHM — المستوى السابع في الموارد البشرية", note: "مؤهل مهني متقدم معترف به دولياً" },
  { icon: BadgeCheck, title: "CMI Level 7 in HR", sub: "Chartered Management Institute — المستوى السابع في الموارد البشرية", note: "مؤهل قيادي متقدم في إدارة الموارد البشرية" },
  { icon: GraduationCap, title: "ماجستير إدارة الموارد البشرية", sub: "جامعة بورتسموث — المملكة المتحدة", note: "بتقدير ممتاز (Distinction)" },
  { icon: GraduationCap, title: "طالب دكتوراه", sub: "في إحدى أفضل 100 جامعة في العالم", note: "باحث دكتوراه حالياً" },
];

// الأنظمة التي أسّسها — للتعريف فقط
export const FOUNDER_JADARA = {
  icon: Building2,
  title: "مؤسس منصة جدارة",
  sub: "مؤسس منصة جدارة لإدارة الموارد البشرية، ومؤسس منصة جدارة للمحاسبة المالية.",
};

// الكتب التي ألّفها — الأسماء فقط
export const FOUNDER_BOOKS = Object.values(BOOKS).map((b) => ({
  cert: b.cert,
  title: b.title,
  parts: b.parts.map((p) => p.title.replace(/^الجزء [^:]+:\s*/, "")),
}));
