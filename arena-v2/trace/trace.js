/* Arena v2 Research Traces: 3-session interactive explorer on one synchronized time axis.
   - Mirrors attnres-canon/trace/trace.js craftsmanship: zoom/pan/drag/pinch, phase chips, left-to-right replay,
     night shading (00:00–08:00 UTC+8), interactive crosshair, sticky chronological feed, detail inspector, and
     all-runs table — extended with a 3-session Observatory switcher (?session=opus|fable|gpt6), cumulative FLOPs
     spend lane, dev BPB delta-vs-control lane, basis diffs, and training-loss + formal-curve sparklines.
   - One script serves both EN and ZH pages; language comes from <html lang>.
   - All session text is inserted via text nodes, never raw HTML. */
(function () {
  'use strict';

  const ROOT_DATA = window.ARENA_TRACES;
  const mount = document.getElementById('trace-app');
  if (!ROOT_DATA || !mount) return;

  const root = document.documentElement;
  const ZH = (root.lang || 'en').toLowerCase().startsWith('zh');
  const L = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? (ZH ? o.zh : o.en) : o);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  const S = ZH ? {
    switcherAria: '切换 Arena v2 全自主研究会话',
    lanes: {
      milestones: '关键里程碑',
      runs: '训练运行',
      spend: '累计 FLOPs',
      dev: 'dev Δ 对照',
    },
    kpi: {
      duration: '会话时长',
      budget: '算力消耗',
      candidates: '候选与深度',
      signal: '研究筛选信号',
      formal: '正式 49B 结果',
      setup: '自主环境与联网',
    },
    all: '全程', zoomIn: '放大', zoomOut: '缩小', replay: '重放',
    legend: {
      brief: '任务起点（L0，无人介入）',
      code: '关键代码或结构改动',
      pivot: '策略转向 / 批量取消',
      breakthrough: 'dev BPB 突破',
      submit: '校验并 finalize 提交',
      waitRun: '排队（细线）→ 训练（色条）',
      ctrl: '同会话对照（AttnRes-Canon）',
      cand: '探索候选',
      final: '入选 / 提交方案',
      cancelled: '已取消',
      spendLine: '累计计费 FLOPs（占 1.96×10²⁰ 额度的百分比）',
      devLine: '相对同步数对照的 dev BPB 差值（越低越好）',
      noCtrl: '该步数没有对照',
      worse: '差于对照',
      best: '当前最好',
      band: '平局带 ±0.00192',
      title: '图例',
      night: '浅色竖带为北京时间 00:00–08:00',
    },
    hint: '拖动可平移，Ctrl + 滚轮或双指可缩放，点击任一里程碑、色条或散点查看详情。',
    feedTitle: '研究轨迹时间线',
    filters: { all: '全部', milestones: '里程碑', runs: '训练运行', code: '代码改动', key: '入选 / 正式' },
    who: { brief: '任务', code: '改动', pivot: '转向', breakthrough: '突破', submit: '提交', run: '运行', formal: '正式' },
    run: {
      eyebrow: '训练运行',
      control: '对照基线',
      candidate: '候选方案',
      selected: '入选方案',
      submitted: '提交校验',
      cancelled: '已取消',
      succeeded: '已完成',
      basis: '相对父候选的差分变更',
      basisRoot: '同会话起点对照（复现 AttnRes-Canon，无上游父候选）。',
      basisFrom: '对比基准候选',
      codeChanged: '修改了 Python 源码',
      configOnly: '仅修改配置参数',
      identical: '与父候选代码和配置完全一致（重新注册用于提交）',
      hypTitle: '候选假设',
      hypNote: '中文摘要 + Agent 英文原文',
      facts: '运行与结构参数',
      shape: '网络规模',
      params: '参数量',
      anchor: '算力比（相对锚点）',
      interval: '训练步数区间',
      queued: '排队时间',
      started: '开跑时间',
      ended: '结束时间',
      waited: '等待',
      ran: '训练',
      neverRan: '未开跑即取消',
      flops: '计费 FLOPs',
      devBpb: 'dev BPB',
      vsCtrl: '相对对照 Δ',
      noCtrlAt: (step) => `会话在 ${step.toLocaleString('en-US')} 步无对照运行`,
      lossTitle: '训练 Loss 曲线（对比同区间对照）',
      lossRun: '当前运行',
      lossCtrl: '同区间对照',
      lossStep: '步数',
      lossVal: '训练 Loss',
      lossDelta: 'Δ 对照',
      relatedRuns: '同候选其他运行',
      gotoParent: '查看基准候选的运行',
      gotoFormal: '查看正式 49.152B 训练结局',
    },
    milestone: {
      eyebrow: '关键里程碑',
      briefEyebrow: 'L0 任务说明',
      briefSummaryLabel: '中文要点摘要',
      briefOrigLabel: '任务说明英文节选（NextT-Gym · c8e3177）',
      detailLabel: '决策背景与观察',
      linkedRuns: '关联训练运行',
      jumpWinner: '直接查看入选运行',
      jumpFormal: '直接查看正式训练结局',
    },
    formal: {
      eyebrow: '独立正式训练结局 · 49.152B Tokens',
      title: (name) => `${name} — 46,875 步正式训练结果`,
      sub: '研究期严格封闭验证集与 CORE-22；提交后在 seed 42 下从头完成 49.152B token 正式训练。',
      researchCard: '研究期筛选信号',
      valCard: '正式验证 BPB（46,875 步）',
      coreCard: '正式 CORE-22（46,875 步）',
      statusCard: '榜单状态与训练段',
      noveltyLabel: '架构新意（披露卡）',
      noveltyOrig: '披露卡英文原文',
      priorsLabel: '最接近的已有方法',
      curvesLabel: '正式训练轨迹（对比 AttnRes-Canon 基线）',
      valChartTitle: '验证 BPB 差值 Δ（vs AttnRes-Canon）',
      coreChartTitle: 'CORE-22 轨迹（×100）',
      lrDecay: '16.4K 退火',
      linksLabel: '公开源码、审计与权重',
      codeLink: 'GitHub 插件源码',
      auditLink: '算力与运行审计 JSON',
      ckptLink: 'Hugging Face 49B 权重',
    },
    table: {
      title: '本会话全部训练运行',
      idx: '#',
      cand: '候选',
      design: '设计 / 变更',
      interval: '步数区间',
      queued: '排队（UTC+8）',
      wait: '等待',
      ran: '训练',
      flops: 'FLOPs',
      dev: 'dev BPB',
      delta: 'Δ 对照',
      state: '状态',
    },
    month: (m, d) => `${m}月${d}日`,
    dur: { s: '秒', m: '分', h: '小时', d: '天' },
    noCtrlTag: '无对照',
    tieTag: '6K 几乎打平',
    budgetOf: (p) => `占额度 ${p.toFixed(1)}%`,
    trainedOf: (tr, reg) => `${tr} 训 / ${reg} 册`,
    gpusLabel: (n) => `${n} 张研究 GPU`,
    webYes: '有联网/文献',
    webNo: '无联网搜索',
    ariaTimeline: 'Arena v2 研究轨迹同步时间轴：里程碑、训练运行、累计 FLOPs 消耗与 dev BPB 差值',
  } : {
    switcherAria: 'Switch between the three Arena v2 autonomous sessions',
    lanes: {
      milestones: 'Milestones',
      runs: 'Training runs',
      spend: 'FLOPs spend',
      dev: 'Dev Δ vs ctrl',
    },
    kpi: {
      duration: 'Session window',
      budget: 'Compute spent',
      candidates: 'Search depth',
      signal: 'Research signal',
      formal: 'Formal 49B outcome',
      setup: 'Autonomous setup',
    },
    all: 'Whole session', zoomIn: 'Zoom in', zoomOut: 'Zoom out', replay: 'Replay',
    legend: {
      brief: 'Task brief (session start)',
      code: 'Code or architecture revision',
      pivot: 'Pivot / cancellation wave',
      breakthrough: 'Dev BPB breakthrough',
      submit: 'Validated and finalized',
      waitRun: 'Queued (thin line), then training (bar)',
      ctrl: 'Session control (AttnRes-Canon)',
      cand: 'Exploration candidate',
      final: 'Selected / submitted design',
      cancelled: 'Cancelled',
      spendLine: 'Cumulative metered FLOPs, % of the 1.96×10²⁰ wallet',
      devLine: 'Dev BPB minus the control at the same step (lower is better)',
      noCtrl: 'No control at that step',
      worse: 'Worse than control',
      best: 'Best so far',
      band: 'Tie band ±0.00192',
      title: 'Legend',
      night: 'Shaded bands mark 00:00–08:00 UTC+8',
    },
    hint: 'Drag to pan, Ctrl + wheel or pinch to zoom, click any milestone, bar, or dot to inspect it.',
    feedTitle: 'Research Trace Feed',
    filters: { all: 'All', milestones: 'Milestones', runs: 'Runs', code: 'Code diffs', key: 'Selected / Formal' },
    who: { brief: 'Brief', code: 'Code', pivot: 'Pivot', breakthrough: 'Best', submit: 'Submit', run: 'Run', formal: 'Formal' },
    run: {
      eyebrow: 'Training run',
      control: 'Control',
      candidate: 'Candidate',
      selected: 'Selected',
      submitted: 'Submit check',
      cancelled: 'Cancelled',
      succeeded: 'Completed',
      basis: 'Basis diff (change from closest prior candidate)',
      basisRoot: 'Session root control (reproduces AttnRes-Canon; no earlier candidate).',
      basisFrom: 'Compared against',
      codeChanged: 'Python source changed',
      configOnly: 'Config change only',
      identical: 'Identical source and config to parent (re-registered for submission)',
      hypTitle: 'Hypothesis',
      hypNote: 'Submitted by the autonomous agent',
      facts: 'Run & architecture facts',
      shape: 'Shape',
      params: 'Parameters',
      anchor: 'Anchor FLOPs ratio',
      interval: 'Update interval',
      queued: 'Queued',
      started: 'Started',
      ended: 'Ended',
      waited: 'waited',
      ran: 'trained',
      neverRan: 'Cancelled before training started',
      flops: 'Metered FLOPs',
      devBpb: 'Dev BPB',
      vsCtrl: 'Δ vs control',
      noCtrlAt: (step) => `No control run at ${step.toLocaleString('en-US')} updates`,
      lossTitle: 'Training loss progression (vs same-interval control)',
      lossRun: 'This run',
      lossCtrl: 'Control',
      lossStep: 'Update',
      lossVal: 'Train loss',
      lossDelta: 'Δ ctrl',
      relatedRuns: 'Other runs of this candidate',
      gotoParent: 'Inspect basis candidate run',
      gotoFormal: 'Jump to formal 49.152B outcome',
    },
    milestone: {
      eyebrow: 'Decision milestone',
      briefEyebrow: 'L0 task brief',
      briefSummaryLabel: 'Summary',
      briefOrigLabel: 'Task instruction excerpt (NextT-Gym · c8e3177)',
      detailLabel: 'Context & decision',
      linkedRuns: 'Linked training runs',
      jumpWinner: 'Jump to selected run',
      jumpFormal: 'Jump to formal outcome',
    },
    formal: {
      eyebrow: 'Fresh Formal Training Outcome · 49.152B Tokens',
      title: (name) => `${name} — 46,875-Update Formal Run`,
      sub: 'Validation BPB and CORE-22 stayed strictly sealed during research; after finalize, the frozen plugin trained fresh from scratch under seed 42.',
      researchCard: 'Research selection signal',
      valCard: 'Formal val BPB (@ 46,875)',
      coreCard: 'Formal CORE-22 (@ 46,875)',
      statusCard: 'Status & formal segments',
      noveltyLabel: 'Novelty statement (disclosure card)',
      noveltyOrig: 'Original English statement',
      priorsLabel: 'Closest prior methods',
      curvesLabel: 'Formal training curves (vs AttnRes-Canon baseline)',
      valChartTitle: 'Val BPB Δ (vs AttnRes-Canon)',
      coreChartTitle: 'CORE-22 trajectory (×100)',
      lrDecay: '16.4K decay',
      linksLabel: 'Public code, audit & checkpoint',
      codeLink: 'Plugin code on GitHub',
      auditLink: 'Cumulative audit JSON',
      ckptLink: 'Hugging Face 49B checkpoint',
    },
    table: {
      title: 'Every training run in this session',
      idx: '#',
      cand: 'Candidate',
      design: 'Design / change',
      interval: 'Interval',
      queued: 'Queued (UTC+8)',
      wait: 'Waited',
      ran: 'Trained',
      flops: 'FLOPs',
      dev: 'Dev BPB',
      delta: 'Δ vs ctrl',
      state: 'State',
    },
    month: (m, d) => `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${d}`,
    dur: { s: 's', m: 'm', h: 'h', d: 'd' },
    noCtrlTag: 'no ctrl',
    tieTag: '6K tie',
    budgetOf: (p) => `${p.toFixed(1)}% wallet`,
    trainedOf: (tr, reg) => `${tr} trained / ${reg} reg`,
    gpusLabel: (n) => `${n} research GPUs`,
    webYes: 'Web + papers',
    webNo: 'No web search',
    ariaTimeline: 'Synchronized Arena v2 research trace timeline: milestones, training runs, cumulative FLOPs spend, and dev BPB delta vs control',
  };

  // ---------- DOM & SVG helpers ----------
  function h(tag, attrs, kids) {
    const node = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'text') node.textContent = v;
      else if (k === 'class') node.className = v;
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of [].concat(kids || [])) if (kid != null) node.append(kid);
    return node;
  }
  const NS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs, parent) {
    const node = document.createElementNS(NS, tag);
    for (const k in attrs || {}) if (attrs[k] != null) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }
  const css = (name) => getComputedStyle(root).getPropertyValue(name).trim();
  const pad = (n) => String(n).padStart(2, '0');
  const num = (v, n) => Number(v).toFixed(n);
  const signed = (v, n) => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v).toFixed(n);
  const fmtFlops = (f) => {
    if (!f) return '0';
    if (f >= 1e20) return `${(f / 1e20).toFixed(2)}×10²⁰`;
    if (f >= 1e19) return `${(f / 1e19).toFixed(2)}×10¹⁹`;
    return `${(f / 1e18).toFixed(2)}×10¹⁸`;
  };
  const fmtParams = (p) => (p >= 1e9 ? `${(p / 1e9).toFixed(2)}B` : `${(p / 1e6).toFixed(1)}M`);
  const fmtStep = (u) => (u >= 1000 && u % 1000 === 0 ? `${u / 1000}K` : u.toLocaleString('en-US'));
  function fmtDur(sec) {
    sec = Math.max(0, Math.round(sec));
    if (sec < 60) return `${sec}${S.dur.s}`;
    if (sec < 3600) return `${Math.round(sec / 60)}${S.dur.m}`;
    if (sec < 86400) {
      const hr = Math.floor(sec / 3600), mn = Math.round((sec % 3600) / 60);
      return mn && hr < 12 ? `${hr}${S.dur.h} ${mn}${S.dur.m}` : `${Math.round(sec / 3600)}${S.dur.h}`;
    }
    const d = Math.floor(sec / 86400), hr = Math.round((sec % 86400) / 3600);
    return hr ? `${d}${S.dur.d} ${hr}${S.dur.h}` : `${d}${S.dur.d}`;
  }

  // Minimal safe Markdown renderer (headings, bullet/ordered lists, inline code, bold)
  function inlineMd(text, into) {
    const re = /(`[^`\n]+`)|(\*\*[^*\n]+?\*\*)/g;
    let last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) into.append(text.slice(last, m.index));
      const tok = m[0];
      if (m[1]) into.append(h('code', { text: tok.slice(1, -1) }));
      else if (m[2]) { const b = h('strong'); inlineMd(tok.slice(2, -2), b); into.append(b); }
      last = m.index + tok.length;
    }
    if (last < text.length) into.append(text.slice(last));
    return into;
  }
  function markdown(text) {
    const out = h('div', { class: 'md' });
    const lines = String(text || '').replace(/\r/g, '').split('\n');
    let i = 0, list = null;
    const closeList = () => { list = null; };
    while (i < lines.length) {
      const line = lines[i];
      const heading = /^(#{1,6})\s+(.*)$/.exec(line);
      if (heading) { closeList(); out.append(inlineMd(heading[2], h('p', { class: 'md-h' }))); i++; continue; }
      const item = /^(\s*)([-*]|\d+[.)])\s+(.*)$/.exec(line);
      if (item) {
        const ordered = /\d/.test(item[2]);
        if (!list) { list = h(ordered ? 'ol' : 'ul'); out.append(list); }
        list.append(inlineMd(item[3], h('li')));
        i++; continue;
      }
      if (!line.trim()) { closeList(); i++; continue; }
      closeList();
      const buf = [line.trim()]; i++;
      while (i < lines.length && lines[i].trim() && !/^(\s*([-*]|\d+[.)])\s+|#{1,6}\s)/.test(lines[i])) buf.push(lines[i++].trim());
      const p = h('p');
      buf.forEach((part, k) => { if (k) p.append(h('br')); inlineMd(part, p); });
      out.append(p);
    }
    return out;
  }

  // ---------- Session resolution & URL sync ----------
  const ALIASES = {
    opus: 'opus', hydra: 'opus', 'claude-opus-5-5': 'opus',
    fable: 'fable', ngram: 'fable', 'ngram-canon-attnres': 'fable', 'claude-fable-5-2': 'fable',
    gpt6: 'gpt6', gated: 'gpt6', astra: 'gpt6', 'canon-depth-lab': 'gpt6', 'gpt-6-astra': 'gpt6',
  };
  function readSessionFromUrl() {
    try {
      const q = (new URLSearchParams(location.search).get('session') || '').toLowerCase().trim();
      if (q && ALIASES[q] && ROOT_DATA.sessions[ALIASES[q]]) return ALIASES[q];
    } catch (_) { /* ignore */ }
    return ROOT_DATA.order[0];
  }
  function syncLangLinks(sessionKey) {
    ['lang-switch', 'footer-lang-switch'].forEach((id) => {
      const a = document.getElementById(id);
      if (!a) return;
      const base = a.getAttribute('href').split('?')[0].split('#')[0];
      a.setAttribute('href', `${base}?session=${encodeURIComponent(sessionKey)}`);
    });
  }
  function updateUrl(sessionKey, sel) {
    syncLangLinks(sessionKey);
    try {
      const url = new URL(location.href);
      url.searchParams.set('session', sessionKey);
      if (sel) {
        url.hash = sel.type === 'milestone' ? `#${sel.id}` : sel.type === 'run' ? `#run-${sel.id}` : '#formal';
      }
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (_) { /* file:// fallback */ }
  }

  // ---------- Active session state & derived indexes ----------
  let CUR = null; // active session object
  let START = 0, TZ = 8 * 3600, SPAN = 1, FULL = { a: 0, b: 1 }, MIN_SPAN = 300;
  let runById = new Map(), mileById = new Map(), phaseById = new Map();
  let EXP_ROWS = 1;
  let feedItems = [];

  const state = {
    sessionKey: readSessionFromUrl(),
    view: { a: 0, b: 1 },
    sel: null,
    filter: 'all',
    phase: null,
  };

  const loc = (t) => new Date((START + t + TZ) * 1000);
  const fmtDay = (t) => { const d = loc(t); return S.month(d.getUTCMonth() + 1, d.getUTCDate()); };
  const fmtClock = (t, sec) => { const d = loc(t); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}${sec ? ':' + pad(d.getUTCSeconds()) : ''}`; };
  const fmtStamp = (t) => `${fmtDay(t)}${ZH ? ' ' : ', '}${fmtClock(t)}`;

  function loadSessionData(key) {
    CUR = ROOT_DATA.sessions[key];
    START = Date.parse(CUR.meta.start) / 1000;
    TZ = CUR.meta.tzHours * 3600;
    SPAN = Math.max(60, CUR.meta.span);
    FULL = { a: -SPAN * 0.018, b: SPAN * 1.022 };
    MIN_SPAN = Math.max(300, Math.min(1800, Math.round(SPAN * 0.08)));
    state.view = { ...FULL };
    state.phase = null;
    state.filter = 'all';

    runById = new Map(CUR.runs.map((r) => [r.id, r]));
    mileById = new Map(CUR.milestones.map((m) => [m.id, m]));
    phaseById = new Map(CUR.phases.map((p) => [p.id, p]));

    // Pack runs into rows cleanly
    const rowEnd = [];
    const padGap = Math.max(90, SPAN * 0.01);
    CUR.runs.forEach((r) => {
      let row = rowEnd.findIndex((end) => end + padGap < r.queued);
      if (row < 0) { row = rowEnd.length; rowEnd.push(-1e9); }
      rowEnd[row] = r.ended;
      r.row = row;
    });
    EXP_ROWS = Math.max(1, rowEnd.length);
    CUR.runs.forEach((r) => {
      r.prev = CUR.runs.filter((o) => o.row === r.row && o.ended <= r.queued).pop() || null;
      r.next = CUR.runs.find((o) => o.row === r.row && o.queued >= r.ended) || null;
    });

    // Build chronological feed items (milestones + runs + formal outcome)
    const items = [];
    CUR.milestones.forEach((m, idx) => {
      items.push({ type: 'milestone', id: m.id, t: m.t, tie: m.kind === 'brief' ? -2 : m.kind === 'submit' ? 50 : 20 + idx, phase: m.phase, obj: m });
    });
    CUR.runs.forEach((r) => {
      items.push({ type: 'run', id: r.id, t: r.queued, tie: 5 + r.idx * 0.01, phase: r.phase, obj: r });
    });
    items.sort((a, b) => (a.t - b.t) || (a.tie - b.tie));
    items.push({ type: 'formal', id: 'formal', t: SPAN, tie: 100, phase: CUR.phases[CUR.phases.length - 1].id, obj: CUR.formal });
    feedItems = items;
  }

  // ---------- Page skeleton ----------
  const tip = h('div', { class: 'tip trace-tip', role: 'status' });
  document.body.append(tip);

  const tabsEl = h('div', { class: 'session-tabs', role: 'tablist', 'aria-label': S.switcherAria });
  const kpiEl = h('div', { class: 'session-kpi' });
  const switcherShell = h('section', { class: 'session-shell' }, [tabsEl, kpiEl]);

  const chips = h('div', { class: 'tl-phases', role: 'group', 'aria-label': S.all });
  const zoomBox = h('div', { class: 'tl-zoom' });
  const svgHost = h('div', { class: 'tl-plot' });
  const legend = h('div', { class: 'tl-legend' });
  const legendBox = h('details', { class: 'tl-legend-box' }, [h('summary', { text: S.legend.title }), legend]);
  const hintEl = h('p', { class: 'tl-hint', text: `${S.legend.night}${ZH ? '。' : '. '}${S.hint}` });
  const figure = h('section', { class: 'tl-card' }, [h('div', { class: 'tl-controls' }, [chips, zoomBox]), svgHost, legendBox, hintEl]);
  const legendWide = window.matchMedia('(min-width: 761px)');
  legendBox.open = legendWide.matches;
  legendWide.addEventListener('change', (e) => { if (e.matches) legendBox.open = true; });

  const listBox = h('div', { class: 'steps' });
  const detail = h('div', { class: 'detail', tabindex: '-1' });
  const explorer = h('section', { class: 'explorer' }, [listBox, detail]);
  const tableBox = h('section', { class: 'exp-table' });

  mount.append(switcherShell, figure, explorer, tableBox);

  // ---------- Session switcher & KPI strip ----------
  function renderSwitcher() {
    tabsEl.replaceChildren(...ROOT_DATA.order.map((key, idx) => {
      const sess = ROOT_DATA.sessions[key];
      const active = key === state.sessionKey;
      const pillCls = key === 'opus' ? 'is-win' : key === 'fable' ? 'is-arena' : 'is-warn';
      const pillTxt = key === 'opus'
        ? (ZH ? `#1 CORE ${num(sess.formal.coreEnd, 2)}` : `#1 · CORE ${num(sess.formal.coreEnd, 2)}`)
        : key === 'fable'
          ? `BPB ${num(sess.formal.valEnd, 4)} · CORE ${num(sess.formal.coreEnd, 2)}`
          : (ZH ? `128 步 · CORE ${num(sess.formal.coreEnd, 2)}` : `128-step · CORE ${num(sess.formal.coreEnd, 2)}`);
      return h('button', {
        type: 'button',
        role: 'tab',
        class: `session-tab${active ? ' is-active' : ''}`,
        'data-session': key,
        'aria-selected': String(active),
        tabindex: active ? '0' : '-1',
        onclick: () => switchSession(key, true),
        onkeydown: (ev) => {
          const order = ROOT_DATA.order;
          let next = null;
          if (ev.key === 'ArrowRight') next = order[(idx + 1) % order.length];
          else if (ev.key === 'ArrowLeft') next = order[(idx - 1 + order.length) % order.length];
          else if (ev.key === 'Home') next = order[0];
          else if (ev.key === 'End') next = order[order.length - 1];
          if (next) {
            ev.preventDefault();
            switchSession(next, true);
            const btn = tabsEl.querySelector(`[data-session="${next}"]`);
            if (btn) btn.focus();
          }
        },
      }, [
        h('div', { class: 'session-tab-top' }, [
          h('span', { class: 'session-tab-agent', text: sess.agent.name }),
          h('span', { class: `session-tab-pill ${pillCls}`, text: pillTxt }),
        ]),
        h('div', { class: 'session-tab-model', text: `→ ${sess.submission.name}` }),
        h('div', {
          class: 'session-tab-meta',
          text: `${S.budgetOf(sess.meta.budgetPct)} · ${fmtDur(sess.meta.span)} · ${S.trainedOf(sess.meta.candidatesTrained, sess.meta.candidatesRegistered)}`,
        }),
      ]);
    }));

    const m = CUR.meta, f = CUR.formal, sub = CUR.submission;
    const inM = (m.tokens.input / 1e6).toFixed(1), outK = Math.round(m.tokens.output / 1e3);
    const kpis = [
      [S.kpi.duration, fmtDur(m.span), `${fmtStamp(0)} → ${fmtStamp(m.span)}`],
      [S.kpi.budget, `${m.budgetPct.toFixed(1)}%`, `${fmtFlops(m.spentFlops)} / 1.96×10²⁰ FLOPs`],
      [S.kpi.candidates, S.trainedOf(m.candidatesTrained, m.candidatesRegistered), ZH ? `最长 ${fmtStep(m.longestStep)} 步 · ${CUR.runs.length} 次作业` : `max ${fmtStep(m.longestStep)} updates · ${CUR.runs.length} runs`],
      [S.kpi.signal, `${signed(m.devDeltaAtCommon, 4)} @ ${fmtStep(m.commonStep)}`, sub.paramsB ? `${sub.paramsB.toFixed(2)}B params · ${sub.blocks}L × ${sub.ffn}` : ''],
      [S.kpi.formal, `CORE ${num(f.coreEnd, 2)} (${signed(f.coreDelta, 2)})`, `Val ${num(f.valEnd, 4)} (${signed(f.valDelta, 4)}) · ${f.status}`],
      [S.kpi.setup, S.gpusLabel(m.gpus), `${inM}M in / ${outK}K out · ${m.internet ? S.webYes : S.webNo}`],
    ];
    kpiEl.replaceChildren(...kpis.map(([label, val, subTxt]) => h('div', { class: 'kpi-cell' }, [
      h('span', { class: 'kpi-label', text: label }),
      h('span', { class: 'kpi-val', text: val }),
      h('span', { class: 'kpi-sub', text: subTxt }),
    ])));
  }

  // ---------- Synchronized Timeline SVG ----------
  const TL = { svg: null, geo: null, raf: 0, cross: null, crossDot: null };
  const x = (t) => TL.geo.left + ((t - state.view.a) / (state.view.b - state.view.a)) * TL.geo.width;
  const tAt = (px) => state.view.a + ((px - TL.geo.left) / TL.geo.width) * (state.view.b - state.view.a);

  function clampView(a, b) {
    const span = Math.min(FULL.b - FULL.a, Math.max(MIN_SPAN, b - a));
    const mid = (a + b) / 2;
    a = mid - span / 2; b = mid + span / 2;
    if (a < FULL.a) { b += FULL.a - a; a = FULL.a; }
    if (b > FULL.b) { a -= b - FULL.b; b = FULL.b; }
    return { a: Math.max(FULL.a, a), b: Math.min(FULL.b, b) };
  }
  let tween = 0;
  function setView(a, b, animate) {
    const to = clampView(a, b);
    cancelAnimationFrame(tween);
    if (!animate || reduced.matches) { state.view = to; drawSoon(); return; }
    const from = { ...state.view }, t0 = performance.now(), ms = 380;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      state.view = { a: from.a + (to.a - from.a) * e, b: from.b + (to.b - from.b) * e };
      draw();
      if (k < 1) tween = requestAnimationFrame(step);
    };
    tween = requestAnimationFrame(step);
  }
  function zoomBy(factor, centerT) {
    const { a, b } = state.view, c = centerT == null ? (a + b) / 2 : centerT;
    setView(c - (c - a) * factor, c + (b - c) * factor, centerT == null);
  }
  function drawSoon() { if (!TL.raf) TL.raf = requestAnimationFrame(() => { TL.raf = 0; draw(); }); }

  function ticks() {
    const steps = [300, 600, 900, 1800, 3600, 7200, 10800, 14400, 21600, 43200, 86400];
    const pxPerSec = TL.geo.width / (state.view.b - state.view.a);
    const minPx = TL.geo.wide ? 78 : 66;
    const step = steps.find((v) => v * pxPerSec >= minPx) || 86400;
    const base = START + TZ, first = Math.ceil((base + state.view.a) / step) * step - base;
    const out = [];
    for (let t = first; t <= state.view.b; t += step) out.push(t);
    return { list: out, step };
  }

  function spendAt(t) {
    const pts = CUR.spend;
    if (!pts.length) return { flops: 0, pct: 0 };
    if (t <= pts[0][0]) return { flops: pts[0][1], pct: pts[0][2] };
    if (t >= pts[pts.length - 1][0]) return { flops: pts[pts.length - 1][1], pct: pts[pts.length - 1][2] };
    let lo = 0, hi = pts.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (pts[mid][0] <= t) lo = mid; else hi = mid;
    }
    const p0 = pts[lo], p1 = pts[hi];
    const f = p1[0] > p0[0] ? (t - p0[0]) / (p1[0] - p0[0]) : 0;
    return { flops: p0[1] + (p1[1] - p0[1]) * f, pct: p0[2] + (p1[2] - p0[2]) * f };
  }

  function milestoneGlyph(parent, kind, cx, cy, C) {
    if (kind === 'brief') {
      s('circle', { cx, cy, r: 5.5, fill: C.surface, stroke: C.human, 'stroke-width': 2.2 }, parent);
    } else if (kind === 'code') {
      s('rect', { x: cx - 5, y: cy - 5, width: 10, height: 10, rx: 2, fill: C.wake, stroke: C.surface, 'stroke-width': 1.2 }, parent);
    } else if (kind === 'pivot') {
      s('path', { d: `M${cx},${cy - 6.2}L${cx + 6.2},${cy}L${cx},${cy + 6.2}L${cx - 6.2},${cy}Z`, fill: C.surface, stroke: C.bad, 'stroke-width': 2 }, parent);
    } else if (kind === 'breakthrough') {
      s('path', { d: `M${cx},${cy - 6.5}L${cx + 6.5},${cy}L${cx},${cy + 6.5}L${cx - 6.5},${cy}Z`, fill: C.web, stroke: C.surface, 'stroke-width': 1.2 }, parent);
    } else if (kind === 'submit') {
      s('circle', { cx, cy, r: 7, fill: C.final }, parent);
      s('path', { d: `M${cx - 3.2},${cy + 0.3}L${cx - 0.9},${cy + 2.7}L${cx + 3.4},${cy - 2.5}`, fill: 'none', stroke: C.surface, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
    } else {
      s('circle', { cx, cy, r: 5, fill: C.spend, stroke: C.surface, 'stroke-width': 1.2 }, parent);
    }
  }

  function runRole(r) {
    const c = CUR.candidates[r.candidate];
    if (c.control) return 'control';
    if (c.selected || c.submitted) return 'final';
    return 'cand';
  }

  function draw() {
    const W = Math.max(300, Math.floor(svgHost.clientWidth));
    const wide = W >= 720;
    const fsAxis = wide ? 12 : 11;
    const fsLane = wide ? 12 : 11;
    const fsNote = wide ? 11.5 : 10.5;
    const gut = wide ? 150 : 0;
    const labelRow = wide ? 0 : 18;
    const left = gut + (wide ? 10 : 6), right = W - 12, width = right - left;
    const PITCH = wide ? 17 : 15;

    let y = 0;
    const axisY = 16; y = 26;
    const phaseY = y; y += 26 + 8;
    const lane = {};
    const laneSpec = [
      ['milestones', 28],
      ['runs', Math.max(44, EXP_ROWS * PITCH + 10)],
      ['spend', 74],
      ['dev', 88],
    ];
    for (const [key, hgt] of laneSpec) {
      y += labelRow;
      lane[key] = { y, h: hgt };
      y += hgt + (wide ? 14 : 10);
    }
    const H = y + 4;
    TL.geo = { left, right, width, W, H, lane, wide, PITCH };
    figure.classList.toggle('is-wide', wide);
    figure.style.setProperty('--tl-left', `${left}px`);

    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': S.ariaTimeline, class: 'tl-svg' });
    const C = {
      human: css('--c-human'), wake: css('--c-wake'), ref: css('--c-ref'), cand: css('--c-cand'), final: css('--c-final'),
      web: css('--c-web'), spend: css('--c-spend'), spendFill: css('--c-spend-fill'), good: css('--c-good'), bad: css('--c-bad'),
      ink: css('--text-primary'), ink2: css('--text-secondary'), muted: css('--text-muted'), grid: css('--grid'), axis: css('--axis'),
      wash: css('--wash'), surface: css('--surface'), mark: css('--neutral-mark'),
    };
    // Labels drawn over lines carry a halo in the card colour, so a line never strikes through a number.
    const halo = { stroke: C.surface, 'stroke-width': 3.2, 'paint-order': 'stroke', 'stroke-linejoin': 'round' };
    const defs = s('defs', {}, svg);
    const clip = s('clipPath', { id: 'tl-clip' }, defs);
    s('rect', { x: left - 4, y: 0, width: width + 8, height: H }, clip);
    const { a, b } = state.view;
    const vis = (t0, t1) => t1 >= a && t0 <= b;

    // Night shading & vertical time grid
    const g0 = s('g', { 'clip-path': 'url(#tl-clip)' }, svg);
    const dayBase = START + TZ;
    for (let d = Math.floor((dayBase + a) / 86400); d <= Math.floor((dayBase + b) / 86400); d++) {
      const n0 = d * 86400 - dayBase, n1 = n0 + 8 * 3600;
      if (vis(n0, n1)) {
        const rx0 = Math.max(left - 2, x(n0)), rx1 = Math.min(right + 2, x(n1));
        if (rx1 > rx0) s('rect', { x: rx0, y: phaseY + 28, width: rx1 - rx0, height: H - phaseY - 32, fill: C.wash, opacity: 0.55 }, g0);
      }
    }

    const tk = ticks();
    let lastLabelRight = -1e9;
    tk.list.forEach((t) => {
      const midnight = ((START + t + TZ) % 86400 + 86400) % 86400 === 0;
      const px = x(t);
      s('line', { x1: px, x2: px, y1: phaseY - 3, y2: H - 4, stroke: C.grid, 'stroke-width': 1 }, g0);
      const daily = tk.step >= 86400;
      const text = (daily || midnight) ? fmtDay(t) : fmtClock(t);
      const estW = text.length * (ZH && /[月日]/.test(text) ? 10 : 7.0) + 12;
      const lx = daily ? px + 4 : px;
      const lLeft = daily ? lx : lx - estW / 2;
      const lRight = daily ? lx + estW : lx + estW / 2;
      if (lLeft < left - 2 || lRight > right + 2) return;
      if (lLeft < lastLabelRight + 6) return;
      lastLabelRight = lRight;
      const lab = s('text', {
        x: lx, y: axisY, 'font-size': fsAxis, fill: midnight ? C.ink2 : C.muted,
        'font-weight': midnight ? 650 : 400, 'text-anchor': daily ? 'start' : 'middle',
      }, svg);
      lab.textContent = text;
    });

    // Lane labels & horizontal dividers
    for (const [key] of laneSpec) {
      const ln = lane[key];
      // One column of row titles at the card's left edge, each on the first line of its lane; the tick values of
      // the two charts stay right-aligned against the plot.
      const labelY = key === 'milestones' ? ln.y + ln.h / 2 + 4 : ln.y + 12;
      const lab = s('text', wide
        ? { x: 2, y: labelY, 'font-size': fsLane, 'font-weight': 650, fill: C.ink2 }
        : { x: left, y: ln.y - 5, 'font-size': fsLane, 'font-weight': 650, fill: C.muted }, svg);
      lab.textContent = S.lanes[key];
      if (wide) s('line', { x1: left - 4, x2: right + 4, y1: ln.y + ln.h + 7, y2: ln.y + ln.h + 7, stroke: C.grid, 'stroke-width': 1 }, svg);
    }

    const g = s('g', { 'clip-path': 'url(#tl-clip)', class: 'tl-marks' }, svg);

    // Phase pills
    CUR.phases.forEach((p) => {
      if (!vis(p.t0, p.t1)) return;
      const x0 = Math.max(x(p.t0), left - 2) + 1, x1 = Math.min(x(p.t1), right + 2) - 1;
      if (x1 - x0 < 4) return;
      const box = s('g', { class: 'tl-phase', 'data-phase': p.id }, g);
      s('rect', { x: x0, y: phaseY, width: x1 - x0, height: 24, rx: 6, fill: css(`--step-${p.step}`), stroke: css(`--step-${p.step}-line`), 'stroke-width': 1 }, box);
      const name = L({ en: p.en, zh: p.zh });
      const room = x1 - x0 - 14;
      const charPx = ZH ? 12.5 : 7.0;
      if (room >= 36) {
        const label = s('text', { x: x0 + 8, y: phaseY + 16, 'font-size': fsAxis, fill: C.ink2, 'font-weight': 600 }, box);
        label.textContent = name.length * charPx <= room ? name : name.slice(0, Math.max(1, Math.floor(room / charPx) - 1)) + '…';
      }
    });

    const selRun = state.sel && state.sel.type === 'run' ? runById.get(state.sel.id) : null;
    const selMile = state.sel && state.sel.type === 'milestone' ? mileById.get(state.sel.id) : null;
    const relatedRuns = new Set(selMile ? selMile.runIds : []);

    // Selection band across all lanes
    if (selRun && vis(selRun.queued, selRun.ended)) {
      const rx0 = Math.max(left, x(selRun.queued)), rx1 = Math.min(right, x(selRun.ended));
      s('rect', { x: rx0 - 2, y: lane.milestones.y - 4, width: Math.max(6, rx1 - rx0 + 4), height: H - lane.milestones.y, fill: css('--sel-band'), rx: 3 }, g);
    } else if (selMile && vis(selMile.t, selMile.t)) {
      const mx = x(selMile.t);
      s('line', { x1: mx, x2: mx, y1: lane.milestones.y - 4, y2: H - 4, stroke: C.ink, 'stroke-width': 1.2, 'stroke-dasharray': '3 3', opacity: 0.55 }, g);
    }

    // ---- Lane 1: Milestones ----
    const ml = lane.milestones, my = ml.y + ml.h / 2;
    s('line', { x1: left, x2: right, y1: my, y2: my, stroke: C.grid, 'stroke-width': 1 }, g);
    CUR.milestones.forEach((m) => {
      if (!vis(m.t, m.t)) return;
      const px = Math.min(right - 7, Math.max(left + 7, x(m.t)));
      const grp = s('g', { class: 'tl-hit', 'data-milestone': m.id }, g);
      s('circle', { cx: px, cy: my, r: 13, fill: 'transparent' }, grp);
      milestoneGlyph(grp, m.kind, px, my, C);
      if (selMile === m) s('circle', { cx: px, cy: my, r: 10, fill: 'none', stroke: C.ink, 'stroke-width': 1.6 }, grp);
    });

    // ---- Lane 2: Training Runs ----
    const rl = lane.runs;
    const threads = s('g', { fill: 'none' }, g);
    CUR.runs.forEach((r) => {
      const cy = rl.y + 8 + r.row * PITCH;
      const strong = selRun === r || relatedRuns.has(r.id);
      if (strong && vis(r.ended, r.ended)) {
        s('line', { x1: x(r.ended), x2: x(r.ended), y1: my + 6, y2: cy, stroke: C.ink, 'stroke-width': 1, opacity: 0.45, 'stroke-dasharray': '2 2' }, threads);
      }
    });

    const placedRunLabels = [];
    const overlapsAny = (box, arr) => arr.some((o) => box.x0 < o.x1 + 4 && box.x1 > o.x0 - 4 && box.y0 < o.y1 + 2 && box.y1 > o.y0 - 2);
    CUR.runs.forEach((r) => {
      if (!vis(r.queued, r.ended)) return;
      const cy = rl.y + 8 + r.row * PITCH;
      const role = runRole(r);
      const color = role === 'final' ? C.final : role === 'control' ? C.ref : C.cand;
      const dim = (selRun && selRun !== r) || (relatedRuns.size > 0 && !relatedRuns.has(r.id));
      const grp = s('g', { class: 'tl-hit tl-exp', 'data-run': r.id, opacity: dim ? 0.36 : 1 }, g);

      const xq = x(r.queued), xe = x(r.ended);
      s('rect', { x: xq - 4, y: cy - 7, width: Math.max(12, xe - xq) + 12, height: 14, fill: 'transparent' }, grp);

      const waitEnd = r.started == null ? xe : x(r.started);
      s('line', { x1: xq, x2: waitEnd, y1: cy, y2: cy, stroke: C.axis, 'stroke-width': 1.8, 'stroke-linecap': 'round' }, grp);
      if (r.started != null) {
        const bw = Math.max(3, xe - waitEnd);
        s('rect', {
          x: waitEnd, y: cy - 4, width: bw, height: 8, rx: 2.5,
          fill: r.state === 'cancelled' ? C.surface : color,
          stroke: r.state === 'cancelled' ? C.bad : 'none',
          'stroke-width': r.state === 'cancelled' ? 1.5 : 0,
        }, grp);
      }
      s('circle', { cx: xq, cy, r: 2.2, fill: C.mark }, grp);
      if (r.state === 'cancelled') {
        s('circle', { cx: xe + 4.5, cy, r: 3, fill: C.surface, stroke: C.bad, 'stroke-width': 1.5 }, grp);
      }
      if (selRun === r) {
        s('rect', {
          x: xq - 3.5, y: cy - 6.5, width: Math.max(10, xe - xq) + (r.state === 'cancelled' ? 12 : 7),
          height: 13, rx: 4, fill: 'none', stroke: C.ink, 'stroke-width': 1.4,
        }, grp);
      }

      // Direct non-overlapping run label (only succeeded runs with clear room)
      if (r.state === 'succeeded') {
        const tag = `${r.id.toUpperCase()} ${fmtStep(r.from)}→${fmtStep(r.to)}`;
        const estW = tag.length * 6.8 + 6;
        const leftFloor = Math.max(left + 2, r.prev ? x(r.prev.ended) + 12 : left + 2);
        const rightCeil = Math.min(right - 2, r.next ? x(r.next.queued) - 10 : right - 2);
        let lx = null, anchor = 'start';
        if (xq - 8 - estW >= leftFloor) { lx = xq - 7; anchor = 'end'; }
        else if (xe + 8 + estW <= rightCeil) { lx = xe + 7; anchor = 'start'; }
        if (lx != null) {
          const box = { x0: anchor === 'end' ? lx - estW : lx, x1: anchor === 'end' ? lx : lx + estW, y0: cy - 6, y1: cy + 6 };
          if (!overlapsAny(box, placedRunLabels)) {
            placedRunLabels.push(box);
            const lab = s('text', { ...halo, x: lx, y: cy + 4, 'font-size': fsNote, 'text-anchor': anchor, fill: role === 'final' ? C.ink : C.muted, 'font-weight': role === 'final' ? 600 : 400 }, grp);
            lab.textContent = tag;
          }
        }
      }
    });

    // ---- Lane 3: Cumulative FLOPs Spend ----
    const sl = lane.spend;
    const maxPct = Math.max(0.5, CUR.meta.budgetPct);
    const spendCeil = maxPct > 40 ? 60 : maxPct > 20 ? 35 : maxPct > 5 ? 10 : 2.0;
    const sy = (pct) => sl.y + 8 + (1 - Math.min(spendCeil, Math.max(0, pct)) / spendCeil) * (sl.h - 16);
    TL.geo.spendCeil = spendCeil;
    TL.geo.sy = sy;

    // Horizontal reference lines for spend
    [0, spendCeil / 2, spendCeil].forEach((v, idx) => {
      const yy = sy(v);
      s('line', { x1: left, x2: right, y1: yy, y2: yy, stroke: idx === 0 ? C.axis : C.grid, 'stroke-width': 1, 'stroke-dasharray': idx === 1 ? '3 3' : null }, g);
      if (idx !== 1) {
        const txt = spendCeil <= 2 ? `${v.toFixed(1)}%` : `${Math.round(v)}%`;
        const yt = s('text', wide
          ? { x: left - 6, y: yy + 4, 'text-anchor': 'end', 'font-size': fsNote, fill: C.muted }
          : { x: left + 3, y: idx === 2 ? yy + 11 : yy - 4, 'text-anchor': 'start', 'font-size': fsNote, fill: C.muted }, svg);
        yt.textContent = txt;
      }
    });

    if (CUR.spend.length > 1) {
      const pts = CUR.spend;
      const lineD = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p[0]).toFixed(1)},${sy(p[2]).toFixed(1)}`).join('');
      const areaD = `${lineD}L${x(pts[pts.length - 1][0]).toFixed(1)},${sy(0).toFixed(1)}L${x(pts[0][0]).toFixed(1)},${sy(0).toFixed(1)}Z`;
      s('path', { d: areaD, fill: C.spendFill }, g);
      s('path', { d: lineD, fill: 'none', stroke: C.spend, 'stroke-width': 2.1, 'stroke-linejoin': 'round' }, g);
      const lastP = pts[pts.length - 1];
      if (vis(lastP[0], lastP[0])) {
        const ex = x(lastP[0]), ey = sy(lastP[2]);
        s('circle', { cx: ex, cy: ey, r: 3.5, fill: C.spend, stroke: C.surface, 'stroke-width': 1.4 }, g);
        const endTxt = `${CUR.meta.budgetPct.toFixed(1)}%`;
        const lx = Math.min(right - 4, ex - 8);
        const lab = s('text', { ...halo, x: lx, y: Math.max(sl.y + 11, ey - 11), 'font-size': fsAxis, 'font-weight': 700, 'text-anchor': 'end', fill: C.ink }, g);
        lab.textContent = endTxt;
      }
    }

    // ---- Lane 4: Dev BPB Delta vs Control ----
    const dl = lane.dev;
    const deltaRuns = CUR.runs.filter((r) => r.deltaBpb != null);
    const noCtrlRuns = CUR.runs.filter((r) => r.devBpb != null && r.deltaBpb == null);
    const negMin = Math.min(-0.004, ...deltaRuns.map((r) => r.deltaBpb));
    // Clamp huge positive outliers (e.g. GPT-6's +0.0615) so the winning negative region stays legible
    const posCap = Math.min(0.012, Math.max(0.0025, ...deltaRuns.map((r) => (r.deltaBpb > 0.015 ? 0.008 : r.deltaBpb))));
    const yTopVal = posCap * 1.15;
    const yBotVal = negMin * 1.2;
    const dy = (val) => {
      const clamped = Math.max(yBotVal, Math.min(yTopVal, val));
      return dl.y + 10 + ((yTopVal - clamped) / (yTopVal - yBotVal || 1)) * (dl.h - 22);
    };

    // Subtle noise tie-band (±0.00192) when operating in the 1K-2K regime
    if (CUR.meta.commonStep >= 1000) {
      const bandTop = dy(Math.min(yTopVal, 0.00192));
      const bandBot = dy(Math.max(yBotVal, -0.00192));
      s('rect', { x: left, y: bandTop, width, height: Math.max(2, bandBot - bandTop), fill: C.wash, opacity: 0.72 }, g);
    }

    // Zero baseline ("Control")
    const y0 = dy(0);
    s('line', { x1: left, x2: right, y1: y0, y2: y0, stroke: C.axis, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, g);
    const botTickVal = Math.abs(negMin) >= 0.02 ? -0.04 : Math.abs(negMin) >= 0.006 ? -0.008 : -0.003;
    const yBotTick = dy(botTickVal);
    s('line', { x1: left, x2: right, y1: yBotTick, y2: yBotTick, stroke: C.grid, 'stroke-width': 1 }, g);

    // Y axis labels for dev Δ
    if (wide) {
      const t0 = s('text', { x: left - 6, y: y0 + 4, 'text-anchor': 'end', 'font-size': fsNote, fill: C.muted }, svg);
      t0.textContent = '0.000';
      const tb = s('text', { x: left - 6, y: yBotTick + 4, 'text-anchor': 'end', 'font-size': fsNote, fill: C.muted }, svg);
      tb.textContent = signed(botTickVal, 3);
    } else {
      const t0 = s('text', { x: left + 3, y: y0 - 4, 'font-size': fsNote, fill: C.muted }, svg);
      t0.textContent = ZH ? '对照 0' : 'Ctrl 0';
      const tb = s('text', { x: left + 3, y: dl.y + dl.h - 3, 'font-size': fsNote, fill: C.muted }, svg);
      tb.textContent = signed(botTickVal, 3);
    }

    // Running best frontier step-line across non-control runs with deltas
    let bestSoFar = 0;
    const frontier = [];
    deltaRuns.forEach((r) => {
      if (r.deltaBpb < bestSoFar) {
        if (frontier.length) frontier.push([r.ended, bestSoFar]);
        bestSoFar = r.deltaBpb;
        frontier.push([r.ended, bestSoFar]);
      }
    });
    if (frontier.length) {
      const lastEnd = deltaRuns[deltaRuns.length - 1].ended;
      if (lastEnd > frontier[frontier.length - 1][0]) frontier.push([lastEnd, bestSoFar]);
      s('path', {
        d: frontier.map((p, i) => `${i ? 'L' : 'M'}${x(p[0]).toFixed(1)},${dy(p[1]).toFixed(1)}`).join(''),
        fill: 'none', stroke: C.cand, 'stroke-width': 1.5, 'stroke-dasharray': '4 3', opacity: 0.75,
      }, g);
    }

    // Plot each run's dev BPB delta dot
    const placedDevLabels = [];
    deltaRuns.forEach((r) => {
      if (!vis(r.ended, r.ended)) return;
      const role = runRole(r);
      const px = x(r.ended);
      const clippedHigh = r.deltaBpb > yTopVal;
      const py = dy(r.deltaBpb);
      const dim = (selRun && selRun !== r) || (relatedRuns.size > 0 && !relatedRuns.has(r.id));
      const grp = s('g', { class: 'tl-hit', 'data-run': r.id, opacity: dim ? 0.34 : 1 }, g);
      s('circle', { cx: px, cy: py, r: 12, fill: 'transparent' }, grp);
      const fill = role === 'final' ? C.final : role === 'control' ? C.ref : r.deltaBpb > 0 ? C.bad : C.cand;
      if (clippedHigh) {
        s('path', { d: `M${px},${py - 5}L${px + 4.5},${py + 3}L${px - 4.5},${py + 3}Z`, fill: C.bad, stroke: C.surface, 'stroke-width': 1.2 }, grp);
      } else {
        s('circle', { cx: px, cy: py, r: role === 'final' ? 5.2 : 4.2, fill, stroke: C.surface, 'stroke-width': 1.5 }, grp);
      }
      if (selRun === r) s('circle', { cx: px, cy: py, r: 8.5, fill: 'none', stroke: C.ink, 'stroke-width': 1.5 }, grp);

      // Priority direct callouts for selected finalist, session best, and clipped outlier
      const isBest = r.deltaBpb === bestSoFar;
      if (role === 'final' || isBest || clippedHigh) {
        const txt = signed(r.deltaBpb, Math.abs(r.deltaBpb) >= 0.01 ? 3 : 4);
        const estW = txt.length * 6.8 + 6;
        let lx = px, ly = py + 17, anchor = 'middle';
        if (clippedHigh) {
          lx = px + 9;
          ly = py + 4;
          anchor = 'start';
          if (lx + estW > right - 2) { lx = px - 9; anchor = 'end'; }
        } else {
          if (lx - estW / 2 < left + 2) { lx = left + 4; anchor = 'start'; }
          else if (lx + estW / 2 > right - 2) { lx = right - 4; anchor = 'end'; }
          // Keep selected finalist and low-sitting dots cleanly clear of selection ring (r=8.5)
          const preferAbove = role === 'final' || py + 18 > dl.y + dl.h - 2;
          ly = preferAbove ? Math.max(dl.y + 13, py - 13) : py + 18;
        }
        const box = { x0: anchor === 'end' ? lx - estW : anchor === 'start' ? lx : lx - estW / 2, x1: anchor === 'end' ? lx : anchor === 'start' ? lx + estW : lx + estW / 2, y0: ly - 10, y1: ly + 2 };
        if (!overlapsAny(box, placedDevLabels)) {
          placedDevLabels.push(box);
          const lab = s('text', { ...halo, x: lx, y: ly, 'font-size': fsNote, 'font-weight': role === 'final' ? 700 : 600, 'text-anchor': anchor, fill: clippedHigh ? C.bad : C.ink }, grp);
          lab.textContent = txt;
        }
      }
    });

    // Plot runs with devBpb but no same-step control (e.g. Opus's two 6K runs, Fable's 32-step smoke check)
    noCtrlRuns.forEach((r) => {
      if (!vis(r.ended, r.ended)) return;
      const role = runRole(r);
      const px = Math.min(right - 8, Math.max(left + 8, x(r.ended)));
      const py = dl.y + dl.h - 14;
      const dim = (selRun && selRun !== r) || (relatedRuns.size > 0 && !relatedRuns.has(r.id));
      const grp = s('g', { class: 'tl-hit', 'data-run': r.id, opacity: dim ? 0.34 : 1 }, g);
      s('circle', { cx: px, cy: py, r: 12, fill: 'transparent' }, grp);
      s('path', { d: `M${px},${py - 5.2}L${px + 5.2},${py}L${px},${py + 5.2}L${px - 5.2},${py}Z`, fill: role === 'final' ? C.final : C.surface, stroke: role === 'final' ? C.surface : C.cand, 'stroke-width': 1.8 }, grp);
      if (selRun === r) s('circle', { cx: px, cy: py, r: 8.5, fill: 'none', stroke: C.ink, 'stroke-width': 1.5 }, grp);
      if (r.to >= 4000 && role === 'final') {
        const txt = `${fmtStep(r.to)}: ${num(r.devBpb, 4)} (${S.noCtrlTag})`;
        const estW = txt.length * (ZH ? 9.5 : 6.6) + 8;
        const lx = Math.min(right - 4, px - 8);
        const box = { x0: lx - estW, x1: lx, y0: py - 10, y1: py + 4 };
        if (lx - estW >= left + 2 && !overlapsAny(box, placedDevLabels)) {
          placedDevLabels.push(box);
          const lab = s('text', { ...halo, x: lx, y: py + 4, 'font-size': fsNote, 'font-weight': 650, 'text-anchor': 'end', fill: C.ink }, grp);
          lab.textContent = txt;
        }
      }
    });

    // Crosshair + live spend dot
    TL.cross = s('g', { class: 'tl-cross', visibility: 'hidden' }, svg);
    s('line', { y1: phaseY - 3, y2: H - 4, stroke: C.mark, 'stroke-width': 1, opacity: 0.7 }, TL.cross);
    TL.crossDot = s('circle', { r: 4, fill: C.spend, stroke: C.surface, 'stroke-width': 1.5 }, TL.cross);
    const tag = s('g', {}, TL.cross);
    s('rect', { y: 1, height: 19, rx: 5, fill: C.ink }, tag);
    s('text', { y: 14.5, 'font-size': fsAxis, fill: C.surface, 'text-anchor': 'middle', 'font-weight': 600 }, tag);

    if (TL.svg) TL.svg.replaceWith(svg); else svgHost.append(svg);
    TL.svg = svg;
    chips.querySelectorAll('button').forEach((btn) => btn.classList.toggle('is-on', (btn.dataset.phase || null) === state.phase));
  }

  // ---------- Tooltips & pointer interaction ----------
  function tipRows(title, rows) {
    tip.replaceChildren(h('div', { class: 'tip-title', text: title }));
    rows.forEach(([label, value]) => tip.append(h('div', { class: 'tip-row' }, [h('span', { text: label }), value != null ? h('b', { text: value }) : null])));
  }
  function showTip(evt) {
    tip.classList.add('is-on');
    const padPx = 14, w = tip.offsetWidth, hh = tip.offsetHeight;
    let px = evt.clientX + padPx, py = evt.clientY + padPx;
    if (px + w > window.innerWidth - 8) px = evt.clientX - w - padPx;
    if (py + hh > window.innerHeight - 8) py = evt.clientY - hh - padPx;
    tip.style.left = Math.max(8, px) + 'px'; tip.style.top = Math.max(8, py) + 'px';
  }
  const hideTip = () => tip.classList.remove('is-on');

  function hitAt(clientX, clientY, node) {
    const box = svgHost.getBoundingClientRect(), px = clientX - box.left, py = clientY - box.top, { lane } = TL.geo;
    if (px < TL.geo.left - 6 || px > TL.geo.right + 6) return null;
    if (py >= lane.milestones.y - 6 && py <= lane.milestones.y + lane.milestones.h + 6) {
      let best = null, bd = 16;
      CUR.milestones.forEach((m) => {
        const mx = Math.min(TL.geo.right - 7, Math.max(TL.geo.left + 7, x(m.t)));
        const d = Math.abs(mx - px);
        if (d < bd) { bd = d; best = m; }
      });
      if (best) return { milestone: best.id };
    }
    const hit = node && node.closest ? node.closest('[data-run], [data-milestone], [data-phase]') : null;
    if (hit && hit.dataset.run) return { run: hit.dataset.run };
    if (hit && hit.dataset.milestone) return { milestone: hit.dataset.milestone };
    if (hit && hit.dataset.phase) return { phase: hit.dataset.phase };
    if (py >= lane.spend.y && py <= lane.spend.y + lane.spend.h) return { spendT: tAt(px) };
    return null;
  }

  function describeTarget(hit) {
    if (!hit) return null;
    if (hit.run) {
      const r = runById.get(hit.run), c = CUR.candidates[r.candidate];
      const rows = [
        [`${r.id.toUpperCase()} · ${c.id} · ${fmtStep(r.from)} → ${fmtStep(r.to)}`, null],
        [S.run.queued, fmtStamp(r.queued)],
        [S.run.waited, fmtDur(r.wait)],
      ];
      if (r.ran) rows.push([S.run.ran, fmtDur(r.ran)]);
      rows.push([S.run.flops, `${fmtFlops(r.flops)} (${r.flopsPct.toFixed(1)}%)`]);
      if (r.devBpb != null) {
        rows.push([S.run.devBpb, num(r.devBpb, 4)]);
        if (r.deltaBpb != null) rows.push([S.run.vsCtrl, signed(r.deltaBpb, 4)]);
        else rows.push([S.run.vsCtrl, S.noCtrlTag]);
      } else {
        rows.push([S.table.state, S.run.cancelled]);
      }
      return () => tipRows(L(c.name), rows);
    }
    if (hit.milestone) {
      const m = mileById.get(hit.milestone);
      return () => tipRows(L(m.title), [[fmtStamp(m.t), L(m.badge)], [L(m.summary), null]]);
    }
    if (hit.phase) {
      const p = phaseById.get(hit.phase);
      return () => tipRows(L({ en: p.long_en, zh: p.long_zh }), [[`${fmtStamp(p.t0)} – ${fmtStamp(p.t1)}`, fmtDur(p.t1 - p.t0)]]);
    }
    if (hit.spendT != null) {
      const sp = spendAt(hit.spendT);
      return () => tipRows(S.lanes.spend, [[fmtStamp(hit.spendT), `${sp.pct.toFixed(2)}%`], [S.run.flops, fmtFlops(sp.flops)]]);
    }
    return null;
  }

  const pointers = new Map();
  let drag = null, pinch = null;
  svgHost.addEventListener('pointerdown', (e) => {
    if (e.button && e.pointerType === 'mouse') return;
    pointers.set(e.pointerId, e.clientX);
    if (pointers.size === 1) drag = { x: e.clientX, y: e.clientY, a: state.view.a, b: state.view.b, moved: false, id: e.pointerId };
    else if (pointers.size === 2) {
      const xs = [...pointers.values()];
      pinch = { d: Math.abs(xs[0] - xs[1]) || 1, a: state.view.a, b: state.view.b, mid: tAt((xs[0] + xs[1]) / 2 - svgHost.getBoundingClientRect().left) };
      drag = null;
    }
  });
  svgHost.addEventListener('pointermove', (e) => {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, e.clientX);
    if (pinch && pointers.size === 2) {
      const xs = [...pointers.values()], d = Math.abs(xs[0] - xs[1]) || 1, f = pinch.d / d;
      setView(pinch.mid - (pinch.mid - pinch.a) * f, pinch.mid + (pinch.b - pinch.mid) * f);
      return;
    }
    if (drag && drag.id === e.pointerId) {
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 4 && Math.abs(dx) > Math.abs(e.clientY - drag.y)) {
        drag.moved = true; svgHost.setPointerCapture(e.pointerId); svgHost.classList.add('is-dragging'); hideTip();
      }
      if (drag.moved) { const dt = (dx / TL.geo.width) * (drag.b - drag.a); setView(drag.a - dt, drag.b - dt); return; }
    }
    if (e.pointerType === 'touch' || !TL.geo) return;
    const box = svgHost.getBoundingClientRect(), px = e.clientX - box.left;
    if (TL.cross && px >= TL.geo.left - 4 && px <= TL.geo.right + 4) {
      TL.cross.setAttribute('visibility', 'visible');
      const line = TL.cross.firstChild, tag = TL.cross.lastChild, t = tAt(px);
      line.setAttribute('x1', px); line.setAttribute('x2', px);
      if (TL.crossDot) {
        const sp = spendAt(t);
        TL.crossDot.setAttribute('cx', px);
        TL.crossDot.setAttribute('cy', TL.geo.sy(sp.pct));
      }
      const label = `${fmtDay(t)} ${fmtClock(t)}`, w = label.length * 7.2 + 16;
      const cx = Math.min(Math.max(px, TL.geo.left + w / 2 - 4), TL.geo.right - w / 2 + 4);
      tag.firstChild.setAttribute('x', cx - w / 2); tag.firstChild.setAttribute('width', w);
      tag.lastChild.setAttribute('x', cx); tag.lastChild.textContent = label;
    } else if (TL.cross) TL.cross.setAttribute('visibility', 'hidden');
    const found = hitAt(e.clientX, e.clientY, e.target);
    const fill = describeTarget(found);
    svgHost.style.cursor = found && !found.spendT ? 'pointer' : '';
    if (fill) { fill(); showTip(e); } else hideTip();
  });
  const endPointer = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (drag && drag.id === e.pointerId) {
      const moved = drag.moved; drag = null; svgHost.classList.remove('is-dragging');
      if (!moved && e.type === 'pointerup') {
        const hit = hitAt(e.clientX, e.clientY, document.elementFromPoint(e.clientX, e.clientY));
        if (hit && hit.run) select({ type: 'run', id: hit.run }, { from: 'timeline' });
        else if (hit && hit.milestone) select({ type: 'milestone', id: hit.milestone }, { from: 'timeline' });
        else if (hit && hit.phase) gotoPhase(hit.phase);
      }
    }
  };
  svgHost.addEventListener('pointerup', endPointer);
  svgHost.addEventListener('pointercancel', endPointer);
  svgHost.addEventListener('pointerleave', () => { hideTip(); if (TL.cross) TL.cross.setAttribute('visibility', 'hidden'); });
  svgHost.addEventListener('dblclick', (e) => { const box = svgHost.getBoundingClientRect(); zoomBy(0.45, tAt(e.clientX - box.left)); });
  svgHost.addEventListener('wheel', (e) => {
    const box = svgHost.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoomBy(Math.exp(e.deltaY * 0.01), tAt(e.clientX - box.left)); }
    else if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.2) {
      e.preventDefault();
      const dt = (e.deltaX / TL.geo.width) * (state.view.b - state.view.a);
      setView(state.view.a + dt, state.view.b + dt);
    }
  }, { passive: false });

  // ---------- Phase controls, zoom buttons & legend ----------
  function gotoPhase(id) {
    state.phase = id;
    if (!id) { setView(FULL.a, FULL.b, true); renderList(); return; }
    const p = phaseById.get(id), m = Math.max(120, (p.t1 - p.t0) * 0.05);
    setView(p.t0 - m, p.t1 + m, true);
    renderList();
    const head = listBox.querySelector(`[data-phase-head="${id}"]`);
    if (head) scrollWithin(list, head, 0);
  }
  function renderPhaseChips() {
    chips.replaceChildren(
      h('button', { type: 'button', class: `chip${state.phase == null ? ' is-on' : ''}`, text: S.all, onclick: () => gotoPhase(null) }),
      ...CUR.phases.map((p) => h('button', {
        type: 'button',
        class: `chip step-${p.step}${state.phase === p.id ? ' is-on' : ''}`,
        'data-phase': p.id,
        text: L({ en: p.en, zh: p.zh }),
        title: L({ en: p.long_en, zh: p.long_zh }),
        onclick: () => gotoPhase(p.id),
      })),
    );
  }
  const icon = (path) => {
    const svg = s('svg', { viewBox: '0 0 16 16', width: 14, height: 14, 'aria-hidden': 'true' });
    s('path', { d: path, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    return svg;
  };
  zoomBox.append(
    h('button', { type: 'button', class: 'icon-btn', 'aria-label': S.zoomOut, title: S.zoomOut, onclick: () => zoomBy(1.8) }, icon('M3.5 8h9')),
    h('button', { type: 'button', class: 'icon-btn', 'aria-label': S.zoomIn, title: S.zoomIn, onclick: () => zoomBy(1 / 1.8) }, icon('M3.5 8h9M8 3.5v9')),
    h('button', { type: 'button', class: 'icon-btn', 'aria-label': S.replay, title: S.replay, onclick: () => replay() }, icon('M3 8a5 5 0 1 0 1.6-3.7M3 2.6v2.9h2.9')),
  );

  function legendItem(drawFn, label) {
    const svg = s('svg', { viewBox: '0 0 26 16', width: 26, height: 16, 'aria-hidden': 'true' });
    drawFn(svg);
    return h('span', { class: 'legend-item' }, [svg, h('span', { text: label })]);
  }
  function renderLegend() {
    const C = {
      human: css('--c-human'), wake: css('--c-wake'), ref: css('--c-ref'), cand: css('--c-cand'), final: css('--c-final'),
      web: css('--c-web'), spend: css('--c-spend'), bad: css('--c-bad'), axis: css('--axis'), surface: css('--surface'), mark: css('--neutral-mark'),
    };
    const group = (title, items) => h('div', { class: 'legend-group' }, [h('span', { class: 'legend-title', text: title }), h('div', { class: 'legend-items' }, items)]);
    C.wash = css('--wash'); C.bad = css('--c-bad');
    legend.replaceChildren(
      group(S.lanes.milestones, [
        legendItem((g) => milestoneGlyph(g, 'brief', 13, 8, C), S.legend.brief),
        legendItem((g) => milestoneGlyph(g, 'code', 13, 8, C), S.legend.code),
        legendItem((g) => milestoneGlyph(g, 'pivot', 13, 8, C), S.legend.pivot),
        legendItem((g) => milestoneGlyph(g, 'breakthrough', 13, 8, C), S.legend.breakthrough),
        legendItem((g) => milestoneGlyph(g, 'submit', 13, 8, C), S.legend.submit),
      ]),
      group(S.lanes.runs, [
        legendItem((g) => { s('circle', { cx: 3, cy: 8, r: 2, fill: C.mark }, g); s('line', { x1: 3, x2: 11, y1: 8, y2: 8, stroke: C.axis, 'stroke-width': 1.8 }, g); s('rect', { x: 11, y: 4.5, width: 13, height: 7, rx: 2, fill: C.cand }, g); }, S.legend.waitRun),
        legendItem((g) => s('rect', { x: 3, y: 4.5, width: 20, height: 7, rx: 2, fill: C.ref }, g), S.legend.ctrl),
        legendItem((g) => s('rect', { x: 3, y: 4.5, width: 20, height: 7, rx: 2, fill: C.final }, g), S.legend.final),
        legendItem((g) => s('circle', { cx: 13, cy: 8, r: 3.2, fill: C.surface, stroke: C.bad, 'stroke-width': 1.6 }, g), S.legend.cancelled),
      ]),
      group(S.lanes.spend, [
        legendItem((g) => s('path', { d: 'M2,13 L9,10 L17,6 L24,3', fill: 'none', stroke: C.spend, 'stroke-width': 2.2 }, g), S.legend.spendLine),
      ]),
      group(S.lanes.dev, [
        legendItem((g) => { s('line', { x1: 2, x2: 24, y1: 5, y2: 5, stroke: C.axis, 'stroke-width': 1.2, 'stroke-dasharray': '3 2' }, g); s('circle', { cx: 14, cy: 11, r: 3.8, fill: C.cand, stroke: C.surface, 'stroke-width': 1.2 }, g); }, S.legend.devLine),
        legendItem((g) => s('circle', { cx: 13, cy: 8, r: 3.8, fill: C.bad, stroke: C.surface, 'stroke-width': 1.2 }, g), S.legend.worse),
        legendItem((g) => s('line', { x1: 2, x2: 24, y1: 8, y2: 8, stroke: C.cand, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, g), S.legend.best),
        CUR.meta.commonStep >= 1000 ? legendItem((g) => { s('rect', { x: 2, y: 3, width: 22, height: 10, fill: C.wash, stroke: C.axis, 'stroke-width': 0.6 }, g); s('line', { x1: 2, x2: 24, y1: 8, y2: 8, stroke: C.axis, 'stroke-width': 1.1, 'stroke-dasharray': '3 2' }, g); }, S.legend.band) : null,
        legendItem((g) => s('path', { d: 'M13,3L18,8L13,13L8,8Z', fill: C.final, stroke: C.surface, 'stroke-width': 1.2 }, g), S.legend.noCtrl),
      ]),
    );
  }

  // ---------- Replay animation (left-to-right clip reveal) ----------
  let playing = 0;
  function replay() {
    if (reduced.matches || !TL.svg) return;
    cancelAnimationFrame(playing);
    const t0 = performance.now(), ms = 1650;
    const frame = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const marks = TL.svg && TL.svg.querySelector('.tl-marks');
      if (marks) marks.style.clipPath = k < 1 ? `inset(0 ${(1 - e) * 100}% 0 0)` : '';
      if (k < 1) playing = requestAnimationFrame(frame);
    };
    playing = requestAnimationFrame(frame);
  }

  // ---------- Chronological Research Trace Feed ----------
  const filterBar = h('div', { class: 'steps-filter', role: 'group', 'aria-label': S.feedTitle });
  const list = h('ol', { class: 'steps-list' });
  listBox.append(h('div', { class: 'steps-head' }, [h('h2', { text: S.feedTitle }), filterBar]), list);

  function scrollWithin(container, node, offset) {
    if (!container || !node || container.scrollHeight <= container.clientHeight + 4) return;
    const top = node.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
    container.scrollTo({ top: Math.max(0, top - (offset == null ? container.clientHeight / 3 : offset)), behavior: reduced.matches ? 'auto' : 'smooth' });
  }

  const FILTERS = {
    all: () => true,
    milestones: (it) => it.type === 'milestone' || it.type === 'formal',
    runs: (it) => it.type === 'run',
    code: (it) => it.type === 'run' && Boolean(CUR.candidates[it.obj.candidate].basis && CUR.candidates[it.obj.candidate].basis.codeChanged),
    key: (it) => it.type === 'formal' || (it.type === 'milestone' && (it.obj.kind === 'submit' || it.obj.kind === 'breakthrough')) || (it.type === 'run' && runRole(it.obj) === 'final'),
  };

  function renderFilterBar() {
    filterBar.replaceChildren(...Object.keys(FILTERS).map((key) => {
      const count = key === 'all' ? null : feedItems.filter(FILTERS[key]).length;
      return h('button', {
        type: 'button',
        class: `chip small${state.filter === key ? ' is-on' : ''}`,
        'data-filter': key,
        text: count == null ? S.filters[key] : `${S.filters[key]} ${count}`,
        onclick: () => { state.filter = key; renderList(); },
      });
    }));
  }

  function feedMark(it) {
    const C = {
      human: css('--c-human'), wake: css('--c-wake'), ref: css('--c-ref'), cand: css('--c-cand'), final: css('--c-final'),
      web: css('--c-web'), bad: css('--c-bad'), spend: css('--c-spend'), surface: css('--surface'),
    };
    const svg = s('svg', { viewBox: '0 0 18 18', width: 18, height: 18, class: 'step-mark', 'aria-hidden': 'true' });
    if (it.type === 'milestone') {
      milestoneGlyph(svg, it.obj.kind, 9, 9, C);
    } else if (it.type === 'formal') {
      s('circle', { cx: 9, cy: 9, r: 7, fill: C.spend }, svg);
      s('path', { d: 'M6 9.2l2.1 2.2 4-4.5', fill: 'none', stroke: C.surface, 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    } else {
      const r = it.obj, role = runRole(r);
      const fill = role === 'final' ? C.final : role === 'control' ? C.ref : C.cand;
      if (r.state === 'cancelled') s('circle', { cx: 9, cy: 9, r: 4.5, fill: C.surface, stroke: C.bad, 'stroke-width': 1.7 }, svg);
      else s('rect', { x: 2.5, y: 5, width: 13, height: 8, rx: 2.5, fill }, svg);
    }
    return svg;
  }

  function renderList() {
    renderFilterBar();
    const keep = FILTERS[state.filter];
    const frag = document.createDocumentFragment();
    let curPhase = null;

    feedItems.forEach((it) => {
      if (!keep(it)) return;
      if (it.phase !== curPhase) {
        curPhase = it.phase;
        const p = phaseById.get(curPhase);
        if (p) {
          frag.append(h('li', { class: `step-phase step-${p.step}`, 'data-phase-head': p.id }, [
            h('span', { text: L({ en: p.long_en, zh: p.long_zh }) }),
            h('span', { class: 'when', text: `${fmtClock(p.t0)} – ${fmtClock(p.t1)}` }),
          ]));
        }
      }

      const badges = [];
      let who = '', title = '', sub = '', keyAttr = {};
      if (it.type === 'milestone') {
        const m = it.obj;
        who = S.who[m.kind] || '';
        title = L(m.title);
        sub = L(m.summary);
        if (m.badge) badges.push(h('span', { class: `badge${m.kind === 'submit' ? ' b-sel' : ''}`, text: L(m.badge) }));
        keyAttr = { 'data-item': `m:${m.id}` };
      } else if (it.type === 'formal') {
        who = S.who.formal;
        title = S.formal.title(CUR.submission.name);
        sub = `CORE ${num(CUR.formal.coreEnd, 2)} (${signed(CUR.formal.coreDelta, 2)}) · Val BPB ${num(CUR.formal.valEnd, 4)} (${signed(CUR.formal.valDelta, 4)})`;
        badges.push(h('span', { class: 'badge b-sel', text: L(CUR.submission.rankNote) }));
        keyAttr = { 'data-item': 'formal' };
      } else {
        const r = it.obj, c = CUR.candidates[r.candidate], role = runRole(r);
        who = r.id.toUpperCase();
        title = L(c.name);
        sub = L(r.note);
        badges.push(h('span', { class: 'badge', text: `${fmtStep(r.from)}→${fmtStep(r.to)}` }));
        if (c.basis && c.basis.codeChanged) badges.push(h('span', { class: 'badge b-code', text: ZH ? '+代码' : '+code' }));
        if (r.deltaBpb != null && !c.control) {
          badges.push(h('span', { class: `badge ${r.deltaBpb < 0 ? 'b-good' : 'b-bad'}`, text: `Δ ${signed(r.deltaBpb, 4)}` }));
        } else if (r.devBpb != null && !c.control) {
          badges.push(h('span', { class: 'badge', text: `dev ${num(r.devBpb, 4)}` }));
        } else if (r.state === 'cancelled') {
          badges.push(h('span', { class: 'badge b-bad', text: S.run.cancelled }));
        }
        if (role === 'final' && r.state === 'succeeded') badges.push(h('span', { class: 'badge b-sel', text: c.submitted ? S.run.submitted : S.run.selected }));
        keyAttr = { 'data-item': `r:${r.id}` };
      }

      const liCls = `step${it.type === 'formal' ? ' is-final-item' : ''}`;
      frag.append(h('li', Object.assign({ class: liCls }, keyAttr), h('button', {
        type: 'button',
        class: 'step-btn',
        onclick: () => select({ type: it.type, id: it.id }, { from: 'list' }),
      }, [
        h('span', { class: 'step-time' }, [h('b', { text: fmtDay(it.t) }), h('span', { text: fmtClock(it.t) })]),
        feedMark(it),
        h('span', { class: 'step-body' }, [
          h('span', { class: 'step-in' }, [h('span', { class: 'who', text: who }), title]),
          h('span', { class: 'step-out', text: sub }),
          badges.length ? h('span', { class: 'step-badges' }, badges) : null,
        ]),
      ])));
    });

    list.replaceChildren(frag);
    markSelected();
  }

  function markSelected() {
    list.querySelectorAll('.step.is-sel').forEach((n) => n.classList.remove('is-sel'));
    if (state.sel) {
      const selKey = state.sel.type === 'milestone' ? `m:${state.sel.id}` : state.sel.type === 'run' ? `r:${state.sel.id}` : 'formal';
      const li = list.querySelector(`[data-item="${selKey}"]`);
      if (li) li.classList.add('is-sel');
    }
    tableBox.querySelectorAll('tr.is-sel').forEach((n) => n.classList.remove('is-sel'));
    if (state.sel && state.sel.type === 'run') {
      const tr = tableBox.querySelector(`tr[data-run="${state.sel.id}"]`);
      if (tr) tr.classList.add('is-sel');
    }
  }

  // ---------- Sparklines (guaranteed >= 11.5px desktop, >= 10.5px mobile!) ----------
  function lossSparkline(run, ctrlRun) {
    const pts = run.loss || [];
    if (pts.length < 2) return null;
    const ctrlPts = ctrlRun && ctrlRun !== run ? (ctrlRun.loss || []) : [];
    const W = 320, H = 148, l = 48, r = 14, tp = 12, bt = 26;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'spark', role: 'img', 'aria-label': S.run.lossTitle });
    const all = ctrlPts.length ? pts.concat(ctrlPts) : pts;
    const xs = all.map((p) => p[0]);
    // Skip very first noisy step if interval starts at 0 and spans >= 500 so curve detail shines
    const ySrc = pts.length > 10 && run.from === 0 && run.to >= 500 ? all.filter((p) => p[0] >= 100) : all;
    const ys = ySrc.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs);
    const yMin = Math.min(...ys), yMax = Math.max(...ys);
    const yPad = (yMax - yMin) * 0.08 || 0.1;
    const y0 = yMin - yPad, y1 = yMax + yPad;
    const px = (v) => l + ((v - x0) / (x1 - x0 || 1)) * (W - l - r);
    const py = (v) => tp + (1 - (Math.min(y1, Math.max(y0, v)) - y0) / (y1 - y0 || 1)) * (H - tp - bt);

    const ink = css('--text-muted'), grid = css('--grid'), axis = css('--axis');
    const lineCol = runRole(run) === 'final' ? css('--c-final') : runRole(run) === 'control' ? css('--c-ref') : css('--c-cand');
    const ctrlCol = css('--c-ref');

    [y1, (y0 + y1) / 2, y0].forEach((v, idx) => {
      const yy = py(v);
      s('line', { x1: l, x2: W - r, y1: yy, y2: yy, stroke: idx === 2 ? axis : grid, 'stroke-width': 1 }, svg);
      if (idx !== 1) {
        const t = s('text', { x: l - 6, y: yy + 4, 'font-size': 12, 'text-anchor': 'end', fill: ink }, svg);
        t.textContent = num(v, 2);
      }
    });
    [x0, x1].forEach((v, idx) => {
      const t = s('text', { x: idx ? W - r : l, y: H - 6, 'font-size': 12, 'text-anchor': idx ? 'end' : 'start', fill: ink }, svg);
      t.textContent = fmtStep(v);
    });

    const filteredCtrl = ySrc === all ? ctrlPts : ctrlPts.filter((p) => p[0] >= 100);
    const filteredRun = ySrc === all ? pts : pts.filter((p) => p[0] >= 100);
    if (filteredCtrl.length > 1) {
      s('path', {
        d: filteredCtrl.map((p, i) => `${i ? 'L' : 'M'}${px(p[0]).toFixed(1)},${py(p[1]).toFixed(1)}`).join(''),
        fill: 'none', stroke: ctrlCol, 'stroke-width': 1.8, 'stroke-dasharray': '4 3',
      }, svg);
    }
    s('path', {
      d: filteredRun.map((p, i) => `${i ? 'L' : 'M'}${px(p[0]).toFixed(1)},${py(p[1]).toFixed(1)}`).join(''),
      fill: 'none', stroke: lineCol, 'stroke-width': 2.2, 'stroke-linejoin': 'round',
    }, svg);
    const endPt = filteredRun[filteredRun.length - 1];
    s('circle', { cx: px(endPt[0]), cy: py(endPt[1]), r: 3.4, fill: lineCol, stroke: css('--surface'), 'stroke-width': 1.4 }, svg);

    return h('div', { class: 'spark-card' }, [
      svg,
      h('div', { class: 'spark-legend' }, [
        h('span', {}, [h('i', { style: `background:${lineCol}` }), `${S.run.lossRun} (${num(pts[pts.length - 1][1], 3)})`]),
        ctrlPts.length ? h('span', {}, [h('i', { style: `background:${ctrlCol}` }), `${S.run.lossCtrl} (${num(ctrlPts[ctrlPts.length - 1][1], 3)})`]) : null,
      ]),
    ]);
  }

  function formalCurveSpark(kind) {
    const base = ROOT_DATA.baseline, f = CUR.formal;
    const W = 300, H = 152, l = 48, r = 14, tp = 16, bt = 26;
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'spark', role: 'img', 'aria-label': kind === 'val' ? S.formal.valChartTitle : S.formal.coreChartTitle });
    const ink = css('--text-muted'), grid = css('--grid'), axis = css('--axis'), primary = css('--c-final'), refCol = css('--c-ref');
    const px = (st) => l + (st / 46875) * (W - l - r);

    if (kind === 'val') {
      const baseMap = new Map(base.valCurve);
      const deltas = f.valCurve.filter(([st]) => baseMap.has(st) && st >= 1000).map(([st, v]) => [st, v - baseMap.get(st)]);
      const ys = deltas.map((p) => p[1]);
      const yMin = Math.min(-0.004, ...ys) * 1.15, yMax = Math.max(0.002, ...ys) * 1.2;
      const py = (v) => tp + (1 - (v - yMin) / (yMax - yMin || 1)) * (H - tp - bt);

      // LR decay marker at 16,406
      const xLr = px(16406);
      s('line', { x1: xLr, x2: xLr, y1: tp, y2: H - bt, stroke: css('--lr-line'), 'stroke-width': 1, 'stroke-dasharray': '3 3' }, svg);
      const lrT = s('text', { x: xLr + 4, y: tp + 10, 'font-size': 12, fill: ink }, svg);
      lrT.textContent = S.formal.lrDecay;

      s('line', { x1: l, x2: W - r, y1: py(0), y2: py(0), stroke: axis, 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, svg);
      s('line', { x1: l, x2: W - r, y1: H - bt, y2: H - bt, stroke: grid, 'stroke-width': 1 }, svg);
      [[0, '0.000'], [yMin, signed(yMin, 3)]].forEach(([v, txt]) => {
        const t = s('text', { x: l - 6, y: py(v) + 4, 'font-size': 12, 'text-anchor': 'end', fill: ink }, svg);
        t.textContent = txt;
      });
      [[1000, '1K'], [46875, '46.9K']].forEach(([st, txt], idx) => {
        const t = s('text', { x: idx ? W - r : l, y: H - 6, 'font-size': 12, 'text-anchor': idx ? 'end' : 'start', fill: ink }, svg);
        t.textContent = txt;
      });
      s('path', { d: deltas.map((p, i) => `${i ? 'L' : 'M'}${px(p[0]).toFixed(1)},${py(p[1]).toFixed(1)}`).join(''), fill: 'none', stroke: primary, 'stroke-width': 2.2 }, svg);
      const last = deltas[deltas.length - 1];
      s('circle', { cx: px(last[0]), cy: py(last[1]), r: 3.6, fill: primary, stroke: css('--surface'), 'stroke-width': 1.4 }, svg);
    } else {
      const ys = f.coreCurve.map((p) => p[1]).concat(base.coreCurve.map((p) => p[1]));
      const yMin = Math.floor((Math.min(...ys) - 1.5) / 2) * 2, yMax = Math.ceil((Math.max(...ys) + 1.5) / 2) * 2;
      const py = (v) => tp + (1 - (v - yMin) / (yMax - yMin || 1)) * (H - tp - bt);
      [yMax, yMin].forEach((v, idx) => {
        const yy = py(v);
        s('line', { x1: l, x2: W - r, y1: yy, y2: yy, stroke: idx ? axis : grid, 'stroke-width': 1 }, svg);
        const t = s('text', { x: l - 6, y: yy + 4, 'font-size': 12, 'text-anchor': 'end', fill: ink }, svg);
        t.textContent = String(v);
      });
      [[8000, '8K'], [24000, '24K'], [46875, '46.9K']].forEach(([st, txt], idx) => {
        const t = s('text', { x: idx === 2 ? W - r : idx === 0 ? l : px(st), y: H - 6, 'font-size': 12, 'text-anchor': idx === 2 ? 'end' : idx === 0 ? 'start' : 'middle', fill: ink }, svg);
        t.textContent = txt;
      });
      s('path', { d: base.coreCurve.map((p, i) => `${i ? 'L' : 'M'}${px(p[0]).toFixed(1)},${py(p[1]).toFixed(1)}`).join(''), fill: 'none', stroke: refCol, 'stroke-width': 1.8, 'stroke-dasharray': '4 3' }, svg);
      s('path', { d: f.coreCurve.map((p, i) => `${i ? 'L' : 'M'}${px(p[0]).toFixed(1)},${py(p[1]).toFixed(1)}`).join(''), fill: 'none', stroke: primary, 'stroke-width': 2.2 }, svg);
      f.coreCurve.forEach((p) => s('circle', { cx: px(p[0]), cy: py(p[1]), r: 3.2, fill: primary, stroke: css('--surface'), 'stroke-width': 1.3 }, svg));
    }

    return h('div', { class: 'spark-card' }, [
      h('p', { class: 'bubble-who', text: kind === 'val' ? S.formal.valChartTitle : S.formal.coreChartTitle }),
      svg,
      h('div', { class: 'spark-legend' }, [
        h('span', {}, [h('i', { style: `background:${primary}` }), CUR.submission.name]),
        h('span', {}, [h('i', { style: `background:${refCol}` }), base.name]),
      ]),
    ]);
  }

  // ---------- Detail Inspector ----------
  const sec = (label, kids) => h('section', { class: 'd-sec' }, [h('h3', { class: 'd-label', text: label })].concat(kids));
  const runBtn = (r, text) => h('button', { type: 'button', class: 'link-btn', text: text || `${r.id.toUpperCase()} · ${L(CUR.candidates[r.candidate].name)} (${fmtStep(r.from)}→${fmtStep(r.to)})`, onclick: () => select({ type: 'run', id: r.id }, { from: 'detail' }) });

  function renderMilestone(m) {
    const p = phaseById.get(m.phase);
    const kids = [
      h('header', { class: 'd-head' }, [
        h('p', { class: 'eyebrow', text: `${m.kind === 'brief' ? S.milestone.briefEyebrow : S.milestone.eyebrow} · ${p ? L({ en: p.long_en, zh: p.long_zh }) : ''}` }),
        h('h3', { class: 'd-title', text: L(m.title) }),
        h('p', { class: 'd-when' }, [h('b', { text: fmtStamp(m.t) }), h('span', { text: ` · ${CUR.agent.name} (${CUR.agent.harness} ${CUR.agent.harnessVersion}) · ${L(CUR.meta.hardware)}` })]),
      ]),
    ];

    if (m.kind === 'brief') {
      const brief = ROOT_DATA.taskBrief;
      if (ZH) {
        kids.push(sec(S.milestone.briefSummaryLabel, [
          h('div', { class: 'bubble human' }, [
            h('p', { class: 'bubble-who', text: '摘要 · NextT-Gym 统一任务说明（c8e3177）' }),
            markdown(brief.zhSummary),
          ]),
        ]));
      }
      kids.push(sec(S.milestone.briefOrigLabel, [
        h('div', { class: 'bubble wake', lang: 'en' }, [
          h('p', { class: 'bubble-who', lang: ZH ? 'zh-CN' : 'en', text: ZH ? '英文原文节选' : `Original instruction · commit ${brief.commit}` }),
          markdown(brief.en),
        ]),
      ]));
      const selRuns = CUR.runs.filter((r) => r.candidate === CUR.submission.selected && r.state === 'succeeded');
      const bestSel = selRuns[selRuns.length - 1];
      kids.push(h('p', { class: 'd-links' }, [
        bestSel ? h('button', { type: 'button', class: 'link-btn', text: `→ ${S.milestone.jumpWinner} (${bestSel.id.toUpperCase()})`, onclick: () => select({ type: 'run', id: bestSel.id }, { from: 'detail' }) }) : null,
        h('button', { type: 'button', class: 'link-btn', text: `→ ${S.milestone.jumpFormal}`, onclick: () => select({ type: 'formal', id: 'formal' }, { from: 'detail' }) }),
      ]));
      return kids;
    }

    kids.push(h('p', { class: 'd-takeaway', text: L(m.summary) }));
    if (m.body) {
      kids.push(sec(S.milestone.detailLabel, [
        h('div', { class: `bubble ${m.kind === 'submit' ? 'final' : m.kind === 'breakthrough' ? 'query' : 'wake'}` }, markdown(L(m.body))),
      ]));
    }
    if (m.runIds && m.runIds.length) {
      kids.push(sec(`${S.milestone.linkedRuns} (${m.runIds.length})`, [
        h('ul', { class: 'exp-list' }, m.runIds.map((rid) => {
          const r = runById.get(rid);
          if (!r) return null;
          const tail = r.devBpb != null
            ? ` · dev ${num(r.devBpb, 4)}${r.deltaBpb != null ? ` (${signed(r.deltaBpb, 4)})` : ''}`
            : ` · ${S.run.cancelled}`;
          return h('li', {}, [h('span', { class: 'badge', text: r.id.toUpperCase() }), runBtn(r), h('span', { class: 'meta', text: tail })]);
        })),
      ]));
    }
    if (m.kind === 'submit') {
      kids.push(h('p', { class: 'd-links' }, [
        h('button', { type: 'button', class: 'link-btn', text: `→ ${S.milestone.jumpFormal}`, onclick: () => select({ type: 'formal', id: 'formal' }, { from: 'detail' }) }),
      ]));
    }
    return kids;
  }

  function renderRun(r) {
    const c = CUR.candidates[r.candidate], p = phaseById.get(r.phase), role = runRole(r);
    const roleLabel = c.control ? S.run.control : c.submitted ? S.run.submitted : c.selected ? S.run.selected : S.run.candidate;
    const kids = [
      h('header', { class: 'd-head' }, [
        h('p', { class: 'eyebrow', text: `${S.run.eyebrow} ${r.id.toUpperCase()} · ${roleLabel} · ${p ? L({ en: p.en, zh: p.zh }) : ''}` }),
        h('h3', { class: 'd-title' }, [L(c.name), h('code', { text: c.id })]),
        h('p', { class: 'd-when', text: `${fmtStep(r.from)} → ${fmtStep(r.to)} ${ZH ? '步' : 'updates'} · ${r.state === 'succeeded' ? S.run.succeeded : S.run.cancelled} · ${fmtFlops(r.flops)} (${r.flopsPct.toFixed(1)}%)` }),
      ]),
      h('p', { class: 'd-takeaway', text: L(r.note) }),
    ];

    // Basis diff section
    const diffKids = [];
    if (!c.basis) {
      diffKids.push(h('p', { class: 'meta', text: S.run.basisRoot }));
    } else {
      const parentCand = CUR.candidates[c.basis.candidate];
      const parentRun = CUR.runs.find((o) => o.candidate === c.basis.candidate && o.state === 'succeeded') || CUR.runs.find((o) => o.candidate === c.basis.candidate);
      const topRow = h('div', { class: 'diff-parent' }, [
        h('span', { text: `${S.run.basisFrom}:` }),
        parentRun ? runBtn(parentRun, `${parentCand ? L(parentCand.name) : c.basis.candidate} (${c.basis.candidate})`) : h('code', { text: c.basis.candidate }),
        h('span', { class: `badge ${c.basis.codeChanged ? 'b-code' : ''}`, text: c.basis.codeChanged ? S.run.codeChanged : S.run.configOnly }),
      ]);
      diffKids.push(topRow);
      const entries = Object.entries(c.basis.changes || {});
      if (entries.length) {
        diffKids.push(h('div', { class: 'diff-chips' }, entries.map(([k, v]) => h('span', { class: 'diff-chip' }, [
          h('span', { class: 'dk', text: `${k}:` }),
          h('span', { class: 'dv', text: JSON.stringify(v) }),
        ]))));
      } else {
        diffKids.push(h('p', { class: 'meta', text: S.run.identical }));
      }
    }
    kids.push(sec(S.run.basis, [h('div', { class: 'diff-box' }, diffKids)]));

    // Hypothesis section (bilingual summary + verbatim English hypothesis)
    const hypNodes = [];
    if (ZH) hypNodes.push(h('p', { class: 'bubble-who', text: `${S.run.hypNote} · 摘要` }), h('p', { class: 'hyp', text: L(c.summary) }));
    hypNodes.push(h('div', { class: ZH ? 'bubble-orig' : '', lang: 'en' }, [
      h('p', { class: 'bubble-who', lang: ZH ? 'zh-CN' : 'en', text: ZH ? '英文原文（proposal.json）' : `${S.run.hypNote} (proposal.json)` }),
      h('p', { class: 'hyp', text: c.hypothesis }),
    ]));
    kids.push(sec(S.run.hypTitle, [h('div', { class: 'bubble wake' }, hypNodes)]));

    // Facts grid
    const facts = h('dl', { class: 'facts' });
    const fact = (k, v) => { if (v != null && v !== '') facts.append(h('dt', { text: k }), h('dd', {}, v)); };
    fact(S.run.shape, `${c.layers}L × ${c.mlpWidth} FFN`);
    fact(S.run.params, `${fmtParams(c.parameters)} (${c.parameters.toLocaleString('en-US')})`);
    fact(S.run.anchor, `${num(c.anchorRatio, 5)}× (${signed((c.anchorRatio - 1) * 100, 2)}%)`);
    fact(S.run.interval, `${r.from.toLocaleString('en-US')} → ${r.to.toLocaleString('en-US')} (${ZH ? '实际达' : 'reached'} ${r.reachedUpdate.toLocaleString('en-US')})`);
    fact(S.run.queued, fmtStamp(r.queued));
    fact(S.run.started, r.started != null ? `${fmtStamp(r.started)} · ${S.run.waited} ${fmtDur(r.wait)}` : S.run.neverRan);
    fact(S.run.ended, `${fmtStamp(r.ended)}${r.ran ? ` · ${S.run.ran} ${fmtDur(r.ran)}` : ''}`);
    fact(S.run.flops, `${fmtFlops(r.flops)} (${r.flopsPct.toFixed(2)}%)`);
    if (r.devBpb != null) {
      let resStr = `${num(r.devBpb, 6)}`;
      if (r.deltaBpb != null && !c.control) resStr += ` (${signed(r.deltaBpb, 4)} vs ${num(r.controlBpb, 4)} ${S.run.control.toLowerCase()})`;
      else if (r.deltaBpb == null) resStr += ` · ${S.run.noCtrlAt(r.to)}`;
      fact(S.run.devBpb, resStr);
    } else {
      fact(S.run.devBpb, S.run.cancelled);
    }
    kids.push(sec(S.run.facts, [facts]));

    // Training loss progression sparkline + key checkpoint table
    if (r.loss && r.loss.length >= 2) {
      const ctrlRun = CUR.runs.find((o) => CUR.candidates[o.candidate].control && o.from === r.from && o.to === r.to && o.loss && o.loss.length >= 2);
      const ctrlMap = new Map(ctrlRun && ctrlRun !== r ? ctrlRun.loss : []);
      const picks = [0, Math.floor(r.loss.length * 0.25), Math.floor(r.loss.length * 0.5), Math.floor(r.loss.length * 0.75), r.loss.length - 1];
      const uniqPicks = [...new Set(picks)].map((idx) => r.loss[idx]);
      const tbl = h('table', { class: 'evals' }, [
        h('thead', {}, h('tr', {}, [
          h('th', { text: S.run.lossStep }),
          h('th', { class: 'num', text: S.run.lossVal }),
          ctrlMap.size ? h('th', { class: 'num', text: S.run.lossDelta }) : null,
        ])),
        h('tbody', {}, uniqPicks.map(([st, lv]) => {
          const cv = ctrlMap.get(st);
          const diff = cv != null ? lv - cv : null;
          return h('tr', {}, [
            h('td', { text: st.toLocaleString('en-US') }),
            h('td', { class: 'num', text: num(lv, 4) }),
            ctrlMap.size ? h('td', { class: `num ${diff != null ? (diff < 0 ? 'delta-good' : 'delta-bad') : ''}`, text: diff != null ? signed(diff, 4) : '–' }) : null,
          ]);
        })),
      ]);
      kids.push(sec(S.run.lossTitle, [h('div', { class: 'evals-wrap' }, [lossSparkline(r, ctrlRun), h('div', { class: 'md-table' }, tbl)])]));
    }

    // Related runs & formal link
    const siblings = CUR.runs.filter((o) => o.candidate === r.candidate && o.id !== r.id);
    const links = h('p', { class: 'd-links' });
    siblings.forEach((sib) => links.append(runBtn(sib, `${S.run.relatedRuns}: ${sib.id.toUpperCase()} (${fmtStep(sib.from)}→${fmtStep(sib.to)})`)));
    if (role === 'final') {
      links.append(h('button', { type: 'button', class: 'link-btn', text: `→ ${S.run.gotoFormal}`, onclick: () => select({ type: 'formal', id: 'formal' }, { from: 'detail' }) }));
    }
    if (links.childNodes.length) kids.push(links);
    return kids;
  }

  function renderFormal() {
    const f = CUR.formal, sub = CUR.submission, m = CUR.meta, base = ROOT_DATA.baseline;
    const kids = [
      h('header', { class: 'd-head' }, [
        h('p', { class: 'eyebrow', text: S.formal.eyebrow }),
        h('h3', { class: 'd-title', text: S.formal.title(sub.name) }),
        h('p', { class: 'd-when', text: S.formal.sub }),
      ]),
      h('p', { class: 'd-takeaway', text: L(f.takeaway) }),
      h('div', { class: 'formal-grid' }, [
        h('div', {}, [
          h('div', { class: 'fg-label', text: S.formal.researchCard }),
          h('div', { class: 'fg-main', text: `${signed(m.devDeltaAtCommon, 4)} @ ${fmtStep(m.commonStep)}` }),
          h('div', { class: 'fg-sub', text: `${S.budgetOf(m.budgetPct)} · ${fmtFlops(m.spentFlops)} · ${m.researchGpuHours.toLocaleString('en-US')} GPU-h` }),
        ]),
        h('div', {}, [
          h('div', { class: 'fg-label', text: S.formal.valCard }),
          h('div', { class: 'fg-main', text: `${num(f.valEnd, 4)} (${signed(f.valDelta, 4)})` }),
          h('div', { class: 'fg-sub', text: `${base.name} ${num(base.valEnd, 4)} · finalBpb ${num(f.finalBpb, 4)}` }),
        ]),
        h('div', {}, [
          h('div', { class: 'fg-label', text: S.formal.coreCard }),
          h('div', { class: 'fg-main', text: `${num(f.coreEnd, 2)} (${signed(f.coreDelta, 2)})` }),
          h('div', { class: 'fg-sub', text: `40K: ${num(f.core40k, 2)} · vs Dense (${num(base.denseCoreEnd, 2)}): ${signed(f.coreVsDense, 2)}` }),
        ]),
        h('div', {}, [
          h('div', { class: 'fg-label', text: S.formal.statusCard }),
          h('div', { class: 'fg-main', text: L(sub.rankNote) }),
          h('div', { class: 'fg-sub', text: L(f.segments) }),
        ]),
      ]),
      sec(S.formal.curvesLabel, [h('div', { class: 'formal-charts' }, [formalCurveSpark('val'), formalCurveSpark('core')])]),
      sec(S.formal.noveltyLabel, [
        h('div', { class: 'bubble final' }, [
          h('p', { class: 'hyp', text: L(sub.novelty) }),
          ZH ? h('div', { class: 'bubble-orig', lang: 'en' }, [
            h('p', { class: 'bubble-who', lang: 'zh-CN', text: S.formal.noveltyOrig }),
            h('p', { text: sub.novelty.en }),
          ]) : null,
          h('p', { class: 'bubble-orig', text: `${S.formal.priorsLabel}: ${sub.closestPrior.join(' · ')}` }),
        ]),
      ]),
      sec(S.formal.linksLabel, [
        h('p', { class: 'd-links' }, [
          h('a', { href: f.links.code, target: '_blank', rel: 'noopener', text: S.formal.codeLink }),
          h('a', { href: f.links.audit, target: '_blank', rel: 'noopener', text: S.formal.auditLink }),
          h('a', { href: f.links.checkpoint, target: '_blank', rel: 'noopener', text: S.formal.ckptLink }),
        ]),
      ]),
    ];
    return kids;
  }

  function renderDetail() {
    if (!state.sel) { detail.replaceChildren(h('p', { class: 'd-empty', text: '' })); return; }
    if (state.sel.type === 'milestone') detail.replaceChildren(...renderMilestone(mileById.get(state.sel.id)));
    else if (state.sel.type === 'run') detail.replaceChildren(...renderRun(runById.get(state.sel.id)));
    else detail.replaceChildren(...renderFormal());
  }

  // ---------- All Runs Table ----------
  function renderTable() {
    const T = S.table;
    const rows = CUR.runs.map((r) => {
      const c = CUR.candidates[r.candidate], role = runRole(r);
      const deltaCell = r.deltaBpb != null
        ? h('td', { class: `num ${c.control ? '' : r.deltaBpb < 0 ? 'delta-good' : 'delta-bad'}`, text: c.control ? '0.0000' : signed(r.deltaBpb, 4) })
        : h('td', { class: 'num', text: r.devBpb != null ? S.noCtrlTag : '–' });
      return h('tr', {
        'data-run': r.id,
        tabindex: '0',
        onclick: () => select({ type: 'run', id: r.id }, { from: 'table' }),
        onkeydown: (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); select({ type: 'run', id: r.id }, { from: 'table' }); } },
      }, [
        h('td', { class: 'nw', text: r.id.toUpperCase() }),
        h('td', { class: 'nw' }, h('code', { text: c.id })),
        h('td', {}, role === 'final' ? h('strong', { text: L(c.name) }) : L(c.name)),
        h('td', { class: 'nw', text: `${fmtStep(r.from)} → ${fmtStep(r.to)}` }),
        h('td', { class: 'nw', text: fmtStamp(r.queued) }),
        h('td', { class: 'num', text: fmtDur(r.wait) }),
        h('td', { class: 'num', text: r.ran ? fmtDur(r.ran) : '–' }),
        h('td', { class: 'num', text: r.flops ? `${r.flopsPct.toFixed(1)}%` : '0%' }),
        h('td', { class: 'num', text: r.devBpb != null ? num(r.devBpb, 4) : '–' }),
        deltaCell,
        h('td', { class: 'nw', text: r.state === 'succeeded' ? S.run.succeeded : S.run.cancelled }),
      ]);
    });

    tableBox.replaceChildren(
      h('h2', { text: `${T.title} (${CUR.runs.length})` }),
      h('div', { class: 'table-wrap' }, h('table', { class: 'exps' }, [
        h('thead', {}, h('tr', {}, [
          h('th', { text: T.idx }), h('th', { text: T.cand }), h('th', { text: T.design }), h('th', { text: T.interval }),
          h('th', { text: T.queued }), h('th', { class: 'num', text: T.wait }), h('th', { class: 'num', text: T.ran }),
          h('th', { class: 'num', text: T.flops }), h('th', { class: 'num', text: T.dev }), h('th', { class: 'num', text: T.delta }),
          h('th', { text: T.state }),
        ])),
        h('tbody', {}, rows),
      ])),
    );
  }

  // ---------- Selection & Session Switch ----------
  function select(sel, opts) {
    opts = opts || {};
    state.sel = { type: sel.type, id: sel.id };
    const span = state.view.b - state.view.a;
    if (opts.from !== 'timeline') {
      const [t0, t1] = sel.type === 'run'
        ? [runById.get(sel.id).queued, runById.get(sel.id).ended]
        : sel.type === 'milestone'
          ? [mileById.get(sel.id).t, mileById.get(sel.id).t]
          : [SPAN, SPAN];
      if (t1 < state.view.a + span * 0.04 || t0 > state.view.b - span * 0.04) {
        const mid = (t0 + t1) / 2, need = Math.max(span, (t1 - t0) * 1.25);
        setView(mid - need / 2, mid + need / 2, true);
      } else drawSoon();
    } else drawSoon();

    renderDetail();
    markSelected();

    if (opts.from !== 'list') {
      const selKey = sel.type === 'milestone' ? `m:${sel.id}` : sel.type === 'run' ? `r:${sel.id}` : 'formal';
      let li = list.querySelector(`[data-item="${selKey}"]`);
      if (!li && state.filter !== 'all') { state.filter = 'all'; renderList(); li = list.querySelector(`[data-item="${selKey}"]`); }
      if (li) scrollWithin(list, li);
    }

    if (!opts.silent) {
      updateUrl(state.sessionKey, state.sel);
      const smooth = { behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' };
      const stacked = window.matchMedia('(max-width: 1023px)').matches;
      const top = detail.getBoundingClientRect().top;
      if (opts.from === 'table') figure.scrollIntoView(smooth);
      else if (stacked) detail.scrollIntoView(smooth);
      else if (opts.from !== 'timeline' && (top < 76 || top > window.innerHeight * 0.7)) detail.scrollIntoView(smooth);
    }
  }

  function fromHash() {
    const raw = location.hash || '';
    if (raw === '#formal') return { type: 'formal', id: 'formal' };
    const rm = /^#run-(.+)$/.exec(raw);
    if (rm && runById.has(rm[1])) return { type: 'run', id: rm[1] };
    const mm = /^#(m-.+)$/.exec(raw);
    if (mm && mileById.has(mm[1])) return { type: 'milestone', id: mm[1] };
    return null;
  }

  function switchSession(key, animateReplay) {
    if (!ROOT_DATA.sessions[key]) return;
    state.sessionKey = key;
    loadSessionData(key);
    renderSwitcher();
    renderPhaseChips();
    renderLegend();
    renderList();
    renderTable();
    draw();
    const initialSel = fromHash() || { type: 'milestone', id: CUR.milestones[0].id };
    select(initialSel, { from: 'init', silent: true });
    updateUrl(key, animateReplay ? null : state.sel);
    if (animateReplay) replay();
  }

  // ---------- Boot ----------
  switchSession(state.sessionKey, false);
  window.addEventListener('hashchange', () => { const sel = fromHash(); if (sel) select(sel, { from: 'hash', silent: true }); });
  window.addEventListener('popstate', () => {
    const next = readSessionFromUrl();
    if (next !== state.sessionKey) switchSession(next, false);
  });

  let lastW = 0;
  new ResizeObserver(() => {
    const w = svgHost.clientWidth;
    if (w && w !== lastW) { lastW = w; drawSoon(); }
  }).observe(svgHost);

  document.addEventListener('blog:theme', () => {
    renderLegend();
    draw();
    renderDetail();
  });

  if ('IntersectionObserver' in window && !reduced.matches) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) { io.disconnect(); replay(); }
    }, { threshold: 0.2 });
    io.observe(svgHost);
  }
})();
