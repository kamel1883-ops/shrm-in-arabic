import { useEffect } from "react";

// عنوان الموقع الحي (يُستخدم في canonical و hreflang و Open Graph)
export const SITE_URL = "https://shrm-in-arabic.base44.app";
export const SITE_NAME = "شرم بالعربي";
export const SITE_NAME_EN = "SHRM in Arabic";
export const DEFAULT_TITLE =
  "شرم بالعربي | SHRM in Arabic — التحضير لامتحان SHRM-CP و SHRM-SCP بالعربي";
export const DEFAULT_DESCRIPTION =
  "منصة شرم بالعربي التعليمية للتحضير لامتحانَي SHRM-CP و SHRM-SCP بالعربي والإنجليزي: دورات شاملة، كتب علمية في أجزاء، فلاش كاردز، 10 امتحانات محاكاة بـ134 سؤالاً، وشهادة إكمال برقم فريد ورمز QR للتحقق — لجميع المتخصصين في الوطن العربي والشرق الأوسط وأفريقيا.";
export const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`;
export const SITE_LD = {
  org: { "@id": `${SITE_URL}/#org` },
  website: { "@id": `${SITE_URL}/#website` },
  founder: { "@id": `${SITE_URL}/#founder` },
};

function upsertMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertLink(rel, href, hreflang) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    if (hreflang) el.setAttribute("hreflang", hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

/**
 * يحدّث بيانات الصفحة الخاصة بمحركات البحث عند كل تنقّل:
 * العنوان، الوصف، canonical، hreflang، Open Graph، Twitter، وبيانات JSON-LD المنظّمة.
 */
export function usePageSeo({
  title,
  description,
  path = "/",
  type = "website",
  image = DEFAULT_IMAGE,
  jsonLd,
  noindex = false,
} = {}) {
  const fullTitle = title ? `${title} | ${SITE_NAME} — ${SITE_NAME_EN}` : DEFAULT_TITLE;
  const desc = description || DEFAULT_DESCRIPTION;
  const url = `${SITE_URL}${path === "/" ? "/" : path}`;
  const ldKey = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    document.title = fullTitle;

    upsertMeta("name", "description", desc);
    upsertMeta(
      "name",
      "robots",
      noindex
        ? "noindex, follow"
        : "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1"
    );
    upsertMeta("property", "og:title", fullTitle);
    upsertMeta("property", "og:description", desc);
    upsertMeta("property", "og:url", url);
    upsertMeta("property", "og:type", type);
    upsertMeta("property", "og:image", image);
    upsertMeta("name", "twitter:title", fullTitle);
    upsertMeta("name", "twitter:description", desc);
    upsertMeta("name", "twitter:image", image);

    upsertLink("canonical", url);
    upsertLink("alternate", url, "ar");
    upsertLink("alternate", url, "ar-SA");
    upsertLink("alternate", url, "x-default");

    const old = document.getElementById("page-json-ld");
    if (old) old.parentNode.removeChild(old);
    if (ldKey) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "page-json-ld";
      script.textContent = ldKey;
      document.head.appendChild(script);
    }
  }, [fullTitle, desc, url, type, image, ldKey, noindex]);
}
