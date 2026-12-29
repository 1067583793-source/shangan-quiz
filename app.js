const STORAGE_KEY = "shangan-quiz-v2";
const AUTH_STORAGE_KEY = "shangan-quiz-auth-v1";
const MAX_ACTIVE_SESSIONS = 5;

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-7h6v7"/>',
  shuffle:
    '<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.97a4 4 0 0 0 3.3-1.74l7.46-10.52A4 4 0 0 1 18.03 4H22"/><path d="M2 6h1.97a4 4 0 0 1 3.3 1.74l.7.98"/><path d="m14.7 15.28.7.98A4 4 0 0 0 18.7 18H22"/>',
  layers:
    '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
  notebookPen:
    '<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/><path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><path d="M21.4 6.6a2.1 2.1 0 0 0-3-3L10 12l-1 4 4-1 8.4-8.4Z"/>',
  fileCheck:
    '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="m9 15 2 2 4-4"/>',
  chart:
    '<path d="M3 3v18h18"/><path d="M7 16v-4"/><path d="M12 16V8"/><path d="M17 16V5"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  check: '<path d="m20 6-11 11-5-5"/>',
  trash:
    '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 15H6L5 6"/><path d="M10 11v5"/><path d="M14 11v5"/>',
  rotateCcw:
    '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  lightbulb:
    '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M8.5 14.5A7 7 0 1 1 15.5 14.5c-.9.7-1.5 1.6-1.5 2.5h-4c0-.9-.6-1.8-1.5-2.5Z"/>',
  flag: '<path d="M5 22V4"/><path d="M5 5c5-3 9 3 14 0v10c-5 3-9-3-14 0"/>',
  bookOpen:
    '<path d="M2 4h7a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2Z"/><path d="M22 4h-7a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h8Z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.3 2.3 4.7-5"/>',
  xCircle: '<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  listChecks:
    '<path d="m3 7 2 2 4-4"/><path d="m3 17 2 2 4-4"/><path d="M13 7h8"/><path d="M13 17h8"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4Z"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M9 2h6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  housePlus: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h5"/><path d="M19 14v7"/><path d="M15.5 17.5h7"/>'
  ,
  user: '<path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="5"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9Z"/>',
  logOut: '<path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M21 19V5a2 2 0 0 0-2-2h-6"/>'
};

function icon(name, size = "") {
  return `<svg class="icon ${size}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.bookOpen}</svg>`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function cleanExplanation(text, answer) {
  let result = String(text || "")
    .replaceAll("*打师六", "")
    .replaceAll('*打开粉"师', "");
  const answerText = [...(answer || [])].sort().join("");
  const conclusion = /(?:正确答案(?:为|是)|答案(?:为|是|选)|本题(?:应)?选|应(?:该)?选|故(?:本题)?选|因此(?:本题)?选|所以(?:本题)?选|故选)/g;
  const matches = [...result.matchAll(conclusion)];
  if (answerText && matches.length) {
    const last = matches[matches.length - 1];
    result = `${result.slice(0, last.index + last[0].length)}${answerText}。`;
  }
  return result
    .replace(/([A-Da-d]{1,4})[Oo](?=[^A-Za-z]|$)/g, (_, letters) => letters.toUpperCase())
    .replace(/(?:基础篇|拓展篇|单项选择题|多项选择题|判断题)[。.\s]*$/g, "")
    .trim();
}

function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function defaultStore() {
  return {
    deviceId: crypto.randomUUID ? crypto.randomUUID() : `dev-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    stats: {
      answered: 0,
      correct: 0,
      days: {},
      banks: {},
      updatedAt: 0
    },
    peerDeviceStats: {},
    wrong: {},
    wrongTombstones: {},
    history: [],
    activeSessions: [],
    sessionTombstones: {},
    currentSession: null,
    currentSessionUpdatedAt: 0,
    lastHeartbeatAt: 0
  };
}

function loadStore() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!parsed || typeof parsed !== "object") return defaultStore();
    const parsedSessions = Array.isArray(parsed.activeSessions) ? parsed.activeSessions : [];
    const migratedSessions = parsedSessions.length
      ? parsedSessions
      : parsed.currentSession?.id
        ? [parsed.currentSession]
        : [];
    const activeSessions = migratedSessions
      .filter((session) => session?.id && Array.isArray(session.questions) && session.questions.length)
      .map((session) => ({
        ...session,
        updatedAt: session.updatedAt || parsed.currentSessionUpdatedAt || 0
      }))
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
      .slice(0, MAX_ACTIVE_SESSIONS);
    const latestSession = activeSessions[0] || null;
    return {
      ...defaultStore(),
      ...parsed,
      deviceId: parsed.deviceId || defaultStore().deviceId,
      stats: { ...defaultStore().stats, ...(parsed.stats || {}) },
      peerDeviceStats: parsed.peerDeviceStats || {},
      wrong: parsed.wrong || {},
      wrongTombstones: parsed.wrongTombstones || {},
      history: Array.isArray(parsed.history) ? parsed.history : [],
      activeSessions,
      sessionTombstones: parsed.sessionTombstones || {},
      currentSession: latestSession,
      currentSessionUpdatedAt: latestSession?.updatedAt || parsed.currentSessionUpdatedAt || 0,
      lastHeartbeatAt: parsed.lastHeartbeatAt || 0
    };
  } catch {
    return defaultStore();
  }
}

let store = loadStore();

function saveStore() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    showToast("本地存储空间不足，本次进度可能无法长期保存");
  }
}

function loadAuth() {
  try {
    const parsed = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || "null");
    return parsed?.token && parsed?.user ? parsed : null;
  } catch {
    return null;
  }
}

function saveAuth() {
  try {
    if (state.auth?.token) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state.auth));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {}
}

const state = {
  catalog: null,
  chapterCache: new Map(),
  chapterRequests: new Map(),
  randomPackCache: new Map(),
  randomPackRequests: new Map(),
  cloudConfig: { apiBase: "", enabled: false },
  auth: loadAuth(),
  authMode: "login",
  sync: {
    status: "local",
    lastSyncAt: 0,
    error: "",
    syncing: false,
    timer: null,
    idleHandle: null,
    promise: null
  },
  view: "home",
  overlay: null,
  setup: {
    randomBank: "all",
    count: 20,
    moduleBank: "sx3600",
    moduleId: null,
    paperSize: 20,
    ratio: "focus"
  },
  session: null,
  result: null,
  wrongFilter: "all",
  wrongLimit: 30,
  wrongDetailId: null,
  multiSelected: [],
  loading: false
};

function emptyStats() {
  return { answered: 0, correct: 0, days: {}, banks: {}, updatedAt: 0 };
}

function mergeStats(left, right) {
  const a = left || emptyStats();
  const b = right || emptyStats();
  return (b.updatedAt || 0) > (a.updatedAt || 0) ? b : a;
}

function latestActiveTimestamp() {
  return Math.max(
    store.currentSessionUpdatedAt || 0,
    ...(store.activeSessions || []).map((session) => session.updatedAt || 0)
  );
}

function mergeActiveSessionSet(
  sessionSources,
  tombstoneSources,
  liveSession = null
) {
  const sessionById = new Map();
  for (const source of sessionSources) {
    for (const session of source || []) {
      if (!session?.id || !Array.isArray(session.questions) || !session.questions.length) continue;
      const existing = sessionById.get(session.id);
      if (!existing || (session.updatedAt || 0) >= (existing.updatedAt || 0)) {
        sessionById.set(session.id, session);
      }
    }
  }
  if (liveSession?.id) {
    const existing = sessionById.get(liveSession.id);
    if (!existing || (liveSession.updatedAt || 0) >= (existing.updatedAt || 0)) {
      sessionById.set(liveSession.id, liveSession);
    }
  }

  const sessionTombstones = {};
  for (const source of tombstoneSources) {
    for (const [id, timestamp] of Object.entries(source || {})) {
      sessionTombstones[id] = Math.max(sessionTombstones[id] || 0, timestamp || 0);
    }
  }
  for (const [id, timestamp] of Object.entries(sessionTombstones)) {
    const session = sessionById.get(id);
    if (session && (session.updatedAt || 0) <= timestamp) sessionById.delete(id);
  }

  const sorted = [...sessionById.values()].sort(
    (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)
  );
  const dropped = sorted.slice(MAX_ACTIVE_SESSIONS);
  const now = Date.now();
  for (const session of dropped) {
    sessionTombstones[session.id] = Math.max(sessionTombstones[session.id] || 0, now);
  }
  const activeSessions = sorted.slice(0, MAX_ACTIVE_SESSIONS);
  return { activeSessions, sessionTombstones };
}

function upsertActiveSession(session) {
  const now = Date.now();
  session.updatedAt = now;
  const merged = mergeActiveSessionSet(
    [[session, ...(store.activeSessions || [])]],
    [store.sessionTombstones || {}]
  );
  store.activeSessions = merged.activeSessions;
  store.sessionTombstones = merged.sessionTombstones;
  store.currentSession = session;
  store.currentSessionUpdatedAt = now;
}

function aggregateStats() {
  const result = { answered: 0, correct: 0, days: {}, banks: {} };
  const devices = { ...store.peerDeviceStats, [store.deviceId]: store.stats };
  for (const deviceStats of Object.values(devices)) {
    result.answered += deviceStats?.answered || 0;
    result.correct += deviceStats?.correct || 0;
    for (const [day, value] of Object.entries(deviceStats?.days || {})) {
      if (!result.days[day]) result.days[day] = { answered: 0, correct: 0 };
      result.days[day].answered += value.answered || 0;
      result.days[day].correct += value.correct || 0;
    }
    for (const [bankId, value] of Object.entries(deviceStats?.banks || {})) {
      if (!result.banks[bankId]) result.banks[bankId] = { answered: 0, correct: 0 };
      result.banks[bankId].answered += value.answered || 0;
      result.banks[bankId].correct += value.correct || 0;
    }
  }
  return result;
}

function buildSyncState() {
  return {
    schema: 2,
    deviceId: store.deviceId,
    statsByDevice: {
      ...structuredClone(store.peerDeviceStats || {}),
      [store.deviceId]: structuredClone(store.stats)
    },
    wrong: structuredClone(store.wrong || {}),
    wrongTombstones: structuredClone(store.wrongTombstones || {}),
    history: structuredClone(store.history || []),
    activeSessions: structuredClone(store.activeSessions || []),
    sessionTombstones: structuredClone(store.sessionTombstones || {}),
    currentSession: structuredClone(store.currentSession || null),
    currentSessionUpdatedAt: store.currentSessionUpdatedAt || 0,
    updatedAt: Date.now()
  };
}

function mergeSyncStates(localState, remoteState) {
  const local = localState || {};
  const remote = remoteState || {};
  const statsByDevice = {};
  for (const source of [remote.statsByDevice || {}, local.statsByDevice || {}]) {
    for (const [deviceId, stats] of Object.entries(source)) {
      statsByDevice[deviceId] = mergeStats(statsByDevice[deviceId], stats);
    }
  }

  const wrong = {};
  for (const source of [remote.wrong || {}, local.wrong || {}]) {
    for (const [id, entry] of Object.entries(source)) {
      if (!wrong[id] || (entry.lastAt || 0) > (wrong[id].lastAt || 0)) {
        wrong[id] = entry;
      }
    }
  }

  const wrongTombstones = {};
  for (const source of [remote.wrongTombstones || {}, local.wrongTombstones || {}]) {
    for (const [id, timestamp] of Object.entries(source)) {
      wrongTombstones[id] = Math.max(wrongTombstones[id] || 0, timestamp || 0);
    }
  }
  for (const [id, timestamp] of Object.entries(wrongTombstones)) {
    if (wrong[id] && (wrong[id].lastAt || 0) <= timestamp) delete wrong[id];
  }

  const historyById = new Map();
  for (const item of [...(remote.history || []), ...(local.history || [])]) {
    if (item?.id) historyById.set(item.id, item);
  }
  const history = [...historyById.values()].sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 40);

  const withLegacySession = (state) => {
    const sessions = [...(state.activeSessions || [])];
    if (
      state.currentSession?.id &&
      !sessions.some((session) => session.id === state.currentSession.id)
    ) {
      sessions.push({
        ...state.currentSession,
        updatedAt:
          state.currentSession.updatedAt ||
          state.currentSessionUpdatedAt ||
          0
      });
    }
    return sessions;
  };
  const mergedSessions = mergeActiveSessionSet(
    [withLegacySession(remote), withLegacySession(local)],
    [remote.sessionTombstones, local.sessionTombstones]
  );
  const latestSession = mergedSessions.activeSessions[0] || null;
  return {
    schema: 2,
    statsByDevice,
    wrong,
    wrongTombstones,
    history,
    activeSessions: mergedSessions.activeSessions,
    sessionTombstones: mergedSessions.sessionTombstones,
    currentSession: latestSession,
    currentSessionUpdatedAt:
      latestSession?.updatedAt ||
      Math.max(local.currentSessionUpdatedAt || 0, remote.currentSessionUpdatedAt || 0),
    updatedAt: Math.max(local.updatedAt || 0, remote.updatedAt || 0)
  };
}

function applyCloudState(syncData) {
  if (!syncData || typeof syncData !== "object") return;
  const statsByDevice = syncData.statsByDevice || {};
  if (statsByDevice[store.deviceId]) {
    store.stats = { ...emptyStats(), ...statsByDevice[store.deviceId] };
  }
  store.peerDeviceStats = {};
  for (const [deviceId, stats] of Object.entries(statsByDevice)) {
    if (deviceId !== store.deviceId) store.peerDeviceStats[deviceId] = stats;
  }
  store.wrong = syncData.wrong || {};
  store.wrongTombstones = syncData.wrongTombstones || {};
  store.history = Array.isArray(syncData.history) ? syncData.history : [];
  const liveSession = state.view === "practice" ? state.session : null;
  const mergedSessions = mergeActiveSessionSet(
    [syncData.activeSessions, store.activeSessions || []],
    [syncData.sessionTombstones, store.sessionTombstones || {}],
    liveSession
  );
  store.activeSessions = mergedSessions.activeSessions;
  store.sessionTombstones = mergedSessions.sessionTombstones;
  if (state.view === "practice" && liveSession) {
    store.currentSession = liveSession;
    store.currentSessionUpdatedAt = liveSession.updatedAt || Date.now();
    state.session = liveSession;
  } else {
    store.currentSession = store.activeSessions[0] || null;
    store.currentSessionUpdatedAt = store.currentSession?.updatedAt || Date.now();
    state.session = null;
  }
  saveStore();
}

async function loadCloudConfig() {
  try {
    const response = await fetch("./data/cloud.json", { cache: "no-cache" });
    if (!response.ok) return;
    const config = await response.json();
    state.cloudConfig = {
      apiBase: String(config.apiBase || "").replace(/\/+$/, ""),
      enabled: Boolean(config.enabled && config.apiBase)
    };
  } catch {
    state.cloudConfig = { apiBase: "", enabled: false };
  }
}

async function cloudRequest(path, options = {}) {
  if (!state.cloudConfig.apiBase) throw new Error("云同步服务尚未配置");
  const headers = { ...(options.headers || {}) };
  if (state.auth?.token) headers.Authorization = `Bearer ${state.auth.token}`;
  if (options.body) headers["Content-Type"] = "application/json";
  const response = await fetch(`${state.cloudConfig.apiBase}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  let data = {};
  try {
    data = await response.json();
  } catch {}
  if (!response.ok) {
    const error = new Error(data?.error || `请求失败 (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

function refreshSyncUi() {
  if (state.overlay === "account") {
    renderOverlay();
  } else if (state.view !== "practice" && state.view !== "result") {
    render();
  }
}

async function syncNow({ silent = false } = {}) {
  if (!state.auth?.token || !state.cloudConfig.apiBase) {
    state.sync.status = "local";
    return false;
  }
  if (state.sync.syncing && state.sync.promise) return state.sync.promise;

  clearTimeout(state.sync.timer);
  state.sync.timer = null;
  if (state.sync.idleHandle != null && "cancelIdleCallback" in window) {
    window.cancelIdleCallback(state.sync.idleHandle);
    state.sync.idleHandle = null;
  }
  state.sync.syncing = true;
  state.sync.status = "syncing";
  state.sync.error = "";
  state.sync.promise = (async () => {
    try {
      let merged = buildSyncState();
      for (let attempt = 0; attempt < 4; attempt += 1) {
        const remote = await cloudRequest("/api/state", { method: "GET" });
        merged = mergeSyncStates(merged, remote.state);
        try {
          await cloudRequest("/api/state", {
            method: "PUT",
            body: { state: merged, baseVersion: remote.version }
          });
          break;
        } catch (error) {
          if (error.status !== 409 || !error.data?.current) throw error;
          merged = mergeSyncStates(merged, error.data.current.state);
          if (attempt === 3) throw new Error("同步冲突较多，请稍后重试");
        }
      }
      const mergedSessionUpdatedAt = merged.currentSessionUpdatedAt || 0;
      applyCloudState(merged);
      if (latestActiveTimestamp() > mergedSessionUpdatedAt) {
        scheduleCloudSync();
      }
      state.sync.status = "synced";
      state.sync.lastSyncAt = Date.now();
      state.sync.error = "";
      if (!silent) showToast("云端同步完成");
      refreshSyncUi();
      return true;
    } catch (error) {
      if (error.status === 401) {
        state.auth = null;
        saveAuth();
        state.sync.status = "error";
        state.sync.error = "登录已失效，请重新登录";
        if (!silent) showToast("登录已失效，请重新登录");
      } else {
        state.sync.status = navigator.onLine === false ? "offline" : "error";
        state.sync.error = error?.message || "同步失败";
        if (!silent) showToast(state.sync.error);
      }
      refreshSyncUi();
      return false;
    } finally {
      state.sync.syncing = false;
      state.sync.promise = null;
    }
  })();
  return state.sync.promise;
}

function scheduleCloudSync() {
  if (!state.auth?.token || !state.cloudConfig.apiBase) return;
  clearTimeout(state.sync.timer);
  if (state.sync.idleHandle != null && "cancelIdleCallback" in window) {
    window.cancelIdleCallback(state.sync.idleHandle);
    state.sync.idleHandle = null;
  }
  state.sync.timer = setTimeout(() => {
    state.sync.timer = null;
    const run = () => {
      state.sync.idleHandle = null;
      syncNow({ silent: true });
    };
    if ("requestIdleCallback" in window) {
      state.sync.idleHandle = window.requestIdleCallback(run, { timeout: 3500 });
    } else {
      run();
    }
  }, 2600);
}

async function sendHeartbeat() {
  if (!state.cloudConfig.apiBase) return;
  if (Date.now() - (store.lastHeartbeatAt || 0) < 6 * 60 * 60 * 1000) return;
  try {
    await cloudRequest("/api/analytics/heartbeat", {
      method: "POST",
      body: { deviceId: store.deviceId }
    });
    store.lastHeartbeatAt = Date.now();
    saveStore();
  } catch {}
}

async function authenticateAccount(mode, login, password) {
  if (!state.cloudConfig.apiBase) throw new Error("云同步服务尚未配置");
  const endpoint = mode === "register" ? "/api/register" : "/api/login";
  const result = await cloudRequest(endpoint, {
    method: "POST",
    body: { login, password }
  });
  state.auth = { token: result.token, user: result.user };
  saveAuth();
  state.sync.status = "syncing";
  await syncNow({ silent: true });
}

async function logoutAccount() {
  if (state.auth?.token) await syncNow({ silent: true });
  state.auth = null;
  saveAuth();
  store = defaultStore();
  saveStore();
  state.session = null;
  state.result = null;
  state.sync.status = "local";
  state.sync.lastSyncAt = 0;
  state.sync.error = "";
  state.view = "home";
  state.overlay = null;
  render();
}

function findBank(bankId) {
  return state.catalog?.banks.find((bank) => bank.id === bankId);
}

function allChapters(bank) {
  return bank.parts.flatMap((part) => part.chapters.map((chapter) => ({ ...chapter, part: part.name })));
}

function findChapter(bankId, chapterId) {
  const bank = findBank(bankId);
  if (!bank) return null;
  return allChapters(bank).find((chapter) => chapter.id === chapterId) || null;
}

async function loadCatalog() {
  if (state.catalog) return state.catalog;
  const response = await fetch("./data/catalog.json", { cache: "no-cache" });
  if (!response.ok) throw new Error("题库目录加载失败");
  state.catalog = await response.json();
  if (!findBank(state.setup.moduleBank)) {
    state.setup.moduleBank = state.catalog.banks[0]?.id || "sx3600";
  }
  return state.catalog;
}

async function loadChapter(bankId, chapterId) {
  const cacheKey = `${bankId}:${chapterId}`;
  if (state.chapterCache.has(cacheKey)) return state.chapterCache.get(cacheKey);
  if (state.chapterRequests.has(cacheKey)) return state.chapterRequests.get(cacheKey);
  const chapter = findChapter(bankId, chapterId);
  if (!chapter) return [];
  const request = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(`./${chapter.file}`, { signal: controller.signal });
      if (!response.ok) throw new Error(`章节题库加载失败：${chapter.name}`);
      const questions = (await response.json()).filter((question) => question.answer?.length);
      state.chapterCache.set(cacheKey, questions);
      return questions;
    } catch (error) {
      if (error?.name === "AbortError") {
        throw new Error(`加载「${chapter.name}」超时，请检查网络后重试`);
      }
      throw error;
    } finally {
      clearTimeout(timeout);
      state.chapterRequests.delete(cacheKey);
    }
  })();
  state.chapterRequests.set(cacheKey, request);
  return request;
}

async function loadChapters(bankId, chapterIds) {
  const uniqueIds = [...new Set(chapterIds)];
  const groups = await Promise.all(uniqueIds.map((chapterId) => loadChapter(bankId, chapterId)));
  return groups.flat();
}

async function loadRandomPack(bankId, packIndex) {
  const cacheKey = `${bankId}:${packIndex}`;
  if (state.randomPackCache.has(cacheKey)) return state.randomPackCache.get(cacheKey);
  if (state.randomPackRequests.has(cacheKey)) return state.randomPackRequests.get(cacheKey);
  const request = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      const file = `./data/${bankId}/random/r${String(packIndex).padStart(3, "0")}.json`;
      const response = await fetch(file, { signal: controller.signal });
      if (!response.ok) throw new Error("随机题包加载失败");
      const questions = (await response.json()).filter((question) => question.answer?.length);
      state.randomPackCache.set(cacheKey, questions);
      return questions;
    } catch (error) {
      if (error?.name === "AbortError") {
        throw new Error("随机题包加载超时，请检查网络后重试");
      }
      throw error;
    } finally {
      clearTimeout(timeout);
      state.randomPackRequests.delete(cacheKey);
    }
  })();
  state.randomPackRequests.set(cacheKey, request);
  return request;
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function weightedPick(items, weightKey) {
  const total = items.reduce((sum, item) => sum + Math.max(1, item[weightKey] || 1), 0);
  let cursor = Math.random() * total;
  for (const item of items) {
    cursor -= Math.max(1, item[weightKey] || 1);
    if (cursor <= 0) return item;
  }
  return items[items.length - 1];
}

async function sampleFromBank(bankId, count) {
  const bank = findBank(bankId);
  if (!bank) return [];
  if (bank.randomPackCount) {
    const order = shuffle(Array.from({ length: bank.randomPackCount }, (_, index) => index));
    const pool = [];
    for (const packIndex of order) {
      pool.push(...(await loadRandomPack(bankId, packIndex)));
      if (pool.length >= count) break;
    }
    return shuffle(pool).slice(0, Math.min(count, pool.length));
  }
  const remaining = shuffle(allChapters(bank));
  const selected = [];
  let candidateCount = 0;
  const targetCandidates = Math.min(bank.count, count);

  while (remaining.length && candidateCount < targetCandidates) {
    const chapter = weightedPick(remaining, "count");
    remaining.splice(remaining.indexOf(chapter), 1);
    selected.push(chapter);
    candidateCount += chapter.count;
  }

  const questions = await loadChapters(bankId, selected.map((chapter) => chapter.id));
  return shuffle(questions).slice(0, Math.min(count, questions.length));
}

function allocateAcrossBanks(bankIds, count) {
  const banks = bankIds.map(findBank).filter(Boolean);
  const total = banks.reduce((sum, bank) => sum + bank.count, 0) || 1;
  const allocations = banks.map((bank) => ({
    bankId: bank.id,
    exact: (count * bank.count) / total,
    count: Math.floor((count * bank.count) / total)
  }));
  let remainder = count - allocations.reduce((sum, item) => sum + item.count, 0);
  for (let i = 0; remainder > 0 && i < 20; i += 1) {
    const target = [...allocations].sort((a, b) => (b.exact % 1) - (a.exact % 1))[i % allocations.length];
    target.count += 1;
    remainder -= 1;
  }
  return allocations.filter((item) => item.count > 0);
}

async function makeRandomSession(bankChoice, count) {
  const bankIds = bankChoice === "all" ? state.catalog.banks.map((bank) => bank.id) : [bankChoice];
  const allocations = bankChoice === "all" ? allocateAcrossBanks(bankIds, count) : [{ bankId: bankChoice, count }];
  const groups = await Promise.all(allocations.map((item) => sampleFromBank(item.bankId, item.count)));
  const questions = shuffle(groups.flat()).slice(0, count);
  if (!questions.length) throw new Error("没有可用题目");
  const title = bankChoice === "all" ? "三库随机练习" : `${findBank(bankChoice).shortName}随机练习`;
  return createSession(questions, {
    mode: "random",
    title,
    subtitle: `${questions.length} 题 · 即时反馈`
  });
}

async function makeModuleSession(bankId, chapterId, count = 20) {
  const chapter = findChapter(bankId, chapterId);
  if (!chapter) throw new Error("请选择一个模块");
  const questions = await loadChapter(bankId, chapterId);
  const chosen = shuffle(questions).slice(0, Math.min(count, questions.length));
  if (!chosen.length) throw new Error("该模块暂无可用题目");
  return createSession(chosen, {
    mode: "module",
    title: chapter.name,
    subtitle: `${chapter.part} · ${chosen.length} 题`
  });
}

async function makeWrongPaper(size, ratio) {
  const activeWrong = shuffle(Object.values(store.wrong));
  if (!activeWrong.length) throw new Error("错题本还是空的，先做几道题吧");

  const wrongRatio = ratio === "half" ? 0.5 : ratio === "only" ? 1 : 0.7;
  const targetWrong = Math.min(activeWrong.length, Math.max(1, Math.round(size * wrongRatio)));
  const targetRelated = ratio === "only" ? 0 : Math.max(0, size - targetWrong);
  const chosenWrong = activeWrong.slice(0, targetWrong);

  let related = [];
  if (targetRelated > 0) {
    const grouped = new Map();
    for (const question of chosenWrong) {
      const key = `${question.bankId}:${question.chapterId}`;
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push(question);
    }
    const activeIds = new Set(Object.keys(store.wrong));
    const chapterLoads = [];
    for (const key of grouped.keys()) {
      const [bankId, chapterId] = key.split(":");
      chapterLoads.push(loadChapter(bankId, chapterId));
    }
    const loaded = (await Promise.all(chapterLoads)).flat();
    related = shuffle([...new Map(loaded.filter((q) => !activeIds.has(q.id)).map((q) => [q.id, q])).values()]);
  }

  const chosenRelated = related.slice(0, targetRelated);
  let questions = [...chosenWrong, ...chosenRelated];

  if (questions.length < Math.min(size, activeWrong.length + related.length)) {
    const usedIds = new Set(questions.map((q) => q.id));
    const extraWrong = activeWrong.filter((q) => !usedIds.has(q.id));
    questions.push(...extraWrong.slice(0, size - questions.length));
  }

  questions = shuffle([...new Map(questions.map((q) => [q.id, q])).values()]).slice(0, size);
  return createSession(questions, {
    mode: "paper",
    title: "错题专项卷",
    subtitle:
      ratio === "only"
        ? `纯错题 · ${chosenWrong.length} 道`
        : `${chosenWrong.length} 道错题 + ${Math.max(0, questions.length - chosenWrong.length)} 道同类巩固`,
    paperRatio: ratio
  });
}

function createSession(questions, meta) {
  const now = Date.now();
  return {
    id: `s-${now}-${Math.random().toString(16).slice(2, 8)}`,
    ...meta,
    questions,
    index: 0,
    answers: {},
    startedAt: now,
    updatedAt: now
  };
}

function currentQuestion() {
  return state.session?.questions[state.session.index] || null;
}

function currentAnswer() {
  const question = currentQuestion();
  return question ? state.session?.answers[question.id] : null;
}

function questionTypeLabel(type) {
  if (type === "multi") return "多选题";
  if (type === "judge") return "判断题";
  return "单选题";
}

function answerText(keys) {
  return [...(keys || [])].sort().join("、") || "暂无";
}

function sameAnswer(left, right) {
  const a = [...left].sort().join("");
  const b = [...right].sort().join("");
  return a === b;
}

function recordAttempt(question, selected, correct) {
  const now = Date.now();
  const day = todayKey(new Date(now));
  const stats = store.stats;
  stats.answered += 1;
  stats.correct += correct ? 1 : 0;
  if (!stats.days[day]) stats.days[day] = { answered: 0, correct: 0 };
  stats.days[day].answered += 1;
  stats.days[day].correct += correct ? 1 : 0;
  if (!stats.banks[question.bankId]) stats.banks[question.bankId] = { answered: 0, correct: 0 };
  stats.banks[question.bankId].answered += 1;
  stats.banks[question.bankId].correct += correct ? 1 : 0;
  stats.updatedAt = now;

  let removedFromWrong = false;
  if (correct) {
    const existing = store.wrong[question.id];
    if (existing && (state.session.mode === "wrong" || state.session.mode === "paper")) {
      existing.streak = (existing.streak || 0) + 1;
      existing.lastAt = now;
      if (existing.streak >= 2) {
        delete store.wrong[question.id];
        store.wrongTombstones[question.id] = now;
        removedFromWrong = true;
      }
    }
  } else {
    const existing = store.wrong[question.id];
    store.wrong[question.id] = {
      ...question,
      wrongCount: (existing?.wrongCount || 0) + 1,
      streak: 0,
      lastChoice: selected,
      lastAt: now
    };
  }
  return { removedFromWrong };
}

function persistSession() {
  if (!state.session) return;
  upsertActiveSession(state.session);
  saveStore();
  scheduleCloudSync();
}

function submitAnswer(selected) {
  const question = currentQuestion();
  if (!question || currentAnswer()) return;
  const normalized = [...new Set(selected)].filter(Boolean).sort();
  if (!normalized.length) return;
  const correct = sameAnswer(normalized, question.answer);
  state.session.answers[question.id] = {
    selected: normalized,
    correct,
    at: Date.now()
  };
  const outcome = recordAttempt(question, normalized, correct);
  state.multiSelected = [];
  persistSession();
  updatePracticeAfterSubmit(question, state.session.answers[question.id]);
  if (outcome.removedFromWrong) {
    showToast("已连续答对 2 次，这道题已移出错题本");
  }
}

function nextQuestion() {
  if (!state.session) return;
  if (state.session.index < state.session.questions.length - 1) {
    state.session.index += 1;
    state.multiSelected = [];
    persistSession();
    renderPracticeOnly();
  } else {
    finishSession();
  }
}

function finishSession() {
  const session = state.session;
  if (!session) return;
  const answers = Object.values(session.answers);
  const correct = answers.filter((answer) => answer.correct).length;
  const duration = Math.max(1, Math.round((Date.now() - session.startedAt) / 1000));
  const wrongQuestions = session.questions.filter((question) => {
    const answer = session.answers[question.id];
    return answer && !answer.correct;
  });
  state.result = {
    title: session.title,
    mode: session.mode,
    total: session.questions.length,
    answered: answers.length,
    correct,
    duration,
    wrongQuestions,
    questions: session.questions,
    answers: session.answers
  };
  store.history.unshift({
    id: session.id,
    title: session.title,
    mode: session.mode,
    total: session.questions.length,
    correct,
    duration,
    at: Date.now()
  });
  store.history = store.history.slice(0, 40);
  const finishedAt = Date.now();
  store.sessionTombstones[session.id] = finishedAt;
  store.activeSessions = (store.activeSessions || []).filter((item) => item.id !== session.id);
  store.currentSession = store.activeSessions[0] || null;
  store.currentSessionUpdatedAt = finishedAt;
  state.session = null;
  saveStore();
  scheduleCloudSync();
  state.view = "result";
  render();
  window.scrollTo(0, 0);
}

function showToast(message) {
  const root = document.querySelector("#toastRoot");
  if (!root) return;
  const element = document.createElement("div");
  element.className = "toast";
  element.textContent = message;
  root.append(element);
  setTimeout(() => element.remove(), 2800);
}

async function runWithButton(button, task) {
  if (button) {
    button.disabled = true;
    button.dataset.originalText = button.textContent;
    button.textContent = "正在准备…";
  }
  try {
    await task();
  } catch (error) {
    showToast(error?.message || "操作失败，请稍后再试");
  } finally {
    if (button?.isConnected) {
      button.disabled = false;
      button.textContent = button.dataset.originalText || "继续";
    }
  }
}

function statAccuracy(answered, correct) {
  return answered ? Math.round((correct / answered) * 100) : 0;
}

function syncStatusText() {
  const labels = {
    local: "仅本机保存",
    syncing: "正在同步…",
    synced: state.sync.lastSyncAt
      ? `已同步 · ${new Date(state.sync.lastSyncAt).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}`
      : "已连接云端",
    offline: "当前离线，联网后自动同步",
    error: state.sync.error || "同步失败，请重试"
  };
  return labels[state.sync.status] || "仅本机保存";
}

function renderTopbar() {
  const titles = {
    home: "随机、模块与错题专项练习",
    wrong: state.auth ? `已连接账号 ${state.auth.user.login}` : "登录后可在手机和电脑间同步",
    paper: "用错题生成同类巩固卷",
    data: "学习记录与正确率",
    practice: state.session?.title || "练习",
    result: "本次练习结果",
    module: "选择一个章节模块"
  };
  const canGoBack = state.view === "practice" || state.view === "result";
  document.querySelector("#topbar").innerHTML = `
    ${
      canGoBack
        ? `<button class="icon-button" data-action="leave-practice" aria-label="返回">${icon("chevronLeft", "large")}</button>`
        : ""
    }
    <div class="brand">
      <div class="brand-mark">上</div>
      <div class="brand-copy">
        <strong>${escapeHtml(state.view === "practice" ? "正在练习" : "上岸刷题")}</strong>
        <small>${escapeHtml(titles[state.view] || "")}</small>
      </div>
    </div>
    ${
      !canGoBack
        ? `
          <div class="top-actions">
            <button class="icon-button account-button" data-action="open-account" aria-label="账号与同步">
              ${icon(state.auth ? "cloud" : "user", "large")}
              <span class="account-dot ${state.auth ? state.sync.status : "local"}"></span>
            </button>
          </div>
        `
        : ""
    }
  `;
}

function renderBottomNav() {
  const nav = document.querySelector("#bottomNav");
  const hide = state.view === "practice" || state.view === "result";
  nav.classList.toggle("hidden", hide);
  if (hide) return;
  const wrongCount = Object.keys(store.wrong).length;
  const activeMap = {
    home: "home",
    wrong: "wrong",
    paper: "paper",
    data: "data"
  };
  const current = activeMap[state.view] || "home";
  const items = [
    { id: "home", label: "首页", icon: "home" },
    { id: "wrong", label: "错题本", icon: "notebookPen", badge: wrongCount },
    { id: "paper", label: "专项卷", icon: "fileCheck" },
    { id: "data", label: "数据", icon: "chart" }
  ];
  nav.innerHTML = items
    .map(
      (item) => `
        <button class="nav-item ${current === item.id ? "is-active" : ""}" data-action="navigate" data-view="${item.id}">
          ${icon(item.icon)}
          <span>${item.label}${item.badge ? `<span class="nav-badge">${item.badge > 99 ? "99+" : item.badge}</span>` : ""}</span>
        </button>
      `
    )
    .join("");
}

function renderHome() {
  const aggregate = aggregateStats();
  const today = aggregate.days[todayKey()] || { answered: 0, correct: 0 };
  const todayAccuracy = statAccuracy(today.answered, today.correct);
  const overallAccuracy = statAccuracy(aggregate.answered, aggregate.correct);
  const activeSessions = [...(store.activeSessions || [])]
    .filter((session) => session?.questions?.length)
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  return `
    <section class="hero-band">
      <div class="hero-top">
        <div>
          <p class="eyebrow">今日练习</p>
          <h1>${today.answered ? `完成 ${today.answered} 题，继续保持` : "从一道题开始，稳步积累"}</h1>
          <p>${today.answered ? `今日正确率 ${todayAccuracy}% · 累计正确率 ${overallAccuracy}%` : "随机练、按章节练，错题会自动进入专项卷。"}</p>
        </div>
        <div class="hero-stat">
          <strong>${today.answered}</strong>
          <span>今日题量</span>
        </div>
      </div>
      <div class="hero-actions">
        <button class="button ghost-light" data-action="open-setup" data-kind="random">
          ${icon("shuffle", "small")}开始随机练
        </button>
        <button class="button ghost-light" data-action="open-setup" data-kind="module">
          ${icon("layers", "small")}按模块练
        </button>
      </div>
    </section>

    ${
      activeSessions.length
        ? `
          <section class="section resume-section">
            <div class="section-heading">
              <h2>继续做题</h2>
              <span style="color:var(--muted);font-size:12px">${activeSessions.length} / ${MAX_ACTIVE_SESSIONS} 组</span>
            </div>
            <div class="resume-grid">
              ${activeSessions
                .map((session) => {
                  const answeredCount = Object.keys(session.answers || {}).length;
                  const percent = Math.round((answeredCount / session.questions.length) * 100);
                  return `
                    <div class="resume-card">
                      <button class="resume-card-main" data-action="resume-session" data-id="${escapeHtml(session.id)}">
                        <span class="mode-icon">${icon(session.mode === "paper" ? "fileCheck" : session.mode === "module" ? "layers" : "shuffle", "small")}</span>
                        <span class="resume-copy">
                          <strong>${escapeHtml(session.title || "继续练习")}</strong>
                          <span>第 ${session.index + 1} / ${session.questions.length} 题 · 已完成 ${answeredCount} 题</span>
                          <span class="progress-line"><span style="width:${percent}%"></span></span>
                        </span>
                        ${icon("chevronRight", "small")}
                      </button>
                      <button class="resume-card-remove" data-action="drop-session" data-id="${escapeHtml(session.id)}" aria-label="结束这组练习">${icon("x", "small")}</button>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </section>
        `
        : ""
    }

    <section class="section">
      <div class="section-heading"><h2>练习方式</h2></div>
      <div class="mode-grid">
        <button class="mode-card" data-action="open-setup" data-kind="random">
          <span class="mode-icon">${icon("shuffle")}</span>
          <strong>随机练</strong>
          <span>三库混合或指定题库</span>
        </button>
        <button class="mode-card" data-action="open-setup" data-kind="module">
          <span class="mode-icon">${icon("layers")}</span>
          <strong>按模块练</strong>
          <span>按章节筛选薄弱点</span>
        </button>
        <button class="mode-card" data-action="open-setup" data-kind="paper">
          <span class="mode-icon">${icon("fileCheck")}</span>
          <strong>错题专项卷</strong>
          <span>错题搭配同类巩固题</span>
        </button>
      </div>
    </section>

    <section class="section">
      <div class="section-heading">
        <h2>题库</h2>
        <span style="color:var(--muted);font-size:12px">共 ${state.catalog.banks.reduce((sum, bank) => sum + bank.count, 0)} 题</span>
      </div>
      <div class="list-panel">
        ${state.catalog.banks
          .map((bank) => {
            const bankStat = aggregate.banks[bank.id] || { answered: 0, correct: 0 };
            const accuracy = statAccuracy(bankStat.answered, bankStat.correct);
            return `
              <button class="bank-row" data-action="open-setup" data-kind="module" data-bank="${bank.id}">
                <span class="bank-swatch ${bank.id}"></span>
                <span class="row-main">
                  <strong>${escapeHtml(bank.name)}</strong>
                  <span>${bank.parts.length} 个部分 · ${allChapters(bank).length} 个章节 · 已练 ${bankStat.answered} 题</span>
                  <span class="progress-line"><span style="width:${bankStat.answered ? Math.min(100, accuracy || 2) : 0}%"></span></span>
                </span>
                <span class="row-side">
                  <span><strong>${bank.count.toLocaleString()}</strong> 题</span>
                  ${icon("chevronRight", "small")}
                </span>
              </button>
            `;
          })
          .join("")}
      </div>
    </section>
  `;
}

function renderWrong() {
  const entries = Object.values(store.wrong)
    .filter((entry) => state.wrongFilter === "all" || entry.bankId === state.wrongFilter)
    .sort((a, b) => (b.lastAt || 0) - (a.lastAt || 0));
  const shown = entries.slice(0, state.wrongLimit);
  const total = Object.keys(store.wrong).length;
  const chapters = new Set(Object.values(store.wrong).map((entry) => entry.chapterId)).size;
  const solid = Object.values(store.wrong).filter((entry) => (entry.streak || 0) >= 1).length;
  return `
    <section class="page-intro">
      <h1>错题本</h1>
      <p>答错会自动收录；在错题重练或专项卷中连续答对 2 次，自动移出。</p>
    </section>
    <section class="summary-band">
      <div class="summary-metric"><strong>${total}</strong><span>待巩固错题</span></div>
      <div class="summary-metric"><strong>${chapters}</strong><span>涉及章节</span></div>
      <div class="summary-metric"><strong>${solid}</strong><span>已答对 1 次</span></div>
    </section>
    <section class="section">
      <div class="action-strip">
        <span class="mode-icon">${icon("fileCheck")}</span>
        <span class="action-strip-copy">
          <strong>把错题变成一份专项卷</strong>
          <span>按薄弱章节补充同类题，练完再看结果</span>
        </span>
        <button class="button compact" data-action="open-setup" data-kind="paper" ${total ? "" : "disabled"}>生成</button>
      </div>
    </section>
    <section class="section">
      <div class="section-heading"><h2>筛选题库</h2></div>
      <div class="chip-row">
        <button class="chip ${state.wrongFilter === "all" ? "is-active" : ""}" data-action="wrong-filter" data-filter="all">全部</button>
        ${state.catalog.banks
          .map(
            (bank) =>
              `<button class="chip ${state.wrongFilter === bank.id ? "is-active" : ""}" data-action="wrong-filter" data-filter="${bank.id}">${escapeHtml(bank.shortName)}</button>`
          )
          .join("")}
      </div>
    </section>
    ${
      entries.length
        ? `
          <section class="section">
            <div class="list-panel">
              ${shown
                .map((question) => {
                  const bank = findBank(question.bankId);
                  return `
                    <div class="wrong-row is-clickable" data-action="open-wrong" data-id="${question.id}" role="button" tabindex="0">
                      <div class="wrong-main">
                        <p>${escapeHtml(question.stem)}</p>
                        <span>${escapeHtml(bank?.shortName || question.bankId)} · ${escapeHtml(question.chapter)} · 错 ${question.wrongCount || 1} 次 · 点击查看解析并重做</span>
                      </div>
                      <button class="row-remove" data-action="remove-wrong" data-id="${question.id}" aria-label="移出错题本">${icon("trash", "small")}</button>
                    </div>
                  `;
                })
                .join("")}
            </div>
            ${
              entries.length > shown.length
                ? `<button class="button secondary full" style="margin-top:12px" data-action="more-wrong">再显示 ${Math.min(30, entries.length - shown.length)} 道</button>`
                : ""
            }
          </section>
        `
        : `
          <div class="empty-state">
            <div class="empty-icon">${icon("notebookPen", "large")}</div>
            <h2>这里还没有错题</h2>
            <p>开始练习后，做错的题会自动保存；在专项卷里连续答对两次即可移出。</p>
            <button class="button" data-action="open-setup" data-kind="random">${icon("shuffle", "small")}开始练习</button>
          </div>
        `
    }
  `;
}

function renderPaperPage() {
  const wrong = Object.values(store.wrong);
  const chapters = new Set(wrong.map((entry) => entry.chapterId)).size;
  const recentPapers = store.history.filter((item) => item.mode === "paper").slice(0, 5);
  return `
    <section class="page-intro">
      <h1>错题专项卷</h1>
      <p>围绕当前错题所在章节，搭配同类巩固题生成一份可立即作答的练习卷。</p>
    </section>
    <section class="summary-band">
      <div class="summary-metric"><strong>${wrong.length}</strong><span>可用错题</span></div>
      <div class="summary-metric"><strong>${chapters}</strong><span>薄弱章节</span></div>
      <div class="summary-metric"><strong>${recentPapers.length}</strong><span>近期专项卷</span></div>
    </section>
    <section class="section">
      <div class="action-strip">
        <span class="mode-icon">${icon("fileCheck")}</span>
        <span class="action-strip-copy">
          <strong>${wrong.length ? "生成新的专项卷" : "先积累一些错题"}</strong>
          <span>${wrong.length ? "支持纯错题或错题 + 同类题混合" : "完成随机练或章节练后即可生成"}</span>
        </span>
        <button class="button compact" data-action="open-setup" data-kind="paper" ${wrong.length ? "" : "disabled"}>开始</button>
      </div>
    </section>
    <section class="section">
      <div class="section-heading"><h2>组卷方式</h2></div>
      <div class="metric-list">
        <div class="metric-row">
          <span class="mode-icon">${icon("target", "small")}</span>
          <div class="row-main"><strong>错题为主 · 7:3</strong><span>约 70% 原错题，30% 同章节相关题</span></div>
        </div>
        <div class="metric-row">
          <span class="mode-icon">${icon("layers", "small")}</span>
          <div class="row-main"><strong>对半巩固 · 5:5</strong><span>错题与同类新题各占一半，适合查漏补缺</span></div>
        </div>
        <div class="metric-row">
          <span class="mode-icon">${icon("rotateCcw", "small")}</span>
          <div class="row-main"><strong>纯错题重练</strong><span>只练当前错题，连续答对两次自动移出</span></div>
        </div>
      </div>
    </section>
    ${
      recentPapers.length
        ? `
          <section class="section">
            <div class="section-heading"><h2>最近专项卷</h2></div>
            <div class="list-panel">
              ${recentPapers
                .map(
                  (item) => `
                    <div class="history-row">
                      <span class="mode-icon">${icon("fileCheck", "small")}</span>
                      <div class="row-main"><strong>${escapeHtml(item.title)}</strong><span>${new Date(item.at).toLocaleDateString("zh-CN")} · ${item.total} 题</span></div>
                      <div class="row-side"><strong>${statAccuracy(item.total, item.correct)}%</strong></div>
                    </div>
                  `
                )
                .join("")}
            </div>
          </section>
        `
        : ""
    }
  `;
}

function renderData() {
  const aggregate = aggregateStats();
  const days = [];
  const now = new Date();
  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date(now);
    date.setDate(now.getDate() - i);
    const key = todayKey(date);
    const value = aggregate.days[key] || { answered: 0, correct: 0 };
    days.push({
      key,
      label: ["日", "一", "二", "三", "四", "五", "六"][date.getDay()],
      ...value
    });
  }
  const maxCount = Math.max(1, ...days.map((day) => day.answered));
  const accuracy = statAccuracy(aggregate.answered, aggregate.correct);
  const today = days[days.length - 1];
  const recent = store.history.slice(0, 10);
  return `
    <section class="page-intro">
      <h1>学习数据</h1>
      <p>${state.auth ? `已登录 ${escapeHtml(state.auth.user.login)}，学习记录会合并到同一账号。` : "当前记录仅保存在本机；登录账号后可在手机和电脑间共享。"}</p>
    </section>
    <div class="action-strip" style="margin-bottom:14px">
      <span class="mode-icon">${icon(state.auth ? "cloud" : "user", "small")}</span>
      <span class="action-strip-copy">
        <strong>${state.auth ? "云同步已开启" : "开启跨设备同步"}</strong>
        <span>${state.auth ? syncStatusText() : "登录同一个账号，错题与进度自动合并"}</span>
      </span>
      <button class="button compact ${state.auth ? "secondary" : ""}" data-action="open-account">${state.auth ? "管理" : "登录"}</button>
    </div>
    <section class="summary-band">
      <div class="summary-metric"><strong>${aggregate.answered}</strong><span>累计作答</span></div>
      <div class="summary-metric"><strong>${accuracy}%</strong><span>累计正确率</span></div>
      <div class="summary-metric"><strong>${today.answered}</strong><span>今日作答</span></div>
    </section>
    <section class="section">
      <div class="section-heading"><h2>近 7 天题量</h2></div>
      <div class="chart">
        <div class="chart-bars">
          ${days
            .map((day) => {
              const height = day.answered ? Math.max(8, Math.round((day.answered / maxCount) * 94)) : 4;
              return `
                <div class="chart-col" title="${day.key}：${day.answered} 题">
                  <div class="chart-bar" style="height:${height}px;opacity:${day.answered ? 1 : 0.22}"></div>
                  <small>${day.label}</small>
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
    </section>
    <section class="section">
      <div class="section-heading"><h2>各题库表现</h2></div>
      <div class="metric-list">
        ${state.catalog.banks
          .map((bank) => {
            const item = aggregate.banks[bank.id] || { answered: 0, correct: 0 };
            return `
              <div class="metric-row">
                <span class="bank-swatch ${bank.id}" style="height:34px"></span>
                <div class="row-main">
                  <strong>${escapeHtml(bank.shortName)}</strong>
                  <span>已答 ${item.answered} 题 · 正确 ${item.correct} 题</span>
                </div>
                <span class="metric-number">${statAccuracy(item.answered, item.correct)}%</span>
              </div>
            `;
          })
          .join("")}
      </div>
    </section>
    <section class="section">
      <div class="section-heading"><h2>最近练习</h2></div>
      ${
        recent.length
          ? `
            <div class="list-panel">
              ${recent
                .map(
                  (item) => `
                    <div class="history-row">
                      <span class="mode-icon">${icon(item.mode === "paper" ? "fileCheck" : item.mode === "module" ? "layers" : "shuffle", "small")}</span>
                      <div class="row-main">
                        <strong>${escapeHtml(item.title)}</strong>
                        <span>${new Date(item.at).toLocaleString("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })} · ${item.total} 题</span>
                      </div>
                      <div class="row-side"><strong>${statAccuracy(item.total, item.correct)}%</strong></div>
                    </div>
                  `
                )
                .join("")}
            </div>
          `
          : `<div class="action-strip"><div class="row-main"><strong>还没有练习记录</strong><span>完成第一组题后，这里会显示正确率和历史。</span></div></div>`
      }
    </section>
  `;
}

function feedbackPanelHtml(question, answer) {
  const explanation = cleanExplanation(question.explanation, question.answer);
  return `
    <div class="feedback-panel ${answer.correct ? "" : "is-wrong"}">
      <div class="feedback-title">
        ${icon(answer.correct ? "checkCircle" : "xCircle", "small")}
        <span>${answer.correct ? "回答正确" : `回答错误，你选了 ${escapeHtml(answerText(answer.selected))}`}</span>
      </div>
      <div class="feedback-answer">正确答案：${escapeHtml(answerText(question.answer))}${question.type === "multi" ? "（多选题）" : ""}</div>
      <p class="feedback-explanation">${escapeHtml(explanation || "本题解析暂未完整识别，可结合原书页码复核。")}</p>
      <div class="feedback-source">原书第 ${question.page || "—"} 页 · 第 ${question.sourceNo || "—"} 题</div>
    </div>
  `;
}

function updatePracticeAfterSubmit(question, answer) {
  const session = state.session;
  const correctKeys = new Set(question.answer || []);
  const selectedKeys = new Set(answer.selected || []);
  document.querySelectorAll('[data-action="choose-option"]').forEach((button) => {
    const key = button.dataset.key;
    button.disabled = true;
    button.classList.remove("is-selected", "is-correct", "is-wrong");
    if (correctKeys.has(key)) button.classList.add("is-correct");
    else if (selectedKeys.has(key)) button.classList.add("is-wrong");
  });
  document.querySelector('[data-action="submit-multi"]')?.remove();
  document.querySelector(".question-card")?.insertAdjacentHTML("beforeend", feedbackPanelHtml(question, answer));
  const track = document.querySelector(".practice-progress .progress-track span");
  if (track) {
    track.style.width = `${Math.min(100, Math.round(((session.index + 1) / session.questions.length) * 100))}%`;
  }
  const isLast = session.index === session.questions.length - 1;
  const actions = document.querySelector(".practice-actions");
  if (actions) {
    actions.innerHTML = `<button class="button" data-action="next-question">${isLast ? "查看本次结果" : "下一题"} ${icon("arrowRight", "small")}</button>`;
  }
}

function renderPracticeOnly() {
  const view = document.querySelector("#view");
  view.innerHTML = renderPractice();
}

function renderPractice() {
  const session = state.session;
  const question = currentQuestion();
  if (!session || !question) {
    state.view = "home";
    return renderHome();
  }
  const answer = currentAnswer();
  const submitted = Boolean(answer);
  const selected = submitted ? answer.selected : state.multiSelected;
  const progress = Math.round(((session.index + (submitted ? 1 : 0.25)) / session.questions.length) * 100);
  const correctKeys = new Set(question.answer || []);
  const selectedKeys = new Set(selected);
  const bank = findBank(question.bankId);
  const options = question.options?.length
    ? question.options
    : question.type === "judge"
      ? [
          { key: "A", text: "正确" },
          { key: "B", text: "错误" }
        ]
      : [];
  const isLast = session.index === session.questions.length - 1;

  return `
    <div class="practice-wrap">
      <div class="practice-progress">
        <div class="progress-track"><span style="width:${Math.min(100, progress)}%"></span></div>
        <strong>${session.index + 1} / ${session.questions.length}</strong>
      </div>
      <article class="question-card">
        <div class="question-meta">
          <span class="type-pill ${question.type}">${questionTypeLabel(question.type)}</span>
          <span>${escapeHtml(bank?.shortName || "")}</span>
          <span>${escapeHtml(question.chapter || "")}</span>
          ${question.source ? `<span>${escapeHtml(question.source)}</span>` : ""}
        </div>
        <h1 class="question-stem">${escapeHtml(question.stem)}</h1>
        <div class="option-list">
          ${options
            .map((option) => {
              const isSelected = selectedKeys.has(option.key);
              let statusClass = "";
              if (submitted) {
                if (correctKeys.has(option.key)) statusClass = "is-correct";
                else if (selectedKeys.has(option.key)) statusClass = "is-wrong";
              } else if (isSelected) {
                statusClass = "is-selected";
              }
              return `
                <button class="option-button ${statusClass}" data-action="choose-option" data-key="${option.key}" ${submitted ? "disabled" : ""}>
                  <span class="option-key">${escapeHtml(option.key)}</span>
                  <span class="option-text">${escapeHtml(option.text || "（选项文字未识别）")}</span>
                </button>
              `;
            })
            .join("")}
        </div>
        ${
          !submitted && question.type === "multi"
            ? `<button class="button full" style="margin-top:12px" data-action="submit-multi" ${selected.length ? "" : "disabled"}>${icon("check", "small")}确认答案</button>`
            : ""
        }
        ${submitted ? feedbackPanelHtml(question, answer) : ""}
      </article>
      <div class="practice-actions">
        ${
          submitted
            ? `<button class="button" data-action="next-question">${isLast ? "查看本次结果" : "下一题"} ${icon("arrowRight", "small")}</button>`
            : `<button class="button secondary" data-action="leave-practice">暂存并返回</button>`
        }
      </div>
    </div>
  `;
}

function formatDuration(seconds) {
  if (seconds < 60) return `${seconds} 秒`;
  return `${Math.floor(seconds / 60)} 分 ${seconds % 60} 秒`;
}

function renderResult() {
  const result = state.result;
  if (!result) {
    state.view = "home";
    return renderHome();
  }
  const accuracy = statAccuracy(result.answered, result.correct);
  return `
    <section class="result-band">
      <div class="result-mark">${icon(accuracy >= 70 ? "checkCircle" : "target", "large")}</div>
      <h1>${accuracy}% 正确率</h1>
      <p>${escapeHtml(result.title)} · ${formatDuration(result.duration)}</p>
    </section>
    <div class="result-grid">
      <div class="result-tile"><strong>${result.total}</strong><span>总题数</span></div>
      <div class="result-tile"><strong>${result.correct}</strong><span>答对</span></div>
      <div class="result-tile"><strong>${result.wrongQuestions.length}</strong><span>答错</span></div>
    </div>
    <div class="practice-actions">
      ${
        result.wrongQuestions.length
          ? `<button class="button" data-action="retry-result-wrong">${icon("rotateCcw", "small")}重做错题</button>`
          : ""
      }
      <button class="button secondary" data-action="go-home">${icon("home", "small")}返回首页</button>
    </div>
    ${
      result.wrongQuestions.length
        ? `
          <section class="section">
            <div class="section-heading"><h2>本次错题</h2></div>
            <div class="list-panel">
              ${result.wrongQuestions
                .map((question) => {
                  const answer = result.answers[question.id];
                  return `
                    <div class="wrong-row">
                      <div class="wrong-main">
                        <p>${escapeHtml(question.stem)}</p>
                        <span>你的答案 ${escapeHtml(answerText(answer?.selected))} · 正确答案 ${escapeHtml(answerText(question.answer))}</span>
                      </div>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </section>
        `
        : `
          <div class="empty-state">
            <div class="empty-icon">${icon("checkCircle", "large")}</div>
            <h2>这一组全部答对</h2>
            <p>可以换一个章节，或增加题量继续巩固。</p>
          </div>
        `
    }
  `;
}

function renderOverlay() {
  const root = document.querySelector("#overlayRoot");
  if (!state.overlay) {
    root.innerHTML = "";
    document.body.style.overflow = "";
    return;
  }
  document.body.style.overflow = "hidden";
  let title = "";
  let body = "";
  let foot = "";

  if (state.overlay === "random") {
    title = "随机练习";
    body = `
      <div class="form-block">
        <p class="form-label">选择题库</p>
        <div class="chip-row">
          <button class="chip ${state.setup.randomBank === "all" ? "is-active" : ""}" data-action="set-random-bank" data-value="all">三库混合</button>
          ${state.catalog.banks
            .map(
              (bank) =>
                `<button class="chip ${state.setup.randomBank === bank.id ? "is-active" : ""}" data-action="set-random-bank" data-value="${bank.id}">${escapeHtml(bank.shortName)}</button>`
            )
            .join("")}
        </div>
      </div>
      <div class="form-block">
        <p class="form-label">题目数量</p>
        <div class="chip-row">
          ${[10, 20, 30, 50]
            .map(
              (count) =>
                `<button class="chip ${state.setup.count === count ? "is-active" : ""}" data-action="set-count" data-value="${count}">${count} 题</button>`
            )
            .join("")}
        </div>
      </div>
    `;
    foot = `<button class="button full" data-action="start-random">${icon("play", "small")}开始练习</button>`;
  }

  if (state.overlay === "module") {
    title = "按模块练习";
    const bank = findBank(state.setup.moduleBank) || state.catalog.banks[0];
    const chapters = allChapters(bank);
    body = `
      <div class="form-block">
        <p class="form-label">选择题库</p>
        <div class="chip-row">
          ${state.catalog.banks
            .map(
              (item) =>
                `<button class="chip ${item.id === state.setup.moduleBank ? "is-active" : ""}" data-action="set-module-bank" data-value="${item.id}">${escapeHtml(item.shortName)}</button>`
            )
            .join("")}
        </div>
      </div>
      <div class="form-block">
        <p class="form-label">搜索章节</p>
        <input id="moduleSearch" class="search-input" type="search" placeholder="输入章节名称，例如：学习动机" autocomplete="off" />
        <div class="module-list" id="moduleList">
          ${bank.parts
            .map(
              (part) => `
                <div class="part-title">${escapeHtml(part.name)}</div>
                ${part.chapters
                  .map(
                    (chapter) => `
                      <button class="module-row ${state.setup.moduleId === chapter.id ? "is-selected" : ""}" data-action="set-module" data-value="${chapter.id}" data-search="${escapeHtml(`${part.name} ${chapter.name}`.toLowerCase())}">
                        <span class="module-radio"></span>
                        <span class="row-main"><strong>${escapeHtml(chapter.name)}</strong><span>单选 ${chapter.types.single} · 多选 ${chapter.types.multi} · 判断 ${chapter.types.judge}</span></span>
                        <span class="row-side">${chapter.count} 题</span>
                      </button>
                    `
                  )
                  .join("")}
              `
            )
            .join("")}
        </div>
      </div>
    `;
    foot = `<button class="button full" data-action="start-module" ${state.setup.moduleId ? "" : "disabled"}>${icon("play", "small")}开始章节练习</button>`;
  }

  if (state.overlay === "paper") {
    const wrongCount = Object.keys(store.wrong).length;
    title = "生成错题专项卷";
    body = `
      <div class="action-strip">
        <span class="mode-icon">${icon("notebookPen", "small")}</span>
        <span class="action-strip-copy">
          <strong>当前有 ${wrongCount} 道待巩固错题</strong>
          <span>同类巩固题只从错题涉及的章节中抽取</span>
        </span>
      </div>
      <div class="form-block">
        <p class="form-label">试卷题量</p>
        <div class="chip-row">
          ${[15, 20, 30, 50]
            .map(
              (count) =>
                `<button class="chip ${state.setup.paperSize === count ? "is-active" : ""}" data-action="set-paper-size" data-value="${count}">${count} 题</button>`
            )
            .join("")}
        </div>
      </div>
      <div class="form-block">
        <p class="form-label">组卷比例</p>
        <div class="chip-row">
          <button class="chip ${state.setup.ratio === "focus" ? "is-active" : ""}" data-action="set-ratio" data-value="focus">错题为主 7:3</button>
          <button class="chip ${state.setup.ratio === "half" ? "is-active" : ""}" data-action="set-ratio" data-value="half">对半巩固 5:5</button>
          <button class="chip ${state.setup.ratio === "only" ? "is-active" : ""}" data-action="set-ratio" data-value="only">纯错题重练</button>
        </div>
      </div>
    `;
    foot = `<button class="button full" data-action="start-paper" ${wrongCount ? "" : "disabled"}>${icon("fileCheck", "small")}生成并开始</button>`;
  }

  if (state.overlay === "account") {
    if (!state.cloudConfig.apiBase) {
      title = "账号与同步";
      body = `
        <div class="action-strip">
          <span class="mode-icon">${icon("cloud", "small")}</span>
          <span class="action-strip-copy">
            <strong>云同步服务尚未启用</strong>
            <span>当前学习记录仍只保存在这台设备。</span>
          </span>
        </div>
      `;
      foot = `<button class="button full" disabled>等待部署云同步服务</button>`;
    } else if (state.auth) {
      title = "账号与同步";
      body = `
        <div class="account-profile">
          <span class="account-avatar">${icon("user", "large")}</span>
          <div>
            <strong>${escapeHtml(state.auth.user.login)}</strong>
            <span>已登录，手机和电脑使用同一账号即可共享进度</span>
          </div>
        </div>
        <div class="metric-list account-metrics">
          <div class="metric-row">
            <span class="mode-icon">${icon("cloud", "small")}</span>
            <div class="row-main">
              <strong>${escapeHtml(syncStatusText())}</strong>
              <span>错题、正确率、历史与未完成练习会自动合并</span>
            </div>
          </div>
          <div class="metric-row">
            <span class="mode-icon">${icon("notebookPen", "small")}</span>
            <div class="row-main">
              <strong>${Object.keys(store.wrong).length} 道待巩固错题</strong>
              <span>本机与云端会在每次做题后自动同步</span>
            </div>
          </div>
        </div>
        <p class="auth-note">退出账号会清除这台设备上的账号数据，云端数据不会删除。</p>
      `;
      foot = `
        <div class="account-actions">
          <button class="button secondary" data-action="sync-now" ${state.sync.syncing ? "disabled" : ""}>${icon("rotateCcw", "small")}${state.sync.syncing ? "同步中…" : "立即同步"}</button>
          <button class="button danger" data-action="logout-account">${icon("logOut", "small")}退出登录</button>
        </div>
      `;
    } else {
      const isRegister = state.authMode === "register";
      title = isRegister ? "注册同步账号" : "登录同步账号";
      body = `
        <div class="action-strip">
          <span class="mode-icon">${icon("cloud", "small")}</span>
          <span class="action-strip-copy">
            <strong>登录后合并本机与云端数据</strong>
            <span>手机、平板和电脑使用同一个登录名与密码。</span>
          </span>
        </div>
        <div class="auth-form">
          <label>
            <span>登录名</span>
            <input id="authLogin" class="search-input" type="text" maxlength="40" autocomplete="username" placeholder="3-40 位字母、数字、_ . @ -" />
          </label>
          <label>
            <span>密码</span>
            <input id="authPassword" class="search-input" type="password" maxlength="72" autocomplete="${isRegister ? "new-password" : "current-password"}" placeholder="至少 6 位" />
          </label>
          ${
            isRegister
              ? `
                <label>
                  <span>确认密码</span>
                  <input id="authPassword2" class="search-input" type="password" maxlength="72" autocomplete="new-password" placeholder="再输入一次密码" />
                </label>
              `
              : ""
          }
        </div>
        <p class="auth-note">无需邮箱验证码或短信。若忘记密码，当前无法找回云端同步账号。账号数据用于跨设备同步；开发者后台可按账号查看学习记录用于统计和内容维护。</p>
        <button class="link-button auth-switch" data-action="auth-toggle">
          ${isRegister ? "已经有账号？返回登录" : "还没有账号？注册一个"}
        </button>
      `;
      foot = `<button class="button full" data-action="auth-submit">${icon("cloud", "small")}${isRegister ? "注册并开启同步" : "登录并同步"}</button>`;
    }
  }

  if (state.overlay === "wrong-detail") {
    const question = store.wrong[state.wrongDetailId];
    title = "错题详情";
    if (!question) {
      body = `<div class="empty-state"><p>这道错题已不在当前错题本中</p></div>`;
      foot = `<button class="button full secondary" data-action="close-overlay">关闭</button>`;
    } else {
      const correct = new Set(question.answer || []);
      const lastChoice = new Set(question.lastChoice || []);
      const bank = findBank(question.bankId);
      body = `
        <div class="question-meta">
          <span class="type-pill ${question.type || "single"}">${questionTypeLabel(question.type)}</span>
          <span>${escapeHtml(bank?.shortName || "")}</span>
          <span>${escapeHtml(question.chapter || "")}</span>
        </div>
        <h2 class="wrong-detail-stem">${escapeHtml(question.stem || "")}</h2>
        <div class="option-list wrong-detail-options">
          ${(question.options || [])
            .map((option) => {
              let statusClass = "";
              if (correct.has(option.key)) statusClass = "is-correct";
              else if (lastChoice.has(option.key)) statusClass = "is-wrong";
              return `
                <button class="option-button ${statusClass}" disabled>
                  <span class="option-key">${escapeHtml(option.key)}</span>
                  <span class="option-text">${escapeHtml(option.text || "")}</span>
                </button>
              `;
            })
            .join("")}
        </div>
        <div class="feedback-panel ${lastChoice.size ? "is-wrong" : ""}">
          <div class="feedback-title">${icon("lightbulb", "small")}<span>正确答案：${escapeHtml(answerText(question.answer))}</span></div>
          <div class="feedback-answer">最近错选：${escapeHtml(answerText(question.lastChoice))} · 已错 ${question.wrongCount || 1} 次</div>
          <p class="feedback-explanation">${escapeHtml(cleanExplanation(question.explanation, question.answer) || "暂无解析")}</p>
          <div class="feedback-source">原书第 ${question.page || "—"} 页 · 第 ${question.sourceNo || "—"} 题</div>
        </div>
      `;
      foot = `
        <div class="account-actions">
          <button class="button secondary" data-action="close-overlay">关闭</button>
          <button class="button" data-action="retry-wrong-detail">${icon("rotateCcw", "small")}重做这道题</button>
        </div>
      `;
    }
  }

  root.innerHTML = `
    <div class="sheet-backdrop" id="sheetBackdrop">
      <section class="bottom-sheet" role="dialog" aria-modal="true" aria-label="${title}">
        <header class="sheet-head">
          <h2>${title}</h2>
          <button class="icon-button" data-action="close-overlay" aria-label="关闭">${icon("x")}</button>
        </header>
        <div class="sheet-body">${body}</div>
        <footer class="sheet-foot">${foot}</footer>
      </section>
    </div>
  `;
}

function render() {
  renderTopbar();
  renderBottomNav();
  const view = document.querySelector("#view");
  if (!state.catalog) {
    view.innerHTML = `<div class="loading-state"><div class="loading-mark"></div>正在加载题库…</div>`;
    return;
  }
  const renderers = {
    home: renderHome,
    wrong: renderWrong,
    paper: renderPaperPage,
    data: renderData,
    practice: renderPractice,
    result: renderResult
  };
  view.innerHTML = (renderers[state.view] || renderHome)();
  renderOverlay();
}

function setView(view) {
  if (view === "practice" && !state.session) {
    showToast("当前没有进行中的练习");
    return;
  }
  state.view = view;
  render();
  window.scrollTo(0, 0);
}

function openSetup(kind, bankId) {
  state.overlay = kind;
  if (kind === "module" && bankId && findBank(bankId)) {
    state.setup.moduleBank = bankId;
    state.setup.moduleId = allChapters(findBank(bankId))[0]?.id || null;
  }
  if (kind === "module") {
    const bank = findBank(state.setup.moduleBank) || state.catalog.banks[0];
    if (!findChapter(bank.id, state.setup.moduleId)) {
      state.setup.moduleId = allChapters(bank)[0]?.id || null;
    }
  }
  renderOverlay();
}

function closeOverlay() {
  state.overlay = null;
  renderOverlay();
}

document.addEventListener("click", async (event) => {
  if (event.target.id === "sheetBackdrop") {
    closeOverlay();
    return;
  }
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;

  if (action === "navigate") {
    setView(target.dataset.view);
  } else if (action === "open-setup") {
    openSetup(target.dataset.kind, target.dataset.bank);
  } else if (action === "open-account") {
    state.overlay = "account";
    renderOverlay();
  } else if (action === "auth-toggle") {
    state.authMode = state.authMode === "register" ? "login" : "register";
    renderOverlay();
  } else if (action === "auth-submit") {
    await runWithButton(target, async () => {
      const login = document.querySelector("#authLogin")?.value.trim() || "";
      const password = document.querySelector("#authPassword")?.value || "";
      const password2 = document.querySelector("#authPassword2")?.value;
      if (state.authMode === "register" && password !== password2) {
        throw new Error("两次输入的密码不一致");
      }
      const mode = state.authMode;
      await authenticateAccount(mode, login, password);
      closeOverlay();
      render();
      showToast(mode === "register" ? "账号已创建并开启同步" : "登录成功，数据已同步");
    });
  } else if (action === "sync-now") {
    await runWithButton(target, async () => {
      const success = await syncNow({ silent: false });
      if (success) render();
    });
  } else if (action === "logout-account") {
    if (window.confirm("退出后会清除这台设备上的账号数据，云端数据不会删除。确定退出吗？")) {
      await logoutAccount();
      showToast("已退出账号");
    }
  } else if (action === "close-overlay") {
    closeOverlay();
  } else if (action === "set-random-bank") {
    state.setup.randomBank = target.dataset.value;
    renderOverlay();
  } else if (action === "set-count") {
    state.setup.count = Number(target.dataset.value);
    renderOverlay();
  } else if (action === "set-module-bank") {
    state.setup.moduleBank = target.dataset.value;
    state.setup.moduleId = allChapters(findBank(state.setup.moduleBank))[0]?.id || null;
    renderOverlay();
  } else if (action === "set-module") {
    state.setup.moduleId = target.dataset.value;
    renderOverlay();
  } else if (action === "set-paper-size") {
    state.setup.paperSize = Number(target.dataset.value);
    renderOverlay();
  } else if (action === "set-ratio") {
    state.setup.ratio = target.dataset.value;
    renderOverlay();
  } else if (action === "start-random") {
    await runWithButton(target, async () => {
      state.session = await makeRandomSession(state.setup.randomBank, state.setup.count);
      closeOverlay();
      persistSession();
      setView("practice");
    });
  } else if (action === "start-module") {
    await runWithButton(target, async () => {
      state.session = await makeModuleSession(state.setup.moduleBank, state.setup.moduleId, 20);
      closeOverlay();
      persistSession();
      setView("practice");
    });
  } else if (action === "start-paper") {
    await runWithButton(target, async () => {
      state.session = await makeWrongPaper(state.setup.paperSize, state.setup.ratio);
      closeOverlay();
      persistSession();
      setView("practice");
    });
  } else if (action === "resume-session") {
    const sessionId = target.dataset.id;
    const activeSession =
      store.activeSessions.find((session) => session.id === sessionId) ||
      (store.currentSession?.id === sessionId ? store.currentSession : null);
    if (!activeSession) {
      showToast("这组练习已不存在");
      render();
      return;
    }
    state.session = activeSession;
    setView("practice");
  } else if (action === "drop-session") {
    const sessionId = target.dataset.id;
    if (!window.confirm("结束这组未完成练习吗？")) return;
    store.sessionTombstones[sessionId] = Date.now();
    store.activeSessions = (store.activeSessions || []).filter((session) => session.id !== sessionId);
    if (state.session?.id === sessionId) state.session = null;
    store.currentSession = store.activeSessions[0] || null;
    store.currentSessionUpdatedAt = Date.now();
    saveStore();
    scheduleCloudSync();
    render();
    showToast("已结束这组练习");
  } else if (action === "leave-practice") {
    if (state.session) persistSession();
    state.overlay = null;
    state.view = "home";
    render();
    window.scrollTo({ top: 0 });
    if (state.auth?.token) syncNow({ silent: true });
  } else if (action === "go-home") {
    state.result = null;
    setView("home");
  } else if (action === "choose-option") {
    const key = target.dataset.key;
    const question = currentQuestion();
    if (!question || currentAnswer()) return;
    if (question.type === "multi") {
      state.multiSelected = state.multiSelected.includes(key)
        ? state.multiSelected.filter((item) => item !== key)
        : [...state.multiSelected, key];
      const selectedKeys = new Set(state.multiSelected);
      document.querySelectorAll('[data-action="choose-option"]').forEach((button) => {
        button.classList.toggle("is-selected", selectedKeys.has(button.dataset.key));
      });
      const submitButton = document.querySelector('[data-action="submit-multi"]');
      if (submitButton) submitButton.disabled = state.multiSelected.length === 0;
    } else {
      submitAnswer([key]);
    }
  } else if (action === "submit-multi") {
    submitAnswer(state.multiSelected);
  } else if (action === "next-question") {
    nextQuestion();
  } else if (action === "wrong-filter") {
    state.wrongFilter = target.dataset.filter;
    state.wrongLimit = 30;
    render();
  } else if (action === "open-wrong") {
    state.wrongDetailId = target.dataset.id;
    state.overlay = "wrong-detail";
    renderOverlay();
  } else if (action === "retry-wrong-detail") {
    const question = store.wrong[state.wrongDetailId];
    if (!question) {
      showToast("这道错题已不在错题本中");
      closeOverlay();
      return;
    }
    state.overlay = null;
    state.session = createSession([question], {
      mode: "wrong",
      title: "错题重做",
      subtitle: "1 题 · 连续答对两次移出错题本"
    });
    persistSession();
    setView("practice");
  } else if (action === "remove-wrong") {
    store.wrongTombstones[target.dataset.id] = Date.now();
    delete store.wrong[target.dataset.id];
    saveStore();
    scheduleCloudSync();
    render();
    showToast("已移出错题本");
  } else if (action === "more-wrong") {
    state.wrongLimit += 30;
    render();
  } else if (action === "retry-result-wrong") {
    const list = state.result?.wrongQuestions || [];
    if (!list.length) return;
    state.session = createSession(list, {
      mode: "wrong",
      title: "本次错题重练",
      subtitle: `${list.length} 题 · 连对两次移出错题本`
    });
    state.result = null;
    persistSession();
    setView("practice");
  }
});

document.addEventListener("input", (event) => {
  if (event.target.id !== "moduleSearch") return;
  const keyword = event.target.value.trim().toLowerCase();
  document.querySelectorAll(".module-row").forEach((row) => {
    row.classList.toggle("hidden", Boolean(keyword) && !row.dataset.search.includes(keyword));
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const target = event.target.closest?.('[data-action="open-wrong"]');
  if (!target) return;
  event.preventDefault();
  target.click();
});

async function boot() {
  render();
  try {
    await Promise.all([loadCatalog(), loadCloudConfig()]);
    const validActiveSessions = (store.activeSessions || []).filter(
      (session) => session?.id && Array.isArray(session.questions) && session.questions.length
    );
    if (validActiveSessions.length !== (store.activeSessions || []).length) {
      const validIds = new Set(validActiveSessions.map((session) => session.id));
      for (const session of store.activeSessions || []) {
        if (session?.id && !validIds.has(session.id)) {
          store.sessionTombstones[session.id] = Date.now();
        }
      }
      store.activeSessions = validActiveSessions;
      store.currentSession = validActiveSessions[0] || null;
      store.currentSessionUpdatedAt = Date.now();
      saveStore();
    }
    state.session = null;
  } catch (error) {
    document.querySelector("#view").innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">${icon("xCircle", "large")}</div>
        <h2>题库没有加载成功</h2>
        <p>请确认整个文件夹一起打开，并通过本地网页服务访问。</p>
        <button class="button" onclick="location.reload()">重新加载</button>
      </div>
    `;
    return;
  }
  render();
  if (state.auth?.token && state.cloudConfig.apiBase) {
    syncNow({ silent: true });
  }
  sendHeartbeat();
  setInterval(() => {
    if (document.visibilityState === "visible") syncNow({ silent: true });
  }, 60000);
}

window.addEventListener("focus", () => {
  if (state.auth?.token) syncNow({ silent: true });
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && state.auth?.token) {
    syncNow({ silent: true });
  }
  if (document.visibilityState === "visible") sendHeartbeat();
  if (document.visibilityState === "hidden" && state.auth?.token) {
    syncNow({ silent: true });
  }
});

window.addEventListener("online", () => {
  if (state.auth?.token) syncNow({ silent: true });
});

window.addEventListener("pagehide", () => {
  if (state.auth?.token) syncNow({ silent: true });
});

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || refreshing) return;
      refreshing = true;
      window.location.reload();
    });
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

boot();
