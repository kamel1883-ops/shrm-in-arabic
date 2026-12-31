/**
 * مؤلفات المؤلف (كتبه الخاصة) المعروضة في قسم «المؤلفات» بصفحة الهبوط.
 *
 * لكل كتاب:
 *   id:       معرّف قصير (يُستخدم في مسار الصور)
 *   title:    عنوان الكتاب
 *   subtitle: وصف مختصر
 *   cover:    مسار صورة الغلاف (وإن لم يوجد تُستخدم أول صفحة)
 *   pages:    مصفوفة صور صفحات العيّنة بالترتيب — تشمل الغلاف وصفحات المحتويات
 *             حتى نهاية المحتويات. ما بعد هذه الصفحات محجوب، ويظهر للزائر
 *             «لطلب الكتاب تواصل مع الإدارة».
 *
 * مصدر الصور: ملفات PDF الأصلية للكتب، محوّلة صفحةً صفحة إلى WebP في
 * public/authored-books/<id>/.
 */

const pagesOf = (id, count) =>
  Array.from({ length: count }, (_, i) => `/authored-books/${id}/${String(i + 1).padStart(2, "0")}.webp`);

export const AUTHORED_SERIES = [
  {
    id: "practice",
    title: "سلسلة الممارسة المهنية في إدارة الموارد البشرية",
    note: "سلسلة تأسيسية من أربعة كتب للممارس المهني الصاعد",
    books: [
      {
        id: "practice-1",
        order: "الكتاب 1 من 4",
        title: "أساسيات الممارسة المهنية في الموارد البشرية",
        subtitle: "من فهم المهنة إلى ممارسة مسؤولياتها اليومية",
        pages: pagesOf("practice-1", 8),
      },
      {
        id: "practice-2",
        order: "الكتاب 2 من 4",
        title: "جذب المواهب وإدارة دورة حياة الموظف",
        subtitle: "من تحليل العمل إلى إنهاء الخدمة: رحلة الموظف خطوة بخطوة",
        pages: pagesOf("practice-2", 9),
      },
      {
        id: "practice-3",
        order: "الكتاب 3 من 4",
        title: "الأداء والتعلم والتعويضات",
        subtitle: "أنظمة عادلة تُحرّك الأداء وتنمّي المواهب وتكافئ الإنجاز",
        pages: pagesOf("practice-3", 8),
      },
      {
        id: "practice-4",
        order: "الكتاب 4 من 4",
        title: "علاقات الموظفين والبيانات والممارسة المهنية",
        subtitle: "بيئة عمل عادلة، وبيانات موثوقة، وممارس يبني ثقته بالمهنة",
        pages: pagesOf("practice-4", 9),
      },
    ],
  },
];

export const AUTHORED_BOOKS = AUTHORED_SERIES.flatMap((s) =>
  s.books.map((b) => ({ ...b, series: s.title, cover: b.cover || b.pages[0] }))
);
