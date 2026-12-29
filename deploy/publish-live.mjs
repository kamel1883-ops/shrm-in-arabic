#!/usr/bin/env node
// نشر آخر نسخة من GitHub على موقع Base44 الحي مباشرة (بدون الاعتماد على محرر Base44
// أو مزامنة GitHub المعطّلة):
//   1) يحدّث كيانات التطبيق (entity-schemas)
//   2) ينشر دوال الباك إند (backend-functions)
//   3) ينشر ملفات الواجهة المبنية (dist) عبر deploy-dist
//
// الاستخدام: node deploy/publish-live.mjs <site.tar.gz> [commit]
// المتغيرات المطلوبة: BASE44_TOKEN (رمز Base44 الشخصي) و BASE44_APP_ID (اختياري).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const APP_ID = process.env.BASE44_APP_ID || "6a6dcc665d711f7ab11f51c9";
const TOKEN = (process.env.BASE44_TOKEN || "").trim();
const API = `https://app.base44.com/api/apps/${APP_ID}`;

if (!TOKEN) {
  console.error("خطأ: المتغير BASE44_TOKEN غير موجود. أضف رمز Base44 الشخصي ثم أعد المحاولة.");
  process.exit(1);
}

const tarFile = process.argv[2];
const commit = process.argv[3] || "";
if (!tarFile || !fs.existsSync(tarFile)) {
  console.error("خطأ: ملف حزمة الموقع (site.tar.gz) غير موجود.");
  process.exit(1);
}

function authHeaders(extra = {}) {
  return { Authorization: `Bearer ${TOKEN}`, ...extra };
}

async function api(route, options = {}) {
  const url = `${API}/${route}`;
  const res = await fetch(url, {
    ...options,
    headers: authHeaders(options.headers || {}),
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const message =
      data?.error?.message || data?.message || (typeof data === "string" ? data : JSON.stringify(data));
    const err = new Error(`${options.method || "GET"} ${route} -> HTTP ${res.status}: ${String(message).slice(0, 500)}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

function readJsonc(file) {
  const raw = fs.readFileSync(file, "utf8");
  try {
    return JSON.parse(raw);
  } catch {
    // إزالة التعليقات إن وجدت
    const cleaned = raw.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
    return JSON.parse(cleaned);
  }
}

function walkFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

const toPosix = (p) => p.split(path.sep).join("/");

// ---------- 1) الكيانات ----------
async function deployEntities() {
  console.log("[publish] updating entity schemas...");
  const entitiesDir = path.join(ROOT, "base44", "entities");
  const local = {};
  if (fs.existsSync(entitiesDir)) {
    for (const file of fs.readdirSync(entitiesDir)) {
      if (!file.endsWith(".jsonc") && !file.endsWith(".json")) continue;
      const schema = readJsonc(path.join(entitiesDir, file));
      if (schema?.name) local[schema.name] = schema;
    }
  }

  // ندمج مع الموجود عن بُعد حتى لا نحذف كياناً غير موجود في المستودع
  const merged = {};
  try {
    const remote = await api("entity-schemas");
    for (const item of remote?.schemas || []) {
      if (item?.entity_name && item?.entity_schema) {
        merged[item.entity_name] = { name: item.entity_name, ...item.entity_schema };
      }
    }
  } catch (err) {
    console.warn(`[publish] could not read remote entity schemas (${err.message}); sending repo schemas only`);
  }
  Object.assign(merged, local);

  const result = await api("entity-schemas", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ entityNameToSchema: merged }),
  });
  console.log(
    `[publish] entities OK (created: ${(result?.created || []).join(", ") || "-"}; updated: ${(result?.updated || []).join(", ") || "-"})`,
  );
}

// ---------- 2) الدوال ----------
async function deployFunctions() {
  const functionsDir = path.join(ROOT, "base44", "functions");
  const sharedDir = path.join(ROOT, "base44", "shared");
  if (!fs.existsSync(functionsDir)) return;
  const sharedFiles = fs.existsSync(sharedDir) ? walkFiles(sharedDir) : [];
  const functionDirs = fs
    .readdirSync(functionsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith("."))
    .map((e) => e.name)
    .sort();

  for (const name of functionDirs) {
    const fnDir = path.join(functionsDir, name);
    const ownFiles = walkFiles(fnDir);
    const entryFile = ownFiles.find((f) => path.basename(f) === "entry.ts") || ownFiles[0];
    if (!entryFile) {
      console.warn(`[publish] function ${name} has no files, skipped`);
      continue;
    }
    const files = [];
    for (const f of ownFiles) {
      files.push({ path: toPosix(path.relative(fnDir, f)), content: fs.readFileSync(f, "utf8") });
    }
    for (const f of sharedFiles) {
      files.push({ path: toPosix(path.relative(fnDir, f)), content: fs.readFileSync(f, "utf8") });
    }
    const payload = { entry: path.basename(entryFile), files };
    try {
      const res = await api(`backend-functions/${encodeURIComponent(name)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      console.log(`[publish] function ${name}: ${res?.status || "deployed"}`);
    } catch (err) {
      // بديل: نقطة إعادة نشر الدالة بالكود المباشر
      console.warn(`[publish] backend-functions/${name} failed (${err.message}); trying redeploy-function...`);
      const code = fs.readFileSync(entryFile, "utf8");
      await api(`coding/redeploy-function/${encodeURIComponent(name)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      console.log(`[publish] function ${name}: deployed (redeploy-function)`);
    }
  }
}

// ---------- 3) الواجهة ----------
async function deploySite() {
  console.log("[publish] uploading built site...");
  const bytes = fs.readFileSync(tarFile);
  const form = new FormData();
  form.append("file", new Blob([bytes], { type: "application/gzip" }), "site.tar.gz");
  const res = await api("deploy-dist", { method: "POST", body: form });
  console.log(`[publish] site OK -> ${res?.app_url || "https://shrm-in-arabic.base44.app"} (${res?.deployed_at || ""})`);
}

try {
  console.log(`[publish] app ${APP_ID}, commit ${commit || "unknown"}`);
  await deployEntities();
  await deployFunctions();
  await deploySite();
  console.log(`[publish] DONE ${commit}`);
} catch (err) {
  console.error(`[publish] FAILED: ${err.message}`);
  process.exit(1);
}
