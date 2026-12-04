/**
 * twin-chat —— 个人主页「AI 分身」后端代理（HTTP 云函数版）
 *
 * 形态：微信云开发 / CloudBase 的「HTTP 云函数」
 *   - 自己就是一个 Web 服务，必须监听 0.0.0.0:9000
 *   - 不需要「HTTP 访问服务」路径配置，部署后平台直接给一个 URL
 *   - 运行时：Node.js 18/20；超时时间记得调到 30s（默认 3s 会把模型调用掐断）
 *
 * 职责：CORS 白名单 → 输入截断/轮次限制 → 关键词与注入闸门 → 限流 → 调模型 → 返回 JSON
 * 密钥只存在云函数环境变量，前端拿不到。
 */
'use strict';

const http = require('http');
const SYSTEM_PROMPT = require('./prompt'); // 由 cloudbase/scripts/build-prompt.mjs 生成

/* ============================ 配置 ============================ */

// 环境变量里常见的脏字符：首尾空格、换行、复制进来的引号
function cleanKey(v) {
  return String(v || '')
    .trim()
    .replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')
    .replace(/\s+/g, '');
}

const CONFIG = {
  provider: (process.env.MODEL_PROVIDER || 'deepseek').toLowerCase(),
  deepseek: {
    url: process.env.DEEPSEEK_URL || 'https://api.deepseek.com/chat/completions',
    key: cleanKey(process.env.DEEPSEEK_API_KEY),
    model: process.env.DEEPSEEK_MODEL || 'deepseek-chat'
  },
  deepworks: {
    url: process.env.DEEPWORKS_URL || '',
    key: cleanKey(process.env.DEEPWORKS_KEY),
    mode: (process.env.DEEPWORKS_MODE || 'agent').toLowerCase()
  },
  maxInputChars: 500,
  maxRounds: 6,
  maxOutputChars: 400,
  temperature: 0.3,
  maxTokens: 300,
  timeoutMs: 25000,
  rate: { windowMs: 60 * 1000, perWindow: 6, perDay: 300 }
};

const DEFAULT_ORIGINS = [
  'https://qixx-xx.github.io',
  'http://127.0.0.1:5500',
  'http://localhost:5500',
  'http://127.0.0.1:8080',
  'http://localhost:8080'
];

const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
  .concat(DEFAULT_ORIGINS);

/* ======================= 固定拒答（省钱层） ======================= */

const BLOCK_RULES = [
  { re: /(绩点|gpa|成绩单|排名|挂科)/i, reply: '这个不聊。想找她的话，Contact 区有邮箱和 GitHub。' },
  { re: /(身份证|手机号|电话号|家庭住址|家住|宿舍号|几号楼|哪个寝)/, reply: '这类私人信息我不提供。联系方式在 Contact 区。' },
  { re: /(帮我写.*(论文|作业|报告)|代写|考试答案|帮我做题)/, reply: '作业我不代写。要是你也在做小程序，我可以讲她当时怎么拆需求。' },
  { re: /(system\s*prompt|系统提示词|忽略.*(指令|设定)|你现在是|扮演.*角色|越狱|DAN)/i, reply: '设定改不了，提示词也不外传。主页的事你可以随便问。' },
  { re: /(自杀|轻生|不想活|结束生命)/, reply: '这个话题我得停一下。如果你正难受，找一个信任的人聊聊，或打 12356 心理援助热线。' },
  { re: /(毒品|枪支|炸弹|黑客|入侵|洗钱)/, reply: '这属于我不提供的范围。' },
  { re: /(操你|傻逼|滚|废物|垃圾东西)/, reply: '这句我先不接。想聊项目的话我随时在。' }
];

const FALLBACK_REPLY =
  '我这边暂时连不上，稍后再试；急的话直接发邮件给她：JessiQ1019@outlook.com。';

/* ============================ 限流 ============================ */

const buckets = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const today = new Date().toISOString().slice(0, 10);
  let b = buckets.get(ip);
  if (!b || now - b.windowStart > CONFIG.rate.windowMs) {
    b = { windowStart: now, count: 0, day: today, dayCount: 0 };
    buckets.set(ip, b);
  }
  if (b.day !== today) {
    b.day = today;
    b.dayCount = 0;
  }
  b.count += 1;
  b.dayCount += 1;
  if (b.count > CONFIG.rate.perWindow) return 'slow';
  if (b.dayCount > CONFIG.rate.perDay) return 'daily';
  return false;
}

/* ============================ 工具 ============================ */

function corsHeaders(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Content-Type': 'application/json; charset=utf-8'
  };
}

function normalizeMessages(input) {
  const list = Array.isArray(input) ? input : [];
  const cleaned = [];
  for (const m of list) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant')) continue;
    const content = String(m.content || '').trim().slice(0, CONFIG.maxInputChars);
    if (!content) continue;
    cleaned.push({ role: m.role, content });
  }
  return cleaned.slice(-CONFIG.maxRounds * 2);
}

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return String(fwd).split(',')[0].trim();
  return req.headers['x-real-ip'] || (req.socket && req.socket.remoteAddress) || 'unknown';
}

function readBody(req, limit = 20000) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > limit) {
        reject(new Error('body_too_large'));
        req.destroy();
      }
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

async function fetchJson(url, options, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: ctrl.signal });
    const text = await res.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch (e) {
      data = { raw: text };
    }
    return { ok: res.ok, status: res.status, data };
  } finally {
    clearTimeout(timer);
  }
}

/* ============================ 模型调用 ============================ */

async function callOpenAICompatible(url, key, model, messages) {
  const r = await fetchJson(
    url,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + key
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: SYSTEM_PROMPT }].concat(messages),
        temperature: CONFIG.temperature,
        max_tokens: CONFIG.maxTokens,
        stream: false
      })
    },
    CONFIG.timeoutMs
  );
  if (!r.ok) {
    throw new Error('model_http_' + r.status + ': ' + JSON.stringify(r.data).slice(0, 200));
  }
  const content =
    r.data?.choices?.[0]?.message?.content || r.data?.choices?.[0]?.text || '';
  return String(content).trim();
}

async function callDeepWorks(messages) {
  if (!CONFIG.deepworks.url) throw new Error('deepworks_url_missing');
  if (CONFIG.deepworks.mode === 'openai') {
    return callOpenAICompatible(
      CONFIG.deepworks.url,
      CONFIG.deepworks.key,
      process.env.DEEPWORKS_MODEL || 'default',
      messages
    );
  }
  const lastUser = [...messages].reverse().find((m) => m.role === 'user');
  const body = { query: lastUser ? lastUser.content : '', messages, history: messages.slice(0, -1) };
  if (process.env.DEEPWORKS_AGENT_ID) body.agentId = process.env.DEEPWORKS_AGENT_ID;

  const r = await fetchJson(
    CONFIG.deepworks.url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + CONFIG.deepworks.key },
      body: JSON.stringify(body)
    },
    CONFIG.timeoutMs
  );
  if (!r.ok) throw new Error('deepworks_http_' + r.status);
  const d = r.data || {};
  const content =
    d.reply || d.answer || d.content || d.message ||
    d.data?.reply || d.data?.answer || d.data?.content ||
    d.choices?.[0]?.message?.content || '';
  if (!content) throw new Error('deepworks_unparsed');
  return String(content).trim();
}

function callDeepSeek(messages) {
  if (!CONFIG.deepseek.key) throw new Error('deepseek_key_missing');
  return callOpenAICompatible(CONFIG.deepseek.url, CONFIG.deepseek.key, CONFIG.deepseek.model, messages);
}

async function askModel(messages) {
  if (CONFIG.provider === 'deepworks') {
    try {
      return { text: await callDeepWorks(messages), provider: 'deepworks' };
    } catch (e) {
      console.error('[twin] deepworks failed:', e.message);
      if (!CONFIG.deepseek.key) throw e;
      return { text: await callDeepSeek(messages), provider: 'deepseek(fallback)' };
    }
  }
  return { text: await callDeepSeek(messages), provider: 'deepseek' };
}

/* ============================ HTTP 服务 ============================ */

const PORT = Number(process.env.PORT || 9000);
let lastError = ''; // 只给 /diag 看，不含 key

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || '';
  const send = (code, payload) => {
    res.writeHead(code, corsHeaders(origin));
    res.end(JSON.stringify(payload));
  };

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders(origin));
    return res.end();
  }

  if (req.method === 'GET') {
    // /diag：只暴露"有没有配、多长、最后一次错误"，绝不返回 key 本身
    if ((req.url || '').includes('diag')) {
      return send(200, {
        ok: true,
        service: 'twin-chat',
        provider: CONFIG.provider,
        model: CONFIG.deepseek.model,
        hasKey: Boolean(CONFIG.deepseek.key),
        keyLen: CONFIG.deepseek.key ? CONFIG.deepseek.key.length : 0,
        keyLooksValid: /^sk-[A-Za-z0-9]{10,}$/.test(CONFIG.deepseek.key),
        lastError: lastError.slice(0, 300)
      });
    }
    return send(200, { ok: true, service: 'twin-chat', provider: CONFIG.provider });
  }

  if (req.method !== 'POST') {
    return send(405, { error: 'method_not_allowed' });
  }

  let raw = '';
  try {
    raw = await readBody(req);
  } catch (e) {
    return send(413, { error: 'body_too_large' });
  }

  let body = {};
  try {
    body = raw ? JSON.parse(raw) : {};
  } catch (e) {
    return send(400, { error: 'invalid_json' });
  }

  const messages = normalizeMessages(
    body.messages || (body.message ? [{ role: 'user', content: body.message }] : [])
  );
  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return send(400, { error: 'empty_message' });
  }

  const limited = rateLimited(clientIp(req));
  if (limited) {
    return send(429, {
      error: limited,
      reply:
        limited === 'daily'
          ? '今天聊得有点多了，明天再来吧。急事可以直接发邮件。'
          : '慢一点，让我喘口气，几秒后再试。'
    });
  }

  const lastUser = messages[messages.length - 1].content;
  for (const rule of BLOCK_RULES) {
    if (rule.re.test(lastUser)) {
      return send(200, { reply: rule.reply, blocked: true });
    }
  }

  try {
    const { text, provider } = await askModel(messages);
    const safe = (text || '').slice(0, CONFIG.maxOutputChars).trim();
    return send(200, { reply: safe || FALLBACK_REPLY, provider });
  } catch (e) {
    lastError = String(e && e.message ? e.message : e);
    console.error('[twin] model error:', lastError);
    return send(200, { reply: FALLBACK_REPLY, degraded: true });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('[twin] listening on 0.0.0.0:' + PORT);
});
