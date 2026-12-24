const encoder = new TextEncoder();
const decoder = new TextDecoder();
const MAX_STATE_BYTES = 4 * 1024 * 1024;
const TOKEN_TTL_SECONDS = 30 * 24 * 60 * 60;
const PBKDF2_ITERATIONS = 60000;
const MAX_LOGIN_ATTEMPTS = 10;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders
    }
  });
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = String(env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const allowOrigin = allowed.includes(origin) ? origin : allowed[0] || "null";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "Authorization, Content-Type, X-Admin-Token",
    "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin"
  };
}

function withCors(response, request, env) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(corsHeaders(request, env))) {
    headers.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

function bytesToBase64Url(bytes) {
  let binary = "";
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let index = 0; index < view.length; index += 1) {
    binary += String.fromCharCode(view[index]);
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function base64UrlToBytes(value) {
  const padded = value.replaceAll("-", "+").replaceAll("_", "/") + "=".repeat((4 - (value.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function constantTimeEqual(left, right) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

async function derivePasswordHash(password, saltBytes) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: saltBytes,
      iterations: PBKDF2_ITERATIONS
    },
    key,
    256
  );
  return bytesToBase64Url(bits);
}

async function hmacKey(secret) {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

async function createToken(user, env) {
  const authSecret = String(env.AUTH_SECRET || "").trim();
  if (!authSecret) throw new Error("AUTH_SECRET is not configured");
  const header = bytesToBase64Url(encoder.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const now = Math.floor(Date.now() / 1000);
  const payload = bytesToBase64Url(
    encoder.encode(
      JSON.stringify({
        sub: user.id,
        login: user.login,
        iat: now,
        exp: now + TOKEN_TTL_SECONDS
      })
    )
  );
  const unsigned = `${header}.${payload}`;
  const signature = await crypto.subtle.sign("HMAC", await hmacKey(authSecret), encoder.encode(unsigned));
  return `${unsigned}.${bytesToBase64Url(signature)}`;
}

async function verifyToken(token, env) {
  const authSecret = String(env.AUTH_SECRET || "").trim();
  if (!token || !authSecret) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const unsigned = `${parts[0]}.${parts[1]}`;
  const expected = bytesToBase64Url(
    await crypto.subtle.sign("HMAC", await hmacKey(authSecret), encoder.encode(unsigned))
  );
  if (!constantTimeEqual(expected, parts[2])) return null;
  try {
    const payload = JSON.parse(decoder.decode(base64UrlToBytes(parts[1])));
    if (!payload.sub || !payload.exp || payload.exp <= Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

function bearerToken(request) {
  const authorization = request.headers.get("Authorization") || "";
  return authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
}

async function requireUser(request, env) {
  const payload = await verifyToken(bearerToken(request), env);
  if (!payload) return null;
  return payload;
}

function validateCredentials(body) {
  const login = String(body?.login || "").trim().toLowerCase();
  const password = String(body?.password || "");
  if (!/^[a-z0-9_.@-]{3,40}$/.test(login)) {
    return { error: "登录名需为 3-40 位，只能包含字母、数字、下划线、点、@ 或短横线。" };
  }
  if (password.length < 6 || password.length > 72) {
    return { error: "密码长度需为 6-72 位。" };
  }
  return { login, password };
}

async function readJson(request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? body : null;
  } catch {
    return null;
  }
}

async function register(request, env) {
  const body = await readJson(request);
  const credentials = validateCredentials(body);
  if (credentials.error) return json({ error: credentials.error }, 400);

  const existing = await env.DB.prepare("SELECT id FROM users WHERE login = ?1").bind(credentials.login).first();
  if (existing) return json({ error: "这个登录名已经被注册，请直接登录。" }, 409);

  const userId = crypto.randomUUID();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const passwordHash = await derivePasswordHash(credentials.password, salt);
  const now = Date.now();

  try {
    await env.DB.batch([
      env.DB.prepare(
        "INSERT INTO users (id, login, password_hash, password_salt, created_at) VALUES (?1, ?2, ?3, ?4, ?5)"
      ).bind(userId, credentials.login, passwordHash, bytesToBase64Url(salt), now),
      env.DB.prepare(
        "INSERT INTO user_states (user_id, state_json, version, updated_at) VALUES (?1, '{}', 0, ?2)"
      ).bind(userId, now)
    ]);
  } catch (error) {
    if (String(error).toLowerCase().includes("unique")) {
      return json({ error: "这个登录名已经被注册，请直接登录。" }, 409);
    }
    throw error;
  }

  const user = { id: userId, login: credentials.login };
  return json({ token: await createToken(user, env), user }, 201);
}

async function login(request, env) {
  const body = await readJson(request);
  const credentials = validateCredentials(body);
  if (credentials.error) return json({ error: credentials.error }, 400);

  const ip = request.headers.get("CF-Connecting-IP") || "local";
  const attemptKey = `${credentials.login}:${ip}`;
  const now = Date.now();
  const attempt = await env.DB.prepare(
    "SELECT failed_count, reset_at FROM auth_attempts WHERE attempt_key = ?1"
  ).bind(attemptKey).first();
  if (attempt && attempt.reset_at > now && attempt.failed_count >= MAX_LOGIN_ATTEMPTS) {
    return json({ error: "尝试次数过多，请 15 分钟后再试。" }, 429);
  }

  const user = await env.DB.prepare(
    "SELECT id, login, password_hash, password_salt FROM users WHERE login = ?1"
  ).bind(credentials.login).first();
  const actualHash = user
    ? await derivePasswordHash(credentials.password, base64UrlToBytes(user.password_salt))
    : "";

  if (!user || !constantTimeEqual(actualHash, user.password_hash)) {
    await env.DB.prepare(
      `INSERT INTO auth_attempts (attempt_key, failed_count, reset_at)
       VALUES (?1, 1, ?2)
       ON CONFLICT(attempt_key) DO UPDATE SET
         failed_count = CASE WHEN reset_at < ?3 THEN 1 ELSE failed_count + 1 END,
         reset_at = ?2`
    ).bind(attemptKey, now + LOGIN_WINDOW_MS, now).run();
    return json({ error: "登录名或密码不正确。" }, 401);
  }

  await env.DB.prepare("DELETE FROM auth_attempts WHERE attempt_key = ?1").bind(attemptKey).run();
  const publicUser = { id: user.id, login: user.login };
  return json({ token: await createToken(publicUser, env), user: publicUser });
}

async function getState(request, env, user) {
  let row = await env.DB.prepare(
    "SELECT state_json, version, updated_at FROM user_states WHERE user_id = ?1"
  ).bind(user.sub).first();
  if (!row) {
    const now = Date.now();
    await env.DB.prepare(
      "INSERT OR IGNORE INTO user_states (user_id, state_json, version, updated_at) VALUES (?1, '{}', 0, ?2)"
    ).bind(user.sub, now).run();
    row = { state_json: "{}", version: 0, updated_at: now };
  }
  let state = {};
  try {
    state = JSON.parse(row.state_json || "{}");
  } catch {
    state = {};
  }
  return json({ state, version: row.version, updatedAt: row.updated_at });
}

async function putState(request, env, user) {
  const body = await readJson(request);
  if (!body || !body.state || typeof body.state !== "object" || Array.isArray(body.state)) {
    return json({ error: "同步数据格式不正确。" }, 400);
  }
  const baseVersion = Number(body.baseVersion);
  if (!Number.isInteger(baseVersion) || baseVersion < 0) {
    return json({ error: "同步版本不正确。" }, 400);
  }
  const serialized = JSON.stringify(body.state);
  if (encoder.encode(serialized).length > MAX_STATE_BYTES) {
    return json({ error: "同步数据过大，请联系管理员。" }, 413);
  }

  const now = Date.now();
  const result = await env.DB.prepare(
    `UPDATE user_states
     SET state_json = ?1, version = version + 1, updated_at = ?2
     WHERE user_id = ?3 AND version = ?4`
  ).bind(serialized, now, user.sub, baseVersion).run();

  if (!result.meta?.changes) {
    const row = await env.DB.prepare(
      "SELECT state_json, version, updated_at FROM user_states WHERE user_id = ?1"
    ).bind(user.sub).first();
    let currentState = {};
    try {
      currentState = JSON.parse(row?.state_json || "{}");
    } catch {
      currentState = {};
    }
    return json(
      {
        error: "conflict",
        current: {
          state: currentState,
          version: row?.version || 0,
          updatedAt: row?.updated_at || now
        }
      },
      409
    );
  }

  return json({ ok: true, version: baseVersion + 1, updatedAt: now });
}

function aggregateStateStats(state) {
  const result = { answered: 0, correct: 0, devices: 0 };
  for (const stats of Object.values(state?.statsByDevice || {})) {
    result.answered += Number(stats?.answered || 0);
    result.correct += Number(stats?.correct || 0);
    result.devices += 1;
  }
  return result;
}

async function heartbeat(request, env) {
  const body = await readJson(request);
  const deviceId = String(body?.deviceId || "").trim();
  if (!/^[a-zA-Z0-9_-]{8,80}$/.test(deviceId)) {
    return json({ error: "设备标识不正确。" }, 400);
  }
  const now = Date.now();
  await env.DB.prepare(
    `INSERT INTO device_activity (device_id, first_seen, last_seen, launches)
     VALUES (?1, ?2, ?2, 1)
     ON CONFLICT(device_id) DO UPDATE SET
       last_seen = excluded.last_seen,
       launches = launches + 1`
  ).bind(deviceId, now).run();
  return json({ ok: true });
}

function isAdmin(request, env) {
  const expected = String(env.ADMIN_TOKEN || "").trim();
  const supplied = String(request.headers.get("X-Admin-Token") || "").trim();
  return Boolean(expected && supplied && constantTimeEqual(expected, supplied));
}

async function adminOverview(env) {
  const now = Date.now();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

  const accounts = await env.DB.prepare(
    `SELECT
       COUNT(*) AS total,
       COALESCE(SUM(CASE WHEN updated_at >= ?1 THEN 1 ELSE 0 END), 0) AS active7d,
       COALESCE(SUM(CASE WHEN updated_at >= ?2 THEN 1 ELSE 0 END), 0) AS active30d
     FROM user_states`
  ).bind(sevenDaysAgo, thirtyDaysAgo).first();
  const registrations = await env.DB.prepare(
    `SELECT
       COUNT(*) AS total,
       COALESCE(SUM(CASE WHEN created_at >= ?1 THEN 1 ELSE 0 END), 0) AS new7d
     FROM users`
  ).bind(sevenDaysAgo).first();
  const devices = await env.DB.prepare(
    `SELECT
       COUNT(*) AS total,
       COALESCE(SUM(CASE WHEN last_seen >= ?1 THEN 1 ELSE 0 END), 0) AS active7d,
       COALESCE(SUM(launches), 0) AS launches
     FROM device_activity`
  ).bind(sevenDaysAgo).first();

  let answered = 0;
  let correct = 0;
  let wrong = 0;
  try {
    const statRow = await env.DB.prepare(
      `SELECT
         COALESCE(SUM(CAST(json_extract(item.value, '$.answered') AS INTEGER)), 0) AS answered,
         COALESCE(SUM(CAST(json_extract(item.value, '$.correct') AS INTEGER)), 0) AS correct
       FROM user_states AS state, json_each(state.state_json, '$.statsByDevice') AS item`
    ).first();
    answered = Number(statRow?.answered || 0);
    correct = Number(statRow?.correct || 0);
    const wrongRow = await env.DB.prepare(
      `SELECT COUNT(*) AS count
       FROM user_states AS state, json_each(state.state_json, '$.wrong') AS item`
    ).first();
    wrong = Number(wrongRow?.count || 0);
  } catch {
    const rows = await env.DB.prepare("SELECT state_json FROM user_states").all();
    for (const row of rows.results || []) {
      try {
        const state = JSON.parse(row.state_json || "{}");
        const stats = aggregateStateStats(state);
        answered += stats.answered;
        correct += stats.correct;
        wrong += Object.keys(state.wrong || {}).length;
      } catch {}
    }
  }

  return json({
    accounts: Number(accounts?.total || registrations?.total || 0),
    activeAccounts7d: Number(accounts?.active7d || 0),
    activeAccounts30d: Number(accounts?.active30d || 0),
    newAccounts7d: Number(registrations?.new7d || 0),
    devices: Number(devices?.total || 0),
    activeDevices7d: Number(devices?.active7d || 0),
    launches: Number(devices?.launches || 0),
    answered,
    correct,
    wrong,
    generatedAt: now
  });
}

async function adminUsers(env) {
  const rows = await env.DB.prepare(
    `SELECT users.id, users.login, users.created_at,
            states.updated_at, states.version, states.state_json
     FROM users
     LEFT JOIN user_states AS states ON states.user_id = users.id
     ORDER BY COALESCE(states.updated_at, users.created_at) DESC
     LIMIT 500`
  ).all();

  const users = [];
  for (const row of rows.results || []) {
    let state = {};
    try {
      state = JSON.parse(row.state_json || "{}");
    } catch {}
    const stats = aggregateStateStats(state);
    users.push({
      id: row.id,
      login: row.login,
      createdAt: row.created_at,
      lastActiveAt: row.updated_at || row.created_at,
      answered: stats.answered,
      correct: stats.correct,
      accuracy: stats.answered ? Math.round((stats.correct / stats.answered) * 100) : 0,
      devices: stats.devices,
      wrongCount: Object.keys(state.wrong || {}).length,
      historyCount: Array.isArray(state.history) ? state.history.length : 0
    });
  }
  return json({ users });
}

async function adminUserDetail(env, userId) {
  const row = await env.DB.prepare(
    `SELECT users.id, users.login, users.created_at,
            states.updated_at, states.version, states.state_json
     FROM users
     LEFT JOIN user_states AS states ON states.user_id = users.id
     WHERE users.id = ?1`
  ).bind(userId).first();
  if (!row) return json({ error: "账号不存在。" }, 404);

  let state = {};
  try {
    state = JSON.parse(row.state_json || "{}");
  } catch {}
  const stats = aggregateStateStats(state);
  return json({
    user: {
      id: row.id,
      login: row.login,
      createdAt: row.created_at,
      lastActiveAt: row.updated_at || row.created_at,
      answered: stats.answered,
      correct: stats.correct,
      accuracy: stats.answered ? Math.round((stats.correct / stats.answered) * 100) : 0,
      devices: stats.devices
    },
    wrong: state.wrong || {},
    history: Array.isArray(state.history) ? state.history.slice(0, 30) : []
  });
}

async function handleRequest(request, env) {
  const url = new URL(request.url);
  if (request.method === "OPTIONS") return new Response(null, { status: 204 });
  if (url.pathname === "/" || url.pathname === "/health") {
    return json({ ok: true, service: "shangan-quiz-api" });
  }

  if (url.pathname === "/api/register" && request.method === "POST") return register(request, env);
  if (url.pathname === "/api/login" && request.method === "POST") return login(request, env);
  if (url.pathname === "/api/analytics/heartbeat" && request.method === "POST") {
    return heartbeat(request, env);
  }

  if (url.pathname.startsWith("/api/admin/")) {
    if (!isAdmin(request, env)) return json({ error: "管理员密钥不正确。" }, 401);
    if (url.pathname === "/api/admin/overview" && request.method === "GET") {
      return adminOverview(env);
    }
    if (url.pathname === "/api/admin/users" && request.method === "GET") {
      return adminUsers(env);
    }
    const userMatch = url.pathname.match(/^\/api\/admin\/users\/([a-zA-Z0-9-]+)$/);
    if (userMatch && request.method === "GET") {
      return adminUserDetail(env, userMatch[1]);
    }
  }

  if (url.pathname === "/api/me" && request.method === "GET") {
    const user = await requireUser(request, env);
    if (!user) return json({ error: "请先登录。" }, 401);
    return json({ user: { id: user.sub, login: user.login } });
  }

  if (url.pathname === "/api/state" && request.method === "GET") {
    const user = await requireUser(request, env);
    if (!user) return json({ error: "请先登录。" }, 401);
    return getState(request, env, user);
  }

  if (url.pathname === "/api/state" && request.method === "PUT") {
    const user = await requireUser(request, env);
    if (!user) return json({ error: "请先登录。" }, 401);
    return putState(request, env, user);
  }

  return json({ error: "Not found" }, 404);
}

export default {
  async fetch(request, env) {
    try {
      return withCors(await handleRequest(request, env), request, env);
    } catch (error) {
      console.error("Unhandled API error", error);
      return withCors(json({ error: "服务器暂时不可用，请稍后再试。" }, 500), request, env);
    }
  }
};
