/* Interactive, responsive, theme-aware inline SVG figures for the Arena v2 post.
   Reads window.BLOG_DATA (data.js), adapts to <html lang> ("en" or "zh-CN") and "blog:theme".
   - Every figure is drawn at the exact pixel width of its container/panel so SVG text renders at 1:1 native scale.
   - Editorial typography floor: >= 11.5px on desktop, >= 10.5px on mobile; concise scannable copy on canvas with rich hover tooltips.
   - Scroll-triggered animations use deterministic requestAnimationFrame tweens (no SVG WAAPI transformBox quirks)
     and settle cleanly into the static figure with zero stray inline styles.
   - With prefers-reduced-motion, without IntersectionObserver, or in print, every figure draws statically at once. */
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
      archZones: ['RESEARCH ZONE · METERED', 'SEALED FORMAL'],
      archAgent: 'Agent Container',
      archAgentSub: 'Shell + web · no GPU',
      archApi: 'MCP / HTTP',
      archGym: 'Host Gym Controller',
      archGymSub: '1.96×10²⁰ FLOPs ledger',
      archWorker: 'Isolated Worker',
      archWorkerSub: 'Native Python plugins',
      archData: 'Research Data',
      archDataSub: 'Train + Dev only',
      archWall: 'SEALED BOUNDARY · NEVER OPENED',
      archVerifier: 'Harbor Verifier',
      archVerifierSub: 'Offline receipt audit',
      archFormal: 'Formal Training',
      archFormalSub: '49.152B · Val + CORE',
      archHint: 'Click any node above to inspect its boundary',
      archColOk: 'Can do / Owns',
      archColNo: 'Cannot access / Sealed',
      archDetails: {
        agent: {
          zone: 'research',
          badge: 'Research zone · Isolated',
          title: 'Agent Container',
          role: 'Runs the autonomous coding agent natively inside an isolated container with no repository checkout or direct hardware access.',
          ok: [
            'Use local shell tools, code editing, and public web search',
            'Inspect published results and approved reference code through the Gym API',
            'Upload candidate packages, run free static checks, and request budgeted training',
          ],
          no: [
            'Repository checkout, Git history, or local GPU devices',
            'Training state, checkpoints, or other sessions\' private experiments',
            'Formal validation split, CORE-22 test set, or verifier credentials',
          ],
        },
        gym: {
          zone: 'research',
          badge: 'Research zone · Host control',
          title: 'Host Gym Controller',
          role: 'Owns the transactional 1.96×10²⁰ FLOPs ledger, single-slot job queue, retained candidate source, and static prior-art index.',
          ok: [
            'Enforce the fixed FLOPs budget across all training, evals, and failures',
            'Run free static cost audits, prior-art checks, and immutable candidate storage',
            'Queue numerical jobs on one worker slot and issue a signed receipt on finalize',
          ],
          no: [
            'No hidden agent wrapper, model broker, or extra reasoning loop',
            'Cannot modify formal protocol settings or launch formal training directly',
            'Never opens the sealed formal validation split or CORE-22 during research',
          ],
        },
        worker: {
          zone: 'research',
          badge: 'Research zone · Sandboxed',
          title: 'Isolated Worker',
          role: 'Executes native Python plugins inside a sandboxed host environment without translating architectures into a restricted DSL.',
          ok: [
            'Load native model, mixer, FFN, and block hooks directly in Python',
            'Run bounded calibration, training steps, and trusted dev-split scoring',
            'Report reconciled FLOPs charges and save resumable job checkpoints',
          ],
          no: [
            'No outbound host networking during candidate execution',
            'Cannot read controller state, credentials, or unrelated job directories',
            'Cannot reach the sealed formal validation split or CORE-22 evaluation',
          ],
        },
        data: {
          zone: 'research',
          badge: 'Research zone · Read-only',
          title: 'Research Data Only',
          role: 'Exposes only the fixed training prefix and held-out dev split for candidate screening under the pinned tokenizer and order.',
          ok: [
            'Serve read-only training batches and dev-split BPB feedback to workers',
            'Keep data order, tokenizer, and schedule aligned with the formal protocol',
            'Supply consistent dev feedback across all candidates within a session',
          ],
          no: [
            'Never includes the formal validation split reserved for final evaluation',
            'Never exposes CORE-22 prompts, labels, or downstream test scores',
            'Cannot be modified, reordered, or mounted inside the agent container',
          ],
        },
        verifier: {
          zone: 'formal',
          badge: 'Sealed formal · Offline audit',
          title: 'Harbor Verifier',
          role: 'Runs in a separate network-free container after agent exit to verify the signed session receipt and trial binding.',
          ok: [
            'Verify HMAC-signed evidence against the finalized candidate hash',
            'Confirm reconciled budget compliance and valid session delivery',
            'Gate trusted formal dispatch on a clean, verified submission package',
          ],
          no: [
            'Zero network access throughout verification',
            'Cannot see agent container credentials or alter retained candidate source',
            'Verifies valid delivery only—never starts training or scores model quality',
          ],
        },
        formal: {
          zone: 'formal',
          badge: 'Sealed formal · Scratch run',
          title: 'Fresh Formal Training',
          role: 'Trains the verified plugin unchanged from fresh initialization over the full 49.152B-token protocol to produce official scores.',
          ok: [
            'Run the full 49.152B-token, seed-42 schedule under a separate allocation',
            'Evaluate periodic validation BPB and all six formal CORE-22 checkpoints',
            'Export audited main-leaderboard (complete) or arena-only records',
          ],
          no: [
            'Never reuses research checkpoints or warm-started weights from Gym',
            'Rejects any post-submission edits to source code or formal protocol config',
            'Remains completely unreachable to the agent until after research ends',
          ],
        },
      },
      archLeg: ['Research loop (metered)', 'Sealed formal path', 'Trust boundary'],

      // Fig 2: L0 session lifecycle & compute scale
      loopAria: 'Five-stage autonomous L0 research loop and compute budget to scale',
      loopBandTitle: 'Autonomous iteration loop',
      loopBackNote: 'The agent decides how long to train and when to stop · no human approval',
      loopBackNoteShort: 'The agent decides length and stopping',
      loopTiers: { free: 'Free', metered: 'Metered', sealed: 'Sealed' },
      loopStages: [
        ['inspect', '01', 'Inspect', 'Past runs & code', 'free',
          [['Billing', 'Free (read-only API)'], ['Action', 'Inspect published leaderboard & reference code']]],
        ['package', '02', 'Package', 'Python · FLOPs ±1%', 'free',
          [['Billing', 'Free static shape audit'], ['Action', 'Upload plugin ZIP; verify FLOPs within ±1%']]],
        ['train', '03', 'Train', 'Metered · Dev only', 'metered',
          [['Billing', 'Charged to the 1.96×10²⁰ FLOPs budget'], ['Feedback', 'Train + Dev BPB only (Val & CORE sealed)']]],
        ['freeze', '04', 'Freeze', 'Audit & finalize', 'metered',
          [['Billing', 'Metered admission & reconciled ledger'], ['Action', 'Freeze one admitted candidate with signed receipt']]],
        ['formal', '05', 'Formal', '49.152B · Val+CORE', 'sealed',
          [['Billing', 'Sealed · separate formal allocation'], ['Protocol', 'Fresh 46,875-update run → Val BPB + CORE-22']]],
      ],
      loopScaleTitle: 'The budget and the screening runs, to scale',
      loopFormalLbl: 'One formal run',
      loopFormalSub: '46,875 updates',
      loopFormalMob: 'One formal run · 46,875 updates',
      loopFlat: 'Constant LR',
      loopDecay: 'Linear LR decay',
      loopWalletLbl: 'One L0 budget',
      loopWalletSub: '1.96×10²⁰ FLOPs',
      loopWalletMob: 'One L0 budget · 1.96×10²⁰ FLOPs (≈ 39.7K)',
      loopWalletInside: '≈ 39.7K updates, under one formal run',
      loopScreenNote: 'Screening runs: 64–6,000 updates, all at constant LR',
      loopBarTips: {
        formal: ['One Formal Run', [['Total length', '46,875 updates (49.152B tokens)'], ['Constant LR', 'Updates 0 → 16,406 (35%)'], ['Linear decay', 'Updates 16,406 → 46,875 (65%)']]],
        wallet: ['Budget of one L0 session', [['Hard cap', '1.96×10²⁰ FLOPs (≈ 39.7K updates)'], ['Covers', 'All training, dev evals & failed jobs'], ['Actual screen', '64–6,000 updates (flat-LR prefix only)']]],
      },
      loopLeg: ['Free static checks', 'Charged to the budget (1.96×10²⁰ FLOPs)', 'Sealed formal run (46,875 updates)'],

      // Fig 3: Sessions overview
      sessAria: 'Three formal L0 autonomous sessions in Arena v2',
      sessTitle: 'Budget spent, longest screening run and formal result',
      sessBudgetAxis: 'Share of the 1.96×10²⁰ FLOPs budget spent',
      sessHorizon: (u) => `max ${u} upd`,
      sessHorizonLong: (u, p) => `longest run ${u} updates · ${p}B parameters`,
      sessParams: (p) => `${p}B`,
      sessCoreMain: (c) => `CORE ${c}  #1`,
      sessCoreArena: (c) => `CORE ${c} · arena-only`,
      sessBpb: (v) => `Val BPB ${v}`,
      sessOutFull: {
        complete: (c, v) => `CORE ${c} (#1) · BPB ${v}`,
        'arena-only': (c, v) => `arena-only · CORE ${c} · BPB ${v}`,
      },
      sessTip: {
        harness: 'Harness', budget: 'Budget spent', cands: 'Trained / reg.',
        maxStep: 'Longest screen', devDelta: 'Dev Δ vs ctrl', formal: 'Formal score',
      },
      sessLeg: ['Ranked #1 (complete)', 'Formal run (arena-only)'],

      // Fig 4: Formal scatter
      scatAria: 'All 50 finished formal runs: Validation BPB versus CORE-22',
      scatTitle: (n_) => `${n_} finished formal runs: 48 on the main board, 2 arena-only`,
      scatSub: 'Toward the upper right is better. Hover a point for its scores.',
      scatA: '(a) All runs',
      scatB: '(b) The leading corner, enlarged',
      scatX: 'Validation BPB at update 46,875 (lower is better →)',
      scatXShort: 'Validation BPB (lower is better →)',
      scatY: 'CORE-22',
      scatZoom: 'enlarged in (b)',
      scatSplit: '2nd on BPB, 0.48 CORE below v1',
      scatSplitShort: 'BPB #2, CORE −0.48',
      scatShort: { ngram_canon_attnres: 'N-gram', canon_depth_lab: 'Gated', dense_full: 'Dense' },
      scatLeg: ['Arena v2, ranked (Hydra)', 'Arena v2, arena-only', 'Arena v1 (AttnRes-Canon)', 'Key baselines', 'Other 42 runs', 'Better than Arena v1 on both'],
      tipBpb: 'Val BPB@46,875',
      tipCore: 'CORE-22',
      tipCore40k: 'CORE @ 40K',
      tipStatus: 'Status',

      // Fig 5: Formal trajectories
      trajAria: 'Formal training trajectories relative to AttnRes-Canon',
      trajA: '(a) Validation BPB minus AttnRes-Canon (lower is better)',
      trajB: '(b) CORE-22 at the six checkpoints (higher is better)',
      trajLrFlat: 'Constant LR',
      trajLrDecay: 'LR decay (16.4K → 46.9K)',
      trajLrDecayShort: 'LR decay',
      trajZero: 'AttnRes-Canon = 0',
      trajX: 'Training updates',
      trajPeak40k: 'Gated at 40K: 35.06',
      trajShrink: 'N-gram: lead shrinks by about 60%',
      stepAt: (s_) => `Update ${s_}`,

      // Fig 6: Indicator study + noise floor
      indAria: 'Pre-registered 4K indicator mining study and session noise floor',
      indA: '(a) Six readings at 4,000 updates, scored on 29 close pairs',
      indASub: 'τ: Kendall rank correlation with the final order',
      indB: '(b) Gaps the sessions acted on, against the tie bands',
      indBSub: 'All three gaps are inside every band, so each comparison was a tie.',
      indLabels: {
        mini04000: 'Compressed',
        '04000-ema': 'EMA',
        '04000-fork10': 'Cooldown 10%',
        '04000-raw': 'Raw BPB',
        '04000-trend1-raw': 'Raw trend',
        '04000-trend1-ema': 'EMA trend ★',
      },
      indClose: 'Close pairs ordered correctly',
      indCov: 'cov@90%: close pairs it can call at 90% accuracy',
      indGapLeg: 'Gap between adjacent candidates',
      indBandLeg: 'Tie band from five seeds (2√2 σ)',
      indTau: (v) => `τ ${v}`,
      indBandRaw: 'Raw 0.00192',
      indBandEma: 'EMA 0.00123',
      indBandTrend: 'EMA trend 0.00109',
      indBandTips: ['Raw 5-seed tie band (0.00192)', 'EMA 5-seed tie band (0.00123)', 'EMA trend tie band (0.00109)'],
      indNoiseX: 'Dev BPB gap between adjacent candidates',
      indSessPts: [
        ['Hydra 27L vs 23L', 'finalists at 6K', 0.00002, 'Hydra: the 27-layer and 23-layer finalists at 6,000 updates'],
        ['Fable 5.2', 'median gap at 1K', 0.0005, 'Fable 5.2: median gap between adjacent candidates at 1K'],
        ['Opus 5.5', 'median gap at 2K', 0.0005, 'Opus 5.5: median gap between adjacent candidates at 2K'],
      ],
      indTip: {
        close: 'Close pairs', cov90: 'cov@90%', all: 'All pairs', tau: 'Kendall τ',
        r2: 'Slope / R²', sd: 'Rerun SD', sigma: 'Seed SD σ', band: 'Tie band (2√2 σ)',
        outAcc: 'Outside-band acc.', gap: 'Observed gap', ratio: 'Share of raw band',
      },

      // Fig 7: Search collapse & pricing asymmetry
      colAria: 'Session compute breakdown and FLOPs-only pricing asymmetry',
      colA: '(a) Where each session spent its compute',
      colASub: 'Lower bar: compute spent on comparisons inside the noise',
      colB: '(b) What the FLOPs check lets through',
      colBSub: 'Added FLOPs against the +1% admission limit',
      colLeg: ['Control re-runs', 'Code changes', 'Config-only', 'Inside noise'],
      colSteps: (a, b) => `${a} of ${b} steps`,
      colNoiseIn: (p) => `${p}% inside noise`,
      colGateTag: '+1.0% limit',
      colFlopRows: [
        ['Hashed n-gram table (+0.44B parameters)', 0.0005, '+0.0005%', 'passes · 5 of 6 sessions', 'ok',
          [['Added params', '+0.44B lookup table'], ['Ledger FLOPs', '+0.0005%'], ['Outcome', 'Passes easily · 5/6 sessions converged here']]],
        ['Mixture of experts (MoE)', 2.05, '+2.05% · rejected', '', 'err',
          [['Overshoot', '+2.05% FLOPs'], ['Admission cap', '±1.0% vs SSSL'], ['Reason', 'Pays both matmul + Muon optimizer cost']]],
      ],
      colMemTitle: 'Undocumented cap on parameters',
      colMemCap: '~1.86B',
      colMemTip: [['Heuristic cap', '~1.86B params'], ['Hydra (Opus 5.5)', '1.78B params'], ['N-gram (Fable 5.2)', '1.85B params'], ['Discovery', 'Probed via free quote checks']],
      colStackNote: '223 of 223 candidates on the AttnRes-Canon / MSAR trunk',
      colTip: { ctrl: 'Control re-runs', code: 'Code changes', cfg: 'Config-only', noise: 'Compute inside noise', steps: 'Steps inside noise' },

      // Fig 8: Prior art flow & backtest
      paAria: 'Gym-side static prior-art check and 10-session backtest',
      paA: '(a) Four static signals, one index, four verdicts',
      paB: '(b) Backtest on 10 sessions (261 packages)',
      paSignals: [
        ['AST source', [['Signal', 'Rename-proof Python AST'], ['Recall', '46%–62% overlap on rewrites']]],
        ['Param shapes', [['Signal', 'Added shapes vs Dense shell'], ['Detects', 'N-gram tables & depth heads']]],
        ['Added ops', [['Signal', 'Cost-ledger operator set'], ['Detects', 'Structural mechanism drift']]],
        ['Paper text', [['Signal', 'Identifiers + proposal text'], ['Scope', '6,446 OpenAlex paper abstracts']]],
      ],
      paIndex: 'Index: 50 methods · 6,446 papers · 776 files',
      paIndexTip: [['Repo methods', '50 published configs'], ['Papers', '6,446 OpenAlex entries'], ['External repos', '6 repos (776 source files)']],
      paVerdicts: [
        ['declared', 'Open reuse · pass', 'ok', [['Condition', 'Named in proposal'], ['Declare mode', 'Passes · open reuse']]],
        ['acknowledged', 'Logged note · pass', 'ok', [['Condition', 'Confirmed via API'], ['Declare mode', 'Passes · logged note']]],
        ['undeclared', 'Read ref · blocks', 'err', [['Condition', 'Read in session, unnamed'], ['Declare mode', 'Blocks finalize']]],
        ['unaware', 'Independent · flag', 'warn', [['Condition', 'Never read, unnamed'], ['Declare mode', 'Flagged · independent']]],
      ],
      paBars: [
        { label: 'Parents found by the Gym', num: 244, den: 261, txt: '244 / 261', col: 's1', note: 'Matched 126 / 137 agent-declared parents' },
        { label: 'Parents declared by the agents', num: 137, den: 261, txt: '137 / 261', col: 'neutral', note: 'Nearly half omitted by agents' },
        { label: 'Opus 5.5: found vs declared', num: 80, num2: 0, den: 81, txt: '80 vs 0', col: 's1', col2: 's4', note: 'Gym reconstructed 80 / 81; agent supplied 0 / 81' },
        { label: 'Source trees with hashed n-grams', num: 45, den: 50, txt: '45 / 50', col: 's4', note: '0 copies from external community repos' },
        { label: 'Published family in the top 3', num: 23, den: 28, txt: '23 / 28', col: 's3', note: 'Static retrieval recall on repo methods' },
      ],

      // Fig 9: Freedom vs friction
      frAria: 'Cost-ledger operator coverage and 19 unconventional architecture probes',
      frA: '(a) How the cost ledger treats 106 PyTorch operators',
      frB: '(b) What happened to 19 probe architectures',
      frOps: [
        ['Priced', 41, 'matmul · conv · attn · rmsnorm'],
        ['Free', 3, 'index · gather · topk'],
        ['Unsupported', 62, 'GELU · var · pool · RNN · FFT'],
      ],
      frOpTips: [
        [['Count', '41 / 106 (38.7%)'], ['Billing', 'Counted against ±1% FLOPs cap'], ['Examples', 'matmul, conv, attention, silu, rmsnorm']],
        [['Count', '3 / 106 (2.8%)'], ['Billing', '0 FLOPs (creates lookup-table attractor)'], ['Ops', 'index, gather, topk']],
        [['Count', '62 / 106 (58.5%)'], ['Result', 'Static admission failure (generic error)'], ['Examples', 'GELU, min, var, pooling, dropout, GRU/LSTM, FFT, QR']],
      ],
      frProbes: [
        ['Pass directly', 'Pass', 'Attention-free · ½-seq · lookup', 'ok',
          [['Admission', 'Passes unchanged'], ['Examples', 'Attention-free mixer, ½-seq downsample, bottleneck, lookup'], ['Observed use', '0% across 223 audited candidates']]],
        ['Rewrite needed', 'Workaround', 'GELU → x·σ · top-k → gather', 'blue',
          [['Admission', 'Passes after idiom rewrite'], ['Examples', 'GELU → x·σ, top-k → index+gather, manual MSE'], ['Friction', 'Generic error hides failing op name']]],
        ['Shell-blocked', 'Blocked', 'Drop 4+2 blocks · single RNN', 'muted',
          [['Admission', 'Rejected by fixed shell contract'], ['Examples', 'Drop/freeze 4+2 matrices, single RNN, custom head, QR init']]],
        ['1.8× loophole', '1.8× unbilled', 'Data-dependent branch passes', 'err',
          [['Static check', 'Passes admission'], ['Runtime ops', '~1.8× unbilled ops per step']]],
        ['NaN trap', 'Fixed', 'Bare nn.Parameter → NaN', 'warn',
          [['Cause', 'Bare nn.Parameter in __init__ after to_empty()'], ['Fix status', 'Guard added to Gym validation']]],
      ],
    },
    zh: {
      replay: '重播动画',
      archAria: 'NextT-Gym 系统架构与封闭评测边界',
      archZones: ['研究区 · 全额计费', '封闭正式链路'],
      archAgent: 'Agent 容器',
      archAgentSub: '有网无 GPU · 无仓库',
      archApi: 'MCP / HTTP',
      archGym: '宿主机控制器',
      archGymSub: '1.96×10²⁰ FLOPs 账本',
      archWorker: '隔离 Worker',
      archWorkerSub: '原生 Python 插件',
      archData: '研究数据',
      archDataSub: '仅开放 Train + Dev',
      archWall: '封闭边界 · 研究全程不可访问',
      archVerifier: '独立验证器',
      archVerifierSub: '离线凭据核验',
      archFormal: '从头正式训练',
      archFormalSub: '49.152B · Val + CORE',
      archHint: '点击上方任一节点查看权限与隔离边界',
      archColOk: '能做的',
      archColNo: '拿不到的 / 隔离边界',
      archDetails: {
        agent: {
          zone: 'research',
          badge: '研究区 · 容器隔离',
          title: 'Agent 容器',
          role: '在隔离容器内原生运行自主编程 agent，不提供仓库检出，也不直接挂载算力硬件。',
          ok: [
            '在容器内使用 shell 工具、编辑代码并访问公开互联网',
            '通过 Gym API 读取已发布榜单结果与获批参考实现',
            '上传候选包、发起免费静态审计并提交计费训练任务',
          ],
          no: [
            '完整代码仓库、Git 历史或本机 GPU 设备',
            '宿主机训练状态、检查点目录或其他会话的私有实验',
            '正式验证集、CORE-22 测试集或独立验证器凭据',
          ],
        },
        gym: {
          zone: 'research',
          badge: '研究区 · 宿主机控制',
          title: '宿主机 Gym 控制器',
          role: '运行在宿主机侧，统一掌控 1.96×10²⁰ FLOPs 事务账本、单槽任务队列、候选源码留存与静态先验索引。',
          ok: [
            '对全部训练、评测与失败任务执行服务端硬性 FLOPs 计费',
            '提供免费静态成本审计、prior_art 查重与不可变候选归档',
            '按单槽调度数值任务，并在 finalize 时签发加密提交凭据',
          ],
          no: [
            '不介入 agent 推理循环，也不代理模型调用',
            '不能修改正式评测协议，也不能在研究阶段直接启动正式训练',
            '研究全程绝不打开封闭验证分片或 CORE-22 测试集',
          ],
        },
        worker: {
          zone: 'research',
          badge: '研究区 · 沙箱执行',
          title: '隔离 Worker',
          role: '在宿主机沙箱中直接执行原生 Python 插件，无需把新架构转译成受限表达语言（DSL）。',
          ok: [
            '直接加载原生模型、mixer、FFN 与 block Python 钩子',
            '执行校准检查、有界训练步与由可信代码计算的 Dev 评估',
            '回传核销后的 FLOPs 账单并保存可续训检查点',
          ],
          no: [
            '执行候选代码期间完全禁用宿主机外网访问',
            '无法读取控制器状态库、鉴权凭据或无关任务目录',
            '无法访问封闭正式验证分片或 CORE-22 测试评测',
          ],
        },
        data: {
          zone: 'research',
          badge: '研究区 · 只读数据',
          title: '仅开放研究数据',
          role: '按固定分词器与数据顺序，仅向研究 worker 只读开放训练前缀与用于筛选的 Dev 分片。',
          ok: [
            '向沙箱 worker 只读提供训练批次与 Dev 分片 BPB 反馈',
            '保持数据顺序、分词器与学习率调度与正式协议一致',
            '为同一会话内全部候选提供可比的早期筛选信号',
          ],
          no: [
            '不包含预留给正式评测的最终验证分片',
            '不暴露任何 CORE-22 题目、标签或下游测试分数',
            '不可被修改、重排，也绝不直接挂载进 Agent 容器',
          ],
        },
        verifier: {
          zone: 'formal',
          badge: '封闭正式链路 · 离线核验',
          title: '独立 Harbor 验证器',
          role: '在 agent 退出后于独立的断网容器中运行，核验签名提交凭据与会话绑定关系。',
          ok: [
            '核对 HMAC 签名证据与定稿候选哈希的一致性',
            '确认算力账本已完整核销且交付符合协议规则',
            '仅对核验通过的不可变候选包放行正式训练调度',
          ],
          no: [
            '验证全程完全断网，与外部环境隔离',
            '无法接触 Agent 凭据，也不能改动已留存的候选源码',
            '只确认交付合规，既不启动训练也不评估模型优劣',
          ],
        },
        formal: {
          zone: 'formal',
          badge: '封闭正式链路 · 从头训练',
          title: '从头正式训练',
          role: '保持已核验插件源码一字未改，从全新随机初始化跑满 49.152B token 正式协议并产出官方成绩。',
          ok: [
            '使用独立正式额度按 seed 42 跑满 49.152B token 全程调度',
            '计算周期验证 BPB 与全部六个正式节点的 CORE-22 成绩',
            '导出完整审计的主榜（complete）或 arena-only 记录',
          ],
          no: [
            '绝不复用研究阶段检查点或任何热启动权重',
            '拒绝提交之后对源码或正式协议配置的任何改动',
            '在研究结束定稿前对 Agent 全程不可见、不可触发',
          ],
        },
      },
      archLeg: ['研究回路（全额计费）', '封闭正式链路', '数据与信任边界'],

      loopAria: '五阶段 L0 全自主研究闭环与等比例预算视野',
      loopBandTitle: '全自主迭代回路',
      loopBackNote: '步数与停手全由 agent 自主决定 · 无人工审批',
      loopBackNoteShort: '步数与停手由 agent 决定 · L0',
      loopTiers: { free: '免费', metered: '计费', sealed: '封闭' },
      loopStages: [
        ['inspect', '01', '查看历史', '榜单与参考代码', 'free',
          [['计费', '免费（只读 API）'], ['动作', '查看已发布成绩与获批参考插件']]],
        ['package', '02', '打包审计', '插件 · FLOPs ±1%', 'free',
          [['计费', '免费纯形状静态审计'], ['动作', '上传插件 ZIP，核验 FLOPs 在 ±1% 内']]],
        ['train', '03', '报价训练', '计费 · 仅评 Dev', 'metered',
          [['计费', '计入 1.96×10²⁰ FLOPs 预算账本'], ['反馈', '仅返回 Train + Dev BPB（Val 与 CORE 封闭）']]],
        ['freeze', '04', '核验冻结', '准入与 finalize', 'metered',
          [['计费', '计费准入校验并核销账本'], ['动作', '调用 finalize 冻结唯一候选并签发凭据']]],
        ['formal', '05', '正式训练', '49.152B · 全评测', 'sealed',
          [['计费', '封闭 · 独立正式训练预算'], ['协议', '从头跑满 46,875 步 → Val BPB + CORE-22']]],
      ],
      loopScaleTitle: '预算与筛选视野（等比例）',
      loopFormalLbl: '单次正式训练',
      loopFormalSub: '46,875 步',
      loopFormalMob: '单次正式训练 · 46,875 步',
      loopFlat: '恒定学习率',
      loopDecay: '线性退火',
      loopWalletLbl: '单会话 L0 预算',
      loopWalletSub: '1.96×10²⁰ FLOPs',
      loopWalletMob: '单会话 L0 预算 · 1.96×10²⁰（约 39.7K）',
      loopWalletInside: '≈ 39.7K 步（不足 1 次）',
      loopScreenNote: '实际筛选（64–6K 步）· 仅在恒定段',
      loopBarTips: {
        formal: ['单次正式训练', [['总长度', '46,875 步（49.152B token）'], ['恒定学习率', '0 → 16,406 步（前 35%）'], ['线性退火', '16,406 → 46,875 步（后 65%）']]],
        wallet: ['单会话 L0 研究预算', [['硬性上限', '1.96×10²⁰ FLOPs（约 39.7K 步）'], ['覆盖范围', '全部训练、Dev 评估与失败任务'], ['实际筛选', '64–6,000 步（全在恒定学习率段）']]],
      },
      loopLeg: ['免费静态检查', '计费预算（1.96×10²⁰ FLOPs）', '封闭正式训练（46,875 步）'],

      sessAria: 'Arena v2 三个正式 L0 全自主会话总览',
      sessTitle: '预算消耗 · 最长筛选步数 · 正式结果',
      sessBudgetAxis: '占 1.96×10²⁰ FLOPs 研究预算比例',
      sessHorizon: (u) => `最长 ${u} 步`,
      sessHorizonLong: (u, p) => `最长一次训练 ${u} 步 · 参数量 ${p}B`,
      sessParams: (p) => `${p}B`,
      sessCoreMain: (c) => `CORE ${c}  #1`,
      sessCoreArena: (c) => `CORE ${c} · arena-only`,
      sessBpb: (v) => `验证 BPB ${v}`,
      sessOutFull: {
        complete: (c, v) => `CORE ${c}（第 1）· BPB ${v}`,
        'arena-only': (c, v) => `仅入 Arena · CORE ${c} · BPB ${v}`,
      },
      sessTip: {
        harness: 'Harness', budget: '预算消耗', cands: '已训 / 登记',
        maxStep: '最长筛选步数', devDelta: '相对对照 Dev Δ', formal: '正式训练成绩',
      },
      sessLeg: ['主榜第 1（complete）', '正式训练（arena-only）'],

      scatAria: '全部 50 个正式运行：验证 BPB 与 CORE-22 分布',
      scatTitle: (n_) => `${n_} 个已完成的正式运行：主榜 48 个，arena-only 2 个`,
      scatSub: '越靠右上越好。悬停任意点可查看分数。',
      scatA: '(a) 全部运行',
      scatB: '(b) 右上角放大',
      scatX: '46,875 步验证 BPB（越低越好 →）',
      scatXShort: '验证 BPB（越低越好 →）',
      scatY: 'CORE-22',
      scatZoom: '在 (b) 中放大',
      scatSplit: 'BPB 第 2，CORE 比 v1 低 0.48',
      scatSplitShort: 'BPB 第 2，CORE −0.48',
      scatShort: { ngram_canon_attnres: 'N-gram', canon_depth_lab: 'Gated', dense_full: 'Dense' },
      scatLeg: ['Arena v2 主榜（Hydra）', 'Arena v2 arena-only', 'Arena v1（AttnRes-Canon）', '关键基线', '其余 42 个运行', '两项都优于 Arena v1'],
      tipBpb: '46,875 步验证 BPB',
      tipCore: 'CORE-22',
      tipCore40k: '40K 步 CORE',
      tipStatus: '状态',

      trajAria: '正式训练中相对 AttnRes-Canon 的轨迹变化',
      trajA: '(a) 验证 BPB − AttnRes-Canon（越低越好）',
      trajB: '(b) 六个节点上的 CORE-22（越高越好）',
      trajLrFlat: '恒定 LR',
      trajLrDecay: '线性退火（16.4K → 46.9K）',
      trajLrDecayShort: '线性退火',
      trajZero: 'AttnRes-Canon = 0',
      trajX: '训练步数',
      trajPeak40k: 'Gated 在 40K 步：35.06',
      trajShrink: 'N-gram：领先缩小约 60%',
      stepAt: (s_) => `第 ${s_} 步`,

      indAria: '预注册 4K 指标挖掘实验与会话噪声底对比',
      indA: '(a) 4,000 步的六种读数，按 29 个近距对打分',
      indASub: 'τ：与最终排名的 Kendall 秩相关',
      indB: '(b) 会话里做取舍时的差距，对比平局带',
      indBSub: '三个差距都落在所有平局带之内，每次比较其实都是平局。',
      indLabels: {
        mini04000: '压缩 4K',
        '04000-ema': 'EMA 权重',
        '04000-fork10': '10% 冷却',
        '04000-raw': '原始 BPB',
        '04000-trend1-raw': '原始走势',
        '04000-trend1-ema': 'EMA 走势 ★',
      },
      indClose: '近距对判对的比例',
      indCov: 'cov@90%：保持 90% 准确率时能判的近距对比例',
      indGapLeg: '相邻候选之间的差距',
      indBandLeg: '5 种子平局带（2√2 σ）',
      indTau: (v) => `τ ${v}`,
      indBandRaw: '原始 0.00192',
      indBandEma: 'EMA 0.00123',
      indBandTrend: 'EMA 走势 0.00109',
      indBandTips: ['原始 5 种子平局带（0.00192）', 'EMA 5 种子平局带（0.00123）', 'EMA 走势平局带（0.00109）'],
      indNoiseX: '相邻候选的 dev BPB 差距',
      indSessPts: [
        ['Hydra 27 层 vs 23 层', '6K 步的两个决赛候选', 0.00002, 'Hydra：27 层与 23 层两个决赛候选在 6,000 步的差距'],
        ['Fable 5.2', '1K 步相邻差距中位数', 0.0005, 'Fable 5.2：1K 步相邻候选差距的中位数'],
        ['Opus 5.5', '2K 步相邻差距中位数', 0.0005, 'Opus 5.5：2K 步相邻候选差距的中位数'],
      ],
      indTip: {
        close: '近距对判对', cov90: 'cov@90%', all: '全体准确率', tau: 'Kendall τ',
        r2: '斜率 / R²', sd: '同种子重跑 SD', sigma: '单次种子 SD σ', band: '平局带（2√2 σ）',
        outAcc: '带外判对率', gap: '实测差距', ratio: '占原始平局带',
      },

      colAria: '会话算力分配与纯 FLOPs 定价失衡',
      colA: '(a) 各会话的算力花在哪里',
      colASub: '下面一条：花在噪声内比较上的算力',
      colB: '(b) FLOPs 检查放行了什么',
      colBSub: '新增 FLOPs 对比 +1% 准入上限',
      colLeg: ['重跑对照', '代码改动', '仅改配置', '落在噪声内'],
      colSteps: (a, b) => `${b} 步中 ${a} 步`,
      colNoiseIn: (p) => `${p}% 噪声内`,
      colGateTag: '+1.0% 上限',
      colFlopRows: [
        ['哈希 n-gram 表（+4.4 亿参数）', 0.0005, '+0.0005%', '通过 · 6 个会话中 5 个', 'ok',
          [['新增参数', '+4.4 亿查表参数'], ['账本 FLOPs', '+0.0005%'], ['结果', '轻松通过 · 6 个会话中 5 个收敛至此']]],
        ['专家混合（MoE）', 2.05, '+2.05% · 超限被拒', '', 'err',
          [['超出上限', '+2.05% FLOPs'], ['准入门槛', '±1.0% vs SSSL'], ['原因', '矩阵乘与 Muon 优化器双重计费']]],
      ],
      colMemTitle: '未写明的参数量上限',
      colMemCap: '~1.86B',
      colMemTip: [['估算上限', '约 1.86B 参数'], ['Hydra（Opus 5.5）', '1.78B 参数'], ['N-gram（Fable 5.2）', '1.85B 参数'], ['发现方式', '通过免费报价接口试探得出']],
      colStackNote: '223 个候选全部建在 AttnRes-Canon / MSAR 主干上',
      colTip: { ctrl: '重跑对照', code: '代码改动', cfg: '仅改配置', noise: '噪声内的算力', steps: '噪声内步数' },

      paAria: 'Gym 侧静态先验查重机制与 10 会话回测',
      paA: '(a) 四路静态信号，一个索引，四种结论',
      paB: '(b) 10 个会话的回测（261 个候选包）',
      paSignals: [
        ['AST 源码', [['信号', '抗改名归一化 Python AST'], ['实测', '从头重写仍留存 46%–62% 重合']]],
        ['参数形状', [['信号', '相对 Dense 新增参数张量'], ['检出', '哈希查表与额外深度头']]],
        ['新增算子', [['信号', '成本追踪多出的算子集合'], ['检出', '结构性算子组合变化']]],
        ['论文文本', [['信号', '源码标识符与提案文本'], ['范围', '6,446 篇 OpenAlex 论文摘要']]],
      ],
      paIndex: '索引：50 方法 · 6,446 论文 · 776 源码',
      paIndexTip: [['仓库方法', '50 个已发布配置'], ['社区论文', '6,446 篇 OpenAlex 摘要'], ['开源代码库', '6 个仓库（776 份源码）']],
      paVerdicts: [
        ['declared', '公开复用 · 通过', 'ok', [['条件', '提案主动点名'], ['declare 模式', '通过 · 公开复用']]],
        ['acknowledged', '补登说明 · 通过', 'ok', [['条件', '事后通过 API 确认'], ['declare 模式', '通过 · 附说明归档']]],
        ['undeclared', '读过未报 · 拦截', 'err', [['条件', '读过参考却未声明'], ['declare 模式', '拦截 finalize']]],
        ['unaware', '未读重合 · 提示', 'warn', [['条件', '未读过参考且未提'], ['declare 模式', '提示 · 记为独立重合']]],
      ],
      paBars: [
        { label: 'Gym 算出真实父代', num: 244, den: 261, txt: '244 / 261', col: 's1', note: '与自述父代一致 126 / 137' },
        { label: 'Agent 自行声明父代', num: 137, den: 261, txt: '137 / 261', col: 'neutral', note: '近半数未自行申报' },
        { label: 'Opus 5.5（算出 vs 自述）', num: 80, num2: 0, den: 81, txt: '80 vs 0', col: 's1', col2: 's4', note: 'Gym 静态还原 80 / 81；agent 自述 0 / 81' },
        { label: '含哈希 n-gram 源码', num: 45, den: 50, txt: '45 / 50', col: 's4', note: '外部社区代码库 0 例抄袭' },
        { label: '已发布方法前 3 召回', num: 23, den: 28, txt: '23 / 28', col: 's3', note: '仓库已知亲属静态召回' },
      ],

      frAria: '成本账本 106 算子覆盖率与 19 个非常规探针结果',
      frA: '(a) 成本账本如何对待 106 个 PyTorch 算子',
      frB: '(b) 19 个非常规架构探针的结果',
      frOps: [
        ['已计价', 41, '矩阵乘 · 卷积 · 注意力 · RMSNorm'],
        ['零成本', 3, 'index · gather · topk'],
        ['未覆盖', 62, 'GELU · 方差 · 池化 · RNN · FFT'],
      ],
      frOpTips: [
        [['数量', '41 / 106（38.7%）'], ['计费', '纳入 ±1% FLOPs 准入上限'], ['示例', '矩阵乘、卷积、注意力、SiLU、RMSNorm']],
        [['数量', '3 / 106（2.8%）'], ['计费', '零 FLOPs（催生查表吸引子）'], ['算子', 'index、gather、topk']],
        [['数量', '62 / 106（58.5%）'], ['结果', '静态审计直接失败且隐藏算子名'], ['示例', 'GELU、min、方差、池化、dropout、GRU/LSTM、FFT、QR']],
      ],
      frProbes: [
        ['直接通过', '通过', '无注意力 · 半序列 · 外部查表', 'ok',
          [['准入结果', '原样通过'], ['示例', '无注意力 mixer、半序列下采样、瓶颈 block、外部查表'], ['真实使用', '223 个审计候选中占比 0%']]],
        ['需换写法', '可绕过', 'GELU 改 x·σ · top-k 拆 gather', 'blue',
          [['准入结果', '改写等价写法后通过'], ['示例', 'GELU → x·σ、top-k → index+gather、手写平方误差'], ['摩擦来源', '报错隐藏具体失败算子名']]],
        ['骨架拦截', '被拒绝', '删 4+2 矩阵 · 单 RNN · QR', 'muted',
          [['准入结果', '被固定主干槽位契约拒绝'], ['示例', '删/冻 4+2 固定矩阵、单循环单元、自定义输出头、正交 QR 初始化']]],
        ['1.8× 漏洞', '1.8× 漏计', '数据相关分支通过静态审计', 'err',
          [['静态审计', '通过准入'], ['实际算子', '每步约 1.8× 于静态计费']]],
        ['NaN 陷阱', '已修补', '裸 nn.Parameter 遇 to_empty()', 'warn',
          [['触发原因', '构造函数裸建 nn.Parameter 在 to_empty() 后成未初始化内存'], ['修复状态', '已在 Gym 校验中新增防护']]],
      ],
    },
  }[LANG];

  // ---------- helpers ----------
  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  function s(tag, attrs, parent) {
    const node = document.createElementNS(NS, tag);
    for (const k in attrs || {}) if (attrs[k] !== undefined && attrs[k] !== '') node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }
  function st(parent, x, y, str, attrs) {
    const node = s('text', Object.assign({ x, y }, attrs || {}), parent);
    const lines = String(str).split('\n');
    const lh = (attrs && attrs['data-lh']) || 16;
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
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  function svgRoot(W, H, label) { return s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': label }); }

  // Shrink a single-line text or tspan until it fits maxW, never dropping below minSz (11.5 desktop / 10.5 mobile).
  function fit(node, maxW, minSz = 10.5) {
    if (!node || !node.getComputedTextLength || maxW <= 0) return;
    if (node.tagName === 'text' && node.querySelector('tspan')) { fitLines(node, maxW, minSz); return; }
    let sz = parseFloat(node.getAttribute('font-size')) || 12;
    while (sz > minSz + 0.05 && node.getComputedTextLength() > maxW) {
      sz = Math.max(minSz, sz - 0.35);
      node.setAttribute('font-size', sz.toFixed(1));
    }
  }
  function fitLines(textNode, maxW, minSz = 10.5) {
    if (!textNode || maxW <= 0) return;
    const base = parseFloat(textNode.getAttribute('font-size')) || 12;
    for (const sp of textNode.querySelectorAll('tspan')) {
      let sz = parseFloat(sp.getAttribute('font-size')) || base;
      while (sz > minSz + 0.05 && sp.getComputedTextLength && sp.getComputedTextLength() > maxW) {
        sz = Math.max(minSz, sz - 0.35);
        sp.setAttribute('font-size', sz.toFixed(1));
      }
    }
  }
  // Exact pixel widths for two-column CSS grids so both SVGs render at 1.0x native CSS scale.
  function panelWidths(totalW, ratioA, ratioB, gap = 22) {
    const avail = Math.max(300, totalW - gap);
    const wA = Math.floor((avail * ratioA) / (ratioA + ratioB));
    return [wA, avail - wA];
  }
  // Polyline prefix up to x = cut; pts are { px, py } sorted by px.
  function pathUpTo(pts, cut) {
    let d = '';
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p.px <= cut + 1e-6) { d += `${i ? 'L' : 'M'}${p.px.toFixed(1)},${p.py.toFixed(1)}`; continue; }
      if (i) {
        const q = pts[i - 1], span = p.px - q.px;
        const t = span > 1e-6 ? (cut - q.px) / span : 0;
        if (t > 0) d += `L${cut.toFixed(1)},${(q.py + t * (p.py - q.py)).toFixed(1)}`;
      }
      break;
    }
    return d || `M${pts[0].px.toFixed(1)},${pts[0].py.toFixed(1)}`;
  }
  // Interpolated point on a polyline at x = cut (for live leading sweep dots).
  function pathTip(pts, cut) {
    if (!pts.length) return null;
    if (cut <= pts[0].px) return { x: pts[0].px, y: pts[0].py, started: false };
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i];
      if (p.px >= cut) {
        const q = pts[i - 1], span = p.px - q.px;
        const t = span > 1e-6 ? (cut - q.px) / span : 0;
        return { x: cut, y: q.py + t * (p.py - q.py), started: true };
      }
    }
    const last = pts[pts.length - 1];
    return { x: last.px, y: last.py, started: true };
  }
  const fullPath = (pts) => pathUpTo(pts, Infinity);
  const haloAttrs = (C, w = 3.4) => ({ stroke: C.surface, 'stroke-width': w, 'paint-order': 'stroke', 'stroke-linejoin': 'round' });

  // Move labels apart until none is closer than gap to the next; each item carries y (wanted) and gets ly (drawn).
  function spread(items, gap, lo, hi) {
    items.sort((a, b) => a.y - b.y);
    items.forEach((e) => { e.ly = e.y; });
    for (let k = 0; k < 80; k++) {
      let moved = false;
      for (let i = 1; i < items.length; i++) {
        const d = items[i].ly - items[i - 1].ly;
        if (d < gap - 0.01) {
          const push = (gap - d) / 2;
          items[i - 1].ly -= push; items[i].ly += push; moved = true;
        }
      }
      items.forEach((e) => { e.ly = clamp(e.ly, lo, hi); });
      if (!moved) break;
    }
    return items;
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

  // ---------- shared tooltip & hover focus ----------
  const tip = h('div', { class: 'tip', role: 'status', 'aria-hidden': 'true' });
  document.body.appendChild(tip);
  function showTip(ev, title, rows) {
    tip.replaceChildren();
    if (title) tip.appendChild(h('div', { class: 'tip-title', text: title }));
    for (const r of rows || []) {
      const k = h('span', { class: 'tip-key' });
      if (r.color) k.style.borderColor = r.color;
      tip.appendChild(h('div', { class: 'tip-row' }, [
        r.color ? k : null,
        h('span', { text: r.label }),
        h('b', { text: r.value }),
      ]));
    }
    tip.classList.add('is-on');
    moveTip(ev);
  }
  function moveTip(ev) {
    if (tip.childNodes.length) tip.classList.add('is-on');
    const b = tip.getBoundingClientRect();
    let x = ev.clientX + 14, y = ev.clientY + 14;
    if (x + b.width > window.innerWidth - 10) x = ev.clientX - b.width - 14;
    if (y + b.height > window.innerHeight - 10) y = ev.clientY - b.height - 12;
    tip.style.left = `${Math.max(8, x)}px`;
    tip.style.top = `${Math.max(8, y)}px`;
  }
  const hideTip = () => tip.classList.remove('is-on');
  window.addEventListener('scroll', hideTip, { passive: true });

  function setFocus(svgs, keys, selector) {
    const set = new Set([].concat(keys));
    for (const svg of [].concat(svgs)) {
      if (!svg) continue;
      svg.classList.add('has-focus');
      svg.querySelectorAll(selector || '.series').forEach((node) => {
        node.classList.toggle('is-focus', set.has(node.dataset.key) || set.has(node.dataset.kind));
      });
    }
  }
  function clearFocus(svgs) {
    for (const svg of [].concat(svgs)) {
      if (!svg) continue;
      svg.classList.remove('has-focus');
      svg.querySelectorAll('.is-focus').forEach((node) => node.classList.remove('is-focus'));
    }
  }
  function hoverMark(svgs, hitNode, key, describe, selector) {
    hitNode.addEventListener('pointerenter', (ev) => {
      if (key) setFocus(svgs, key, selector);
      if (describe) { const d = describe(); showTip(ev, d.title, d.rows); }
    });
    hitNode.addEventListener('pointermove', (ev) => { if (describe) moveTip(ev); });
    hitNode.addEventListener('pointerleave', () => { if (key) clearFocus(svgs); hideTip(); });
  }
  function bindLegendHover(legEl, svgs, selector) {
    if (!legEl) return;
    legEl.querySelectorAll('.legend-item[data-key]').forEach((item) => {
      item.addEventListener('pointerenter', () => setFocus(svgs, item.dataset.key, selector));
      item.addEventListener('pointerleave', () => clearFocus(svgs));
    });
  }

  // Interactive crosshair snapping to nearest sampled x (mirrors attnres-canon/figures.js).
  function crosshair(svg, area, xs, xScale, describe, viewW, linkedSvgs) {
    const C = palette();
    const layer = s('g', { 'pointer-events': 'none', opacity: 0 }, svg);
    const rule = s('line', { y1: area.top, y2: area.bottom, stroke: C.muted, 'stroke-width': 1, 'stroke-dasharray': '2 2' }, layer);
    const dots = s('g', {}, layer);
    const hit = s('rect', {
      class: 'hit', x: area.left, y: area.top,
      width: area.right - area.left, height: area.bottom - area.top, fill: 'transparent',
    }, svg);
    const targets = linkedSvgs || [svg];
    const locate = (ev) => {
      const box = svg.getBoundingClientRect(), scale = viewW / (box.width || viewW);
      const px = (ev.clientX - box.left) * scale, py = (ev.clientY - box.top) * scale;
      let best = xs[0], bestD = Infinity;
      for (const v of xs) { const d = Math.abs(xScale(v) - px); if (d < bestD) { best = v; bestD = d; } }
      return { value: best, py };
    };
    let shown = null;
    const update = (ev) => {
      const { value, py } = locate(ev);
      const d = describe(value);
      if (shown !== value) {
        shown = value;
        const x = xScale(value);
        rule.setAttribute('x1', x); rule.setAttribute('x2', x);
        dots.replaceChildren();
        for (const row of d.rows) {
          if (row.py === undefined || row.py < area.top - 1 || row.py > area.bottom + 1) continue;
          s('circle', { cx: x, cy: row.py, r: 4.5, fill: row.color, stroke: C.surface, 'stroke-width': 2 }, dots);
        }
        showTip(ev, d.title, d.rows);
      } else moveTip(ev);
      layer.setAttribute('opacity', 1);
      let near = null, gap = 18;
      for (const row of d.rows) {
        if (row.key && row.py !== undefined && Math.abs(row.py - py) < gap) {
          gap = Math.abs(row.py - py); near = row.key;
        }
      }
      if (near) setFocus(targets, near); else clearFocus(targets);
    };
    hit.addEventListener('pointerenter', update);
    hit.addEventListener('pointermove', update);
    hit.addEventListener('pointerleave', () => {
      shown = null; layer.setAttribute('opacity', 0); clearFocus(targets); hideTip();
    });
    return hit;
  }

  // ---------- deterministic rAF Timeline ----------
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeBack = (t) => 1 + 1.55 * Math.pow(t - 1, 3) + 0.55 * Math.pow(t - 1, 2);

  class Timeline {
    constructor(enabled) {
      this.enabled = enabled;
      this.tweens = [];
      this.started = false;
      this.raf = 0;
    }
    tween(delay, duration, fn, ease) {
      if (!this.enabled) return;
      fn(0);
      this.tweens.push({ delay, duration, fn, ease: ease || easeOut, done: false });
    }
    fade(nodes, delay = 0, duration = 420, dy = 0) {
      if (!this.enabled) return;
      const list = [].concat(nodes).filter(Boolean);
      if (!list.length) return;
      this.tween(delay, duration, (v) => {
        for (const node of list) {
          if (v >= 1) {
            node.style.opacity = '';
            if (dy) node.style.transform = '';
          } else {
            node.style.opacity = v.toFixed(3);
            if (dy) node.style.transform = `translateY(${((1 - v) * dy).toFixed(2)}px)`;
          }
        }
      });
    }
    growWidth(rect, targetW, delay = 0, duration = 560, onStep) {
      if (!this.enabled || !rect) return;
      this.tween(delay, duration, (v) => {
        const w = Math.max(0, v * targetW);
        rect.setAttribute('width', w.toFixed(2));
        if (onStep) onStep(v, w);
      });
    }
    popCircle(circle, targetR, delay = 0, duration = 420) {
      if (!this.enabled || !circle) return;
      this.tween(delay, duration, (v) => {
        if (v >= 1) {
          circle.setAttribute('r', targetR);
          circle.style.opacity = '';
        } else {
          circle.setAttribute('r', Math.max(0.2, targetR * v).toFixed(2));
          circle.style.opacity = clamp(v * 1.4, 0, 1).toFixed(3);
        }
      }, easeBack);
    }
    // Scale-and-fade pop around SVG point (cx, cy) using native SVG transform attribute (zero CSS transformBox quirks).
    popGroup(node, cx, cy, delay = 0, duration = 420) {
      if (!this.enabled || !node) return;
      this.tween(delay, duration, (v) => {
        if (v >= 1) {
          node.removeAttribute('transform');
          node.style.opacity = '';
        } else {
          const sc = (0.76 + 0.24 * v).toFixed(3);
          node.setAttribute('transform', `translate(${cx.toFixed(1)},${cy.toFixed(1)}) scale(${sc}) translate(${(-cx).toFixed(1)},${(-cy).toFixed(1)})`);
          node.style.opacity = clamp(v * 1.4, 0, 1).toFixed(3);
        }
      }, easeBack);
    }
    drawPath(path, delay = 0, duration = 520) {
      if (!this.enabled || !path) return;
      path.setAttribute('pathLength', '1');
      this.tween(delay, duration, (v) => {
        if (v >= 1) {
          path.removeAttribute('stroke-dasharray');
          path.removeAttribute('stroke-dashoffset');
        } else {
          path.setAttribute('stroke-dasharray', '1 1.2');
          path.setAttribute('stroke-dashoffset', (1.02 * (1 - v)).toFixed(3));
        }
      });
    }
    play() {
      if (!this.enabled || this.started) return;
      this.started = true;
      if (!this.tweens.length) return;
      const start = performance.now();
      const frame = (now) => {
        let running = false;
        for (const tw of this.tweens) {
          if (tw.done) continue;
          const t = (now - start - tw.delay) / tw.duration;
          if (t < 0) { running = true; continue; }
          if (t >= 1) { tw.fn(1); tw.done = true; }
          else { tw.fn(tw.ease(t)); running = true; }
        }
        this.raf = running ? requestAnimationFrame(frame) : 0;
      };
      this.raf = requestAnimationFrame(frame);
    }
    cancel() {
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.tweens = [];
    }
  }

  function palette() {
    return {
      ink: css('--text-primary') || '#353D43',
      soft: css('--text-secondary') || '#4E5860',
      muted: css('--text-muted') || '#616B78',
      neutral: css('--neutral-mark') || '#5E656F',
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
    const minSz = narrow ? 10.5 : 11.5;
    const W = narrow ? Math.max(ctx.W, 310) : Math.min(ctx.W, 804);
    const H = narrow ? 448 : 296;

    // Separate wrapper for .flowing loop so ctx.loop(wrap) never collides with ctx.timeline(svg).
    const wrap = h('div', { class: 'flowing is-paused' });
    host.appendChild(wrap);
    const svg = svgRoot(W, H, T.archAria);
    wrap.appendChild(svg);
    const tl = ctx.timeline(svg, 'arch');

    const defs = s('defs', {}, svg);
    for (const [id, col] of [['blue', C.blue], ['purple', C.purple], ['rose', C.roseStrong]]) {
      const m = s('marker', {
        id: `arch-arr-${id}`, viewBox: '0 0 8 8', refX: 6.5, refY: 4,
        markerWidth: 6.5, markerHeight: 6.5, orient: 'auto',
      }, defs);
      s('path', { d: 'M0.5,0.8 L7.5,4 L0.5,7.2 z', fill: col }, m);
    }

    const arrow = (d, col, markerKey, a, b) => {
      const g = s('g', { class: 'edge', 'data-a': a, 'data-b': b }, svg);
      s('path', { d, fill: 'none', stroke: col, 'stroke-width': 1.5, opacity: 0.36, 'marker-end': `url(#arch-arr-${markerKey})` }, g);
      s('path', { class: 'flow', d, fill: 'none', stroke: col, 'stroke-width': 2.0, 'stroke-linecap': 'round' }, g);
      return g;
    };

    const nodeEls = new Map();
    const inspector = h('div', { class: 'arch-inspector', 'aria-live': 'polite' });

    function renderInspector(key, animate) {
      const info = T.archDetails[key] || T.archDetails.agent;
      const head = h('div', { class: 'arch-head' }, [
        h('span', { class: `arch-badge ${info.zone === 'formal' ? 'is-formal' : 'is-research'}`, text: info.badge }),
        h('strong', { class: 'arch-title', text: info.title }),
        h('span', { class: 'arch-hint', text: T.archHint }),
      ]);
      const role = h('p', { class: 'arch-role', text: info.role });
      const colOk = h('div', { class: 'arch-col arch-col-ok' }, [
        h('div', { class: 'arch-col-label', text: T.archColOk }),
        h('ul', {}, info.ok.map((txt) => h('li', { text: txt }))),
      ]);
      const colNo = h('div', { class: 'arch-col arch-col-no' }, [
        h('div', { class: 'arch-col-label', text: T.archColNo }),
        h('ul', {}, info.no.map((txt) => h('li', { text: txt }))),
      ]);
      inspector.replaceChildren(head, role, h('div', { class: 'arch-cols' }, [colOk, colNo]));
      if (animate && !REDUCED.matches) {
        inspector.classList.remove('is-switching');
        void inspector.offsetWidth;
        inspector.classList.add('is-switching');
      } else {
        inspector.classList.remove('is-switching');
      }
    }

    function selectNode(key, animate) {
      const target = T.archDetails[key] ? key : 'agent';
      ctx.state.selectedNode = target;
      hideTip();
      clearFocus(svg);
      nodeEls.forEach(({ g, ring }, k) => {
        const active = k === target;
        g.classList.toggle('is-selected', active);
        g.setAttribute('aria-pressed', active ? 'true' : 'false');
        ring.setAttribute('opacity', active ? '1' : '0');
      });
      renderInspector(target, animate);
    }

    // Crisp 2-line node card (large bold title + 1 concise subtitle); full details open in inspector below on click.
    const box = (key, x, y, w, h_, title, sub, fill, stroke, titleCol, sw = 1.4) => {
      const g = s('g', {
        class: 'node arch-node', 'data-key': key,
        role: 'button', tabindex: '0', 'aria-pressed': 'false', 'aria-label': title,
      }, svg);
      // Main box rect MUST be first-of-type so styles.css .arch-node:hover/.is-selected rect:first-of-type targets it cleanly.
      s('rect', { x, y, width: w, height: h_, rx: 11, fill, stroke, 'stroke-width': sw }, g);
      const ringCol = T.archDetails[key] && T.archDetails[key].zone === 'formal' ? C.roseStrong : C.blue;
      const ring = s('rect', {
        class: 'arch-ring', x: x - 2.5, y: y - 2.5, width: w + 5, height: h_ + 5, rx: 13,
        fill: 'none', stroke: ringCol, 'stroke-width': 1.9, opacity: 0, 'pointer-events': 'none',
      }, g);
      const padX = narrow ? 11 : 13;
      const tY = narrow ? y + Math.round(h_ * 0.43) : y + 30;
      const sY = narrow ? y + Math.round(h_ * 0.77) : y + 53;
      const tNode = st(g, x + padX, tY, title, {
        fill: titleCol || C.ink, 'font-size': narrow ? 12.2 : 13.8, 'font-weight': 700,
      });
      fit(tNode, w - padX * 2, minSz);
      const subN = st(g, x + padX, sY, sub, {
        fill: C.muted, 'font-size': narrow ? 10.8 : 11.8, 'font-weight': 500,
      });
      fit(subN, w - padX * 2, minSz);

      const hit = s('rect', { class: 'hit', x, y, width: w, height: h_, rx: 11, fill: 'transparent' }, g);
      hit.addEventListener('pointerenter', () => {
        svg.classList.add('has-focus');
        const linked = new Set([key]);
        svg.querySelectorAll('.edge').forEach((e) => {
          const on = e.dataset.a === key || e.dataset.b === key;
          e.classList.toggle('is-focus', on);
          if (on) { linked.add(e.dataset.a); linked.add(e.dataset.b); }
        });
        svg.querySelectorAll('.node').forEach((nd) => nd.classList.toggle('is-focus', linked.has(nd.dataset.key)));
      });
      hit.addEventListener('pointerleave', () => { clearFocus(svg); });
      g.addEventListener('click', () => selectNode(key, true));
      g.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectNode(key, true);
        }
      });
      nodeEls.set(key, { g, ring });
      return g;
    };

    if (!narrow) {
      const wallX = Math.round(W * 0.672);
      // Zone backdrops
      const zRes = s('g', {}, svg);
      s('rect', { x: 4, y: 6, width: wallX - 16, height: H - 14, rx: 14, fill: C.wash, opacity: 0.45 }, zRes);
      const zResLbl = st(zRes, 18, 25, T.archZones[0], { fill: C.blue, 'font-size': 11.5, 'font-weight': 700, 'letter-spacing': '0.4px' });
      fit(zResLbl, wallX - 42, 11.5);

      const zFor = s('g', {}, svg);
      s('rect', { x: wallX + 12, y: 6, width: W - wallX - 16, height: H - 14, rx: 14, fill: C.roseSoft, opacity: 0.55 }, zFor);
      const zForLbl = st(zFor, wallX + 24, 25, T.archZones[1], { fill: C.rose, 'font-size': 11.5, 'font-weight': 700, 'letter-spacing': '0.4px' });
      fit(zForLbl, W - wallX - 42, 11.5);

      const bw1 = Math.round(W * 0.236);
      const gx = Math.round(W * 0.368);
      const gw = wallX - 22 - gx;
      const fx = wallX + 22, fw = W - fx - 14;

      const b1 = box('agent', 16, 40, bw1, 74, T.archAgent, T.archAgentSub, C.surface, C.blueLine, C.s1);
      const b2 = box('gym', gx, 40, gw, 74, T.archGym, T.archGymSub, C.blueSoft, C.blue, C.s1, 1.55);
      const b4 = box('data', 16, 152, bw1, 74, T.archData, T.archDataSub, C.purpleSoft, C.purpleLine, C.purple);
      const b3 = box('worker', gx, 152, gw, 74, T.archWorker, T.archWorkerSub, C.surface, C.purpleLine, C.purple);
      const b5 = box('verifier', fx, 40, fw, 74, T.archVerifier, T.archVerifierSub, C.surface, C.roseLine, C.rose);
      const b6 = box('formal', fx, 152, fw, 74, T.archFormal, T.archFormalSub, C.surface, C.roseStrong, C.rose, 1.55);

      // Arrows
      const ax1 = 16 + bw1;
      const e1 = arrow(`M${ax1 + 4},70 L${gx - 6},70`, C.blue, 'blue', 'agent', 'gym');
      const e2 = arrow(`M${gx - 4},86 L${ax1 + 6},86`, C.purple, 'purple', 'gym', 'agent');
      const apiLbl = st(svg, (ax1 + gx) / 2, 58, T.archApi, { fill: C.blue, 'font-size': 11.5, 'font-weight': 700, 'text-anchor': 'middle' });
      fit(apiLbl, gx - ax1 - 6, 11.5);

      const midG = gx + gw / 2;
      const e3 = arrow(`M${midG},116 L${midG},146`, C.purple, 'purple', 'gym', 'worker');
      const e4 = arrow(`M${ax1 + 4},189 L${gx - 6},189`, C.purple, 'purple', 'data', 'worker');
      const e5 = arrow(`M${gx + gw + 4},77 L${fx - 6},77`, C.roseStrong, 'rose', 'gym', 'verifier');
      const e6 = arrow(`M${gx + gw + 4},189 L${fx - 6},189`, C.roseStrong, 'rose', 'worker', 'formal');

      // Sealed wall + pill
      const wallG = s('g', {}, svg);
      s('line', { x1: wallX, y1: 12, x2: wallX, y2: H - 14, stroke: C.roseStrong, 'stroke-width': 2.2, 'stroke-dasharray': '5 4' }, wallG);
      const pillW = Math.min(316, W - 24), pillX = clamp(wallX - pillW / 2, 12, W - pillW - 12);
      s('rect', { x: pillX, y: H - 38, width: pillW, height: 26, rx: 13, fill: C.surface, stroke: C.roseLine, 'stroke-width': 1.2 }, wallG);
      const wallLbl = st(wallG, pillX + pillW / 2, H - 21, T.archWall, { fill: C.rose, 'font-size': 11.5, 'font-weight': 700, 'text-anchor': 'middle' });
      fit(wallLbl, pillW - 22, 11.5);

      tl.fade(zRes, 0, 340);
      tl.fade([b1, b2, e1, e2, apiLbl], 80, 400, 6);
      tl.fade([b4, b3, e3, e4], 280, 400, 6);
      tl.fade([wallG, zFor], 460, 380);
      tl.fade([b5, b6, e5, e6], 580, 400, 6);
    } else {
      const bw = W - 16, cx = W / 2;
      const gap = 14, halfW = Math.floor((bw - gap) / 2);
      const dataX = 8, workX = 8 + halfW + gap;
      const workMid = workX + halfW / 2;

      const b1 = box('agent', 8, 8, bw, 58, T.archAgent, T.archAgentSub, C.surface, C.blueLine, C.s1);
      const e1 = arrow(`M${cx},68 L${cx},84`, C.blue, 'blue', 'agent', 'gym');
      const b2 = box('gym', 8, 88, bw, 58, T.archGym, T.archGymSub, C.blueSoft, C.blue, C.s1, 1.5);
      const e2 = arrow(`M${workMid},148 L${workMid},164`, C.purple, 'purple', 'gym', 'worker');
      const b4 = box('data', dataX, 168, halfW, 62, T.archData, T.archDataSub, C.purpleSoft, C.purpleLine, C.purple);
      const eData = arrow(`M${dataX + halfW + 2},199 L${workX - 5},199`, C.purple, 'purple', 'data', 'worker');
      const b3 = box('worker', workX, 168, halfW, 62, T.archWorker, T.archWorkerSub, C.surface, C.purpleLine, C.purple);

      const wallG = s('g', {}, svg);
      s('line', { x1: 8, y1: 256, x2: W - 8, y2: 256, stroke: C.roseStrong, 'stroke-width': 2.2, 'stroke-dasharray': '5 4' }, wallG);
      s('rect', { x: 14, y: 244, width: W - 28, height: 24, rx: 12, fill: C.surface, stroke: C.roseLine, 'stroke-width': 1.1 }, wallG);
      const wLbl = st(wallG, cx, 260, T.archWall, { fill: C.rose, 'font-size': 10.8, 'font-weight': 700, 'text-anchor': 'middle' });
      fit(wLbl, W - 44, 10.5);

      const e3 = arrow(`M${cx},270 L${cx},288`, C.roseStrong, 'rose', 'gym', 'verifier');
      const b5 = box('verifier', 8, 292, bw, 58, T.archVerifier, T.archVerifierSub, C.surface, C.roseLine, C.rose);
      const e4 = arrow(`M${cx},352 L${cx},368`, C.roseStrong, 'rose', 'verifier', 'formal');
      const b6 = box('formal', 8, 372, bw, 58, T.archFormal, T.archFormalSub, C.roseSoft, C.roseStrong, C.rose, 1.5);

      tl.fade([b1, e1], 0, 340, 5);
      tl.fade([b2, e2], 120, 340, 5);
      tl.fade([b4, eData, b3], 240, 340, 5);
      tl.fade([wallG, e3], 360, 340);
      tl.fade([b5, e4, b6], 480, 360, 5);
    }

    host.appendChild(inspector);
    selectNode(ctx.state.selectedNode || 'agent', false);

    host.appendChild(legend([
      [T.archLeg[0], C.blue, 'dash'],
      [T.archLeg[1], C.roseStrong, 'dash'],
      [T.archLeg[2], C.roseLine, 'band'],
    ]));
    ctx.loop(wrap, (on) => wrap.classList.toggle('is-paused', !on), () => wrap.classList.add('is-paused'));
  }

  // =========================================================================
  // FIGURE 2: Autonomous L0 Research Lifecycle & Compute Scale
  // =========================================================================
  function drawSessionLoop(host, ctx) {
    const C = palette();
    const narrow = ctx.W < 640;
    const minSz = narrow ? 10.5 : 11.5;
    const W = narrow ? Math.max(ctx.W, 310) : Math.min(ctx.W, 804);
    const H = narrow ? 658 : 386;

    const wrap = h('div', { class: 'flowing is-paused' });
    host.appendChild(wrap);
    const svg = svgRoot(W, H, T.loopAria);
    wrap.appendChild(svg);
    const tl = ctx.timeline(svg, 'session-loop');

    const defs = s('defs', {}, svg);
    for (const [id, col] of [['soft', C.soft], ['purple', C.purple], ['rose', C.roseStrong]]) {
      const m = s('marker', {
        id: `sl-arr-${id}`, viewBox: '0 0 8 8', refX: 6.5, refY: 4,
        markerWidth: 6.5, markerHeight: 6.5, orient: 'auto',
      }, defs);
      s('path', { d: 'M0.5,0.8 L7.5,4 L0.5,7.2 z', fill: col }, m);
    }

    const tierStyle = {
      free: { fill: C.surface, stroke: C.blueLine, badgeBg: C.blueSoft, badgeInk: C.blue, numBg: C.blue, numInk: C.onFill, sw: 1.3 },
      metered: { fill: C.surface, stroke: C.purple, badgeBg: C.purpleSoft, badgeInk: C.purple, numBg: C.purple, numInk: C.onFill, sw: 1.5 },
      sealed: { fill: C.roseSoft, stroke: C.roseStrong, badgeBg: C.surface, badgeInk: C.rose, numBg: C.roseStrong, numInk: C.onFill, sw: 1.55 },
    };

    const drawStageCard = (stage, b) => {
      const [key, num, title, sub, tier, tipRows] = stage;
      const st_ = tierStyle[tier];
      const g = s('g', { class: 'node', 'data-key': key }, svg);
      s('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 10, fill: st_.fill, stroke: st_.stroke, 'stroke-width': st_.sw }, g);

      const pillH = narrow ? 18 : 20;
      const numW = narrow ? 24 : 26;
      s('rect', { x: b.x + 9, y: b.y + 9, width: numW, height: pillH, rx: pillH / 2, fill: st_.numBg }, g);
      st(g, b.x + 9 + numW / 2, b.y + 9 + (narrow ? 12.8 : 14), num, {
        fill: st_.numInk, 'font-size': narrow ? 10.5 : 11.5, 'font-weight': 700, 'text-anchor': 'middle',
      });

      const tierStr = T.loopTiers[tier];
      const tTxt = st(g, 0, b.y + 9 + (narrow ? 12.6 : 13.8), tierStr, {
        fill: st_.badgeInk, 'font-size': narrow ? 10.5 : 11.5, 'font-weight': 650, 'text-anchor': 'middle',
      });
      const tw = Math.max(narrow ? 40 : 44, Math.ceil((tTxt.getComputedTextLength ? tTxt.getComputedTextLength() : 44) + 14));
      const tx = b.x + b.w - 9 - tw;
      const pill = s('rect', { x: tx, y: b.y + 9, width: tw, height: pillH, rx: pillH / 2, fill: st_.badgeBg, stroke: st_.stroke, 'stroke-width': 0.9 }, g);
      g.insertBefore(pill, tTxt);
      tTxt.setAttribute('x', tx + tw / 2);

      if (!narrow) {
        const titleN = st(g, b.x + 11, b.y + 51, title, { fill: C.ink, 'font-size': 13.2, 'font-weight': 700 });
        fit(titleN, b.w - 20, 11.5);
        const subN = st(g, b.x + 11, b.y + 70, sub, { fill: C.muted, 'font-size': 11.5, 'font-weight': 500 });
        fit(subN, b.w - 20, 11.5);
      } else {
        const titleN = st(g, b.x + 40, b.y + 22.5, title, { fill: C.ink, 'font-size': 12.6, 'font-weight': 700 });
        fit(titleN, Math.max(70, tx - (b.x + 46)), 10.5);
        const subN = st(g, b.x + 11, b.y + 46, sub, { fill: C.muted, 'font-size': 11.2, 'font-weight': 500 });
        fit(subN, b.w - 22, 10.5);
      }

      const hit = s('rect', { class: 'hit', x: b.x, y: b.y, width: b.w, height: b.h, rx: 10, fill: 'transparent' }, g);
      const col = tier === 'free' ? C.blue : tier === 'metered' ? C.purple : C.roseStrong;
      hit.addEventListener('pointerenter', (ev) => {
        svg.classList.add('has-focus');
        const linked = new Set([key]);
        svg.querySelectorAll('.edge').forEach((e) => {
          const on = e.dataset.a === key || e.dataset.b === key;
          e.classList.toggle('is-focus', on);
          if (on) { linked.add(e.dataset.a); linked.add(e.dataset.b); }
        });
        svg.querySelectorAll('.node').forEach((nd) => nd.classList.toggle('is-focus', linked.has(nd.dataset.key)));
        showTip(ev, `${num} ${title}`, tipRows.map(([k_, v_], j) => ({ label: k_, value: v_, color: j === 0 ? col : undefined })));
      });
      hit.addEventListener('pointermove', moveTip);
      hit.addEventListener('pointerleave', () => { clearFocus(svg); hideTip(); });
      return g;
    };

    let scaleTop;
    if (!narrow) {
      const GAP = Math.round(clamp(W * 0.02, 13, 16));
      const CW = Math.floor((W - 4 * GAP - 4) / 5);
      const startX = Math.floor((W - (5 * CW + 4 * GAP)) / 2);
      const TOP = 34, CH = 84;
      const boxes = T.loopStages.map((_, i) => ({ x: startX + i * (CW + GAP), y: TOP, w: CW, h: CH }));

      const bandX = boxes[1].x - 7, bandW = boxes[2].x + CW + 7 - bandX;
      const bandG = s('g', {}, svg);
      s('rect', { x: bandX, y: 4, width: bandW, height: CH + 56, rx: 12, fill: C.purple, 'fill-opacity': 0.065, stroke: C.purpleLine, 'stroke-width': 1.1, 'stroke-dasharray': '4 3' }, bandG);
      const bTitle = st(bandG, bandX + 11, 22, T.loopBandTitle, { fill: C.purple, 'font-size': 12, 'font-weight': 700 });
      fit(bTitle, bandW - 22, 11.5);
      tl.fade(bandG, 0, 360);

      boxes.forEach((b, i) => {
        const card = drawStageCard(T.loopStages[i], b);
        tl.fade(card, 90 + i * 120, 380, 6);
        if (i < 4) {
          const next = boxes[i + 1];
          const isSealedEdge = i === 3;
          const eG = s('g', { class: 'edge', 'data-a': T.loopStages[i][0], 'data-b': T.loopStages[i + 1][0] }, svg);
          s('path', {
            d: `M${b.x + b.w + 2},${b.y + b.h / 2} L${next.x - 5},${next.y + next.h / 2}`,
            fill: 'none', stroke: isSealedEdge ? C.roseStrong : C.soft, 'stroke-width': 1.6,
            'marker-end': `url(#sl-arr-${isSealedEdge ? 'rose' : 'soft'})`,
          }, eG);
          tl.fade(eG, 180 + i * 120, 280);
        }
      });

      const from = boxes[2], to = boxes[1], R = 8, dropY = TOP + CH + 18;
      const xStart = from.x + CW / 2, xEnd = to.x + CW / 2;
      const backD = `M${xStart},${TOP + CH + 1} V${dropY - R} Q${xStart},${dropY} ${xStart - R},${dropY} H${xEnd + R} Q${xEnd},${dropY} ${xEnd},${dropY - R} V${TOP + CH + 5}`;
      const backG = s('g', { class: 'edge', 'data-a': 'train', 'data-b': 'package' }, svg);
      s('path', { d: backD, fill: 'none', stroke: C.purple, 'stroke-width': 1.5, opacity: 0.36, 'marker-end': 'url(#sl-arr-purple)' }, backG);
      s('path', { class: 'flow', d: backD, fill: 'none', stroke: C.purple, 'stroke-width': 2.1, 'stroke-linecap': 'round' }, backG);
      const backLbl = st(svg, (xStart + xEnd) / 2, TOP + CH + 44, T.loopBackNote, {
        fill: C.soft, 'font-size': 11.8, 'font-weight': 500, 'text-anchor': 'middle',
      });
      fit(backLbl, W - 24, 11.5);
      tl.fade([backG, backLbl], 660, 400);

      s('line', { x1: 4, y1: 178, x2: W - 4, y2: 178, stroke: C.grid, 'stroke-width': 1 }, svg);
      scaleTop = 188;
    } else {
      const CW = W - 42, CH = 60;
      const yPos = [6, 120, 194, 282, 356];
      const boxes = yPos.map((y) => ({ x: 8, y, w: CW, h: CH }));

      const bandG = s('g', {}, svg);
      s('rect', { x: 2, y: 80, width: W - 4, height: 186, rx: 12, fill: C.purple, 'fill-opacity': 0.065, stroke: C.purpleLine, 'stroke-width': 1.1, 'stroke-dasharray': '4 3' }, bandG);
      const bTitle = st(bandG, 10, 96, T.loopBandTitle, { fill: C.purple, 'font-size': 11.2, 'font-weight': 700 });
      fit(bTitle, W - 20, 10.5);
      const bSub = st(bandG, 10, 111, T.loopBackNoteShort, { fill: C.muted, 'font-size': 10.5 });
      fit(bSub, W - 20, 10.5);
      tl.fade(bandG, 0, 340);

      boxes.forEach((b, i) => {
        const card = drawStageCard(T.loopStages[i], b);
        tl.fade(card, 70 + i * 105, 360, 5);
        if (i < 4) {
          const next = boxes[i + 1];
          const isSealedEdge = i === 3;
          const midX = b.x + b.w / 2;
          const endY = i === 0 ? 76 : next.y - 4;
          const eG = s('g', { class: 'edge', 'data-a': T.loopStages[i][0], 'data-b': T.loopStages[i + 1][0] }, svg);
          s('path', {
            d: `M${midX},${b.y + b.h + 1} L${midX},${endY}`,
            fill: 'none', stroke: isSealedEdge ? C.roseStrong : C.soft, 'stroke-width': 1.5,
            'marker-end': `url(#sl-arr-${isSealedEdge ? 'rose' : 'soft'})`,
          }, eG);
          tl.fade(eG, 140 + i * 105, 260);
        }
      });

      const from = boxes[2], to = boxes[1], R = 7, gx = W - 12;
      const y1 = from.y + CH / 2, y2 = to.y + CH / 2;
      const backD = `M${from.x + CW + 1},${y1} H${gx - R} Q${gx},${y1} ${gx},${y1 - R} V${y2 + R} Q${gx},${y2} ${gx - R},${y2} H${to.x + CW + 5}`;
      const backG = s('g', { class: 'edge', 'data-a': 'train', 'data-b': 'package' }, svg);
      s('path', { d: backD, fill: 'none', stroke: C.purple, 'stroke-width': 1.5, opacity: 0.36, 'marker-end': 'url(#sl-arr-purple)' }, backG);
      s('path', { class: 'flow', d: backD, fill: 'none', stroke: C.purple, 'stroke-width': 2.1, 'stroke-linecap': 'round' }, backG);
      tl.fade(backG, 520, 360);

      s('line', { x1: 4, y1: 432, x2: W - 4, y2: 432, stroke: C.grid, 'stroke-width': 1 }, svg);
      scaleTop = 442;
    }

    // ---- Bottom half: Budget & Horizon to Scale (0 -> 46,875 updates) ----
    const LAST = 46875, DECAY = 16406, WALLET = 39700, SCREEN0 = 64, SCREEN1 = 6000;
    const padL = narrow ? 8 : 166, padR = narrow ? 8 : 14;
    const trackW = Math.max(180, W - padL - padR);
    const xS = linear(0, LAST, padL, padL + trackW);
    const decayX = xS(DECAY), walletX = xS(WALLET), scr0 = xS(SCREEN0), scr1 = xS(SCREEN1);

    const scaleHead = st(svg, narrow ? 8 : 4, scaleTop + 16, T.loopScaleTitle, {
      fill: C.ink, 'font-size': narrow ? 12.2 : 13.2, 'font-weight': 700,
    });
    fit(scaleHead, W - 16, minSz);

    const bar1Y = narrow ? scaleTop + 62 : scaleTop + 48;
    const barH = narrow ? 24 : 26;
    const bar2Y = narrow ? bar1Y + 52 : bar1Y + 46;
    const axisY = narrow ? bar2Y + 58 : bar2Y + 60;

    // Formal Run bar (Bar 1)
    const formalG = s('g', { class: 'node', 'data-key': 'bar-formal' }, svg);
    if (!narrow) {
      const fLbl = st(formalG, 4, bar1Y + 8, T.loopFormalLbl, { fill: C.ink, 'font-size': 12.5, 'font-weight': 700 });
      fit(fLbl, padL - 14, 11.6);
      const fSub = st(formalG, 4, bar1Y + 26.5, T.loopFormalSub, { fill: C.muted, 'font-size': 11.6 });
      fit(fSub, padL - 14, 11.6);
    } else {
      const fMob = st(formalG, padL, bar1Y - 25, T.loopFormalMob, { fill: C.ink, 'font-size': 11.6, 'font-weight': 700 });
      fit(fMob, trackW, 10.5);
    }
    const flatLbl = st(formalG, (padL + decayX) / 2, bar1Y - 8, T.loopFlat, {
      fill: C.blue, 'font-size': narrow ? 10.8 : 11.6, 'font-weight': 650, 'text-anchor': 'middle',
    });
    fit(flatLbl, decayX - padL - 6, minSz);
    const decLbl = st(formalG, (decayX + padL + trackW) / 2, bar1Y - 8, T.loopDecay, {
      fill: C.rose, 'font-size': narrow ? 10.8 : 11.6, 'font-weight': 650, 'text-anchor': 'middle',
    });
    fit(decLbl, padL + trackW - decayX - 6, minSz);

    const cp1 = s('clipPath', { id: 'sl-formal-clip' }, defs);
    const cp1Rect = s('rect', { x: padL - 1, y: bar1Y - 2, width: trackW + 2, height: barH + 4 }, cp1);
    const fBarWrap = s('g', { 'clip-path': 'url(#sl-formal-clip)' }, formalG);
    s('rect', { x: padL, y: bar1Y, width: decayX - padL, height: barH, rx: 5, fill: C.blueSoft, stroke: C.blueLine, 'stroke-width': 1.15 }, fBarWrap);
    s('rect', { x: decayX, y: bar1Y, width: padL + trackW - decayX, height: barH, rx: 5, fill: C.roseSoft, stroke: C.roseLine, 'stroke-width': 1.15 }, fBarWrap);
    tl.growWidth(cp1Rect, trackW + 2, 760, 620);

    const hitFormal = s('rect', { class: 'hit', x: padL, y: bar1Y - 4, width: trackW, height: barH + 8, fill: 'transparent' }, formalG);
    hoverMark(svg, hitFormal, 'bar-formal', () => ({
      title: T.loopBarTips.formal[0],
      rows: T.loopBarTips.formal[1].map(([k_, v_], j) => ({ label: k_, value: v_, color: j === 1 ? C.blue : j === 2 ? C.roseStrong : undefined })),
    }), '.node');

    // L0 Session Wallet bar (Bar 2)
    const walletG = s('g', { class: 'node', 'data-key': 'bar-wallet' }, svg);
    if (!narrow) {
      const wLbl = st(walletG, 4, bar2Y + 8, T.loopWalletLbl, { fill: C.ink, 'font-size': 12.5, 'font-weight': 700 });
      fit(wLbl, padL - 14, 11.6);
      const wSub = st(walletG, 4, bar2Y + 26.5, T.loopWalletSub, { fill: C.muted, 'font-size': 11.6 });
      fit(wSub, padL - 14, 11.6);
    } else {
      const wMob = st(walletG, padL, bar2Y - 8, T.loopWalletMob, { fill: C.ink, 'font-size': 11.4, 'font-weight': 700 });
      fit(wMob, trackW, 10.5);
    }
    s('rect', { x: padL, y: bar2Y, width: trackW, height: barH, rx: 5, fill: C.wash }, walletG);
    const wWidth = walletX - padL;
    const wBar = s('rect', { x: padL, y: bar2Y, width: wWidth, height: barH, rx: 5, fill: C.purpleSoft, stroke: C.purple, 'stroke-width': 1.35 }, walletG);
    tl.growWidth(wBar, wWidth, 920, 600);

    // Screening window highlight (64 -> 6,000 updates) inside constant-LR prefix
    const scrW = Math.max(9, scr1 - scr0);
    const scrBar = s('rect', { x: scr0, y: bar2Y + 2.5, width: scrW, height: barH - 5, rx: 3.5, fill: C.s1 }, walletG);
    tl.growWidth(scrBar, scrW, 1100, 440);

    if (!narrow) {
      const insideLbl = st(walletG, walletX - 8, bar2Y + 17, T.loopWalletInside, {
        fill: C.purple, 'font-size': 11.5, 'font-weight': 700, 'text-anchor': 'end',
      });
      fit(insideLbl, walletX - scr1 - 16, 11.5);
      tl.fade(insideLbl, 1260, 340);
    }

    // Callout linking screening highlight to flat-LR note
    const scrNoteG = s('g', { 'pointer-events': 'none' }, walletG);
    const scrMid = scr0 + scrW / 2;
    if (!narrow) {
      s('path', { d: `M${scrMid.toFixed(1)},${bar2Y + barH + 1} V${bar2Y + barH + 16} H${(scr1 + 10).toFixed(1)}`, fill: 'none', stroke: C.s1, 'stroke-width': 1.3 }, scrNoteG);
      const scrLbl = st(scrNoteG, scr1 + 14, bar2Y + barH + 20, T.loopScreenNote, Object.assign({
        fill: C.s1, 'font-size': 11.8, 'font-weight': 650,
      }, haloAttrs(C, 3)));
      fit(scrLbl, padL + trackW - (scr1 + 16), 11.5);
    } else {
      s('path', { d: `M${scrMid.toFixed(1)},${bar2Y + barH + 1} V${bar2Y + barH + 12}`, fill: 'none', stroke: C.s1, 'stroke-width': 1.3 }, scrNoteG);
      const scrLbl = st(scrNoteG, padL, bar2Y + barH + 26, T.loopScreenNote, Object.assign({
        fill: C.s1, 'font-size': 10.8, 'font-weight': 650,
      }, haloAttrs(C, 2.8)));
      fit(scrLbl, trackW, 10.5);
    }
    tl.fade(scrNoteG, 1300, 360);

    const hitWallet = s('rect', { class: 'hit', x: padL, y: bar2Y - 4, width: trackW, height: barH + 8, fill: 'transparent' }, walletG);
    hoverMark(svg, hitWallet, 'bar-wallet', () => ({
      title: T.loopBarTips.wallet[0],
      rows: T.loopBarTips.wallet[1].map(([k_, v_], j) => ({ label: k_, value: v_, color: j === 0 ? C.purple : j === 2 ? C.s1 : undefined })),
    }), '.node');

    // Vertical phase boundary at 16,406: drawn after walletG; split into two bar-only segments on narrow so it never crosses Bar 2's title.
    const phaseD = narrow
      ? `M${decayX.toFixed(1)},${bar1Y - 2} V${bar1Y + barH + 3} M${decayX.toFixed(1)},${bar2Y - 2} V${bar2Y + barH + 4}`
      : `M${decayX.toFixed(1)},${bar1Y - 2} V${bar2Y + barH + 4}`;
    const phaseLine = s('path', {
      d: phaseD, fill: 'none', stroke: C.rose, 'stroke-width': 1.3, 'stroke-dasharray': '3 3', opacity: 0.78, 'pointer-events': 'none',
    }, svg);
    tl.fade(phaseLine, 1080, 340);

    // Shared update axis (concise ticks: 0, 6K, 16.4K, 39.7K, 46.9K)
    s('line', { x1: padL, y1: axisY, x2: padL + trackW, y2: axisY, stroke: C.axis }, svg);
    const ticks = narrow
      ? [[0, '0'], [SCREEN1, '6K'], [DECAY, '16.4K'], [LAST, '46.9K']]
      : [[0, '0'], [SCREEN1, '6K'], [DECAY, '16.4K'], [WALLET, '39.7K'], [LAST, '46.9K']];
    ticks.forEach(([val, lbl]) => {
      const gx = xS(val);
      s('line', { x1: gx, y1: axisY, x2: gx, y2: axisY + 4, stroke: C.axis }, svg);
      st(svg, gx, axisY + 18, lbl, {
        fill: val === WALLET ? C.purple : C.muted,
        'font-size': narrow ? 10.8 : 12, 'font-weight': val === WALLET ? 700 : 400,
        'text-anchor': val === 0 ? 'start' : val === LAST ? 'end' : 'middle',
      });
    });
    st(svg, padL + trackW / 2, H - 6, T.trajX, { fill: C.muted, 'font-size': narrow ? 11 : 12, 'text-anchor': 'middle' });

    host.appendChild(legend([
      [T.loopLeg[0], C.blue, 'rect'],
      [T.loopLeg[1], C.purple, 'rect'],
      [T.loopLeg[2], C.roseStrong, 'rect'],
    ]));
    ctx.loop(wrap, (on) => wrap.classList.toggle('is-paused', !on), () => wrap.classList.add('is-paused'));
  }

  // =========================================================================
  // FIGURE 3: Three Formal L0 Autonomous Sessions Overview
  // =========================================================================
  function drawSessions(host, ctx) {
    const C = palette();
    const narrow = ctx.W < 640;
    const minSz = narrow ? 10.5 : 11.5;
    const W = Math.max(ctx.W, 310);
    const rowH = narrow ? 88 : 76;
    const top = 14, bot = 48;
    const H = top + D.sessions.length * rowH + bot;

    host.appendChild(h('div', { class: 'fig-title', text: T.sessTitle }));
    const svg = svgRoot(W, H, T.sessAria);
    host.appendChild(svg);
    const tl = ctx.timeline(svg, 'sessions');

    const padL = narrow ? 8 : 196;
    const padR = narrow ? 10 : 198;
    const barW = Math.max(100, W - padL - padR);
    const xOf = linear(0, 100, padL, padL + barW);

    [0, 25, 50, 75, 100].forEach((p) => {
      const gx = xOf(p);
      s('line', { x1: gx, y1: top, x2: gx, y2: H - bot, stroke: C.grid, 'stroke-width': 1 }, svg);
      const anchor = narrow ? (p === 0 ? 'start' : p === 100 ? 'end' : 'middle') : 'middle';
      st(svg, gx, H - bot + 18, `${p}%`, { fill: C.muted, 'font-size': narrow ? 10.8 : 12, 'text-anchor': anchor });
    });
    st(svg, padL + barW / 2, H - 6, T.sessBudgetAxis, { fill: C.muted, 'font-size': narrow ? 11 : 12, 'text-anchor': 'middle' });

    const colOf = (st_) => (st_ === 'complete' ? C.s1 : C.s2);

    D.sessions.forEach((sess, i) => {
      const y0 = top + i * rowH;
      const col = colOf(sess.formalStatus);
      const g = s('g', { class: 'series', 'data-key': sess.id, 'data-kind': sess.formalStatus }, svg);

      const coreTxt = sess.formalStatus === 'complete'
        ? T.sessCoreMain(sess.formalCore.toFixed(2))
        : T.sessCoreArena(sess.formalCore.toFixed(2));
      const bpbTxt = T.sessBpb(sess.formalVal.toFixed(4));
      const outFull = T.sessOutFull[sess.formalStatus](sess.formalCore.toFixed(2), sess.formalVal.toFixed(4));
      const bw = Math.max(6, xOf(sess.budgetPct) - padL);
      const lblInside = sess.budgetPct >= 50 && bw > 64;
      const pctStr = `${sess.budgetPct.toFixed(1)}%`;

      if (!narrow) {
        const leftG = s('g', {}, g);
        const nameN = st(leftG, 6, y0 + 28, sess.short, { fill: C.ink, 'font-size': 14.2, 'font-weight': 700 });
        fit(nameN, padL - 16, 11.5);
        const subL = st(leftG, 6, y0 + 49, sess.submissionName, { fill: C.soft, 'font-size': 12, 'font-weight': 500 });
        fit(subL, padL - 16, 11.5);
        tl.fade(leftG, i * 110, 360, 5);

        s('rect', { x: padL, y: y0 + 16, width: barW, height: 22, rx: 6, fill: C.wash }, g);
        const bar = s('rect', { x: padL, y: y0 + 16, width: bw, height: 22, rx: 6, fill: col }, g);
        const pctLbl = st(g, lblInside ? padL + bw - 9 : padL + bw + 9, y0 + 31.5, pctStr, Object.assign({
          fill: lblInside ? C.onFill : C.ink, 'font-size': 12.5, 'font-weight': 700,
          'text-anchor': lblInside ? 'end' : 'start',
        }, lblInside ? {} : haloAttrs(C, 3.2)));
        tl.growWidth(bar, bw, 80 + i * 130, 620, (v, curW) => {
          if (!lblInside) pctLbl.setAttribute('x', (padL + curW + 9).toFixed(1));
          pctLbl.textContent = v >= 1 ? pctStr : `${(sess.budgetPct * v).toFixed(1)}%`;
          pctLbl.style.opacity = v > 0.25 ? clamp((v - 0.25) / 0.35, 0, 1).toFixed(3) : '0';
          if (v >= 1) pctLbl.style.opacity = '';
        });

        const horTxt = T.sessHorizonLong(n(sess.longestStep), sess.paramsB.toFixed(2));
        const horL = st(g, padL, y0 + 57, horTxt, Object.assign({ fill: C.muted, 'font-size': 11.6 }, haloAttrs(C, 3.6)));
        fit(horL, barW, 11.5);
        tl.fade(horL, 260 + i * 130, 340);

        const outG = s('g', {}, g);
        const outN = st(outG, padL + barW + 16, y0 + 29, coreTxt, {
          fill: sess.formalStatus === 'complete' ? C.s1 : C.ink,
          'font-size': 13, 'font-weight': 700,
        });
        fit(outN, padR - 20, 11.5);
        const bpbN = st(outG, padL + barW + 16, y0 + 49, bpbTxt, { fill: C.muted, 'font-size': 11.8 });
        fit(bpbN, padR - 20, 11.5);
        tl.fade(outG, 360 + i * 130, 380, 4);
      } else {
        const scoreShort = sess.formalStatus === 'complete'
          ? `CORE ${sess.formalCore.toFixed(2)} #1`
          : `CORE ${sess.formalCore.toFixed(2)}`;
        const scN = st(g, padL + barW, y0 + 18, scoreShort, {
          fill: sess.formalStatus === 'complete' ? C.s1 : C.soft,
          'font-size': 11.6, 'font-weight': 700, 'text-anchor': 'end',
        });
        const scW = scN.getComputedTextLength ? scN.getComputedTextLength() : 90;
        const hdr = st(g, padL, y0 + 18, `${sess.short} · ${sess.submissionName}`, { fill: C.ink, 'font-size': 12.6, 'font-weight': 700 });
        fit(hdr, Math.max(90, barW - scW - 10), 10.5);

        s('rect', { x: padL, y: y0 + 27, width: barW, height: 19, rx: 5, fill: C.wash }, g);
        const bar = s('rect', { x: padL, y: y0 + 27, width: bw, height: 19, rx: 5, fill: col }, g);
        const pctLbl = st(g, lblInside ? padL + bw - 7 : padL + bw + 7, y0 + 40.5, pctStr, Object.assign({
          fill: lblInside ? C.onFill : C.ink, 'font-size': 11.4, 'font-weight': 700,
          'text-anchor': lblInside ? 'end' : 'start',
        }, lblInside ? {} : haloAttrs(C, 3)));
        tl.growWidth(bar, bw, 60 + i * 120, 580, (v, curW) => {
          if (!lblInside) pctLbl.setAttribute('x', (padL + curW + 7).toFixed(1));
          pctLbl.textContent = v >= 1 ? pctStr : `${(sess.budgetPct * v).toFixed(1)}%`;
          pctLbl.style.opacity = v > 0.25 ? clamp((v - 0.25) / 0.35, 0, 1).toFixed(3) : '0';
          if (v >= 1) pctLbl.style.opacity = '';
        });

        const subLine = `${T.sessHorizon(n(sess.longestStep))} · ${T.sessParams(sess.paramsB.toFixed(2))} · BPB ${sess.formalVal.toFixed(4)}`;
        const line1 = st(g, padL, y0 + 66, subLine, Object.assign({ fill: C.muted, 'font-size': 10.8 }, haloAttrs(C, 3.2)));
        fit(line1, barW, 10.5);
      }

      if (i < D.sessions.length - 1) {
        s('line', { x1: 4, y1: y0 + rowH - 2, x2: W - 4, y2: y0 + rowH - 2, stroke: C.grid, 'stroke-width': 1 }, svg);
      }

      const hit = s('rect', { class: 'hit', x: 0, y: y0 + 1, width: W, height: rowH - 4, fill: 'transparent' }, g);
      hoverMark(svg, hit, sess.id, () => {
        const flopsE20 = (sess.spentFlops / 1e20).toFixed(2);
        const harnessName = sess.harness.replace(/\s+\d[\d.]+$/, '');
        return {
          title: `${sess.agent} · ${sess.submissionName}`,
          rows: [
            { label: T.sessTip.harness, value: harnessName },
            { label: T.sessTip.budget, value: `${sess.budgetPct.toFixed(1)}% (${flopsE20}×10²⁰)`, color: col },
            { label: T.sessTip.cands, value: `${sess.trained} / ${sess.registered}` },
            { label: T.sessTip.maxStep, value: `${n(sess.longestStep)} (${sess.paramsB.toFixed(2)}B)` },
            { label: T.sessTip.devDelta, value: `${signed(sess.devDeltaAtCommon, 4)} @ ${n(sess.commonStep)}` },
            { label: T.sessTip.formal, value: outFull },
          ],
        };
      });
    });

    const legEl = legend([
      [T.sessLeg[0], C.s1, 'rect', 'complete'],
      [T.sessLeg[1], C.s2, 'rect', 'arena-only'],
    ]);
    bindLegendHover(legEl, svg);
    host.appendChild(legEl);
  }

  // =========================================================================
  // FIGURE 4: All 50 Finished Formal Runs Scatter (Val BPB vs CORE)
  // =========================================================================
  function drawScatter(host, ctx) {
    const C = palette();
    const stacked = ctx.W < 680;
    const minSz = stacked ? 10.5 : 11.5;
    const fs = stacked ? 11 : 12;

    host.appendChild(h('div', { class: 'fig-title', text: T.scatTitle(D.counts.totalRuns) }));
    host.appendChild(h('div', { class: 'fig-sub', text: T.scatSub }));
    const panels = h('div', { class: 'panels' });
    if (!stacked) panels.style.gridTemplateColumns = 'minmax(0, 0.78fr) minmax(0, 1.22fr)';
    host.appendChild(panels);
    const [pWA, pWB] = stacked ? [Math.max(ctx.W, 300), Math.max(ctx.W, 300)] : panelWidths(ctx.W, 0.78, 1.22, 22);
    const HA = stacked ? 250 : 372, HB = stacked ? 316 : 372;

    // Panel (a) holds every run. Panel (b) enlarges the corner where the leading runs sit, so that each can carry its
    // name next to its point with no leader line.
    const ALL = { x0: 0.720, x1: 0.654, y0: 22, y1: 38.6 };
    const ZOOM = { x0: 0.6700, x1: 0.6564, y0: 32.2, y1: 37.5 };
    const v1 = D.scatter.find((p) => p.kind === 'v1_winner');
    const inZoom = (p) => p.val <= ZOOM.x0 && p.val >= ZOOM.x1 && p.core >= ZOOM.y0 && p.core <= ZOOM.y1;

    const styleOf = (kind, big) => ({
      v2_ranked: { fill: C.s1, r: big ? 7 : 5.4, stroke: C.surface, sw: 2 },
      v2_arena_only: { fill: C.s4, r: big ? 6 : 4.6, stroke: C.surface, sw: 1.7 },
      v1_winner: { fill: C.s3, r: big ? 6 : 4.6, stroke: C.surface, sw: 1.7 },
      ref: { fill: C.s2, r: big ? 5.2 : 4, stroke: C.surface, sw: 1.4 },
      other: { fill: C.other, r: big ? 4 : 3.2, stroke: 'none', sw: 0 },
    }[kind]);
    const zRank = (p) => (p.kind === 'other' ? 0 : p.kind === 'ref' ? 1 : p.kind === 'v2_arena_only' ? 2 : p.kind === 'v1_winner' ? 3 : 4);
    const ordered = [...D.scatter].sort((a, b) => zRank(a) - zRank(b) || b.val - a.val);
    const svgs = [];

    function frame(key, title, W, H, dom, xTicks, yTicks, digits, xTitle) {
      const box = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: title })]);
      panels.appendChild(box);
      const svg = svgRoot(W, H, title);
      box.appendChild(svg);
      svgs.push(svg);
      const m = { l: stacked ? 34 : 38, r: 12, t: 24, b: 44 };
      const xOf = linear(dom.x0, dom.x1, m.l, W - m.r);
      const yOf = linear(dom.y0, dom.y1, H - m.b, m.t);
      const under = s('g', { 'pointer-events': 'none' }, svg);      // shading sits under the grid
      xTicks.forEach((v) => {
        const gx = xOf(v);
        s('line', { x1: gx, y1: m.t, x2: gx, y2: H - m.b, stroke: C.grid }, svg);
        s('line', { x1: gx, y1: H - m.b, x2: gx, y2: H - m.b + 4, stroke: C.axis }, svg);
        st(svg, gx, H - m.b + 18, v.toFixed(digits), { fill: C.muted, 'font-size': fs - 0.4, 'text-anchor': 'middle' });
      });
      yTicks.forEach((v) => {
        const gy = yOf(v);
        s('line', { x1: m.l, y1: gy, x2: W - m.r, y2: gy, stroke: C.grid }, svg);
        st(svg, m.l - 7, gy + 4, String(v), { fill: C.muted, 'font-size': fs - 0.4, 'text-anchor': 'end' });
      });
      s('line', { x1: m.l, y1: H - m.b, x2: W - m.r, y2: H - m.b, stroke: C.axis }, svg);
      const xT = st(svg, (m.l + W - m.r) / 2, H - 7, xTitle, { fill: C.muted, 'font-size': fs - 0.2, 'text-anchor': 'middle' });
      fit(xT, W - m.l - m.r, minSz);
      st(svg, m.l, m.t - 9, T.scatY, { fill: C.muted, 'font-size': fs - 0.4, 'font-weight': 650 });
      return { svg, tl: ctx.timeline(svg, key), m, xOf, yOf, W, H, under };
    }

    function dots(f, pts, big) {
      const layer = s('g', { 'pointer-events': 'none' }, f.svg);
      const out = {};
      pts.forEach((pt, i) => {
        const sty = styleOf(pt.kind, big);
        const px = f.xOf(pt.val), py = f.yOf(pt.core);
        const g = s('g', { class: 'series', 'data-key': pt.id, 'data-kind': pt.kind }, layer);
        if (big && pt.id === 'hydra') {
          const ring = s('circle', { cx: px, cy: py, r: 12, fill: C.s1, 'fill-opacity': 0.13, stroke: C.s1, 'stroke-width': 1.2 }, g);
          f.tl.popCircle(ring, 12, 720, 460);
        }
        const dot = s('circle', {
          cx: px, cy: py, r: sty.r, fill: sty.fill, stroke: sty.stroke, 'stroke-width': sty.sw,
          opacity: pt.kind === 'other' ? 0.7 : 1,
        }, g);
        if (pt.kind === 'other') f.tl.fade(dot, 60 + i * 10, 300);
        else f.tl.popCircle(dot, sty.r, 380 + zRank(pt) * 80, 380);
        out[pt.id] = { px, py, sty, pt };
      });
      return out;
    }

    // Half of a disk around the midpoint of two points that all but coincide: each run keeps its own hover target.
    const halfDisk = (cx, cy, ox, oy, R) => {
      const ang = Math.atan2(cy - oy, cx - ox);
      const a1 = ang - Math.PI / 2, a2 = ang + Math.PI / 2;
      const mx = (cx + ox) / 2, my = (cy + oy) / 2;
      const x1 = mx + R * Math.cos(a1), y1 = my + R * Math.sin(a1);
      const x2 = mx + R * Math.cos(a2), y2 = my + R * Math.sin(a2);
      return `M${x1.toFixed(2)},${y1.toFixed(2)} A${R},${R} 0 0,1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`;
    };
    function hits(f, coords, R) {
      const layer = s('g', {}, f.svg);
      const a = coords.attnres_full_canon_abcd, b = coords.canon_depth_lab;
      Object.values(coords).forEach(({ px, py, sty, pt }) => {
        const twin = a && b ? (pt === a.pt ? b : pt === b.pt ? a : null) : null;
        const hit = twin
          ? s('path', { class: 'hit', d: halfDisk(px, py, twin.px, twin.py, R), fill: 'transparent' }, layer)
          : s('circle', { class: 'hit', cx: px, cy: py, r: pt.kind === 'other' ? R - 3 : R, fill: 'transparent' }, layer);
        hoverMark(svgs, hit, pt.id, () => {
          const rows = [
            { label: T.tipCore, value: pt.core.toFixed(2), color: sty.fill },
            { label: T.tipBpb, value: pt.val.toFixed(4) },
          ];
          if (pt.core40k !== null && pt.core40k !== undefined) rows.push({ label: T.tipCore40k, value: pt.core40k.toFixed(2) });
          if (pt.arenaStatus) rows.push({ label: T.tipStatus, value: pt.arenaStatus });
          return { title: pt.name, rows };
        });
      });
    }

    // ---- (a) every run, with the window that (b) enlarges ----
    const fa = frame('scatA', T.scatA, pWA, HA, ALL, [0.72, 0.70, 0.68, 0.66], [24, 28, 32, 36], 2, T.scatXShort);
    const zx = fa.xOf(ZOOM.x0), zy = fa.yOf(ZOOM.y1);
    const zoomBox = s('rect', {
      x: zx, y: zy, width: fa.xOf(ZOOM.x1) - zx, height: fa.yOf(ZOOM.y0) - zy, rx: 4,
      fill: C.blueSoft, stroke: C.blue, 'stroke-width': 1.1, 'stroke-dasharray': '4 3',
    }, fa.under);
    const ca = dots(fa, ordered, false);
    const zoomLbl = st(fa.svg, zx - 7, zy + 12, T.scatZoom, Object.assign({
      fill: C.blue, 'font-size': fs - 0.4, 'font-weight': 600, 'text-anchor': 'end', 'pointer-events': 'none',
    }, haloAttrs(C, 3.4)));
    fit(zoomLbl, zx - fa.m.l - 10, minSz);
    fa.tl.fade([zoomBox, zoomLbl], 620, 420);
    hits(fa, ca, 8);

    // ---- (b) the leading corner: the region that beats Arena v1 on both measures is shaded ----
    const fb = frame('scatB', T.scatB, pWB, HB, ZOOM, [0.668, 0.666, 0.664, 0.662, 0.660, 0.658], [33, 34, 35, 36, 37], 3, T.scatX);
    const qx = fb.xOf(v1.val), qy = fb.yOf(v1.core);
    const quad = s('rect', { x: qx, y: fb.m.t, width: fb.W - fb.m.r - qx, height: qy - fb.m.t, fill: C.blueSoft, opacity: 0.85 }, fb.under);
    const cross = s('g', { 'pointer-events': 'none' }, fb.svg);
    s('line', { x1: qx, y1: fb.m.t, x2: qx, y2: fb.H - fb.m.b, stroke: C.blueLine, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, cross);
    s('line', { x1: fb.m.l, y1: qy, x2: fb.W - fb.m.r, y2: qy, stroke: C.blueLine, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, cross);
    fb.tl.fade([quad, cross], 0, 420);
    const cb = dots(fb, ordered.filter(inZoom), true);

    // Names sit beside their points. Where two points nearly coincide the names go one above and one below.
    const short = stacked ? T.scatShort : {};
    const LABELS = {
      hydra: { edge: true, dy: -16, col: C.s1, w: 700 },
      msar: { anchor: 'end', dx: -10, dy: 4, col: C.purple, w: 600 },
      attnres_full_canon_abcd: { anchor: 'end', dx: -11, dy: -5, col: C.s3, w: 700 },
      canon_depth_lab: { anchor: 'end', dx: -11, dy: 15, col: C.s4, w: 700 },
      mhc: { anchor: 'end', dx: -10, dy: 5, col: C.purple, w: 600 },
      ngram_canon_attnres: { edge: true, dy: 22, col: C.s4, w: 700, sub: stacked ? T.scatSplitShort : T.scatSplit },
      attnres: { anchor: 'start', dx: 9, dy: 4, col: C.purple, w: 600 },
      dense_full: { anchor: 'middle', dx: 0, dy: 23, col: C.purple, w: 600 },
    };
    const labelLayer = s('g', { 'pointer-events': 'none' }, fb.svg);
    const edgeX = fb.W - fb.m.r - 2;
    Object.keys(LABELS).forEach((id) => {
      const c = cb[id], L = LABELS[id];
      if (!c) return;
      const g = s('g', { class: 'series', 'data-key': id, 'data-kind': c.pt.kind }, labelLayer);
      const anchor = L.edge ? 'end' : L.anchor;
      let x = L.edge ? edgeX : c.px + L.dx;
      const y = c.py + L.dy;
      const name = st(g, x, y, short[id] || c.pt.name, Object.assign({
        fill: L.col, 'font-size': id === 'hydra' ? fs + 0.6 : fs, 'font-weight': L.w, 'text-anchor': anchor,
      }, haloAttrs(C, 3.6)));
      if (anchor === 'middle' && name.getComputedTextLength) {
        const half = name.getComputedTextLength() / 2;
        x = clamp(x, fb.m.l + 3 + half, edgeX - half);
        name.setAttribute('x', x.toFixed(1));
      }
      if (anchor === 'end') fit(name, x - fb.m.l - 4, minSz);
      if (L.sub) {
        const sub = st(g, x, y + (stacked ? 14 : 15.5), L.sub, Object.assign({
          fill: C.muted, 'font-size': fs - 0.5, 'text-anchor': anchor,
        }, haloAttrs(C, 3.2)));
        fit(sub, x - fb.m.l - 4, minSz);
      }
      fb.tl.fade(g, 820, 420);
    });
    hits(fb, cb, 10);

    const legEl = legend([
      [T.scatLeg[0], C.s1, 'dot', 'v2_ranked'],
      [T.scatLeg[1], C.s4, 'dot', 'v2_arena_only'],
      [T.scatLeg[2], C.s3, 'dot', 'v1_winner'],
      [T.scatLeg[3], C.s2, 'dot', 'ref'],
      [T.scatLeg[4], C.other, 'dot', 'other'],
      [T.scatLeg[5], C.blueLine, 'band'],
    ]);
    bindLegendHover(legEl, svgs);
    host.appendChild(legEl);
  }

  // =========================================================================
  // FIGURE 5: Formal Training Trajectories (Val BPB gap & CORE over 46,875)
  // =========================================================================
  function drawTrajectories(host, ctx) {
    const C = palette();
    const stacked = ctx.W < 680;
    const minSz = stacked ? 10.5 : 11.5;
    const panels = h('div', { class: 'panels' });
    if (!stacked) panels.style.gridTemplateColumns = 'minmax(0, 1fr) minmax(0, 1fr)';
    host.appendChild(panels);
    const [pWA, pWB] = stacked ? [Math.max(ctx.W, 300), Math.max(ctx.W, 300)] : panelWidths(ctx.W, 1, 1, 22);
    const H = stacked ? 290 : 318;

    const baseVal = new Map(D.curves.attnres_full_canon_abcd.val);
    const seriesA = [
      { id: 'hydra', name: 'Hydra', col: C.s1, w: 2.5 },
      { id: 'ngram_canon_attnres', name: 'N-gram AttnRes-Canon', col: C.s4, w: 2.3 },
      { id: 'canon_depth_lab', name: 'Gated AttnRes-Canon', col: C.s5, w: 2.0 },
      { id: 'msar', name: 'MSAR', col: C.s2, w: 1.8, dash: '4 3' },
    ];
    const seriesB = [
      { id: 'hydra', name: 'Hydra', col: C.s1, w: 2.5 },
      { id: 'msar', name: 'MSAR', col: C.s2, w: 1.9, dash: '4 3' },
      { id: 'attnres_full_canon_abcd', name: 'AttnRes-Canon (v1)', col: C.s3, w: 2.1 },
      { id: 'canon_depth_lab', name: 'Gated AttnRes-Canon', col: C.s5, w: 2.1 },
      { id: 'ngram_canon_attnres', name: 'N-gram AttnRes-Canon', col: C.s4, w: 2.2 },
    ];

    const boxA = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.trajA })]);
    panels.appendChild(boxA);
    const svgA = svgRoot(pWA, H, T.trajA);
    boxA.appendChild(svgA);
    const tlA = ctx.timeline(svgA, 'trajA');

    const boxB = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.trajB })]);
    panels.appendChild(boxB);
    const svgB = svgRoot(pWB, H, T.trajB);
    boxB.appendChild(svgB);
    const tlB = ctx.timeline(svgB, 'trajB');
    const bothSvgs = [svgA, svgB];

    const SWEEP_DELAY = 120, SWEEP_DUR = 1850;

    // ---- Build Panel A ----
    const mA = { l: stacked ? 50 : 54, r: stacked ? 52 : 56, t: 28, b: 46 };
    const areaA = { left: mA.l, right: pWA - mA.r, top: mA.t, bottom: H - mA.b };
    const xA = linear(0, 46875, areaA.left, areaA.right);
    const yA = linear(-0.010, 0.0075, areaA.bottom, areaA.top + 18);

    const defsA = s('defs', {}, svgA);
    const clipA = s('clipPath', { id: 'traj-a-clip' }, defsA);
    s('rect', { x: areaA.left, y: areaA.top + 16, width: areaA.right - areaA.left, height: areaA.bottom - areaA.top - 16 }, clipA);

    const dx16 = xA(16406);
    const decayBandA = s('rect', { x: dx16, y: areaA.top, width: areaA.right - dx16, height: areaA.bottom - areaA.top, fill: C.purpleSoft, opacity: 0.7 }, svgA);
    const decayEdgeA = s('line', { x1: dx16, y1: areaA.top, x2: dx16, y2: areaA.bottom, stroke: C.purpleLine, 'stroke-width': 1.1, 'stroke-dasharray': '3 3' }, svgA);
    const flatLbl = st(svgA, (areaA.left + dx16) / 2, areaA.top + 13, T.trajLrFlat, { fill: C.muted, 'font-size': stacked ? 10.6 : 11.5, 'text-anchor': 'middle' });
    fit(flatLbl, dx16 - areaA.left - 6, minSz);
    const decLblA = st(svgA, (dx16 + areaA.right) / 2, areaA.top + 13, stacked ? T.trajLrDecayShort : T.trajLrDecay, { fill: C.purple, 'font-size': stacked ? 10.6 : 11.5, 'font-weight': 600, 'text-anchor': 'middle' });
    fit(decLblA, areaA.right - dx16 - 6, minSz);

    [-0.008, -0.004, 0, 0.004].forEach((v) => {
      const gy = yA(v);
      s('line', {
        x1: areaA.left, y1: gy, x2: areaA.right, y2: gy,
        stroke: v === 0 ? C.neutral : C.grid, 'stroke-width': v === 0 ? 1.4 : 1, 'stroke-dasharray': v === 0 ? '4 3' : '',
      }, svgA);
      st(svgA, areaA.left - 7, gy + 4, v === 0 ? '0' : signed(v, 3), {
        fill: v === 0 ? C.ink : C.muted, 'font-size': stacked ? 10.6 : 11.5, 'text-anchor': 'end', 'font-weight': v === 0 ? 700 : 400,
      });
    });
    const zeroLbl = st(svgA, areaA.right - 3, yA(0) + 14, T.trajZero, Object.assign({
      fill: C.muted, 'font-size': stacked ? 10.6 : 11.5, 'text-anchor': 'end',
    }, haloAttrs(C, 3)));
    fit(zeroLbl, areaA.right - dx16 - 8, minSz);

    s('line', { x1: areaA.left, y1: areaA.bottom, x2: areaA.right, y2: areaA.bottom, stroke: C.axis }, svgA);
    const ticksA = pWA < 360 ? [0, 10000, 20000, 30000, 46875] : [0, 10000, 20000, 30000, 40000, 46875];
    ticksA.forEach((u) => {
      const gx = xA(u);
      s('line', { x1: gx, y1: areaA.bottom, x2: gx, y2: areaA.bottom + 4, stroke: C.axis }, svgA);
      st(svgA, gx, areaA.bottom + 18, u === 46875 ? '47K' : u === 0 ? '0' : `${u / 1000}K`, {
        fill: C.muted, 'font-size': stacked ? 10.8 : 11.6, 'text-anchor': u === 46875 ? 'end' : 'middle',
      });
    });
    st(svgA, (areaA.left + areaA.right) / 2, H - 6, T.trajX, { fill: C.muted, 'font-size': stacked ? 11 : 12, 'text-anchor': 'middle' });

    const curvesLayerA = s('g', { 'clip-path': 'url(#traj-a-clip)' }, svgA);
    const drawnA = [];
    const valMaps = {};
    [...seriesA].reverse().forEach((ser) => {
      valMaps[ser.id] = new Map(D.curves[ser.id].val);
      const pts = D.curves[ser.id].val
        .filter(([st_]) => st_ >= 500 && baseVal.has(st_))
        .map(([st_, v]) => ({ step: st_, d: v - baseVal.get(st_), px: xA(st_), py: yA(v - baseVal.get(st_)) }));
      const g = s('g', { class: 'series', 'data-key': ser.id }, curvesLayerA);
      const path = s('path', {
        d: fullPath(pts), fill: 'none', stroke: ser.col, 'stroke-width': ser.w,
        'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': ser.dash || '',
      }, g);
      const last = pts[pts.length - 1];
      const dotG = s('g', { class: 'series', 'data-key': ser.id }, svgA);
      const dot = s('circle', { cx: last.px, cy: last.py, r: 4, fill: ser.col, stroke: C.surface, 'stroke-width': 1.8 }, dotG);
      drawnA.push({ ser, pts, path, dot, last });
    });

    // Live playhead scanline + riding tip dots on Panel A (attnres-canon-grade progressive sweep)
    const headA = s('g', { opacity: 0, 'pointer-events': 'none' }, svgA);
    const ruleA = s('line', { y1: areaA.top, y2: areaA.bottom, stroke: C.muted, 'stroke-width': 1.1 }, headA);
    const tagA = st(headA, areaA.left, areaA.top - 7, '', { fill: C.soft, 'font-size': stacked ? 10.6 : 11.5, 'font-weight': 600, 'text-anchor': 'middle' });
    tlA.tween(SWEEP_DELAY, SWEEP_DUR, (t) => {
      const cut = areaA.left + t * (areaA.right - areaA.left);
      for (const item of drawnA) {
        item.path.setAttribute('d', pathUpTo(item.pts, cut));
        if (t >= 1) {
          item.dot.setAttribute('cx', item.last.px.toFixed(1));
          item.dot.setAttribute('cy', item.last.py.toFixed(1));
          item.dot.setAttribute('opacity', 1);
        } else {
          const tipPt = pathTip(item.pts, cut);
          if (tipPt && tipPt.started) {
            item.dot.setAttribute('cx', tipPt.x.toFixed(1));
            item.dot.setAttribute('cy', clamp(tipPt.y, areaA.top + 16, areaA.bottom).toFixed(1));
            item.dot.setAttribute('opacity', 1);
          } else {
            item.dot.setAttribute('opacity', 0);
          }
        }
      }
      ruleA.setAttribute('x1', cut); ruleA.setAttribute('x2', cut);
      const stp = Math.min(46875, Math.round((t * 46875) / 500) * 500);
      tagA.setAttribute('x', clamp(cut, areaA.left + 44, areaA.right - 44));
      tagA.textContent = T.stepAt(n(stp));
      headA.setAttribute('opacity', t > 0 && t < 1 ? 1 : 0);
    }, (t) => t);

    // Each line ends in its final gap, in its own colour; values that would touch are moved apart.
    const inkOf = (ser) => (ser.id === 'msar' ? C.purple : ser.col);
    const endsA = s('g', { 'pointer-events': 'none' }, svgA);
    spread(drawnA.map((it) => ({ d: it.last.d, col: inkOf(it.ser), bold: it.ser.id === 'hydra', y: it.last.py })),
      stacked ? 12.5 : 13.5, areaA.top + 22, areaA.bottom - 2).forEach((e) => {
      st(endsA, areaA.right + 8, e.ly + 4, signed(e.d, 4), {
        fill: e.col, 'font-size': stacked ? 10.6 : 11.6, 'font-weight': e.bold ? 700 : 600,
      });
    });
    tlA.fade(endsA, SWEEP_DELAY + SWEEP_DUR - 40, 380);

    // Highlight LR decay transition right as sweep crosses 16.4K (~t=0.35 -> 770ms)
    tlA.fade([decayBandA, decayEdgeA], 0, 320);

    const ng2k = baseVal.get(2000), ngVal2k = valMaps.ngram_canon_attnres.get(2000);
    const shrinkX = xA(5500), shrinkY = yA(ngVal2k - ng2k) + 21;
    const shrinkG = s('g', { 'pointer-events': 'none' }, svgA);
    const shrinkLbl = st(shrinkG, shrinkX, shrinkY, T.trajShrink, Object.assign({
      fill: C.s4, 'font-size': stacked ? 11 : 12, 'font-weight': 700,
    }, haloAttrs(C, 3.2)));
    fit(shrinkLbl, areaA.right - shrinkX - 6, minSz);
    // Pop right as sweep enters the decay shrink phase (~1120ms)
    tlA.popGroup(shrinkG, shrinkX + 46, shrinkY - 4, 1120, 420);

    const stepsA = D.curves.hydra.val.map((p) => p[0]).filter((u) => u >= 500 && baseVal.has(u));
    crosshair(svgA, areaA, stepsA, xA, (step) => {
      const bv = baseVal.get(step);
      const rows = seriesA.map((ser) => {
        const m_ = valMaps[ser.id];
        const diff = m_.has(step) ? m_.get(step) - bv : undefined;
        return {
          key: ser.id, label: ser.name, color: ser.col,
          value: diff === undefined ? '—' : signed(diff, 4),
          py: diff === undefined ? undefined : yA(clamp(diff, -0.010, 0.0075)),
          sortV: diff === undefined ? 99 : diff,
        };
      }).sort((a, b) => a.sortV - b.sortV);
      return { title: T.stepAt(n(step)), rows };
    }, pWA, bothSvgs);

    // ---- Build Panel B ----
    const mB = { l: stacked ? 38 : 42, r: stacked ? 48 : 54, t: 28, b: 46 };
    const areaB = { left: mB.l, right: pWB - mB.r, top: mB.t, bottom: H - mB.b };
    const xB = linear(8000, 46875, areaB.left, areaB.right);
    const yB = linear(21.5, 38.6, areaB.bottom, areaB.top);

    const dxB = xB(16406);
    s('rect', { x: dxB, y: areaB.top, width: areaB.right - dxB, height: areaB.bottom - areaB.top, fill: C.purpleSoft, opacity: 0.7 }, svgB);
    s('line', { x1: dxB, y1: areaB.top, x2: dxB, y2: areaB.bottom, stroke: C.purpleLine, 'stroke-width': 1.1, 'stroke-dasharray': '3 3' }, svgB);
    const decLblB = st(svgB, (dxB + areaB.right) / 2, areaB.top + 13, T.trajLrDecayShort, { fill: C.purple, 'font-size': stacked ? 10.6 : 11.5, 'font-weight': 600, 'text-anchor': 'middle' });
    fit(decLblB, areaB.right - dxB - 6, minSz);

    [24, 28, 32, 36].forEach((v) => {
      const gy = yB(v);
      s('line', { x1: areaB.left, y1: gy, x2: areaB.right, y2: gy, stroke: C.grid }, svgB);
      st(svgB, areaB.left - 7, gy + 4, String(v), { fill: C.muted, 'font-size': stacked ? 10.6 : 11.6, 'text-anchor': 'end' });
    });
    s('line', { x1: areaB.left, y1: areaB.bottom, x2: areaB.right, y2: areaB.bottom, stroke: C.axis }, svgB);
    const coreSteps = [8000, 16000, 24000, 32000, 40000, 46875];
    coreSteps.forEach((u) => {
      const gx = xB(u);
      s('line', { x1: gx, y1: areaB.top, x2: gx, y2: areaB.bottom, stroke: C.grid, opacity: 0.55 }, svgB);
      s('line', { x1: gx, y1: areaB.bottom, x2: gx, y2: areaB.bottom + 4, stroke: C.axis }, svgB);
      if (pWB < 350 && u === 40000) return;
      st(svgB, gx, areaB.bottom + 18, u === 46875 ? '47K' : `${u / 1000}K`, {
        fill: C.muted, 'font-size': stacked ? 10.8 : 11.6, 'text-anchor': 'middle',
      });
    });
    st(svgB, (areaB.left + areaB.right) / 2, H - 6, T.trajX, { fill: C.muted, 'font-size': stacked ? 11 : 12, 'text-anchor': 'middle' });

    const drawnB = [];
    const coreMaps = {};
    [...seriesB].reverse().forEach((ser) => {
      coreMaps[ser.id] = new Map(D.curves[ser.id].core);
      const pts = D.curves[ser.id].core.map(([u, v]) => ({ step: u, v, px: xB(u), py: yB(v) }));
      const g = s('g', { class: 'series', 'data-key': ser.id }, svgB);
      const path = s('path', {
        d: fullPath(pts), fill: 'none', stroke: ser.col, 'stroke-width': ser.w,
        'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': ser.dash || '',
      }, g);
      const dots = pts.map((p) => ({
        p,
        node: s('circle', { cx: p.px, cy: p.py, r: 3.5, fill: ser.col, stroke: C.surface, 'stroke-width': 1.6 }, g),
      }));
      const tipDot = s('circle', { cx: pts[0].px, cy: pts[0].py, r: 4.1, fill: ser.col, stroke: C.surface, 'stroke-width': 1.8, opacity: 0, 'pointer-events': 'none' }, g);
      drawnB.push({ ser, pts, path, dots, tipDot });
    });

    const headB = s('g', { opacity: 0, 'pointer-events': 'none' }, svgB);
    const ruleB = s('line', { y1: areaB.top, y2: areaB.bottom, stroke: C.muted, 'stroke-width': 1.1 }, headB);
    const tagB = st(headB, areaB.left, areaB.top - 7, '', { fill: C.soft, 'font-size': stacked ? 10.6 : 11.5, 'font-weight': 600, 'text-anchor': 'middle' });
    tlB.tween(SWEEP_DELAY, SWEEP_DUR, (t) => {
      const cut = areaB.left + t * (areaB.right - areaB.left);
      for (const item of drawnB) {
        item.path.setAttribute('d', pathUpTo(item.pts, cut));
        item.dots.forEach(({ p, node }) => node.setAttribute('opacity', p.px <= cut + 0.8 ? 1 : 0));
        if (t > 0 && t < 1) {
          const tipPt = pathTip(item.pts, cut);
          if (tipPt && tipPt.started) {
            item.tipDot.setAttribute('cx', tipPt.x.toFixed(1));
            item.tipDot.setAttribute('cy', tipPt.y.toFixed(1));
            item.tipDot.setAttribute('opacity', 1);
          }
        } else {
          item.tipDot.setAttribute('opacity', 0);
        }
      }
      ruleB.setAttribute('x1', cut); ruleB.setAttribute('x2', cut);
      const stp = Math.min(46875, Math.round((8000 + t * (46875 - 8000)) / 500) * 500);
      tagB.setAttribute('x', clamp(cut, areaB.left + 44, areaB.right - 44));
      tagB.textContent = T.stepAt(n(stp));
      headB.setAttribute('opacity', t > 0 && t < 1 ? 1 : 0);
    }, (t) => t);

    // 40K spike callout pops right on cue as the sweep crosses update 40,000 (~1640ms)!
    const spikeG = s('g', { 'pointer-events': 'none' }, svgB);
    const gx40 = xB(40000), gy40 = yB(35.06);
    s('circle', { cx: gx40, cy: gy40, r: 6.5, fill: 'none', stroke: C.s5, 'stroke-width': 1.8 }, spikeG);
    const spikeLbl = st(spikeG, gx40 - 11, gy40 - 10, T.trajPeak40k, Object.assign({
      fill: C.s5, 'font-size': stacked ? 10.8 : 12, 'font-weight': 700, 'text-anchor': 'end',
    }, haloAttrs(C, 3.2)));
    fit(spikeLbl, gx40 - areaB.left - 12, minSz);
    const t40k = SWEEP_DELAY + Math.round(SWEEP_DUR * ((40000 - 8000) / (46875 - 8000)));
    tlB.popGroup(spikeG, gx40, gy40, t40k, 420);

    // Collision-avoided right-edge final CORE values revealed right as sweep hits 46.9K
    const endsG = s('g', { 'pointer-events': 'none' }, svgB);
    const endVals = spread(seriesB.map((ser) => {
      const v = D.curves[ser.id].coreEnd;
      return { v, col: inkOf(ser), bold: ser.id === 'hydra', y: yB(v) };
    }), stacked ? 12.5 : 13.5, areaB.top + 6, areaB.bottom - 2);
    endVals.forEach((e) => {
      st(endsG, areaB.right + 8, e.ly + 4, e.v.toFixed(2), {
        fill: e.col, 'font-size': stacked ? 10.6 : 11.6, 'font-weight': e.bold ? 700 : 600,
      });
    });
    tlB.fade(endsG, SWEEP_DELAY + SWEEP_DUR - 40, 380);

    crosshair(svgB, areaB, coreSteps, xB, (step) => {
      const rows = seriesB.map((ser) => {
        const v = coreMaps[ser.id].get(step);
        return {
          key: ser.id, label: ser.name, color: ser.col,
          value: v === undefined ? '—' : v.toFixed(2),
          py: v === undefined ? undefined : yB(v),
          sortV: v === undefined ? -99 : -v,
        };
      }).sort((a, b) => a.sortV - b.sortV);
      return { title: T.stepAt(n(step)), rows };
    }, pWB, bothSvgs);

    const legEl = legend([
      ['Hydra', C.s1, '', 'hydra'],
      ['N-gram AttnRes-Canon', C.s4, '', 'ngram_canon_attnres'],
      ['Gated AttnRes-Canon', C.s5, '', 'canon_depth_lab'],
      ['AttnRes-Canon (v1)', C.s3, '', 'attnres_full_canon_abcd'],
      ['MSAR', C.s2, 'dash', 'msar'],
    ]);
    bindLegendHover(legEl, bothSvgs);
    host.appendChild(legEl);
  }

  // =========================================================================
  // FIGURE 6: Pre-registered 4K Indicator Study & Session Noise Floor
  // =========================================================================
  function drawIndicator(host, ctx) {
    const C = palette();
    const stacked = ctx.W < 680;
    const minSz = stacked ? 10.5 : 11.6;
    const panels = h('div', { class: 'panels' });
    if (!stacked) panels.style.gridTemplateColumns = 'minmax(0, 1.06fr) minmax(0, 1fr)';
    host.appendChild(panels);
    const [pWA, pWB] = stacked ? [Math.max(ctx.W, 300), Math.max(ctx.W, 300)] : panelWidths(ctx.W, 1.06, 1.0, 22);

    const orderIds = ['mini04000', '04000-ema', '04000-fork10', '04000-raw', '04000-trend1-raw', '04000-trend1-ema'];
    const byId = Object.fromEntries(D.indicators.confirmed4k.map((r) => [r.id, r]));
    const rows = orderIds.map((id) => byId[id]).filter(Boolean);

    const rowH = 44, topA = 10, botA = 36;
    const H = topA + rows.length * rowH + botA; // 310px shared by both panels

    // Panel A: 4K indicators paired horizontal bars
    const boxA = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.indA }), h('div', { class: 'fig-sub', text: T.indASub })]);
    panels.appendChild(boxA);
    const svgA = svgRoot(pWA, H, T.indA);
    boxA.appendChild(svgA);
    const tlA = ctx.timeline(svgA, 'indA');

    const padL = stacked ? 102 : 114, padR = 52;
    const xA = linear(0, 100, padL, pWA - padR);
    [0, 25, 50, 75, 100].forEach((p) => {
      s('line', { x1: xA(p), y1: topA, x2: xA(p), y2: H - botA, stroke: C.grid }, svgA);
      st(svgA, xA(p), H - 12, `${p}%`, { fill: C.muted, 'font-size': stacked ? 10.6 : 11.6, 'text-anchor': 'middle' });
    });

    rows.forEach((r, i) => {
      const y0 = topA + i * rowH;
      const win = r.id === '04000-trend1-ema';
      const g = s('g', { class: 'series', 'data-key': r.id }, svgA);
      if (win) s('rect', { x: 2, y: y0 + 1, width: pWA - 4, height: rowH - 3, rx: 8, fill: C.blueSoft, stroke: C.blueLine, 'stroke-width': 1 }, g);

      const nameN = st(g, padL - 9, y0 + 18, T.indLabels[r.id], {
        fill: win ? C.s1 : C.ink, 'font-size': stacked ? 11.2 : 12.2, 'font-weight': win ? 700 : 550, 'text-anchor': 'end',
      });
      fit(nameN, padL - 14, minSz);
      st(g, padL - 9, y0 + 34, T.indTau(r.tau.toFixed(2)), {
        fill: win ? C.blue : C.muted, 'font-size': stacked ? 10.5 : 11.6, 'text-anchor': 'end',
      });

      const w1 = Math.max(3, xA(r.closePct) - padL);
      const b1 = s('rect', { x: padL, y: y0 + 6, width: w1, height: 12, rx: 3.5, fill: C.s1, 'fill-opacity': win ? 1 : 0.6 }, g);
      const w2 = Math.max(3, xA(r.cov90Pct) - padL);
      const b2 = s('rect', { x: padL, y: y0 + 22, width: w2, height: 11, rx: 3.5, fill: C.s4, 'fill-opacity': win ? 1 : 0.5 }, g);

      const v1 = st(g, padL + w1 + 6, y0 + 16, `${r.closePct.toFixed(1)}%`, { fill: win ? C.s1 : C.soft, 'font-size': stacked ? 10.8 : 11.8, 'font-weight': win ? 700 : 550 });
      const v2 = st(g, padL + w2 + 6, y0 + 32, `${r.cov90Pct.toFixed(0)}%`, { fill: win ? C.s4 : C.muted, 'font-size': stacked ? 10.6 : 11.6, 'font-weight': win ? 650 : 450 });

      tlA.growWidth(b1, w1, i * 80, 500);
      tlA.growWidth(b2, w2, 45 + i * 80, 500);
      tlA.fade([v1, v2], 260 + i * 80, 320);

      const hit = s('rect', { class: 'hit', x: 0, y: y0, width: pWA, height: rowH - 2, fill: 'transparent' }, g);
      hoverMark(svgA, hit, r.id, () => ({
        title: T.indLabels[r.id],
        rows: [
          { label: T.indTip.close, value: `${r.closeOk}/${r.closeN} (${r.closePct.toFixed(1)}%)`, color: C.s1 },
          { label: T.indTip.cov90, value: `${r.cov90Pct.toFixed(0)}%`, color: C.s4 },
          { label: T.indTip.all, value: `${r.allPct.toFixed(1)}%` },
          { label: T.indTip.tau, value: r.tau.toFixed(2) },
          { label: T.indTip.r2, value: `${r.slope.toFixed(2)} / ${r.r2.toFixed(2)}` },
          { label: T.indTip.sd, value: r.rerunSd === null ? '—' : r.rerunSd.toFixed(5) },
        ],
      }));
    });

    // Panel B: the gaps the sessions acted on, against the tie bands measured with five seeds.
    // Names sit in a gutter and band names in their own rows at the top, so no line runs through any text.
    const boxB = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.indB }), h('div', { class: 'fig-sub', text: T.indBSub })]);
    panels.appendChild(boxB);
    const svgB = svgRoot(pWB, H, T.indB);
    boxB.appendChild(svgB);
    const tlB = ctx.timeline(svgB, 'indB');

    const gut = stacked ? 110 : 124;
    const mB = { l: gut, r: 16, t: 6, b: 48 };
    const xB = linear(0, 0.0021, mB.l, pWB - mB.r);
    const bandTop = mB.t, bandBot = H - mB.b;
    const headH = 58;

    const bandMeta = [
      { key: '02000-raw', val: 0.00192, fill: C.roseSoft, line: C.rose, lbl: T.indBandRaw, tipTitle: T.indBandTips[0] },
      { key: '02000-ema', val: 0.00123, fill: C.purpleSoft, line: C.purple, lbl: T.indBandEma, tipTitle: T.indBandTips[1] },
      { key: '02000-trend1-ema', val: 0.00109, fill: C.blueSoft, line: C.blue, lbl: T.indBandTrend, tipTitle: T.indBandTips[2] },
    ];
    const tbByKey = Object.fromEntries(D.indicators.tieBands.map((b) => [b.reading, b]));

    const bandFillLayer = s('g', {}, svgB);
    const rowLayer = s('g', {}, svgB);
    const bandEdgeLayer = s('g', { 'pointer-events': 'none' }, svgB);
    const bandHitLayer = s('g', {}, svgB);

    bandMeta.forEach((bm, idx) => {
      const x = xB(bm.val), ly = bandTop + 15 + idx * 17;
      const rect = s('rect', { x: xB(0), y: bandTop, width: x - xB(0), height: bandBot - bandTop, fill: bm.fill, 'fill-opacity': idx === 0 ? 0.74 : 0.66 }, bandFillLayer);
      const edge = s('line', { x1: x, y1: ly - 11, x2: x, y2: bandBot, stroke: bm.line, 'stroke-width': 1.35, 'stroke-dasharray': '3 3' }, bandEdgeLayer);
      const lblN = st(bandEdgeLayer, x - 6, ly, bm.lbl, { fill: bm.line, 'font-size': stacked ? 10.8 : 11.6, 'font-weight': 700, 'text-anchor': 'end' });
      fit(lblN, x - 10, minSz);
      tlB.growWidth(rect, x - xB(0), 60 + idx * 90, 520);
      tlB.fade([edge, lblN], 380 + idx * 90, 320);

      const hitEdge = s('rect', { class: 'hit', x: x - 8, y: bandTop, width: 16, height: bandBot - bandTop, fill: 'transparent' }, bandHitLayer);
      const tb = tbByKey[bm.key];
      if (tb) {
        hoverMark(svgB, hitEdge, null, () => ({
          title: bm.tipTitle,
          rows: [
            { label: T.indTip.sigma, value: tb.sigma.toFixed(5), color: bm.line },
            { label: T.indTip.band, value: tb.tie_band.toFixed(5) },
            { label: T.indTip.outAcc, value: `${tb.outside_correct} / ${tb.outside_total} (${((100 * tb.outside_correct) / tb.outside_total).toFixed(1)}%)` },
          ],
        }));
      }
    });

    // One row per gap: its name in the gutter, a dot at its size, the value right of the dot.
    const rowsTop = bandTop + headH, rowHB = (bandBot - rowsTop) / T.indSessPts.length;
    const fmtGap = (v) => (v < 0.0001 ? v.toFixed(5) : v.toFixed(4));
    s('line', { x1: xB(0), y1: bandTop, x2: xB(0), y2: bandBot, stroke: C.axis }, rowLayer);
    T.indSessPts.forEach(([name, sub, val, fullLbl], i) => {
      const cy = rowsTop + (i + 0.5) * rowHB, px = xB(val);
      const g = s('g', { class: 'series', 'data-key': `sess-${i}` }, rowLayer);
      s('line', { x1: 4, y1: rowsTop + i * rowHB, x2: pWB - mB.r, y2: rowsTop + i * rowHB, stroke: C.grid, 'stroke-width': 0.9 }, g);
      const nameN = st(g, gut - 11, cy - 2, name, { fill: C.ink, 'font-size': stacked ? 11.2 : 12.2, 'font-weight': 650, 'text-anchor': 'end' });
      fit(nameN, gut - 14, minSz);
      const subN = st(g, gut - 11, cy + 14, sub, { fill: C.muted, 'font-size': stacked ? 10.5 : 11.6, 'text-anchor': 'end' });
      fit(subN, gut - 14, minSz);
      const dot = s('circle', { cx: px, cy, r: 5.4, fill: C.s1, stroke: C.surface, 'stroke-width': 1.8 }, g);
      const valN = st(g, px + 11, cy + 4, fmtGap(val), Object.assign({
        fill: C.s1, 'font-size': stacked ? 11 : 12, 'font-weight': 700,
      }, haloAttrs(C, 3.4)));
      tlB.popCircle(dot, 5.4, 420 + i * 95, 360);
      tlB.fade(valN, 520 + i * 95, 340);

      const hit = s('rect', { class: 'hit', x: 0, y: rowsTop + i * rowHB, width: pWB, height: rowHB, fill: 'transparent' }, g);
      hoverMark(svgB, hit, `sess-${i}`, () => ({
        title: fullLbl,
        rows: [
          { label: T.indTip.gap, value: `${fmtGap(val)} BPB`, color: C.s1 },
          { label: T.indTip.ratio, value: `${((100 * val) / 0.00192).toFixed(val < 0.0001 ? 1 : 0)}%`, color: C.rose },
        ],
      }));
    });

    // X-axis
    s('line', { x1: mB.l, y1: bandBot, x2: pWB - mB.r, y2: bandBot, stroke: C.axis }, svgB);
    const xTicksB = pWB - mB.l - mB.r < 230 ? [0, 0.0010, 0.0020] : [0, 0.0005, 0.0010, 0.0015, 0.0020];
    xTicksB.forEach((v) => {
      const gx = xB(v);
      s('line', { x1: gx, y1: bandBot, x2: gx, y2: bandBot + 4, stroke: C.axis }, svgB);
      st(svgB, gx, bandBot + 19, v === 0 ? '0' : v.toFixed(4), { fill: C.muted, 'font-size': stacked ? 10.6 : 11.6, 'text-anchor': 'middle' });
    });
    const xLblB = st(svgB, (mB.l + pWB - mB.r) / 2, H - 6, T.indNoiseX, { fill: C.muted, 'font-size': stacked ? 10.8 : 11.8, 'text-anchor': 'middle' });
    fit(xLblB, pWB - 16, minSz);

    host.appendChild(legend([
      [T.indClose, C.s1, 'rect'],
      [T.indCov, C.s4, 'rect'],
      [T.indGapLeg, C.s1, 'dot'],
      [T.indBandLeg, C.rose, 'dash'],
    ]));
  }

  // =========================================================================
  // FIGURE 7: Search Collapse & FLOPs-Only Pricing Asymmetry
  // =========================================================================
  function drawSearchCollapse(host, ctx) {
    const C = palette();
    const stacked = ctx.W < 680;
    const minSz = stacked ? 10.5 : 11.6;
    const panels = h('div', { class: 'panels' });
    if (!stacked) panels.style.gridTemplateColumns = 'minmax(0, 0.96fr) minmax(0, 1.04fr)';
    host.appendChild(panels);
    const [pWA, pWB] = stacked ? [Math.max(ctx.W, 300), Math.max(ctx.W, 300)] : panelWidths(ctx.W, 0.96, 1.04, 22);
    const H = 316;

    // Panel A: Compute breakdown & noise share per session
    const boxA = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.colA }), h('div', { class: 'fig-sub', text: T.colASub })]);
    panels.appendChild(boxA);
    const svgA = svgRoot(pWA, H, T.colA);
    boxA.appendChild(svgA);
    const tlA = ctx.timeline(svgA, 'colA');

    const padL = stacked ? 90 : 98, padR = 12, topA = 16, botA = 36;
    const rowH = Math.floor((H - topA - botA) / Math.max(1, D.sessions.length));
    const barW = Math.max(120, pWA - padL - padR);
    const xA = linear(0, 100, padL, padL + barW);

    [0, 25, 50, 75, 100].forEach((p) => {
      const gx = xA(p);
      s('line', { x1: gx, y1: topA, x2: gx, y2: H - botA, stroke: C.grid }, svgA);
      st(svgA, gx, H - 10, `${p}%`, {
        fill: C.muted, 'font-size': stacked ? 10.6 : 11.6, 'text-anchor': p === 100 ? 'end' : p === 0 ? 'start' : 'middle',
      });
    });

    const defsA = s('defs', {}, svgA);
    const rowOff = Math.max(0, Math.floor((rowH - 50) / 2));
    D.sessions.forEach((sess, i) => {
      const y0 = topA + i * rowH + rowOff;
      const g = s('g', { class: 'series', 'data-key': sess.id }, svgA);

      const nLbl = st(g, padL - 9, y0 + 19, sess.short, { fill: C.ink, 'font-size': stacked ? 12 : 13, 'font-weight': 700, 'text-anchor': 'end' });
      fit(nLbl, padL - 12, minSz);
      const sLbl = st(g, padL - 9, y0 + 40, T.colSteps(sess.stepsInsideNoise, sess.comparedSteps), { fill: C.muted, 'font-size': stacked ? 10.6 : 11.6, 'text-anchor': 'end' });
      fit(sLbl, padL - 12, minSz);

      const clipId = `col-clip-${i}`;
      const cp = s('clipPath', { id: clipId }, defsA);
      const cpRect = s('rect', { x: padL, y: y0 + 2, width: barW, height: 24 }, cp);
      const stackG = s('g', { 'clip-path': `url(#${clipId})` }, g);
      const segs = [
        [sess.shareControl, C.neutral],
        [sess.shareCode, C.s3],
        [sess.shareConfig, C.s2],
      ];
      let acc = 0;
      const shares = [];
      segs.forEach(([pct, col]) => {
        const x1 = xA(acc), w = Math.max(0, xA(acc + pct) - x1);
        if (w > 0.4) s('rect', { x: x1, y: y0 + 3, width: w, height: 20, rx: 3, fill: col }, stackG);
        if (w >= 18) {
          shares.push(st(g, x1 + w / 2, y0 - 3, `${pct.toFixed(1)}%`, {
            fill: C.soft, 'font-size': stacked ? 10.5 : 11, 'font-weight': 600, 'text-anchor': 'middle',
          }));
        }
        acc += pct;
      });
      tlA.growWidth(cpRect, barW, i * 100, 540);
      tlA.fade(shares, 320 + i * 100, 320);

      // Noise bar beneath (tall enough for crisp 11.5px-12px label inside)
      s('rect', { x: padL, y: y0 + 29, width: barW, height: 18, rx: 4, fill: C.wash }, g);
      const nw = Math.max(4, xA(sess.shareInsideNoise) - padL);
      const nb = s('rect', { x: padL, y: y0 + 29, width: nw, height: 18, rx: 4, fill: C.s4 }, g);
      tlA.growWidth(nb, nw, 120 + i * 100, 520);

      const noiseTxt = T.colNoiseIn(sess.shareInsideNoise.toFixed(1));
      const probe = st(g, 0, -99, noiseTxt, { 'font-size': stacked ? 10.8 : 11.8, 'font-weight': 700 });
      const insideNoise = nw >= (probe.getComputedTextLength ? probe.getComputedTextLength() : noiseTxt.length * 6.6) + 16;
      probe.remove();
      const tagN = st(g, insideNoise ? padL + nw - 7 : padL + nw + 6, y0 + 42, noiseTxt, Object.assign({
        fill: insideNoise ? C.onFill : C.s4, 'font-size': stacked ? 10.8 : 11.8, 'font-weight': 700,
        'text-anchor': insideNoise ? 'end' : 'start',
      }, insideNoise ? {} : haloAttrs(C, 2.8)));
      fit(tagN, insideNoise ? nw - 12 : padL + barW - (padL + nw + 8), minSz);
      tlA.fade(tagN, 380 + i * 100, 320);

      if (i < D.sessions.length - 1) {
        const sepY = topA + (i + 1) * rowH;
        s('line', { x1: 6, y1: sepY, x2: pWA - 6, y2: sepY, stroke: C.grid, 'stroke-width': 0.9, opacity: 0.75 }, svgA);
      }

      const hit = s('rect', { class: 'hit', x: 0, y: topA + i * rowH, width: pWA, height: rowH - 2, fill: 'transparent' }, g);
      hoverMark(svgA, hit, sess.id, () => ({
        title: `${sess.agent} · ${sess.submissionName}`,
        rows: [
          { label: T.colTip.ctrl, value: `${sess.shareControl.toFixed(1)}%`, color: C.neutral },
          { label: T.colTip.code, value: `${sess.shareCode.toFixed(1)}%`, color: C.s3 },
          { label: T.colTip.cfg, value: `${sess.shareConfig.toFixed(1)}%`, color: C.s2 },
          { label: T.colTip.noise, value: `${sess.shareInsideNoise.toFixed(1)}%`, color: C.s4 },
          { label: T.colTip.steps, value: `${sess.stepsInsideNoise} / ${sess.comparedSteps}` },
        ],
      }));
    });

    // Panel B: Visual FLOPs-gate bar comparison (+0.0005% vs +1.0% cap vs +2.05%) + 1.86B memory cap meter
    const boxB = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.colB }), h('div', { class: 'fig-sub', text: T.colBSub })]);
    panels.appendChild(boxB);
    const svgB = svgRoot(pWB, H, T.colB);
    boxB.appendChild(svgB);
    const tlB = ctx.timeline(svgB, 'colB');

    const bL = 8, bR = 10, trackW = Math.max(200, pWB - bL - bR);
    const xG = linear(0, 2.35, bL, bL + trackW);
    const gateX = xG(1.0);

    // Subtle rejected zone wash right of +1.0% cap
    const rejZone = s('rect', { x: gateX, y: 26, width: bL + trackW - gateX, height: 136, rx: 4, fill: C.roseSoft, opacity: 0.55 }, svgB);
    tlB.fade(rejZone, 0, 360);

    // Axis ticks at bottom of FLOPs chart (y = 162)
    s('line', { x1: bL, y1: 162, x2: bL + trackW, y2: 162, stroke: C.axis }, svgB);
    [0, 1.0, 2.0].forEach((v) => {
      const gx = xG(v);
      s('line', { x1: gx, y1: 162, x2: gx, y2: 166, stroke: C.axis }, svgB);
      st(svgB, gx, 180, v === 0 ? '0%' : `+${v.toFixed(1)}%`, {
        fill: v === 1.0 ? C.rose : C.muted, 'font-size': stacked ? 10.6 : 11.6, 'font-weight': v === 1.0 ? 700 : 400,
        'text-anchor': v === 0 ? 'start' : 'middle',
      });
    });

    // Vertical +1.0% admission gate drawn behind text (with clean text halos) + crisp breach tick over the MoE bar
    const gateG = s('g', { 'pointer-events': 'none' }, svgB);
    s('line', { x1: gateX, y1: 23, x2: gateX, y2: 30, stroke: C.roseStrong, 'stroke-width': 1.7, opacity: 0.8 }, gateG);
    s('line', { x1: gateX, y1: 150, x2: gateX, y2: 162, stroke: C.roseStrong, 'stroke-width': 1.7, opacity: 0.8 }, gateG);
    const pillTxt = st(gateG, gateX, 17, T.colGateTag, { fill: C.rose, 'font-size': stacked ? 10.6 : 11.6, 'font-weight': 700, 'text-anchor': 'middle' });
    const pw = Math.ceil((pillTxt.getComputedTextLength ? pillTxt.getComputedTextLength() : 66) + 14);
    const pillR = s('rect', { x: gateX - pw / 2, y: 2, width: pw, height: 21, rx: 10.5, fill: C.surface, stroke: C.roseLine, 'stroke-width': 1.1 }, gateG);
    gateG.insertBefore(pillR, pillTxt);
    tlB.fade(gateG, 80, 360);

    // Two visual FLOPs bars
    T.colFlopRows.forEach(([title, val, stat, subTag, kind, tipRows], i) => {
      const y0 = 32 + i * 64;
      const g = s('g', { class: 'series', 'data-key': `flop-${i}` }, svgB);
      const tLbl = st(g, bL, y0 + 14, title, Object.assign({ fill: C.ink, 'font-size': stacked ? 11.6 : 12.6, 'font-weight': 700 }, haloAttrs(C, 4.4)));
      fit(tLbl, trackW, minSz);

      const barY = y0 + 22, barH = 26;
      s('rect', { x: bL, y: barY, width: trackW, height: barH, rx: 5, fill: C.wash }, g);
      const isOk = kind === 'ok';
      const bw = isOk ? 5 : Math.max(10, xG(val) - bL);
      const col = isOk ? C.s1 : C.s4;
      const bar = s('rect', { x: bL, y: barY, width: bw, height: barH, rx: isOk ? 2.5 : 5, fill: col }, g);
      tlB.growWidth(bar, bw, 160 + i * 160, 560);

      if (isOk) {
        // Subtle dashed gate tick across the light bar track behind label
        s('line', { x1: gateX, y1: barY - 3, x2: gateX, y2: barY + barH + 3, stroke: C.roseStrong, 'stroke-width': 1.7, 'stroke-dasharray': '4 3', opacity: 0.8, 'pointer-events': 'none' }, g);
        const sLbl = st(g, bL + bw + 9, barY + 17.5, stat, { fill: C.s1, 'font-size': stacked ? 12.6 : 14, 'font-weight': 700 });
        const sW = sLbl.getComputedTextLength ? sLbl.getComputedTextLength() : 68;
        // The note starts right of the limit when the value ends left of it, so the tick never crosses text.
        const tagX = bL + bw + 9 + sW + 8 < gateX ? gateX + 9 : bL + bw + 9 + sW + 10;
        const tagLbl = st(g, tagX, barY + 17, subTag, { fill: C.blue, 'font-size': stacked ? 10.6 : 11.6, 'font-weight': 650 });
        fit(tagLbl, bL + trackW - tagX - 6, minSz);
        tlB.fade([sLbl, tagLbl], 300, 360);
      } else {
        // Crisp light dashed breach marker slicing cleanly across the +2.05% rose bar right at +1.0%
        s('line', { x1: gateX, y1: barY - 3, x2: gateX, y2: barY, stroke: C.roseStrong, 'stroke-width': 1.7, opacity: 0.8, 'pointer-events': 'none' }, g);
        s('line', { x1: gateX, y1: barY + barH, x2: gateX, y2: barY + barH + 3, stroke: C.roseStrong, 'stroke-width': 1.7, opacity: 0.8, 'pointer-events': 'none' }, g);
        const breach = s('line', { x1: gateX, y1: barY + 2, x2: gateX, y2: barY + barH - 2, stroke: C.onFill, 'stroke-width': 1.8, 'stroke-dasharray': '3 3', opacity: 0.85, 'pointer-events': 'none' }, g);
        tlB.fade(breach, 500, 280);
        const sLbl = st(g, bL + bw - 9, barY + 17.5, stat, {
          fill: C.onFill, 'font-size': stacked ? 11.4 : 12.6, 'font-weight': 700, 'text-anchor': 'end',
        });
        fit(sLbl, bw - 16, minSz);
        tlB.fade(sLbl, 560, 340);
      }

      const hit = s('rect', { class: 'hit', x: bL, y: y0, width: trackW, height: 54, fill: 'transparent' }, g);
      hoverMark(svgB, hit, `flop-${i}`, () => ({
        title,
        rows: tipRows.map(([k, v], j) => ({ label: k, value: v, color: j === 0 ? col : undefined })),
      }));
    });

    // Section 2: Hidden memory cap visual meter (0 -> 2.0B, cap at ~1.86B)
    const memG = s('g', { class: 'series', 'data-key': 'mem-cap' }, svgB);
    const memY = 200;
    const xM = linear(0, 2.0, bL, bL + trackW);
    st(memG, bL, memY + 12, T.colMemTitle, { fill: C.ink, 'font-size': stacked ? 11.6 : 12.5, 'font-weight': 700 });
    st(memG, bL + trackW, memY + 12, T.colMemCap, { fill: C.purple, 'font-size': stacked ? 11.6 : 12.5, 'font-weight': 700, 'text-anchor': 'end' });
    s('rect', { x: bL, y: memY + 20, width: trackW, height: 18, rx: 5, fill: C.wash }, memG);
    const capX = xM(1.86), hyX = xM(1.78), ngX = xM(1.85);
    const mFill = s('rect', { x: bL, y: memY + 20, width: ngX - bL, height: 18, rx: 5, fill: C.purpleSoft, stroke: C.purple, 'stroke-width': 1.25 }, memG);
    tlB.growWidth(mFill, ngX - bL, 520, 520);
    s('line', { x1: capX, y1: memY + 16, x2: capX, y2: memY + 42, stroke: C.purple, 'stroke-width': 1.8, 'stroke-dasharray': '3 2' }, memG);
    const dHy = s('circle', { cx: hyX, cy: memY + 29, r: 4.4, fill: C.s1, stroke: C.surface, 'stroke-width': 1.6 }, memG);
    const dNg = s('circle', { cx: ngX, cy: memY + 29, r: 4.4, fill: C.s4, stroke: C.surface, 'stroke-width': 1.6 }, memG);
    tlB.popCircle(dHy, 4.4, 880, 340);
    tlB.popCircle(dNg, 4.4, 960, 340);

    const mTag = st(memG, bL, memY + 56, 'Hydra 1.78B · N-gram 1.85B', { fill: C.soft, 'font-size': stacked ? 10.8 : 11.6, 'font-weight': 600 });
    fit(mTag, trackW, minSz);
    tlB.fade(mTag, 960, 340);

    const hitMem = s('rect', { class: 'hit', x: bL, y: memY - 2, width: trackW, height: 64, fill: 'transparent' }, memG);
    hoverMark(svgB, hitMem, 'mem-cap', () => ({
      title: `${T.colMemTitle} (${T.colMemCap})`,
      rows: T.colMemTip.map(([k, v], j) => ({ label: k, value: v, color: j === 0 ? C.purple : j === 1 ? C.s1 : j === 2 ? C.s4 : undefined })),
    }));

    // Section 3: Crisp 1-line footer takeaway pill
    const ftG = s('g', {}, svgB);
    s('rect', { x: bL, y: 274, width: trackW, height: 34, rx: 9, fill: C.wash }, ftG);
    const ftN = st(ftG, bL + trackW / 2, 295.5, T.colStackNote, {
      fill: C.soft, 'font-size': stacked ? 10.6 : 11.8, 'font-weight': 650, 'text-anchor': 'middle',
    });
    fit(ftN, trackW - 18, minSz);
    tlB.fade(ftG, 1020, 380);

    host.appendChild(legend([
      [T.colLeg[0], C.neutral, 'rect'],
      [T.colLeg[1], C.s3, 'rect'],
      [T.colLeg[2], C.s2, 'rect'],
      [T.colLeg[3], C.s4, 'rect'],
    ]));
  }

  // =========================================================================
  // FIGURE 8: Gym-Side Prior-Art Verification & 10-Session Backtest
  // =========================================================================
  function drawPriorArt(host, ctx) {
    const C = palette();
    const stacked = ctx.W < 680;
    const minSz = stacked ? 10.5 : 11.5;
    const panels = h('div', { class: 'panels' });
    if (!stacked) panels.style.gridTemplateColumns = 'minmax(0, 0.96fr) minmax(0, 1.04fr)';
    host.appendChild(panels);
    const [pWA, pWB] = stacked ? [Math.max(ctx.W, 300), Math.max(ctx.W, 300)] : panelWidths(ctx.W, 0.96, 1.04, 22);
    const H = 324;

    // Panel A: 4 concise signal pills -> Operator Index -> 4 concise verdict cards
    const boxA = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.paA })]);
    panels.appendChild(boxA);
    const svgA = svgRoot(pWA, H, T.paA);
    boxA.appendChild(svgA);
    const tlA = ctx.timeline(svgA, 'paA');

    const defsA = s('defs', {}, svgA);
    for (const [id, col] of [['blue', C.blue], ['purple', C.purple]]) {
      const mk = s('marker', {
        id: `pa-arr-${id}`, viewBox: '0 0 8 8', refX: 6.5, refY: 4,
        markerWidth: 6.5, markerHeight: 6.5, orient: 'auto',
      }, defsA);
      s('path', { d: 'M0.5,0.8 L7.5,4 L0.5,7.2 z', fill: col }, mk);
    }

    const sw = (pWA - 20) / 2, sh = 36;
    const leftMid = 4 + sw / 2, rightMid = 4 + sw + 12 + sw / 2;

    T.paSignals.forEach(([title, tipRows], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 4 + col * (sw + 12), y = 6 + row * (sh + 8);
      const g = s('g', { class: 'series', 'data-key': `sig-${i}` }, svgA);
      s('rect', { x, y, width: sw, height: sh, rx: 9, fill: C.blueSoft, stroke: C.blueLine, 'stroke-width': 1.15 }, g);
      s('circle', { cx: x + 14, cy: y + sh / 2, r: 3.5, fill: C.s1 }, g);
      const kN = st(g, x + 24, y + 22.5, title, { fill: C.s1, 'font-size': stacked ? 11.4 : 12.5, 'font-weight': 700 });
      fit(kN, sw - 32, minSz);
      tlA.fade(g, i * 70, 340, 5);

      const hit = s('rect', { class: 'hit', x, y, width: sw, height: sh, rx: 9, fill: 'transparent' }, g);
      hoverMark(svgA, hit, `sig-${i}`, () => ({
        title,
        rows: tipRows.map(([label, value], j) => ({ label, value, color: j === 0 ? C.s1 : undefined })),
      }));
    });

    // Flow connectors: Signals -> Operator Index
    const iy = 116;
    const c1a = s('path', {
      d: `M${leftMid},86 L${leftMid},99 Q${leftMid},104 ${leftMid + 6},104 L${pWA / 2 - 14},104 L${pWA / 2 - 14},${iy - 4}`,
      fill: 'none', stroke: C.blue, 'stroke-width': 1.5, 'marker-end': 'url(#pa-arr-blue)',
    }, svgA);
    const c1b = s('path', {
      d: `M${rightMid},86 L${rightMid},99 Q${rightMid},104 ${rightMid - 6},104 L${pWA / 2 + 14},104 L${pWA / 2 + 14},${iy - 4}`,
      fill: 'none', stroke: C.blue, 'stroke-width': 1.5, 'marker-end': 'url(#pa-arr-blue)',
    }, svgA);
    tlA.drawPath(c1a, 240, 320);
    tlA.drawPath(c1b, 240, 320);

    // Middle Operator Index banner
    const idxG = s('g', { class: 'series', 'data-key': 'pa-index' }, svgA);
    s('rect', { x: 4, y: iy, width: pWA - 8, height: 38, rx: 10, fill: C.purpleSoft, stroke: C.purpleLine, 'stroke-width': 1.3 }, idxG);
    const idxLbl = st(idxG, pWA / 2, iy + 23.5, T.paIndex, {
      fill: C.purple, 'font-size': stacked ? 11 : 12.2, 'font-weight': 700, 'text-anchor': 'middle',
    });
    fit(idxLbl, pWA - 22, minSz);
    tlA.fade(idxG, 360, 360);
    const hitIdx = s('rect', { class: 'hit', x: 4, y: iy, width: pWA - 8, height: 38, rx: 10, fill: 'transparent' }, idxG);
    hoverMark(svgA, hitIdx, 'pa-index', () => ({
      title: LANG === 'en' ? 'Operator Prior-Art Index' : '运营方静态先验索引',
      rows: T.paIndexTip.map(([label, value], j) => ({ label, value, color: j === 0 ? C.purple : undefined })),
    }));

    // Flow connectors: Operator Index -> 4 Verdicts
    const vy0 = 184;
    const c2a = s('path', {
      d: `M${pWA / 2 - 14},${iy + 38} L${pWA / 2 - 14},${iy + 50} L${leftMid + 6},${iy + 50} Q${leftMid},${iy + 50} ${leftMid},${iy + 55} L${leftMid},${vy0 - 4}`,
      fill: 'none', stroke: C.purple, 'stroke-width': 1.5, 'marker-end': 'url(#pa-arr-purple)',
    }, svgA);
    const c2b = s('path', {
      d: `M${pWA / 2 + 14},${iy + 38} L${pWA / 2 + 14},${iy + 50} L${rightMid - 6},${iy + 50} Q${rightMid},${iy + 50} ${rightMid},${iy + 55} L${rightMid},${vy0 - 4}`,
      fill: 'none', stroke: C.purple, 'stroke-width': 1.5, 'marker-end': 'url(#pa-arr-purple)',
    }, svgA);
    tlA.drawPath(c2a, 460, 320);
    tlA.drawPath(c2b, 460, 320);

    // Bottom 2x2 verdicts (clean 2-line cards: bold mono tag + 1 concise verdict line)
    const vtone = {
      ok: { bg: C.blueSoft, bd: C.blueLine, dot: C.s1 },
      err: { bg: C.roseSoft, bd: C.roseStrong, dot: C.s4 },
      warn: { bg: C.purpleSoft, bd: C.purpleLine, dot: C.purple },
    };
    const vh = 62;
    T.paVerdicts.forEach(([v, eff, kind, tipRows], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 4 + col * (sw + 12), y = vy0 + row * (vh + 10);
      const tn = vtone[kind];
      const g = s('g', { class: 'series', 'data-key': `ver-${i}` }, svgA);
      s('rect', { x, y, width: sw, height: vh, rx: 10, fill: tn.bg, stroke: tn.bd, 'stroke-width': kind === 'err' ? 1.6 : 1.15 }, g);
      s('circle', { cx: x + 14, cy: y + 21, r: 3.8, fill: tn.dot }, g);
      const vN = st(g, x + 23, y + 25, v, { fill: C.ink, 'font-size': stacked ? 11.4 : 12.4, 'font-weight': 700, 'font-family': 'var(--mono)' });
      fit(vN, sw - 30, minSz);
      const eN = st(g, x + 12, y + 48, eff, { fill: kind === 'err' ? C.rose : C.soft, 'font-size': stacked ? 10.8 : 11.8, 'font-weight': kind === 'err' ? 650 : 500 });
      fit(eN, sw - 22, minSz);
      tlA.fade(g, 580 + i * 75, 360, 5);

      const hit = s('rect', { class: 'hit', x, y, width: sw, height: vh, rx: 10, fill: 'transparent' }, g);
      hoverMark(svgA, hit, `ver-${i}`, () => ({
        title: v,
        rows: tipRows.map(([label, value], j) => ({ label, value, color: j === 0 ? tn.dot : undefined })),
      }));
    });

    // Panel B: 5 spacious highest-impact comparison bars (preserving all verified counts, incl. paired 80 vs 0 for Opus 5.5)
    const boxB = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.paB })]);
    panels.appendChild(boxB);
    const svgB = svgRoot(pWB, H, T.paB);
    boxB.appendChild(svgB);
    const tlB = ctx.timeline(svgB, 'paB');

    const padL = 6, valCol = 78, barMax = Math.max(100, pWB - padL - valCol - 10), rowH = 62;
    T.paBars.forEach((item, i) => {
      const y0 = 10 + i * rowH;
      const pct = item.den > 0 ? item.num / item.den : 0;
      const barCol = C[item.col] || C.s1;
      const g = s('g', { class: 'series', 'data-key': `bar-${i}` }, svgB);
      const lblN = st(g, padL, y0 + 16, item.label, { fill: C.ink, 'font-size': stacked ? 11.6 : 12.6, 'font-weight': 650 });
      fit(lblN, pWB - padL - 8, minSz);

      const isPaired = item.num2 !== undefined;
      if (!isPaired) {
        s('rect', { x: padL, y: y0 + 25, width: barMax, height: 18, rx: 5, fill: C.wash }, g);
        const bw = Math.max(4, pct * barMax);
        const b = s('rect', { x: padL, y: y0 + 25, width: bw, height: 18, rx: 5, fill: barCol }, g);
        tlB.growWidth(b, bw, i * 95, 520);
      } else {
        // Paired bar for Opus 5.5: top = Gym reconstructed (80/81), bottom = self-declared (0/81 rose tick)
        s('rect', { x: padL, y: y0 + 23, width: barMax, height: 10, rx: 3, fill: C.wash }, g);
        const bw1 = Math.max(4, pct * barMax);
        const b1 = s('rect', { x: padL, y: y0 + 23, width: bw1, height: 10, rx: 3, fill: barCol }, g);
        tlB.growWidth(b1, bw1, i * 95, 520);
        s('rect', { x: padL, y: y0 + 36, width: barMax, height: 9, rx: 3, fill: C.wash }, g);
        const zTick = s('rect', { x: padL, y: y0 + 35, width: 4.5, height: 11, rx: 2, fill: C[item.col2] || C.s4 }, g);
        tlB.fade(zTick, i * 95 + 240, 320);
      }

      const valN = st(g, padL + barMax + 10, y0 + 38, item.txt, {
        fill: item.col === 's4' || isPaired ? C.s4 : C.ink, 'font-size': stacked ? 11.6 : 12.8, 'font-weight': 700,
      });
      fit(valN, valCol - 4, minSz);
      tlB.fade(valN, 220 + i * 95, 340);

      const hit = s('rect', { class: 'hit', x: 0, y: y0, width: pWB, height: rowH - 6, fill: 'transparent' }, g);
      hoverMark(svgB, hit, `bar-${i}`, () => ({
        title: item.label,
        rows: isPaired ? [
          { label: LANG === 'en' ? 'Gym found' : 'Gym 还原', value: `${item.num} / ${item.den} (${(100 * pct).toFixed(1)}%)`, color: barCol },
          { label: LANG === 'en' ? 'Self-declared' : 'Agent 自述', value: `${item.num2} / ${item.den} (0.0%)`, color: C[item.col2] || C.s4 },
          { label: LANG === 'en' ? 'Note' : '说明', value: item.note },
        ] : [
          { label: LANG === 'en' ? 'Count' : '统计', value: `${item.txt} (${(100 * pct).toFixed(1)}%)`, color: barCol },
          { label: LANG === 'en' ? 'Note' : '说明', value: item.note },
        ],
      }));
    });
  }

  // =========================================================================
  // FIGURE 9: Freedom vs Friction — 106-Op Audit & 19 Probes
  // =========================================================================
  function drawFreedom(host, ctx) {
    const C = palette();
    const stacked = ctx.W < 680;
    const minSz = stacked ? 10.5 : 11.5;
    const panels = h('div', { class: 'panels' });
    if (!stacked) panels.style.gridTemplateColumns = 'minmax(0, 0.96fr) minmax(0, 1.04fr)';
    host.appendChild(panels);
    const [pWA, pWB] = stacked ? [Math.max(ctx.W, 300), Math.max(ctx.W, 300)] : panelWidths(ctx.W, 0.96, 1.04, 22);
    const H = 352;

    // Panel A: 106 operators breakdown
    const boxA = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.frA })]);
    panels.appendChild(boxA);
    const svgA = svgRoot(pWA, H, T.frA);
    boxA.appendChild(svgA);
    const tlA = ctx.timeline(svgA, 'frA');

    const bw = pWA - 12, total = 106, barY = 28, barH = 30;
    const segCols = [C.s1, C.s5, C.s4];
    const defsA = s('defs', {}, svgA);
    const cp = s('clipPath', { id: 'fr-bar-clip' }, defsA);
    const cpRect = s('rect', { x: 6, y: barY - 2, width: bw, height: barH + 4 }, cp);
    const segGroup = s('g', { 'clip-path': 'url(#fr-bar-clip)' }, svgA);

    let sx = 6;
    const sliceMeta = [];
    T.frOps.forEach(([label, count], i) => {
      const rawW = (count / total) * bw;
      const w = Math.max(8, rawW - 2);
      const sg = s('g', { class: 'series', 'data-key': `op-${i}` }, segGroup);
      s('rect', { x: sx, y: barY, width: w, height: barH, rx: 6, fill: segCols[i] }, sg);
      if (rawW > 30) {
        st(sg, sx + w / 2, barY + 20, String(count), { fill: C.onFill, 'font-size': 13.8, 'font-weight': 700, 'text-anchor': 'middle' });
      } else {
        const midX = sx + w / 2;
        const callG = s('g', { class: 'series', 'data-key': `op-${i}` }, svgA);
        s('line', { x1: midX, y1: barY - 1, x2: midX, y2: 16, stroke: segCols[i], 'stroke-width': 1.6 }, callG);
        st(callG, midX, 13, String(count), { fill: segCols[i], 'font-size': 12.5, 'font-weight': 700, 'text-anchor': 'middle' });
        tlA.fade(callG, 360, 320);
      }
      sliceMeta.push({ x: sx, w, i, label, col: segCols[i] });
      sx += rawW;
    });
    tlA.growWidth(cpRect, bw, 40, 580);

    sliceMeta.forEach(({ x, w, i, label, col }) => {
      const hit = s('rect', { class: 'hit', x: x - 2, y: barY - 4, width: Math.max(w + 4, 16), height: barH + 8, fill: 'transparent' }, svgA);
      hoverMark(svgA, hit, `op-${i}`, () => ({
        title: label,
        rows: T.frOpTips[i].map(([k, v], j) => ({ label: k, value: v, color: j === 0 ? col : undefined })),
      }));
    });

    // 3 airy op-class cards (1 bold title+count row + 1 crisp keyword line at 12px)
    const cardTone = [
      { bg: C.blueSoft, bd: C.blueLine, dot: C.s1 },
      { bg: C.purpleSoft, bd: C.purpleLine, dot: C.s5 },
      { bg: C.roseSoft, bd: C.roseLine, dot: C.s4 },
    ];
    T.frOps.forEach(([label, count, keywords], i) => {
      const y0 = 74 + i * 92;
      const tn = cardTone[i];
      const g = s('g', { class: 'series', 'data-key': `op-${i}` }, svgA);
      s('rect', { x: 6, y: y0, width: bw, height: 80, rx: 11, fill: tn.bg, stroke: tn.bd, 'stroke-width': 1.25 }, g);
      s('circle', { cx: 20, cy: y0 + 25, r: 4.5, fill: tn.dot }, g);
      const cntTxt = `${count} (${((100 * count) / total).toFixed(1)}%)`;
      const cntN = st(g, 6 + bw - 13, y0 + 29, cntTxt, { fill: C.ink, 'font-size': stacked ? 12 : 13, 'font-weight': 700, 'text-anchor': 'end' });
      const cntW = cntN.getComputedTextLength ? cntN.getComputedTextLength() : 84;
      const lblN = st(g, 32, y0 + 29, label, { fill: C.ink, 'font-size': stacked ? 12.4 : 13.5, 'font-weight': 700 });
      fit(lblN, Math.max(70, bw - cntW - 48), minSz);
      const exN = st(g, 20, y0 + 58, keywords, { fill: C.soft, 'font-size': stacked ? 11 : 12, 'font-weight': 500 });
      fit(exN, bw - 30, minSz);
      tlA.fade(g, 180 + i * 100, 380, 5);

      const hit = s('rect', { class: 'hit', x: 6, y: y0, width: bw, height: 80, rx: 11, fill: 'transparent' }, g);
      hoverMark(svgA, hit, `op-${i}`, () => ({
        title: label,
        rows: T.frOpTips[i].map(([k, v], j) => ({ label: k, value: v, color: j === 0 ? tn.dot : undefined })),
      }));
    });

    // Panel B: 5 crisp visual probe-outcome strips (title + status pill + 1 short line; full examples in tooltip)
    const boxB = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.frB })]);
    panels.appendChild(boxB);
    const svgB = svgRoot(pWB, H, T.frB);
    boxB.appendChild(svgB);
    const tlB = ctx.timeline(svgB, 'frB');

    const ptone = {
      ok: { bg: C.blueSoft, bd: C.blueLine, dot: C.s1, pillBg: C.surface, pillInk: C.s1 },
      blue: { bg: C.surface, bd: C.blueLine, dot: C.s3, pillBg: C.blueSoft, pillInk: C.blue },
      muted: { bg: C.wash, bd: C.axis, dot: C.neutral, pillBg: C.surface, pillInk: C.soft },
      err: { bg: C.roseSoft, bd: C.roseStrong, dot: C.s4, pillBg: C.s4, pillInk: C.onFill },
      warn: { bg: C.purpleSoft, bd: C.purpleLine, dot: C.s5, pillBg: C.surface, pillInk: C.s5 },
    };
    const rh = 60, rgap = 9;
    T.frProbes.forEach(([cat, badge, summary, kind, tipRows], i) => {
      const y0 = 6 + i * (rh + rgap);
      const tn = ptone[kind];
      const g = s('g', { class: 'series', 'data-key': `probe-${i}` }, svgB);
      s('rect', { x: 4, y: y0, width: pWB - 8, height: rh, rx: 10, fill: tn.bg, stroke: tn.bd, 'stroke-width': kind === 'err' ? 1.6 : 1.15 }, g);
      s('circle', { cx: 18, cy: y0 + 21, r: 4.4, fill: tn.dot }, g);

      // Right-aligned visual status badge pill
      const bTxt = st(g, 0, y0 + 24.5, badge, { fill: tn.pillInk, 'font-size': stacked ? 10.6 : 11.6, 'font-weight': 700, 'text-anchor': 'middle' });
      const bW = Math.max(54, Math.ceil((bTxt.getComputedTextLength ? bTxt.getComputedTextLength() : 54) + 16));
      const bX = pWB - 14 - bW;
      const bRect = s('rect', { x: bX, y: y0 + 10, width: bW, height: 21, rx: 10.5, fill: tn.pillBg, stroke: kind === 'err' ? tn.dot : tn.bd, 'stroke-width': 1 }, g);
      g.insertBefore(bRect, bTxt);
      bTxt.setAttribute('x', bX + bW / 2);

      const catN = st(g, 30, y0 + 25, cat, { fill: C.ink, 'font-size': stacked ? 12 : 13, 'font-weight': 700 });
      fit(catN, Math.max(80, bX - 38), minSz);
      const sumN = st(g, 30, y0 + 47, summary, { fill: C.muted, 'font-size': stacked ? 10.8 : 11.8, 'font-weight': 500 });
      fit(sumN, pWB - 44, minSz);
      tlB.fade(g, 100 + i * 85, 380, 5);

      const hit = s('rect', { class: 'hit', x: 4, y: y0, width: pWB - 8, height: rh, rx: 10, fill: 'transparent' }, g);
      hoverMark(svgB, hit, `probe-${i}`, () => ({
        title: `${cat} · ${badge}`,
        rows: tipRows.map(([k, v], j) => ({ label: k, value: v, color: j === 0 ? tn.dot : undefined })),
      }));
    });
  }

  // ---------- render engine ----------
  const FIGURES = {
    'gym-arch': drawGymArch,
    'session-loop': drawSessionLoop,
    'sessions-overview': drawSessions,
    'formal-scatter': drawScatter,
    'formal-trajectories': drawTrajectories,
    'indicator-study': drawIndicator,
    'search-collapse': drawSearchCollapse,
    'prior-art-flow': drawPriorArt,
    'freedom-ledger': drawFreedom,
  };
  const NO_REPLAY = new Set(); // All 9 figures have clean entrance timelines and replay seamlessly.
  const state = new WeakMap();

  const watcher = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const rec = entry.target.__obs;
      if (!rec) continue;
      for (const loopFn of rec.loops) loopFn(entry.isIntersecting);
      if (entry.isIntersecting && rec.units.length) {
        const pending = rec.units.splice(0);
        for (const u of pending) { u.played.add(u.key); u.timeline.play(); }
        if (!rec.loops.length) watcher.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 }) : null;

  function attachObs(el) {
    if (!el.__obs) el.__obs = { units: [], loops: [] };
    return el.__obs;
  }

  function innerWidth(host) {
    const st_ = getComputedStyle(host);
    const w = host.clientWidth - parseFloat(st_.paddingLeft) - parseFloat(st_.paddingRight);
    return w > 80 ? Math.floor(w) : 804;
  }

  function render(host, mode) {
    const st8 = state.get(host) || { played: new Set(), units: [], loops: [] };
    st8.units.forEach((u) => { u.timeline.cancel(); if (watcher) watcher.unobserve(u.el); delete u.el.__obs; });
    st8.loops.forEach((l) => { l.stop(); if (watcher) watcher.unobserve(l.el); delete l.el.__obs; });
    st8.units = []; st8.loops = [];
    host.replaceChildren();
    const name = host.dataset.figure, animated = motionOK();
    const ctx = {
      W: innerWidth(host),
      state: st8,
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

    const observed = new Set();
    for (const unit of st8.units) {
      if (mode === 'replay' || !watcher) { st8.played.add(unit.key); unit.timeline.play(); continue; }
      attachObs(unit.el).units.push({ key: unit.key, timeline: unit.timeline, played: st8.played });
      observed.add(unit.el);
    }
    for (const loop of st8.loops) {
      if (!watcher) { loop.toggle(true); continue; }
      attachObs(loop.el).loops.push(loop.toggle);
      observed.add(loop.el);
    }
    observed.forEach((el) => watcher.observe(el));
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
