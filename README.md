# 周末灵感盒

> AI 周末娱乐计划助手 · 生活娱乐赛道参赛作品

输入所在城市和心情、人数、预算、时间，AI 为你生成一份完整的周末方案——包含时间安排、推荐活动、美食、拍照打卡、互动游戏、氛围歌单，以及下雨天/太累了/预算不够三种备用方案。

## 功能特性

- **AI 生成周末方案**：基于城市和条件，生成 8 个模块的完整方案（主题、时间安排、推荐活动、美食、拍照、游戏、歌单、备用方案）
- **城市本地化**：方案会结合城市特色推荐具体地点（如成都的青羊宫、人民公园鹤鸣茶社、玉林路等）
- **自定义条件**：4 组标签（心情/人数/预算/时间）各支持"+ 自定义"内联输入，额外偏好 textarea 可补充任意需求
- **双栏工作台**：桌面端左条件右方案，移动端单栏自适应
- **错误产品化**：AI Key 缺失、请求失败、响应异常均有明确提示和重试按钮
- **一键复制方案**：纯文本格式，方便分享

## 技术栈

- **后端**：Node.js 原生 `http` 模块（无框架依赖），静态文件服务 + `/api/plan` API
- **前端**：原生 HTML / CSS / JavaScript（无框架无依赖）
- **AI**：OpenAI 兼容 API（阿里云 DashScope `qwen-plus` 模型）
- **部署**：Render

## 本地开发

### 环境要求

- Node.js >= 18

### 安装与运行

```bash
git clone https://github.com/0717lee/zhoumo-lingganhe.git
cd zhoumo-lingganhe
cp .env.example .env
# 编辑 .env，填入你的 DASHSCOPE_API_KEY
npm start
```

服务启动后访问 http://localhost:3000

### 环境变量

| 变量 | 说明 | 必填 |
|------|------|------|
| `DASHSCOPE_API_KEY` | 阿里云 DashScope API Key | 是 |
| `OPENAI_BASE_URL` | OpenAI 兼容接口地址 | 否（默认 DashScope 兼容模式） |
| `OPENAI_MODEL` | 模型名 | 否（默认 `qwen-plus`） |
| `PORT` | 服务端口 | 否（默认 3000） |

## 项目结构

```
├── server/
│   └── index.js          # Node 原生 http 服务（静态文件 + /api/plan API）
├── web/
│   ├── index.html        # 双栏工作台页面
│   ├── styles.css        # Warm Weekend Planner 样式
│   └── app.js            # 前端交互逻辑
├── .env.example          # 环境变量模板
├── render.yaml           # Render 部署配置
└── package.json
```

## API

### POST /api/plan

生成周末方案。

**请求体**：

```json
{
  "city": "成都",
  "mood": "relax",
  "people": "couple",
  "budget": "mid",
  "time": "full",
  "extra": "想去咖啡馆"
}
```

| 字段 | 类型 | 说明 | 枚举值 |
|------|------|------|--------|
| `city` | string | 所在城市（必填，max 20 字） | - |
| `mood` | string | 心情 | `relax` / `lively` / `photo` / `budget` |
| `people` | string | 人数 | `solo` / `couple` / `friends` / `family` |
| `budget` | string | 预算 | `low` / `mid` / `high` |
| `time` | string | 时间 | `half` / `full` / `night` |
| `extra` | string | 额外偏好（选填，max 100 字） | - |

**响应**：

```json
{
  "success": true,
  "data": {
    "theme": "蓉城慢时光",
    "subtitle": "一个人的成都松弛日",
    "schedule": [...],
    "activities": [...],
    "food": [...],
    "photoSpots": [...],
    "games": [...],
    "playlist": [...],
    "backup": [...]
  }
}
```

**错误码**：

| 错误码 | 说明 |
|--------|------|
| `PARAM_INVALID` | 输入参数校验失败 |
| `TEXT_TOO_LONG` | 请求体超过 20KB |
| `AI_KEY_MISSING` | 未配置 AI Key |
| `AI_REQUEST_FAILED` | AI 调用失败或超时 |
| `AI_RESPONSE_INVALID` | AI 返回内容无法解析 |

## 部署

项目包含 `render.yaml` Blueprint 配置，可在 Render 上一键部署：

1. Fork 本仓库
2. 在 Render 点击 "New +" → "Blueprint"，选择该仓库
3. 填入 `DASHSCOPE_API_KEY` 环境变量
4. 点击 "Apply"

## License

MIT
