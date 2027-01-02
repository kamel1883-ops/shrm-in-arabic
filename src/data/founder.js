import { Award, BadgeCheck, GraduationCap, Building2 } from "lucide-react";

// الاسم الكامل للمؤسس — بالعربية والإنجليزية (يُستخدم في البيانات المنظّمة والصفحات)
export const FOUNDER_NAME = {
  ar: "كامل إسماعيل محمد الشيخ",
  en: "Kamel Ismail Mohamed Elshikh",
  shortAr: "كامل إسماعيل",
  shortEn: "Kamel Ismail",
  alternateNames: [
    "كامل اسماعيل محمد الشيخ",
    "كامل إسماعيل",
    "كامل الشيخ",
    "Kamel Ismail Mohamed El Sheikh",
    "Kamel Ismail",
    "Kamel Al-Sheikh",
    "Kamel Ismail Elshikh",
    "Kamel Ismail Mohamed El-Shiekh",
  ],
};

// المنصات التي يملكها ويؤسسها
export const FOUNDER_PLATFORMS = [
  {
    id: "shrm",
    nameAr: "شرم بالعربي",
    nameEn: "SHRM in Arabic",
    url: "https://shrm-in-arabic.com/",
    desc: "منصة تعليمية عربية للتحضير لامتحانَي SHRM-CP و SHRM-SCP بالعربي والإنجليزي.",
    roleAr: "المالك والمؤسس",
    roleEn: "Founder and owner",
  },
  {
    id: "jadara-hr",
    nameAr: "جدارة للموارد البشرية",
    nameEn: "Jadara HR",
    url: "https://jadara-hr.com/",
    desc: "نظام متكامل لإدارة الموارد البشرية: الهيكل التنظيمي، الموظفون، الحضور والانصراف، الإجازات، الرواتب، التقييم والتقارير.",
    roleAr: "المالك والمؤسس",
    roleEn: "Founder and owner",
  },
  {
    id: "jadara-finance",
    nameAr: "جدارة للمحاسبة المالية",
    nameEn: "Jadara Finance",
    url: "https://www.jadara-finance.com/",
    desc: "نظام محاسبي متكامل للمنشآت والمكاتب المحاسبية: القيود، الحسابات، الفواتير الإلكترونية، المخزون، التقارير المالية والقوائم الختامية.",
    roleAr: "المالك والمؤسس",
    roleEn: "Founder and owner",
  },
];

// نبذة المؤسس والمدرب — تُستخدم في صفحة الهبوط وصفحة «عن المدرب»
export const FOUNDER = {
  headline: "مؤسس «شرم بالعربي» ومدرب SHRM",
  paragraphs: [
    "كامل إسماعيل محمد الشيخ (Kamel Ismail Mohamed Elshikh) — مؤسس ومالك منصة «شرم بالعربي» ومدرب SHRM، ومختص في الموارد البشرية بخبرة عملية في إدارة الموارد البشرية والتطوير المؤسسي.",
    "حاصل على اعتماد SHRM-SCP، وOTHM Level 7 in HR، وCMI Level 7 in HR، وماجستير إدارة الموارد البشرية من جامعة بورتسموث بالمملكة المتحدة بتقدير Merit، وهو حالياً طالب دكتوراه في إحدى أفضل 100 جامعة في العالم.",
    "وهو مؤسس ومالك منصة جدارة لإدارة الموارد البشرية (Jadara HR)، ومؤسس ومالك منصة جدارة للمحاسبة المالية (Jadara Finance)، ومؤلف سلسلة «الممارسة المهنية في إدارة الموارد البشرية» وسلسلة «القيادة الاستراتيجية وصناعة القرار في الموارد البشرية».",
    "الجمع بين التأهيل الأكاديمي والاعتمادات المهنية الدولية والخبرة العملية هو ما يجعل محتوى المنصة عملياً ومباشراً، ويجهّزك لامتحان SHRM الرسمي بثقة — من فهم الإطار إلى إتقان أسئلة السيناريو.",
  ],
};

// المؤهلات والاعتمادات
export const FOUNDER_CREDENTIALS = [
  { icon: Award, title: "SHRM-SCP", sub: "SHRM Senior Certified Professional", note: "اعتماد احترافي متقدم في الموارد البشرية من جمعية SHRM" },
  { icon: BadgeCheck, title: "OTHM Level 7 in HR", sub: "OTHM — المستوى السابع في الموارد البشرية", note: "مؤهل مهني متقدم معترف به دولياً" },
  { icon: BadgeCheck, title: "CMI Level 7 in HR", sub: "Chartered Management Institute — المستوى السابع في الموارد البشرية", note: "مؤهل قيادي متقدم في إدارة الموارد البشرية" },
  { icon: GraduationCap, title: "ماجستير إدارة الموارد البشرية", sub: "جامعة بورتسموث — المملكة المتحدة", note: "بتقدير Merit" },
  { icon: GraduationCap, title: "طالب دكتوراه", sub: "في إحدى أفضل 100 جامعة في العالم", note: "باحث دكتوراه حالياً" },
];

// الأنظمة التي أسّسها — للتعريف فقط
export const FOUNDER_JADARA = {
  icon: Building2,
  title: "مالك ومؤسس منصة جدارة",
  sub: "مالك ومؤسس منصة جدارة لإدارة الموارد البشرية (Jadara HR)، ومالك ومؤسس منصة جدارة للمحاسبة المالية (Jadara Finance).",
};

// السلاسل التي ألّفها — أسماء الكتب فقط (بالعربية والإنجليزية)
export const FOUNDER_BOOKS = [
  {
    id: "practice",
    label: "مؤلف سلسلة «الممارسة المهنية في إدارة الموارد البشرية»",
    labelEn: "Author of the series “Professional Practice in Human Resource Management”",
    parts: [
      "أساسيات الممارسة المهنية في الموارد البشرية",
      "جذب المواهب وإدارة دورة حياة الموظف",
      "الأداء والتعلم والتعويضات",
      "علاقات الموظفين والبيانات والممارسة المهنية",
    ],
    partsEn: [
      "Fundamentals of Professional Practice in Human Resources",
      "Talent Acquisition and Employee Lifecycle Management",
      "Performance, Learning and Compensation",
      "Employee Relations, Data and Professional Practice",
    ],
  },
  {
    id: "leadership",
    label: "مؤلف سلسلة «القيادة الاستراتيجية وصناعة القرار في الموارد البشرية»",
    labelEn: "Author of the series “Strategic Leadership and Decision-Making in Human Resources”",
    parts: [
      "القيادة الاستراتيجية للموارد البشرية",
      "تخطيط القوى العاملة وإدارة المواهب",
      "الثقافة والتغيير والتحول التنظيمي",
      "تحليلات الموارد البشرية وصناعة القرار",
      "الحوكمة ومستقبل العمل",
    ],
    partsEn: [
      "Strategic Leadership in Human Resources",
      "Workforce Planning and Talent Management",
      "Culture, Change and Organizational Transformation",
      "HR Analytics and Decision-Making",
      "Governance and the Future of Work",
    ],
  },
];
