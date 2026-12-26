// GitHub Pages 演示版的内置数据接口。
// 生产构建且未设置 REACT_APP_API_URL 时，api.js 会用这里的 adapter 代替真实 HTTP 请求，
// 返回格式与 server/ 下的 Express 接口保持一致；增删改保存在浏览器 localStorage。
import seedData from './mockData';

const STORAGE_KEY = 'aiemotion-demo-db-v1';

// endpoint -> { key: seedData 中的集合名, paginated: 是否返回 { list, pagination } }
const COLLECTIONS = {
  emotions: { key: 'emotions', paginated: true },
  media: { key: 'media', paginated: true },
  'emotion-tags': { key: 'emotionTags', paginated: false },
  'user-tags': { key: 'userTags', paginated: false },
  trends: { key: 'trends', paginated: false },
  roles: { key: 'roles', paginated: true },
  sessions: { key: 'sessions', paginated: true },
  messages: { key: 'messages', paginated: true },
  assessments: { key: 'assessments', paginated: true },
  diaries: { key: 'diaries', paginated: true },
  reminders: { key: 'reminders', paginated: true },
  resources: { key: 'resources', paginated: true },
  collections: { key: 'collections', paginated: true },
  models: { key: 'models', paginated: true },
};

const clone = (v) => JSON.parse(JSON.stringify(v));
const pad = (n) => String(n).padStart(2, '0');
const fmtDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// 种子数据是 2023 年的，首次载入时整体平移到最近，让首页“近30天趋势 / 今日记录”有数据。
function shiftSeedDates(db) {
  const times = (db.emotions || []).map((r) => r.recordTime).filter(Boolean).sort();
  if (!times.length) return db;
  const max = new Date(times[times.length - 1].replace(' ', 'T'));
  const today = new Date();
  const deltaDays = Math.round(
    (new Date(today.getFullYear(), today.getMonth(), today.getDate()) -
      new Date(max.getFullYear(), max.getMonth(), max.getDate())) / 86400000
  );
  if (!deltaDays) return db;
  const shift = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})(.*)$/.exec(s);
    if (!m) return s;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + deltaDays);
    return fmtDate(d) + m[4];
  };
  Object.values(db).forEach((rows) => {
    if (!Array.isArray(rows)) return;
    rows.forEach((row) => {
      Object.keys(row).forEach((k) => {
        if (typeof row[k] === 'string' && /^\d{4}-\d{2}-\d{2}/.test(row[k])) row[k] = shift(row[k]);
      });
    });
  });
  return db;
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* 忽略损坏的本地数据，重新载入种子 */ }
  const db = shiftSeedDates(clone(seedData));
  saveDb(db);
  return db;
}

function saveDb(db) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch (e) { /* 存储满时静默 */ }
}

const ok = (data, message) => ({ status: 200, body: { success: true, data, ...(message ? { message } : {}) } });
const fail = (status, message) => ({ status, body: { success: false, message } });

function publicUser(u) {
  if (!u) return null;
  const { password, ...rest } = u;
  return rest;
}

function currentUser(db, config) {
  const auth = (config.headers && (config.headers.Authorization || config.headers.authorization)) || '';
  const m = /demo-token-(\d+)/.exec(auth);
  if (m) return db.users.find((u) => u.id === Number(m[1])) || null;
  try {
    const saved = JSON.parse(localStorage.getItem('user') || 'null');
    if (saved && saved.id) return db.users.find((u) => u.id === saved.id) || null;
  } catch (e) { /* ignore */ }
  return null;
}

function handleAuth(db, method, rest, data, config) {
  if (method === 'post' && rest === 'login') {
    const user = db.users.find((u) => u.username === data.username);
    if (!user || user.password !== data.password) return fail(401, '用户名或密码错误');
    return ok({ token: `demo-token-${user.id}`, user: publicUser(user) }, '登录成功');
  }
  if (method === 'post' && rest === 'register') {
    if (!data.username || !data.password || !data.name || !data.email) return fail(400, '请填写完整信息');
    if (db.users.some((u) => u.username === data.username)) return fail(400, '用户名已存在');
    if (db.users.some((u) => u.email === data.email)) return fail(400, '邮箱已被注册');
    const id = Math.max(0, ...db.users.map((u) => u.id)) + 1;
    db.users.push({
      id, username: data.username, password: data.password, name: data.name,
      email: data.email, phone: data.phone || null, role: data.role || 'user',
      status: 'active', createtime: `${fmtDate(new Date())} 09:00:00`,
    });
    saveDb(db);
    return ok({ id }, '注册成功');
  }
  if (method === 'post' && rest === 'logout') return ok(null, '已退出登录');
  const me = currentUser(db, config);
  if (!me) return fail(401, '登录已过期，请重新登录');
  if (method === 'get' && rest === 'profile') return ok(publicUser(me));
  if (method === 'put' && rest === 'profile') {
    ['name', 'email', 'phone'].forEach((k) => { if (data[k] !== undefined) me[k] = data[k]; });
    saveDb(db);
    return ok(publicUser(me), '用户信息更新成功');
  }
  if (method === 'put' && rest === 'change-password') {
    if (data.oldPassword !== me.password) return fail(400, '原密码不正确');
    if (!data.newPassword || data.newPassword.length < 6) return fail(400, '新密码至少6个字符');
    me.password = data.newPassword;
    saveDb(db);
    return ok(null, '密码修改成功');
  }
  return fail(404, '接口不存在');
}

function handleDashboard(db, rest) {
  const emotions = db.emotions;
  const today = fmtDate(new Date());
  if (rest === 'overview') {
    const avg = emotions.length
      ? emotions.reduce((s, r) => s + (Number(r.intensity) || 0), 0) / emotions.length : 0;
    return ok({
      totalEmotions: emotions.length,
      totalUsers: new Set(emotions.map((r) => r.userId)).size,
      totalMedia: db.media.length,
      totalTags: db.emotionTags.filter((t) => t.isActive).length,
      todayEmotions: emotions.filter((r) => String(r.recordTime || '').startsWith(today)).length,
      avgIntensity: Math.round(avg * 10) / 10,
    });
  }
  if (rest === 'emotion-distribution') {
    const counts = {};
    emotions.forEach((r) => { counts[r.type] = (counts[r.type] || 0) + 1; });
    return ok(Object.entries(counts).map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count).slice(0, 10));
  }
  if (rest === 'emotion-trend') {
    const byDate = {};
    emotions.forEach((r) => {
      const date = String(r.recordTime || '').slice(0, 10);
      if (!date) return;
      byDate[date] = byDate[date] || { date, count: 0, sum: 0 };
      byDate[date].count += 1;
      byDate[date].sum += Number(r.intensity) || 0;
    });
    return ok(Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date)).slice(-30)
      .map(({ date, count, sum }) => ({ date, count, avgIntensity: Math.round((sum / count) * 10) / 10 })));
  }
  if (rest === 'media-stats') {
    const counts = {};
    db.media.forEach((r) => { counts[r.mediaType] = (counts[r.mediaType] || 0) + 1; });
    return ok(Object.entries(counts).map(([mediaType, count]) => ({ mediaType, count })));
  }
  if (rest === 'top-tags') {
    return ok(db.emotionTags.filter((t) => t.isActive).map((t) => ({
      id: t.id, name: t.name, color: t.color,
      useCount: db.userTags.filter((u) => u.tagId === t.id)
        .reduce((s, u) => s + (Number(u.frequency) || 0), 0),
    })).sort((a, b) => b.useCount - a.useCount).slice(0, 8));
  }
  if (rest === 'recent-activities') {
    return ok([...emotions].sort((a, b) => String(b.recordTime).localeCompare(String(a.recordTime)))
      .slice(0, 10).map((r) => ({
        id: r.id, userId: r.userId, type: r.type,
        intensity: Number(r.intensity) || 0, recordTime: r.recordTime,
      })));
  }
  return fail(404, '接口不存在');
}

function enrich(db, endpoint, row) {
  if (endpoint !== 'user-tags') return row;
  const tag = db.emotionTags.find((t) => t.id === row.tagId);
  return { ...row, tagName: tag ? tag.name : null, category: tag ? tag.category : null, color: tag ? tag.color : null };
}

function matchValue(rowVal, queryVal) {
  if (typeof rowVal === 'boolean' || rowVal === 0 || rowVal === 1) {
    const q = String(queryVal).toLowerCase();
    if (q === 'true' || q === 'false') return Boolean(rowVal) === (q === 'true');
  }
  return String(rowVal) === String(queryVal);
}

function handleCollection(db, endpoint, method, rest, params, data) {
  const conf = COLLECTIONS[endpoint];
  const rows = db[conf.key];

  if (method === 'get' && rest === 'stats/summary') {
    if (endpoint === 'emotions') {
      const today = fmtDate(new Date());
      const typeDistribution = {};
      rows.forEach((r) => { typeDistribution[r.type] = (typeDistribution[r.type] || 0) + 1; });
      const avg = (f) => rows.length
        ? Math.round((rows.reduce((s, r) => s + (Number(r[f]) || 0), 0) / rows.length) * 100) / 100 : 0;
      return ok({
        total: rows.length,
        today: rows.filter((r) => String(r.recordTime || '').startsWith(today)).length,
        avgIntensity: avg('intensity'), avgConfidence: avg('confidence'), typeDistribution,
      }, '获取统计数据成功');
    }
    if (endpoint === 'emotion-tags') {
      const categories = {};
      rows.forEach((r) => { if (r.category) categories[r.category] = (categories[r.category] || 0) + 1; });
      return ok({
        totalTags: rows.length,
        activeTags: rows.filter((r) => r.isActive).length,
        totalUseCount: rows.reduce((s, r) => s + (Number(r.useCount) || 0), 0),
        categories,
      }, '获取统计数据成功');
    }
  }

  if (method === 'get' && endpoint === 'user-tags' && rest.startsWith('profile/')) {
    const userId = Number(rest.split('/')[1]);
    const mine = rows.filter((r) => r.userId === userId).map((r) => enrich(db, endpoint, r));
    return ok({
      userId,
      totalTags: mine.length,
      totalFrequency: mine.reduce((s, r) => s + (Number(r.frequency) || 0), 0),
      tags: mine.sort((a, b) => (b.frequency || 0) - (a.frequency || 0)),
    });
  }

  if (method === 'post' && endpoint === 'media' && rest === 'upload') {
    return ok({ fileUrl: '', processStatus: 'success' }, '上传成功（演示版不保存文件）');
  }

  if (method === 'get' && rest === '') {
    let list = [...rows];
    Object.entries(params || {}).forEach(([k, v]) => {
      if (v === undefined || v === null || v === '' || ['page', 'pageSize', 'sortField', 'sortOrder'].includes(k)) return;
      if (k === 'startTime') { list = list.filter((r) => String(r.recordTime || '') >= String(v)); return; }
      if (k === 'endTime') { list = list.filter((r) => String(r.recordTime || '') <= String(v)); return; }
      if (k === 'startDate') { list = list.filter((r) => String(r.date || '') >= String(v)); return; }
      if (k === 'endDate') { list = list.filter((r) => String(r.date || '') <= String(v)); return; }
      list = list.filter((r) => r[k] === undefined || matchValue(r[k], v));
    });
    list.sort((a, b) => (b.id || 0) - (a.id || 0));
    list = list.map((r) => enrich(db, endpoint, clone(r)));
    if (!conf.paginated) return ok(list);
    const page = Math.max(1, parseInt(params.page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(params.pageSize, 10) || 20));
    const total = list.length;
    return ok({
      list: list.slice((page - 1) * pageSize, page * pageSize),
      pagination: { current: page, pageSize, total, pages: Math.ceil(total / pageSize) },
    });
  }

  const id = Number(rest);
  if (method === 'get' && rest && !Number.isNaN(id)) {
    const row = rows.find((r) => r.id === id);
    if (!row) return fail(404, '记录不存在');
    return ok(enrich(db, endpoint, clone(row)));
  }
  if (method === 'post' && rest === '') {
    const newId = Math.max(0, ...rows.map((r) => r.id || 0)) + 1;
    const now = `${fmtDate(new Date())} ${pad(new Date().getHours())}:${pad(new Date().getMinutes())}:00`;
    const row = { id: newId, createTime: now, recordTime: now, sendTime: now, startTime: now, testTime: now, collectTime: now, ...data };
    rows.push(row);
    saveDb(db);
    return { status: 201, body: { success: true, data: { id: newId }, message: '创建成功' } };
  }
  if (method === 'put' && rest && !Number.isNaN(id)) {
    const row = rows.find((r) => r.id === id);
    if (!row) return fail(404, '记录不存在');
    Object.assign(row, data, { id });
    saveDb(db);
    return ok(clone(row), '更新成功');
  }
  if (method === 'delete' && rest && !Number.isNaN(id)) {
    const idx = rows.findIndex((r) => r.id === id);
    if (idx < 0) return fail(404, '记录不存在');
    rows.splice(idx, 1);
    saveDb(db);
    return ok(null, '删除成功');
  }
  return fail(404, '接口不存在');
}

export function handleMock(method, url, params, data, config = {}) {
  const db = loadDb();
  const path = String(url || '').replace(/^\/?api\//, '').replace(/^\//, '');
  const [head, ...tail] = path.split('/');
  const rest = tail.join('/');
  const body = (data && typeof data === 'object' && !(typeof FormData !== 'undefined' && data instanceof FormData)) ? data : {};
  if (head === 'auth') return handleAuth(db, method, rest, body, config);
  if (head === 'dashboard') return handleDashboard(db, rest);
  if (COLLECTIONS[head]) return handleCollection(db, head, method, rest, params || {}, body);
  return fail(404, '接口不存在');
}

// axios adapter：把请求转给上面的演示数据处理，响应/错误格式与真实接口一致。
export function mockAdapter(config) {
  return new Promise((resolve, reject) => {
    let data = config.data;
    if (typeof data === 'string') {
      try { data = JSON.parse(data); } catch (e) { data = {}; }
    }
    const { status, body } = handleMock(
      (config.method || 'get').toLowerCase(), config.url, config.params, data, config
    );
    const response = { data: body, status, statusText: '', headers: {}, config };
    if (status >= 200 && status < 300) {
      resolve(response);
    } else {
      const error = new Error(body.message || `请求失败 (${status})`);
      error.response = response;
      error.config = config;
      reject(error);
    }
  });
}
