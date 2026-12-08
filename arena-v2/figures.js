/* Interactive, responsive, theme-aware inline SVG figures for the Arena v2 post.
   Reads window.BLOG_DATA (data.js), adapts to <html lang> ("en" or "zh-CN") and "blog:theme".
   Each figure animates once on scroll (with a replay button) and renders statically in print or reduced motion. */
(function () {
  'use strict';

  const D = window.BLOG_DATA;
  const NS = 'http://www.w3.org/2000/svg';
  const LANG = (document.documentElement.lang || 'zh').toLowerCase().startsWith('en') ? 'en' : 'zh';
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionOK = () => !REDUCED.matches && 'IntersectionObserver' in window;

  const T = {
    en: {
      replay: 'Replay animation',
      // Fig 1: Gym architecture
      archAria: 'NextT-Gym architecture and sealed evaluation boundary',
      archAgent: 'Agent Container',
      archAgentSub: ['Claude Code or Codex CLI', 'Shell + web · no repo · no GPU'],
      archApi: 'POST /v1/call · MCP or SDK',
      archGym: 'Host Gym Controller',
      archGymSub: ['SQLite FLOPs ledger (1.96e20 cap)', '1 worker slot · static prior_art index'],
      archWorker: 'Isolated Worker',
      archWorkerSub: ['bwrap / landlock namespaces', 'Native Python plugin (no DSL)'],
      archData: 'Research Data Only',
      archDataSub: ['Train (≤ shard 06540)', 'Dev (shard 06541)'],
      archWall: 'SEALED BOUNDARY · NEVER OPENED IN RESEARCH',
      archVerifier: 'Harbor Verifier',
      archVerifierSub: ['Signed HMAC evidence', 'No network · checks receipt'],
      archFormal: 'Fresh Formal Training',
      archFormalSub: ['49.152B tokens · seed 42', 'Val (06542) + CORE-22'],
      archLeg: ['Research loop (metered)', 'Sealed formal path', 'Trust boundary'],

      // Fig 2: Sessions overview
      sessAria: 'Four published L0 autonomous sessions in Arena v2',
      sessTitle: 'Budget used (share of 1.96×10²⁰ FLOPs) · screening horizon · formal outcome',
      sessBudgetAxis: 'Share of research FLOPs allowance',
      sessHorizon: (u) => `max ${u} upd`,
      sessCands: (tr, reg) => `${tr}/${reg} trained`,
      sessOut: {
        complete: (c, v) => `CORE ${c} (#1) · BPB ${v}`,
        'arena-only': (c, v) => `arena-only · CORE ${c} · BPB ${v}`,
        'not-trained': () => 'not formally trained',
      },
      sessLeg: ['Ranked #1 (complete)', 'Formal run (arena-only)', 'Not formally trained'],

      // Fig 3: Formal scatter
      scatAria: 'All 50 finished formal runs: Validation BPB versus CORE-22',
      scatTitle: (n) => `${n} finished formal runs (48 main leaderboard + 2 arena-only)`,
      scatSub: 'Up and to the right is better · hover any point for exact scores',
      scatX: 'Validation BPB at update 46,875 (lower to the right →)',
      scatY: 'CORE-22 (×100)',
      scatSplit: 'BPB #2, but −0.48 CORE\nvs AttnRes-Canon',
      scatHydra: '#1 on both',
      scatLeg: ['Arena v2 ranked (Hydra)', 'Arena v2 arena-only', 'Arena v1 (AttnRes-Canon)', 'Key baselines', 'Other 42 runs'],
      tipBpb: 'Val BPB@46,875',
      tipCore: 'CORE-22',
      tipStatus: 'Status',

      // Fig 4: Formal trajectories
      trajAria: 'Formal training trajectories relative to AttnRes-Canon',
      trajA: '(a) Validation BPB − AttnRes-Canon (lower is better)',
      trajB: '(b) CORE-22 across formal checkpoints (higher is better)',
      trajLrFlat: 'constant LR',
      trajLrDecay: 'linear decay (16,406 → 46,875)',
      trajZero: 'AttnRes-Canon (0.0000)',
      trajX: 'Training updates',
      trajPeak40k: '40K spike: 35.06 (#1)',
      trajEndHydra: '37.04',
      trajEndNgram: '35.51',
      trajShrink: 'lead shrinks ~60%',
      stepAt: (s) => `Update ${s}`,

      // Fig 5: Indicator study + noise floor
      indAria: 'Pre-registered 4K indicator mining study and session noise floor',
      indA: '(a) 4,000-update indicators (12 methods, 29 close pairs)',
      indB: '(b) Session gaps vs measured 5-seed tie bands (2K updates)',
      indLabels: {
        mini04000: 'Compressed 4K',
        '04000-ema': 'EMA weights',
        '04000-fork10': 'Cooldown 10%',
        '04000-raw': 'Raw dev BPB',
        '04000-trend1-raw': 'Raw trend',
        '04000-trend1-ema': 'EMA trend ★',
      },
      indClose: 'Close-pair accuracy',
      indCov: '90%-acc coverage (cov@90%)',
      indTau: (v) => `τ ${v}`,
      indBandRaw: 'Raw 5-seed tie band (0.00192)',
      indBandEma: 'EMA tie band (0.00123)',
      indBandTrend: 'EMA trend band (0.00109)',
      indNoiseX: 'Dev BPB difference between adjacent candidates',
      indSessPts: [
        ['GPT-6.2 finalist vs control (4K)', 0.0002],
        ['GPT-6.2 median adj. gap (2K)', 0.0003],
        ['Fable 5.2 median adj. gap (1K)', 0.0005],
        ['Opus 5.5 median adj. gap (2K)', 0.0005],
      ],
      indInside: 'All median session gaps sit\ndeep inside the raw tie band',

      // Fig 6: Search collapse & pricing asymmetry
      colAria: 'Session compute breakdown and FLOPs-only pricing asymmetry',
      colA: '(a) Research compute breakdown & share inside noise floor',
      colB: '(b) Why 5/6 sessions converged on hashed n-gram tables',
      colLeg: ['Control re-runs', 'Code changes', 'Config-only edits', 'Comparisons inside noise'],
      colNoiseTag: (p) => `${p}% in noise`,
      colPriceCap: '±1.0% FLOPs admission limit',
      colPriceItems: [
        ['Hashed n-gram table (+0.44B params)', '+0.0005% FLOPs', 'Passes easily · nearly free in ledger', 'ok'],
        ['Hidden memory heuristic cap (~1.86B)', '1.78B / 1.85B', 'Opus & Fable parked right below cap', 'warn'],
        ['MoE experts (+matrix params)', '+2.05% FLOPs', 'Rejected (matmul + Muon cost)', 'err'],
      ],
      colStackNote: '223 / 223 audited candidates stayed on the AttnRes-Canon / MSAR\ntrunk (0% on linear, hybrid, sparse or looped families).',

      // Fig 7: Prior art flow & backtest
      paAria: 'Gym-side static prior-art check and 10-session backtest',
      paA: '(a) Four static signals & four transparent verdicts',
      paB: '(b) Backtest on 10 local sessions (261 packages · 50 sources)',
      paSignals: [
        ['source', 'Rename-proof AST fingerprints'],
        ['parameters', 'Added shapes vs Dense shell'],
        ['operators', 'Added ops from cost trace'],
        ['text', 'Names, strings & mechanisms'],
      ],
      paIndex: 'Operator Index: 50 repo methods · 6,446 papers · 776 external code files',
      paVerdicts: [
        ['declared', 'Named in proposal', 'Reuse in the open', 'ok'],
        ['acknowledged', 'Confirmed via API', 'Recorded after check', 'ok'],
        ['undeclared', 'Read ref, unnamed', 'Blocks finalize (declare)', 'err'],
        ['unaware', 'Never read, unnamed', 'Independent overlap', 'warn'],
      ],
      paBars: [
        ['True parents computed (Gym)', 244, 261, '244 / 261'],
        ['Parents self-declared (agents)', 137, 261, '137 / 261'],
        ['Opus 5.5 parents computed', 80, 81, '80 / 81'],
        ['Opus 5.5 self-declared', 0, 81, '0 / 81'],
        ['Sources w/ hashed n-gram', 45, 50, '45 / 50'],
        ['Published-family top-3 recall', 23, 28, '23 / 28'],
      ],

      // Fig 8: Freedom vs friction
      frAria: 'Cost-ledger operator coverage and 19 unconventional architecture probes',
      frA: '(a) 106 common PyTorch operators in the cost ledger',
      frB: '(b) 19 unconventional architecture probes',
      frOps: [
        ['Priced', 41, 'matmul, conv, attention, silu, rmsnorm'],
        ['Free', 3, 'index, gather, topk (creates table attractor)'],
        ['Unsupported', 62, 'GELU, min, var, pooling, dropout, GRU/LSTM, FFT, QR'],
      ],
      frProbes: [
        ['Pass directly', 'Attention-free mixer · ½-seq downsample\nbottleneck block · external lookup table', 'ok'],
        ['Idiom rewrite needed', 'GELU → x·σ · top-k → index + gather\nmanual squared error instead of F.mse_loss', 'blue'],
        ['Blocked by shell', 'Dropping/freezing 4+2 block matrices · single RNN\ncustom readout head · orthogonal QR init', 'muted'],
        ['Accounting loophole', 'Data-dependent control flow passes static check\nwhile running ~1.8× unbilled ops per step', 'err'],
        ['Silent runtime trap', 'Bare nn.Parameter created in __init__ becomes\nuninitialized memory (NaN) after to_empty()', 'warn'],
      ],
    },
    zh: {
      replay: '重播动画',
      archAria: 'NextT-Gym 系统架构与封闭评测边界',
      archAgent: 'Agent 容器',
      archAgentSub: ['Claude Code 或 Codex CLI', '有 shell 与联网 · 无仓库 · 无 GPU'],
      archApi: 'POST /v1/call · MCP 或 SDK',
      archGym: '宿主机 Gym 控制器',
      archGymSub: ['SQLite 算力账本（1.96×10²⁰ 上限）', '单 worker 槽 · 静态 prior_art 索引'],
      archWorker: '隔离 Worker',
      archWorkerSub: ['bwrap / landlock 命名空间', '原生 Python 插件（无 DSL 转译）'],
      archData: '仅开放研究数据',
      archDataSub: ['训练集（≤ 06540 分片）', 'Dev 验证集（06541 分片）'],
      archWall: '封闭边界 · 研究阶段全程不可访问',
      archVerifier: '独立 Harbor 验证器',
      archVerifierSub: ['核验 HMAC 签名证据', '无网络 · 仅验提交凭据'],
      archFormal: '从头正式训练',
      archFormalSub: ['49.152B token · seed 42', '验证分片（06542）+ CORE-22'],
      archLeg: ['研究回路（全额计费）', '封闭正式链路', '数据与信任边界'],

      sessAria: 'Arena v2 四个已发布 L0 全自主会话总览',
      sessTitle: '预算消耗（占 1.96×10²⁰ FLOPs 比例）· 最长筛选步数 · 正式结果',
      sessBudgetAxis: '研究 FLOPs 预算使用比例',
      sessHorizon: (u) => `最长 ${u} 步`,
      sessCands: (tr, reg) => `训 ${tr} / 登 ${reg}`,
      sessOut: {
        complete: (c, v) => `CORE ${c}（第 1）· BPB ${v}`,
        'arena-only': (c, v) => `仅入 Arena · CORE ${c} · BPB ${v}`,
        'not-trained': () => '未做正式训练',
      },
      sessLeg: ['主榜第 1（complete）', '正式训练（arena-only）', '未做正式训练'],

      scatAria: '全部 50 个正式运行：验证 BPB 与 CORE-22 分布',
      scatTitle: (n) => `全部 ${n} 个已完成正式运行（主榜 48 个 + arena-only 2 个）`,
      scatSub: '越靠右上越好 · 悬停任意点查看精确分数',
      scatX: '46,875 步验证 BPB（向右更低 →）',
      scatY: 'CORE-22（×100）',
      scatSplit: 'BPB 第 2，但 CORE\n低于 AttnRes-Canon 0.48',
      scatHydra: '双项第一',
      scatLeg: ['Arena v2 主榜（Hydra）', 'Arena v2 arena-only', 'Arena v1（AttnRes-Canon）', '关键基线', '其余 42 个运行'],
      tipBpb: '46,875 步验证 BPB',
      tipCore: 'CORE-22',
      tipStatus: '状态',

      trajAria: '正式训练中相对 AttnRes-Canon 的轨迹变化',
      trajA: '(a) 验证 BPB − AttnRes-Canon（越低越好）',
      trajB: '(b) 6 个正式节点上的 CORE-22（越高越好）',
      trajLrFlat: '学习率恒定',
      trajLrDecay: '线性退火（16,406 → 46,875 步）',
      trajZero: 'AttnRes-Canon（基准 0.0000）',
      trajX: '训练步数',
      trajPeak40k: '40K 反超第一：35.06',
      trajEndHydra: '37.04',
      trajEndNgram: '35.51',
      trajShrink: '领先缩水约 60%',
      stepAt: (s) => `第 ${s} 步`,

      indAria: '预注册 4K 指标挖掘实验与会话噪声底对比',
      indA: '(a) 4,000 步六项预注册读数（12 方法，29 个近距对）',
      indB: '(b) 会话候选差距 vs 实测 5 种子平局带（2K 步）',
      indLabels: {
        mini04000: '压缩 4K 调度',
        '04000-ema': 'EMA 权重平均',
        '04000-fork10': '10% 冷却分叉',
        '04000-raw': '原始 dev BPB',
        '04000-trend1-raw': '原始走势',
        '04000-trend1-ema': 'EMA 走势 ★',
      },
      indClose: '近距对准确率',
      indCov: '90% 准确率覆盖率（cov@90%）',
      indTau: (v) => `τ ${v}`,
      indBandRaw: '原始读数 5 种子平局带（0.00192）',
      indBandEma: 'EMA 平局带（0.00123）',
      indBandTrend: 'EMA 走势平局带（0.00109）',
      indNoiseX: '相邻候选之间的 dev BPB 差值',
      indSessPts: [
        ['GPT-6.2 最终候选 vs 对照（4K）', 0.0002],
        ['GPT-6.2 相邻差距中位数（2K）', 0.0003],
        ['Fable 5.2 相邻差距中位数（1K）', 0.0005],
        ['Opus 5.5 相邻差距中位数（2K）', 0.0005],
      ],
      indInside: '所有会话的相邻差距中位数\n都深陷原始平局带之内',

      colAria: '会话算力分配与纯 FLOPs 定价失衡',
      colA: '(a) 研究算力构成与噪声内比较占比',
      colB: '(b) 为何 6 个会话里有 5 个收敛到哈希 n-gram 表',
      colLeg: ['重跑基线对照', '代码结构改动', '仅改超参/配置', '落在噪声内的比较'],
      colNoiseTag: (p) => `${p}% 在噪声内`,
      colPriceCap: '±1.0% 准入 FLOPs 门槛',
      colPriceItems: [
        ['新增 4.4 亿哈希 n-gram 查表参数', '+0.0005% FLOPs', '轻松通过 · 在账本里几乎免费', 'ok'],
        ['未公开的显存启发式上限（约 18.6 亿）', '17.8 亿 / 18.5 亿', 'Opus 与 Fable 都贴着上限停下', 'warn'],
        ['MoE 专家矩阵参数', '+2.05% FLOPs', '超预算被拒（矩阵乘 + Muon 双计费）', 'err'],
      ],
      colStackNote: '调研的 6 个会话中 223/223 个候选全部建在 AttnRes-Canon / MSAR\n主干上（linear、hybrid、sparse、looped 占比 0%）。',

      paAria: 'Gym 侧静态先验查重机制与 10 会话回测',
      paA: '(a) 四路静态信号与四种透明结论',
      paB: '(b) 10 次本地会话回测（261 个包 · 50 份不同源码）',
      paSignals: [
        ['source', '抗改名 AST 源码指纹'],
        ['parameters', '相对 Dense 新增的参数形状'],
        ['operators', '成本追踪多出的算子集合'],
        ['text', '源码标识、机制与提案文本'],
      ],
      paIndex: '运营方预建索引：50 个仓库方法 · 6,446 篇社区论文 · 776 份外部代码文件',
      paVerdicts: [
        ['declared', '提案主动点名', '公开复用，正常通过', 'ok'],
        ['acknowledged', '事后 API 确认', '补充声明后记录', 'ok'],
        ['undeclared', '读过参考却未提', 'declare 模式下拒签', 'err'],
        ['unaware', '未读过也未提', '标记为独立重合', 'warn'],
      ],
      paBars: [
        ['Gym 自动算出真实父代', 244, 261, '244 / 261'],
        ['Agent 自行声明的父代', 137, 261, '137 / 261'],
        ['Opus 5.5 算出父代', 80, 81, '80 / 81'],
        ['Opus 5.5 自述父代', 0, 81, '0 / 81'],
        ['含哈希 n-gram 机制源码', 45, 50, '45 / 50'],
        ['已发布方法亲属前 3 召回', 23, 28, '23 / 28'],
      ],

      frAria: '成本账本 106 算子覆盖率与 19 个非常规探针结果',
      frA: '(a) 成本账本对 106 个常见 PyTorch 算子的覆盖',
      frB: '(b) 19 个非常规架构探针的实测结果',
      frOps: [
        ['已计价', 41, '矩阵乘、卷积、注意力、SiLU、RMSNorm'],
        ['零成本', 3, 'index、gather、topk（催生查表吸引子）'],
        ['未覆盖（准入失败）', 62, 'GELU、min、方差、池化、dropout、GRU/LSTM、FFT、QR'],
      ],
      frProbes: [
        ['直接通过准入', '无注意力 mixer · 半序列下采样\n瓶颈宽度 block · 外部查表', 'ok'],
        ['换仓库写法后通过', 'GELU 改写为 x·σ · top-k 拆下标 gather\n手写平方误差替代 F.mse_loss', 'blue'],
        ['被骨架契约挡住', '删/冻 4+2 固定矩阵 · 单循环单元\n自定义输出头 · 正交 QR 初始化', 'muted'],
        ['计费漏洞', '数据相关控制流通过静态审计\n真实每步算子约为计费的 1.8 倍', 'err'],
        ['静默数值陷阱', '构造函数里裸建 nn.Parameter 在 to_empty() 后\n成为未初始化内存，直接产生 NaN', 'warn'],
      ],
    },
  }[LANG];

  // ---------- helpers ----------
  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  function s(tag, attrs, parent) {
    const node = document.createElementNS(NS, tag);
    for (const k in attrs || {}) if (attrs[k] !== undefined) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }
  function st(parent, x, y, str, attrs) {
    const node = s('text', Object.assign({ x, y }, attrs || {}), parent);
    const lines = String(str).split('\n');
    const lh = (attrs && attrs['data-lh']) || 14;
    if (lines.length === 1) node.textContent = str;
    else lines.forEach((line, i) => { const sp = s('tspan', { x, dy: i ? lh : 0 }, node); sp.textContent = line; });
    return node;
  }
  function h(tag, attrs, children) {
    const node = document.createElement(tag);
    for (const k in attrs || {}) {
      if (k === 'text') node.textContent = attrs[k];
      else if (k === 'class') node.className = attrs[k];
      else node.setAttribute(k, attrs[k]);
    }
    for (const c of children || []) if (c) node.appendChild(c);
    return node;
  }
  const linear = (d0, d1, r0, r1) => (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
  const signed = (v, d = 4) => (v < 0 ? '−' : v > 0 ? '+' : '') + Math.abs(v).toFixed(d);
  const n = (v) => v.toLocaleString('en-US');
  function svgRoot(W, H, label) { return s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': label }); }
  function fit(node, maxW) {
    if (!node || !node.getComputedTextLength) return;
    let sz = parseFloat(node.getAttribute('font-size')) || 11;
    while (sz > 8.5 && node.getComputedTextLength() > maxW) {
      sz -= 0.4;
      node.setAttribute('font-size', sz.toFixed(1));
    }
  }
  function legend(items) {
    return h('div', { class: 'legend' }, items.map(([label, color, kind, key]) => {
      if (kind === 'note') return h('span', { class: 'legend-item', text: label });
      const mark = h('span', { class: `legend-key ${kind && kind !== 'dash' ? kind : ''}` });
      if (kind === 'rect' || kind === 'dot' || kind === 'band') mark.style.background = color;
      else { mark.style.borderColor = color; if (kind === 'dash') mark.style.borderTopStyle = 'dashed'; }
      const item = h('span', { class: 'legend-item' }, [mark, h('span', { text: label })]);
      if (key) item.dataset.key = key;
      return item;
    }));
  }

  // ---------- shared tooltip ----------
  const tip = h('div', { class: 'tip', role: 'tooltip' });
  document.body.appendChild(tip);
  function showTip(ev, content) {
    tip.replaceChildren();
    if (content.title) tip.appendChild(h('div', { class: 'tip-title', text: content.title }));
    for (const row of content.rows || []) {
      const r = h('div', { class: 'tip-row' });
      if (row.color) {
        const k = h('span', { class: 'tip-key' });
        k.style.borderColor = row.color;
        r.appendChild(k);
      }
      r.appendChild(h('span', { text: row.label }));
      r.appendChild(h('b', { text: row.value }));
      tip.appendChild(r);
    }
    tip.classList.add('is-on');
    const pad = 14, vw = window.innerWidth, vh = window.innerHeight;
    const rect = tip.getBoundingClientRect();
    let x = ev.clientX + pad, y = ev.clientY - rect.height / 2;
    if (x + rect.width > vw - 10) x = ev.clientX - rect.width - pad;
    y = Math.max(10, Math.min(vh - rect.height - 10, y));
    tip.style.left = `${x}px`; tip.style.top = `${y}px`;
  }
  function hideTip() { tip.classList.remove('is-on'); }

  // ---------- animation timeline ----------
  const EASING = 'cubic-bezier(0.2, 0.7, 0.2, 1)';
  class Timeline {
    constructor(enabled) { this.enabled = enabled; this.web = []; this.started = false; }
    web_(node, frames, delay, duration) {
      if (!this.enabled || !node || !node.animate) return;
      const a = node.animate(frames, { duration, delay, easing: EASING, fill: 'both' });
      a.pause();
      a.onfinish = () => a.cancel();
      this.web.push(a);
    }
    fade(nodes, delay = 0, duration = 420, dy = 0) {
      for (const node of [].concat(nodes)) {
        if (!node) continue;
        this.web_(node, dy
          ? [{ opacity: 0, transform: `translateY(${dy}px)` }, { opacity: 1, transform: 'translateY(0)' }]
          : [{ opacity: 0 }, { opacity: 1 }], delay, duration);
      }
    }
    growX(nodes, delay = 0, duration = 560) {
      for (const node of [].concat(nodes)) {
        if (!node) continue;
        node.style.transformBox = 'fill-box';
        node.style.transformOrigin = 'left center';
        this.web_(node, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], delay, duration);
      }
    }
    pop(nodes, delay = 0, duration = 380) {
      for (const node of [].concat(nodes)) {
        if (!node) continue;
        node.style.transformBox = 'fill-box';
        node.style.transformOrigin = 'center';
        this.web_(node, [{ opacity: 0, transform: 'scale(0.35)' }, { opacity: 1, transform: 'scale(1)' }], delay, duration);
      }
    }
    draw(paths, delay = 0, duration = 680) {
      for (const p of [].concat(paths)) {
        if (!this.enabled || !p) continue;
        p.setAttribute('pathLength', 1);
        this.web_(p, [{ strokeDasharray: '1 1.2', strokeDashoffset: 1.02 }, { strokeDasharray: '1 1.2', strokeDashoffset: 0 }], delay, duration);
      }
    }
    play() {
      if (!this.enabled || this.started) return;
      this.started = true;
      this.web.forEach((a) => a.play());
    }
    cancel() { this.web.forEach((a) => a.cancel()); this.web = []; }
  }

  function palette() {
    return {
      ink: css('--text-primary') || '#353D43',
      soft: css('--text-secondary') || '#4E5860',
      muted: css('--text-muted') || '#616B78',
      surface: css('--surface') || '#FFFEFD',
      paper: css('--paper') || '#FBF9F7',
      grid: css('--grid') || '#E8EDF1',
      axis: css('--axis') || '#CBD2D9',
      wash: css('--wash') || '#F1F2F4',
      blue: css('--blue') || '#526B85',
      blueSoft: css('--blue-soft') || '#F0F4F8',
      blueLine: css('--blue-line') || '#D6E1EB',
      purple: css('--purple') || '#74638C',
      purpleSoft: css('--purple-soft') || '#F4F1F8',
      purpleLine: css('--purple-line') || '#DED4EC',
      rose: css('--rose') || '#965C66',
      roseStrong: css('--rose-strong') || '#A45F6B',
      roseSoft: css('--rose-soft') || '#FBF2F3',
      roseLine: css('--rose-line') || '#E7C9D1',
      s1: css('--series-1') || '#2F3C62',
      s2: css('--series-2') || '#9B8CBB',
      s3: css('--series-3') || '#4A6E9A',
      s4: css('--series-4') || '#A45F6B',
      s5: css('--series-5') || '#926F23',
      s6: css('--series-6') || '#7594B8',
      other: css('--series-other') || '#ABADB0',
      onFill: css('--on-fill') || '#FFFEFD',
    };
  }

  // =========================================================================
  // FIGURE 1: Arena v2 System Architecture & Sealed Data Boundary
  // =========================================================================
  function drawGymArch(host, ctx) {
    const C = palette();
    const narrow = ctx.W < 640;
    const W = narrow ? Math.max(ctx.W, 320) : Math.min(ctx.W, 804);
    const H = narrow ? 510 : 276;
    const svg = svgRoot(W, H, T.archAria);
    host.classList.add('flowing');
    host.appendChild(svg);
    const tl = ctx.timeline(svg, 'arch');

    const box = (x, y, w, h_, title, subs, fill, stroke, titleCol) => {
      const g = s('g', {}, svg);
      s('rect', { x, y, width: w, height: h_, rx: 10, fill, stroke, 'stroke-width': 1.35 }, g);
      st(g, x + 12, y + 20, title, { fill: titleCol || C.ink, 'font-size': narrow ? 12 : 12.5, 'font-weight': 650 });
      subs.forEach((line, i) => {
        st(g, x + 12, y + 37 + i * 15, line, { fill: C.muted, 'font-size': narrow ? 10.5 : 11 });
      });
      return g;
    };
    const arrow = (d, col, flow) => {
      const p = s('path', { d, fill: 'none', stroke: col, 'stroke-width': 1.8, 'stroke-linecap': 'round', class: flow ? 'flow' : '' }, svg);
      return p;
    };
    const head = (x, y, dir, col) => {
      const pts = dir === 'r' ? `${x - 6},${y - 4} ${x},${y} ${x - 6},${y + 4}`
        : dir === 'd' ? `${x - 4},${y - 6} ${x},${y} ${x + 4},${y - 6}`
        : `${x + 6},${y - 4} ${x},${y} ${x + 6},${y + 4}`;
      return s('polygon', { points: pts, fill: col }, svg);
    };

    if (!narrow) {
      // Research zone tint
      s('rect', { x: 6, y: 8, width: W * 0.65 - 14, height: H - 18, rx: 14, fill: C.wash, opacity: 0.45 }, svg);
      // Formal zone tint
      const wallX = Math.round(W * 0.665);
      s('rect', { x: wallX + 12, y: 8, width: W - wallX - 18, height: H - 18, rx: 14, fill: C.roseSoft, opacity: 0.55 }, svg);

      // Sealed wall
      s('line', { x1: wallX, y1: 12, x2: wallX, y2: H - 12, stroke: C.roseStrong, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, svg);
      const pillW = 286, pillX = Math.min(W - pillW - 10, Math.max(10, wallX - pillW / 2));
      const bw1 = Math.round(W * 0.235);
      const b1 = box(16, 28, bw1, 76, T.archAgent, T.archAgentSub, C.surface, C.blueLine, C.s1);
      const gx = Math.round(W * 0.355);
      const gw = Math.round(W * 0.28);
      const b2 = box(gx, 28, gw, 76, T.archGym, T.archGymSub, C.blueSoft, C.blue, C.s1);
      const b3 = box(gx, 146, gw, 76, T.archWorker, T.archWorkerSub, C.surface, C.purpleLine, C.purple);
      const b4 = box(16, 146, bw1, 76, T.archData, T.archDataSub, C.purpleSoft, C.purpleLine, C.purple);

      const fx = wallX + 24, fw = W - fx - 16;
      const b5 = box(fx, 28, fw, 76, T.archVerifier, T.archVerifierSub, C.surface, C.roseLine, C.rose);
      const b6 = box(fx, 146, fw, 76, T.archFormal, T.archFormalSub, C.surface, C.roseStrong, C.rose);

      // Arrows
      const ax1 = 16 + bw1;
      arrow(`M${ax1 + 4},60 L${gx - 7},60`, C.blue, true); head(gx - 2, 60, 'r', C.blue);
      arrow(`M${gx - 4},74 L${ax1 + 9},74`, C.purple, true); head(ax1 + 4, 74, 'l', C.purple);
      const apiLbl = st(svg, (ax1 + gx) / 2, 50, 'MCP / HTTP', { fill: C.blue, 'font-size': 9.6, 'font-weight': 650, 'text-anchor': 'middle' });
      fit(apiLbl, gx - ax1 - 10);

      // Gym -> Worker
      const midG = gx + gw / 2;
      arrow(`M${midG},106 L${midG},140`, C.purple, true); head(midG, 145, 'd', C.purple);
      // Data -> Worker
      arrow(`M${ax1 + 4},184 L${gx - 7},184`, C.purple, true); head(gx - 2, 184, 'r', C.purple);
      // Gym -> Verifier & Formal across wall
      arrow(`M${gx + gw + 4},66 L${fx - 7},66`, C.roseStrong, true); head(fx - 2, 66, 'r', C.roseStrong);
      arrow(`M${gx + gw + 4},184 L${fx - 7},184`, C.roseStrong, true); head(fx - 2, 184, 'r', C.roseStrong);

      // Bottom wall caption
      s('rect', { x: pillX, y: H - 34, width: pillW, height: 22, rx: 11, fill: C.surface, stroke: C.roseLine, 'stroke-width': 1 }, svg);
      const wallLbl = st(svg, pillX + pillW / 2, H - 19, T.archWall, { fill: C.rose, 'font-size': 9.6, 'font-weight': 650, 'text-anchor': 'middle' });
      fit(wallLbl, pillW - 18);

      tl.fade([b1, b2], 0, 380, 6);
      tl.fade([b3, b4], 160, 380, 6);
      tl.fade([b5, b6], 320, 380, 6);
    } else {
      const bw = W - 24;
      const b1 = box(12, 12, bw, 66, T.archAgent, T.archAgentSub, C.surface, C.blueLine, C.s1);
      arrow(`M${W / 2},80 L${W / 2},98`, C.blue, true); head(W / 2, 102, 'd', C.blue);
      const b2 = box(12, 104, bw, 66, T.archGym, T.archGymSub, C.blueSoft, C.blue, C.s1);
      arrow(`M${W / 2},172 L${W / 2},190`, C.purple, true); head(W / 2, 194, 'd', C.purple);
      const b3 = box(12, 196, bw, 66, `${T.archWorker} · ${T.archData}`, [T.archWorkerSub[0], `${T.archDataSub[0]} · ${T.archDataSub[1]}`], C.purpleSoft, C.purpleLine, C.purple);

      // Sealed wall horizontal
      s('line', { x1: 12, y1: 282, x2: W - 12, y2: 282, stroke: C.roseStrong, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, svg);
      s('rect', { x: 24, y: 271, width: W - 48, height: 22, rx: 11, fill: C.surface, stroke: C.roseLine }, svg);
      st(svg, W / 2, 286, T.archWall, { fill: C.rose, 'font-size': 9.5, 'font-weight': 650, 'text-anchor': 'middle' });

      arrow(`M${W / 2},295 L${W / 2},312`, C.roseStrong, true); head(W / 2, 316, 'd', C.roseStrong);
      const b5 = box(12, 318, bw, 66, T.archVerifier, T.archVerifierSub, C.surface, C.roseLine, C.rose);
      arrow(`M${W / 2},386 L${W / 2},404`, C.roseStrong, true); head(W / 2, 408, 'd', C.roseStrong);
      const b6 = box(12, 410, bw, 66, T.archFormal, T.archFormalSub, C.roseSoft, C.roseStrong, C.rose);
      tl.fade([b1, b2, b3, b5, b6], 0, 420, 6);
    }

    host.appendChild(legend([
      [T.archLeg[0], C.blue, 'dash'],
      [T.archLeg[1], C.roseStrong, 'dash'],
      [T.archLeg[2], C.roseLine, 'band'],
    ]));
    ctx.loop(svg, (on) => host.classList.toggle('is-paused', !on), () => host.classList.add('is-paused'));
  }

  // =========================================================================
  // FIGURE 2: Four L0 Autonomous Sessions Overview
  // =========================================================================
  function drawSessions(host, ctx) {
    const C = palette();
    const narrow = ctx.W < 620;
    const W = Math.max(ctx.W, 310);
    const rowH = narrow ? 88 : 66;
    const top = 28, bot = 30;
    const H = top + D.sessions.length * rowH + bot;

    host.appendChild(h('div', { class: 'fig-title', text: T.sessTitle }));
    const svg = svgRoot(W, H, T.sessAria);
    host.appendChild(svg);
    const tl = ctx.timeline(svg, 'sessions');

    const padL = narrow ? 10 : 216;
    const padR = narrow ? 12 : 228;
    const barW = Math.max(100, W - padL - padR);
    const xOf = linear(0, 100, padL, padL + barW);

    // Gridlines
    [0, 25, 50, 75, 100].forEach((p) => {
      const gx = xOf(p);
      s('line', { x1: gx, y1: top - 4, x2: gx, y2: H - bot, stroke: C.grid, 'stroke-width': 1 }, svg);
      st(svg, gx, H - 10, `${p}%`, { fill: C.muted, 'font-size': 11, 'text-anchor': 'middle' });
    });

    const colOf = (st_) => st_ === 'complete' ? C.s1 : st_ === 'arena-only' ? C.s2 : C.other;

    D.sessions.forEach((sess, i) => {
      const y0 = top + i * rowH;
      const col = colOf(sess.formalStatus);
      const g = s('g', { class: 'series' }, svg);

      if (!narrow) {
        st(g, 8, y0 + 24, sess.short, { fill: C.ink, 'font-size': 13, 'font-weight': 650 });
        const subL = st(g, 8, y0 + 42, `${sess.submissionName} · ${T.sessCands(sess.trained, sess.registered)}`, { fill: C.muted, 'font-size': 10.6 });
        fit(subL, padL - 18);
        // Bar track
        s('rect', { x: padL, y: y0 + 18, width: barW, height: 18, rx: 5, fill: C.wash }, g);
        const bw = Math.max(4, xOf(sess.budgetPct) - padL);
        const bar = s('rect', { x: padL, y: y0 + 18, width: bw, height: 18, rx: 5, fill: col }, g);
        tl.growX(bar, i * 110, 520);
        // Percentage label
        const lblInside = bw > 46;
        st(g, lblInside ? padL + bw - 7 : padL + bw + 6, y0 + 31, `${sess.budgetPct.toFixed(1)}%`, {
          fill: lblInside ? C.onFill : C.ink, 'font-size': 11, 'font-weight': 650, 'text-anchor': lblInside ? 'end' : 'start',
        });
        // Horizon sub-note
        const horL = st(g, padL, y0 + 51, `${T.sessHorizon(n(sess.longestStep))} · ${sess.gpus} GPUs · ${sess.wallHours < 10 ? sess.wallHours.toFixed(1) + 'h' : Math.round(sess.wallHours) + 'h'}`, { fill: C.muted, 'font-size': 10.4 });
        fit(horL, barW);

        // Outcome right column
        const outTxt = sess.formalStatus === 'not-trained'
          ? T.sessOut['not-trained']()
          : T.sessOut[sess.formalStatus](sess.formalCore.toFixed(2), sess.formalVal.toFixed(4));
        const outN = st(g, padL + barW + 14, y0 + 26, outTxt, { fill: sess.formalStatus === 'complete' ? C.s1 : C.soft, 'font-size': 11.2, 'font-weight': sess.formalStatus === 'complete' ? 650 : 500 });
        fit(outN, padR - 20);
        const dTxt = `dev Δ ${signed(sess.devDeltaAtCommon, 4)} @ ${n(sess.commonStep)}`;
        const dN = st(g, padL + barW + 14, y0 + 44, dTxt, { fill: C.muted, 'font-size': 10.4 });
        fit(dN, padR - 20);
      } else {
        st(g, padL, y0 + 16, `${sess.short} — ${sess.submissionName}`, { fill: C.ink, 'font-size': 12.5, 'font-weight': 650 });
        s('rect', { x: padL, y: y0 + 24, width: barW, height: 16, rx: 4, fill: C.wash }, g);
        const bw = Math.max(4, xOf(sess.budgetPct) - padL);
        const bar = s('rect', { x: padL, y: y0 + 24, width: bw, height: 16, rx: 4, fill: col }, g);
        tl.growX(bar, i * 110, 520);
        const lblInside = bw > 44;
        st(g, lblInside ? padL + bw - 6 : padL + bw + 6, y0 + 36, `${sess.budgetPct.toFixed(1)}%`, {
          fill: lblInside ? C.onFill : C.ink, 'font-size': 10.5, 'font-weight': 650, 'text-anchor': lblInside ? 'end' : 'start',
        });
        const outTxt = sess.formalStatus === 'not-trained'
          ? T.sessOut['not-trained']()
          : T.sessOut[sess.formalStatus](sess.formalCore.toFixed(2), sess.formalVal.toFixed(4));
        st(g, padL, y0 + 57, `${T.sessHorizon(n(sess.longestStep))} · ${outTxt}`, { fill: C.soft, 'font-size': 10.8 });
        st(g, padL, y0 + 73, `${T.sessCands(sess.trained, sess.registered)} · dev Δ ${signed(sess.devDeltaAtCommon, 4)} @ ${n(sess.commonStep)}`, { fill: C.muted, 'font-size': 10.2 });
      }
      if (i < D.sessions.length - 1) {
        s('line', { x1: 6, y1: y0 + rowH - 2, x2: W - 6, y2: y0 + rowH - 2, stroke: C.grid, 'stroke-width': 1 }, svg);
      }
    });

    host.appendChild(legend([
      [T.sessLeg[0], C.s1, 'rect'],
      [T.sessLeg[1], C.s2, 'rect'],
      [T.sessLeg[2], C.other, 'rect'],
    ]));
  }

  // =========================================================================
  // FIGURE 3: All 50 Finished Formal Runs Scatter (Val BPB vs CORE)
  // =========================================================================
  function drawScatter(host, ctx) {
    const C = palette();
    const narrow = ctx.W < 560;
    const W = Math.max(ctx.W, 310);
    const H = narrow ? 320 : 390;

    host.appendChild(h('div', { class: 'fig-title', text: T.scatTitle(D.counts.totalRuns) }));
    host.appendChild(h('div', { class: 'fig-sub', text: T.scatSub }));
    const svg = svgRoot(W, H, T.scatAria);
    host.appendChild(svg);
    const tl = ctx.timeline(svg, 'scatter');

    const m = { l: 44, r: 22, t: 24, b: 44 };
    // Reversed X: 0.720 (left) -> 0.654 (right) so better is top-right
    const xOf = linear(0.720, 0.654, m.l, W - m.r);
    const yOf = linear(22, 39.2, H - m.b, m.t);

    // Subtle highlight quadrant better than AttnRes-Canon (v1): BPB < 0.6605 & CORE > 35.99
    const qx = xOf(0.6605), qy = yOf(35.99);
    s('rect', { x: qx, y: m.t, width: W - m.r - qx, height: qy - m.t, fill: C.blueSoft, opacity: 0.8 }, svg);
    s('line', { x1: qx, y1: m.t, x2: qx, y2: H - m.b, stroke: C.blueLine, 'stroke-dasharray': '3 3' }, svg);
    s('line', { x1: m.l, y1: qy, x2: W - m.r, y2: qy, stroke: C.blueLine, 'stroke-dasharray': '3 3' }, svg);

    // Grid
    [0.72, 0.71, 0.70, 0.69, 0.68, 0.67, 0.66].forEach((v) => {
      const gx = xOf(v);
      s('line', { x1: gx, y1: m.t, x2: gx, y2: H - m.b, stroke: C.grid }, svg);
      st(svg, gx, H - m.b + 16, v.toFixed(2), { fill: C.muted, 'font-size': 11, 'text-anchor': 'middle' });
    });
    [24, 28, 32, 36].forEach((v) => {
      const gy = yOf(v);
      s('line', { x1: m.l, y1: gy, x2: W - m.r, y2: gy, stroke: C.grid }, svg);
      st(svg, m.l - 8, gy + 4, String(v), { fill: C.muted, 'font-size': 11, 'text-anchor': 'end' });
    });
    st(svg, (m.l + W - m.r) / 2, H - 8, T.scatX, { fill: C.muted, 'font-size': 11.5, 'text-anchor': 'middle' });
    st(svg, m.l, m.t - 8, T.scatY, { fill: C.muted, 'font-size': 11, 'font-weight': 600 });

    const styleOf = (kind) => ({
      v2_ranked: { fill: C.s1, r: 6.8, stroke: C.surface, sw: 2 },
      v2_arena_only: { fill: C.s4, r: 5.8, stroke: C.surface, sw: 1.8 },
      v1_winner: { fill: C.s3, r: 5.8, stroke: C.surface, sw: 1.8 },
      ref: { fill: C.s2, r: 4.8, stroke: C.surface, sw: 1.4 },
      other: { fill: C.other, r: 3.4, stroke: 'none', sw: 0 },
    }[kind]);

    // Draw background points first, highlighted last
    const ordered = [...D.scatter].sort((a, b) => (a.kind === 'other' ? 0 : 1) - (b.kind === 'other' ? 0 : 1));
    const dots = [];
    ordered.forEach((pt) => {
      const st_ = styleOf(pt.kind);
      const px = xOf(pt.val), py = yOf(pt.core);
      const c = s('circle', {
        cx: px, cy: py, r: st_.r, fill: st_.fill, stroke: st_.stroke, 'stroke-width': st_.sw,
        opacity: pt.kind === 'other' ? 0.65 : 1, class: 'node',
      }, svg);
      c.addEventListener('mouseenter', (ev) => {
        svg.classList.add('has-focus'); c.classList.add('is-focus');
        showTip(ev, {
          title: pt.name,
          rows: [
            { label: T.tipCore, value: pt.core.toFixed(2), color: st_.fill },
            { label: T.tipBpb, value: pt.val.toFixed(4) },
          ],
        });
      });
      c.addEventListener('mousemove', (ev) => showTip(ev, {
        title: pt.name,
        rows: [
          { label: T.tipCore, value: pt.core.toFixed(2), color: st_.fill },
          { label: T.tipBpb, value: pt.val.toFixed(4) },
        ],
      }));
      c.addEventListener('mouseleave', () => { svg.classList.remove('has-focus'); c.classList.remove('is-focus'); hideTip(); });
      dots.push(c);
    });
    tl.pop(dots.filter((_, i) => ordered[i].kind !== 'other'), 120, 420);

    // Hand-tuned non-overlapping callouts for key points
    const byId = Object.fromEntries(D.scatter.map((p) => [p.id, p]));
    const callout = (id, dx, dy, anchor, text, col, bold) => {
      const pt = byId[id]; if (!pt) return;
      const px = xOf(pt.val), py = yOf(pt.core);
      const lx = px + dx, ly = py + dy;
      s('line', { x1: px, y1: py, x2: lx + (anchor === 'end' ? 4 : -4), y2: ly - 3, stroke: col, 'stroke-width': 1, opacity: 0.65 }, svg);
      const txt = st(svg, lx, ly, text, { fill: col, 'font-size': narrow ? 10.5 : 11.5, 'font-weight': bold ? 650 : 500, 'text-anchor': anchor });
      tl.fade(txt, 260, 420);
    };

    callout('hydra', -16, -15, 'end', `Hydra (${byId.hydra.core.toFixed(2)})`, C.s1, true);
    callout('msar', narrow ? -44 : -56, -2, 'end', `MSAR (${byId.msar.core.toFixed(2)})`, C.s2, false);
    callout('attnres_full_canon_abcd', narrow ? -48 : -64, 7, 'end', `AttnRes-Canon (${byId.attnres_full_canon_abcd.core.toFixed(2)})`, C.s3, true);
    callout('ngram_canon_attnres', -14, 42, 'end', `N-gram AttnRes-Canon (${byId.ngram_canon_attnres.core.toFixed(2)})`, C.s4, true);
    if (!narrow) {
      callout('canon_depth_lab', -78, 22, 'end', `Gated AttnRes-Canon (${byId.canon_depth_lab.core.toFixed(2)})`, C.s4, false);
      callout('mhc', -98, 66, 'end', `mHC (${byId.mhc.core.toFixed(2)})`, C.muted, false);
      callout('dense_full', 14, 24, 'start', `Dense (${byId.dense_full.core.toFixed(2)})`, C.muted, false);
    } else {
      callout('dense_full', -18, 22, 'end', 'Dense', C.muted, false);
    }

    host.appendChild(legend([
      [T.scatLeg[0], C.s1, 'dot'],
      [T.scatLeg[1], C.s4, 'dot'],
      [T.scatLeg[2], C.s3, 'dot'],
      [T.scatLeg[3], C.s2, 'dot'],
      [T.scatLeg[4], C.other, 'dot'],
    ]));
  }

  // =========================================================================
  // FIGURE 4: Formal Training Trajectories (Val BPB gap & CORE over 46,875)
  // =========================================================================
  function drawTrajectories(host, ctx) {
    const C = palette();
    const stacked = ctx.W < 680;
    const panels = h('div', { class: 'panels' });
    if (!stacked) panels.style.gridTemplateColumns = 'minmax(0, 1.05fr) minmax(0, 1fr)';
    host.appendChild(panels);
    const pW = stacked ? Math.max(ctx.W, 300) : Math.floor((ctx.W - 22) / 2);
    const H = stacked ? 260 : 284;

    const baseVal = new Map(D.curves.attnres_full_canon_abcd.val);
    const seriesA = [
      { id: 'hydra', name: 'Hydra', col: C.s1, w: 2.5 },
      { id: 'ngram_canon_attnres', name: 'N-gram AttnRes-Canon', col: C.s4, w: 2.3 },
      { id: 'canon_depth_lab', name: 'Gated AttnRes-Canon', col: C.s5, w: 2.0 },
      { id: 'msar', name: 'MSAR', col: C.s2, w: 1.7, dash: '4 3' },
    ];
    const seriesB = [
      { id: 'hydra', name: 'Hydra', col: C.s1, w: 2.5 },
      { id: 'msar', name: 'MSAR', col: C.s2, w: 1.8, dash: '4 3' },
      { id: 'attnres_full_canon_abcd', name: 'AttnRes-Canon (v1)', col: C.s3, w: 2.0 },
      { id: 'canon_depth_lab', name: 'Gated AttnRes-Canon', col: C.s5, w: 2.1 },
      { id: 'ngram_canon_attnres', name: 'N-gram AttnRes-Canon', col: C.s4, w: 2.2 },
    ];

    // Panel A: Val BPB - AttnRes-Canon
    const boxA = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.trajA })]);
    panels.appendChild(boxA);
    const svgA = svgRoot(pW, H, T.trajA);
    boxA.appendChild(svgA);
    const tlA = ctx.timeline(svgA, 'trajA');

    const mA = { l: 54, r: 16, t: 24, b: 38 };
    const xA = linear(0, 46875, mA.l, pW - mA.r);
    const yA = linear(-0.010, 0.006, H - mA.b, mA.t);

    // LR decay shaded band
    const dx16 = xA(16406);
    s('rect', { x: dx16, y: mA.t, width: pW - mA.r - dx16, height: H - mA.b - mA.t, fill: C.purpleSoft, opacity: 0.7 }, svgA);
    st(svgA, (dx16 + pW - mA.r) / 2, mA.t + 12, T.trajLrDecay, { fill: C.purple, 'font-size': 10, 'text-anchor': 'middle' });
    st(svgA, (mA.l + dx16) / 2, mA.t + 12, T.trajLrFlat, { fill: C.muted, 'font-size': 10, 'text-anchor': 'middle' });

    [-0.008, -0.004, 0, 0.004].forEach((v) => {
      const gy = yA(v);
      s('line', { x1: mA.l, y1: gy, x2: pW - mA.r, y2: gy, stroke: v === 0 ? C.axis : C.grid, 'stroke-width': v === 0 ? 1.4 : 1, 'stroke-dasharray': v === 0 ? '4 3' : '' }, svgA);
      st(svgA, mA.l - 7, gy + 4, v === 0 ? '0' : signed(v, 3), { fill: C.muted, 'font-size': 10.5, 'text-anchor': 'end' });
    });
    [0, 10000, 20000, 30000, 40000, 46875].forEach((u) => {
      const gx = xA(u);
      st(svgA, gx, H - mA.b + 15, u === 46875 ? '47K' : u === 0 ? '0' : `${u / 1000}K`, { fill: C.muted, 'font-size': 10.5, 'text-anchor': 'middle' });
    });
    st(svgA, (mA.l + pW - mA.r) / 2, H - 5, T.trajX, { fill: C.muted, 'font-size': 11, 'text-anchor': 'middle' });

    const pathsA = [];
    seriesA.forEach((ser) => {
      const pts = D.curves[ser.id].val
        .filter(([st_]) => st_ >= 500 && baseVal.has(st_))
        .map(([st_, v]) => [xA(st_), yA(v - baseVal.get(st_))]);
      const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
      const path = s('path', {
        d, fill: 'none', stroke: ser.col, 'stroke-width': ser.w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        'stroke-dasharray': ser.dash || '', class: 'series',
      }, svgA);
      if (!ser.dash) pathsA.push(path);
      const last = pts[pts.length - 1];
      s('circle', { cx: last[0], cy: last[1], r: 3.3, fill: ser.col }, svgA);
    });
    tlA.draw(pathsA, 80, 760);

    // Callout for N-gram lead shrinking
    const ng2k = baseVal.get(2000);
    const ngVal2k = new Map(D.curves.ngram_canon_attnres.val).get(2000);
    st(svgA, xA(4500), yA(ngVal2k - ng2k) + 18, T.trajShrink, { fill: C.s4, 'font-size': 10.2, 'font-weight': 600 });

    // Hover scrubber on Panel A
    const stepsA = D.curves.hydra.val.map((p) => p[0]).filter((u) => u >= 500 && baseVal.has(u));
    const vlineA = s('line', { x1: 0, y1: mA.t, x2: 0, y2: H - mA.b, stroke: C.axis, 'stroke-dasharray': '2 2', opacity: 0 }, svgA);
    const hitA = s('rect', { x: mA.l, y: mA.t, width: pW - mA.l - mA.r, height: H - mA.t - mA.b, fill: 'transparent', class: 'hit' }, svgA);
    hitA.addEventListener('mousemove', (ev) => {
      const box = svgA.getBoundingClientRect();
      const sx = (ev.clientX - box.left) * (pW / box.width);
      const approx = ((sx - mA.l) / (pW - mA.l - mA.r)) * 46875;
      let best = stepsA[0], bestD = Infinity;
      for (const u of stepsA) if (Math.abs(u - approx) < bestD) { best = u; bestD = Math.abs(u - approx); }
      vlineA.setAttribute('x1', xA(best)); vlineA.setAttribute('x2', xA(best)); vlineA.setAttribute('opacity', 1);
      const bv = baseVal.get(best);
      const rows = seriesA.map((ser) => {
        const m = new Map(D.curves[ser.id].val);
        const diff = m.has(best) ? m.get(best) - bv : null;
        return { label: ser.name, value: diff === null ? '—' : signed(diff, 4), color: ser.col };
      });
      showTip(ev, { title: T.stepAt(n(best)), rows });
    });
    hitA.addEventListener('mouseleave', () => { vlineA.setAttribute('opacity', 0); hideTip(); });

    // Panel B: CORE-22 over 6 checkpoints
    const boxB = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.trajB })]);
    panels.appendChild(boxB);
    const svgB = svgRoot(pW, H, T.trajB);
    boxB.appendChild(svgB);
    const tlB = ctx.timeline(svgB, 'trajB');

    const mB = { l: 42, r: 38, t: 24, b: 38 };
    const xB = linear(8000, 46875, mB.l, pW - mB.r);
    const yB = linear(21.5, 38.2, H - mB.b, mB.t);

    const dxB = xB(16406);
    s('rect', { x: dxB, y: mB.t, width: pW - mB.r - dxB, height: H - mB.b - mB.t, fill: C.purpleSoft, opacity: 0.7 }, svgB);
    [24, 28, 32, 36].forEach((v) => {
      const gy = yB(v);
      s('line', { x1: mB.l, y1: gy, x2: pW - mB.r, y2: gy, stroke: C.grid }, svgB);
      st(svgB, mB.l - 7, gy + 4, String(v), { fill: C.muted, 'font-size': 10.5, 'text-anchor': 'end' });
    });
    [8000, 16000, 24000, 32000, 40000, 46875].forEach((u) => {
      const gx = xB(u);
      s('line', { x1: gx, y1: mB.t, x2: gx, y2: H - mB.b, stroke: C.grid, opacity: 0.55 }, svgB);
      st(svgB, gx, H - mB.b + 15, u === 46875 ? '47K' : `${u / 1000}K`, { fill: C.muted, 'font-size': 10.5, 'text-anchor': 'middle' });
    });
    st(svgB, (mB.l + pW - mB.r) / 2, H - 5, T.trajX, { fill: C.muted, 'font-size': 11, 'text-anchor': 'middle' });

    const pathsB = [];
    seriesB.forEach((ser) => {
      const pts = D.curves[ser.id].core.map(([u, v]) => [xB(u), yB(v)]);
      const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
      const path = s('path', {
        d, fill: 'none', stroke: ser.col, 'stroke-width': ser.w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        'stroke-dasharray': ser.dash || '', class: 'series',
      }, svgB);
      if (!ser.dash) pathsB.push(path);
      pts.forEach(([px, py]) => s('circle', { cx: px, cy: py, r: 2.8, fill: ser.col }, svgB));
    });
    tlB.draw(pathsB, 140, 760);

    // Highlight Gated's 40K spike & Hydra's end
    const gx40 = xB(40000), gy40 = yB(35.06);
    s('circle', { cx: gx40, cy: gy40, r: 5.2, fill: 'none', stroke: C.s5, 'stroke-width': 1.6 }, svgB);
    st(svgB, gx40 - 8, gy40 - 10, T.trajPeak40k, { fill: C.s5, 'font-size': 10, 'font-weight': 650, 'text-anchor': 'end' });
    st(svgB, pW - mB.r + 5, yB(37.04) + 3, T.trajEndHydra, { fill: C.s1, 'font-size': 10.5, 'font-weight': 700 });
    st(svgB, pW - mB.r + 5, yB(35.51) + 5, T.trajEndNgram, { fill: C.s4, 'font-size': 10.5, 'font-weight': 650 });

    const coreSteps = [8000, 16000, 24000, 32000, 40000, 46875];
    const vlineB = s('line', { x1: 0, y1: mB.t, x2: 0, y2: H - mB.b, stroke: C.axis, 'stroke-dasharray': '2 2', opacity: 0 }, svgB);
    const hitB = s('rect', { x: mB.l, y: mB.t, width: pW - mB.l - mB.r, height: H - mB.t - mB.b, fill: 'transparent', class: 'hit' }, svgB);
    hitB.addEventListener('mousemove', (ev) => {
      const box = svgB.getBoundingClientRect();
      const sx = (ev.clientX - box.left) * (pW / box.width);
      const approx = 8000 + ((sx - mB.l) / (pW - mB.l - mB.r)) * (46875 - 8000);
      let best = coreSteps[0], bestD = Infinity;
      for (const u of coreSteps) if (Math.abs(u - approx) < bestD) { best = u; bestD = Math.abs(u - approx); }
      vlineB.setAttribute('x1', xB(best)); vlineB.setAttribute('x2', xB(best)); vlineB.setAttribute('opacity', 1);
      const rows = seriesB.map((ser) => {
        const m = new Map(D.curves[ser.id].core);
        return { label: ser.name, value: m.has(best) ? m.get(best).toFixed(2) : '—', color: ser.col };
      });
      showTip(ev, { title: T.stepAt(n(best)), rows });
    });
    hitB.addEventListener('mouseleave', () => { vlineB.setAttribute('opacity', 0); hideTip(); });

    host.appendChild(legend([
      ['Hydra', C.s1],
      ['N-gram AttnRes-Canon', C.s4],
      ['Gated AttnRes-Canon', C.s5],
      ['AttnRes-Canon (v1)', C.s3],
      ['MSAR', C.s2, 'dash'],
    ]));
  }

  // =========================================================================
  // FIGURE 5: Pre-registered 4K Indicator Study & Session Noise Floor
  // =========================================================================
  function drawIndicator(host, ctx) {
    const C = palette();
    const stacked = ctx.W < 680;
    const panels = h('div', { class: 'panels' });
    if (!stacked) panels.style.gridTemplateColumns = 'minmax(0, 1.15fr) minmax(0, 1fr)';
    host.appendChild(panels);
    const pW = stacked ? Math.max(ctx.W, 300) : Math.floor((ctx.W - 22) / 2);

    // Panel A: 4K indicators paired horizontal bars
    const rows = [
      ...D.indicators.confirmed4k.filter((r) => r.id === 'mini04000'),
      ...D.indicators.confirmed4k.filter((r) => r.id === '04000-ema'),
      ...D.indicators.confirmed4k.filter((r) => r.id === '04000-fork10'),
      ...D.indicators.confirmed4k.filter((r) => r.id === '04000-raw'),
      ...D.indicators.confirmed4k.filter((r) => r.id === '04000-trend1-raw'),
      ...D.indicators.confirmed4k.filter((r) => r.id === '04000-trend1-ema'),
    ];
    const rowH = 38, topA = 14, botA = 28;
    const HA = topA + rows.length * rowH + botA;
    const boxA = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.indA })]);
    panels.appendChild(boxA);
    const svgA = svgRoot(pW, HA, T.indA);
    boxA.appendChild(svgA);
    const tlA = ctx.timeline(svgA, 'indA');

    const padL = stacked ? 104 : 112, padR = 46;
    const xA = linear(0, 100, padL, pW - padR);
    [0, 25, 50, 75, 100].forEach((p) => {
      s('line', { x1: xA(p), y1: topA, x2: xA(p), y2: HA - botA, stroke: C.grid }, svgA);
      st(svgA, xA(p), HA - 8, `${p}%`, { fill: C.muted, 'font-size': 10.5, 'text-anchor': 'middle' });
    });

    rows.forEach((r, i) => {
      const y0 = topA + i * rowH;
      const win = r.id === '04000-trend1-ema';
      if (win) s('rect', { x: 2, y: y0 + 1, width: pW - 4, height: rowH - 4, rx: 7, fill: C.blueSoft }, svgA);
      st(svgA, padL - 8, y0 + 17, T.indLabels[r.id], { fill: win ? C.s1 : C.ink, 'font-size': 11, 'font-weight': win ? 700 : 500, 'text-anchor': 'end' });
      st(svgA, padL - 8, y0 + 30, T.indTau(r.tau.toFixed(2)), { fill: win ? C.blue : C.muted, 'font-size': 9.8, 'text-anchor': 'end' });

      // Close-pair bar
      const w1 = Math.max(2, xA(r.closePct) - padL);
      const b1 = s('rect', { x: padL, y: y0 + 6, width: w1, height: 11, rx: 3, fill: win ? C.s1 : C.s3 }, svgA);
      // cov@90% bar
      const w2 = Math.max(2, xA(r.cov90Pct) - padL);
      const b2 = s('rect', { x: padL, y: y0 + 20, width: w2, height: 10, rx: 3, fill: win ? C.s4 : C.s2, opacity: win ? 1 : 0.78 }, svgA);
      tlA.growX([b1, b2], i * 75, 480);

      st(svgA, padL + w1 + 5, y0 + 15, `${r.closePct.toFixed(1)}%`, { fill: win ? C.s1 : C.soft, 'font-size': 10.2, 'font-weight': win ? 700 : 500 });
      st(svgA, padL + w2 + 5, y0 + 29, `${r.cov90Pct.toFixed(0)}%`, { fill: win ? C.s4 : C.muted, 'font-size': 9.8, 'font-weight': win ? 650 : 400 });
    });

    // Panel B: Session gaps vs 5-seed tie bands
    const HB = HA;
    const boxB = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.indB })]);
    panels.appendChild(boxB);
    const svgB = svgRoot(pW, HB, T.indB);
    boxB.appendChild(svgB);
    const tlB = ctx.timeline(svgB, 'indB');

    const mB = { l: 16, r: 16, t: 22, b: 42 };
    const xB = linear(0, 0.0022, mB.l, pW - mB.r);

    // Three nested tie bands
    const bandTop = mB.t + 6, bandH = HB - mB.t - mB.b - 10;
    const rBand = s('rect', { x: xB(0), y: bandTop, width: xB(0.00192) - xB(0), height: bandH, rx: 6, fill: C.roseSoft, stroke: C.roseLine }, svgB);
    const eBand = s('rect', { x: xB(0), y: bandTop + 18, width: xB(0.00123) - xB(0), height: bandH - 36, rx: 5, fill: C.purpleSoft, stroke: C.purpleLine }, svgB);
    const tBand = s('rect', { x: xB(0), y: bandTop + 36, width: xB(0.00109) - xB(0), height: bandH - 72, rx: 4, fill: C.blueSoft, stroke: C.blueLine }, svgB);
    tlB.growX([rBand, eBand, tBand], 60, 520);

    // Vertical band markers
    [
      [0.00192, C.rose, T.indBandRaw, bandTop + 13],
      [0.00123, C.purple, T.indBandEma, bandTop + 31],
      [0.00109, C.blue, T.indBandTrend, bandTop + 49],
    ].forEach(([val, col, label, ly]) => {
      st(svgB, xB(val) - 5, ly, label, { fill: col, 'font-size': 9.8, 'font-weight': 600, 'text-anchor': 'end' });
    });

    // Plot the 4 session median gaps inside the band
    const ptsY = [bandTop + 72, bandTop + 98, bandTop + 124, bandTop + 150];
    T.indSessPts.forEach(([label, val], i) => {
      const px = xB(val), py = ptsY[i];
      const dot = s('circle', { cx: px, cy: py, r: 5.2, fill: C.s1, stroke: C.surface, 'stroke-width': 1.6 }, svgB);
      tlB.pop(dot, 220 + i * 70, 340);
      st(svgB, px + 9, py + 4, `${label} (${val.toFixed(4)})`, { fill: C.ink, 'font-size': 10.2, 'font-weight': 550 });
    });

    // X-axis ticks
    [0, 0.0005, 0.0010, 0.0015, 0.0020].forEach((v) => {
      const gx = xB(v);
      s('line', { x1: gx, y1: HB - mB.b, x2: gx, y2: HB - mB.b + 5, stroke: C.axis }, svgB);
      st(svgB, gx, HB - mB.b + 17, v === 0 ? '0' : v.toFixed(4), { fill: C.muted, 'font-size': 10, 'text-anchor': 'middle' });
    });
    s('line', { x1: mB.l, y1: HB - mB.b, x2: pW - mB.r, y2: HB - mB.b, stroke: C.axis }, svgB);
    st(svgB, (mB.l + pW - mB.r) / 2, HB - 6, T.indNoiseX, { fill: C.muted, 'font-size': 10.5, 'text-anchor': 'middle' });

    host.appendChild(legend([
      [T.indClose, C.s1, 'rect'],
      [T.indCov, C.s4, 'rect'],
      [T.indBandRaw, C.roseLine, 'band'],
    ]));
  }

  // =========================================================================
  // FIGURE 6: Search Collapse & FLOPs-Only Pricing Asymmetry
  // =========================================================================
  function drawSearchCollapse(host, ctx) {
    const C = palette();
    const stacked = ctx.W < 680;
    const panels = h('div', { class: 'panels' });
    if (!stacked) panels.style.gridTemplateColumns = 'minmax(0, 1.05fr) minmax(0, 1fr)';
    host.appendChild(panels);
    const pW = stacked ? Math.max(ctx.W, 300) : Math.floor((ctx.W - 22) / 2);
    const H = 264;

    // Panel A: Compute breakdown per session
    const boxA = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.colA })]);
    panels.appendChild(boxA);
    const svgA = svgRoot(pW, H, T.colA);
    boxA.appendChild(svgA);
    const tlA = ctx.timeline(svgA, 'colA');

    const padL = 88, padR = 14, rowH = 54, topA = 14;
    const barW = pW - padL - padR;
    const xA = linear(0, 100, padL, padL + barW);

    D.sessions.forEach((sess, i) => {
      const y0 = topA + i * rowH;
      st(svgA, padL - 8, y0 + 16, sess.short, { fill: C.ink, 'font-size': 11.5, 'font-weight': 650, 'text-anchor': 'end' });
      st(svgA, padL - 8, y0 + 31, `${sess.stepsInsideNoise}/${sess.comparedSteps}`, { fill: C.muted, 'font-size': 10, 'text-anchor': 'end' });

      // Stacked bar: Control, Code, Config
      const segs = [
        [sess.shareControl, C.other],
        [sess.shareCode, C.s3],
        [sess.shareConfig, C.s2],
      ];
      let acc = 0;
      const rects = [];
      segs.forEach(([pct, col]) => {
        const x1 = xA(acc), w = Math.max(0, xA(acc + pct) - x1);
        if (w > 0.5) rects.push(s('rect', { x: x1, y: y0 + 4, width: w, height: 16, rx: 2, fill: col }, svgA));
        acc += pct;
      });
      tlA.growX(rects, i * 90, 480);

      // Noise bar beneath
      s('rect', { x: padL, y: y0 + 25, width: barW, height: 10, rx: 3, fill: C.wash }, svgA);
      const nw = Math.max(2, xA(sess.shareInsideNoise) - padL);
      const nb = s('rect', { x: padL, y: y0 + 25, width: nw, height: 10, rx: 3, fill: C.s4 }, svgA);
      tlA.growX(nb, 140 + i * 90, 480);
      st(svgA, Math.min(padL + barW - 2, padL + nw + 6), y0 + 34, T.colNoiseTag(sess.shareInsideNoise.toFixed(1)), {
        fill: C.s4, 'font-size': 10, 'font-weight': 650, 'text-anchor': padL + nw + 70 > pW ? 'end' : 'start',
      });
    });

    [0, 25, 50, 75, 100].forEach((p) => {
      st(svgA, xA(p), H - 8, `${p}%`, { fill: C.muted, 'font-size': 10.2, 'text-anchor': 'middle' });
    });

    // Panel B: Pricing asymmetry cards
    const boxB = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.colB })]);
    panels.appendChild(boxB);
    const svgB = svgRoot(pW, H, T.colB);
    boxB.appendChild(svgB);
    const tlB = ctx.timeline(svgB, 'colB');

    const cardH = 60, gap = 10;
    const tone = {
      ok: { bg: C.blueSoft, bd: C.blueLine, ink: C.s1 },
      warn: { bg: C.purpleSoft, bd: C.purpleLine, ink: C.purple },
      err: { bg: C.roseSoft, bd: C.roseLine, ink: C.rose },
    };
    T.colPriceItems.forEach(([title, stat, note, kind], i) => {
      const y0 = 12 + i * (cardH + gap);
      const tn = tone[kind];
      const g = s('g', {}, svgB);
      s('rect', { x: 6, y: y0, width: pW - 12, height: cardH, rx: 10, fill: tn.bg, stroke: tn.bd, 'stroke-width': 1.2 }, g);
      const stN = st(g, pW - 18, y0 + 22, stat, { fill: tn.ink, 'font-size': 12, 'font-weight': 700, 'text-anchor': 'end' });
      const statW = stN.getComputedTextLength ? stN.getComputedTextLength() : 96;
      const tiN = st(g, 18, y0 + 22, title, { fill: C.ink, 'font-size': 11.6, 'font-weight': 650 });
      fit(tiN, Math.max(90, pW - 44 - statW));
      const ntN = st(g, 18, y0 + 43, note, { fill: C.muted, 'font-size': 10.5 });
      fit(ntN, pW - 36);
      tlB.fade(g, i * 120, 420, 6);
    });
    // Footer takeaway box
    const ny = 12 + 3 * (cardH + gap);
    s('rect', { x: 6, y: ny, width: pW - 12, height: H - ny - 6, rx: 8, fill: C.wash }, svgB);
    const ftN = st(svgB, 16, ny + 17, T.colStackNote, { fill: C.soft, 'font-size': 10.2, 'font-weight': 550 });
    for (const sp of ftN.querySelectorAll('tspan')) fit(sp, pW - 32);

    host.appendChild(legend([
      [T.colLeg[0], C.other, 'rect'],
      [T.colLeg[1], C.s3, 'rect'],
      [T.colLeg[2], C.s2, 'rect'],
      [T.colLeg[3], C.s4, 'rect'],
    ]));
  }

  // =========================================================================
  // FIGURE 7: Gym-Side Prior-Art Verification & 10-Session Backtest
  // =========================================================================
  function drawPriorArt(host, ctx) {
    const C = palette();
    const stacked = ctx.W < 680;
    const panels = h('div', { class: 'panels' });
    if (!stacked) panels.style.gridTemplateColumns = 'minmax(0, 1.05fr) minmax(0, 1fr)';
    host.appendChild(panels);
    const pW = stacked ? Math.max(ctx.W, 300) : Math.floor((ctx.W - 22) / 2);
    const H = 290;

    // Panel A: 4 signals + 4 verdicts
    const boxA = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.paA })]);
    panels.appendChild(boxA);
    const svgA = svgRoot(pW, H, T.paA);
    boxA.appendChild(svgA);
    const tlA = ctx.timeline(svgA, 'paA');

    // Top 2x2 signals
    const sw = (pW - 22) / 2, sh = 42;
    T.paSignals.forEach(([k, desc], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 6 + col * (sw + 10), y = 8 + row * (sh + 8);
      const g = s('g', {}, svgA);
      s('rect', { x, y, width: sw, height: sh, rx: 8, fill: C.blueSoft, stroke: C.blueLine }, g);
      st(g, x + 10, y + 17, k, { fill: C.s1, 'font-size': 11.2, 'font-weight': 700, 'font-family': 'var(--mono)' });
      st(g, x + 10, y + 33, desc, { fill: C.muted, 'font-size': 9.8 });
      tlA.fade(g, i * 65, 360, 4);
    });

    // Middle index banner
    const iy = 112;
    s('rect', { x: 6, y: iy, width: pW - 12, height: 28, rx: 8, fill: C.purpleSoft, stroke: C.purpleLine }, svgA);
    const idxLbl = st(svgA, pW / 2, iy + 18, T.paIndex, { fill: C.purple, 'font-size': 10.2, 'font-weight': 600, 'text-anchor': 'middle' });
    fit(idxLbl, pW - 24);

    // Bottom 2x2 verdicts
    const vtone = {
      ok: { bg: C.blueSoft, bd: C.blueLine, ink: C.s1 },
      err: { bg: C.roseSoft, bd: C.roseStrong, ink: C.rose },
      warn: { bg: C.purpleSoft, bd: C.purpleLine, ink: C.purple },
    };
    const vh = 56;
    T.paVerdicts.forEach(([v, cond, eff, kind], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 6 + col * (sw + 10), y = 152 + row * (vh + 8);
      const tn = vtone[kind];
      const g = s('g', {}, svgA);
      s('rect', { x, y, width: sw, height: vh, rx: 9, fill: tn.bg, stroke: tn.bd, 'stroke-width': kind === 'err' ? 1.5 : 1.1 }, g);
      st(g, x + 10, y + 18, v, { fill: tn.ink, 'font-size': 11.2, 'font-weight': 700, 'font-family': 'var(--mono)' });
      st(g, x + 10, y + 34, cond, { fill: C.ink, 'font-size': 10.1 });
      st(g, x + 10, y + 48, eff, { fill: C.muted, 'font-size': 9.7 });
      tlA.fade(g, 200 + i * 70, 380, 5);
    });

    // Panel B: 10-session backtest bars
    const boxB = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.paB })]);
    panels.appendChild(boxB);
    const svgB = svgRoot(pW, H, T.paB);
    boxB.appendChild(svgB);
    const tlB = ctx.timeline(svgB, 'paB');

    const padL = 8, barMax = pW - 92, rowH = 44;
    const barCols = [C.s1, C.other, C.s1, C.s4, C.s4, C.s3];
    T.paBars.forEach(([label, num, den, txt], i) => {
      const y0 = 10 + i * rowH;
      const pct = den > 0 ? num / den : 0;
      st(svgB, padL, y0 + 13, label, { fill: C.ink, 'font-size': 11.2, 'font-weight': 550 });
      s('rect', { x: padL, y: y0 + 19, width: barMax, height: 14, rx: 4, fill: C.wash }, svgB);
      const bw = Math.max(num > 0 ? 4 : 0, pct * barMax);
      if (bw > 0) {
        const b = s('rect', { x: padL, y: y0 + 19, width: bw, height: 14, rx: 4, fill: barCols[i] }, svgB);
        tlB.growX(b, i * 85, 480);
      }
      st(svgB, padL + barMax + 8, y0 + 30, txt, { fill: i === 3 || i === 4 ? C.s4 : C.ink, 'font-size': 11.2, 'font-weight': 650 });
    });
  }

  // =========================================================================
  // FIGURE 8: Freedom vs Friction — 106-Op Audit & 19 Probes
  // =========================================================================
  function drawFreedom(host, ctx) {
    const C = palette();
    const stacked = ctx.W < 680;
    const panels = h('div', { class: 'panels' });
    if (!stacked) panels.style.gridTemplateColumns = 'minmax(0, 0.92fr) minmax(0, 1.15fr)';
    host.appendChild(panels);
    const pW = stacked ? Math.max(ctx.W, 300) : Math.floor((ctx.W - 22) / 2);
    const H = 332;

    // Panel A: 106 operators breakdown
    const boxA = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.frA })]);
    panels.appendChild(boxA);
    const svgA = svgRoot(pW, H, T.frA);
    boxA.appendChild(svgA);
    const tlA = ctx.timeline(svgA, 'frA');

    // Top big segmented bar
    const bw = pW - 16, total = 106;
    const segCols = [C.s1, C.s5, C.s4];
    let sx = 8;
    const segRects = [];
    T.frOps.forEach(([label, count], i) => {
      const w = (count / total) * bw;
      segRects.push(s('rect', { x: sx, y: 14, width: Math.max(6, w - 2), height: 26, rx: 5, fill: segCols[i] }, svgA));
      if (w > 28) st(svgA, sx + w / 2, 31, String(count), { fill: C.onFill, 'font-size': 12, 'font-weight': 700, 'text-anchor': 'middle' });
      sx += w;
    });
    tlA.growX(segRects, 40, 520);

    // Detail cards for each of the 3 op classes
    const cardTone = [
      { bg: C.blueSoft, bd: C.blueLine, ink: C.s1 },
      { bg: C.purpleSoft, bd: C.purpleLine, ink: C.s5 },
      { bg: C.roseSoft, bd: C.roseLine, ink: C.s4 },
    ];
    T.frOps.forEach(([label, count, examples], i) => {
      const y0 = 56 + i * 86;
      const tn = cardTone[i];
      const g = s('g', {}, svgA);
      s('rect', { x: 8, y: y0, width: bw, height: 76, rx: 10, fill: tn.bg, stroke: tn.bd }, g);
      st(g, 18, y0 + 23, `${label}`, { fill: tn.ink, 'font-size': 12, 'font-weight': 700 });
      st(g, bw - 4, y0 + 23, `${count} / 106 (${(100 * count / total).toFixed(1)}%)`, { fill: tn.ink, 'font-size': 11.4, 'font-weight': 650, 'text-anchor': 'end' });
      const exN = st(g, 18, y0 + 46, examples, { fill: C.soft, 'font-size': 10.4 });
      fit(exN, bw - 22);
      tlA.fade(g, 140 + i * 90, 380, 5);
    });

    // Panel B: 19 unconventional probes categorized
    const boxB = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.frB })]);
    panels.appendChild(boxB);
    const svgB = svgRoot(pW, H, T.frB);
    boxB.appendChild(svgB);
    const tlB = ctx.timeline(svgB, 'frB');

    const ptone = {
      ok: { bg: C.blueSoft, bd: C.blueLine, dot: C.s1 },
      blue: { bg: C.surface, bd: C.blueLine, dot: C.s3 },
      muted: { bg: C.wash, bd: C.line || C.grid, dot: C.muted },
      err: { bg: C.roseSoft, bd: C.roseStrong, dot: C.s4 },
      warn: { bg: C.purpleSoft, bd: C.purpleLine, dot: C.s5 },
    };
    const rh = 58, rgap = 6;
    T.frProbes.forEach(([cat, detail, kind], i) => {
      const y0 = 8 + i * (rh + rgap);
      const tn = ptone[kind];
      const g = s('g', {}, svgB);
      s('rect', { x: 6, y: y0, width: pW - 12, height: rh, rx: 9, fill: tn.bg, stroke: tn.bd, 'stroke-width': kind === 'err' ? 1.5 : 1.1 }, g);
      s('circle', { cx: 19, cy: y0 + 16, r: 4, fill: tn.dot }, g);
      st(g, 30, y0 + 19, cat, { fill: kind === 'err' ? C.rose : C.ink, 'font-size': 11.4, 'font-weight': 650 });
      const dNode = st(g, 30, y0 + 35, detail, { fill: C.muted, 'font-size': 10.1, 'data-lh': 13.5 });
      for (const sp of dNode.querySelectorAll('tspan')) fit(sp, pW - 44);
      fit(dNode, pW - 44);
      tlB.fade(g, 100 + i * 80, 380, 5);
    });
  }

  // ---------- render engine ----------
  const FIGURES = {
    'gym-arch': drawGymArch,
    'sessions-overview': drawSessions,
    'formal-scatter': drawScatter,
    'formal-trajectories': drawTrajectories,
    'indicator-study': drawIndicator,
    'search-collapse': drawSearchCollapse,
    'prior-art-flow': drawPriorArt,
    'freedom-ledger': drawFreedom,
  };
  const NO_REPLAY = new Set(['gym-arch']);
  const state = new WeakMap();
  const watcher = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const unit = entry.target.__unit;
      if (!unit) continue;
      if (unit.loop) { unit.loop(entry.isIntersecting); continue; }
      if (entry.isIntersecting) { unit.played.add(unit.key); unit.timeline.play(); watcher.unobserve(entry.target); }
    }
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }) : null;

  function innerWidth(host) {
    const st_ = getComputedStyle(host);
    const w = host.clientWidth - parseFloat(st_.paddingLeft) - parseFloat(st_.paddingRight);
    return w > 80 ? Math.floor(w) : 804;
  }

  function render(host, mode) {
    const st8 = state.get(host) || { played: new Set(), units: [], loops: [] };
    st8.units.forEach((u) => { u.timeline.cancel(); if (watcher) watcher.unobserve(u.el); });
    st8.loops.forEach((l) => { l.stop(); if (watcher) watcher.unobserve(l.el); });
    st8.units = []; st8.loops = [];
    host.replaceChildren();
    const name = host.dataset.figure, animated = motionOK();
    const ctx = {
      W: innerWidth(host),
      timeline(el, key) {
        const enabled = animated && (mode === 'replay' || (mode === 'first' && !st8.played.has(key)));
        const timeline = new Timeline(enabled);
        if (enabled) st8.units.push({ el, key, timeline });
        return timeline;
      },
      loop(el, toggle, stop) { st8.loops.push({ el, toggle, stop }); },
    };
    st8.width = ctx.W;
    if (FIGURES[name]) FIGURES[name](host, ctx);
    if (animated && !NO_REPLAY.has(name)) {
      const button = h('button', { class: 'fig-replay', type: 'button', title: T.replay, 'aria-label': T.replay });
      const icon = s('svg', { viewBox: '0 0 16 16', 'aria-hidden': 'true' }, button);
      s('path', { d: 'M13.2 8a5.2 5.2 0 1 1-1.6-3.75', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, icon);
      s('path', { d: 'M13.6 1.9v3.2h-3.2', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, icon);
      button.addEventListener('click', () => render(host, 'replay'));
      const foot = h('div', { class: 'fig-foot' }), last = host.lastElementChild;
      if (last && last.classList.contains('legend')) foot.appendChild(last);
      foot.appendChild(button);
      host.appendChild(foot);
    }
    for (const unit of st8.units) {
      if (mode === 'replay' || !watcher) { st8.played.add(unit.key); unit.timeline.play(); continue; }
      unit.el.__unit = { key: unit.key, timeline: unit.timeline, played: st8.played };
      watcher.observe(unit.el);
    }
    for (const loop of st8.loops) {
      if (!watcher) { loop.toggle(true); continue; }
      loop.el.__unit = { loop: loop.toggle };
      watcher.observe(loop.el);
    }
    state.set(host, st8);
  }

  const hosts = [...document.querySelectorAll('[data-figure]')];
  hosts.forEach((host) => render(host, 'first'));
  const redraw = () => hosts.forEach((host) => render(host, 'first'));
  document.addEventListener('blog:theme', redraw);
  REDUCED.addEventListener('change', redraw);
  if ('ResizeObserver' in window) {
    let pending = 0;
    const resized = new ResizeObserver(() => {
      clearTimeout(pending);
      pending = setTimeout(() => hosts.forEach((host) => {
        const st8 = state.get(host);
        if (st8 && Math.abs(innerWidth(host) - st8.width) > 2) render(host, 'first');
      }), 140);
    });
    hosts.forEach((host) => resized.observe(host));
  }
  window.addEventListener('beforeprint', () => hosts.forEach((host) => render(host, 'static')));
})();
