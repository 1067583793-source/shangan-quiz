let apiBase = "";
let adminKey = sessionStorage.getItem("shangan-admin-key") || "";
let catalog = null;
let overview = null;
let users = [];
let currentDetail = null;
let loading = false;

const view = document.querySelector("#adminView");
const topActions = document.querySelector("#adminTopActions");

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function cleanExplanation(text, answer) {
  let result = String(text || "").replaceAll("*打师六", "").replaceAll('*打开粉"师', "");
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

function formatNumber(value) {
  return Number(value || 0).toLocaleString("zh-CN");
}

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function accuracy(correct, answered) {
  return answered ? Math.round((correct / answered) * 100) : 0;
}

function showToast(message) {
  const root = document.querySelector("#adminToast");
  const element = document.createElement("div");
  element.className = "toast";
  element.textContent = message;
  root.append(element);
  setTimeout(() => element.remove(), 2600);
}

async function adminRequest(path) {
  const response = await fetch(`${apiBase}${path}`, {
    headers: { "X-Admin-Token": adminKey },
    cache: "no-store"
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `请求失败 (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

function renderLogin(message = "") {
  topActions.innerHTML = "";
  view.innerHTML = `
    <section class="admin-login">
      <span class="mode-icon">${"🔐"}</span>
      <h1>开发者后台</h1>
      <p>输入管理员密钥后才能查看账号统计和错题数据。密钥只保存在当前浏览器标签页。</p>
      <form id="adminLoginForm">
        <label>
          <span>管理员密钥</span>
          <input id="adminKeyInput" class="search-input" type="password" autocomplete="off" placeholder="粘贴管理员密钥" />
        </label>
        <button class="button" type="submit">进入后台</button>
      </form>
      ${message ? `<p style="color:var(--danger);margin-bottom:0">${escapeHtml(message)}</p>` : ""}
    </section>
  `;
  document.querySelector("#adminLoginForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const input = document.querySelector("#adminKeyInput").value.trim();
    if (!input) return;
    adminKey = input;
    sessionStorage.setItem("shangan-admin-key", adminKey);
    await loadDashboard();
  });
}

function renderLoading() {
  view.innerHTML = `<div class="loading-state"><div class="loading-mark"></div>正在加载开发者数据…</div>`;
}

function renderDashboard() {
  topActions.innerHTML = `
    <button class="button compact secondary" id="adminRefresh">刷新</button>
    <button class="button compact danger" id="adminLogout">退出</button>
  `;
  view.innerHTML = `
    <div class="admin-head">
      <div>
        <h1>使用概况</h1>
        <p>更新于 ${formatDate(overview.generatedAt)}，未登录设备也会计入设备活跃。</p>
      </div>
      <div class="admin-head-actions">
        <button class="button compact secondary" id="adminRefresh2">刷新数据</button>
        <button class="button compact danger" id="adminLogout2">退出后台</button>
      </div>
    </div>
    <section class="admin-overview">
      <div class="admin-metric"><strong>${formatNumber(overview.accounts)}</strong><span>注册账号</span></div>
      <div class="admin-metric"><strong>${formatNumber(overview.activeAccounts7d)}</strong><span>7 日活跃账号</span></div>
      <div class="admin-metric"><strong>${formatNumber(overview.devices)}</strong><span>累计使用设备</span></div>
      <div class="admin-metric"><strong>${formatNumber(overview.activeDevices7d)}</strong><span>7 日活跃设备</span></div>
      <div class="admin-metric"><strong>${formatNumber(overview.answered)}</strong><span>累计作答题量</span></div>
      <div class="admin-metric"><strong>${formatNumber(overview.wrong)}</strong><span>当前账号错题总量</span></div>
    </section>
    <section class="admin-toolbar">
      <h2>账号列表</h2>
      <input id="adminSearch" class="search-input" type="search" placeholder="搜索登录名" />
    </section>
    <div class="admin-users" id="adminUsers">
      ${renderUserRows(users)}
    </div>
  `;
  bindDashboardEvents();
}

function renderUserRows(items) {
  if (!items.length) return `<div class="admin-empty">没有找到账号</div>`;
  return items
    .map(
      (user) => `
        <button class="admin-user-row" data-user-id="${escapeHtml(user.id)}" data-login="${escapeHtml(user.login.toLowerCase())}">
          <span class="admin-user-main">
            <strong>${escapeHtml(user.login)}</strong>
            <span>注册 ${formatDate(user.createdAt)} · 最近活动 ${formatDate(user.lastActiveAt)}</span>
          </span>
          <span class="admin-user-cell"><small>作答 / 正确率</small>${formatNumber(user.answered)} / ${user.accuracy}%</span>
          <span class="admin-user-cell"><small>当前错题</small>${formatNumber(user.wrongCount)}</span>
          <span class="admin-user-cell"><small>设备数</small>${formatNumber(user.devices)}</span>
          <span class="admin-user-cell"><small>历史练习</small>${formatNumber(user.historyCount)}</span>
          <span>›</span>
        </button>
      `
    )
    .join("");
}

function bindDashboardEvents() {
  const refresh = () => loadDashboard();
  const logout = () => {
    sessionStorage.removeItem("shangan-admin-key");
    adminKey = "";
    renderLogin();
  };
  document.querySelector("#adminRefresh")?.addEventListener("click", refresh);
  document.querySelector("#adminRefresh2")?.addEventListener("click", refresh);
  document.querySelector("#adminLogout")?.addEventListener("click", logout);
  document.querySelector("#adminLogout2")?.addEventListener("click", logout);
  document.querySelector("#adminSearch")?.addEventListener("input", (event) => {
    const keyword = event.target.value.trim().toLowerCase();
    const filtered = keyword ? users.filter((user) => user.login.toLowerCase().includes(keyword)) : users;
    document.querySelector("#adminUsers").innerHTML = renderUserRows(filtered);
  });
  document.querySelector("#adminUsers")?.addEventListener("click", async (event) => {
    const row = event.target.closest("[data-user-id]");
    if (!row) return;
    try {
      currentDetail = await adminRequest(`/api/admin/users/${row.dataset.userId}`);
      renderDetail();
    } catch (error) {
      showToast(error.message);
    }
  });
}

function bankName(bankId) {
  return catalog?.banks.find((bank) => bank.id === bankId)?.shortName || bankId || "";
}

function renderDetail() {
  const { user, wrong, history } = currentDetail;
  const wrongItems = Object.values(wrong || {}).sort((a, b) => (b.lastAt || 0) - (a.lastAt || 0));
  topActions.innerHTML = "";
  view.innerHTML = `
    <div class="admin-detail-head">
      <button class="button compact secondary" id="adminBack">返回账号列表</button>
      <h1>${escapeHtml(user.login)}</h1>
    </div>
    <section class="admin-profile-band">
      <h2>${escapeHtml(user.login)}</h2>
      <p>注册于 ${formatDate(user.createdAt)} · 最近同步 ${formatDate(user.lastActiveAt)}</p>
      <div class="admin-profile-stats">
        <div><strong>${formatNumber(user.answered)}</strong><span>累计作答</span></div>
        <div><strong>${user.accuracy}%</strong><span>正确率</span></div>
        <div><strong>${formatNumber(wrongItems.length)}</strong><span>当前错题</span></div>
        <div><strong>${formatNumber(user.devices)}</strong><span>同步设备</span></div>
      </div>
    </section>
    <h2 class="admin-section-title">当前错题（${wrongItems.length}）</h2>
    ${
      wrongItems.length
        ? `<div class="admin-wrong-list">${wrongItems.map(renderWrongCard).join("")}</div>`
        : `<div class="admin-users"><div class="admin-empty">这个账号目前没有错题</div></div>`
    }
    <h2 class="admin-section-title">近期练习记录</h2>
    ${
      history?.length
        ? `<div class="admin-history">${history
            .map(
              (item) => `
                <div class="history-row">
                  <div class="row-main">
                    <strong>${escapeHtml(item.title || "练习")}</strong>
                    <span>${formatDate(item.at)} · ${item.total || 0} 题</span>
                  </div>
                  <div class="row-side"><strong>${accuracy(item.correct, item.total)}%</strong></div>
                </div>
              `
            )
            .join("")}</div>`
        : `<div class="admin-users"><div class="admin-empty">暂无练习记录</div></div>`
    }
  `;
  document.querySelector("#adminBack").addEventListener("click", () => {
    currentDetail = null;
    renderDashboard();
  });
}

function renderWrongCard(question) {
  const options = Array.isArray(question.options)
    ? question.options.map((option) => `<li><strong>${escapeHtml(option.key)}.</strong> ${escapeHtml(option.text)}</li>`).join("")
    : "";
  const answer = Array.isArray(question.answer) ? question.answer.join("、") : "";
  const choice = Array.isArray(question.lastChoice) ? question.lastChoice.join("、") : "";
  return `
    <article class="admin-wrong-card">
      <div class="admin-wrong-meta">
        <span>${escapeHtml(bankName(question.bankId))}</span>
        <span>${escapeHtml(question.chapter || "")}</span>
        <span>错 ${formatNumber(question.wrongCount || 1)} 次</span>
        <span>${formatDate(question.lastAt)}</span>
      </div>
      <h3>${escapeHtml(question.stem || "")}</h3>
      ${options ? `<ul class="admin-options">${options}</ul>` : ""}
      <div class="admin-answer-line">正确答案：${escapeHtml(answer)}${choice ? ` · 最近错选：${escapeHtml(choice)}` : ""}</div>
      <details>
        <summary>查看解析与原书页码</summary>
        <p>${escapeHtml(cleanExplanation(question.explanation, question.answer) || "暂无解析")}</p>
        <p>原书第 ${escapeHtml(question.page || "—")} 页 · 第 ${escapeHtml(question.sourceNo || "—")} 题</p>
      </details>
    </article>
  `;
}

async function loadDashboard() {
  if (loading) return;
  loading = true;
  renderLoading();
  try {
    const [overviewData, userData] = await Promise.all([
      adminRequest("/api/admin/overview"),
      adminRequest("/api/admin/users")
    ]);
    overview = overviewData;
    users = userData.users || [];
    renderDashboard();
  } catch (error) {
    if (error.status === 401) {
      sessionStorage.removeItem("shangan-admin-key");
      adminKey = "";
      renderLogin("管理员密钥不正确");
    } else {
      renderLogin(error.message || "加载失败");
    }
  } finally {
    loading = false;
  }
}

async function boot() {
  try {
    const [cloudConfig, catalogData] = await Promise.all([
      fetch("./data/cloud.json", { cache: "no-cache" }).then((response) => response.json()),
      fetch("./data/catalog.json", { cache: "no-cache" }).then((response) => response.json())
    ]);
    apiBase = String(cloudConfig.apiBase || "").replace(/\/+$/, "");
    catalog = catalogData;
  } catch {
    renderLogin("云服务配置加载失败");
    return;
  }
  if (!apiBase || !adminKey) {
    renderLogin();
  } else {
    await loadDashboard();
  }
}

boot();
