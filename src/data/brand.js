// هوية العلامة وروابطها
export const BRAND_NAME = "شرم بالعربي";
export const BRAND_SUBTITLE = "منصة التعلّم لإتقان الموارد البشرية";

// مدة الاشتراك الفعّال (بالأشهر) ثم يُقفل الوصول حتى التجديد
export const SUBSCRIPTION_MONTHS = 12;

// الأنظمة التابعة للمؤسس
export const JADARA_URL = "https://www.jadara-finance.com/";
export const JADARA_DOMAIN = "www.jadara-finance.com";
export const JADARA_HR_URL = "https://jadara-hr.com/";
export const JADARA_HR_DOMAIN = "jadara-hr.com";
export const JADARA_SYSTEMS = [
  {
    key: "hr",
    name: "جدارة للموارد البشرية",
    nameEn: "Jadara HR",
    desc: "نظام متكامل لإدارة الموارد البشرية: الهيكل التنظيمي، الموظفون، الحضور والانصراف، الإجازات، الرواتب، التقييم والتقارير.",
    href: JADARA_HR_URL,
  },
  {
    key: "finance",
    name: "جدارة للمحاسبة المالية",
    nameEn: "Jadara Finance",
    desc: "نظام محاسبي متكامل: القيود، الحسابات، الفواتير، العملاء والموردون، التقارير المالية والقوائم الختامية.",
    href: JADARA_URL,
  },
];

// بريد الإدارة لطلبات المؤلفات
export const CONTACT_EMAIL = "info@shrm-in-arabic.com";

// الدومين الرسمي الوحيد للمنصة
export const SITE_ORIGIN = "https://shrm-in-arabic.com";

// جهات التواصل حسب المنطقة (واتساب)
export const REGIONAL_CONTACTS = [
  {
    id: "mena",
    region: "الشرق الأوسط والخليج",
    person: "كامل إسماعيل محمد الشيخ",
    role: "المؤسس والرئيس التنفيذي",
    phone: "+966 59 470 0782",
    wa: "966594700782",
  },
  {
    id: "europe",
    region: "بريطانيا وأوروبا",
    person: "محمد المجتبي",
    role: "المدير العام وعضو مجلس الإدارة ومدرب",
    phone: "+44 7415 320704",
    wa: "447415320704",
  },
  {
    id: "africa",
    region: "السودان ومصر وأفريقيا",
    person: "محمد حامد محمد التوم",
    role: "نائب الرئيس التنفيذي · عضو مجلس الإدارة ومسؤول فرع السودان ومصر وأفريقيا",
    phone: "+249 91 240 8069",
    wa: "249912408069",
  },
];
