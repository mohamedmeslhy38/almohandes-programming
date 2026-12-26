// supabase/functions/ai-proxy/index.ts
// -----------------------------------------------------------------------------
// Server-side proxy for OpenRouter. Replaces the old browser flow in app.js:
//
//   orKey()  -> read p_secrets.value='openrouter' in the browser  (REMOVED)
//   ai(content, models, say) -> fetch(openrouter.ai, Bearer <key>) (REMOVED)
//
// The OpenRouter key now lives ONLY in the Edge Function secret
// OPENROUTER_API_KEY and is never sent to, or returned to, any client.
//
// Contract (matches ai(content, models, say) which returns plain text):
//   POST /functions/v1/ai-proxy
//   Authorization: Bearer <Supabase user JWT>          (admin account only)
//   Body: { "content": string | ContentPart[],
//           "models"?: string[],        // filtered against the allowlist
//           "temperature"?: number,     // clamped 0..1, default 0.1
//           "max_tokens"?: number }     // clamped 1..6000, default 6000
//     -- or --
//         { "messages": [{role, content}, ...], ...same options }
//   200:  { "text": string, "answer": string, "model": string }
//   4xx/5xx: { "error": string }   (Arabic, safe to show to the admin)
//
// Frontend replacement for ai() (keeps the exact same signature/return):
//   async function ai(content, models, say) {
//     say && say('🤖 جارٍ التحليل...');
//     const { data, error } = await sb.functions.invoke('ai-proxy',
//       { body: { content, models } });
//     if (error) { let m = 'تعذر الاتصال بالسيرفر';
//       try { const j = await error.context.json(); if (j?.error) m = j.error; }
//       catch (_) { if (error.message) m = error.message; }
//       throw new Error(m); }
//     if (!data?.text) throw new Error(data?.error || 'رد غير مفهوم');
//     return data.text;
//   }
//   ...and delete orKey()/ORKEY entirely.
//
// Required secrets (supabase secrets set ...):
//   OPENROUTER_API_KEY   (new, rotated key — the old one was browser-readable)
// Optional:
//   ALLOWED_ORIGINS      comma-separated, e.g.
//                        "https://mohamedmeslhy38.github.io,http://localhost:5500"
//   APP_URL              sent as HTTP-Referer to OpenRouter
// Auto-provided by Supabase: SUPABASE_URL, SUPABASE_ANON_KEY,
//   SUPABASE_SERVICE_ROLE_KEY.
// -----------------------------------------------------------------------------

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

// Free models only — union of VM (vision) and TM (text) from app.js.
// Anything not listed here is rejected, so a stolen admin JWT still cannot
// burn a paid model, and a client cannot smuggle its own model id in.
const MODEL_ALLOWLIST = new Set<string>([
  "nvidia/nemotron-3.5-super-vl:free",
  "particle-ai/particle-1:free",
  "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
  "google/gemma-4-31b-it:free",
  "google/gemma-4-26b-a4b-it:free",
  "nvidia/nemotron-3-ultra-550b-a55b:free",
]);
const DEFAULT_MODELS = [
  "google/gemma-4-31b-it:free",
  "nvidia/nemotron-3-ultra-550b-a55b:free",
  "nvidia/nemotron-3.5-super-vl:free",
  "google/gemma-4-26b-a4b-it:free",
];

const MAX_BODY_BYTES = 2_500_000; // ~2.5 MB: one shrunk JPEG page + prompt
const MAX_TEXT_CHARS = 200_000; // prompt text ceiling
const MAX_IMAGES = 4;
const MAX_IMAGE_CHARS = 2_000_000; // base64 data-URL length per image
const MAX_MESSAGES = 20;
const UPSTREAM_TIMEOUT_MS = 90_000;

// Best-effort in-memory rate limit (per isolate; resets on cold start).
// This is a brake, not a guarantee — the admin-only check is the real gate.
const RATE_PER_MINUTE = 30;
const RATE_PER_DAY = 600;
const hits = new Map<string, number[]>();

function rateLimited(userId: string): boolean {
  const now = Date.now();
  const dayAgo = now - 86_400_000;
  const list = (hits.get(userId) ?? []).filter((t) => t > dayAgo);
  const lastMinute = list.filter((t) => t > now - 60_000).length;
  if (lastMinute >= RATE_PER_MINUTE || list.length >= RATE_PER_DAY) {
    hits.set(userId, list);
    return true;
  }
  list.push(now);
  hits.set(userId, list);
  return false;
}

// --- CORS: explicit allowlist, never "*" -------------------------------------
function allowedOrigins(): string[] {
  const raw = Deno.env.get("ALLOWED_ORIGINS") ??
    "https://mohamedmeslhy38.github.io,http://localhost:5500,http://127.0.0.1:5500";
  return raw.split(",").map((s) => s.trim()).filter(Boolean);
}

function corsHeaders(req: Request): Record<string, string> | null {
  const origin = req.headers.get("Origin");
  if (!origin) return {}; // non-browser caller (curl/server): no CORS needed
  if (!allowedOrigins().includes(origin)) return null; // disallowed origin
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers":
      "authorization, apikey, content-type, x-client-info",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

function json(
  body: unknown,
  status: number,
  cors: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8" },
  });
}

// Constant-time compare for the service-role bypass token.
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// --- Auth: valid Supabase JWT + admin (p_isadm RPC, profile-role fallback) ---
async function authorize(
  req: Request,
): Promise<{ userId: string } | { error: string; status: number }> {
  const auth = req.headers.get("Authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) return { error: "سجّل الدخول أولاً", status: 401 };

  // Server-to-server callers may present the service-role key. It is only
  // ever compared here, never echoed back.
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (serviceKey && safeEqual(token, serviceKey)) {
    return { userId: "service-role" };
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  if (!supabaseUrl || !anonKey) {
    return { error: "إعدادات السيرفر ناقصة", status: 500 };
  }

  // 1) Verify the JWT by asking Supabase Auth who it belongs to.
  const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { Authorization: `Bearer ${token}`, apikey: anonKey },
  }).catch(() => null);
  if (!userRes || !userRes.ok) {
    return { error: "جلسة غير صالحة، سجّل الدخول تاني", status: 401 };
  }
  const user = await userRes.json().catch(() => null);
  const userId = typeof user?.id === "string" ? user.id : "";
  if (!userId) return { error: "جلسة غير صالحة، سجّل الدخول تاني", status: 401 };

  // 2) Admin check via the existing p_isadm() RPC, called AS the user so
  //    auth.uid() inside the function is the caller's.
  let isAdmin: boolean | null = null;
  const rpcRes = await fetch(`${supabaseUrl}/rest/v1/rpc/p_isadm`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: anonKey,
      "Content-Type": "application/json",
    },
    body: "{}",
  }).catch(() => null);
  if (rpcRes?.ok) {
    const v = await rpcRes.json().catch(() => null);
    if (typeof v === "boolean") isAdmin = v;
  }

  // 3) Fallback if the RPC is missing/renamed: own p_profiles row role.
  //    (RLS lets a user read only their own row, so this cannot be spoofed
  //    for somebody else; role itself must be admin-write-only — see the
  //    RLS migration.)
  if (isAdmin === null) {
    const profRes = await fetch(
      `${supabaseUrl}/rest/v1/p_profiles?select=role&id=eq.${
        encodeURIComponent(userId)
      }`,
      { headers: { Authorization: `Bearer ${token}`, apikey: anonKey } },
    ).catch(() => null);
    if (profRes?.ok) {
      const rows = await profRes.json().catch(() => []);
      isAdmin = Array.isArray(rows) && rows[0]?.role === "admin";
    }
  }

  if (!isAdmin) return { error: "الأداة دي للمهندس فقط", status: 403 };
  return { userId };
}

// --- Input validation ---------------------------------------------------------
type Part = { type: string; text?: string; image_url?: { url: string } };

function validContent(content: unknown): string | null {
  // Returns an error message, or null when valid.
  if (typeof content === "string") {
    if (!content.trim()) return "المحتوى فاضي";
    if (content.length > MAX_TEXT_CHARS) return "المحتوى كبير زيادة عن اللازم";
    return null;
  }
  if (Array.isArray(content)) {
    if (!content.length || content.length > MAX_IMAGES + 4) {
      return "محتوى غير صالح";
    }
    let images = 0;
    let textChars = 0;
    for (const part of content as Part[]) {
      if (part?.type === "text" && typeof part.text === "string") {
        textChars += part.text.length;
      } else if (
        part?.type === "image_url" &&
        typeof part.image_url?.url === "string"
      ) {
        images++;
        const url = part.image_url.url;
        // Only inline raster images — no remote URLs (SSRF / tracking) and
        // no SVG (script carrier).
        if (!/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(url)) {
          return "صيغة الصورة غير مدعومة";
        }
        if (url.length > MAX_IMAGE_CHARS) return "الصورة كبيرة زيادة عن اللازم";
      } else {
        return "محتوى غير صالح";
      }
    }
    if (images > MAX_IMAGES) return "عدد الصور أكبر من المسموح";
    if (textChars > MAX_TEXT_CHARS) return "المحتوى كبير زيادة عن اللازم";
    return null;
  }
  return "محتوى غير صالح";
}

function pickModels(requested: unknown): string[] {
  if (!Array.isArray(requested)) return DEFAULT_MODELS;
  const ok = requested.filter(
    (m): m is string => typeof m === "string" && MODEL_ALLOWLIST.has(m),
  );
  // De-duplicate, keep caller order (vision list vs text list), cap attempts.
  return [...new Set(ok)].slice(0, 5);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

Deno.serve(async (req: Request) => {
  const cors = corsHeaders(req);
  if (cors === null) {
    return new Response(JSON.stringify({ error: "Origin غير مسموح" }), {
      status: 403,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  }
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return json({ error: "POST فقط" }, 405, cors);

  const apiKey = Deno.env.get("OPENROUTER_API_KEY") ?? "";
  if (!apiKey) return json({ error: "مفتاح الذكاء الاصطناعي غير مضبوط على السيرفر" }, 500, cors);

  const declared = Number(req.headers.get("Content-Length") ?? 0);
  if (declared > MAX_BODY_BYTES) return json({ error: "الطلب كبير زيادة عن اللازم" }, 413, cors);

  const auth = await authorize(req);
  if ("error" in auth) return json({ error: auth.error }, auth.status, cors);
  if (rateLimited(auth.userId)) {
    return json({ error: "طلبات كتير في وقت قصير، استنى دقيقة وحاول تاني" }, 429, cors);
  }

  const raw = await req.text().catch(() => "");
  if (raw.length > MAX_BODY_BYTES) return json({ error: "الطلب كبير زيادة عن اللازم" }, 413, cors);
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: "طلب غير مفهوم" }, 400, cors);
  }

  // Build messages from either {content} (ai() shape) or {messages}.
  let messages: { role: string; content: unknown }[];
  if (Array.isArray(body.messages)) {
    if (!body.messages.length || body.messages.length > MAX_MESSAGES) {
      return json({ error: "محتوى غير صالح" }, 400, cors);
    }
    messages = [];
    for (const m of body.messages as { role?: unknown; content?: unknown }[]) {
      if (!["system", "user", "assistant"].includes(String(m?.role))) {
        return json({ error: "محتوى غير صالح" }, 400, cors);
      }
      const err = validContent(m.content);
      if (err) return json({ error: err }, 400, cors);
      messages.push({ role: String(m.role), content: m.content });
    }
  } else {
    const err = validContent(body.content);
    if (err) return json({ error: err }, 400, cors);
    messages = [{ role: "user", content: body.content }];
  }

  const models = pickModels(body.models ?? (body.model ? [body.model] : undefined));
  if (!models.length) return json({ error: "النموذج المطلوب غير مسموح" }, 400, cors);

  const temperature = Math.min(1, Math.max(0, Number(body.temperature ?? 0.1) || 0));
  const maxTokens = Math.min(
    6000,
    Math.max(1, Math.floor(Number(body.max_tokens ?? 6000) || 6000)),
  );

  // Try each allowlisted model in order; one retry round on 429/5xx
  // (free models are often briefly busy — this mirrors ai()'s old loop,
  // but server-side so the key never leaves).
  let lastStatus = 0;
  for (let round = 0; round < 2; round++) {
    for (const model of models) {
      let res: Response | null = null;
      try {
        res = await fetch(OPENROUTER_URL, {
          method: "POST",
          signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": Deno.env.get("APP_URL") ??
              "https://mohamedmeslhy38.github.io",
            "X-Title": "Almohandes Programming Platform",
          },
          body: JSON.stringify({
            model,
            temperature,
            max_tokens: maxTokens,
            messages,
          }),
        });
      } catch {
        lastStatus = 0; // network/timeout: fall through to next model
        continue;
      }

      if (!res.ok) {
        lastStatus = res.status;
        // Drain without echoing upstream payloads (they can contain
        // account/key metadata). Log status + model only.
        await res.text().catch(() => "");
        console.error(`ai-proxy upstream ${res.status} model=${model}`);
        if (res.status === 401 || res.status === 403) {
          // Key problem: retrying other models will not help.
          return json(
            { error: "مفتاح الذكاء الاصطناعي على السيرفر محتاج مراجعة من المهندس" },
            502,
            cors,
          );
        }
        continue;
      }

      const data = await res.json().catch(() => null);
      let text: unknown = data?.choices?.[0]?.message?.content;
      if (Array.isArray(text)) {
        text = text
          .map((p: unknown) =>
            typeof p === "string"
              ? p
              : ((p as Part)?.text ?? (p as { content?: string })?.content ?? "")
          )
          .join("");
      }
      // Same cleanup ai() did client-side, so parseJ() keeps working.
      const clean = String(text ?? "").replace(/```json|```/gi, "").trim();
      if (clean) return json({ text: clean, answer: clean, model }, 200, cors);
      lastStatus = 200; // empty completion: try next model
    }
    if (round === 0) await sleep(3000);
  }

  console.error(`ai-proxy all models failed lastStatus=${lastStatus}`);
  return json(
    { error: "النماذج المجانية مشغولة الآن، حاول بعد دقيقة." },
    502,
    cors,
  );
});
