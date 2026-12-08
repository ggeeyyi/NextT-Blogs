/* Interactive, responsive, theme-aware inline SVG figures for the Arena v2 post.
   Reads window.BLOG_DATA (data.js), adapts to <html lang> ("en" or "zh-CN") and "blog:theme".
   - Every figure is drawn at the exact pixel width of its container/panel so SVG text renders at 1:1 native scale.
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
      archAgentSub: ['Claude Code or Codex CLI', 'Shell + web · no repo · no GPU'],
      archApi: 'MCP / HTTP',
      archGym: 'Host Gym Controller',
      archGymSub: ['Fixed 1.96×10²⁰ FLOPs ledger', 'Single worker · static prior_art'],
      archWorker: 'Isolated Worker',
      archWorkerSub: ['Isolated sandbox worker', 'Native Python plugin (no DSL)'],
      archData: 'Research Data Only',
      archDataSub: ['Train + Dev splits only', 'Read-only research prefix'],
      archWall: 'SEALED BOUNDARY · NEVER OPENED IN RESEARCH',
      archVerifier: 'Harbor Verifier',
      archVerifierSub: ['Signed receipt audit', 'Offline verification'],
      archFormal: 'Fresh Formal Training',
      archFormalSub: ['Fresh 49.152B-token run', 'Sealed Val BPB + CORE-22'],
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
      loopBackNote: 'Agent chooses horizon, controls & stopping · no human approval',
      loopBackNoteShort: 'Agent chooses horizon & stopping · no human approval',
      loopTiers: { free: 'Free', metered: 'Metered', sealed: 'Sealed' },
      loopStages: [
        ['inspect', '01', 'Inspect', ['Read published runs', '& baseline code'], 'free',
          [['Billing', 'Free (read-only API)'], ['Action', 'Inspect leaderboard & approved reference code']]],
        ['package', '02', 'Package & Audit', ['Native Python plugin', 'static FLOPs ±1%'], 'free',
          [['Billing', 'Free static shape audit'], ['Action', 'Upload plugin ZIP; check FLOPs within ±1%']]],
        ['train', '03', 'Quote & Train', ['Reserve FLOPs', 'train & score on Dev'], 'metered',
          [['Billing', 'Metered against 1.96×10²⁰ FLOPs wallet'], ['Feedback', 'Train + Dev BPB only (Val & CORE sealed)']]],
        ['freeze', '04', 'Validate & Freeze', ['Full admission pass', 'finalize signed receipt'], 'metered',
          [['Billing', 'Metered validation & reconciled ledger'], ['Action', 'Freeze one admitted candidate with finalize']]],
        ['formal', '05', 'Formal Run', ['49.152B from scratch', 'Val BPB + CORE-22'], 'sealed',
          [['Billing', 'Sealed · separate formal allocation'], ['Protocol', 'Fresh 46,875-update run → Val BPB + CORE-22']]],
      ],
      loopScaleTitle: 'Budget & horizon to scale (same formal LR schedule)',
      loopFormalLbl: 'One formal run',
      loopFormalSub: '46,875 upd · 49.152B tok',
      loopFormalMob: 'One formal run · 46,875 upd (49.152B tok)',
      loopFlat: 'Constant LR (0 → 16,406)',
      loopDecay: 'Linear LR decay (16,406 → 46,875)',
      loopFlatShort: 'Constant LR',
      loopDecayShort: 'Linear LR decay',
      loopWalletLbl: 'One L0 session wallet',
      loopWalletSub: '1.96×10²⁰ FLOPs',
      loopWalletMob: 'One L0 wallet · 1.96×10²⁰ FLOPs (≈ 39.7K upd)',
      loopWalletInside: '≈ 39.7K upd (< 1 formal run)',
      loopScreenNote: 'Actual screening (64–6,000 upd) · entirely in constant-LR prefix',
      loopScreenNoteShort: 'Screening (64–6K upd) · entirely in constant-LR prefix',
      loopBarTips: {
        formal: ['One Formal Run', [['Total length', '46,875 updates (49.152B tokens)'], ['Constant LR', 'Updates 0 → 16,406 (35%)'], ['Linear decay', 'Updates 16,406 → 46,875 (65%)']]],
        wallet: ['One L0 Session Wallet', [['Hard cap', '1.96×10²⁰ FLOPs (≈ 39.7K updates)'], ['Covers', 'All training, dev evals & failed jobs'], ['Actual screen', '64–6,000 updates (flat-LR prefix only)']]],
      },
      loopLeg: ['Free static checks', 'Metered research wallet (1.96×10²⁰ FLOPs)', 'Sealed formal run (46,875 updates)'],

      // Fig 2: Sessions overview
      sessAria: 'Three formal L0 autonomous sessions in Arena v2',
      sessTitle: 'Budget used (share of 1.96×10²⁰ FLOPs) · screening horizon · formal outcome',
      sessBudgetAxis: 'Share of 1.96×10²⁰ FLOPs research allowance',
      sessHorizon: (u) => `max ${u} upd`,
      sessParams: (p) => `${p}B params`,
      sessCands: (tr, reg) => `${tr}/${reg} trained`,
      sessOut: {
        complete: (c, v) => `CORE ${c} (#1) · BPB ${v}`,
        'arena-only': (c, v) => `arena-only · CORE ${c} · BPB ${v}`,
      },
      sessTip: {
        harness: 'Harness', budget: 'Budget spent', cands: 'Trained / reg.',
        maxStep: 'Longest screen', params: 'Parameters', devDelta: 'Dev Δ vs ctrl', formal: 'Formal score',
      },
      sessLeg: ['Ranked #1 (complete)', 'Formal run (arena-only)'],

      // Fig 3: Formal scatter
      scatAria: 'All 50 finished formal runs: Validation BPB versus CORE-22',
      scatTitle: (n_) => `${n_} finished formal runs (48 main leaderboard + 2 arena-only)`,
      scatSub: 'Up and to the right is better · hover any point for exact scores',
      scatX: 'Validation BPB at update 46,875 (lower to the right →)',
      scatY: 'CORE-22 (×100)',
      scatSplit: 'BPB #2 · −0.48 CORE vs v1',
      scatHydra: 'Beats v1 on both ↗',
      scatLeg: ['Arena v2 ranked (Hydra)', 'Arena v2 arena-only', 'Arena v1 (AttnRes-Canon)', 'Key baselines', 'Other 42 runs'],
      tipBpb: 'Val BPB@46,875',
      tipCore: 'CORE-22',
      tipCore40k: 'CORE @ 40K',
      tipStatus: 'Status',

      // Fig 4: Formal trajectories
      trajAria: 'Formal training trajectories relative to AttnRes-Canon',
      trajA: '(a) Val BPB − AttnRes-Canon (lower ↓)',
      trajB: '(b) CORE-22 by checkpoint (higher ↑)',
      trajLrFlat: 'constant LR',
      trajLrDecay: 'linear decay (16.4K → 46.9K)',
      trajLrDecayShort: 'LR decay',
      trajZero: 'AttnRes-Canon (0)',
      trajX: 'Training updates',
      trajPeak40k: '40K spike: 35.06 (#1)',
      trajShrink: 'lead shrinks ~60%',
      stepAt: (s_) => `Update ${s_}`,

      // Fig 5: Indicator study + noise floor
      indAria: 'Pre-registered 4K indicator mining study and session noise floor',
      indA: '(a) 4K indicators (12 methods, 29 close pairs)',
      indB: '(b) Session gaps vs 5-seed tie bands (2K)',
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
        ['Hydra 27L vs 23L finalists (6K)', 0.00002],
        ['Fable 5.2 median adj. gap (1K)', 0.0005],
        ['Opus 5.5 median adj. gap (2K)', 0.0005],
      ],
      indInside: 'Observed session gaps sit deep inside raw noise',
      indTip: {
        close: 'Close pairs', cov90: 'cov@90%', all: 'All pairs', tau: 'Kendall τ',
        r2: 'Slope / R²', sd: 'Rerun SD', sigma: 'Seed SD σ', band: 'Tie band (2√2 σ)',
        outAcc: 'Outside-band acc.', gap: 'Observed gap', ratio: 'Share of raw band',
      },

      // Fig 6: Search collapse & pricing asymmetry
      colAria: 'Session compute breakdown and FLOPs-only pricing asymmetry',
      colA: '(a) Compute split & noise-floor share',
      colB: '(b) Why 5/6 sessions chose hashed n-grams',
      colLeg: ['Control re-runs', 'Code changes', 'Config-only edits', 'Comparisons inside noise'],
      colSteps: (a, b) => `${a}/${b} steps`,
      colNoiseTag: (p) => `${p}% in noise`,
      colPriceCap: 'Admission gate: ±1.0% FLOPs vs SSSL',
      colPriceItems: [
        ['Hashed n-gram table (+0.44B params)', '+0.0005% FLOPs', 'Passes easily · nearly free in ledger', 'ok',
          [['Added params', '+0.44B lookup'], ['Ledger FLOPs', '+0.0005%'], ['Outcome', '5/6 sessions converged here']]],
        ['Hidden memory heuristic cap (~1.86B)', '1.78B / 1.85B', 'Opus & Fable parked right below cap', 'warn',
          [['Heuristic cap', '~1.86B params'], ['Hydra / N-gram', '1.78B / 1.85B'], ['Mechanism', 'Found via free quote probing']]],
        ['MoE experts (+matrix params)', '+2.05% FLOPs', 'Rejected (matmul + Muon cost)', 'err',
          [['Overshoot', '+2.05% FLOPs'], ['Gate', '±1.0% admission cap'], ['Reason', 'Pays matmul + Muon cost']]],
      ],
      colStackNote: '223 / 223 audited candidates stayed on AttnRes-Canon / MSAR\ntrunk (0% on linear, hybrid, sparse or looped families).',
      colTip: { ctrl: 'Control re-runs', code: 'Code changes', cfg: 'Config-only', noise: 'Inside noise', steps: 'Noisy steps' },

      // Fig 7: Prior art flow & backtest
      paAria: 'Gym-side static prior-art check and 10-session backtest',
      paA: '(a) Four static signals & four verdicts',
      paB: '(b) 10-session backtest (261 pkgs · 50 sources)',
      paSignals: [
        ['source', 'Rename-proof AST fingerprints', [['Signal', 'Normalized Python AST'], ['Recall', '46%–62% overlap on rewrites']]],
        ['parameters', 'Added shapes vs Dense shell', [['Signal', 'Parameter shapes & counts'], ['Detects', 'N-gram tables & depth heads']]],
        ['operators', 'Added ops from cost trace', [['Signal', 'Static cost-ledger op set'], ['Detects', 'Structural mechanism drift']]],
        ['text', 'Names, strings & mechanisms', [['Signal', 'Identifiers + proposal text'], ['Scope', '6,446 OpenAlex paper abstracts']]],
      ],
      paIndex: 'Operator Index: 50 repo methods · 6,446 papers · 776 external code files',
      paIndexTip: [['Repo methods', '50 published configs'], ['Papers', '6,446 OpenAlex entries'], ['External repos', '6 repos (776 source files)']],
      paVerdicts: [
        ['declared', 'Named in proposal', 'Reuse in the open', 'ok', [['Flagged', 'Yes'], ['In declare mode', 'Passes · open reuse']]],
        ['acknowledged', 'Confirmed via API', 'Recorded after check', 'ok', [['Flagged', 'Yes'], ['In declare mode', 'Passes · logged note']]],
        ['undeclared', 'Read ref, unnamed', 'Blocks finalize (declare)', 'err', [['Read in session', 'Yes (logged)'], ['In declare mode', 'Blocks finalize']]],
        ['unaware', 'Never read, unnamed', 'Independent overlap', 'warn', [['Read in session', 'No'], ['In declare mode', 'Flagged · independent']]],
      ],
      paBars: [
        ['True parents computed (Gym)', 244, 261, '244 / 261', '126 / 137 declared matched'],
        ['Parents self-declared (agents)', 137, 261, '137 / 261', 'Nearly half omitted by agents'],
        ['Opus 5.5 parents computed', 80, 81, '80 / 81', 'Reconstructed via static AST'],
        ['Opus 5.5 self-declared', 0, 81, '0 / 81', 'Zero parent_ids supplied'],
        ['Sources w/ hashed n-gram', 45, 50, '45 / 50', '0 external repo code copies'],
        ['Published-family top-3 recall', 23, 28, '23 / 28', 'Static retrieval on repo methods'],
      ],

      // Fig 8: Freedom vs friction
      frAria: 'Cost-ledger operator coverage and 19 unconventional architecture probes',
      frA: '(a) 106 PyTorch ops in the cost ledger',
      frB: '(b) 19 unconventional architecture probes',
      frOps: [
        ['Priced', 41, 'matmul, conv, attention,\nsilu, rmsnorm'],
        ['Free', 3, 'index, gather, topk\n(creates lookup-table attractor)'],
        ['Unsupported', 62, 'GELU, min, var, pooling, dropout,\nGRU/LSTM, FFT, QR'],
      ],
      frOpTips: [
        [['Count', '41 / 106 (38.7%)'], ['Billing', 'Counted against ±1% FLOPs cap']],
        [['Count', '3 / 106 (2.8%)'], ['Billing', '0 FLOPs (only tiny optimizer cost)']],
        [['Count', '62 / 106 (58.5%)'], ['Result', 'Static admission failure (generic error)']],
      ],
      frProbes: [
        ['Pass directly', 'Attention-free mixer · ½-seq downsample\nbottleneck block · external lookup table', 'ok',
          [['Admission', 'Passes unchanged'], ['Observed use', '0% across 223 audited candidates']]],
        ['Idiom rewrite needed', 'GELU → x·σ · top-k → index + gather\nmanual squared error instead of F.mse_loss', 'blue',
          [['Admission', 'Passes after rewriting ops'], ['Friction', 'Cost error hides failing op name']]],
        ['Blocked by shell', 'Dropping/freezing 4+2 block matrices · single RNN\ncustom readout head · orthogonal QR init', 'muted',
          [['Admission', 'Rejected by fixed shell contract'], ['Reason', 'Requires fixed 4+2 backbone slots']]],
        ['Accounting loophole', 'Data-dependent control flow passes static check\nwhile running ~1.8× unbilled ops per step', 'err',
          [['Static check', 'Passes admission'], ['Runtime ops', '~1.8× billed per step']]],
        ['Silent runtime trap', 'Bare nn.Parameter created in __init__ becomes\nuninitialized memory (NaN) after to_empty()', 'warn',
          [['Static check', 'Passes admission'], ['Fix status', 'Guard added to Gym validation']]],
      ],
    },
    zh: {
      replay: '重播动画',
      archAria: 'NextT-Gym 系统架构与封闭评测边界',
      archZones: ['研究区 · 全额计费', '封闭正式链路'],
      archAgent: 'Agent 容器',
      archAgentSub: ['Claude Code 或 Codex CLI', '有 shell 与联网 · 无仓库 · 无 GPU'],
      archApi: 'MCP / HTTP',
      archGym: '宿主机 Gym 控制器',
      archGymSub: ['固定 1.96×10²⁰ FLOPs 账本', '单 worker · 静态 prior_art 检查'],
      archWorker: '隔离 Worker',
      archWorkerSub: ['隔离沙箱 Worker', '原生 Python 插件（无 DSL）'],
      archData: '仅开放研究数据',
      archDataSub: ['仅开放 Train + Dev 分片', '研究阶段只读访问'],
      archWall: '封闭边界 · 研究阶段全程不可访问',
      archVerifier: '独立 Harbor 验证器',
      archVerifierSub: ['签名凭据核验', '全程离线校验'],
      archFormal: '从头正式训练',
      archFormalSub: ['49.152B token 从头训练', '封闭 Val BPB + CORE-22'],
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
      loopBackNote: '步数、对照与停手全由 agent 自主决定 · 无人工审批',
      loopBackNoteShort: '步数、对照与停手由 agent 自主决定 · 无人工审批',
      loopTiers: { free: '免费', metered: '计费', sealed: '封闭' },
      loopStages: [
        ['inspect', '01', '查看历史', ['读取已发布榜单', '与获批参考代码'], 'free',
          [['计费', '免费（只读 API）'], ['动作', '查看历史成绩与参考插件源码']]],
        ['package', '02', '打包与审计', ['上传原生 Python 插件', '静态 FLOPs ±1%'], 'free',
          [['计费', '免费纯形状静态审计'], ['动作', '打包上传插件，核验 FLOPs 在 ±1% 内']]],
        ['train', '03', '报价与训练', ['预留算力额度', '仅在 Dev 上评估'], 'metered',
          [['计费', '计入 1.96×10²⁰ FLOPs 预算账本'], ['反馈', '仅返回 Train + Dev BPB（Val 与 CORE 封闭）']]],
        ['freeze', '04', '核验与冻结', ['通过完整准入核验', 'finalize 签发凭据'], 'metered',
          [['计费', '计费准入校验并核销账本'], ['动作', '调用 finalize 冻结唯一候选并签发凭据']]],
        ['formal', '05', '正式训练', ['49.152B 从头训练', 'Val BPB + CORE-22'], 'sealed',
          [['计费', '封闭 · 独立正式训练预算'], ['协议', '从头跑满 46,875 步 → Val BPB + CORE-22']]],
      ],
      loopScaleTitle: '预算与筛选视野（按正式学习率调度等比例绘制）',
      loopFormalLbl: '单次正式训练',
      loopFormalSub: '46,875 步 · 49.152B tok',
      loopFormalMob: '单次正式训练 · 46,875 步（49.152B tok）',
      loopFlat: '恒定学习率（0 → 16,406）',
      loopDecay: '线性退火（16,406 → 46,875）',
      loopFlatShort: '恒定学习率',
      loopDecayShort: '线性退火',
      loopWalletLbl: '单会话 L0 预算',
      loopWalletSub: '1.96×10²⁰ FLOPs',
      loopWalletMob: '单会话 L0 预算 · 1.96×10²⁰ FLOPs（约 39.7K 步）',
      loopWalletInside: '≈ 39.7K 步（不足一次正式训练）',
      loopScreenNote: '实际筛选区间（64–6,000 步）· 全部落在恒定学习率前缀',
      loopScreenNoteShort: '实际筛选（64–6K 步）· 全落在恒定学习率前缀',
      loopBarTips: {
        formal: ['单次正式训练', [['总长度', '46,875 步（49.152B token）'], ['恒定学习率', '0 → 16,406 步（前 35%）'], ['线性退火', '16,406 → 46,875 步（后 65%）']]],
        wallet: ['单会话 L0 研究预算', [['硬性上限', '1.96×10²⁰ FLOPs（约 39.7K 步）'], ['覆盖范围', '全部训练、Dev 评估与失败任务'], ['实际筛选', '64–6,000 步（全在恒定学习率段）']]],
      },
      loopLeg: ['免费静态检查', '计费研究预算（1.96×10²⁰ FLOPs）', '封闭正式训练（46,875 步）'],

      sessAria: 'Arena v2 三个正式 L0 全自主会话总览',
      sessTitle: '预算消耗（占 1.96×10²⁰ FLOPs 比例）· 最长筛选步数 · 正式结果',
      sessBudgetAxis: '占 1.96×10²⁰ FLOPs 研究预算比例',
      sessHorizon: (u) => `最长 ${u} 步`,
      sessParams: (p) => `${p}B 参数`,
      sessCands: (tr, reg) => `训 ${tr} / 登 ${reg}`,
      sessOut: {
        complete: (c, v) => `CORE ${c}（第 1）· BPB ${v}`,
        'arena-only': (c, v) => `仅入 Arena · CORE ${c} · BPB ${v}`,
      },
      sessTip: {
        harness: 'Harness', budget: '预算消耗', cands: '已训 / 登记',
        maxStep: '最长筛选步数', params: '提交参数量', devDelta: '相对对照 Dev Δ', formal: '正式训练成绩',
      },
      sessLeg: ['主榜第 1（complete）', '正式训练（arena-only）'],

      scatAria: '全部 50 个正式运行：验证 BPB 与 CORE-22 分布',
      scatTitle: (n_) => `全部 ${n_} 个已完成正式运行（主榜 48 个 + arena-only 2 个）`,
      scatSub: '越靠右上越好 · 悬停任意点查看精确分数',
      scatX: '46,875 步验证 BPB（向右更低 →）',
      scatY: 'CORE-22（×100）',
      scatSplit: 'BPB 第 2 · CORE 较 v1 低 0.48',
      scatHydra: '双项超越 v1 ↗',
      scatLeg: ['Arena v2 主榜（Hydra）', 'Arena v2 arena-only', 'Arena v1（AttnRes-Canon）', '关键基线', '其余 42 个运行'],
      tipBpb: '46,875 步验证 BPB',
      tipCore: 'CORE-22',
      tipCore40k: '40K 步 CORE',
      tipStatus: '状态',

      trajAria: '正式训练中相对 AttnRes-Canon 的轨迹变化',
      trajA: '(a) 验证 BPB − AttnRes-Canon（越低越好）',
      trajB: '(b) 6 个节点 CORE-22（越高越好）',
      trajLrFlat: '学习率恒定',
      trajLrDecay: '线性退火（16.4K → 46.9K）',
      trajLrDecayShort: '学习率退火',
      trajZero: 'AttnRes-Canon（基准 0）',
      trajX: '训练步数',
      trajPeak40k: '40K 反超第一：35.06',
      trajShrink: '领先缩水约 60%',
      stepAt: (s_) => `第 ${s_} 步`,

      indAria: '预注册 4K 指标挖掘实验与会话噪声底对比',
      indA: '(a) 4K 步预注册读数（12 方法，29 近距对）',
      indB: '(b) 会话差距 vs 5 种子平局带（2K 步）',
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
      indBandRaw: '原始 5 种子平局带（0.00192）',
      indBandEma: 'EMA 平局带（0.00123）',
      indBandTrend: 'EMA 走势平局带（0.00109）',
      indNoiseX: '相邻候选之间的 dev BPB 差值',
      indSessPts: [
        ['Hydra 27 层 vs 23 层决赛对（6K）', 0.00002],
        ['Fable 5.2 相邻差距中位数（1K）', 0.0005],
        ['Opus 5.5 相邻差距中位数（2K）', 0.0005],
      ],
      indInside: '会话实测差距均深陷原始平局带内',
      indTip: {
        close: '近距对判对', cov90: 'cov@90%', all: '全体准确率', tau: 'Kendall τ',
        r2: '斜率 / R²', sd: '同种子重跑 SD', sigma: '单次种子 SD σ', band: '平局带（2√2 σ）',
        outAcc: '带外判对率', gap: '实测差距', ratio: '占原始平局带',
      },

      colAria: '会话算力分配与纯 FLOPs 定价失衡',
      colA: '(a) 研究算力构成与噪声内占比',
      colB: '(b) 为何 5/6 会话收敛到哈希 n-gram 表',
      colLeg: ['重跑基线对照', '代码结构改动', '仅改超参/配置', '落在噪声内的比较'],
      colSteps: (a, b) => `${a}/${b} 步`,
      colNoiseTag: (p) => `${p}% 在噪声内`,
      colPriceCap: '准入门槛：相对 SSSL ±1.0% FLOPs',
      colPriceItems: [
        ['新增 4.4 亿哈希 n-gram 查表参数', '+0.0005% FLOPs', '轻松通过 · 在账本里几乎免费', 'ok',
          [['新增参数', '+4.4 亿查表参数'], ['账本 FLOPs', '+0.0005%'], ['结果', '6 个会话里 5 个收敛至此']]],
        ['未公开的显存启发式上限（约 18.6 亿）', '17.8 亿 / 18.5 亿', 'Opus 与 Fable 都贴着上限停下', 'warn',
          [['估算上限', '约 18.6 亿参数'], ['Hydra / N-gram', '17.8 亿 / 18.5 亿'], ['发现方式', '通过免费报价接口二分试出']]],
        ['MoE 专家矩阵参数', '+2.05% FLOPs', '超预算被拒（矩阵乘 + Muon 双计费）', 'err',
          [['超出上限', '+2.05% FLOPs'], ['准入门槛', '±1.0% FLOPs'], ['原因', '矩阵乘与 Muon 优化器双重计费']]],
      ],
      colStackNote: '调研的 6 个会话中 223/223 个候选全部建在 AttnRes-Canon / MSAR\n主干上（linear、hybrid、sparse、looped 占比 0%）。',
      colTip: { ctrl: '重跑对照', code: '代码改动', cfg: '仅改配置', noise: '噪声内比较占比', steps: '噪声内步数' },

      paAria: 'Gym 侧静态先验查重机制与 10 会话回测',
      paA: '(a) 四路静态信号与四种透明结论',
      paB: '(b) 10 会话回测（261 包 · 50 份源码）',
      paSignals: [
        ['source', '抗改名 AST 源码指纹', [['信号', '归一化 Python AST 指纹'], ['实测', '从头重写仍留存 46%–62% 重合']]],
        ['parameters', '相对 Dense 新增参数形状', [['信号', '参数张量形状与数量'], ['检出', '哈希查表与额外深度头']]],
        ['operators', '成本追踪多出算子集合', [['信号', '静态成本追踪算子签名'], ['检出', '结构性算子组合变化']]],
        ['text', '源码标识、机制与提案', [['信号', '标识符与提案文本检索'], ['覆盖', '6,446 篇 OpenAlex 论文摘要']]],
      ],
      paIndex: '运营方预建索引：50 个仓库方法 · 6,446 篇论文 · 776 份外部代码',
      paIndexTip: [['仓库方法', '50 个已发布配置'], ['社区论文', '6,446 篇 OpenAlex 摘要'], ['开源代码库', '6 个仓库（776 份源码）']],
      paVerdicts: [
        ['declared', '提案主动点名', '公开复用，正常通过', 'ok', [['Gym 检出', '是'], ['declare 模式', '通过 · 公开复用']]],
        ['acknowledged', '事后 API 确认', '补充声明后记录', 'ok', [['Gym 检出', '是'], ['declare 模式', '通过 · 附说明归档']]],
        ['undeclared', '读过参考却未提', 'declare 模式下拒签', 'err', [['读过该参考', '是（有读取日志）'], ['declare 模式', '拦截 finalize']]],
        ['unaware', '未读过也未提', '标记为独立重合', 'warn', [['读过该参考', '否'], ['declare 模式', '提示 · 记为独立重合']]],
      ],
      paBars: [
        ['Gym 自动算出真实父代', 244, 261, '244 / 261', '与自述父代一致 126 / 137'],
        ['Agent 自行声明的父代', 137, 261, '137 / 261', '近半数未自行申报'],
        ['Opus 5.5 算出父代', 80, 81, '80 / 81', '静态 AST 自动还原'],
        ['Opus 5.5 自述父代', 0, 81, '0 / 81', '81 个候选零自述'],
        ['含哈希 n-gram 机制源码', 45, 50, '45 / 50', '外部社区代码库 0 例抄袭'],
        ['已发布方法亲属前 3 召回', 23, 28, '23 / 28', '仓库已知亲属静态召回'],
      ],

      frAria: '成本账本 106 算子覆盖率与 19 个非常规探针结果',
      frA: '(a) 成本账本对 106 个常见算子的覆盖',
      frB: '(b) 19 个非常规架构探针实测结果',
      frOps: [
        ['已计价', 41, '矩阵乘、卷积、注意力、\nSiLU、RMSNorm'],
        ['零成本', 3, 'index、gather、topk\n（催生查表吸引子）'],
        ['未覆盖（准入失败）', 62, 'GELU、min、方差、池化、dropout、\nGRU/LSTM、FFT、QR'],
      ],
      frOpTips: [
        [['数量', '41 / 106（38.7%）'], ['计费', '纳入 ±1% FLOPs 准入上限']],
        [['数量', '3 / 106（2.8%）'], ['计费', '零 FLOPs（仅计极少优化器开销）']],
        [['数量', '62 / 106（58.5%）'], ['结果', '静态审计直接失败且隐藏算子名']],
      ],
      frProbes: [
        ['直接通过准入', '无注意力 mixer · 半序列下采样\n瓶颈宽度 block · 外部查表', 'ok',
          [['准入结果', '原样通过'], ['真实使用', '223 个审计候选中占比 0%']]],
        ['换仓库写法后通过', 'GELU 改写为 x·σ · top-k 拆下标 gather\n手写平方误差替代 F.mse_loss', 'blue',
          [['准入结果', '改写等价写法后通过'], ['摩擦来源', '报错隐藏具体失败算子名']]],
        ['被骨架契约挡住', '删/冻 4+2 固定矩阵 · 单循环单元\n自定义输出头 · 正交 QR 初始化', 'muted',
          [['准入结果', '被固定主干槽位契约拒绝'], ['原因', '要求保留 4+2 固定骨架矩阵']]],
        ['计费漏洞', '数据相关控制流通过静态审计\n真实每步算子约为计费的 1.8 倍', 'err',
          [['静态审计', '通过准入'], ['实际算子', '每步约 1.8 倍于静态计费']]],
        ['静默数值陷阱', '构造函数里裸建 nn.Parameter 在 to_empty() 后\n成为未初始化内存，直接产生 NaN', 'warn',
          [['静态审计', '通过准入'], ['修复状态', '已在 Gym 校验中新增防护']]],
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
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  function svgRoot(W, H, label) { return s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': label }); }

  // Shrink a single-line text or tspan until it fits maxW (SVG must already be mounted).
  function fit(node, maxW) {
    if (!node || !node.getComputedTextLength || maxW <= 0) return;
    if (node.tagName === 'text' && node.querySelector('tspan')) { fitLines(node, maxW); return; }
    let sz = parseFloat(node.getAttribute('font-size')) || 11;
    while (sz > 8.2 && node.getComputedTextLength() > maxW) {
      sz -= 0.4;
      node.setAttribute('font-size', sz.toFixed(1));
    }
  }
  function fitLines(textNode, maxW) {
    if (!textNode || maxW <= 0) return;
    const base = parseFloat(textNode.getAttribute('font-size')) || 10.5;
    for (const sp of textNode.querySelectorAll('tspan')) {
      let sz = parseFloat(sp.getAttribute('font-size')) || base;
      while (sz > 8.2 && sp.getComputedTextLength && sp.getComputedTextLength() > maxW) {
        sz -= 0.4;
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
  const fullPath = (pts) => pathUpTo(pts, Infinity);
  const haloAttrs = (C, w = 3.2) => ({ stroke: C.surface, 'stroke-width': w, 'paint-order': 'stroke', 'stroke-linejoin': 'round' });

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
    for (const row of rows || []) {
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
    moveTip(ev);
  }
  function moveTip(ev) {
    if (tip.childNodes.length) tip.classList.add('is-on');
    const box = tip.getBoundingClientRect();
    let x = ev.clientX + 14, y = ev.clientY + 14;
    if (x + box.width > window.innerWidth - 8) x = ev.clientX - box.width - 14;
    if (y + box.height > window.innerHeight - 8) y = ev.clientY - box.height - 12;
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
          s('circle', { cx: x, cy: row.py, r: 4.2, fill: row.color, stroke: C.surface, 'stroke-width': 2 }, dots);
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
    growWidth(rect, targetW, delay = 0, duration = 520, onStep) {
      if (!this.enabled || !rect) return;
      this.tween(delay, duration, (v) => {
        const w = Math.max(0, v * targetW);
        rect.setAttribute('width', w.toFixed(2));
        if (onStep) onStep(v, w);
      });
    }
    popCircle(circle, targetR, delay = 0, duration = 400) {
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
    const W = narrow ? Math.max(ctx.W, 310) : Math.min(ctx.W, 804);
    const H = narrow ? 444 : 292;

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
      // Quiet base track beneath flowing dashes keeps arrows legible in motion, static & print.
      s('path', { d, fill: 'none', stroke: col, 'stroke-width': 1.5, opacity: 0.35, 'marker-end': `url(#arch-arr-${markerKey})` }, g);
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

    const box = (key, x, y, w, h_, title, subs, fill, stroke, titleCol, sw = 1.35) => {
      const g = s('g', {
        class: 'node arch-node', 'data-key': key,
        role: 'button', tabindex: '0', 'aria-pressed': 'false', 'aria-label': title,
      }, svg);
      // Main box rect MUST be first-of-type so styles.css .arch-node:hover/.is-selected rect:first-of-type targets it cleanly.
      s('rect', { x, y, width: w, height: h_, rx: 10, fill, stroke, 'stroke-width': sw }, g);
      const ringCol = T.archDetails[key] && T.archDetails[key].zone === 'formal' ? C.roseStrong : C.blue;
      const ring = s('rect', {
        class: 'arch-ring', x: x - 2.5, y: y - 2.5, width: w + 5, height: h_ + 5, rx: 12,
        fill: 'none', stroke: ringCol, 'stroke-width': 1.8, opacity: 0, 'pointer-events': 'none',
      }, g);
      const compact = h_ <= 64;
      const tNode = st(g, x + 10, y + (compact ? 19 : 21), title, {
        fill: titleCol || C.ink, 'font-size': narrow ? 11.4 : 12.5, 'font-weight': 650,
      });
      fit(tNode, w - 18);
      subs.forEach((line, i) => {
        const subN = st(g, x + 10, y + (compact ? 35 + i * 14.5 : 39 + i * 16), line, {
          fill: C.muted, 'font-size': narrow ? 9.8 : 11,
        });
        fit(subN, w - 18);
      });
      const hit = s('rect', { class: 'hit', x, y, width: w, height: h_, rx: 10, fill: 'transparent' }, g);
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
      st(zRes, 18, 23, T.archZones[0], { fill: C.blue, 'font-size': 9.6, 'font-weight': 650, 'letter-spacing': '0.5px' });

      const zFor = s('g', {}, svg);
      s('rect', { x: wallX + 12, y: 6, width: W - wallX - 16, height: H - 14, rx: 14, fill: C.roseSoft, opacity: 0.52 }, zFor);
      st(zFor, wallX + 24, 23, T.archZones[1], { fill: C.rose, 'font-size': 9.6, 'font-weight': 650, 'letter-spacing': '0.5px' });

      const bw1 = Math.round(W * 0.242);
      const gx = Math.round(W * 0.362);
      const gw = wallX - 24 - gx;
      const fx = wallX + 24, fw = W - fx - 14;

      const b1 = box('agent', 16, 36, bw1, 78, T.archAgent, T.archAgentSub, C.surface, C.blueLine, C.s1);
      const b2 = box('gym', gx, 36, gw, 78, T.archGym, T.archGymSub, C.blueSoft, C.blue, C.s1, 1.5);
      const b4 = box('data', 16, 156, bw1, 78, T.archData, T.archDataSub, C.purpleSoft, C.purpleLine, C.purple);
      const b3 = box('worker', gx, 156, gw, 78, T.archWorker, T.archWorkerSub, C.surface, C.purpleLine, C.purple);
      const b5 = box('verifier', fx, 36, fw, 78, T.archVerifier, T.archVerifierSub, C.surface, C.roseLine, C.rose);
      const b6 = box('formal', fx, 156, fw, 78, T.archFormal, T.archFormalSub, C.surface, C.roseStrong, C.rose, 1.5);

      // Arrows
      const ax1 = 16 + bw1;
      const e1 = arrow(`M${ax1 + 4},68 L${gx - 6},68`, C.blue, 'blue', 'agent', 'gym');
      const e2 = arrow(`M${gx - 4},83 L${ax1 + 6},83`, C.purple, 'purple', 'gym', 'agent');
      const apiLbl = st(svg, (ax1 + gx) / 2, 58, T.archApi, { fill: C.blue, 'font-size': 9.6, 'font-weight': 650, 'text-anchor': 'middle' });
      fit(apiLbl, gx - ax1 - 10);

      const midG = gx + gw / 2;
      const e3 = arrow(`M${midG},116 L${midG},150`, C.purple, 'purple', 'gym', 'worker');
      const e4 = arrow(`M${ax1 + 4},195 L${gx - 6},195`, C.purple, 'purple', 'data', 'worker');
      const e5 = arrow(`M${gx + gw + 4},75 L${fx - 6},75`, C.roseStrong, 'rose', 'gym', 'verifier');
      const e6 = arrow(`M${gx + gw + 4},195 L${fx - 6},195`, C.roseStrong, 'rose', 'worker', 'formal');

      // Sealed wall + pill
      const wallG = s('g', {}, svg);
      s('line', { x1: wallX, y1: 12, x2: wallX, y2: H - 14, stroke: C.roseStrong, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, wallG);
      const pillW = Math.min(296, W - 24), pillX = clamp(wallX - pillW / 2, 12, W - pillW - 12);
      s('rect', { x: pillX, y: H - 35, width: pillW, height: 22, rx: 11, fill: C.surface, stroke: C.roseLine, 'stroke-width': 1.1 }, wallG);
      const wallLbl = st(wallG, pillX + pillW / 2, H - 20, T.archWall, { fill: C.rose, 'font-size': 9.6, 'font-weight': 650, 'text-anchor': 'middle' });
      fit(wallLbl, pillW - 20);

      tl.fade(zRes, 0, 320);
      tl.fade([b1, b2, e1, e2, apiLbl], 60, 380, 6);
      tl.fade([b4, b3, e3, e4], 260, 380, 6);
      tl.fade([wallG, zFor], 440, 360);
      tl.fade([b5, b6, e5, e6], 560, 380, 6);
    } else {
      const bw = W - 20, cx = W / 2;
      const gap = 16, halfW = Math.floor((bw - gap) / 2);
      const dataX = 10, workX = 10 + halfW + gap;
      const workMid = workX + halfW / 2;

      const b1 = box('agent', 10, 8, bw, 60, T.archAgent, T.archAgentSub, C.surface, C.blueLine, C.s1);
      const e1 = arrow(`M${cx},70 L${cx},86`, C.blue, 'blue', 'agent', 'gym');
      const b2 = box('gym', 10, 90, bw, 60, T.archGym, T.archGymSub, C.blueSoft, C.blue, C.s1, 1.45);
      const e2 = arrow(`M${workMid},152 L${workMid},168`, C.purple, 'purple', 'gym', 'worker');
      const b4 = box('data', dataX, 172, halfW, 64, T.archData, T.archDataSub, C.purpleSoft, C.purpleLine, C.purple);
      const eData = arrow(`M${dataX + halfW + 2},204 L${workX - 5},204`, C.purple, 'purple', 'data', 'worker');
      const b3 = box('worker', workX, 172, halfW, 64, T.archWorker, T.archWorkerSub, C.surface, C.purpleLine, C.purple);

      const wallG = s('g', {}, svg);
      s('line', { x1: 10, y1: 258, x2: W - 10, y2: 258, stroke: C.roseStrong, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, wallG);
      s('rect', { x: 18, y: 247, width: W - 36, height: 22, rx: 11, fill: C.surface, stroke: C.roseLine }, wallG);
      const wLbl = st(wallG, cx, 262, T.archWall, { fill: C.rose, 'font-size': 9.4, 'font-weight': 650, 'text-anchor': 'middle' });
      fit(wLbl, W - 52);

      const e3 = arrow(`M${cx},271 L${cx},288`, C.roseStrong, 'rose', 'gym', 'verifier');
      const b5 = box('verifier', 10, 292, bw, 60, T.archVerifier, T.archVerifierSub, C.surface, C.roseLine, C.rose);
      const e4 = arrow(`M${cx},354 L${cx},370`, C.roseStrong, 'rose', 'verifier', 'formal');
      const b6 = box('formal', 10, 374, bw, 60, T.archFormal, T.archFormalSub, C.roseSoft, C.roseStrong, C.rose, 1.45);

      tl.fade([b1, e1], 0, 320, 5);
      tl.fade([b2, e2], 120, 320, 5);
      tl.fade([b4, eData, b3], 240, 320, 5);
      tl.fade([wallG, e3], 360, 320);
      tl.fade([b5, e4, b6], 480, 360, 5);
    }

    // Mount inspector card between the .flowing SVG wrapper and the legend / .fig-foot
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
    const W = narrow ? Math.max(ctx.W, 310) : Math.min(ctx.W, 804);
    const H = narrow ? 632 : 358;

    // Separate wrapper for .flowing loop-back so ctx.loop(wrap) never collides with ctx.timeline(svg).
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
      free: { fill: C.surface, stroke: C.blueLine, badgeBg: C.blueSoft, badgeInk: C.blue, numBg: C.blue, numInk: C.onFill, sw: 1.25 },
      metered: { fill: C.surface, stroke: C.purple, badgeBg: C.purpleSoft, badgeInk: C.purple, numBg: C.purple, numInk: C.onFill, sw: 1.45 },
      sealed: { fill: C.roseSoft, stroke: C.roseStrong, badgeBg: C.surface, badgeInk: C.rose, numBg: C.roseStrong, numInk: C.onFill, sw: 1.5 },
    };

    const drawStageCard = (stage, b) => {
      const [key, num, title, lines, tier, tipRows] = stage;
      const st_ = tierStyle[tier];
      const g = s('g', { class: 'node', 'data-key': key }, svg);
      s('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 10, fill: st_.fill, stroke: st_.stroke, 'stroke-width': st_.sw }, g);

      // Step number badge on left
      s('rect', { x: b.x + 9, y: b.y + 9, width: 22, height: 16, rx: 8, fill: st_.numBg }, g);
      st(g, b.x + 20, b.y + 20.5, num, { fill: st_.numInk, 'font-size': 9.4, 'font-weight': 700, 'text-anchor': 'middle' });

      // Cost-tier pill on right
      const tierStr = T.loopTiers[tier];
      const tTxt = st(g, 0, b.y + 20.2, tierStr, { fill: st_.badgeInk, 'font-size': 9.2, 'font-weight': 650, 'text-anchor': 'middle' });
      const tw = Math.max(36, Math.ceil((tTxt.getComputedTextLength ? tTxt.getComputedTextLength() : 36) + 12));
      const tx = b.x + b.w - 9 - tw;
      const pill = s('rect', { x: tx, y: b.y + 9, width: tw, height: 16, rx: 8, fill: st_.badgeBg, stroke: st_.stroke, 'stroke-width': 0.8 }, g);
      g.insertBefore(pill, tTxt);
      tTxt.setAttribute('x', tx + tw / 2);

      if (!narrow) {
        const titleN = st(g, b.x + 10, b.y + 44, title, { fill: C.ink, 'font-size': 12, 'font-weight': 650 });
        fit(titleN, b.w - 18);
        lines.forEach((ln, k) => {
          const lN = st(g, b.x + 10, b.y + 61 + k * 15, ln, { fill: C.muted, 'font-size': 10.3 });
          fit(lN, b.w - 18);
        });
      } else {
        const titleN = st(g, b.x + 37, b.y + 21, title, { fill: C.ink, 'font-size': 11.8, 'font-weight': 650 });
        fit(titleN, Math.max(70, tx - (b.x + 42)));
        const subLine = lines[1] && lines[1].startsWith('&') ? lines.join(' ') : lines.join(' · ');
        const lN = st(g, b.x + 10, b.y + 44, subLine, { fill: C.muted, 'font-size': 10.2 });
        fit(lN, b.w - 20);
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
      const GAP = Math.round(clamp(W * 0.022, 14, 18));
      const CW = Math.floor((W - 4 * GAP - 8) / 5);
      const startX = Math.floor((W - (5 * CW + 4 * GAP)) / 2);
      const TOP = 30, CH = 88;
      const boxes = T.loopStages.map((_, i) => ({ x: startX + i * (CW + GAP), y: TOP, w: CW, h: CH }));

      // Autonomous iteration loop backdrop enclosing Stages 02 & 03 + loop-back curve
      const bandX = boxes[1].x - 7, bandW = boxes[2].x + CW + 7 - bandX;
      const bandG = s('g', {}, svg);
      s('rect', { x: bandX, y: 4, width: bandW, height: CH + 52, rx: 12, fill: C.purple, 'fill-opacity': 0.065, stroke: C.purpleLine, 'stroke-width': 1, 'stroke-dasharray': '4 3' }, bandG);
      st(bandG, bandX + 10, 20, T.loopBandTitle, { fill: C.purple, 'font-size': 10.2, 'font-weight': 650 });
      tl.fade(bandG, 0, 340);

      // Forward arrows & cards
      boxes.forEach((b, i) => {
        const card = drawStageCard(T.loopStages[i], b);
        tl.fade(card, 70 + i * 115, 360, 5);
        if (i < 4) {
          const next = boxes[i + 1];
          const isSealedEdge = i === 3;
          const eG = s('g', { class: 'edge', 'data-a': T.loopStages[i][0], 'data-b': T.loopStages[i + 1][0] }, svg);
          s('path', {
            d: `M${b.x + b.w + 2},${b.y + b.h / 2} L${next.x - 5},${next.y + next.h / 2}`,
            fill: 'none', stroke: isSealedEdge ? C.roseStrong : C.soft, 'stroke-width': 1.5,
            'marker-end': `url(#sl-arr-${isSealedEdge ? 'rose' : 'soft'})`,
          }, eG);
          tl.fade(eG, 150 + i * 115, 280);
        }
      });

      // Flowing dashed loop-back from Stage 03 (Quote & Train) -> Stage 02 (Package & Audit)
      const from = boxes[2], to = boxes[1], R = 7, dropY = TOP + CH + 17;
      const xStart = from.x + CW / 2, xEnd = to.x + CW / 2;
      const backD = `M${xStart},${TOP + CH + 1} V${dropY - R} Q${xStart},${dropY} ${xStart - R},${dropY} H${xEnd + R} Q${xEnd},${dropY} ${xEnd},${dropY - R} V${TOP + CH + 5}`;
      const backG = s('g', { class: 'edge', 'data-a': 'train', 'data-b': 'package' }, svg);
      s('path', { d: backD, fill: 'none', stroke: C.purple, 'stroke-width': 1.5, opacity: 0.35, 'marker-end': 'url(#sl-arr-purple)' }, backG);
      s('path', { class: 'flow', d: backD, fill: 'none', stroke: C.purple, 'stroke-width': 2.0, 'stroke-linecap': 'round' }, backG);
      const backLbl = st(svg, (xStart + xEnd) / 2, TOP + CH + 42, T.loopBackNote, {
        fill: C.soft, 'font-size': 10.6, 'font-weight': 500, 'text-anchor': 'middle',
      });
      fit(backLbl, W - 24);
      tl.fade([backG, backLbl], 560, 380);

      s('line', { x1: 4, y1: 174, x2: W - 4, y2: 174, stroke: C.grid, 'stroke-width': 1 }, svg);
      scaleTop = 182;
    } else {
      const CW = W - 42, CH = 58, GAPY = 14;
      const yPos = [6, 114, 186, 272, 344];
      const boxes = yPos.map((y) => ({ x: 8, y, w: CW, h: CH }));

      // Autonomous iteration loop backdrop enclosing Stages 02 & 03
      const bandG = s('g', {}, svg);
      s('rect', { x: 2, y: 78, width: W - 4, height: 178, rx: 12, fill: C.purple, 'fill-opacity': 0.065, stroke: C.purpleLine, 'stroke-width': 1, 'stroke-dasharray': '4 3' }, bandG);
      st(bandG, 10, 93, T.loopBandTitle, { fill: C.purple, 'font-size': 10, 'font-weight': 650 });
      const bSub = st(bandG, 10, 106, T.loopBackNoteShort, { fill: C.muted, 'font-size': 9.4 });
      fit(bSub, W - 20);
      tl.fade(bandG, 0, 320);

      boxes.forEach((b, i) => {
        const card = drawStageCard(T.loopStages[i], b);
        tl.fade(card, 60 + i * 100, 340, 4);
        if (i < 4) {
          const next = boxes[i + 1];
          const isSealedEdge = i === 3;
          const midX = b.x + b.w / 2;
          const endY = i === 0 ? 74 : next.y - 4;
          const eG = s('g', { class: 'edge', 'data-a': T.loopStages[i][0], 'data-b': T.loopStages[i + 1][0] }, svg);
          s('path', {
            d: `M${midX},${b.y + b.h + 1} L${midX},${endY}`,
            fill: 'none', stroke: isSealedEdge ? C.roseStrong : C.soft, 'stroke-width': 1.4,
            'marker-end': `url(#sl-arr-${isSealedEdge ? 'rose' : 'soft'})`,
          }, eG);
          tl.fade(eG, 130 + i * 100, 260);
        }
      });

      // Flowing loop-back up the right gutter from Stage 03 -> Stage 02
      const from = boxes[2], to = boxes[1], R = 7, gx = W - 12;
      const y1 = from.y + CH / 2, y2 = to.y + CH / 2;
      const backD = `M${from.x + CW + 1},${y1} H${gx - R} Q${gx},${y1} ${gx},${y1 - R} V${y2 + R} Q${gx},${y2} ${gx - R},${y2} H${to.x + CW + 5}`;
      const backG = s('g', { class: 'edge', 'data-a': 'train', 'data-b': 'package' }, svg);
      s('path', { d: backD, fill: 'none', stroke: C.purple, 'stroke-width': 1.4, opacity: 0.35, 'marker-end': 'url(#sl-arr-purple)' }, backG);
      s('path', { class: 'flow', d: backD, fill: 'none', stroke: C.purple, 'stroke-width': 2.0, 'stroke-linecap': 'round' }, backG);
      tl.fade(backG, 480, 360);

      s('line', { x1: 4, y1: 418, x2: W - 4, y2: 418, stroke: C.grid, 'stroke-width': 1 }, svg);
      scaleTop = 428;
    }

    // ---- Bottom half: Budget & Horizon to Scale (0 -> 46,875 updates) ----
    const LAST = 46875, DECAY = 16406, WALLET = 39700, SCREEN0 = 64, SCREEN1 = 6000;
    const padL = narrow ? 8 : 172, padR = narrow ? 8 : 14;
    const trackW = Math.max(180, W - padL - padR);
    const xS = linear(0, LAST, padL, padL + trackW);
    const decayX = xS(DECAY), walletX = xS(WALLET), scr0 = xS(SCREEN0), scr1 = xS(SCREEN1);

    const scaleHead = st(svg, narrow ? 8 : 4, scaleTop + 14, T.loopScaleTitle, {
      fill: C.ink, 'font-size': narrow ? 11.4 : 12, 'font-weight': 650,
    });
    fit(scaleHead, W - 16);

    const bar1Y = narrow ? scaleTop + 56 : scaleTop + 40;
    const barH = narrow ? 22 : 24;
    const bar2Y = narrow ? bar1Y + 48 : bar1Y + 42;
    const axisY = narrow ? bar2Y + 54 : bar2Y + 56;

    // Formal Run bar (Bar 1)
    const formalG = s('g', { class: 'node', 'data-key': 'bar-formal' }, svg);
    if (!narrow) {
      const fLbl = st(formalG, 4, bar1Y + 10, T.loopFormalLbl, { fill: C.ink, 'font-size': 11.4, 'font-weight': 650 });
      fit(fLbl, padL - 14);
      const fSub = st(formalG, 4, bar1Y + 23, T.loopFormalSub, { fill: C.muted, 'font-size': 9.8 });
      fit(fSub, padL - 14);
    } else {
      const fMob = st(formalG, padL, bar1Y - 22, T.loopFormalMob, { fill: C.ink, 'font-size': 10.8, 'font-weight': 650 });
      fit(fMob, trackW);
    }
    const flatLbl = st(formalG, (padL + decayX) / 2, bar1Y - 6, narrow ? T.loopFlatShort : T.loopFlat, {
      fill: C.blue, 'font-size': 9.6, 'font-weight': 600, 'text-anchor': 'middle',
    });
    fit(flatLbl, decayX - padL - 6);
    const decLbl = st(formalG, (decayX + padL + trackW) / 2, bar1Y - 6, narrow ? T.loopDecayShort : T.loopDecay, {
      fill: C.rose, 'font-size': 9.6, 'font-weight': 600, 'text-anchor': 'middle',
    });
    fit(decLbl, padL + trackW - decayX - 6);

    const cp1 = s('clipPath', { id: 'sl-formal-clip' }, defs);
    const cp1Rect = s('rect', { x: padL - 1, y: bar1Y - 2, width: trackW + 2, height: barH + 4 }, cp1);
    const fBarWrap = s('g', { 'clip-path': 'url(#sl-formal-clip)' }, formalG);
    s('rect', { x: padL, y: bar1Y, width: decayX - padL, height: barH, rx: 4, fill: C.blueSoft, stroke: C.blueLine, 'stroke-width': 1.1 }, fBarWrap);
    s('rect', { x: decayX, y: bar1Y, width: padL + trackW - decayX, height: barH, rx: 4, fill: C.roseSoft, stroke: C.roseLine, 'stroke-width': 1.1 }, fBarWrap);
    tl.growWidth(cp1Rect, trackW + 2, 620, 620);

    const hitFormal = s('rect', { class: 'hit', x: padL, y: bar1Y - 4, width: trackW, height: barH + 8, fill: 'transparent' }, formalG);
    hoverMark(svg, hitFormal, 'bar-formal', () => ({
      title: T.loopBarTips.formal[0],
      rows: T.loopBarTips.formal[1].map(([k_, v_], j) => ({ label: k_, value: v_, color: j === 1 ? C.blue : j === 2 ? C.roseStrong : undefined })),
    }), '.node');

    // L0 Session Wallet bar (Bar 2)
    const walletG = s('g', { class: 'node', 'data-key': 'bar-wallet' }, svg);
    if (!narrow) {
      const wLbl = st(walletG, 4, bar2Y + 10, T.loopWalletLbl, { fill: C.ink, 'font-size': 11.4, 'font-weight': 650 });
      fit(wLbl, padL - 14);
      const wSub = st(walletG, 4, bar2Y + 23, T.loopWalletSub, { fill: C.muted, 'font-size': 9.8 });
      fit(wSub, padL - 14);
    } else {
      const wMob = st(walletG, padL, bar2Y - 7, T.loopWalletMob, { fill: C.ink, 'font-size': 10.8, 'font-weight': 650 });
      fit(wMob, trackW);
    }
    // Full-scale backdrop so < 1 formal run gap is immediately clear
    s('rect', { x: padL, y: bar2Y, width: trackW, height: barH, rx: 4, fill: C.wash }, walletG);
    const wWidth = walletX - padL;
    const wBar = s('rect', { x: padL, y: bar2Y, width: wWidth, height: barH, rx: 4, fill: C.purpleSoft, stroke: C.purple, 'stroke-width': 1.3 }, walletG);
    tl.growWidth(wBar, wWidth, 780, 600);

    // Screening window highlight (64 -> 6,000 updates) inside constant-LR prefix
    const scrW = Math.max(8, scr1 - scr0);
    const scrBar = s('rect', { x: scr0, y: bar2Y + 2, width: scrW, height: barH - 4, rx: 3, fill: C.s1 }, walletG);
    tl.growWidth(scrBar, scrW, 960, 420);

    if (!narrow) {
      const insideLbl = st(walletG, walletX - 7, bar2Y + 15.5, T.loopWalletInside, {
        fill: C.purple, 'font-size': 9.8, 'font-weight': 650, 'text-anchor': 'end',
      });
      fit(insideLbl, walletX - scr1 - 14);
      tl.fade(insideLbl, 1140, 340);
    }

    // Callout linking screening highlight to flat-LR note
    const scrNoteG = s('g', { 'pointer-events': 'none' }, walletG);
    const scrMid = scr0 + scrW / 2;
    if (!narrow) {
      s('path', { d: `M${scrMid.toFixed(1)},${bar2Y + barH + 1} V${bar2Y + barH + 15} H${(scr1 + 8).toFixed(1)}`, fill: 'none', stroke: C.s1, 'stroke-width': 1.2 }, scrNoteG);
      const scrLbl = st(scrNoteG, scr1 + 12, bar2Y + barH + 18.5, T.loopScreenNote, Object.assign({
        fill: C.s1, 'font-size': 10.3, 'font-weight': 600,
      }, haloAttrs(C, 3)));
      fit(scrLbl, padL + trackW - (scr1 + 14));
    } else {
      s('path', { d: `M${scrMid.toFixed(1)},${bar2Y + barH + 1} V${bar2Y + barH + 12}`, fill: 'none', stroke: C.s1, 'stroke-width': 1.2 }, scrNoteG);
      const scrLbl = st(scrNoteG, padL, bar2Y + barH + 24, T.loopScreenNoteShort, Object.assign({
        fill: C.s1, 'font-size': 9.9, 'font-weight': 600,
      }, haloAttrs(C, 2.8)));
      fit(scrLbl, trackW);
    }
    tl.fade(scrNoteG, 1180, 360);

    const hitWallet = s('rect', { class: 'hit', x: padL, y: bar2Y - 4, width: trackW, height: barH + 8, fill: 'transparent' }, walletG);
    hoverMark(svg, hitWallet, 'bar-wallet', () => ({
      title: T.loopBarTips.wallet[0],
      rows: T.loopBarTips.wallet[1].map(([k_, v_], j) => ({ label: k_, value: v_, color: j === 0 ? C.purple : j === 2 ? C.s1 : undefined })),
    }), '.node');

    // Vertical phase boundary line at update 16,406: drawn after both bars so dashes sit crisply over Bar 1 and Bar 2;
    // split into two bar-only segments on narrow so it never crosses Bar 2's title row.
    const phaseD = narrow
      ? `M${decayX.toFixed(1)},${bar1Y - 2} V${bar1Y + barH + 3} M${decayX.toFixed(1)},${bar2Y - 2} V${bar2Y + barH + 4}`
      : `M${decayX.toFixed(1)},${bar1Y - 2} V${bar2Y + barH + 4}`;
    const phaseLine = s('path', {
      d: phaseD, fill: 'none', stroke: C.rose, 'stroke-width': 1.2, 'stroke-dasharray': '3 3', opacity: 0.72, 'pointer-events': 'none',
    }, svg);
    tl.fade(phaseLine, 920, 340);

    // Shared update axis
    s('line', { x1: padL, y1: axisY, x2: padL + trackW, y2: axisY, stroke: C.axis }, svg);
    const ticks = narrow
      ? [[0, '0'], [SCREEN1, '6K'], [DECAY, '16.4K'], [LAST, '46,875']]
      : [[0, '0'], [SCREEN1, '6K'], [DECAY, '16.4K'], [WALLET, '39.7K'], [LAST, '46,875']];
    ticks.forEach(([val, lbl]) => {
      const gx = xS(val);
      s('line', { x1: gx, y1: axisY, x2: gx, y2: axisY + 4, stroke: C.axis }, svg);
      st(svg, gx, axisY + 16, lbl, {
        fill: val === WALLET ? C.purple : C.muted,
        'font-size': 10.2, 'font-weight': val === WALLET ? 600 : 400,
        'text-anchor': val === 0 ? 'start' : val === LAST ? 'end' : 'middle',
      });
    });
    st(svg, padL + trackW / 2, H - 5, T.trajX, { fill: C.muted, 'font-size': 10.6, 'text-anchor': 'middle' });

    host.appendChild(legend([
      [T.loopLeg[0], C.blue, 'rect'],
      [T.loopLeg[1], C.purple, 'rect'],
      [T.loopLeg[2], C.roseStrong, 'rect'],
    ]));
    ctx.loop(wrap, (on) => wrap.classList.toggle('is-paused', !on), () => wrap.classList.add('is-paused'));
  }

  // =========================================================================
  // FIGURE 2: Three Formal L0 Autonomous Sessions Overview
  // =========================================================================
  function drawSessions(host, ctx) {
    const C = palette();
    const narrow = ctx.W < 620;
    const W = Math.max(ctx.W, 310);
    const rowH = narrow ? 92 : 70;
    const top = 16, bot = 44;
    const H = top + D.sessions.length * rowH + bot;

    host.appendChild(h('div', { class: 'fig-title', text: T.sessTitle }));
    const svg = svgRoot(W, H, T.sessAria);
    host.appendChild(svg);
    const tl = ctx.timeline(svg, 'sessions');

    const padL = narrow ? 8 : 206;
    const padR = narrow ? 10 : 234;
    const barW = Math.max(100, W - padL - padR);
    const xOf = linear(0, 100, padL, padL + barW);

    // Subtle gridlines and crisp x-axis ticks (aligned safely at edges on narrow viewports)
    [0, 25, 50, 75, 100].forEach((p) => {
      const gx = xOf(p);
      s('line', { x1: gx, y1: top, x2: gx, y2: H - bot, stroke: C.grid, 'stroke-width': 1 }, svg);
      const anchor = narrow ? (p === 0 ? 'start' : p === 100 ? 'end' : 'middle') : 'middle';
      st(svg, gx, H - bot + 16, `${p}%`, { fill: C.muted, 'font-size': 10.8, 'text-anchor': anchor });
    });
    st(svg, padL + barW / 2, H - 6, T.sessBudgetAxis, { fill: C.muted, 'font-size': 10.8, 'text-anchor': 'middle' });

    const colOf = (st_) => (st_ === 'complete' ? C.s1 : C.s2);

    D.sessions.forEach((sess, i) => {
      const y0 = top + i * rowH;
      const col = colOf(sess.formalStatus);
      const g = s('g', { class: 'series', 'data-key': sess.id, 'data-kind': sess.formalStatus }, svg);

      const outTxt = T.sessOut[sess.formalStatus](sess.formalCore.toFixed(2), sess.formalVal.toFixed(4));
      const bw = Math.max(4, xOf(sess.budgetPct) - padL);
      // Place % inside bar ONLY when bar is wide AND high-contrast (navy), else outside in C.ink.
      const lblInside = sess.budgetPct >= 50 && bw > 54;
      const pctStr = `${sess.budgetPct.toFixed(1)}%`;

      if (!narrow) {
        const nameN = st(g, 6, y0 + 25, sess.short, { fill: C.ink, 'font-size': 13, 'font-weight': 650 });
        fit(nameN, padL - 14);
        const subL = st(g, 6, y0 + 43, `${sess.submissionName} · ${T.sessCands(sess.trained, sess.registered)}`, { fill: C.muted, 'font-size': 10.5 });
        fit(subL, padL - 14);

        s('rect', { x: padL, y: y0 + 17, width: barW, height: 18, rx: 5, fill: C.wash }, g);
        const bar = s('rect', { x: padL, y: y0 + 17, width: bw, height: 18, rx: 5, fill: col }, g);
        const pctLbl = st(g, lblInside ? padL + bw - 7 : padL + bw + 7, y0 + 30, pctStr, Object.assign({
          fill: lblInside ? C.onFill : C.ink, 'font-size': 11, 'font-weight': 650,
          'text-anchor': lblInside ? 'end' : 'start',
        }, lblInside ? {} : haloAttrs(C, 3)));
        tl.growWidth(bar, bw, i * 110, 560, (v, curW) => {
          if (!lblInside) pctLbl.setAttribute('x', (padL + curW + 7).toFixed(1));
          pctLbl.style.opacity = v > 0.35 ? clamp((v - 0.35) / 0.45, 0, 1).toFixed(3) : '0';
          if (v >= 1) pctLbl.style.opacity = '';
        });

        const horTxt = `${T.sessHorizon(n(sess.longestStep))} · ${T.sessParams(sess.paramsB.toFixed(2))}`;
        const horL = st(g, padL, y0 + 51, horTxt, Object.assign({ fill: C.muted, 'font-size': 10.4 }, haloAttrs(C, 3.6)));
        fit(horL, barW);

        const outG = s('g', {}, g);
        const outN = st(outG, padL + barW + 14, y0 + 27, outTxt, {
          fill: sess.formalStatus === 'complete' ? C.s1 : C.soft,
          'font-size': 11.2, 'font-weight': sess.formalStatus === 'complete' ? 650 : 500,
        });
        fit(outN, padR - 18);
        const dN = st(outG, padL + barW + 14, y0 + 45, `dev Δ ${signed(sess.devDeltaAtCommon, 4)} @ ${n(sess.commonStep)}`, { fill: C.muted, 'font-size': 10.4 });
        fit(dN, padR - 18);
        tl.fade(outG, 180 + i * 110, 380);
      } else {
        const hdr = st(g, padL, y0 + 16, `${sess.short} — ${sess.submissionName}`, { fill: C.ink, 'font-size': 12.2, 'font-weight': 650 });
        fit(hdr, barW);
        s('rect', { x: padL, y: y0 + 24, width: barW, height: 16, rx: 4, fill: C.wash }, g);
        const bar = s('rect', { x: padL, y: y0 + 24, width: bw, height: 16, rx: 4, fill: col }, g);
        const pctLbl = st(g, lblInside ? padL + bw - 6 : padL + bw + 6, y0 + 36, pctStr, Object.assign({
          fill: lblInside ? C.onFill : C.ink, 'font-size': 10.5, 'font-weight': 650,
          'text-anchor': lblInside ? 'end' : 'start',
        }, lblInside ? {} : haloAttrs(C, 3)));
        tl.growWidth(bar, bw, i * 110, 540, (v, curW) => {
          if (!lblInside) pctLbl.setAttribute('x', (padL + curW + 6).toFixed(1));
          pctLbl.style.opacity = v > 0.35 ? clamp((v - 0.35) / 0.45, 0, 1).toFixed(3) : '0';
          if (v >= 1) pctLbl.style.opacity = '';
        });

        const line1 = st(g, padL, y0 + 58, `${T.sessHorizon(n(sess.longestStep))} · ${outTxt}`, Object.assign({ fill: C.soft, 'font-size': 10.6 }, haloAttrs(C, 3.2)));
        fit(line1, barW);
        const line2 = st(g, padL, y0 + 75, `${T.sessCands(sess.trained, sess.registered)} · ${T.sessParams(sess.paramsB.toFixed(2))} · dev Δ ${signed(sess.devDeltaAtCommon, 4)} @ ${n(sess.commonStep)}`, Object.assign({ fill: C.muted, 'font-size': 10.1 }, haloAttrs(C, 3.2)));
        fit(line2, barW);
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
            { label: T.sessTip.formal, value: outTxt },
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
  // FIGURE 3: All 50 Finished Formal Runs Scatter (Val BPB vs CORE)
  // =========================================================================
  function drawScatter(host, ctx) {
    const C = palette();
    const narrow = ctx.W < 560;
    const W = Math.max(ctx.W, 310);
    const H = narrow ? 344 : 408;

    host.appendChild(h('div', { class: 'fig-title', text: T.scatTitle(D.counts.totalRuns) }));
    host.appendChild(h('div', { class: 'fig-sub', text: T.scatSub }));
    const svg = svgRoot(W, H, T.scatAria);
    host.appendChild(svg);
    const tl = ctx.timeline(svg, 'scatter');

    const m = { l: 44, r: narrow ? 18 : 26, t: 26, b: 46 };
    // Reversed X: 0.720 (left) -> 0.654 (right) so up-and-right is strictly better.
    const xOf = linear(0.720, 0.654, m.l, W - m.r);
    const yOf = linear(22, 39.2, H - m.b, m.t);

    // Highlight quadrant beating Arena v1 (AttnRes-Canon: 0.6605 BPB, 35.99 CORE)
    const qx = xOf(0.6605), qy = yOf(35.99);
    const quad = s('g', {}, svg);
    s('rect', { x: qx, y: m.t, width: W - m.r - qx, height: qy - m.t, fill: C.blueSoft, opacity: 0.78 }, quad);
    s('line', { x1: qx, y1: m.t, x2: qx, y2: H - m.b, stroke: C.blueLine, 'stroke-dasharray': '3 3' }, quad);
    s('line', { x1: m.l, y1: qy, x2: W - m.r, y2: qy, stroke: C.blueLine, 'stroke-dasharray': '3 3' }, quad);
    const betterN = st(quad, W - m.r - 4, m.t + (narrow ? 11 : 13), T.scatHydra, {
      class: 'note', fill: C.blue, 'font-size': narrow ? 9.8 : 11.5, 'text-anchor': 'end',
    });
    fit(betterN, Math.max(70, W - m.r - qx + 56));
    tl.fade(quad, 0, 420);

    // Grid & axes
    [0.72, 0.71, 0.70, 0.69, 0.68, 0.67, 0.66].forEach((v) => {
      const gx = xOf(v);
      s('line', { x1: gx, y1: m.t, x2: gx, y2: H - m.b, stroke: C.grid }, svg);
      s('line', { x1: gx, y1: H - m.b, x2: gx, y2: H - m.b + 4, stroke: C.axis }, svg);
      if (narrow && Math.round(v * 100) % 2 === 1) return;
      st(svg, gx, H - m.b + 17, v.toFixed(2), { fill: C.muted, 'font-size': 11, 'text-anchor': 'middle' });
    });
    s('line', { x1: m.l, y1: H - m.b, x2: W - m.r, y2: H - m.b, stroke: C.axis }, svg);
    [24, 28, 32, 36].forEach((v) => {
      const gy = yOf(v);
      s('line', { x1: m.l, y1: gy, x2: W - m.r, y2: gy, stroke: C.grid }, svg);
      st(svg, m.l - 8, gy + 4, String(v), { fill: C.muted, 'font-size': 11, 'text-anchor': 'end' });
    });
    st(svg, (m.l + W - m.r) / 2, H - 8, T.scatX, { fill: C.muted, 'font-size': 11.2, 'text-anchor': 'middle' });
    st(svg, m.l, m.t - 8, T.scatY, { fill: C.muted, 'font-size': 11, 'font-weight': 600 });

    const styleOf = (kind) => ({
      v2_ranked: { fill: C.s1, r: 6.6, stroke: C.surface, sw: 2 },
      v2_arena_only: { fill: C.s4, r: 5.5, stroke: C.surface, sw: 1.7 },
      v1_winner: { fill: C.s3, r: 5.6, stroke: C.surface, sw: 1.8 },
      ref: { fill: C.s2, r: 4.8, stroke: C.surface, sw: 1.4 },
      other: { fill: C.other, r: 3.4, stroke: 'none', sw: 0 },
    }[kind]);
    const zRank = (p) => (p.kind === 'other' ? 0 : p.kind === 'ref' ? 1 : p.kind === 'v2_arena_only' ? 2 : p.kind === 'v1_winner' ? 3 : 4);
    const ordered = [...D.scatter].sort((a, b) => zRank(a) - zRank(b) || b.val - a.val);

    // Non-overlapping callout specs anchored in verified empty regions of data space.
    const CALLOUTS = narrow ? {
      hydra: { bx: 0.6820, by: 37.9, anchor: 'end', label: (p) => `Hydra (${p.core.toFixed(2)})`, col: C.s1, bold: true },
      msar: { bx: 0.6770, by: 36.55, anchor: 'end', label: (p) => `MSAR (${p.core.toFixed(2)})`, col: C.s2, bold: false },
      attnres_full_canon_abcd: { bx: 0.6770, by: 35.05, anchor: 'end', label: (p) => `AttnRes-Canon (${p.core.toFixed(2)})`, col: C.s3, bold: true },
      ngram_canon_attnres: { bx: 0.6548, by: 28.4, anchor: 'end', label: (p) => `N-gram (${p.core.toFixed(2)})`, sub: T.scatSplit, col: C.s4, bold: true },
      dense_full: { bx: 0.6690, by: 25.4, anchor: 'end', label: (p) => `Dense (${p.core.toFixed(2)})`, col: C.muted, bold: false },
    } : {
      hydra: { bx: 0.6662, by: 38.45, anchor: 'end', label: (p) => `Hydra (${p.core.toFixed(2)})`, col: C.s1, bold: true },
      msar: { bx: 0.6708, by: 37.55, anchor: 'end', label: (p) => `MSAR (${p.core.toFixed(2)})`, col: C.s2, bold: false },
      attnres_full_canon_abcd: { bx: 0.6708, by: 36.35, anchor: 'end', label: (p) => `AttnRes-Canon (${p.core.toFixed(2)})`, col: C.s3, bold: true },
      canon_depth_lab: { bx: 0.6716, by: 35.15, anchor: 'end', label: (p) => `Gated AttnRes-Canon (${p.core.toFixed(2)})`, col: C.s4, bold: false },
      mhc: { bx: 0.6725, by: 33.95, anchor: 'end', label: (p) => `mHC (${p.core.toFixed(2)})`, col: C.soft, bold: false },
      ngram_canon_attnres: { bx: 0.6548, by: 28.4, anchor: 'end', label: (p) => `N-gram AttnRes-Canon (${p.core.toFixed(2)})`, sub: T.scatSplit, col: C.s4, bold: true },
      dense_full: { bx: 0.6690, by: 25.4, anchor: 'end', label: (p) => `Dense (${p.core.toFixed(2)})`, col: C.muted, bold: false },
    };

    const dotLayer = s('g', {}, svg);
    const labelLayer = s('g', { 'pointer-events': 'none' }, svg);
    const hitLayer = s('g', {}, svg);

    const coords = {};
    ordered.forEach((pt, idx) => {
      const st_ = styleOf(pt.kind);
      const px = xOf(pt.val), py = yOf(pt.core);
      coords[pt.id] = { px, py, pt, st: st_ };

      const g = s('g', { class: 'series', 'data-key': pt.id, 'data-kind': pt.kind, 'pointer-events': 'none' }, dotLayer);
      if (pt.id === 'hydra') {
        const ring = s('circle', { cx: px, cy: py, r: 11.5, fill: C.s1, 'fill-opacity': 0.13, stroke: C.s1, 'stroke-width': 1.2 }, g);
        tl.popCircle(ring, 11.5, 620, 440);
      }
      const dot = s('circle', {
        cx: px, cy: py, r: st_.r, fill: st_.fill, stroke: st_.stroke, 'stroke-width': st_.sw,
        opacity: pt.kind === 'other' ? 0.65 : 1,
      }, g);

      if (pt.kind === 'other') tl.fade(dot, 80 + idx * 10, 320);
      else tl.popCircle(dot, st_.r, 420 + (idx - 42) * 35, 380);

      // Callout inside labelLayer (pointer-events="none"), linked to same data-key/kind so focus highlights both!
      const co = CALLOUTS[pt.id];
      if (co) {
        const cg = s('g', { class: 'series', 'data-key': pt.id, 'data-kind': pt.kind, 'pointer-events': 'none' }, labelLayer);
        const lx = xOf(co.bx), ly = yOf(co.by);
        const edgeX = co.anchor === 'end' ? lx + 5 : lx - 5;
        // Clean straight leader stopping outside dot edge; vertical drop above N-gram avoids any right-edge stub.
        const dPath = pt.id === 'ngram_canon_attnres'
          ? `M${px.toFixed(1)},${(py + st_.r + 2).toFixed(1)} L${px.toFixed(1)},${(ly - 13).toFixed(1)}`
          : `M${px.toFixed(1)},${py.toFixed(1)} L${edgeX.toFixed(1)},${(ly - 3).toFixed(1)}`;
        s('path', { d: dPath, fill: 'none', stroke: co.col, 'stroke-width': 1, opacity: 0.68 }, cg);
        const mainLbl = st(cg, lx, ly, co.label(pt), Object.assign({
          fill: co.col, 'font-size': narrow ? 10.2 : 11.3, 'font-weight': co.bold ? 650 : 500, 'text-anchor': co.anchor,
        }, haloAttrs(C, 3.4)));
        const maxRoom = co.anchor === 'end' ? lx - m.l - 4 : W - m.r - lx - 4;
        fit(mainLbl, maxRoom);
        if (co.sub) {
          const subLbl = st(cg, lx, ly + 13.5, co.sub, Object.assign({
            fill: C.muted, 'font-size': narrow ? 9.4 : 10, 'text-anchor': co.anchor,
          }, haloAttrs(C, 3)));
          fit(subLbl, maxRoom);
        }
        tl.fade(cg, 680, 420);
      }
    });

    // Dedicated topmost hit layer: guarantees zero interception by leaders/labels.
    // For the 2.6px-close pair (AttnRes-Canon vs Gated AttnRes-Canon), split hit disks cleanly along their perpendicular bisector
    // so BOTH exact centers are directly hoverable without distorting visual data coordinates.
    const pairA = coords.attnres_full_canon_abcd, pairB = coords.canon_depth_lab;
    const halfDiskPath = (cx, cy, ox, oy, R) => {
      const ang = Math.atan2(cy - oy, cx - ox); // vector from other -> self
      const a1 = ang - Math.PI / 2, a2 = ang + Math.PI / 2;
      const mx = (cx + ox) / 2, my = (cy + oy) / 2;
      const x1 = mx + R * Math.cos(a1), y1 = my + R * Math.sin(a1);
      const x2 = mx + R * Math.cos(a2), y2 = my + R * Math.sin(a2);
      return `M${x1.toFixed(2)},${y1.toFixed(2)} A${R},${R} 0 0,1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`;
    };

    ordered.forEach((pt) => {
      const { px, py, st: st_ } = coords[pt.id];
      let hit;
      if (pairA && pairB && (pt.id === 'attnres_full_canon_abcd' || pt.id === 'canon_depth_lab')) {
        const other = pt.id === 'attnres_full_canon_abcd' ? pairB : pairA;
        hit = s('path', {
          class: 'hit', 'data-id': pt.id,
          d: halfDiskPath(px, py, other.px, other.py, 10), fill: 'transparent',
        }, hitLayer);
      } else {
        hit = s('circle', {
          class: 'hit', 'data-id': pt.id,
          cx: px, cy: py, r: pt.kind === 'other' ? 7 : 10, fill: 'transparent',
        }, hitLayer);
      }
      hoverMark(svg, hit, pt.id, () => {
        const rows = [
          { label: T.tipCore, value: pt.core.toFixed(2), color: st_.fill },
          { label: T.tipBpb, value: pt.val.toFixed(4) },
        ];
        if (pt.core40k !== null && pt.core40k !== undefined) rows.push({ label: T.tipCore40k, value: pt.core40k.toFixed(2) });
        if (pt.arenaStatus) rows.push({ label: T.tipStatus, value: pt.arenaStatus });
        return { title: pt.name, rows };
      });
    });

    const legEl = legend([
      [T.scatLeg[0], C.s1, 'dot', 'v2_ranked'],
      [T.scatLeg[1], C.s4, 'dot', 'v2_arena_only'],
      [T.scatLeg[2], C.s3, 'dot', 'v1_winner'],
      [T.scatLeg[3], C.s2, 'dot', 'ref'],
      [T.scatLeg[4], C.other, 'dot', 'other'],
    ]);
    bindLegendHover(legEl, svg);
    host.appendChild(legEl);
  }

  // =========================================================================
  // FIGURE 4: Formal Training Trajectories (Val BPB gap & CORE over 46,875)
  // =========================================================================
  function drawTrajectories(host, ctx) {
    const C = palette();
    const stacked = ctx.W < 680;
    const panels = h('div', { class: 'panels' });
    if (!stacked) panels.style.gridTemplateColumns = 'minmax(0, 1fr) minmax(0, 1fr)';
    host.appendChild(panels);
    const [pWA, pWB] = stacked ? [Math.max(ctx.W, 300), Math.max(ctx.W, 300)] : panelWidths(ctx.W, 1, 1, 22);
    const H = stacked ? 268 : 292;

    const baseVal = new Map(D.curves.attnres_full_canon_abcd.val);
    const seriesA = [
      { id: 'hydra', name: 'Hydra', col: C.s1, w: 2.4 },
      { id: 'ngram_canon_attnres', name: 'N-gram AttnRes-Canon', col: C.s4, w: 2.2 },
      { id: 'canon_depth_lab', name: 'Gated AttnRes-Canon', col: C.s5, w: 1.9 },
      { id: 'msar', name: 'MSAR', col: C.s2, w: 1.7, dash: '4 3' },
    ];
    const seriesB = [
      { id: 'hydra', name: 'Hydra', col: C.s1, w: 2.4 },
      { id: 'msar', name: 'MSAR', col: C.s2, w: 1.8, dash: '4 3' },
      { id: 'attnres_full_canon_abcd', name: 'AttnRes-Canon (v1)', col: C.s3, w: 2.0 },
      { id: 'canon_depth_lab', name: 'Gated AttnRes-Canon', col: C.s5, w: 2.0 },
      { id: 'ngram_canon_attnres', name: 'N-gram AttnRes-Canon', col: C.s4, w: 2.1 },
    ];

    // Panel A: Val BPB - AttnRes-Canon
    const boxA = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.trajA })]);
    panels.appendChild(boxA);
    const svgA = svgRoot(pWA, H, T.trajA);
    boxA.appendChild(svgA);
    const tlA = ctx.timeline(svgA, 'trajA');

    // Panel B container created upfront so linked hover works seamlessly between A & B
    const boxB = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.trajB })]);
    panels.appendChild(boxB);
    const svgB = svgRoot(pWB, H, T.trajB);
    boxB.appendChild(svgB);
    const tlB = ctx.timeline(svgB, 'trajB');
    const bothSvgs = [svgA, svgB];

    // ---- Build Panel A ----
    const mA = { l: 50, r: 16, t: 24, b: 38 };
    const areaA = { left: mA.l, right: pWA - mA.r, top: mA.t, bottom: H - mA.b };
    const xA = linear(0, 46875, areaA.left, areaA.right);
    const yA = linear(-0.010, 0.0075, areaA.bottom, areaA.top + 16);

    const defsA = s('defs', {}, svgA);
    const clipA = s('clipPath', { id: 'traj-a-clip' }, defsA);
    s('rect', { x: areaA.left, y: areaA.top + 15, width: areaA.right - areaA.left, height: areaA.bottom - areaA.top - 15 }, clipA);

    const dx16 = xA(16406);
    s('rect', { x: dx16, y: areaA.top, width: areaA.right - dx16, height: areaA.bottom - areaA.top, fill: C.purpleSoft, opacity: 0.68 }, svgA);
    const flatLbl = st(svgA, (areaA.left + dx16) / 2, areaA.top + 12, T.trajLrFlat, { fill: C.muted, 'font-size': 9.8, 'text-anchor': 'middle' });
    fit(flatLbl, dx16 - areaA.left - 8);
    const decLblA = st(svgA, (dx16 + areaA.right) / 2, areaA.top + 12, T.trajLrDecay, { fill: C.purple, 'font-size': 9.8, 'text-anchor': 'middle' });
    fit(decLblA, areaA.right - dx16 - 8);

    [-0.008, -0.004, 0, 0.004].forEach((v) => {
      const gy = yA(v);
      s('line', {
        x1: areaA.left, y1: gy, x2: areaA.right, y2: gy,
        stroke: v === 0 ? C.neutral : C.grid, 'stroke-width': v === 0 ? 1.3 : 1, 'stroke-dasharray': v === 0 ? '4 3' : '',
      }, svgA);
      st(svgA, areaA.left - 7, gy + 4, v === 0 ? '0' : signed(v, 3), { fill: v === 0 ? C.ink : C.muted, 'font-size': 10.5, 'text-anchor': 'end', 'font-weight': v === 0 ? 600 : 400 });
    });
    const zeroLbl = st(svgA, areaA.right - 3, yA(0) + 12, T.trajZero, Object.assign({ fill: C.muted, 'font-size': 9.6, 'text-anchor': 'end' }, haloAttrs(C, 2.8)));
    fit(zeroLbl, areaA.right - dx16 - 10);

    s('line', { x1: areaA.left, y1: areaA.bottom, x2: areaA.right, y2: areaA.bottom, stroke: C.axis }, svgA);
    [0, 10000, 20000, 30000, 40000, 46875].forEach((u) => {
      const gx = xA(u);
      s('line', { x1: gx, y1: areaA.bottom, x2: gx, y2: areaA.bottom + 4, stroke: C.axis }, svgA);
      st(svgA, gx, areaA.bottom + 16, u === 46875 ? '47K' : u === 0 ? '0' : `${u / 1000}K`, {
        fill: C.muted, 'font-size': 10.4, 'text-anchor': u === 46875 ? 'end' : 'middle',
      });
    });
    st(svgA, (areaA.left + areaA.right) / 2, H - 5, T.trajX, { fill: C.muted, 'font-size': 10.8, 'text-anchor': 'middle' });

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
      const dot = s('circle', { cx: last.px, cy: last.py, r: 3.6, fill: ser.col, stroke: C.surface, 'stroke-width': 1.6 }, dotG);
      drawnA.push({ pts, path, dot });
    });

    // Animated sweep playhead on Panel A
    const headA = s('g', { opacity: 0, 'pointer-events': 'none' }, svgA);
    const ruleA = s('line', { y1: areaA.top, y2: areaA.bottom, stroke: C.muted, 'stroke-width': 1 }, headA);
    const tagA = st(headA, areaA.left, areaA.top - 6, '', { fill: C.soft, 'font-size': 10, 'text-anchor': 'middle' });
    tlA.tween(120, 1450, (t) => {
      const cut = areaA.left + t * (areaA.right - areaA.left);
      for (const item of drawnA) {
        item.path.setAttribute('d', pathUpTo(item.pts, cut));
        item.dot.setAttribute('opacity', t >= 0.99 ? 1 : 0);
      }
      ruleA.setAttribute('x1', cut); ruleA.setAttribute('x2', cut);
      const stp = Math.min(46875, Math.round((t * 46875) / 500) * 500);
      tagA.setAttribute('x', clamp(cut, areaA.left + 36, areaA.right - 36));
      tagA.textContent = T.stepAt(n(stp));
      headA.setAttribute('opacity', t > 0 && t < 1 ? 1 : 0);
    }, (t) => t);

    const ng2k = baseVal.get(2000), ngVal2k = valMaps.ngram_canon_attnres.get(2000);
    const shrinkLbl = st(svgA, xA(4500), yA(ngVal2k - ng2k) + 18, T.trajShrink, Object.assign({
      fill: C.s4, 'font-size': 10.2, 'font-weight': 650,
    }, haloAttrs(C, 2.8)));
    tlA.fade(shrinkLbl, 1520, 380);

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
    const mB = { l: 40, r: 44, t: 24, b: 38 };
    const areaB = { left: mB.l, right: pWB - mB.r, top: mB.t, bottom: H - mB.b };
    const xB = linear(8000, 46875, areaB.left, areaB.right);
    const yB = linear(21.5, 38.4, areaB.bottom, areaB.top);

    const dxB = xB(16406);
    s('rect', { x: dxB, y: areaB.top, width: areaB.right - dxB, height: areaB.bottom - areaB.top, fill: C.purpleSoft, opacity: 0.68 }, svgB);
    const decLblB = st(svgB, (dxB + areaB.right) / 2, areaB.top + 12, T.trajLrDecayShort, { fill: C.purple, 'font-size': 9.8, 'text-anchor': 'middle' });
    fit(decLblB, areaB.right - dxB - 8);

    [24, 28, 32, 36].forEach((v) => {
      const gy = yB(v);
      s('line', { x1: areaB.left, y1: gy, x2: areaB.right, y2: gy, stroke: C.grid }, svgB);
      st(svgB, areaB.left - 7, gy + 4, String(v), { fill: C.muted, 'font-size': 10.5, 'text-anchor': 'end' });
    });
    s('line', { x1: areaB.left, y1: areaB.bottom, x2: areaB.right, y2: areaB.bottom, stroke: C.axis }, svgB);
    const coreSteps = [8000, 16000, 24000, 32000, 40000, 46875];
    coreSteps.forEach((u) => {
      const gx = xB(u);
      s('line', { x1: gx, y1: areaB.top, x2: gx, y2: areaB.bottom, stroke: C.grid, opacity: 0.55 }, svgB);
      s('line', { x1: gx, y1: areaB.bottom, x2: gx, y2: areaB.bottom + 4, stroke: C.axis }, svgB);
      st(svgB, gx, areaB.bottom + 16, u === 46875 ? '47K' : `${u / 1000}K`, { fill: C.muted, 'font-size': 10.4, 'text-anchor': 'middle' });
    });
    st(svgB, (areaB.left + areaB.right) / 2, H - 5, T.trajX, { fill: C.muted, 'font-size': 10.8, 'text-anchor': 'middle' });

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
        node: s('circle', { cx: p.px, cy: p.py, r: 3.1, fill: ser.col, stroke: C.surface, 'stroke-width': 1.4 }, g),
      }));
      drawnB.push({ ser, pts, path, dots });
    });

    const headB = s('g', { opacity: 0, 'pointer-events': 'none' }, svgB);
    const ruleB = s('line', { y1: areaB.top, y2: areaB.bottom, stroke: C.muted, 'stroke-width': 1 }, headB);
    tlB.tween(180, 1450, (t) => {
      const cut = areaB.left + t * (areaB.right - areaB.left);
      for (const item of drawnB) {
        item.path.setAttribute('d', pathUpTo(item.pts, cut));
        item.dots.forEach(({ p, node }) => node.setAttribute('opacity', p.px <= cut + 0.8 ? 1 : 0));
      }
      ruleB.setAttribute('x1', cut); ruleB.setAttribute('x2', cut);
      headB.setAttribute('opacity', t > 0 && t < 1 ? 1 : 0);
    }, (t) => t);

    // Annotations revealed cleanly after sweep finishes
    const notesB = s('g', { 'pointer-events': 'none' }, svgB);
    const gx40 = xB(40000), gy40 = yB(35.06);
    s('circle', { cx: gx40, cy: gy40, r: 5.5, fill: 'none', stroke: C.s5, 'stroke-width': 1.6 }, notesB);
    const spikeLbl = st(notesB, gx40 - 9, gy40 - 9, T.trajPeak40k, Object.assign({
      fill: C.s5, 'font-size': 10, 'font-weight': 650, 'text-anchor': 'end',
    }, haloAttrs(C, 2.8)));
    fit(spikeLbl, gx40 - areaB.left - 12);

    // Collision-avoided right-edge final CORE values for Hydra, AttnRes-Canon, N-gram
    const endVals = [
      { id: 'hydra', v: 37.04, col: C.s1, bold: true },
      { id: 'attnres_full_canon_abcd', v: 35.99, col: C.s3, bold: false },
      { id: 'ngram_canon_attnres', v: 35.51, col: C.s4, bold: true },
    ].map((e) => Object.assign({}, e, { y: yB(e.v), ly: yB(e.v) }));
    endVals.sort((a, b) => a.y - b.y);
    endVals.forEach((e, i) => { if (i) e.ly = Math.max(e.ly, endVals[i - 1].ly + 15.5); });
    endVals.forEach((e) => {
      st(notesB, areaB.right + 6, e.ly + 3.5, e.v.toFixed(2), {
        fill: e.col, 'font-size': 10.4, 'font-weight': e.bold ? 700 : 500,
      });
    });
    tlB.fade(notesB, 1580, 380);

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
  // FIGURE 5: Pre-registered 4K Indicator Study & Session Noise Floor
  // =========================================================================
  function drawIndicator(host, ctx) {
    const C = palette();
    const stacked = ctx.W < 680;
    const panels = h('div', { class: 'panels' });
    if (!stacked) panels.style.gridTemplateColumns = 'minmax(0, 1.08fr) minmax(0, 1fr)';
    host.appendChild(panels);
    const [pWA, pWB] = stacked ? [Math.max(ctx.W, 300), Math.max(ctx.W, 300)] : panelWidths(ctx.W, 1.08, 1.0, 22);

    const orderIds = ['mini04000', '04000-ema', '04000-fork10', '04000-raw', '04000-trend1-raw', '04000-trend1-ema'];
    const byId = Object.fromEntries(D.indicators.confirmed4k.map((r) => [r.id, r]));
    const rows = orderIds.map((id) => byId[id]).filter(Boolean);

    const rowH = 40, topA = 12, botA = 28;
    const H = topA + rows.length * rowH + botA; // 280px shared by both panels

    // Panel A: 4K indicators paired horizontal bars
    const boxA = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.indA })]);
    panels.appendChild(boxA);
    const svgA = svgRoot(pWA, H, T.indA);
    boxA.appendChild(svgA);
    const tlA = ctx.timeline(svgA, 'indA');

    const padL = stacked ? 100 : 108, padR = 46;
    const xA = linear(0, 100, padL, pWA - padR);
    [0, 25, 50, 75, 100].forEach((p) => {
      s('line', { x1: xA(p), y1: topA, x2: xA(p), y2: H - botA, stroke: C.grid }, svgA);
      st(svgA, xA(p), H - 8, `${p}%`, { fill: C.muted, 'font-size': 10.4, 'text-anchor': 'middle' });
    });

    rows.forEach((r, i) => {
      const y0 = topA + i * rowH;
      const win = r.id === '04000-trend1-ema';
      const g = s('g', { class: 'series', 'data-key': r.id }, svgA);
      if (win) s('rect', { x: 2, y: y0 + 1, width: pWA - 4, height: rowH - 4, rx: 7, fill: C.blueSoft, stroke: C.blueLine, 'stroke-width': 0.9 }, g);

      const nameN = st(g, padL - 8, y0 + 17, T.indLabels[r.id], {
        fill: win ? C.s1 : C.ink, 'font-size': 11, 'font-weight': win ? 700 : 500, 'text-anchor': 'end',
      });
      fit(nameN, padL - 12);
      st(g, padL - 8, y0 + 31, T.indTau(r.tau.toFixed(2)), {
        fill: win ? C.blue : C.muted, 'font-size': 9.8, 'text-anchor': 'end',
      });

      // Unified color encoding matching legend: C.s1 (close-pair) and C.s4 (cov@90%), full saturation on winner
      const w1 = Math.max(2, xA(r.closePct) - padL);
      const b1 = s('rect', { x: padL, y: y0 + 6, width: w1, height: 11, rx: 3, fill: C.s1, 'fill-opacity': win ? 1 : 0.58 }, g);
      const w2 = Math.max(2, xA(r.cov90Pct) - padL);
      const b2 = s('rect', { x: padL, y: y0 + 21, width: w2, height: 10, rx: 3, fill: C.s4, 'fill-opacity': win ? 1 : 0.48 }, g);

      const v1 = st(g, padL + w1 + 5, y0 + 15, `${r.closePct.toFixed(1)}%`, { fill: win ? C.s1 : C.soft, 'font-size': 10.2, 'font-weight': win ? 700 : 500 });
      const v2 = st(g, padL + w2 + 5, y0 + 30, `${r.cov90Pct.toFixed(0)}%`, { fill: win ? C.s4 : C.muted, 'font-size': 9.8, 'font-weight': win ? 650 : 400 });

      tlA.growWidth(b1, w1, i * 75, 480);
      tlA.growWidth(b2, w2, 40 + i * 75, 480);
      tlA.fade([v1, v2], 240 + i * 75, 320);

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

    // Panel B: Session gaps vs 5-seed tie bands
    const boxB = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.indB })]);
    panels.appendChild(boxB);
    const svgB = svgRoot(pWB, H, T.indB);
    boxB.appendChild(svgB);
    const tlB = ctx.timeline(svgB, 'indB');

    const mB = { l: 14, r: 16, t: 12, b: 44 };
    const xB = linear(0, 0.0022, mB.l, pWB - mB.r);
    const bandTop = mB.t + 2, bandBot = H - mB.b;
    const bandH = bandBot - bandTop;

    // Nested translucent vertical bands + crisp dashed right-edge boundary markers
    const bandMeta = [
      { key: '02000-raw', val: 0.00192, fill: C.roseSoft, line: C.rose, lbl: T.indBandRaw, ly: bandTop + 14 },
      { key: '02000-ema', val: 0.00123, fill: C.purpleSoft, line: C.purple, lbl: T.indBandEma, ly: bandTop + 31 },
      { key: '02000-trend1-ema', val: 0.00109, fill: C.blueSoft, line: C.blue, lbl: T.indBandTrend, ly: bandTop + 48 },
    ];
    const tbByKey = Object.fromEntries(D.indicators.tieBands.map((b) => [b.reading, b]));

    const bandFillLayer = s('g', {}, svgB);
    const bandEdgeLayer = s('g', {}, svgB);
    const bandLabelLayer = s('g', { 'pointer-events': 'none' }, svgB);
    const bandHitLayer = s('g', {}, svgB);

    bandMeta.forEach((bm, idx) => {
      const w = xB(bm.val) - xB(0);
      const rect = s('rect', { x: xB(0), y: bandTop, width: w, height: bandH, rx: 4, fill: bm.fill, 'fill-opacity': idx === 0 ? 0.72 : 0.65 }, bandFillLayer);
      const edge = s('line', { x1: xB(bm.val), y1: bandTop, x2: xB(bm.val), y2: bandBot, stroke: bm.line, 'stroke-width': 1.25, 'stroke-dasharray': '3 3' }, bandEdgeLayer);
      tlB.growWidth(rect, w, 60 + idx * 80, 520);
      tlB.fade(edge, 380 + idx * 80, 320);

      // Right-aligned inside its band if wide enough, otherwise left-aligned from mB.l + 6 so it never spills left
      const room = xB(bm.val) - mB.l - 8;
      const anchor = room >= 158 ? 'end' : 'start';
      const lx = anchor === 'end' ? xB(bm.val) - 5 : mB.l + 6;
      const lblN = st(bandLabelLayer, lx, bm.ly, bm.lbl, Object.assign({
        fill: bm.line, 'font-size': 9.6, 'font-weight': 600, 'text-anchor': anchor,
      }, haloAttrs(C, 4.0)));
      fit(lblN, anchor === 'end' ? room : pWB - mB.r - lx - 4);
      tlB.fade(lblN, 420 + idx * 80, 320);

      // Hover band edge for exact 5-seed tie-band stats
      const hitEdge = s('rect', { class: 'hit', x: xB(bm.val) - 7, y: bandTop, width: 14, height: bandH, fill: 'transparent' }, bandHitLayer);
      const tb = tbByKey[bm.key];
      if (tb) {
        hoverMark(svgB, hitEdge, null, () => ({
          title: bm.lbl,
          rows: [
            { label: T.indTip.sigma, value: tb.sigma.toFixed(5), color: bm.line },
            { label: T.indTip.band, value: tb.tie_band.toFixed(5) },
            { label: T.indTip.outAcc, value: `${tb.outside_correct} / ${tb.outside_total} (${((100 * tb.outside_correct) / tb.outside_total).toFixed(1)}%)` },
          ],
        }));
      }
    });

    // Plot the 3 verified formal-session gaps cleanly with white-haloed labels
    const ptsY = [bandTop + 82, bandTop + 116, bandTop + 150];
    const fmtGap = (v) => (v < 0.0001 ? v.toFixed(5) : v.toFixed(4));
    T.indSessPts.forEach(([label, val], i) => {
      const px = xB(val), py = ptsY[i];
      const g = s('g', { class: 'series', 'data-key': `sess-${i}` }, svgB);
      const dot = s('circle', { cx: px, cy: py, r: 5, fill: C.s1, stroke: C.surface, 'stroke-width': 1.6 }, g);
      const txt = st(g, px + 9, py + 3.5, `${label} (${fmtGap(val)})`, Object.assign({
        fill: C.ink, 'font-size': 10.1, 'font-weight': 550,
      }, haloAttrs(C, 3.6)));
      fit(txt, pWB - mB.r - (px + 10));
      tlB.popCircle(dot, 5, 360 + i * 85, 340);
      tlB.fade(txt, 460 + i * 85, 340);

      const hit = s('rect', { class: 'hit', x: mB.l, y: py - 14, width: pWB - mB.l - mB.r, height: 28, fill: 'transparent' }, g);
      hoverMark(svgB, hit, `sess-${i}`, () => ({
        title: label,
        rows: [
          { label: T.indTip.gap, value: `${fmtGap(val)} BPB`, color: C.s1 },
          { label: T.indTip.ratio, value: `${((100 * val) / 0.00192).toFixed(val < 0.0001 ? 1 : 0)}% of 0.00192`, color: C.rose },
        ],
      }));
    });

    // Quiet takeaway note inside bottom of band
    const inNote = st(svgB, (mB.l + pWB - mB.r) / 2, bandBot - 12, T.indInside, Object.assign({
      class: 'note', fill: C.rose, 'font-size': 10.2, 'text-anchor': 'middle',
    }, haloAttrs(C, 3)));
    fit(inNote, pWB - mB.l - mB.r - 12);
    tlB.fade(inNote, 760, 360);

    // X-axis
    s('line', { x1: mB.l, y1: bandBot, x2: pWB - mB.r, y2: bandBot, stroke: C.axis }, svgB);
    [0, 0.0005, 0.0010, 0.0015, 0.0020].forEach((v) => {
      const gx = xB(v);
      s('line', { x1: gx, y1: bandBot, x2: gx, y2: bandBot + 4, stroke: C.axis }, svgB);
      st(svgB, gx, bandBot + 17, v === 0 ? '0' : v.toFixed(4), {
        fill: C.muted, 'font-size': 10, 'text-anchor': v === 0 ? 'start' : v === 0.0020 ? 'end' : 'middle',
      });
    });
    const xLblB = st(svgB, (mB.l + pWB - mB.r) / 2, H - 6, T.indNoiseX, { fill: C.muted, 'font-size': 10.4, 'text-anchor': 'middle' });
    fit(xLblB, pWB - mB.l - mB.r);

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
    if (!stacked) panels.style.gridTemplateColumns = 'minmax(0, 1.04fr) minmax(0, 1fr)';
    host.appendChild(panels);
    const [pWA, pWB] = stacked ? [Math.max(ctx.W, 300), Math.max(ctx.W, 300)] : panelWidths(ctx.W, 1.04, 1.0, 22);
    const H = 286;

    // Panel A: Compute breakdown per session
    const boxA = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.colA })]);
    panels.appendChild(boxA);
    const svgA = svgRoot(pWA, H, T.colA);
    boxA.appendChild(svgA);
    const tlA = ctx.timeline(svgA, 'colA');

    const padL = 94, padR = 12, topA = 22, botA = 34;
    const rowH = Math.floor((H - topA - botA) / Math.max(1, D.sessions.length));
    const barW = Math.max(120, pWA - padL - padR);
    const xA = linear(0, 100, padL, padL + barW);

    [0, 25, 50, 75, 100].forEach((p) => {
      const gx = xA(p);
      s('line', { x1: gx, y1: topA, x2: gx, y2: H - botA, stroke: C.grid }, svgA);
      st(svgA, gx, H - 10, `${p}%`, {
        fill: C.muted, 'font-size': 10.2, 'text-anchor': p === 100 ? 'end' : p === 0 ? 'start' : 'middle',
      });
    });

    const defsA = s('defs', {}, svgA);
    const rowOff = Math.max(0, Math.floor((rowH - 42) / 2));
    D.sessions.forEach((sess, i) => {
      const y0 = topA + i * rowH + rowOff;
      const g = s('g', { class: 'series', 'data-key': sess.id }, svgA);

      const nLbl = st(g, padL - 8, y0 + 16, sess.short, { fill: C.ink, 'font-size': 11.4, 'font-weight': 650, 'text-anchor': 'end' });
      fit(nLbl, padL - 12);
      const sLbl = st(g, padL - 8, y0 + 32, T.colSteps(sess.stepsInsideNoise, sess.comparedSteps), { fill: C.muted, 'font-size': 9.8, 'text-anchor': 'end' });
      fit(sLbl, padL - 12);

      // Single per-row clipPath so stacked bar reveals smoothly left-to-right with zero gaps between segments
      const clipId = `col-clip-${i}`;
      const cp = s('clipPath', { id: clipId }, defsA);
      const cpRect = s('rect', { x: padL, y: y0 + 2, width: barW, height: 22 }, cp);
      const stackG = s('g', { 'clip-path': `url(#${clipId})` }, g);
      const segs = [
        [sess.shareControl, C.neutral],
        [sess.shareCode, C.s3],
        [sess.shareConfig, C.s2],
      ];
      let acc = 0;
      segs.forEach(([pct, col]) => {
        const x1 = xA(acc), w = Math.max(0, xA(acc + pct) - x1);
        if (w > 0.4) s('rect', { x: x1, y: y0 + 4, width: w, height: 16, rx: 2, fill: col }, stackG);
        acc += pct;
      });
      tlA.growWidth(cpRect, barW, i * 95, 520);

      // Noise bar beneath
      s('rect', { x: padL, y: y0 + 26, width: barW, height: 11, rx: 3, fill: C.wash }, g);
      const nw = Math.max(3, xA(sess.shareInsideNoise) - padL);
      const nb = s('rect', { x: padL, y: y0 + 26, width: nw, height: 11, rx: 3, fill: C.s4 }, g);
      tlA.growWidth(nb, nw, 120 + i * 95, 500);

      // Guard rose label: place cleanly inside in C.onFill if bar nears right edge
      const insideNoise = nw > barW - 78;
      const tagN = st(g, insideNoise ? padL + nw - 5 : padL + nw + 6, y0 + 35, T.colNoiseTag(sess.shareInsideNoise.toFixed(1)), Object.assign({
        fill: insideNoise ? C.onFill : C.s4, 'font-size': 9.8, 'font-weight': 650,
        'text-anchor': insideNoise ? 'end' : 'start',
      }, insideNoise ? {} : haloAttrs(C, 2.8)));
      tlA.fade(tagN, 360 + i * 95, 320);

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

    // Panel B: Pricing asymmetry cards
    const boxB = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.colB })]);
    panels.appendChild(boxB);
    const svgB = svgRoot(pWB, H, T.colB);
    boxB.appendChild(svgB);
    const tlB = ctx.timeline(svgB, 'colB');

    // Admission gate banner (uses T.colPriceCap cleanly)
    const capG = s('g', {}, svgB);
    s('rect', { x: 4, y: 4, width: pWB - 8, height: 22, rx: 7, fill: C.wash, stroke: C.grid }, capG);
    const capLbl = st(capG, pWB / 2, 18.5, T.colPriceCap, { fill: C.soft, 'font-size': 10, 'font-weight': 600, 'text-anchor': 'middle' });
    fit(capLbl, pWB - 24);
    tlB.fade(capG, 0, 320);

    const cardH = 56, gap = 8;
    const tone = {
      ok: { bg: C.blueSoft, bd: C.blueLine, dot: C.s1 },
      warn: { bg: C.purpleSoft, bd: C.purpleLine, dot: C.purple },
      err: { bg: C.roseSoft, bd: C.roseLine, dot: C.s4 },
    };
    T.colPriceItems.forEach(([title, stat, note, kind, tipRows], i) => {
      const y0 = 34 + i * (cardH + gap);
      const tn = tone[kind];
      const g = s('g', { class: 'series', 'data-key': `price-${i}` }, svgB);
      s('rect', { x: 4, y: y0, width: pWB - 8, height: cardH, rx: 10, fill: tn.bg, stroke: tn.bd, 'stroke-width': 1.2 }, g);
      s('circle', { cx: 16, cy: y0 + 18, r: 3.6, fill: tn.dot }, g);
      const stN = st(g, pWB - 14, y0 + 21, stat, { fill: C.ink, 'font-size': 11.4, 'font-weight': 700, 'text-anchor': 'end' });
      const statW = stN.getComputedTextLength ? stN.getComputedTextLength() : 90;
      const tiN = st(g, 26, y0 + 21, title, { fill: C.ink, 'font-size': 11.2, 'font-weight': 650 });
      fit(tiN, Math.max(80, pWB - 52 - statW));
      const ntN = st(g, 26, y0 + 41, note, { fill: C.muted, 'font-size': 10.3 });
      fit(ntN, pWB - 40);
      tlB.fade(g, 90 + i * 110, 380, 6);

      const hit = s('rect', { class: 'hit', x: 4, y: y0, width: pWB - 8, height: cardH, rx: 10, fill: 'transparent' }, g);
      hoverMark(svgB, hit, `price-${i}`, () => ({
        title,
        rows: tipRows.map(([label, value], k) => ({ label, value, color: k === 0 ? tn.dot : undefined })),
      }));
    });

    // Footer takeaway box with generous padding
    const ny = 34 + 3 * (cardH + gap) + 2;
    const ftG = s('g', {}, svgB);
    s('rect', { x: 4, y: ny, width: pWB - 8, height: H - ny - 6, rx: 9, fill: C.wash }, ftG);
    const ftN = st(ftG, 14, ny + 20, T.colStackNote, { fill: C.soft, 'font-size': 10.2, 'font-weight': 550, 'data-lh': 15 });
    fitLines(ftN, pWB - 28);
    tlB.fade(ftG, 440, 380);

    host.appendChild(legend([
      [T.colLeg[0], C.neutral, 'rect'],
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
    if (!stacked) panels.style.gridTemplateColumns = 'minmax(0, 1.04fr) minmax(0, 1fr)';
    host.appendChild(panels);
    const [pWA, pWB] = stacked ? [Math.max(ctx.W, 300), Math.max(ctx.W, 300)] : panelWidths(ctx.W, 1.04, 1.0, 22);
    const H = 310;

    // Panel A: 4 signals -> Operator Index -> 4 verdicts
    const boxA = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.paA })]);
    panels.appendChild(boxA);
    const svgA = svgRoot(pWA, H, T.paA);
    boxA.appendChild(svgA);
    const tlA = ctx.timeline(svgA, 'paA');

    const defsA = s('defs', {}, svgA);
    for (const [id, col] of [['blue', C.blue], ['purple', C.purple]]) {
      const mk = s('marker', {
        id: `pa-arr-${id}`, viewBox: '0 0 8 8', refX: 6.5, refY: 4,
        markerWidth: 6, markerHeight: 6, orient: 'auto',
      }, defsA);
      s('path', { d: 'M0.5,0.8 L7.5,4 L0.5,7.2 z', fill: col }, mk);
    }

    const sw = (pWA - 20) / 2, sh = 41;
    const leftMid = 4 + sw / 2, rightMid = 4 + sw + 12 + sw / 2;

    T.paSignals.forEach(([k, desc, tipRows], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 4 + col * (sw + 12), y = 6 + row * (sh + 7);
      const g = s('g', { class: 'series', 'data-key': `sig-${i}` }, svgA);
      s('rect', { x, y, width: sw, height: sh, rx: 8, fill: C.blueSoft, stroke: C.blueLine }, g);
      const kN = st(g, x + 9, y + 17, k, { fill: C.s1, 'font-size': 11, 'font-weight': 700, 'font-family': 'var(--mono)' });
      fit(kN, sw - 16);
      const dN = st(g, x + 9, y + 33, desc, { fill: C.muted, 'font-size': 9.8 });
      fit(dN, sw - 16);
      tlA.fade(g, i * 65, 340, 4);

      const hit = s('rect', { class: 'hit', x, y, width: sw, height: sh, rx: 8, fill: 'transparent' }, g);
      hoverMark(svgA, hit, `sig-${i}`, () => ({
        title: k,
        rows: tipRows.map(([label, value], j) => ({ label, value, color: j === 0 ? C.s1 : undefined })),
      }));
    });

    // Flow connectors: Signals -> Operator Index
    const iy = 120;
    const c1a = s('path', {
      d: `M${leftMid},96 L${leftMid},106 Q${leftMid},110 ${leftMid + 6},110 L${pWA / 2 - 14},110 L${pWA / 2 - 14},117`,
      fill: 'none', stroke: C.blue, 'stroke-width': 1.4, 'marker-end': 'url(#pa-arr-blue)',
    }, svgA);
    const c1b = s('path', {
      d: `M${rightMid},96 L${rightMid},106 Q${rightMid},110 ${rightMid - 6},110 L${pWA / 2 + 14},110 L${pWA / 2 + 14},117`,
      fill: 'none', stroke: C.blue, 'stroke-width': 1.4, 'marker-end': 'url(#pa-arr-blue)',
    }, svgA);
    tlA.drawPath(c1a, 240, 320);
    tlA.drawPath(c1b, 240, 320);

    // Middle Operator Index banner
    const idxG = s('g', { class: 'series', 'data-key': 'pa-index' }, svgA);
    s('rect', { x: 4, y: iy, width: pWA - 8, height: 30, rx: 8, fill: C.purpleSoft, stroke: C.purpleLine, 'stroke-width': 1.2 }, idxG);
    const idxLbl = st(idxG, pWA / 2, iy + 19, T.paIndex, { fill: C.purple, 'font-size': 10.2, 'font-weight': 650, 'text-anchor': 'middle' });
    fit(idxLbl, pWA - 22);
    tlA.fade(idxG, 360, 340);
    const hitIdx = s('rect', { class: 'hit', x: 4, y: iy, width: pWA - 8, height: 30, rx: 8, fill: 'transparent' }, idxG);
    hoverMark(svgA, hitIdx, 'pa-index', () => ({
      title: 'Operator Prior-Art Index',
      rows: T.paIndexTip.map(([label, value], j) => ({ label, value, color: j === 0 ? C.purple : undefined })),
    }));

    // Flow connectors: Operator Index -> 4 Verdicts
    const vy0 = 176;
    const c2a = s('path', {
      d: `M${pWA / 2 - 14},${iy + 30} L${pWA / 2 - 14},${iy + 40} L${leftMid + 6},${iy + 40} Q${leftMid},${iy + 40} ${leftMid},${iy + 44} L${leftMid},${vy0 - 3}`,
      fill: 'none', stroke: C.purple, 'stroke-width': 1.4, 'marker-end': 'url(#pa-arr-purple)',
    }, svgA);
    const c2b = s('path', {
      d: `M${pWA / 2 + 14},${iy + 30} L${pWA / 2 + 14},${iy + 40} L${rightMid - 6},${iy + 40} Q${rightMid},${iy + 40} ${rightMid},${iy + 44} L${rightMid},${vy0 - 3}`,
      fill: 'none', stroke: C.purple, 'stroke-width': 1.4, 'marker-end': 'url(#pa-arr-purple)',
    }, svgA);
    tlA.drawPath(c2a, 460, 320);
    tlA.drawPath(c2b, 460, 320);

    // Bottom 2x2 verdicts
    const vtone = {
      ok: { bg: C.blueSoft, bd: C.blueLine, dot: C.s1 },
      err: { bg: C.roseSoft, bd: C.roseStrong, dot: C.s4 },
      warn: { bg: C.purpleSoft, bd: C.purpleLine, dot: C.purple },
    };
    const vh = 59;
    T.paVerdicts.forEach(([v, cond, eff, kind, tipRows], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 4 + col * (sw + 12), y = vy0 + row * (vh + 8);
      const tn = vtone[kind];
      const g = s('g', { class: 'series', 'data-key': `ver-${i}` }, svgA);
      s('rect', { x, y, width: sw, height: vh, rx: 9, fill: tn.bg, stroke: tn.bd, 'stroke-width': kind === 'err' ? 1.5 : 1.1 }, g);
      s('circle', { cx: x + 13, cy: y + 15, r: 3.3, fill: tn.dot }, g);
      const vN = st(g, x + 21, y + 18.5, v, { fill: C.ink, 'font-size': 11, 'font-weight': 700, 'font-family': 'var(--mono)' });
      fit(vN, sw - 28);
      const cN = st(g, x + 10, y + 35, cond, { fill: C.ink, 'font-size': 10.1 });
      fit(cN, sw - 18);
      const eN = st(g, x + 10, y + 50, eff, { fill: C.muted, 'font-size': 9.7 });
      fit(eN, sw - 18);
      tlA.fade(g, 560 + i * 70, 360, 5);

      const hit = s('rect', { class: 'hit', x, y, width: sw, height: vh, rx: 9, fill: 'transparent' }, g);
      hoverMark(svgA, hit, `ver-${i}`, () => ({
        title: v,
        rows: tipRows.map(([label, value], j) => ({ label, value, color: j === 0 ? tn.dot : undefined })),
      }));
    });

    // Panel B: 10-session backtest bars
    const boxB = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.paB })]);
    panels.appendChild(boxB);
    const svgB = svgRoot(pWB, H, T.paB);
    boxB.appendChild(svgB);
    const tlB = ctx.timeline(svgB, 'paB');

    const padL = 6, valCol = 72, barMax = Math.max(100, pWB - padL - valCol - 10), rowH = 49;
    const barCols = [C.s1, C.neutral, C.s1, C.s4, C.s4, C.s3];
    T.paBars.forEach(([label, num, den, txt, note], i) => {
      const y0 = 10 + i * rowH;
      const pct = den > 0 ? num / den : 0;
      const g = s('g', { class: 'series', 'data-key': `bar-${i}` }, svgB);
      const lblN = st(g, padL, y0 + 14, label, { fill: C.ink, 'font-size': 11.2, 'font-weight': 550 });
      fit(lblN, pWB - padL - 8);
      s('rect', { x: padL, y: y0 + 21, width: barMax, height: 14, rx: 4, fill: C.wash }, g);
      if (num > 0) {
        const bw = Math.max(4, pct * barMax);
        const b = s('rect', { x: padL, y: y0 + 21, width: bw, height: 14, rx: 4, fill: barCols[i] }, g);
        tlB.growWidth(b, bw, i * 85, 500);
      } else {
        // Explicit zero-tick highlight so 0 / 81 stands out sharply beside 80 / 81
        const zeroTick = s('rect', { x: padL, y: y0 + 20, width: 3.5, height: 16, rx: 1.5, fill: C.s4 }, g);
        tlB.fade(zeroTick, i * 85 + 160, 320);
      }
      const valN = st(g, padL + barMax + 8, y0 + 32, txt, {
        fill: i === 3 || i === 4 ? C.s4 : C.ink, 'font-size': 11.2, 'font-weight': 650,
      });
      fit(valN, valCol - 4);
      tlB.fade(valN, 200 + i * 85, 320);

      const hit = s('rect', { class: 'hit', x: 0, y: y0, width: pWB, height: rowH - 6, fill: 'transparent' }, g);
      hoverMark(svgB, hit, `bar-${i}`, () => ({
        title: label,
        rows: [
          { label: LANG === 'en' ? 'Count' : '统计', value: `${txt} (${(100 * pct).toFixed(1)}%)`, color: barCols[i] },
          { label: LANG === 'en' ? 'Note' : '说明', value: note },
        ],
      }));
    });
  }

  // =========================================================================
  // FIGURE 8: Freedom vs Friction — 106-Op Audit & 19 Probes
  // =========================================================================
  function drawFreedom(host, ctx) {
    const C = palette();
    const stacked = ctx.W < 680;
    const panels = h('div', { class: 'panels' });
    if (!stacked) panels.style.gridTemplateColumns = 'minmax(0, 0.96fr) minmax(0, 1.04fr)';
    host.appendChild(panels);
    const [pWA, pWB] = stacked ? [Math.max(ctx.W, 300), Math.max(ctx.W, 300)] : panelWidths(ctx.W, 0.96, 1.04, 22);
    const H = 348;

    // Panel A: 106 operators breakdown
    const boxA = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.frA })]);
    panels.appendChild(boxA);
    const svgA = svgRoot(pWA, H, T.frA);
    boxA.appendChild(svgA);
    const tlA = ctx.timeline(svgA, 'frA');

    // Seamless segmented top bar (41 | 3 | 62) with explicit callout for the tiny 3-op Free slice
    const bw = pWA - 12, total = 106, barY = 24, barH = 26;
    const segCols = [C.s1, C.s5, C.s4];
    const defsA = s('defs', {}, svgA);
    const cp = s('clipPath', { id: 'fr-bar-clip' }, defsA);
    const cpRect = s('rect', { x: 6, y: barY - 2, width: bw, height: barH + 4 }, cp);
    const segGroup = s('g', { 'clip-path': 'url(#fr-bar-clip)' }, svgA);

    let sx = 6;
    const sliceMeta = [];
    T.frOps.forEach(([label, count], i) => {
      const rawW = (count / total) * bw;
      const w = Math.max(7, rawW - 2);
      const sg = s('g', { class: 'series', 'data-key': `op-${i}` }, segGroup);
      s('rect', { x: sx, y: barY, width: w, height: barH, rx: 5, fill: segCols[i] }, sg);
      if (rawW > 28) {
        st(sg, sx + w / 2, barY + 17, String(count), { fill: C.onFill, 'font-size': 12, 'font-weight': 700, 'text-anchor': 'middle' });
      } else {
        // Callout tick + number above the narrow "3" Free slice so all 3 counts are immediately readable
        const midX = sx + w / 2;
        const callG = s('g', { class: 'series', 'data-key': `op-${i}` }, svgA);
        s('line', { x1: midX, y1: barY - 1, x2: midX, y2: 14, stroke: segCols[i], 'stroke-width': 1.4 }, callG);
        st(callG, midX, 11.5, String(count), { fill: segCols[i], 'font-size': 11, 'font-weight': 700, 'text-anchor': 'middle' });
        tlA.fade(callG, 360, 320);
      }
      sliceMeta.push({ x: sx, w, i, label, col: segCols[i] });
      sx += rawW;
    });
    tlA.growWidth(cpRect, bw, 40, 560);

    // Hit overlays on top segmented bar linked to detail cards
    sliceMeta.forEach(({ x, w, i, label, col }) => {
      const hit = s('rect', { class: 'hit', x: x - 2, y: barY - 4, width: Math.max(w + 4, 14), height: barH + 8, fill: 'transparent' }, svgA);
      hoverMark(svgA, hit, `op-${i}`, () => ({
        title: label,
        rows: T.frOpTips[i].map(([k, v], j) => ({ label: k, value: v, color: j === 0 ? col : undefined })),
      }));
    });

    // Detail cards for each of the 3 op classes (high-contrast titles + 2-line examples)
    const cardTone = [
      { bg: C.blueSoft, bd: C.blueLine, dot: C.s1 },
      { bg: C.purpleSoft, bd: C.purpleLine, dot: C.s5 },
      { bg: C.roseSoft, bd: C.roseLine, dot: C.s4 },
    ];
    T.frOps.forEach(([label, count, examples], i) => {
      const y0 = 66 + i * 92;
      const tn = cardTone[i];
      const g = s('g', { class: 'series', 'data-key': `op-${i}` }, svgA);
      s('rect', { x: 6, y: y0, width: bw, height: 84, rx: 10, fill: tn.bg, stroke: tn.bd, 'stroke-width': 1.2 }, g);
      s('circle', { cx: 18, cy: y0 + 21, r: 4, fill: tn.dot }, g);
      const cntTxt = `${count} / 106 (${((100 * count) / total).toFixed(1)}%)`;
      const cntN = st(g, 6 + bw - 12, y0 + 24.5, cntTxt, { fill: C.ink, 'font-size': 11, 'font-weight': 650, 'text-anchor': 'end' });
      const cntW = cntN.getComputedTextLength ? cntN.getComputedTextLength() : 96;
      const lblN = st(g, 28, y0 + 24.5, label, { fill: C.ink, 'font-size': 11.8, 'font-weight': 700 });
      fit(lblN, Math.max(70, bw - cntW - 42));
      const exN = st(g, 18, y0 + 47, examples, { fill: C.soft, 'font-size': 10.5, 'data-lh': 15 });
      fitLines(exN, bw - 26);
      tlA.fade(g, 160 + i * 95, 380, 5);

      const hit = s('rect', { class: 'hit', x: 6, y: y0, width: bw, height: 84, rx: 10, fill: 'transparent' }, g);
      hoverMark(svgA, hit, `op-${i}`, () => ({
        title: label,
        rows: T.frOpTips[i].map(([k, v], j) => ({ label: k, value: v, color: j === 0 ? tn.dot : undefined })),
      }));
    });

    // Panel B: 19 unconventional probes categorized
    const boxB = h('div', { class: 'panel' }, [h('div', { class: 'fig-title', text: T.frB })]);
    panels.appendChild(boxB);
    const svgB = svgRoot(pWB, H, T.frB);
    boxB.appendChild(svgB);
    const tlB = ctx.timeline(svgB, 'frB');

    const ptone = {
      ok: { bg: C.blueSoft, bd: C.blueLine, dot: C.s1 },
      blue: { bg: C.surface, bd: C.blueLine, dot: C.s3 },
      muted: { bg: C.wash, bd: C.axis, dot: C.neutral },
      err: { bg: C.roseSoft, bd: C.roseStrong, dot: C.s4 },
      warn: { bg: C.purpleSoft, bd: C.purpleLine, dot: C.s5 },
    };
    const rh = 60, rgap = 8;
    T.frProbes.forEach(([cat, detail, kind, tipRows], i) => {
      const y0 = 6 + i * (rh + rgap);
      const tn = ptone[kind];
      const g = s('g', { class: 'series', 'data-key': `probe-${i}` }, svgB);
      s('rect', { x: 4, y: y0, width: pWB - 8, height: rh, rx: 9, fill: tn.bg, stroke: tn.bd, 'stroke-width': kind === 'err' ? 1.5 : 1.1 }, g);
      s('circle', { cx: 17, cy: y0 + 17, r: 4, fill: tn.dot }, g);
      const catN = st(g, 28, y0 + 20.5, cat, { fill: C.ink, 'font-size': 11.4, 'font-weight': 650 });
      fit(catN, pWB - 40);
      const dNode = st(g, 28, y0 + 37, detail, { fill: C.muted, 'font-size': 10.3, 'data-lh': 14.2 });
      fitLines(dNode, pWB - 40);
      tlB.fade(g, 100 + i * 80, 380, 5);

      const hit = s('rect', { class: 'hit', x: 4, y: y0, width: pWB - 8, height: rh, rx: 9, fill: 'transparent' }, g);
      hoverMark(svgB, hit, `probe-${i}`, () => ({
        title: cat,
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
