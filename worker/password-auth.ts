// Password sign-in for self-hosted deployments (Cloudflare Workers).
//
// The app reads the signed-in user from the `oai-authenticated-user-*`
// request headers that ChatGPT Sites adds in production. When Safa is hosted
// on its own Cloudflare account there is nobody to add them, so this module
// takes that role: it serves the sign-in/sign-out paths the app already links
// to, checks a shared password (the APP_PASSWORD secret) and, for requests
// with a valid session cookie, adds the same headers. Incoming copies of these
// headers are always removed so they cannot be forged by the browser.

const SIGN_IN_PATH = "/signin-with-chatgpt";
const SIGN_OUT_PATH = "/signout-with-chatgpt";
const CALLBACK_PATH = "/callback";
const COOKIE_NAME = "safa_session";
const SESSION_SECONDS = 60 * 60 * 24 * 30;
const USER_HEADER_PREFIX = "oai-authenticated-user-";

const OWNER = {
  id: "safa-owner",
  email: "owner@safa.local",
  fullName: "Safa",
};

export type PasswordAuthEnv = { APP_PASSWORD?: string };

export async function withPasswordAuth(
  request: Request,
  env: PasswordAuthEnv,
  next: (request: Request) => Promise<Response> | Response,
): Promise<Response> {
  const url = new URL(request.url);
  const password = env.APP_PASSWORD ?? "";

  if (url.pathname === SIGN_IN_PATH) {
    if (request.method === "POST") return signIn(request, url, password);
    return signInPage(url, password ? null : "not_configured");
  }
  if (url.pathname === SIGN_OUT_PATH) {
    return redirect(SIGN_IN_PATH, clearCookie());
  }
  if (url.pathname === CALLBACK_PATH) {
    return redirect("/");
  }

  const headers = new Headers(request.headers);
  for (const name of [...headers.keys()]) {
    if (name.toLowerCase().startsWith(USER_HEADER_PREFIX)) headers.delete(name);
  }
  if (password && (await hasValidSession(request, password))) {
    headers.set(`${USER_HEADER_PREFIX}id`, OWNER.id);
    headers.set(`${USER_HEADER_PREFIX}email`, OWNER.email);
    headers.set(`${USER_HEADER_PREFIX}full-name`, OWNER.fullName);
    headers.set(`${USER_HEADER_PREFIX}full-name-encoding`, "percent-encoded-utf-8");
  }
  return next(new Request(request, { headers }));
}

async function signIn(request: Request, url: URL, password: string) {
  const origin = request.headers.get("origin");
  if (origin && origin !== url.origin) return new Response("Forbidden", { status: 403 });
  if (!password) return signInPage(url, "not_configured");

  const form = await request.formData().catch(() => null);
  const given = String(form?.get("password") ?? "");
  const returnTo = safeReturnPath(String(form?.get("return_to") ?? "/"));
  if (!(await sameSecret(given, password))) {
    return signInPage(url, "wrong_password", returnTo, 401);
  }

  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const value = `${expires}.${await sign(String(expires), password)}`;
  return redirect(
    returnTo,
    `${COOKIE_NAME}=${value}; Path=/; Max-Age=${SESSION_SECONDS}; HttpOnly; Secure; SameSite=Lax`,
  );
}

async function hasValidSession(request: Request, password: string) {
  const cookie = (request.headers.get("cookie") ?? "")
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`));
  if (!cookie) return false;
  const [expires, signature] = cookie.slice(COOKIE_NAME.length + 1).split(".");
  if (!expires || !signature || !/^\d+$/.test(expires)) return false;
  if (Number(expires) < Date.now() / 1000) return false;
  return sameSecret(signature, await sign(expires, password));
}

async function sign(value: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(`safa-session:${secret}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return btoa(String.fromCharCode(...new Uint8Array(mac)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

// Compares two strings without leaking where they differ.
async function sameSecret(a: string, b: string) {
  const [ha, hb] = await Promise.all(
    [a, b].map(async (s) =>
      new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))),
    ),
  );
  let diff = 0;
  for (let i = 0; i < ha.length; i++) diff |= ha[i] ^ hb[i];
  return diff === 0;
}

function safeReturnPath(value: string) {
  if (!value.startsWith("/") || value.startsWith("//")) return "/";
  try {
    const url = new URL(value, "https://app.local");
    if (url.origin !== "https://app.local") return "/";
    if ([SIGN_IN_PATH, SIGN_OUT_PATH, CALLBACK_PATH].includes(url.pathname)) return "/";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/";
  }
}

function clearCookie() {
  return `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
}

function redirect(location: string, cookie?: string) {
  const headers = new Headers({ Location: location, "Cache-Control": "no-store" });
  if (cookie) headers.append("Set-Cookie", cookie);
  return new Response(null, { status: 303, headers });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function signInPage(
  url: URL,
  error: "wrong_password" | "not_configured" | null,
  returnTo = safeReturnPath(url.searchParams.get("return_to") ?? "/"),
  status = 200,
) {
  const message =
    error === "wrong_password"
      ? "Неверный пароль / كلمة المرور غير صحيحة"
      : error === "not_configured"
        ? "Пароль ещё не настроен (APP_PASSWORD)."
        : "";
  const html = `<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Safa — вход</title>
<style>
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
    font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:#f4f6f8;color:#111}
  form{background:#fff;padding:32px;border-radius:16px;box-shadow:0 4px 24px rgba(0,0,0,.08);
    width:min(340px,90vw);display:flex;flex-direction:column;gap:14px}
  h1{margin:0;font-size:24px} p{margin:0;color:#666;font-size:14px}
  input{font-size:16px;padding:12px;border:1px solid #ccc;border-radius:10px}
  button{font-size:16px;padding:12px;border:0;border-radius:10px;background:#0b7a75;color:#fff;cursor:pointer}
  .err{color:#b00020}
</style></head>
<body><form method="post" action="${SIGN_IN_PATH}">
  <h1>Safa / صفا</h1>
  <p>Введите пароль / أدخل كلمة المرور</p>
  ${message ? `<p class="err">${escapeHtml(message)}</p>` : ""}
  <input type="hidden" name="return_to" value="${escapeHtml(returnTo)}">
  <input type="password" name="password" autocomplete="current-password" required autofocus>
  <button type="submit">Войти / دخول</button>
</form></body></html>`;
  return new Response(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}
