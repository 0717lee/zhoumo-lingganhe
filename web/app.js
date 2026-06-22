/* ============================================
   周末灵感盒 · 周末计划工作台
   ============================================ */

// 当前选中项
const selections = {
  mood: 'relax',
  people: 'solo',
  budget: 'mid',
  time: 'full'
};

// 标签中文映射
const LABELS = {
  mood:   { relax: '想放松', lively: '想热闹', photo: '想拍照', budget: '想省钱' },
  people: { solo: '一个人', couple: '两个人', friends: '朋友小队', family: '亲子家庭' },
  budget: { low: '低预算', mid: '适中', high: '好好玩一次' },
  time:   { half: '半天', full: '一天', night: '夜间' }
};

// DOM 引用
const cityInput     = document.getElementById('cityInput');
const extraInput    = document.getElementById('extraInput');
const extraCount    = document.getElementById('extraCount');
const generateBtn   = document.getElementById('generateBtn');
const btnText       = document.getElementById('btnText');
const resultStage   = document.getElementById('resultStage');
const panelActions  = document.getElementById('panelActions');
const copyBtn       = document.getElementById('copyBtn');
const regenerateBtn = document.getElementById('regenerateBtn');

// 当前结果缓存（用于复制）
let currentPlan = null;
let currentCity = '';

// ---------- 标签选择交互 ----------
document.querySelectorAll('.tag-group').forEach(group => {
  const key = group.dataset.group;
  group.querySelectorAll('.tag-option').forEach(opt => {
    opt.addEventListener('click', () => {
      group.querySelectorAll('.tag-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      selections[key] = opt.dataset.value;
    });
  });
});

// ---------- 自定义标签按钮交互（内联输入区，不使用 window.prompt） ----------
const GROUP_LABELS = { mood: '心情', people: '人数', budget: '预算', time: '时间' };

// 关闭指定内联区并清空输入
function closeInline(inline) {
  if (!inline) return;
  inline.hidden = true;
  const input = inline.querySelector('.tag-inline-input');
  if (input) input.value = '';
  // 取消对应 + 自定义 按钮的 active 态
  const groupName = inline.dataset.group;
  const addBtn = document.querySelector(`.tag-add[data-group="${groupName}"]`);
  if (addBtn) addBtn.classList.remove('active');
}

// 关闭所有已展开的内联区（同时只允许一个展开，避免布局抖动）
function closeAllInline() {
  document.querySelectorAll('.tag-inline').forEach(closeInline);
}

// 展开指定组的内联区
function openInline(groupName) {
  closeAllInline();
  const inline = document.querySelector(`.tag-inline[data-group="${groupName}"]`);
  if (!inline) return;
  inline.hidden = false;
  const addBtn = document.querySelector(`.tag-add[data-group="${groupName}"]`);
  if (addBtn) addBtn.classList.add('active');
  const input = inline.querySelector('.tag-inline-input');
  if (input) input.focus();
}

// 确认输入：按「标签名：输入值」追加到额外偏好 textarea
function confirmInline(inline) {
  const groupName = inline.dataset.group;
  const label = GROUP_LABELS[groupName] || groupName;
  const input = inline.querySelector('.tag-inline-input');
  const value = (input.value || '').trim();
  if (!value) {
    input.focus();
    return;
  }

  const snippet = `${label}：${value}`;
  const current = extraInput.value.trim();
  const next = current ? `${current}；${snippet}` : snippet;

  // 避免通过 JS 追加绕过 textarea maxlength，保持前后端 100 字限制一致
  if (next.length > 100) {
    renderError('额外偏好最多 100 字，请删减后再添加');
    extraInput.focus();
    return;
  }

  // 避免重复追加完全相同的条目
  if (!current.includes(snippet)) {
    extraInput.value = next;
    updateExtraCount();
  }
  closeInline(inline);
  extraInput.focus();
}

// 绑定每个 + 自定义 按钮
document.querySelectorAll('.tag-add').forEach(btn => {
  btn.addEventListener('click', () => {
    const groupName = btn.dataset.group;
    const inline = document.querySelector(`.tag-inline[data-group="${groupName}"]`);
    if (!inline) return;
    if (!inline.hidden) {
      closeInline(inline);
    } else {
      openInline(groupName);
    }
  });
});

// 绑定每个内联区的确认/取消/键盘事件
document.querySelectorAll('.tag-inline').forEach(inline => {
  const input = inline.querySelector('.tag-inline-input');
  const confirmBtn = inline.querySelector('.tag-inline-confirm');
  const cancelBtn = inline.querySelector('.tag-inline-cancel');

  confirmBtn.addEventListener('click', () => confirmInline(inline));
  cancelBtn.addEventListener('click', () => closeInline(inline));

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      confirmInline(inline);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeInline(inline);
    }
  });
});

// ---------- 额外偏好字数计数 ----------
function updateExtraCount() {
  const len = extraInput.value.length;
  extraCount.textContent = `${len}/100`;
  extraCount.style.color = len >= 100 ? 'var(--clay)' : 'var(--ink-faint)';
}
extraInput.addEventListener('input', updateExtraCount);

// ---------- 按钮绑定 ----------
generateBtn.addEventListener('click', generatePlan);
regenerateBtn.addEventListener('click', generatePlan);
copyBtn.addEventListener('click', copyPlan);

// ---------- 初始化：渲染空状态 ----------
renderEmpty();

// ---------- 空状态 ----------
function renderEmpty() {
  panelActions.classList.remove('show');
  resultStage.innerHTML = `
    <div class="empty-state">
      <div class="empty-card">
        <div class="empty-card-icon">周末</div>
        <div class="empty-card-text">选好条件，点击生成<br>你的周末方案会出现在这里</div>
      </div>
      <div class="empty-grid">
        <div class="empty-block">路线</div>
        <div class="empty-block">餐食</div>
        <div class="empty-block">拍照</div>
        <div class="empty-block">备用</div>
      </div>
      <p class="empty-hint">左侧选择条件 → 点击生成</p>
    </div>`;
}

// ---------- 骨架屏 ----------
function renderSkeleton() {
  panelActions.classList.remove('show');
  resultStage.innerHTML = `
    <div class="skeleton">
      <div class="skel-theme"></div>
      <div class="skel-line w60"></div>
      <div class="skel-line w40"></div>
      <div class="skel-grid">
        <div class="skel-block"></div>
        <div class="skel-block"></div>
        <div class="skel-block"></div>
        <div class="skel-block"></div>
      </div>
      <div class="skel-text">正在整理路线…</div>
    </div>`;
}

// ---------- 错误卡片 ----------
function renderError(msg) {
  panelActions.classList.remove('show');
  resultStage.innerHTML = `
    <div class="error-card">
      <div class="error-card-icon">!</div>
      <div class="error-card-text">${escapeHtml(msg)}</div>
      <button class="error-card-retry" id="retryBtn">重试</button>
    </div>`;
  document.getElementById('retryBtn').addEventListener('click', generatePlan);
}

// ---------- Loading 状态 ----------
function setLoading(loading) {
  generateBtn.disabled = loading;
  regenerateBtn.disabled = loading;
  copyBtn.disabled = loading;
  if (loading) {
    btnText.textContent = '生成中…';
    renderSkeleton();
  } else {
    btnText.textContent = '生成周末方案';
  }
}

// ---------- 生成方案 ----------
async function generatePlan() {
  const city = cityInput.value.trim();

  if (!city) {
    renderError('请先填写所在城市');
    cityInput.focus();
    return;
  }

  setLoading(true);

  try {
    const extra = extraInput.value.trim();
    const res = await fetch('/api/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        city,
        mood: selections.mood,
        people: selections.people,
        budget: selections.budget,
        time: selections.time,
        ...(extra ? { extra } : {})
      })
    });

    const json = await res.json();

    if (!json.success) {
      setLoading(false);
      renderError(json.error?.message || '生成失败，请稍后重试');
      return;
    }

    currentPlan = json.data;
    currentCity = city;
    renderResult(json.data, city);
  } catch (err) {
    setLoading(false);
    renderError('网络异常，请检查连接后重试');
  }
}

// ---------- 渲染结果 ----------
function renderResult(data, city) {
  setLoading(false);
  panelActions.classList.add('show');

  const metaParts = [
    city,
    LABELS.mood[selections.mood],
    LABELS.people[selections.people],
    LABELS.budget[selections.budget],
    LABELS.time[selections.time]
  ];

  // 时间轴
  const scheduleHtml = (data.schedule || []).map(item => `
    <div class="tl-item">
      <div class="tl-time">${escapeHtml(item.time)}</div>
      <div class="tl-content">${escapeHtml(item.content)}</div>
      <div class="tl-detail">${escapeHtml(item.detail)}</div>
    </div>`).join('');

  // 2×2 信息卡
  const activitiesHtml = (data.activities || []).map(a => `<li>${escapeHtml(a)}</li>`).join('');
  const photoHtml      = (data.photoSpots || []).map(p => `<li>${escapeHtml(p)}</li>`).join('');
  const gamesHtml      = (data.games || []).map(g => `<li>${escapeHtml(g)}</li>`).join('');

  const foodItems = data.food ? (data.food.items || []) : [];
  const foodHtml = foodItems.map(f => `<li>${escapeHtml(f)}</li>`).join('');
  const foodTitle = data.food ? escapeHtml(data.food.title || '美食推荐') : '美食推荐';

  // 歌单
  const playlistHtml = (data.playlist || []).map(p => `<span>${escapeHtml(p)}</span>`).join('');

  // 备用方案
  const backup = data.backup || {};
  const backupHtml = [
    backup.rainy  ? `<div class="backup-card"><div class="backup-label">下雨天</div><div class="backup-text">${escapeHtml(backup.rainy)}</div></div>` : '',
    backup.tired  ? `<div class="backup-card"><div class="backup-label">太累了</div><div class="backup-text">${escapeHtml(backup.tired)}</div></div>` : '',
    backup.budget ? `<div class="backup-card"><div class="backup-label">预算不够</div><div class="backup-text">${escapeHtml(backup.budget)}</div></div>` : ''
  ].join('');

  resultStage.innerHTML = `
    <div class="result-content">

      <div class="card-theme">
        <div class="card-theme-title">${escapeHtml(data.theme?.title || '周末方案')}</div>
        <div class="card-theme-sub">${escapeHtml(data.theme?.subtitle || '')}</div>
        <div class="card-theme-meta">
          ${metaParts.map(p => `<span>${escapeHtml(p)}</span>`).join('')}
        </div>
      </div>

      <div>
        <div class="block-title">时间安排</div>
        <div class="timeline">${scheduleHtml}</div>
      </div>

      <div class="info-grid">
        <div class="info-card">
          <div class="info-card-title">推荐活动</div>
          <ul class="info-card-list">${activitiesHtml}</ul>
        </div>
        <div class="info-card">
          <div class="info-card-title">${foodTitle}</div>
          <ul class="info-card-list">${foodHtml}</ul>
        </div>
        <div class="info-card">
          <div class="info-card-title">拍照打卡</div>
          <ul class="info-card-list">${photoHtml}</ul>
        </div>
        <div class="info-card">
          <div class="info-card-title">互动游戏</div>
          <ul class="info-card-list">${gamesHtml}</ul>
        </div>
      </div>

      <div>
        <div class="block-title">氛围歌单</div>
        <div class="playlist-tags">${playlistHtml}</div>
      </div>

      <div>
        <div class="block-title">备用方案</div>
        <div class="backup-grid">${backupHtml}</div>
      </div>

    </div>`;

  // 重置复制按钮状态
  copyBtn.classList.remove('copied');
  copyBtn.textContent = '复制方案';
}

// ---------- 复制方案 ----------
function copyPlan() {
  if (!currentPlan) return;

  const text = formatPlanText(currentPlan, currentCity);

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(showCopied).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); showCopied(); } catch (e) {}
  document.body.removeChild(ta);
}

function showCopied() {
  copyBtn.classList.add('copied');
  copyBtn.textContent = '已复制';
  setTimeout(() => {
    copyBtn.classList.remove('copied');
    copyBtn.textContent = '复制方案';
  }, 2000);
}

// ---------- 格式化方案为纯文本 ----------
function formatPlanText(data, city) {
  const lines = [];
  lines.push(`周末灵感盒 · ${data.theme?.title || '周末方案'}`);
  lines.push(data.theme?.subtitle || '');
  lines.push('');
  lines.push(`城市：${city} · ${LABELS.mood[selections.mood]} · ${LABELS.people[selections.people]} · ${LABELS.budget[selections.budget]} · ${LABELS.time[selections.time]}`);
  lines.push('');

  lines.push('【时间安排】');
  (data.schedule || []).forEach(item => {
    lines.push(`${item.time} ${item.content}`);
    lines.push(`  ${item.detail}`);
  });
  lines.push('');

  lines.push('【推荐活动】');
  (data.activities || []).forEach(a => lines.push(`· ${a}`));
  lines.push('');

  if (data.food) {
    lines.push(`【${data.food.title || '美食推荐'}】`);
    (data.food.items || []).forEach(f => lines.push(`· ${f}`));
    lines.push('');
  }

  lines.push('【拍照打卡】');
  (data.photoSpots || []).forEach(p => lines.push(`· ${p}`));
  lines.push('');

  lines.push('【互动游戏】');
  (data.games || []).forEach(g => lines.push(`· ${g}`));
  lines.push('');

  lines.push('【氛围歌单】');
  (data.playlist || []).forEach(p => lines.push(`· ${p}`));
  lines.push('');

  const backup = data.backup || {};
  if (backup.rainy || backup.tired || backup.budget) {
    lines.push('【备用方案】');
    if (backup.rainy)  lines.push(`下雨天：${backup.rainy}`);
    if (backup.tired)  lines.push(`太累了：${backup.tired}`);
    if (backup.budget) lines.push(`预算不够：${backup.budget}`);
  }

  return lines.join('\n');
}

// ---------- HTML 转义 ----------
function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
