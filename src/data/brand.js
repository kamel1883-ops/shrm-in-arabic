// هوية العلامة وروابطها
export const BRAND_NAME = "شرم بالعربي";
export const BRAND_SUBTITLE = "SHRM in Arabic — منصة التعلّم لإتقان الموارد البشرية";

// مدة الاشتراك الفعّال (بالأشهر) ثم يُقفل الوصول حتى التجديد
export const SUBSCRIPTION_MONTHS = 12;

// الأنظمة التابعة للمؤسس
export const JADARA_URL = "https://www.jadara-finance.com/";
export const JADARA_DOMAIN = "www.jadara-finance.com";
export const JADARA_SYSTEMS = [
  {
    key: "hr",
    name: "جدارة للموارد البشرية",
    nameEn: "Jadara HR",
    desc: "نظام متكامل لإدارة الموارد البشرية: الهيكل التنظيمي، الموظفون، الحضور والانصراف، الإجازات، الرواتب، التقييم والتقارير.",
    href: JADARA_URL,
  },
  {
    key: "finance",
    name: "جدارة للمحاسبة المالية",
    nameEn: "Jadara Finance",
    desc: "نظام محاسبي متكامل: القيود، الحسابات، الفواتير، العملاء والموردون، التقارير المالية والقوائم الختامية.",
    href: JADARA_URL,
  },
];

// بريد الإدارة لطلبات المؤلفات — يُترك فارغاً حتى يتم شراء الدومين والبريد
export const CONTACT_EMAIL = "";
