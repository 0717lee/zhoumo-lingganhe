/**
 * 周末灵感盒 — 轻量 Node 后端
 * 第 3 阶段：真实 AI 接入（OpenAI 兼容 API）
 * 有 Key 走真实 AI，无 Key 返回 AI_KEY_MISSING，不假装成功
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

// ===== 环境变量加载（自定义 loader，不依赖 dotenv）=====
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env');
  try {
    if (!fs.existsSync(envPath)) return;
    const content = fs.readFileSync(envPath, 'utf-8');
    content.split('\n').forEach(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;
      const eqIndex = trimmed.indexOf('=');
      if (eqIndex === -1) return;
      const key = trimmed.slice(0, eqIndex).trim();
      const value = trimmed.slice(eqIndex + 1).trim();
      if (key && !(key in process.env)) {
        process.env[key] = value;
      }
    });
  } catch (e) {
    // .env 不存在或读取失败时静默跳过（第 2 阶段不需要 .env）
  }
}
loadEnv();

const PORT = process.env.PORT || 3000;
const WEB_DIR = path.join(__dirname, '..', 'web');
const MAX_BODY = 20 * 1024; // 20KB

// ===== AI 配置 =====
const AI_BASE_URL = process.env.OPENAI_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1';
const AI_MODEL = process.env.OPENAI_MODEL || 'qwen-plus';
const AI_TIMEOUT = 30000; // 30s 超时

// ===== 本地规则版数据（从 zhoumo-lingganhe.html 迁移）=====
const planData = {
  mood: {
    relax: {
      theme: "慢悠悠城市散步日",
      subtitle: "把节奏放慢，让周末呼吸",
      activities: {
        solo: ["去一家没去过的独立书店待两小时", "找一条梧桐树街道漫无目的地走", "在公园长椅上发呆看云"],
        couple: ["去一家有院子的咖啡馆慢慢聊天", "沿着河边步道散步看夕阳", "找一家安静的茶馆泡一下午"],
        friends: ["去一家可以坐很久的 brunch 店聊天", "找个公园草坪野餐躺一下午", "去一家有猫的咖啡馆撸猫"],
        family: ["去植物园慢慢逛看当季花卉", "找一个大公园铺野餐垫放风筝", "去博物馆慢慢看一个展览"]
      },
      photo: ["老街巷弄的光影斑驳", "咖啡馆窗边的自然光侧影", "公园里树叶间隙洒下的光"],
      games: ["各自分享一件本周最开心的小事", "玩'我看到...'观察力小游戏", "互相推荐一本最近想读的书"],
      playlist: ["☕ 午后咖啡爵士", "🌿 森林系轻音乐", "📖 书店氛围白噪音", "🎵 Bossa Nova 下午茶"]
    },
    lively: {
      theme: "热热闹闹欢聚时光",
      subtitle: "人多才热闹，笑声不嫌多",
      activities: {
        solo: ["去一家热闹的市集逛吃逛吃", "参加一场同城活动或工作坊", "去 livehouse 听一场现场"],
        couple: ["去电玩城痛痛快快玩两小时", "找一家热闹的夜市从头吃到尾", "去 KTV 开个双人包厢唱到爽"],
        friends: ["去密室逃脱或剧本杀烧脑一下午", "找一家可以烧烤的露台边烤边聊", "去桌游吧玩到天黑"],
        family: ["去室内游乐场让孩子彻底放电", "找一家亲子餐厅边吃边玩", "去蹦床公园全家一起蹦"]
      },
      photo: ["市集里五颜六色的小摊", "大家一起举杯的瞬间", "玩游戏时大笑的抓拍"],
      games: ["真心话大冒险经典版", "你画我猜接力赛", "谁是卧底——美食版"],
      playlist: ["🎉 派对嗨歌精选", "🎸 摇滚现场感", "🥁 节奏感强的流行金曲", "🎤 KTV 必点金曲"]
    },
    photo: {
      theme: "城市光影收集日",
      subtitle: "用镜头收藏这个周末的光",
      activities: {
        solo: ["去老城区扫街拍建筑细节", "找一家设计感咖啡馆拍氛围照", "去天台或高处拍城市全景"],
        couple: ["去网红打卡地拍情侣写真", "找一面好看的涂鸦墙拍合照", "在日落时去江边拍逆光剪影"],
        friends: ["组织一场城市摄影挑战赛", "去彩色街区互相街拍", "找一片花海或银杏林拍大片"],
        family: ["去户外花海拍全家福", "找一条复古街道拍亲子写真", "在公园里拍孩子奔跑的瞬间"]
      },
      photo: ["黄金时段的逆光剪影", "老建筑窗户里的框景", "街角咖啡的烟火气特写", "夕阳下的城市天际线"],
      games: ["同一主题拍照 PK，投票选最佳", "用三张照片讲一个故事", "盲拍挑战：闭眼按快门看谁拍得好"],
      playlist: ["🎬 电影感配乐", "🌅 日落氛围电子", "📷 文艺清新独立乐", "🌃 城市夜景 Lo-fi"]
    },
    budget: {
      theme: "精打细算探索日",
      subtitle: "花得少也能玩得好",
      activities: {
        solo: ["去图书馆蹭空调看书一整天", "找免费展览和社区活动参加", "骑行穿越城市探索新路线"],
        couple: ["去菜市场买食材回家一起做饭", "找免费公园野餐看夕阳", "去大学校园散步重温学生时代"],
        friends: ["组织一场家里 potluck 聚餐", "去免费开放日逛博物馆", "找一片草地玩飞盘和桌游"],
        family: ["去社区公园玩一整天不花钱", "在家和孩子一起做手工烘焙", "去郊外徒步野餐亲近自然"]
      },
      photo: ["菜市场里的烟火气", "公园免费花坛的色彩", "家里做饭时的温馨瞬间"],
      games: ["10 元挑战：每人 10 元买最有趣的东西", "用手机拍一部 1 分钟短片", "城市寻宝：找到指定颜色的东西"],
      playlist: ["🎸 独立音乐精选", "🎶 民谣故事会", "🚲 骑行节奏歌单", "🍃 轻快周末早晨"]
    }
  },

  food: {
    low: {
      title: "平价美食",
      icon: "🍜",
      items: ["街边老字号面馆，一碗招牌面解决午餐", "菜市场旁边的苍蝇馆子，量大味好", "大学城附近的小吃街，品种多还便宜", "便利店关东煮 + 饭团，简单但满足"]
    },
    mid: {
      title: "品质餐饮",
      icon: "🍽️",
      items: ["一家评分 4.5+ 的特色小馆，人均 80-120", "商场里的网红餐厅，环境好适合拍照", "日式定食或韩式简餐，干净舒适", "一家有露台的 brunch 店，吃得慢一点"]
    },
    high: {
      title: "精致体验",
      icon: "🍷",
      items: ["预订一家黑珍珠餐厅，好好吃一顿", "找一家有厨师发办 omakase 的日料店", "去高空景观餐厅边看城市夜景边用餐", "一家有品酒配餐的西餐厅，仪式感拉满"]
    }
  },

  schedule: {
    half: [
      { time: "09:00 - 10:30", content: "出门启动", detail: "慢慢收拾出门，先去吃一顿好的早餐" },
      { time: "10:30 - 12:00", content: "核心活动", detail: "进行今天的主要活动，沉浸式体验" },
      { time: "12:00 - 14:00", content: "美食时间", detail: "找一家想吃的店好好吃一顿" }
    ],
    full: [
      { time: "09:00 - 10:30", content: "悠闲开场", detail: "不赶时间地出门，先吃个丰盛早餐" },
      { time: "10:30 - 12:30", content: "上午活动", detail: "精力最好的时段安排核心活动" },
      { time: "12:30 - 14:00", content: "午餐休息", detail: "找一家心仪的餐厅慢慢吃，饭后散步" },
      { time: "14:00 - 17:00", content: "下午探索", detail: "继续活动或换一个地方探索" },
      { time: "17:00 - 19:30", content: "黄昏收尾", detail: "看个夕阳，吃顿好的，完美结束" }
    ],
    night: [
      { time: "17:00 - 18:30", content: "黄昏出发", detail: "趁着天还没黑先出门逛逛" },
      { time: "18:30 - 20:00", content: "晚餐时间", detail: "找一家氛围好的餐厅吃晚餐" },
      { time: "20:00 - 22:00", content: "夜间活动", detail: "夜市、酒吧、散步或看场电影" }
    ]
  },

  backup: {
    rainy: {
      solo: "雨天在家也能很治愈：泡一杯热茶，放一部一直想看的电影，点一份外卖甜品，享受独处的惬意。",
      couple: "下雨天转战室内：找一家有氛围的咖啡馆待一下午，或者回家一起做顿饭、看一部老电影。",
      friends: "雨天聚会方案：去桌游吧玩一下午，或者找一家室内运动馆（保龄球/射箭/攀岩），照样嗨。",
      family: "雨天亲子方案：去科技馆或自然博物馆，室内不怕淋雨，孩子也能玩很久。"
    },
    tired: {
      solo: "太累就别勉强：把活动精简一半，只保留一个核心活动，其余时间找家咖啡馆坐着发呆就好。",
      couple: "精力不够就减负：砍掉一个活动，多留休息时间，找一家能躺着的懒人沙发咖啡馆。",
      friends: "大家都累就改聚餐：把户外活动改成家里 potluck 聚餐，点外卖 + 看综艺，轻松不累。",
      family: "孩子大人累了就回家：只玩半天，下午回家午睡 + 室内手工，别硬撑全天行程。"
    },
    budget: {
      solo: "预算不够就免费玩法：图书馆、免费展览、公园散步、骑行探索，一分不花也能过得很充实。",
      couple: "省钱也有浪漫：菜市场买食材回家一起做饭，公园野餐看夕阳，浪漫不一定要花钱。",
      friends: "低预算聚会：每人带一道菜的 potluck 派对，加上桌游和电影，人均不到 30 元。",
      family: "免费亲子方案：社区公园玩一天，带上自制的三明治和水果，孩子开心大人省钱。"
    }
  }
};

// ===== 工具函数 =====

// 随机打乱数组并取前 n 个
function shuffleAndPick(arr, n) {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(n, shuffled.length));
}

// 统一响应外壳
function ok(data) {
  return { success: true, data: data, error: null };
}

function fail(code, message) {
  return { success: false, data: null, error: { code: code, message: message } };
}

// 输入校验
const VALID = {
  mood: ['relax', 'lively', 'photo', 'budget'],
  people: ['solo', 'couple', 'friends', 'family'],
  budget: ['low', 'mid', 'high'],
  time: ['half', 'full', 'night']
};

function validateInput(input) {
  if (!input || typeof input !== 'object') {
    return fail('PARAM_INVALID', '请检查输入项是否完整');
  }

  // city 校验
  const city = (input.city || '').toString().trim();
  if (!city) {
    return fail('PARAM_INVALID', '请填写所在城市');
  }
  if (city.length > 20) {
    return fail('PARAM_INVALID', '城市名称过长');
  }

  // 枚举值校验
  const fields = ['mood', 'people', 'budget', 'time'];
  for (const field of fields) {
    if (!input[field] || !VALID[field].includes(input[field])) {
      return fail('PARAM_INVALID', '请检查输入项是否完整');
    }
  }

  // extra 可选字段：自定义偏好，trim 后 max 100 字符
  if (input.extra != null) {
    const extra = input.extra.toString().trim();
    if (extra.length > 100) {
      return fail('PARAM_INVALID', '额外偏好过长（最多 100 字）');
    }
  }

  return null; // 校验通过
}

// 本地规则版方案生成（第 3 阶段备用，主线为真实 AI）
function generatePlanLocal(input) {
  const mood = planData.mood[input.mood];
  const food = planData.food[input.budget];
  const schedule = planData.schedule[input.time];
  const activities = mood.activities[input.people];
  const photoSpots = mood.photo;
  const games = mood.games;
  const playlist = mood.playlist;

  return {
    theme: { title: mood.theme, subtitle: mood.subtitle },
    schedule: schedule,
    activities: shuffleAndPick(activities, 3),
    food: { title: food.title, icon: food.icon, items: shuffleAndPick(food.items, 3) },
    photoSpots: shuffleAndPick(photoSpots, 3),
    games: games,
    playlist: playlist,
    backup: {
      rainy: planData.backup.rainy[input.people],
      tired: planData.backup.tired[input.people],
      budget: planData.backup.budget[input.people]
    }
  };
}

// ===== 真实 AI 接入（第 3 阶段主线）=====

// 读取 AI Key（优先级：DASHSCOPE_API_KEY > OPENAI_API_KEY）
function getApiKey() {
  return process.env.DASHSCOPE_API_KEY || process.env.OPENAI_API_KEY || '';
}

// 构造 Prompt
function buildPrompt(input) {
  const moodMap = { relax: '想放松', lively: '想热闹', photo: '想拍照', budget: '想省钱' };
  const peopleMap = { solo: '一个人', couple: '两个人', friends: '朋友小队', family: '亲子家庭' };
  const budgetMap = { low: '低预算', mid: '适中', high: '想好好玩一次' };
  const timeMap = { half: '半天', full: '一天', night: '夜间' };

  return `你是一个周末娱乐计划助手。根据用户输入的条件，生成一份完整的周末方案。

用户输入条件：
<USER_TEXT>
城市：${input.city}
心情：${moodMap[input.mood]}
人数：${peopleMap[input.people]}
预算：${budgetMap[input.budget]}
时间：${timeMap[input.time]}
额外偏好：${(input.extra || '').toString().trim() || '无'}
</USER_TEXT>

请严格按照以下 JSON 结构返回，不要返回任何其他内容，不要使用 markdown 代码块：

{
  "theme": { "title": "主题标题", "subtitle": "副标题" },
  "schedule": [
    { "time": "09:00 - 10:30", "content": "环节名", "detail": "具体说明" }
  ],
  "activities": ["活动1", "活动2", "活动3"],
  "food": { "title": "美食分类", "icon": "emoji", "items": ["建议1", "建议2", "建议3"] },
  "photoSpots": ["拍照点1", "拍照点2", "拍照点3"],
  "games": ["游戏1", "游戏2", "游戏3"],
  "playlist": ["歌单1", "歌单2", "歌单3", "歌单4"],
  "backup": {
    "rainy": "雨天备用方案",
    "tired": "太累备用方案",
    "budget": "预算不够备用方案"
  }
}

要求：
1. 方案要结合城市本地特色，推荐该城市真实存在的地点或特色
2. 活动数量 3 个，美食 3 个，拍照点 3 个，游戏 3 个，歌单 4 个
3. 时间安排根据可用时间（半天/一天/夜间）调整
4. 备用方案要针对当前人数给出具体建议
5. 只返回 JSON，不要有任何额外文字
6. 不收集手机号、身份证、精确住址、真实支付信息
7. 不推荐危险、违法、高风险活动
8. 对营业时间、价格、天气等不确定信息提醒用户出发前确认
9. 全部使用中文输出`;
}

// 调用 AI API（OpenAI 兼容格式，30s 超时）
async function callAI(prompt, apiKey) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AI_TIMEOUT);
  try {
    const res = await fetch(`${AI_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages: [
          { role: 'system', content: '你是一个周末娱乐计划助手，擅长根据用户条件生成可执行的周末方案。只返回 JSON，不要 markdown。' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.8
      }),
      signal: controller.signal
    });
    if (!res.ok) {
      throw new Error(`AI HTTP ${res.status}`);
    }
    const data = await res.json();
    const content = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!content) {
      throw new Error('AI 返回内容为空');
    }
    return content;
  } finally {
    clearTimeout(timeout);
  }
}

// 解析 AI 返回内容（处理纯 JSON 和 ```json 包裹）
function parseAIResponse(content) {
  if (!content || typeof content !== 'string') return null;
  let text = content.trim();

  // 处理 ```json 包裹
  const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    text = jsonMatch[1].trim();
  }

  // 尝试直接解析
  try {
    return JSON.parse(text);
  } catch (e) {
    // 尝试提取第一个 { 到最后一个 } 之间的内容
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      try {
        return JSON.parse(text.slice(start, end + 1));
      } catch (e2) {
        return null;
      }
    }
    return null;
  }
}

// 校验 AI 返回结构
function validateAIResponse(data) {
  if (!data || typeof data !== 'object') return false;

  // theme 校验
  if (!data.theme || typeof data.theme.title !== 'string' || !data.theme.title ||
      typeof data.theme.subtitle !== 'string' || !data.theme.subtitle) return false;

  // schedule 校验
  if (!Array.isArray(data.schedule) || data.schedule.length === 0) return false;
  for (const item of data.schedule) {
    if (!item || typeof item.time !== 'string' || !item.time ||
        typeof item.content !== 'string' || !item.content ||
        typeof item.detail !== 'string' || !item.detail) return false;
  }

  // activities 校验
  if (!Array.isArray(data.activities) || data.activities.length === 0) return false;
  for (const a of data.activities) {
    if (typeof a !== 'string' || !a) return false;
  }

  // food 校验
  if (!data.food || typeof data.food.title !== 'string' || !data.food.title ||
      typeof data.food.icon !== 'string' || !data.food.icon ||
      !Array.isArray(data.food.items) || data.food.items.length === 0) return false;
  for (const f of data.food.items) {
    if (typeof f !== 'string' || !f) return false;
  }

  // photoSpots 校验
  if (!Array.isArray(data.photoSpots) || data.photoSpots.length === 0) return false;
  for (const p of data.photoSpots) {
    if (typeof p !== 'string' || !p) return false;
  }

  // games 校验
  if (!Array.isArray(data.games) || data.games.length === 0) return false;
  for (const g of data.games) {
    if (typeof g !== 'string' || !g) return false;
  }

  // playlist 校验
  if (!Array.isArray(data.playlist) || data.playlist.length === 0) return false;
  for (const p of data.playlist) {
    if (typeof p !== 'string' || !p) return false;
  }

  // backup 校验
  if (!data.backup || typeof data.backup.rainy !== 'string' || !data.backup.rainy ||
      typeof data.backup.tired !== 'string' || !data.backup.tired ||
      typeof data.backup.budget !== 'string' || !data.backup.budget) return false;

  return true;
}

// ===== 静态文件服务 =====

// MIME 类型映射
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

// 防路径遍历：确保解析后的路径在 web 目录内
function safeJoinPath(base, target) {
  // 去掉开头的分隔符，防止被 path.resolve 当作绝对路径
  const cleanTarget = target.replace(/^[\/\\]+/, '');
  const resolved = path.resolve(base, cleanTarget);
  if (!resolved.startsWith(base + path.sep) && resolved !== base) {
    return null;
  }
  return resolved;
}

function serveStatic(req, res, urlPath) {
  // 默认 index.html
  let filePath = urlPath === '/' ? '/index.html' : urlPath;
  const fullPath = safeJoinPath(WEB_DIR, filePath);

  if (!fullPath) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Forbidden');
    return;
  }

  fs.readFile(fullPath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    const mime = MIME[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mime });
    res.end(data);
  });
}

// ===== 读取 POST body =====
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    let tooLong = false;
    const chunks = [];
    req.on('data', chunk => {
      if (tooLong) return; // 已超限，丢弃后续数据但继续消费
      size += chunk.length;
      if (size > MAX_BODY) {
        tooLong = true;
        chunks.length = 0; // 释放内存
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (tooLong) {
        reject(new Error('TEXT_TOO_LONG'));
        return;
      }
      try {
        const raw = Buffer.concat(chunks).toString('utf-8');
        resolve(raw);
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

// ===== HTTP 服务器 =====
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const urlPath = url.pathname;

  // POST /api/plan
  if (req.method === 'POST' && urlPath === '/api/plan') {
    try {
      const raw = await readBody(req);
      let input;
      try {
        input = JSON.parse(raw);
      } catch (e) {
        const body = fail('PARAM_INVALID', '请求格式错误');
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(body));
        return;
      }

      const validationError = validateInput(input);
      if (validationError) {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(validationError));
        return;
      }

      // 读取 AI Key（优先级：DASHSCOPE_API_KEY > OPENAI_API_KEY）
      const apiKey = getApiKey();
      if (!apiKey) {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(fail('AI_KEY_MISSING', '服务未配置 AI Key，无法生成方案')));
        return;
      }

      // 调用真实 AI 生成方案
      try {
        const prompt = buildPrompt(input);
        const aiContent = await callAI(prompt, apiKey);
        const parsed = parseAIResponse(aiContent);
        if (!parsed || !validateAIResponse(parsed)) {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify(fail('AI_RESPONSE_INVALID', 'AI 返回内容异常，请重试')));
          return;
        }
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(ok(parsed)));
      } catch (e) {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(fail('AI_REQUEST_FAILED', 'AI 服务暂时不可用，请稍后再试')));
      }
    } catch (e) {
      if (e.message === 'TEXT_TOO_LONG') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(fail('TEXT_TOO_LONG', '输入内容过长')));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(fail('INTERNAL_ERROR', '服务异常，请稍后再试')));
    }
    return;
  }

  // GET 静态文件
  if (req.method === 'GET') {
    serveStatic(req, res, urlPath);
    return;
  }

  // 其他请求
  res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('405 Method Not Allowed');
});

server.listen(PORT, () => {
  const hasKey = !!getApiKey();
  console.log(`周末灵感盒服务已启动：http://localhost:${PORT}`);
  console.log(`第 3 阶段真实 AI 接入（${hasKey ? '已配置 Key' : '未配置 Key，将返回 AI_KEY_MISSING'}）`);
});
