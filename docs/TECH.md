# 周末灵感盒 TECH.md（技术方案文档）

> 版本：v1.1 · 阶段：MVP 开发前梳理 · 日期：2026-06-20
> 原则：保持简单，前端静态页面 + 轻量 Node 后端
> v1.1 变更：统一环境变量命名、前端文件名，新增本地规则版与真实 AI 版两阶段说明

---

## 1. 技术栈总览

| 层 | 技术 | 说明 |
|----|------|------|
| 前端 | 原生 HTML / CSS / JavaScript | 静态页面，无框架，无构建工具 |
| 后端 | Node.js 原生 http 模块 | 轻量服务器，无 Express 依赖 |
| AI | OpenAI 兼容 API | 含阿里云 DashScope 兼容模式 |
| 部署 | Render 或同类平台 | 静态页面 + 轻量后端 |

**为什么不用框架**：
- MVP 保持简单，减少依赖
- 现有 HTML 已是单文件，拆分后即可使用
- Node 原生 http 模块足够处理单接口

---

## 2. 目录结构

```
LifestyleEntertainment/
├── docs/                    # 开发文档
│   ├── PRD.md
│   ├── UI.md
│   ├── TECH.md
│   └── PLAN.md
├── server/                  # 后端
│   └── index.js             # Node 服务器（单文件）
├── web/                     # 前端静态文件
│   ├── index.html           # 主页面（从 zhoumo-lingganhe.html 改造）
│   ├── styles.css           # 样式（从 HTML 内联提取）
│   └── app.js               # 脚本（从 HTML 内联提取并改造）
├── screenshots/             # 比赛证据截图（不入库）
├── .env.example             # 环境变量示例
├── .env                     # 真实环境变量（不入库）
├── .gitignore
├── package.json
├── progress.md              # 开发进度记录
└── zhoumo-lingganhe.html    # 原始报名 HTML（保留备份）
```

---

## 3. 后端设计

### 3.1 服务器职责

1. 托管 `web/` 目录下的静态文件
2. 提供 `/api/plan` POST 接口
3. 生成周末方案（第 2 阶段本地规则版 / 第 3 阶段真实 AI 版）
4. 校验输入与输出
5. 返回统一响应外壳

### 3.2 接口定义

#### POST /api/plan

**请求**：

```http
POST /api/plan
Content-Type: application/json

{
  "city": "成都",
  "mood": "relax",
  "people": "couple",
  "budget": "mid",
  "time": "full"
}
```

**成功响应**（200）：

```json
{
  "success": true,
  "data": {
    "theme": { "title": "...", "subtitle": "..." },
    "schedule": [{ "time": "...", "content": "...", "detail": "..." }],
    "activities": ["..."],
    "food": { "title": "...", "icon": "...", "items": ["..."] },
    "photoSpots": ["..."],
    "games": ["..."],
    "playlist": ["..."],
    "backup": { "rainy": "...", "tired": "...", "budget": "..." }
  },
  "error": null
}
```

**失败响应**（200，业务错误）：

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "AI_KEY_MISSING",
    "message": "服务未配置 AI Key，无法生成方案"
  }
}
```

### 3.3 错误码

| 错误码 | 适用阶段 | 触发条件 | 用户提示 |
|--------|---------|---------|---------|
| `PARAM_INVALID` | 第 2 阶段起 | 参数缺失或非法值 | 请检查输入项是否完整 |
| `TEXT_TOO_LONG` | 第 2 阶段起 | body 超过 20KB | 输入内容过长 |
| `AI_KEY_MISSING` | 第 3 阶段起 | 未配置 AI Key | 服务未配置 AI Key，无法生成方案 |
| `AI_REQUEST_FAILED` | 第 3 阶段起 | AI 调用失败 | AI 服务暂时不可用，请稍后再试 |
| `AI_RESPONSE_INVALID` | 第 3 阶段起 | AI 返回结构非法 | AI 返回内容异常，请重试 |
| `INTERNAL_ERROR` | 第 2 阶段起 | 其他异常 | 服务异常，请稍后再试 |

### 3.4 输入校验规则

```javascript
// 枚举值校验
const VALID = {
  mood: ['relax', 'lively', 'photo', 'budget'],
  people: ['solo', 'couple', 'friends', 'family'],
  budget: ['low', 'mid', 'high'],
  time: ['half', 'full', 'night']
};

// city 校验
// - 必填，去空格后非空
// - 长度 ≤ 20 字符
// - 过滤敏感词（防止 prompt 注入）
```

### 3.5 方案生成（两种模式）

方案生成分两个阶段实现，接口契约（请求/响应结构）保持一致，便于平滑切换。

#### 3.5.1 本地规则版（第 2 阶段，不接真实 AI）

**用途**：先跑通前后端工程化与联调，不依赖 AI Key。

**实现方式**：
- 将原 `zhoumo-lingganhe.html` 中的 `planData` 硬编码数据迁移到后端
- `/api/plan` 根据输入参数（mood/people/budget/time）从规则数据中组合返回
- 保留原有的随机打乱逻辑（活动/美食/拍照点）
- 返回结构与真实 AI 版完全一致

**特点**：
- ✅ 不需要 AI Key，本地即可运行
- ✅ 响应快（无网络调用）
- ✅ 验证前后端工程化、接口契约、前端渲染
- ⚠️ 方案组合有限（4×4×3×3=144 种），无城市本地化能力
- ⚠️ 非比赛最终形态，第 3 阶段替换为真实 AI

#### 3.5.2 真实 AI 版（第 3 阶段，接入真实 AI）

**用途**：替换本地规则版，提供城市本地化、更丰富的方案生成。

**实现方式**：
- 调用 OpenAI 兼容 API（含阿里云 DashScope 兼容模式）
- 使用 Prompt 引导 AI 返回固定 JSON 结构
- 后端校验 AI 输出后才返回前端
- 无 Key 时返回 `AI_KEY_MISSING`，不假装成功、不静默降级到本地规则版

**切换策略**：
- 通过环境变量是否存在 AI Key 来判断走真实 AI 版还是本地规则版
- 第 3 阶段完成后，本地规则版代码可作为兜底保留（但主线为真实 AI）

#### 3.5.3 环境变量

主线命名（统一使用以下三个）：

```env
# .env
DASHSCOPE_API_KEY=sk-xxxxxxxxxxxx
OPENAI_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
OPENAI_MODEL=qwen-plus
PORT=3000
```

**命名说明**：
- `DASHSCOPE_API_KEY`：阿里云 DashScope API Key（主线）
- `OPENAI_BASE_URL`：OpenAI 兼容接口地址（DashScope 兼容模式地址）
- `OPENAI_MODEL`：模型名（如 qwen-plus）

**可选兼容**：
- 同时支持 `OPENAI_API_KEY` 作为备用 Key 来源（当 `DASHSCOPE_API_KEY` 未配置时回退读取）
- 不再使用 `AI_API_KEY` / `AI_API_URL` / `AI_MODEL` 作为主线命名

**Key 读取优先级**：
1. `DASHSCOPE_API_KEY`（主线）
2. `OPENAI_API_KEY`（可选兼容回退）
3. 都未配置 → 第 3 阶段返回 `AI_KEY_MISSING`

#### 3.5.4 Prompt 设计（真实 AI 版）

使用 `<USER_TEXT>` 分隔符隔离用户输入与系统指令：

```
你是一个周末娱乐计划助手。根据用户输入的条件，生成一份完整的周末方案。

用户输入条件：
<USER_TEXT>
城市：成都
心情：想放松
人数：两个人
预算：适中
时间：一天
</USER_TEXT>

请严格按照以下 JSON 结构返回，不要返回任何其他内容：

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
1. 方案要结合城市本地特色
2. 活动数量 3 个，美食 3 个，拍照点 3 个，游戏 3 个，歌单 4 个
3. 时间安排根据可用时间（半天/一天/夜间）调整
4. 备用方案要针对当前人数给出具体建议
5. 只返回 JSON，不要有任何额外文字
```

#### 3.5.5 AI 输出校验（真实 AI 版）

```javascript
// 校验函数（伪代码）
function validateAIResponse(data) {
  // 必填字段存在性
  if (!data.theme?.title || !data.theme?.subtitle) return false;
  if (!Array.isArray(data.schedule) || data.schedule.length === 0) return false;
  if (!Array.isArray(data.activities) || data.activities.length === 0) return false;
  if (!data.food?.title || !Array.isArray(data.food.items)) return false;
  if (!Array.isArray(data.photoSpots) || data.photoSpots.length === 0) return false;
  if (!Array.isArray(data.games) || data.games.length === 0) return false;
  if (!Array.isArray(data.playlist) || data.playlist.length === 0) return false;
  if (!data.backup?.rainy || !data.backup?.tired || !data.backup?.budget) return false;

  // 类型校验
  // schedule 每项必须有 time / content / detail
  // ...

  return true;
}
```

### 3.6 静态文件服务

```javascript
// 限制在 web 目录，防止路径遍历
// 请求路径包含 .. 时返回 403
// 只允许 GET 方法访问静态文件
```

### 3.7 环境变量加载

参考「安心办」经验，使用自定义 loader（不依赖 dotenv）：

```javascript
// 从项目根目录 .env 文件读取
// 格式：KEY=VALUE
// 忽略注释和空行
```

---

## 4. 前端设计

### 4.1 文件拆分

将 `zhoumo-lingganhe.html` 拆分为三个文件：

| 文件 | 内容 |
|------|------|
| `web/index.html` | HTML 结构（移除内联 CSS/JS） |
| `web/styles.css` | 所有样式（从 `<style>` 提取） |
| `web/app.js` | 脚本（从 `<script>` 提取并改造） |

### 4.2 前端改造要点

#### 4.2.1 删除本地数据

删除 `app.js` 中的 `planData` 对象（约 100 行硬编码数据），改由后端 `/api/plan` 提供。

#### 4.2.2 改造 generatePlan()

```javascript
async function generatePlan() {
  const city = document.getElementById('cityInput').value.trim();
  const payload = {
    city: city,
    mood: selections.mood,
    people: selections.people,
    budget: selections.budget,
    time: selections.time
  };

  // 加载态
  setLoading(true);

  try {
    const res = await fetch('/api/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await res.json();

    if (result.success) {
      renderResult(result.data);
    } else {
      showError(result.error.message);
    }
  } catch (err) {
    showError('网络异常，请稍后再试');
  } finally {
    setLoading(false);
  }
}
```

#### 4.2.3 渲染函数

保留现有 HTML 模板拼接方式，改为接收后端 `data` 渲染：

```javascript
function renderResult(data) {
  // data.theme → 主题横幅
  // data.schedule → 时间轴
  // data.activities → 活动卡
  // data.food → 美食卡
  // data.photoSpots → 拍照卡
  // data.games → 游戏卡
  // data.playlist → 歌单
  // data.backup → 备用方案
}
```

#### 4.2.4 错误提示 UI

在结果区上方新增错误提示组件：

```html
<div class="error-banner" id="errorBanner" style="display:none;">
  <span class="error-icon">⚠️</span>
  <span class="error-text"></span>
</div>
```

样式沿用暖色风格（珊瑚背景、圆角）。

---

## 5. 安全措施

### 5.1 AI Key 安全

- ✅ Key 只存在后端 `process.env.DASHSCOPE_API_KEY`（主线）/ `process.env.OPENAI_API_KEY`（可选回退）
- ✅ 前端代码无任何 Key 痕迹
- ✅ .env 在 .gitignore 中
- ✅ .env.example 只放占位符

### 5.2 输入安全

- ✅ 后端校验所有参数（枚举值、长度）
- ✅ city 字段过滤敏感词
- ✅ POST body 限制 20KB
- ✅ Prompt 用 `<USER_TEXT>` 隔离用户输入（真实 AI 版）

### 5.3 静态文件安全

- ✅ 静态文件限制在 web 目录
- ✅ 路径包含 `..` 返回 403
- ✅ 静态文件只允许 GET

### 5.4 错误信息脱敏

- ✅ 不向前端暴露内部错误堆栈
- ✅ 只返回用户可理解的错误提示

---

## 6. 部署方案

### 6.1 部署平台

Render 或同类平台（与「安心办」一致）。

### 6.2 部署配置

**package.json**：

```json
{
  "name": "zhoumo-lingganhe",
  "version": "1.0.0",
  "main": "server/index.js",
  "scripts": {
    "start": "node server/index.js"
  },
  "engines": {
    "node": ">=18"
  }
}
```

**环境变量（Render 后台配置）**：
- `DASHSCOPE_API_KEY`：真实 Key（主线）
- `OPENAI_BASE_URL`：OpenAI 兼容接口地址
- `OPENAI_MODEL`：模型名
- `PORT`：由平台自动注入

### 6.3 启动命令

```bash
npm start
```

### 6.4 .gitignore

```
node_modules/
.env
screenshots/
*.log
```

---

## 7. 与「安心办」经验对齐

| 经验项 | 本项目应用 |
|--------|-----------|
| 统一响应外壳 success/data/error | ✅ 采用 |
| AI Key 存后端环境变量 | ✅ 采用（DASHSCOPE_API_KEY 主线） |
| .env 不入库 | ✅ 采用 |
| npm start 启动命令 | ✅ 采用 |
| process.env.PORT 端口 | ✅ 采用 |
| AI 输出固定结构 + 校验 | ✅ 采用 |
| Prompt 用分隔符隔离 | ✅ 采用 `<USER_TEXT>` |
| POST body 限制 20KB | ✅ 采用 |
| 静态文件限制在 web 目录 | ✅ 采用 |
| 自定义 .env loader（不依赖 dotenv） | ✅ 采用 |

---

## 8. 技术风险与应对

| 风险 | 应对 |
|------|------|
| AI 返回非 JSON | 后端解析失败返回 `AI_RESPONSE_INVALID`，前端提示重试 |
| AI 返回字段缺失 | 后端校验函数拦截，返回 `AI_RESPONSE_INVALID` |
| AI 调用超时 | 设置超时（30s），返回 `AI_REQUEST_FAILED` |
| AI Key 未配置 | 第 3 阶段启动检查，返回 `AI_KEY_MISSING`，不假装成功 |
| 端口冲突 | 使用 `process.env.PORT`，启动前清理旧进程 |
| 移动端布局异常 | 390×844 视口截图验证 |
| 本地规则版方案单一 | 第 2 阶段已知限制，第 3 阶段真实 AI 替换 |
