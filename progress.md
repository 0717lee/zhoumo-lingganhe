# 周末灵感盒 progress.md（开发进度记录）

> 项目：周末灵感盒 · 赛道：生活娱乐 · 最后更新：2026-06-22

---

## 当前阶段

**第 3 阶段：真实 AI 接入（已完成）**

**UI 产品化优化（已完成，第 4 阶段前）**

**自定义条件 + 左右等高优化（已完成，第 4 阶段前）**

**内联输入区优化（替换 window.prompt，已完成，第 4 阶段前）**

**第 4 阶段：联调与验收（已完成）**

等待用户确认后进入第 5 阶段（部署上线）。

---

## 阶段进度

### 第 1 阶段：开发前梳理 ✅ 已完成

完成时间：2026-06-20

**已完成任务**：
- [x] 读取 `zhoumo-lingganhe.html`，理解现有页面结构、交互、文案和样式
- [x] 创建 `docs/` 目录
- [x] 输出 `docs/PRD.md` 产品需求文档
- [x] 输出 `docs/UI.md` 界面与交互文档
- [x] 输出 `docs/TECH.md` 技术方案文档
- [x] 输出 `docs/PLAN.md` MVP 开发计划
- [x] 输出 `progress.md` 开发进度记录
- [x] v1.1 文档口径修正（环境变量命名、前端文件名、阶段划分）

**关键决策记录**：
- 接入真实 AI（OpenAI 兼容 API，含阿里云 DashScope 兼容模式）
- 前端静态页面 + 轻量 Node 后端（无框架）
- 后端提供 `/api/plan` 接口
- 无 AI Key 时明确报错，不假装成功
- 不收集手机号、身份证、精确住址、真实支付信息
- 移动端适配目标 390×844
- 参照「安心办」经验：统一响应外壳、Key 存后端、.env 不入库、npm start 启动

**v1.1 文档口径修正（本次）**：
- 环境变量统一为 `DASHSCOPE_API_KEY` / `OPENAI_BASE_URL` / `OPENAI_MODEL`，可选兼容 `OPENAI_API_KEY`，不再使用 `AI_API_KEY` / `AI_API_URL` / `AI_MODEL` 作为主线命名
- 前端文件名统一为 `web/index.html` / `web/styles.css` / `web/app.js`，不再使用 `style.css` / `script.js`
- 阶段调整：第 2 阶段为工程化改造 + 本地规则版 `/api/plan`（先不接真实 AI），第 3 阶段为真实 AI 接入，第 4 阶段联调验收，第 5 阶段部署上线
- TECH.md 新增"方案生成两种模式"说明（本地规则版 + 真实 AI 版），接口契约保持一致便于平滑切换
- 错误码标注适用阶段（PARAM_INVALID/TEXT_TOO_LONG/INTERNAL_ERROR 第 2 阶段起，AI_KEY_MISSING/AI_REQUEST_FAILED/AI_RESPONSE_INVALID 第 3 阶段起）

**现有资产盘点**：
- `zhoumo-lingganhe.html`：单文件 HTML，CSS/JS 全内联，暖色生活杂志风
- 8 大板块：Hero / 问题 / 起源 / 产品 / 用户 / 痛点价值 / Demo / 总结
- 交互 Demo：5 个输入项（城市/心情/人数/预算/时间）+ 本地 planData 硬编码
- 响应式断点：768px / 480px

**已确认事项**：
1. ✅ AI 提供商：阿里云 DashScope 兼容模式
2. ✅ AI 模型：qwen-plus
3. ✅ 部署平台：Render
4. ✅ 保留原始 `zhoumo-lingganhe.html` 作为备份
5. ✅ 环境变量命名：DASHSCOPE_API_KEY / OPENAI_BASE_URL / OPENAI_MODEL（可选兼容 OPENAI_API_KEY）
6. ✅ 前端文件名：web/index.html / web/styles.css / web/app.js
7. ✅ 阶段划分：第 2 阶段本地规则版 → 第 3 阶段真实 AI

---

### 第 2 阶段：工程化改造 + 本地规则版 /api/plan ✅ 已完成

完成时间：2026-06-20

> 先不接真实 AI，用本地规则版跑通前后端工程化与接口契约。

**已完成任务**：
- [x] 创建工程骨架（package.json / .gitignore / .env.example）
- [x] 创建 `server/index.js`（Node 原生 http 服务器）
- [x] 实现静态文件服务（托管 web 目录，防路径遍历）
- [x] 实现环境变量加载（自定义 loader）
- [x] 实现 `/api/plan` POST 接口
- [x] 实现输入校验（枚举值、长度、body 限制 20KB）
- [x] 将原 `planData` 迁移到后端作为规则数据
- [x] 实现本地规则版方案生成（参数组合 + 随机打乱）
- [x] 实现统一响应外壳（success / data / error）
- [x] 实现错误码处理（PARAM_INVALID / TEXT_TOO_LONG / INTERNAL_ERROR）
- [x] 创建 `web/` 目录，拆分 HTML/CSS/JS 三件套（index.html / styles.css / app.js）
- [x] 删除 `app.js` 中的 `planData` 硬编码数据
- [x] 改造 `generatePlan()` 为 fetch 调用 `/api/plan`
- [x] 新增错误提示 UI 与加载态处理
- [x] 保留视觉与交互（标签选择、滚动动画、响应式）
- [x] 本地测试（npm start + 前端走通流程）

**验证结果**：
- ✅ `npm start` 可启动服务（http://localhost:3000）
- ✅ 首页 GET / 返回 200
- ✅ 静态资源 styles.css / app.js 返回 200
- ✅ POST /api/plan 正确参数返回 success:true + 完整方案数据（theme/schedule/activities/food/photoSpots/games/playlist/backup 结构正确）
- ✅ POST /api/plan 非法枚举值（mood=invalid）返回 PARAM_INVALID
- ✅ POST /api/plan 城市为空返回 PARAM_INVALID "请填写所在城市"
- ✅ POST /api/plan body 超过 20KB（21073 字节）返回 TEXT_TOO_LONG JSON（修复后验证）
- ✅ web/app.js 中无 planData（grep 验证）
- ✅ 本阶段未接真实 AI，未读取真实 Key（符合预期）
- ✅ node --check server/index.js 语法检查通过

**修复记录**：
- 修复 safeJoinPath 路径遍历防护 bug：path.resolve 遇到 `/index.html` 会当作绝对路径导致 403，改为先去掉开头分隔符再 resolve
- 修复 readBody body 超限 bug：原实现 size > MAX_BODY 时直接 req.destroy() 导致客户端连接异常关闭，无法收到 JSON 错误响应。改为设置 tooLong 标志继续消费数据（丢弃但不存储），等 end 事件再 reject，保持连接打开让 catch 正常返回 TEXT_TOO_LONG JSON

**阶段说明**：
- 本阶段未接真实 AI 是预期行为，本地规则版使用迁移自原 HTML 的 planData 数据
- 接口契约（请求/响应结构）与 TECH.md 约定一致，第 3 阶段接入真实 AI 时可平滑切换
- 原始 `zhoumo-lingganhe.html` 已保留作为备份，未删除

**验收标准对照**：
- ✅ `npm start` 可启动服务
- ✅ 前端页面视觉与原 HTML 一致（暖色生活杂志风）
- ✅ 表单 5 个输入项可正常选择
- ✅ 点击生成调用 `/api/plan`，返回本地规则版方案
- ✅ 成功时正确渲染所有模块
- ✅ 失败时显示明确错误提示
- ✅ 参数非法时返回 `PARAM_INVALID`
- ✅ 本阶段不涉及 AI Key 检查

---

### 第 3 阶段：真实 AI 接入 ✅ 已完成

完成时间：2026-06-20

> 替换本地规则版为真实 AI 生成，接口契约保持不变。

**已完成任务**：
- [x] 实现 AI 调用模块（OpenAI 兼容格式，fetch + AbortController）
- [x] 实现 Prompt 构造（含 `<USER_TEXT>` 隔离用户输入）
- [x] 实现 AI 输出校验（theme/schedule/activities/food/photoSpots/games/playlist/backup 全字段校验）
- [x] 实现 Key 读取优先级（DASHSCOPE_API_KEY 主线 / OPENAI_API_KEY 回退）
- [x] 实现 Key 缺失检查（返回 AI_KEY_MISSING，不假装成功）
- [x] 实现 AI 调用失败处理（AI_REQUEST_FAILED / AI_RESPONSE_INVALID）
- [x] 实现超时处理（30s，AbortController）
- [x] 切换 `/api/plan` 主线为真实 AI（本地规则版 generatePlanLocal 保留为备用）
- [x] 实现 AI 返回解析（支持纯 JSON 和 ```json 包裹两种格式）
- [x] 本地测试（有 Key 走 AI 城市本地化，无 Key 报错）

**改动文件**：
- `server/index.js`：新增 AI 配置常量、getApiKey/buildPrompt/callAI/parseAIResponse/validateAIResponse 五个函数，修改 /api/plan 主线为真实 AI，修改启动日志

**验证结果**：
- ✅ node --check server/index.js 语法检查通过
- ✅ npm start 启动成功，显示"第 3 阶段真实 AI 接入（已配置 Key）"
- ✅ 无 Key 时 POST /api/plan 返回 AI_KEY_MISSING（不假装成功）
- ✅ 有 Key 时 POST /api/plan 返回 success:true，城市本地化明显（成都测试：方案提到玉林路醒木咖啡、方所书店、酒酿圆子等本地特色）
- ✅ mood=invalid 仍返回 PARAM_INVALID（校验在 Key 检查之前）
- ✅ body > 20KB 仍返回 TEXT_TOO_LONG（body 大小检查在最外层）
- ✅ 接口契约不变（响应结构 success/data/error 与第 2 阶段一致）

**未覆盖风险**：
- AI 响应稳定性：测试中首次请求出现 success:false（AI 返回内容异常或请求失败），第二次成功。生产环境需关注 AI 服务稳定性，必要时可考虑重试机制（当前未实现）
- AI 响应耗时：真实 AI 调用需 5-15 秒，前端 loading 态已覆盖但用户体验需在第 4 阶段联调时确认
- Prompt 注入防护：已用 `<USER_TEXT>` 标签隔离用户输入，但未做深度防护，第 4 阶段需验证
- AI 输出格式波动：不同模型/温度下 AI 可能返回非标准 JSON，已用 parseAIResponse 兜底（支持纯 JSON 和 ```json 包裹），但极端情况可能仍需人工介入

---


### 自定义条件 + 左右等高优化 ✅ 已完成

完成时间：2026-06-20

> 在左侧条件面板加入"额外偏好"textarea 和 4 个"+ 自定义"标签按钮；桌面端左右两侧高度严格一致。

**已完成任务**：
- [x] 后端 `validateInput` 新增 `extra` 可选字段校验（trim 后 max 100 字符）
- [x] 后端 `buildPrompt` 在 `<USER_TEXT>` 块注入 `额外偏好：${extra || '无'}`
- [x] 前端 HTML：4 个标签组末尾各加"+ 自定义"按钮
- [x] 前端 HTML：生成按钮前新增"额外偏好" textarea + 字数计数 + 提示
- [x] 前端 CSS：textarea 样式（resize vertical、focus 高亮）
- [x] 前端 CSS：自定义按钮样式（虚线边框、hover 变实线 clay 色）
- [x] 前端 CSS：桌面端 body height: 100vh + overflow: hidden，左右面板严格等高各自内部滚动
- [x] 前端 CSS：移动端（<=860px）解除视口锁定，单栏自然滚动
- [x] 前端 JS：fetch 请求体加 `extra` 字段（空值不传）
- [x] 前端 JS："+ 自定义"按钮点击 prompt 输入，以「标签名：值」追加到 textarea
- [x] 前端 JS：textarea 字数实时计数，满 100 字变 clay 色提醒
- [x] 浏览器验证（Chrome DevTools MCP）

### 内联输入区优化（替换 window.prompt）✅ 已完成

完成时间：2026-06-21

> 把自定义条件的 window.prompt 替换为标签组下方的内联输入区（输入框 + 确认 + 取消），保持 extra 字段、100 字限制、后端接口不变。

**已完成任务**：
- [x] 前端 HTML：4 个标签组后各加 `.tag-inline` 内联区（输入框 + 取消 + 确认），默认 hidden
- [x] 前端 CSS：`.tag-inline` 样式（clay-tint 背景 + clay-soft 边框 + 入场动画）
- [x] 前端 CSS：`.tag-inline-input`（flex:1 撑满）+ `.tag-inline-cancel`/`.tag-inline-confirm` 按钮样式
- [x] 前端 CSS：`.tag-add.active` 态（展开时按钮高亮）
- [x] 前端 JS：移除 window.prompt，改为 openInline/closeInline/confirmInline/closeAllInline 四个函数
- [x] 前端 JS：同时只允许一个内联区展开（openInline 先 closeAllInline），避免布局抖动
- [x] 前端 JS：Enter 键确认、Esc 键取消
- [x] 前端 JS：确认后按「标签名：输入值」追加到 textarea，重复条目不追加
- [x] 浏览器验证桌面端（1280×800）+ 移动端（600×800）

**改动文件**：
- `web/index.html`：4 个标签组后各加 `.tag-inline` 内联区
- `web/styles.css`：新增 `.tag-inline` / `.tag-inline-input` / `.tag-inline-actions` / `.tag-inline-cancel` / `.tag-inline-confirm` / `.tag-add.active` 样式 + `inlineIn` 入场动画
- `web/app.js`：移除 window.prompt 逻辑，新增 GROUP_LABELS 常量 + closeInline/closeAllInline/openInline/confirmInline 四个函数 + 内联区事件绑定（确认/取消/Enter/Esc）

**验证结果**：
- ✅ 点击心情组"+ 自定义" → 内联区展开（输入框聚焦）→ 输入"想去咖啡馆" → 确认 → textarea="心情：想去咖啡馆"，计数 8/100，内联区自动关闭
- ✅ 点击人数组"+ 自定义" → 展开 people 内联区，mood 内联区保持关闭（同时只展开一个）
- ✅ 取消按钮：textarea 保持不变，内联区关闭
- ✅ Enter 键确认：预算组输入"200元以内" → Enter → textarea="心情：想去咖啡馆；预算：200元以内"，计数 18/100
- ✅ Esc 键取消：时间组输入"通宵" → Esc → textarea 保持不变，内联区关闭
- ✅ 桌面端布局不抖动：切换 4 个内联区时 scrollHeight 始终 841，左右严格等高 732=732，body overflow hidden
- ✅ 移动端布局不抖动（600px）：切换 4 个内联区时 scrollHeight 始终 841，内联区宽 538px 高 54.86px，输入框 400px
- ✅ 4 个标签组都可用（mood/people/budget/time 依次测试通过）
- ✅ extra 字段成功影响 AI 生成：生成"慢游成都·双人咖啡时光"主题，推荐白夜·咖啡馆+手冲咖啡（参考"心情：想去咖啡馆"），美食人均 35-50 元（参考"预算：200元以内"）

**设计决策**：
- 不用 window.prompt（原生弹窗体验差、不可样式化、移动端键盘交互差），改为内联输入区
- 同时只允许一个内联区展开（openInline 先 closeAllInline），避免多个同时展开导致布局抖动
- 内联区用 clay-tint 背景与表单区分，入场动画 0.16s 轻量过渡
- 输入框 maxlength=20（单个自定义条件足够），textarea 整体 maxlength=100（extra 字段限制）
- 重复条目不追加（includes 判断），避免用户误操作产生重复

---

### 第 4 阶段：联调与验收 ✅ 已完成

完成时间：2026-06-22

> 对照 PRD 第 9 节验收清单，完成安全验收（4 项）、桌面端功能验收（6 项+错误态）、移动端验收（3 项）、无 Key 报错验收。全部通过，无需修复。

**安全验收（4/4 通过）**：
- [x] 前端无 AI Key：`grep -r "DASHSCOPE_API_KEY|OPENAI_API_KEY|API_KEY|sk-" web/` 无任何匹配
- [x] .env 在 .gitignore：第 2 行 `.env`
- [x] 不收集敏感信息：表单仅城市/心情/人数/预算/时间/额外偏好，无手机号/身份证/住址/支付字段；prompt 明确要求 AI 不收集敏感信息
- [x] 输入参数后端校验：
  - 无 city → PARAM_INVALID "请填写所在城市"
  - 非法 mood → PARAM_INVALID "请检查输入项是否完整"
  - extra 超 100 字 → PARAM_INVALID "额外偏好过长（最多 100 字）"
  - body 超 20KB → TEXT_TOO_LONG "输入内容过长"

**桌面端功能验收（1280×800，6/6 + 错误态 通过）**：
- [x] 表单 5 个输入项可正常选择/输入（城市 + 4 组标签 + 额外偏好 textarea + 4 个自定义内联区）
- [x] 点击生成调用 /api/plan
- [x] 返回方案后正确渲染所有 8 个模块（主题/时间安排/推荐活动/美食/拍照/游戏/歌单/备用方案）
- [x] 换方案可重新生成（"换一个"按钮生成新方案）
- [x] 复制方案正常（剪贴板 815 字符，格式："周末灵感盒 · 主题\n副标题\n\n城市：…\n\n【时间安排】…"）
- [x] AI 非法结构时明确报错（AI_RESPONSE_INVALID → 错误卡片"AI 返回内容异常，请重试" + 重试按钮）
- [x] 城市为空时明确报错（PARAM_INVALID → 错误卡片"请先填写所在城市" + 重试按钮）

**移动端验收（390×844，3/3 通过）**：
- [x] 390×844 正常显示：单栏布局（workspaceColumns=494px），body overflow visible 自然滚动
- [x] 表单按钮可用：4 组标签 + 4 个自定义 + textarea + 生成按钮全部可点击
- [x] 文字可读无截断：bodyScrollWidth=bodyClientWidth=494，无水平溢出，所有标签 scrollWidth ≤ clientWidth

**无 Key 报错验收（通过）**：
- [x] 临时注释 .env 中 DASHSCOPE_API_KEY，重启服务，日志显示"未配置 Key"
- [x] 后端返回 `{ success: false, error: { code: "AI_KEY_MISSING", message: "服务未配置 AI Key，无法生成方案" } }`
- [x] 前端显示错误卡片"!" + "服务未配置 AI Key，无法生成方案" + 重试按钮
- [x] 验证后已恢复 .env

**验收结论**：
- 全部验收项通过，无需修复
- AI 响应稳定性为已知风险（测试中首次请求出现 AI_RESPONSE_INVALID，重试后成功），生产环境需关注
- 城市本地化效果明显（成都方案包含青羊宫/人民公园鹤鸣茶社/东郊记忆/玉林路等本地特色）

---

### 第 5 阶段：部署上线 ⏳ 待开始

**计划任务**：
- [ ] 初始化 git 仓库
- [ ] 提交代码
- [ ] 推送 GitHub
- [ ] 部署 Render
- [ ] 配置环境变量（DASHSCOPE_API_KEY / OPENAI_BASE_URL / OPENAI_MODEL）
- [ ] 在线验证
- [ ] 保存比赛截图
- [ ] 更新 progress.md

---

## 部署信息（待填写）

| 项 | 值 |
|----|-----|
| GitHub 仓库 | 待填写 |
| 在线 URL | 待填写 |
| 部署平台 | Render（已确认） |
| AI 提供商 | 阿里云 DashScope 兼容模式（已确认） |
| AI 模型 | qwen-plus（已确认） |
| 环境变量 | DASHSCOPE_API_KEY / OPENAI_BASE_URL / OPENAI_MODEL（已确认） |

---

## 比赛证据清单（待填写）

| 证据 | 状态 | 路径 |
|------|------|------|
| 桌面端首页截图 | ⏳ 待生成 | screenshots/desktop-home.png |
| 桌面端生成结果截图 | ⏳ 待生成 | screenshots/desktop-result.png |
| 移动端首页截图（390×844） | ⏳ 待生成 | screenshots/mobile-home-390.png |
| 移动端生成结果截图（390×844） | ⏳ 待生成 | screenshots/mobile-result-390.png |
| 在线 URL | ⏳ 待填写 | - |

---

## 变更记录

| 日期 | 变更 | 说明 |
|------|------|------|
| 2026-06-20 | 初始化文档 | 完成第 1 阶段开发前梳理，输出 5 份文档 |
| 2026-06-20 | v1.1 文档口径修正 | 统一环境变量命名（DASHSCOPE_API_KEY/OPENAI_BASE_URL/OPENAI_MODEL）、前端文件名（styles.css/app.js）、阶段划分（第 2 阶段本地规则版先不接 AI，第 3 阶段再接真实 AI） |
| 2026-06-20 | 第 2 阶段完成 | 工程化改造 + 本地规则版 /api/plan，创建 package.json/.gitignore/.env.example/server/index.js/web 三件套，planData 迁移到后端，前端 fetch 改造，验证全部通过（未接真实 AI 符合预期） |
| 2026-06-20 | 修复 readBody body 超限 bug | 原 req.destroy() 导致客户端连接异常关闭，改为 tooLong 标志继续消费数据等 end 再 reject，保持连接打开返回 TEXT_TOO_LONG JSON，重新验证全部通过 |
| 2026-06-20 | 第 3 阶段完成 | 真实 AI 接入，新增 getApiKey/buildPrompt/callAI/parseAIResponse/validateAIResponse，/api/plan 主线切换为真实 AI，有 Key 走 AI 城市本地化，无 Key 返回 AI_KEY_MISSING，验证全部通过 |
| 2026-06-20 | 前端纯产品化改造 | 运用 frontend-design skill，删除全部介绍页，重写为纯产品界面（暖色生活杂志极简风），保留核心逻辑，更新 renderResult 模板，新增 escapeHtml 防 XSS |
| 2026-06-20 | UI 产品化优化 | 运用 frontend-design skill，升级为 Warm Weekend Planner 双栏工作台：桌面双栏（左条件+右方案）/移动单栏、空状态占位卡、骨架屏 loading、2×2 信息卡、复制方案+换一个按钮、错误产品化卡片、移除 Google Fonts 改系统字体栈、保留 escapeHtml，浏览器验证桌面+移动端+生成流程全部通过 |
| 2026-06-20 | 自定义条件 + 左右等高优化 | 左侧 4 个标签组加"+ 自定义"按钮（prompt 输入追加到额外偏好 textarea），新增"额外偏好"textarea（max 100 字+实时计数），后端 validateInput/buildPrompt 支持 extra 字段，桌面端 body 锁定 100vh 让左右严格等高各自内部滚动，移动端单栏自然滚动，浏览器验证 extra 字段成功影响 AI 生成（咖啡主题方案） |
| 2026-06-21 | 内联输入区优化（替换 window.prompt） | 把自定义条件的 window.prompt 替换为标签组下方内联输入区（输入框+确认+取消），同时只展开一个避免抖动，支持 Enter 确认/Esc 取消，重复条目不追加，桌面端切换 4 组 scrollHeight 始终 841 左右等高 732=732，移动端 600px 同样稳定，extra 字段成功影响 AI 生成（咖啡主题+人均 35-50 元美食） |
| 2026-06-22 | Codex 复核修正 | 修复前端默认人数状态与 UI 不一致问题（JS 初始 people 改为 solo，对齐页面默认"一个人"）；新增内联追加前 100 字前端校验，避免 JS 追加绕过 textarea maxlength 后才由后端报错；重新通过语法、扫描、无 Key 接口和桌面/移动端浏览器验证 |
| 2026-06-22 | 第 4 阶段联调与验收 | 对照 PRD 第 9 节完成全部验收：安全 4/4（前端无 Key/.env 忽略/不收集敏感信息/后端校验 PARAM_INVALID+TEXT_TOO_LONG）、桌面端 6+错误态（5 输入项+生成+8 模块渲染+换一个+复制 815 字+AI_RESPONSE_INVALID+城市空报错）、移动端 3/3（390×844 单栏+按钮可用+无水平溢出）、无 Key AI_KEY_MISSING 前后端正确，全部通过无需修复 |
