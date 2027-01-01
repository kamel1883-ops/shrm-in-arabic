// Shared by the auth pages (Login, Register, and any page that resumes a flow
// after sign-in, e.g. the MCP OAuth consent page). Keep the redirect
// validation in one place — it is security-sensitive and easy to drift.

// Resolve ?returnTo= to a safe same-origin path, else "/dashboard" (لوحة الطالب)
// so a logged-in student always lands on the dashboard, never back on the landing page.
//
// The same-origin check alone is not enough: a value like /.//evil.com or
// /\evil.com parses same-origin but normalizes to a protocol-relative
// //evil.com when assigned to location.href — an open redirect. So require the
// resolved path to be exactly one leading slash (no "//" prefix, no backslash).
const DEFAULT_RETURN_TO = "/dashboard";

// الدومين الرسمي الوحيد — تُستخدم في تسجيل الخروج وأي تحويل خارجي
export const OFFICIAL_ORIGIN = "https://shrm-in-arabic.com";

// رابط الصفحة الرئيسية بعد تسجيل الخروج (الدومين الرسمي فقط، مع استثناء التطوير المحلي)
export function officialHomeUrl() {
  try {
    const h = (window.location.hostname || "").toLowerCase();
    if (h === "localhost" || h === "127.0.0.1") return window.location.origin + "/";
  } catch { /* تجاهل */ }
  return OFFICIAL_ORIGIN + "/";
}

export function safeReturnTo() {
  const raw = new URLSearchParams(window.location.search).get("returnTo");
  if (!raw) return DEFAULT_RETURN_TO;
  try {
    const url = new URL(raw, window.location.origin);
    if (url.origin !== window.location.origin) return DEFAULT_RETURN_TO;
    // Strip app-bootstrap params: app-params.js persists these from the URL into
    // localStorage before the SDK initializes, so a crafted returnTo could
    // otherwise poison the freshly issued session — repointing the app at an
    // attacker's backend (app_base_url/app_id/functions_version) or overwriting
    // the token. Normal app-flow params (e.g. the OAuth consent ctx) are kept.
    // The full app-params.js bootstrap set (src/lib/app-params.js) — any of
    // these in a crafted returnTo would be persisted at next load.
    for (const p of ["access_token", "clear_access_token", "app_id", "app_base_url", "functions_version", "from_url"]) {
      url.searchParams.delete(p);
    }
    const path = url.pathname + url.search;
    if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return DEFAULT_RETURN_TO;
    if (path === "/" || path.startsWith("/?")) return DEFAULT_RETURN_TO;
    return path;
  } catch {
    return DEFAULT_RETURN_TO;
  }
}
