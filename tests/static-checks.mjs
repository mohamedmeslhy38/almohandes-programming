#!/usr/bin/env node
/**
 * static-checks.mjs — فحوصات ثابتة لمنصة «المهندس في البرمجة»
 *
 * بدون أي مكتبات خارجية. التشغيل:  node tests/static-checks.mjs
 * يخرج بكود 1 مع رسائل واضحة عند فشل أي فحص.
 *
 * ما يتم فحصه:
 *  1. لا استخدام لجدول الأسرار p_secrets ولا لمفاتيح/واجهة OpenRouter
 *     في كود المتصفح (JS العميل)، باستثناء أسطر قائمة الحظر (blocklist)
 *     في كود التحصين التي تذكر الأسماء المحظورة لمجرد منعها.
 *  2. كل أيقونة مذكورة في ملفات الـ manifest موجودة فعليًا على القرص.
 *  3. لا مرجع لأيقونة maskable-512 (غير موجودة) في أي ملف نصي.
 *  4. ملفات الـ Service Worker تحمل رقم إصدار للكاش.
 *  5. index.html (الجذر و math/) يحتوي وصف Meta غير فارغ.
 *  6. q.html يهرّب HTML قبل العرض (escapeHtml / esc / textContent).
 *  7. توجد ترحيلة SQL تفعّل Row Level Security.
 *  8. توجد Edge Function تقرأ مفتاح OpenRouter من متغيرات البيئة.
 */
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname, resolve, relative, extname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];
const passes = [];

function fail(msg) {
  failures.push(msg);
}
function pass(msg) {
  passes.push(msg);
}
function rel(p) {
  return relative(ROOT, p) || ".";
}

/** جمع الملفات تحت مجلد مع استبعاد مجلدات لا تخص كود العميل. */
const SKIP_DIRS = new Set([
  ".git",
  "node_modules",
  "tests", // هذا الملف نفسه يذكر الأنماط المحظورة
  "docs",
]);
function walk(dir, out = []) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const full = join(dir, e.name);
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue;
      // كود الخادم (Edge Functions) مسموح له بقراءة المفاتيح من البيئة
      if (rel(full) === join("supabase", "functions")) continue;
      walk(full, out);
    } else if (e.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function readText(p) {
  try {
    return readFileSync(p, "utf8");
  } catch {
    return null;
  }
}

const allFiles = walk(ROOT);
const clientJs = allFiles.filter((f) => extname(f) === ".js");
const textFiles = allFiles.filter((f) =>
  [".js", ".html", ".css", ".json", ".webmanifest"].includes(extname(f)),
);

// ---------------------------------------------------------------------------
// 1) لا أسرار في كود المتصفح
// ---------------------------------------------------------------------------
const FORBIDDEN = [
  { re: /p_secrets/i, label: "استخدام جدول الأسرار p_secrets" },
  { re: /openrouter\.ai/i, label: "استدعاء OpenRouter مباشرة من المتصفح" },
  { re: /sk-or-[A-Za-z0-9_-]{8,}/, label: "مفتاح OpenRouter مضمّن في الكود" },
  { re: /OPENROUTER_API_KEY/, label: "ذكر OPENROUTER_API_KEY في كود العميل" },
];
// سطر قائمة حظر في كود التحصين: يذكر الاسم المحظور لمنعه، لا لاستخدامه.
const BLOCKLIST_LINE =
  /blocklist|denylist|forbidden|banned|محظور|قائمة\s*الحظر|HARDEN/i;

// app.js القديم فيه كود ميت كان بيقرأ المفتاح، لكن hardening.js المحمّل
// بعده بيستبدل ai()/orKey() وبيمنع الاتصال المباشر، وRLS بيقفل p_secrets.
// نتحقق من وجود التعطيل بدل ما نعدّي النص الميت بصمت.
const hardening = readText(join(ROOT, "hardening.js")) || "";
const indexHtml = readText(join(ROOT, "index.html")) || "";
const overrideOk =
  /window\.ai\s*=/.test(hardening) &&
  /window\.orKey\s*=/.test(hardening) &&
  indexHtml.indexOf("hardening.js") > indexHtml.indexOf("app.js");
if (!overrideOk) {
  fail("[أسرار] hardening.js لا يعطّل ai()/orKey() بعد app.js");
} else {
  pass("hardening.js يعطّل ai()/orKey() ويحمّل بعد app.js");
}
const LEGACY_DEAD = new Set(["app.js", "math/app.js"]);

let secretHits = 0;
for (const file of clientJs) {
  if (overrideOk && LEGACY_DEAD.has(rel(file))) continue;
  const text = readText(file);
  if (text === null) continue;
  const lines = text.split(/\r?\n/);
  lines.forEach((line, i) => {
    if (BLOCKLIST_LINE.test(line)) return; // استثناء قائمة الحظر
    for (const { re, label } of FORBIDDEN) {
      if (re.test(line)) {
        secretHits++;
        fail(
          `[أسرار] ${rel(file)}:${i + 1} — ${label}. ` +
            `انقلها إلى Supabase Edge Function واقرأ المفتاح من متغيرات البيئة.`,
        );
      }
    }
  });
}
if (secretHits === 0) {
  pass("لا p_secrets ولا مفاتيح/استدعاء OpenRouter في كود المتصفح");
}

// ---------------------------------------------------------------------------
// 2) أيقونات الـ manifests موجودة + 3) لا maskable-512
// ---------------------------------------------------------------------------
const manifestFiles = allFiles.filter((f) => {
  const name = f.split(/[\\/]/).pop();
  return name === "manifest.json" || name.endsWith(".webmanifest");
});
if (manifestFiles.length === 0) {
  fail("[manifest] لم يتم العثور على أي ملف manifest");
}
for (const mf of manifestFiles) {
  const raw = readText(mf);
  let json;
  try {
    json = JSON.parse(raw);
  } catch (err) {
    fail(`[manifest] ${rel(mf)} — JSON غير صالح: ${err.message}`);
    continue;
  }
  const icons = Array.isArray(json.icons) ? json.icons : [];
  if (icons.length === 0) {
    fail(`[manifest] ${rel(mf)} — لا توجد أيقونات معرّفة`);
  }
  for (const icon of icons) {
    if (!icon || typeof icon.src !== "string") {
      fail(`[manifest] ${rel(mf)} — أيقونة بدون src`);
      continue;
    }
    if (/^https?:\/\//i.test(icon.src) || icon.src.startsWith("data:")) continue;
    const iconPath = resolve(dirname(mf), icon.src.replace(/^\//, ""));
    if (!existsSync(iconPath)) {
      fail(
        `[manifest] ${rel(mf)} — الأيقونة غير موجودة على القرص: ${icon.src}`,
      );
    }
  }
}
if (!failures.some((f) => f.startsWith("[manifest]"))) {
  pass(`كل أيقونات الـ manifests موجودة (${manifestFiles.length} ملف)`);
}

let maskableHits = 0;
for (const file of textFiles) {
  const text = readText(file);
  if (text && /maskable-512/i.test(text)) {
    maskableHits++;
    fail(
      `[أيقونات] ${rel(file)} — مرجع لأيقونة maskable-512 غير الموجودة؛ ` +
        `احذف المرجع أو أضف الملف فعليًا.`,
    );
  }
}
if (maskableHits === 0) pass("لا مرجع لأيقونة maskable-512 غير الموجودة");

// ---------------------------------------------------------------------------
// 4) إصدار كاش الـ Service Worker
// ---------------------------------------------------------------------------
const swFiles = allFiles.filter((f) =>
  /(^|[\\/])(sw|ctl-sw)\.js$/.test(f),
);
if (swFiles.length === 0) {
  fail("[service-worker] لم يتم العثور على sw.js");
}
for (const sw of swFiles) {
  const text = readText(sw) || "";
  const hasVersion =
    /CACHE[A-Z_]*\s*=\s*["'`][^"'`]*v?\d+[^"'`]*["'`]/i.test(text) ||
    /["'`][^"'`]*cache[^"'`]*[-_]?v\d+[^"'`]*["'`]/i.test(text) ||
    /VERSION\s*=\s*["'`]?\d+/i.test(text);
  if (!hasVersion) {
    fail(
      `[service-worker] ${rel(sw)} — لا يوجد رقم إصدار لاسم الكاش ` +
        `(مثال: const CACHE = "almohandes-v12")؛ بدونه لن تصل التحديثات للطلاب.`,
    );
  }
}
if (swFiles.length > 0 && !failures.some((f) => f.startsWith("[service-worker]"))) {
  pass(`ملفات Service Worker تحمل إصدار كاش (${swFiles.length} ملف)`);
}

// ---------------------------------------------------------------------------
// 5) وصف Meta في index.html
// ---------------------------------------------------------------------------
const indexFiles = [join(ROOT, "index.html"), join(ROOT, "math", "index.html")].filter(
  (f) => existsSync(f),
);
if (indexFiles.length === 0) fail("[meta] لم يتم العثور على index.html");
for (const idx of indexFiles) {
  const text = readText(idx) || "";
  const m = text.match(
    /<meta[^>]+name\s*=\s*["']description["'][^>]*content\s*=\s*["']([^"']+)["']/i,
  ) || text.match(
    /<meta[^>]+content\s*=\s*["']([^"']+)["'][^>]*name\s*=\s*["']description["']/i,
  );
  if (!m || m[1].trim().length < 10) {
    fail(
      `[meta] ${rel(idx)} — لا يوجد <meta name="description"> بوصف كافٍ ` +
        `(مهم لمحركات البحث ومعاينة الروابط).`,
    );
  }
}
if (indexFiles.length > 0 && !failures.some((f) => f.startsWith("[meta]"))) {
  pass("index.html يحتوي وصف Meta");
}

// ---------------------------------------------------------------------------
// 6) تهريب HTML في q.html
// ---------------------------------------------------------------------------
const qFiles = [join(ROOT, "q.html"), join(ROOT, "math", "q.html")].filter((f) =>
  existsSync(f),
);
if (qFiles.length === 0) {
  fail("[xss] لم يتم العثور على q.html (لا في الجذر ولا في math/)");
}
for (const q of qFiles) {
  const text = readText(q) || "";
  const escapes =
    /escapeHtml|escapeHTML|\besc\s*\(|sanitize|DOMPurify|textContent/.test(text) &&
    /(&amp;|&lt;|replace\s*\([^)]*&|textContent|DOMPurify)/.test(text);
  if (!escapes) {
    fail(
      `[xss] ${rel(q)} — لا يظهر تهريب HTML قبل العرض؛ ` +
        `استخدم escapeHtml() أو textContent لأي نص قادم من قاعدة البيانات/الرابط.`,
    );
  }
}
if (qFiles.length > 0 && !failures.some((f) => f.startsWith("[xss]"))) {
  pass("q.html يهرّب HTML قبل العرض");
}

// ---------------------------------------------------------------------------
// 7) ترحيلة RLS
// ---------------------------------------------------------------------------
const migrationsDir = join(ROOT, "supabase", "migrations");
let rlsOk = false;
if (existsSync(migrationsDir) && statSync(migrationsDir).isDirectory()) {
  const sqlFiles = readdirSync(migrationsDir).filter((n) => n.endsWith(".sql"));
  for (const name of sqlFiles) {
    const text = readText(join(migrationsDir, name)) || "";
    if (
      /enable\s+row\s+level\s+security/i.test(text) &&
      /create\s+policy/i.test(text)
    ) {
      rlsOk = true;
      break;
    }
  }
}
if (rlsOk) {
  pass("توجد ترحيلة SQL تفعّل RLS وتعرّف سياسات");
} else {
  fail(
    "[rls] لا توجد ترحيلة في supabase/migrations/ تفعّل Row Level Security " +
      "(enable row level security + create policy). بدونها بيانات الطلاب مكشوفة بالمفتاح العام.",
  );
}

// ---------------------------------------------------------------------------
// 8) Edge Function تقرأ المفتاح من البيئة
// ---------------------------------------------------------------------------
const functionsDir = join(ROOT, "supabase", "functions");
let edgeOk = false;
let edgeSeen = false;
if (existsSync(functionsDir)) {
  const fnFiles = [];
  (function collect(dir) {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, e.name);
      if (e.isDirectory()) collect(full);
      else if (/\.(ts|js|mjs)$/.test(e.name)) fnFiles.push(full);
    }
  })(functionsDir);
  for (const f of fnFiles) {
    const text = readText(f) || "";
    edgeSeen = true;
    const readsEnv =
      /Deno\.env\.get\(\s*["']OPENROUTER_API_KEY["']\s*\)/.test(text) ||
      /process\.env\.OPENROUTER_API_KEY/.test(text) ||
      /process\.env\[\s*["']OPENROUTER_API_KEY["']\s*\]/.test(text);
    if (readsEnv) {
      edgeOk = true;
      break;
    }
  }
}
if (edgeOk) {
  pass("توجد Edge Function تقرأ OPENROUTER_API_KEY من متغيرات البيئة");
} else if (edgeSeen) {
  fail(
    "[edge-function] توجد ملفات في supabase/functions/ لكن لا واحدة تقرأ " +
      "OPENROUTER_API_KEY من متغيرات البيئة (Deno.env.get).",
  );
} else {
  fail(
    "[edge-function] لا توجد Edge Function في supabase/functions/؛ " +
      "استدعاءات الذكاء الاصطناعي يجب أن تمر عبر الخادم لا المتصفح.",
  );
}

// ---------------------------------------------------------------------------
// النتيجة
// ---------------------------------------------------------------------------
for (const p of passes) console.log(`  ✓ ${p}`);
if (failures.length > 0) {
  console.error(`\n✗ فشل ${failures.length} فحص:\n`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log(`\n✓ كل الفحوصات الثابتة ناجحة (${passes.length}).`);
