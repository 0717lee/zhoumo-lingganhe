# 周末灵感盒 PLAN.md（MVP 开发计划）

> 版本：v1.1 · 阶段：MVP 开发前梳理 · 日期：2026-06-20
> 原则：分阶段推进，每阶段验收通过再进入下一阶段
> v1.1 变更：调整阶段划分（第 2 阶段本地规则版先不接 AI，第 3 阶段再接真实 AI），统一文件名与环境变量命名

---

## 1. 开发阶段总览

| 阶段 | 内容 | 产出 |
|------|------|------|
| 第 1 阶段 | 开发前梳理（文档） | PRD/UI/TECH/PLAN/progress ✅ 已完成 |
| 第 2 阶段 | 工程化改造 + 本地规则版 /api/plan | 前后端骨架 + 本地规则版接口（不接真实 AI） |
| 第 3 阶段 | 真实 AI 接入 | 替换为真实 AI 生成方案 |
| 第 4 阶段 | 联调与验收 | 本地验收通过 |
| 第 5 阶段 | 部署上线 | 在线 URL + 比赛截图 |

**阶段设计思路**：
- 第 2 阶段先用本地规则版跑通前后端工程化与接口契约，不依赖 AI Key
- 第 3 阶段再接入真实 AI，替换本地规则版，接口契约保持一致便于平滑切换
- 这样可以降低风险：工程问题与 AI 问题分阶段解决

---

## 2. 第 1 阶段：开发前梳理（已完成）

### 2.1 任务清单

- [x] 读取 `zhoumo-lingganhe.html`，理解现有结构
- [x] 创建 `docs/` 目录
- [x] 输出 `docs/PRD.md`
- [x] 输出 `docs/UI.md`
- [x] 输出 `docs/TECH.md`
- [x] 输出 `docs/PLAN.md`
- [x] 输出 `progress.md`
- [x] 文档口径修正（v1.1）：环境变量、文件名、阶段划分
- [x] 总结并停下，不进入编码

### 2.2 阶段产出

5 份文档，明确：核心用户、赛道价值、MVP 范围、AI 接入、输入输出、安全边界、移动端适配、验收标准。

---

## 3. 第 2 阶段：工程化改造 + 本地规则版 /api/plan

> 先不接真实 AI，用本地规则版跑通前后端工程化与接口契约。

### 3.1 任务清单

**工程骨架**：
- [ ] 创建 `package.json`（name / main / start 脚本 / engines）
- [ ] 创建 `.gitignore`（node_modules / .env / screenshots / *.log）
- [ ] 创建 `.env.example`（DASHSCOPE_API_KEY / OPENAI_BASE_URL / OPENAI_MODEL 占位符）
- [ ] 创建 `server/index.js`（Node 原生 http 服务器）

**后端本地规则版**：
- [ ] 实现静态文件服务（托管 web 目录，防路径遍历）
- [ ] 实现环境变量加载（自定义 loader，不依赖 dotenv）
- [ ] 实现 `/api/plan` POST 接口
- [ ] 实现输入校验（枚举值、长度、body 限制 20KB）
- [ ] 将原 `planData` 硬编码数据迁移到后端作为规则数据
- [ ] 实现本地规则版方案生成（参数组合 + 随机打乱）
- [ ] 实现统一响应外壳（success / data / error）
- [ ] 实现错误码处理（PARAM_INVALID / TEXT_TOO_LONG / INTERNAL_ERROR）

**前端工程化改造**：
- [ ] 创建 `web/` 目录
- [ ] 从 `zhoumo-lingganhe.html` 提取 HTML 到 `web/index.html`
- [ ] 从 `zhoumo-lingganhe.html` 提取 CSS 到 `web/styles.css`
- [ ] 从 `zhoumo-lingganhe.html` 提取 JS 到 `web/app.js`
- [ ] 删除 `app.js` 中的 `planData` 硬编码数据
- [ ] 改造 `generatePlan()` 为 `async` + `fetch('/api/plan')`
- [ ] 新增 `renderResult(data)` 数据驱动渲染
- [ ] 新增错误提示 UI 组件
- [ ] 新增加载态处理
- [ ] 保留标签选择交互
- [ ] 保留滚动动画
- [ ] 保留响应式断点

**本地测试**：
- [ ] `npm start` 可启动服务
- [ ] 访问根路径可看到前端页面
- [ ] POST `/api/plan` 返回本地规则版方案（结构正确）
- [ ] POST `/api/plan` 参数非法时返回 `PARAM_INVALID`
- [ ] 前端可完整走通"输入 → 生成 → 渲染"流程

### 3.2 验收标准

- `npm start` 可启动服务
- 前端页面视觉与原 HTML 一致（暖色生活杂志风）
- 表单 5 个输入项可正常选择
- 点击生成按钮调用 `/api/plan`，返回本地规则版方案
- 成功时正确渲染所有模块（主题/时间轴/活动/美食/拍照/游戏/歌单/备用）
- 失败时显示明确错误提示
- 加载态正常显示
- "换一个方案"按钮可重新生成
- 参数非法时返回 `PARAM_INVALID`
- **本阶段不涉及 AI Key 检查**（本地规则版不需要 Key）

---

## 4. 第 3 阶段：真实 AI 接入

> 替换本地规则版为真实 AI 生成，接口契约保持不变。

### 4.1 任务清单

- [ ] 实现 AI 调用模块（OpenAI 兼容格式，fetch 调用）
- [ ] 实现 Prompt 构造（含 `<USER_TEXT>` 隔离）
- [ ] 实现 AI 输出校验（必填字段 + 类型校验）
- [ ] 实现 Key 读取优先级（DASHSCOPE_API_KEY 主线 / OPENAI_API_KEY 回退）
- [ ] 实现 Key 缺失检查（返回 `AI_KEY_MISSING`，不假装成功）
- [ ] 实现 AI 调用失败处理（返回 `AI_REQUEST_FAILED`）
- [ ] 实现 AI 输出非法处理（返回 `AI_RESPONSE_INVALID`）
- [ ] 实现超时处理（30s）
- [ ] 切换 `/api/plan` 主线为真实 AI（本地规则版作为兜底保留）
- [ ] 本地测试（有 Key 走 AI，无 Key 报错）

### 4.2 验收标准

- 配置 `DASHSCOPE_API_KEY` 后，`/api/plan` 调用真实 AI 生成方案
- AI 返回方案结构正确，前端正常渲染
- 未配置 Key 时返回 `AI_KEY_MISSING`，前端显示明确错误
- AI 返回非 JSON 时返回 `AI_RESPONSE_INVALID`
- AI 调用超时/失败时返回 `AI_REQUEST_FAILED`
- 方案具备城市本地化能力（与本地规则版有明显差异）
- 不假装成功、不静默降级

---

## 5. 第 4 阶段：联调与验收

### 5.1 任务清单

- [ ] 本地联调（前端 + 后端 + 真实 AI）
- [ ] 功能验收（6 项功能）
- [ ] 安全验收（4 项安全）
- [ ] 移动端验收（390×844 截图）
- [ ] 桌面端验收（截图）
- [ ] 修复验收发现的问题
- [ ] 更新 `progress.md`

### 5.2 验收清单（对照 PRD 第 9 节）

**功能验收**：
- [ ] 表单 5 个输入项可正常选择/输入
- [ ] 点击生成调用 `/api/plan`
- [ ] 返回方案后正确渲染所有模块
- [ ] 换方案可重新生成
- [ ] 无 Key 时明确报错
- [ ] AI 非法结构时明确报错

**安全验收**：
- [ ] 前端无 AI Key（DASHSCOPE_API_KEY / OPENAI_API_KEY）
- [ ] .env 在 .gitignore
- [ ] 不收集敏感信息
- [ ] 输入参数后端校验

**移动端验收**：
- [ ] 390×844 正常显示
- [ ] 表单按钮可用
- [ ] 文字可读无截断

---

## 6. 第 5 阶段：部署上线

### 6.1 任务清单

- [ ] 初始化 git 仓库
- [ ] 确认 .gitignore 排除 .env / screenshots / node_modules
- [ ] 提交代码（package.json / server/ / web/ / docs/ / .env.example / .gitignore）
- [ ] 推送到 GitHub
- [ ] 部署到 Render（或同类平台）
- [ ] 配置环境变量（DASHSCOPE_API_KEY / OPENAI_BASE_URL / OPENAI_MODEL）
- [ ] 验证在线 URL 可访问
- [ ] 桌面端截图保存到 screenshots/
- [ ] 移动端截图（390×844）保存到 screenshots/
- [ ] 更新 `progress.md` 记录部署信息

### 6.2 验收标准

- 在线 URL 可正常访问
- 桌面端可完整走通生成方案流程
- 移动端可完整走通生成方案流程
- 截图作为比赛证据已保存
- `progress.md` 记录部署 URL 和截图清单

---

## 7. 关键决策点（已确认）

| 决策点 | 方案 | 状态 |
|--------|------|------|
| AI 提供商 | 阿里云 DashScope 兼容模式 | ✅ 已确认 |
| AI 模型 | qwen-plus | ✅ 已确认 |
| 部署平台 | Render | ✅ 已确认 |
| 保留原始 HTML | 保留 `zhoumo-lingganhe.html` 作为备份 | ✅ 已确认 |
| 环境变量命名 | DASHSCOPE_API_KEY / OPENAI_BASE_URL / OPENAI_MODEL（可选兼容 OPENAI_API_KEY） | ✅ 已确认 |
| 前端文件名 | web/index.html / web/styles.css / web/app.js | ✅ 已确认 |
| 阶段划分 | 第 2 阶段本地规则版 → 第 3 阶段真实 AI | ✅ 已确认 |

---

## 8. 风险与应对

| 风险 | 概率 | 应对 |
|------|------|------|
| AI 返回结构不稳定 | 高 | 后端严格校验，失败提示重试 |
| AI Key 配置问题 | 中 | 第 3 阶段启动检查，明确报错 |
| 移动端布局异常 | 中 | 390×844 截图验证 |
| 部署平台限制 | 低 | Render 已验证可用（安心办经验） |
| 端口冲突 | 低 | 使用 process.env.PORT |
| 本地规则版方案单一 | 中 | 第 2 阶段已知限制，第 3 阶段真实 AI 替换 |
| 接口契约不一致 | 低 | 第 2/3 阶段共用同一接口契约，平滑切换 |

---

## 9. 不做的事（明确排除）

- ❌ 不做用户系统
- ❌ 不做数据持久化
- ❌ 不做真实交易
- ❌ 不做地图/天气接入
- ❌ 不做社交功能
- ❌ 不做 App/小程序
- ❌ 不收集敏感信息
- ❌ 不假装 AI 成功
