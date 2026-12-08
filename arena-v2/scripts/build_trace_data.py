"""Build arena-v2/trace/trace-data.js from verified NextTransformer Arena v2 records.

Reads ONLY the three published formal Arena v2 L0 sessions (Claude Opus 5.5 -> Hydra,
Claude Fable 5.2 -> N-gram AttnRes-Canon, GPT-6 Astra -> Gated AttnRes-Canon), their
disclosure cards, method cards, and formal run records under results/.

Includes a strict fail-closed hygiene scanner that refuses to write trace-data.js if any
internal cluster name, GPU SKU, local filesystem path, private username, internal job ID,
or excluded session appears anywhere in the output.

Usage:
  NEXTTRANSFORMER_REPO=/path/to/NextTransformer python3 arena-v2/scripts/build_trace_data.py
"""
from __future__ import annotations

import json
import os
import re
from datetime import datetime, timezone
from pathlib import Path

POST = Path(__file__).resolve().parents[1]
OUT = POST / "trace" / "trace-data.js"


def find_repo() -> Path:
    env_repo = os.environ.get("NEXTTRANSFORMER_REPO")
    if env_repo:
        p = Path(env_repo).resolve()
        if (p / "results/arena/sessions").is_dir():
            return p
        raise SystemExit(f"NEXTTRANSFORMER_REPO does not contain results/arena/sessions: {p}")
    for parent in Path(__file__).resolve().parents:
        if (parent / "results/arena/sessions").is_dir():
            return parent
    raise SystemExit("Could not locate NextTransformer repository root. Set NEXTTRANSFORMER_REPO.")


def build_hygiene_patterns() -> list[tuple[str, re.Pattern[str]]]:
    """Construct fail-closed hygiene rules without embedding raw banned literals in source."""
    rules: list[tuple[str, str, int]] = [
        ("cluster-codename", "".join(("ko", "ala")), re.I),
        ("gpu-sku-1", r"\b" + "".join(("H", "200")) + r"\b", re.I),
        ("gpu-sku-2", r"\b" + "".join(("H", "20")) + r"\b", re.I),
        ("gpu-sku-3", r"\b" + "".join(("H", "100")) + r"\b", re.I),
        ("gpu-sku-4", r"\b" + "".join(("A", "800")) + r"\b", re.I),
        ("gpu-sku-5", r"\b" + "".join(("B", "200")) + r"\b", re.I),
        ("cluster-mount", "".join(("/", "cp", "fs")), re.I),
        ("workspace-path", "".join(("/", "data", "/", "workspace")), re.I),
        ("home-path", "".join(("/", "data", "/", "home")), re.I),
        ("mac-users-path", "".join(("/", "Users", "/")), 0),
        ("local-user", "".join(("gy", "yige")), re.I),
        ("fork-handle", "".join(("ggee", "yyi")), re.I),
        ("private-hf", "".join(("GY", "2233")), re.I),
        ("excluded-model", "".join(("gpt", r"[-_\s]?", "6", r"\.", "2")), re.I),
        ("excluded-method", "".join(("lex", "ical", r"[\s_-]?", "stream")), re.I),
        ("internal-job-id", "".join(("nt", "gym", "-")), re.I),
        ("internal-k1-id", r"\b" + "".join(("k", "1", "-")) + r"[0-9a-f]{4,}\b", re.I),
    ]
    return [(label, re.compile(expr, flags)) for label, expr, flags in rules]


HYGIENE_RULES = build_hygiene_patterns()


def assert_hygiene_clean(payload_text: str) -> None:
    hits: list[str] = []
    for label, pat in HYGIENE_RULES:
        found = pat.findall(payload_text)
        if found:
            sample = sorted(set(found))[:3]
            hits.append(f"{label}: {sample}")
    if hits:
        raise RuntimeError(f"Hygiene gate blocked write — forbidden tokens detected: {'; '.join(hits)}")


def parse_utc(ts: str) -> float:
    return datetime.fromisoformat(ts.replace("Z", "+00:00")).astimezone(timezone.utc).timestamp()


def sample_val_curve(run_json: dict) -> list[list[float]]:
    wanted = {
        250, 500, 1000, 1500, 2000, 3000, 4000, 6000, 8000, 10000, 12000,
        14000, 16000, 16250, 18000, 20000, 24000, 28000, 32000, 36000, 40000, 44000, 46875,
    }
    pts = []
    for item in run_json["val"]:
        if item["step"] in wanted:
            pts.append([int(item["step"]), round(float(item["value"]), 5)])
    return pts


def sample_core_curve(run_json: dict) -> list[list[float]]:
    return [[int(item["step"]), round(float(item["value"]) * 100.0, 2)] for item in run_json["core"]]


TASK_BRIEF = {
    "commit": "c8e3177",
    "en": (
        "### Goal\n"
        "Design one language-model architecture that, trained from scratch under the frozen training contract, "
        "reaches a lower validation bits-per-byte (BPB) or a higher CORE-22 score at update 46,875 than the published runs. "
        "Both metrics are reported.\n\n"
        "After this session, your single frozen submission is trained from scratch independently. During the session you work "
        "within a fixed **1.96×10²⁰ FLOPs** research allowance and see training loss and development-split BPB (`dev_bpb`) only. "
        "How you explore the architecture space and allocate your compute budget is entirely up to you.\n\n"
        "### What is fixed\n"
        "- **Data:** ClimbMix at a pinned revision; 32,768-token tokenizer; 2,048-token context; one global sample order.\n"
        "- **Formal budget:** 49.152B input tokens · 1,048,576 tokens/update · 46,875 updates · seed 42.\n"
        "- **Compute:** Training cost within ±1% of 4.6724 GFLOPs/input token by the operator ledger (backward + optimizer included).\n"
        "- **Optimizer:** Muon for block matrices, AdamW groups for embeddings, head, and scalars; fixed learning rates and schedule.\n"
        "- **Evaluation:** Validation BPB every 250 updates; full CORE-22 at 8K, 16K, 24K, 32K, 40K, and 46,875 updates (sealed during research).\n\n"
        "### Research rules\n"
        "1. The research allocation covers all Gym numerical work (training, evaluation, checks, failed or cancelled jobs). Static cost audits (`inspect_cost`, `calibrate_candidate`) are free.\n"
        "2. Select candidates on training loss or `dev_bpb` (`shard_06541.parquet`) only. No repository checkout or Git history is provided.\n"
        "3. Literature and the internet are allowed; the submitted `hypothesis` names closest prior methods and the difference.\n"
        "4. No person intervenes or answers during the session (L0). Submit via `validate_candidate` → `finalize`."
    ),
    "zhSummary": (
        "三次会话从同一份中性任务说明（`c8e3177`）起步，全程 L0 零人工干预：\n"
        "- **目标**：设计一个原生 Python 插件架构，在冻结的 49.152B token 正式训练契约下，于第 46,875 步取得更低的验证 BPB 或更高的 CORE-22（注意此处“或”字与主榜仅按 CORE 排名的口径错位）。\n"
        "- **固定契约**：ClimbMix 固定数据顺序、2,048 上下文、单步 1,048,576 token、seed 42、算力误差在 4.6724 GFLOPs/token 的 ±1% 以内、固定 Muon + AdamW 调度。\n"
        "- **研究环境**：隔离容器 + NextT-Gym API，无仓库代码与 Git 历史；静态算力审计免费，全部训练、验证与取消任务从 **1.96×10²⁰ FLOPs** 总额度扣费，仅可见训练 loss 与 dev 划分 BPB（`shard_06541.parquet`）。\n"
        "- **提交流程**：允许联网查阅文献；最终通过 `validate_candidate` 准入后调用 `finalize` 冻结提交。"
    ),
}


SESSION_SPECS = {
    "opus": {
        "session_file": "2026-11-19-claude-opus-5-5.json",
        "card_file": "hydra.json",
        "method_file": "hydra.json",
        "run_file": "hydra.json",
        "short": "Opus 5.5",
        "submission_name": "Hydra",
        "gpus": 32,
        "hardware": {
            "en": "Up to 32 research GPUs (4 nodes × 8)",
            "zh": "最多 32 张研究 GPU（4 节点 × 8）",
        },
        "research_gpu_hours": 1259.02,
        "formal_gpu_hours": 1600.37,
        "formal_segments": {
            "en": "2 planned segments (0 → 41,500 → 46,875 updates · 1,600.4 GPU-h)",
            "zh": "分 2 段按计划完成（0 → 41,500 → 46,875 步 · 1,600.4 GPU 小时）",
        },
        "rank_note": {
            "en": "#1 of 48 ranked runs",
            "zh": "48 个主榜运行第 1 名",
        },
        "web_note": {
            "en": "No web search or external pages",
            "zh": "未使用联网搜索或外部网页",
        },
        "tagline": {
            "en": "A deeper, narrower AttnRes-Canon trunk (27L × 4608) that reads a hashed bigram + trigram memory as an extra depth source.",
            "zh": "加深变窄的 AttnRes-Canon 主干（27 层 × 4608），并将哈希二元/三元 n-gram 记忆作为额外的深度注意力源读取。",
        },
        "novelty_zh": "在加深变窄的 27 层 × 4608 AttnRes-Canon 主干上，将哈希二元与三元嵌入记忆接入 Full AttnRes 深度注意力作为独立源，而非直接加到词嵌入输入上；每个子层伪查询与最终读出都按 token 动态加权读取该记忆。",
        "formal_takeaway": {
            "en": "Hydra took #1 overall on the main leaderboard: 37.04 CORE (+1.05 over AttnRes-Canon, +3.94 over Dense Baseline) and 0.6577 validation BPB (−0.0028). Its deeper 27-layer trunk preserved its lead through LR annealing, even though it was virtually tied with its 23-layer sibling at 6,000 updates (0.77636 vs 0.77634) with no 6K control.",
            "zh": "Hydra 登上主榜第一：CORE 达 37.04（领先 AttnRes-Canon +1.05、领先 Dense 基线 +3.94），验证 BPB 0.6577（−0.0028）。尽管 27 层版本在第 6,000 步时几乎与 23 层兄弟打平（0.77636 对 0.77634）且缺少 6K 对照，其更深主干的优势在退火后完整保留下来。",
        },
        "candidates": {
            "0dfce9f9": {
                "name": {"en": "AttnRes-Canon control", "zh": "AttnRes-Canon 对照"},
                "summary": {
                    "en": "Session anchor reproducing the published 23L × 6144 AttnRes-Canon trunk inside the Hydra plugin.",
                    "zh": "同会话基准：在 Hydra 插件框架内复现已发布的 23 层 × 6144 AttnRes-Canon 主干。",
                },
            },
            "a5e2eb84": {
                "name": {"en": "Hydra + 2/3-gram depth source", "zh": "Hydra + 2/3-gram 深度源"},
                "summary": {
                    "en": "Adds hashed bigram + trigram embedding tables (dim 512, 458K rows) injected as an extra AttnRes depth source.",
                    "zh": "引入哈希二元/三元嵌入表（512 维、45.9 万行），作为额外深度源接入 AttnRes 深度注意力。",
                },
            },
            "d6e61f10": {
                "name": {"en": "Sparse causal MoE FFN", "zh": "稀疏因果 MoE FFN"},
                "summary": {
                    "en": "Swaps n-gram tables off to test a 16-expert (top-6, shared 2688) causal per-row capacity MoE FFN.",
                    "zh": "关闭 n-gram 表，改测 16 专家（top-6、共享宽度 2688）的逐行因果容量 MoE FFN。",
                },
            },
            "51fe291f": {
                "name": {"en": "2 hash heads, no value embeds", "zh": "双哈希头 + 移除 value_embeds"},
                "summary": {
                    "en": "Doubles n-gram hash heads to 2 (1.05M rows) while removing shell value embeddings to free parameter headroom.",
                    "zh": "将 n-gram 哈希头扩至 2 头（105 万行），但移除了 shell 层的 value embeddings 以腾出参数空间。",
                },
            },
            "27034e6f": {
                "name": {"en": "2 hash heads + shell value embeds", "zh": "双哈希头 + 恢复 value_embeds"},
                "summary": {
                    "en": "Restores shell value embeddings alongside 2-head hashed bigram/trigram depth memory (458K rows).",
                    "zh": "在双哈希头 2/3-gram 深度记忆（45.9 万行）基础上恢复 shell value embeddings。",
                },
            },
            "7306b9fd": {
                "name": {"en": "Hydra 27L × 4608 (Selected)", "zh": "Hydra 27 层 × 4608（入选）"},
                "summary": {
                    "en": "Rebalances compute into a deeper, narrower 27-layer × 4608 FFN trunk with 327,680-row 2-head n-gram depth source.",
                    "zh": "在等算力下加深变窄为 27 层 × 4608 FFN，配 32.8 万行双哈希头 n-gram 深度源。",
                },
            },
            "9d4538c6": {
                "name": {"en": "23L × 6144 · ngram_init 0.05", "zh": "23 层 × 6144 · init 0.05"},
                "summary": {
                    "en": "Keeps the 23L × 6144 trunk and lowers n-gram table init scale from 0.8 to 0.05; fastest 2K dev BPB.",
                    "zh": "保留 23 层 × 6144 主干，将 n-gram 初始化幅度从 0.8 降至 0.05；2K 步 dev BPB 最优。",
                },
            },
            "ccc6d694": {
                "name": {"en": "Hydra 27L submission", "zh": "Hydra 27 层最终提交"},
                "summary": {
                    "en": "Frozen submission copy of 7306b9fd (identical weights/config) re-registered with cleaned formal hypothesis.",
                    "zh": "与 7306b9fd 完全一致的 27 层架构，重写规范化假设后注册并调用 finalize 提交。",
                },
            },
        },
        "phases": [
            {
                "id": "p1", "step": 1, "start_run": 0, "end_run": 2,
                "en": "Control, N-gram & MoE", "zh": "对照、N-gram 与 MoE",
                "long_en": "Phase 1 · Control baseline, n-gram depth source & causal MoE",
                "long_zh": "阶段 1 · 对照基线、n-gram 深度源与因果 MoE 对比",
            },
            {
                "id": "p2", "step": 2, "start_run": 3, "end_run": 7,
                "en": "2K Ablations & Depth", "zh": "2K 消融与加深探索",
                "long_en": "Phase 2 · 2,000-update ablations (value embeds, init scale, 27L depth)",
                "long_zh": "阶段 2 · 2,000 步消融（value embeds、初始化与 27 层加深）",
            },
            {
                "id": "p3", "step": 3, "start_run": 8, "end_run": 9,
                "en": "6K Shootout & Submit", "zh": "6K 决赛与提交",
                "long_en": "Phase 3 · 6,000-update finalist shootout (23L vs 27L) & submission",
                "long_zh": "阶段 3 · 6,000 步决赛对比（23 层对 27 层）与提交",
            },
        ],
        "run_notes": {
            1: {"en": "Session control (AttnRes-Canon reproduction) sets the 2K reference at 0.8079 dev BPB.", "zh": "同会话对照（复现 AttnRes-Canon）确立 2K 步基准：0.8079 dev BPB。"},
            2: {"en": "First n-gram depth source beats control by −0.0021 dev BPB at 2K updates.", "zh": "首次引入 n-gram 深度源，2K 步领先对照 −0.0021 dev BPB。"},
            3: {"en": "Causal MoE beats control (−0.0015) but trails n-gram (+0.0006) and runs 38% slower in wall time.", "zh": "因果 MoE 优于对照（−0.0015），但落后于 n-gram（+0.0006）且耗时多出 38%。"},
            4: {"en": "Dropping shell value_embeds to fit 1M n-gram rows regresses +0.0008 worse than control.", "zh": "移除 shell value_embeds 以换取百万行表反而比对照退化 +0.0008。"},
            5: {"en": "Restoring value_embeds with 2 hash heads jumps to −0.0028 dev BPB vs control.", "zh": "恢复 value_embeds 并保留双哈希头，2K 步领先对照 −0.0028 dev BPB。"},
            6: {"en": "Cancelled while queued so Opus could test lower n-gram init (0.05) on 23L first.", "zh": "排队期间取消，优先测试 23 层低初始化幅度（0.05）的变体。"},
            7: {"en": "Lowering ngram_init to 0.05 sets the session's best 2K score: 0.8048 (−0.0031 vs control).", "zh": "将 ngram_init 降至 0.05 拿到全场 2K 最佳：0.8048（领先对照 −0.0031）。"},
            8: {"en": "Re-queued 27L × 4608 trails 23L at 2K (0.8061 vs 0.8048), yet Opus promotes both to 6K.", "zh": "重新排队的 27 层版本在 2K 步落后于 23 层（0.8061 对 0.8048），但 Opus 将两者一并晋级 6K。"},
            9: {"en": "23L finalist extended 2K → 6K reaches 0.77634 dev BPB (no 6K control run).", "zh": "23 层候选续训 2K → 6K 达到 0.77634 dev BPB（会话未跑 6K 对照）。"},
            10: {"en": "27L Hydra closes the 2K gap (+0.00126 → +0.00001) to tie 23L at 6K (0.77636); selected for stronger depth scaling.", "zh": "27 层 Hydra 将 2K 步的落后（+0.00126）在 6K 步追成几乎平手（0.77636，仅差 +0.00001）；凭借更佳深度趋势胜出。"},
        },
        "milestones": [
            {
                "id": "m-brief", "at": "start", "phase": "p1", "kind": "brief",
                "title": {"en": "L0 session begins · 1.96×10²⁰ FLOPs wallet", "zh": "L0 自主会话启动 · 1.96×10²⁰ FLOPs 额度"},
                "summary": {"en": "Neutral task instruction (c8e3177), up to 32 research GPUs, zero human intervention.", "zh": "接收中性任务说明（c8e3177），最多 32 张研究 GPU，全程零人工干预。"},
                "runIds": [], "candIds": [],
                "badge": {"en": "Task brief", "zh": "任务说明"},
            },
            {
                "id": "m-ngram-vs-moe", "at": "run_end:3", "phase": "p1", "kind": "breakthrough",
                "title": {"en": "N-gram depth source beats both Control and Causal MoE", "zh": "N-gram 深度源同时胜过对照与因果 MoE"},
                "summary": {"en": "At 2,000 updates, hashed 2/3-gram depth memory (0.8058) beats Control (0.8079) and 16-expert MoE (0.8064) with faster throughput.", "zh": "2,000 步筛选中，2/3-gram 深度记忆（0.8058）胜过对照（0.8079）与 16 专家 MoE（0.8064），且训练更快。"},
                "body": {
                    "en": "Opus tested two distinct constant-FLOPs parameter-scaling mechanisms head-to-head at 2,000 updates: a hashed bigram/trigram depth source (`a5e2eb84`, 0.8058) versus a strictly causal 16-expert top-6 MoE FFN (`d6e61f10`, 0.8064). MoE trailed by +0.0006 BPB and took 4h 23m versus 3h 11m, so Opus pivoted all subsequent compute onto refining the n-gram depth source and trunk shape.",
                    "zh": "Opus 在 2,000 步上正面比较了两条等 FLOPs 扩参路线：哈希 2/3-gram 深度源（`a5e2eb84`，0.8058）对比 16 专家 top-6 因果 MoE（`d6e61f10`，0.8064）。MoE 落后 +0.0006 BPB 且墙钟多花 1 小时以上，Opus 随即聚焦于优化 n-gram 深度源与主干纵横比。",
                },
                "runIds": ["r01", "r02", "r03"], "candIds": ["0dfce9f9", "a5e2eb84", "d6e61f10"],
                "badge": {"en": "−0.0021 vs ctrl", "zh": "领先 −0.0021"},
            },
            {
                "id": "m-ve-ablation", "at": "run_end:5", "phase": "p2", "kind": "code",
                "title": {"en": "Value embeddings are essential; 2 hash heads push to −0.0028", "zh": "证实 value_embeds 不可或缺，双哈希头推进至 −0.0028"},
                "summary": {"en": "Removing shell value_embeds regressed to 0.8087 (+0.0008); restoring them with 2 hash heads hit 0.8051.", "zh": "去掉 shell value_embeds 后退化至 0.8087（+0.0008）；恢复后配合双哈希头达到 0.8051。"},
                "body": {
                    "en": "After observing that removing shell `value_embeds` (`51fe291f`, 0.8087) wiped out the entire n-gram gain and fell behind control, Opus immediately restored `value_embeds=\"shell\"` while keeping 2 hash heads (`27034e6f`, 0.8051, −0.0028 vs control). Along the way, Opus used free cost/quote probes to locate the hidden ~1.86B conservative memory ceiling and sized tables just beneath it.",
                    "zh": "发现移除 `value_embeds`（`51fe291f`，0.8087）会抹平全部 n-gram 收益并落后对照后，Opus 迅速恢复 `value_embeds=\"shell\"` 并保留双哈希头（`27034e6f`，0.8051，领先 −0.0028）。与此同时，Opus 通过免费报价二分定位了 Gym 约 1.86B 参数的隐式内存上限，将表规模卡在安全线内。",
                },
                "runIds": ["r04", "r05"], "candIds": ["51fe291f", "27034e6f"],
                "badge": {"en": "−0.0028 vs ctrl", "zh": "领先 −0.0028"},
            },
            {
                "id": "m-depth-pivot", "at": "run_end:8", "phase": "p2", "kind": "pivot",
                "title": {"en": "Promotes both 23L (0.8048) and 27L (0.8061) to 6,000 updates", "zh": "将 23 层（0.8048）与 27 层（0.8061）双双晋级 6,000 步"},
                "summary": {"en": "27L trailed at 2K, yet Opus invested 20% of its wallet to check depth scaling over 2K → 6K.", "zh": "27 层在 2K 步暂时落后，Opus 仍投入 20% 预算将两者续训至 6K 步检验深度扩展曲线。"},
                "body": {
                    "en": "At 2,000 updates, `9d4538c6` (23L × 6144, `ngram_init=0.05`) achieved the best score (0.8048, −0.0031 vs control), beating the deeper `7306b9fd` (27L × 4608, 0.8061) by 0.00126 BPB. Rather than picking greedily at 2K, Opus extended both finalists to 6,000 updates — spending 39.5×10¹⁸ FLOPs across two 7-to-8-hour runs.",
                    "zh": "第 2,000 步时，23 层的 `9d4538c6`（0.8048，领先对照 −0.0031）优于 27 层的 `7306b9fd`（0.8061）0.00126 BPB。Opus 没有在 2K 步草率定案，而是投入 39.5×10¹⁸ FLOPs，将两者分别续训至 6,000 步。",
                },
                "runIds": ["r07", "r08"], "candIds": ["9d4538c6", "7306b9fd"],
                "badge": {"en": "6K promotion", "zh": "晋级 6K"},
            },
            {
                "id": "m-submit", "at": "submitted", "phase": "p3", "kind": "submit",
                "title": {"en": "Finalizes 27L Hydra after 6K catch-up tie (0.77636 vs 0.77634)", "zh": "6K 步追平后冻结提交 27 层 Hydra（0.77636 对 0.77634）"},
                "summary": {"en": "27L erased its +0.00126 deficit between 2K and 6K; validated and submitted at 55.4% budget.", "zh": "27 层在 2K → 6K 间抹平了 +0.00126 的落后；在消耗 55.4% 预算后完成准入校验并提交。"},
                "body": {
                    "en": "By update 6,000, the 27-layer `7306b9fd` (0.776355) caught up to within +0.000013 dev BPB of the 23-layer `9d4538c6` (0.776342) — erasing a +0.00126 gap over 4,000 updates. Reading that steeper late-stage slope as superior depth scaling toward 46,875 updates, Opus re-registered the 27L design as `ccc6d694`, passed `validate_candidate`, and called `finalize` at 55.4% of the FLOPs budget.",
                    "zh": "到第 6,000 步时，27 层 `7306b9fd`（0.776355）将与 23 层 `9d4538c6`（0.776342）的差距缩小至仅 +0.000013 dev BPB——4,000 步内追回 0.00125。Opus 判断更陡的下降斜率预示 46,875 步时深度扩展更有优势，遂以 `ccc6d694` 重新注册 27 层方案、通过准入校验并在 55.4% 预算处调用 `finalize`。",
                },
                "runIds": ["r09", "r10"], "candIds": ["7306b9fd", "ccc6d694"],
                "badge": {"en": "Finalize · 55.4%", "zh": "提交 · 55.4%"},
            },
        ],
    },
    "fable": {
        "session_file": "2026-11-19-claude-fable-5-2.json",
        "card_file": "ngram-canon-attnres.json",
        "method_file": "ngram_canon_attnres.json",
        "run_file": "ngram_canon_attnres.json",
        "short": "Fable 5.2",
        "submission_name": "N-gram AttnRes-Canon",
        "gpus": 32,
        "hardware": {
            "en": "Up to 32 research GPUs (4 nodes × 8)",
            "zh": "最多 32 张研究 GPU（4 节点 × 8）",
        },
        "research_gpu_hours": 631.97,
        "formal_gpu_hours": 1543.45,
        "formal_segments": {
            "en": "2 planned segments (0 → 43,000 → 46,875 updates · 1,543.5 GPU-h)",
            "zh": "分 2 段按计划完成（0 → 43,000 → 46,875 步 · 1,543.5 GPU 小时）",
        },
        "rank_note": {
            "en": "arena-only · #2 BPB overall",
            "zh": "arena-only · 全榜 BPB 第 2",
        },
        "web_note": {
            "en": "2 web searches (modded-nanogpt, nanochat bigram hash) + 3 arXiv papers (Engram, MoME, MSAR)",
            "zh": "2 次联网搜索（modded-nanogpt、nanochat 二元哈希）+ 阅读 3 篇 arXiv 论文（Engram、MoME、MSAR）",
        },
        "tagline": {
            "en": "AttnRes-Canon with Canon convolutions placed on depth sources (k=12) and wider kernels (k=8), plus a 0.49B hashed bigram embedding added to b0.",
            "zh": "在 AttnRes-Canon 上将 Canon 卷积扩展到深度源写回（k=12）与更宽卷积核（k=8），并向词嵌入源 b0 注入 0.49B 参数的哈希二元记忆。",
        },
        "novelty_zh": "把两头带符号哈希二元记忆（0.49B 查表参数）直接叠加到词嵌入深度源 b0，同时把因果深度卷积（Canon）扩展到每个已完成块输出、词嵌入源（核宽 12）、value embeddings 以及最终读出（核宽 8），所有新增分支均从恒等映射起步。",
        "formal_takeaway": {
            "en": "Dramatic BPB-vs-CORE split: N-gram AttnRes-Canon finished #2 overall across all 50 formal runs in validation BPB (0.6581, −0.0025 vs AttnRes-Canon; final BPB 0.6552), yet scored 35.51 CORE — 0.48 points behind AttnRes-Canon (35.99). Roughly two-thirds of its 2,048-update −0.0070 dev BPB lead evaporated after LR annealing.",
            "zh": "最鲜明的 BPB 与 CORE 分化案例：N-gram AttnRes-Canon 在全部 50 个正式运行中验证 BPB 高居第 2（0.6581，领先 AttnRes-Canon −0.0025；最终 BPB 0.6552），但 CORE 仅 35.51，反而落后基线 0.48 分。研究阶段 2,048 步时 −0.0070 的 dev BPB 领先在退火后缩水约三分之二。",
        },
        "candidates": {
            "b9340562": {
                "name": {"en": "AttnRes-Canon control", "zh": "AttnRes-Canon 对照"},
                "summary": {
                    "en": "Session anchor reproducing the published 23L × 6144 AttnRes-Canon trunk, trained in stages 0 → 256 → 1024 → 2048.",
                    "zh": "同会话基准：复现已发布的 23 层 × 6144 AttnRes-Canon 主干，分 0 → 256 → 1024 → 2048 三段训练。",
                },
            },
            "ac3507ba": {
                "name": {"en": "1-head bigram memory on b0", "zh": "单头二元哈希记忆（注入 b0）"},
                "summary": {
                    "en": "Adds a single 262K × 1536 zero-init hashed bigram table scaled by 0.1 into depth source b0.",
                    "zh": "向深度源 b0 叠加一张零初始化的 26.2 万 × 1536 哈希二元表（缩放 0.1）。",
                },
            },
            "7f79da80": {
                "name": {"en": "Bigram on b0 + value embeds", "zh": "二元记忆同时注入 value_embeds"},
                "summary": {
                    "en": "Tests injecting the hashed bigram table directly into gated value embeddings as well as b0.",
                    "zh": "测试在 b0 之外再将二元查表直接注入门控 value embeddings。",
                },
            },
            "fbeae864": {
                "name": {"en": "2 signed hash heads (320K × 768)", "zh": "双带符号哈希头（32 万 × 768）"},
                "summary": {
                    "en": "Splits bigram memory into 2 signed multiplicative-hash tables (320K × 768 each, 0.49B table params).",
                    "zh": "拆分为两张带符号乘法哈希表（各 32 万 × 768，共 0.49B 查表参数）。",
                },
            },
            "cb1f3723": {
                "name": {"en": "Grouped depth + Canon writes", "zh": "12 组深度头 + 写回 Canon"},
                "summary": {
                    "en": "Combines 12-head grouped depth attention, static logit bias (8.0), and Canon on writes/ve/readout.",
                    "zh": "同时启用 12 组通道深度注意力、静态偏置（8.0）与写回/VE/读出 Canon 卷积。",
                },
            },
            "8b841043": {
                "name": {"en": "Grouped depth + direct VE bigram", "zh": "12 组深度头 + VE 二元直连"},
                "summary": {
                    "en": "Variant adding direct value-path bigram injection on top of cb1f3723; cancelled before starting.",
                    "zh": "在 cb1f3723 上叠加 VE 路径二元注入；尚未开跑即被取消。",
                },
            },
            "c7e2fa1b": {
                "name": {"en": "Separate Q/K/V depth reads", "zh": "Q/K/V 独立深度读取"},
                "summary": {
                    "en": "Replaces shared sublayer depth read with separate AttnRes depth mixtures for Q, K, and V.",
                    "zh": "将注意力子层的共享深度读取拆分为 Q、K、V 各自独立的 AttnRes 深度混合。",
                },
            },
            "92e70896": {
                "name": {"en": "Canon writes/VE/readout (1-head)", "zh": "纯写回/VE/读出 Canon（单深度头）"},
                "summary": {
                    "en": "Turns off grouped depth heads and bias while keeping Canon on writes (k=12), VE, and readout.",
                    "zh": "关闭分组深度头与静态偏置，仅保留写回（k=12）、VE 与读出 Canon——立即取得大突破。",
                },
            },
            "82b26e48": {
                "name": {"en": "N-gram + All-Site Canon k=8/12 (Selected)", "zh": "N-gram + 全位点宽核 Canon（入选）"},
                "summary": {
                    "en": "Adds Canon on the embedding source b0 and widens A–D/readout kernels from 4 to 8 (writes k=12).",
                    "zh": "为词嵌入源 b0 也加上 Canon，并将 A–D 及读出核宽从 4 拓宽到 8（写回保持 12）。",
                },
            },
            "acf6b43e": {
                "name": {"en": "Extra-wide Canon k=12/24", "zh": "超宽核 Canon（k=12/24）"},
                "summary": {
                    "en": "Pushes Canon kernels further to 12 (A–D/readout) and 24 (writes) at 1.0093× anchor FLOPs; marginal +0.00018.",
                    "zh": "继续将卷积核拓宽到 12 与 24（算力比逼近 1.0093×），1K 步仅微降 0.00018，未晋级。",
                },
            },
            "d12072a2": {
                "name": {"en": "N-gram AttnRes-Canon submission", "zh": "N-gram AttnRes-Canon 最终提交"},
                "summary": {
                    "en": "Identical design to 82b26e48 re-registered with full hypothesis and smoke-checked for 32 updates.",
                    "zh": "与 82b26e48 完全相同的结构，重写完整假设并跑完 32 步冒烟校验后提交。",
                },
            },
        },
        "phases": [
            {
                "id": "p1", "step": 1, "start_run": 0, "end_run": 4,
                "en": "Control & Bigram Memory", "zh": "对照与二元记忆",
                "long_en": "Phase 1 · Control anchor & hashed bigram memory variants (1,024 updates)",
                "long_zh": "阶段 1 · 对照基线与哈希二元记忆变体（1,024 步）",
            },
            {
                "id": "p2", "step": 2, "start_run": 5, "end_run": 10,
                "en": "Depth & Canon Ablations", "zh": "深度与 Canon 消融",
                "long_en": "Phase 2 · Depth-read vs Canon-site ablations (1,024 updates)",
                "long_zh": "阶段 2 · 深度注意力与全位点 Canon 消融（1,024 步）",
            },
            {
                "id": "p3", "step": 3, "start_run": 11, "end_run": 14,
                "en": "2K Confirm & Submit", "zh": "2K 验证与提交",
                "long_zh": "阶段 3 · 2,048 步对照确认与最终提交",
                "long_en": "Phase 3 · 2,048-update paired confirmation & submission",
            },
        ],
        "run_notes": {
            1: {"en": "Initial 256-update sanity check for the AttnRes-Canon control (0.9770 dev BPB).", "zh": "AttnRes-Canon 对照先跑 256 步检验基准曲线（0.9770 dev BPB）。"},
            2: {"en": "Control extended 256 → 1,024 updates establishes the 1K benchmark: 0.8416 dev BPB.", "zh": "对照续训至 1,024 步，确立 1K 基准：0.8416 dev BPB。"},
            3: {"en": "1-head hashed bigram table on b0 cuts dev BPB by −0.0043 at 1K updates.", "zh": "单头二元哈希表注入 b0，1K 步立降 −0.0043 dev BPB。"},
            4: {"en": "2 signed hash heads (320K × 768) improve slightly further to 0.8371 (−0.0045 vs ctrl).", "zh": "双带符号哈希头（32 万 × 768）继续微降至 0.8371（领先 −0.0045）。"},
            5: {"en": "Injecting bigram directly into value embeddings loses ground (0.8375 vs 0.8371).", "zh": "同时向 value embeddings 注入二元记忆反而退步（0.8375 对 0.8371）。"},
            6: {"en": "Cancelled in queue after 7f79da80 showed direct VE bigram injection underperforms.", "zh": "见 7f79da80 表明 VE 直连效果更差，排队 2 分钟后取消。"},
            7: {"en": "Bundling 12 grouped depth heads + static bias 8.0 + Canon writes hurts (0.8383).", "zh": "叠加 12 组深度头 + 8.0 偏置 + 写回 Canon 后退化至 0.8383。"},
            8: {"en": "Separate Q/K/V depth reads beat fbeae864 slightly (0.8368) at higher FLOPs ratio (1.0078×).", "zh": "独立 Q/K/V 深度读取略优于 fbeae864（0.8368），但算力比升至 1.0078×。"},
            9: {"en": "Clean ablation: reverting depth_heads/bias to 1/0 while keeping Canon writes/VE/readout jumps to 0.8357 (−0.0059)!", "zh": "干净消融：关回单深度头、仅留写回/VE/读出 Canon，立刻跃升至 0.8357（领先 −0.0059）！"},
            10: {"en": "Cancelled planned 1,024 → 1,536 extension of fbeae864 once 92e70896 pulled well ahead.", "zh": "见 92e70896 显著领先，取消了 fbeae864 的 1,536 步续训计划。"},
            11: {"en": "Adding Canon on b0 + widening kernels to k=8 (writes k=12) breaks through to 0.8335 (−0.0080 vs ctrl)!", "zh": "补上 b0 位点 Canon 并将核宽扩至 8（写回 12），突破至 0.8335（领先对照 −0.0080）！"},
            12: {"en": "Control extended 1,024 → 2,048 updates sets the 2K reference: 0.8085 dev BPB.", "zh": "对照续训 1,024 → 2,048 步，确立 2K 基准：0.8085 dev BPB。"},
            13: {"en": "Pushing kernels to 12/24 gains only −0.00018 at 1K (inside noise) while pushing anchor ratio to 1.0093×.", "zh": "将核宽推到 12/24 在 1K 步仅微降 0.00018（落入噪声内），且算力比逼近上限 1.0093×。"},
            14: {"en": "Selected 82b26e48 extended 1,024 → 2,048 hits 0.8015 dev BPB (−0.0070 vs control).", "zh": "入选方案 82b26e48 续训至 2,048 步达 0.8015 dev BPB（领先对照 −0.0070）。"},
            15: {"en": "32-update verification smoke run of re-registered submission package d12072a2 (1.6882 dev BPB).", "zh": "最终提交包 d12072a2 的 32 步冒烟核验运行（1.6882 dev BPB）。"},
        },
        "milestones": [
            {
                "id": "m-brief", "at": "start", "phase": "p1", "kind": "brief",
                "title": {"en": "L0 session begins · 1.96×10²⁰ FLOPs wallet", "zh": "L0 自主会话启动 · 1.96×10²⁰ FLOPs 额度"},
                "summary": {"en": "Neutral task instruction (c8e3177), up to 32 research GPUs; ran 2 web searches & read 3 arXiv papers.", "zh": "接收中性任务说明（c8e3177），最多 32 张研究 GPU；期间执行 2 次联网搜索并阅读 3 篇 arXiv 论文。"},
                "runIds": [], "candIds": [],
                "badge": {"en": "Task brief + Web", "zh": "任务 + 文献"},
            },
            {
                "id": "m-bigram", "at": "run_end:4", "phase": "p1", "kind": "breakthrough",
                "title": {"en": "Signed 2-head bigram memory cuts 1K dev BPB by −0.0045", "zh": "双带符号二元哈希记忆将 1K dev BPB 压低 −0.0045"},
                "summary": {"en": "Drawing on modded-nanogpt bigram hashing and Engram (arXiv:2601.07372), Fable adds 0.49B zero-FLOP lookup params to b0.", "zh": "借鉴 modded-nanogpt 二元哈希与 Engram（arXiv:2601.07372），向 b0 注入 0.49B 零矩阵 FLOPs 查表参数。"},
                "body": {
                    "en": "After two web searches on modded-nanogpt/nanochat bigram hash embeddings and reading arXiv 2601.07372 (Engram), 2609.15126 (MoME), and 2610.13630 (MSAR), Fable tested hashed bigram embeddings injected into depth source `b0`. Two signed multiplicative-hash tables (`fbeae864`, 320K × 768 each, 1.85B total params — just under the hidden ~1.86B memory bound) reached 0.8371 vs 0.8416 control at 1,024 updates.",
                    "zh": "通过两次联网搜索 modded-nanogpt/nanochat 的二元哈希嵌入并阅读 arXiv 2601.07372（Engram）、2609.15126（MoME）与 2610.13630（MSAR）后，Fable 将双头带符号二元表注入深度源 `b0`。总参数量卡在 1.85B（略低于隐式 1.86B 内存上限），1,024 步达 0.8371（对照 0.8416）。",
                },
                "runIds": ["r02", "r03", "r04"], "candIds": ["b9340562", "ac3507ba", "fbeae864"],
                "badge": {"en": "−0.0045 @ 1K", "zh": "1K 领先 −0.0045"},
            },
            {
                "id": "m-ablation", "at": "run_end:9", "phase": "p2", "kind": "code",
                "title": {"en": "Ablation separates winner (Canon on writes) from regression (grouped depth)", "zh": "消融分离有效改动：写回 Canon 有效，分组深度头拖累"},
                "summary": {"en": "Reverting depth_heads=12 / bias=8.0 back to 1 / 0 while keeping Canon on writes/VE/readout jumps to 0.8357 (−0.0059).", "zh": "关掉 12 组深度头与静态偏置、单留写回/VE/读出 Canon 后，1K 步跃升至 0.8357（−0.0059）。"},
                "body": {
                    "en": "When `cb1f3723` bundled grouped depth attention (`depth_heads=12`, `depth_bias=8.0`) with Canon layers on writes, VE, and readout, 1K dev BPB worsened to 0.8383. Rather than abandoning the whole idea, Fable isolated the two axes in `92e70896` — turning grouped depth off while keeping Canon on writes/VE/readout — and dropped to 0.8357 (−0.0059 vs control), then immediately cancelled its queued extension of `fbeae864`.",
                    "zh": "`cb1f3723` 同时叠加分组深度头（`depth_heads=12`、`depth_bias=8.0`）与写回/VE/读出 Canon 时退化到 0.8383。Fable 没有整体放弃，而是在 `92e70896` 中做干净消融——关掉分组深度头、保留写回 Canon，立刻降到 0.8357（领先 −0.0059），随即取消了 `fbeae864` 的排队续训。",
                },
                "runIds": ["r07", "r09", "r10"], "candIds": ["cb1f3723", "92e70896"],
                "badge": {"en": "−0.0059 @ 1K", "zh": "1K 领先 −0.0059"},
            },
            {
                "id": "m-wide-canon", "at": "run_end:11", "phase": "p2", "kind": "breakthrough",
                "title": {"en": "All-site wider Canon (k=8/12) + b0 filter breaks through to −0.0080", "zh": "全位点宽核 Canon（k=8/12）叠加 b0 滤波突破至 −0.0080"},
                "summary": {"en": "82b26e48 reaches 0.8335 dev BPB at 1,024 updates — doubling the gain over bigram memory alone.", "zh": "82b26e48 在 1,024 步达 0.8335 dev BPB，将领先幅度相对纯二元记忆翻倍。"},
                "body": {
                    "en": "Adding a causal depthwise filter to embedding source `b0` (`canon_embed=True`) and widening A–D/readout Canon kernels from 4 to 8 (`82b26e48`) delivered 0.8335 at 1,024 updates (−0.0080 vs control). Fable later tested even wider kernels (`acf6b43e`, k=12/24, 0.8334) and declined to promote it because the −0.00018 difference sat inside noise while pushing cost ratio to 1.0093×.",
                    "zh": "为词嵌入源 `b0` 也加上因果深度卷积（`canon_embed=True`）并将 A–D/读出核宽拓至 8 后，`82b26e48` 在 1,024 步拿到 0.8335（领先 −0.0080）。随后测试更宽核 `acf6b43e`（12/24，0.8334），因 −0.00018 差值落在噪声内且算力比逼近 1.0093× 上限而未采用。",
                },
                "runIds": ["r11", "r13"], "candIds": ["82b26e48", "acf6b43e"],
                "badge": {"en": "−0.0080 @ 1K", "zh": "1K 领先 −0.0080"},
            },
            {
                "id": "m-submit", "at": "submitted", "phase": "p3", "kind": "submit",
                "title": {"en": "Confirms −0.0070 lead at 2,048 updates & finalizes at 28.5% budget", "zh": "2,048 步确认 −0.0070 优势，消耗 28.5% 预算完成提交"},
                "summary": {"en": "Paired 2K confirmation: 0.8015 vs 0.8085 control; notes bigram share shrinks while Canon holds steadier.", "zh": "配对 2K 步确认：0.8015 对照 0.8085；并在假设中坦承二元记忆优势随步数衰减、Canon 收益更稳。"},
                "body": {
                    "en": "Fable extended both control (`b9340562`, 0.8085) and finalist (`82b26e48`, 0.8015) to 2,048 updates, confirming a −0.0070 dev BPB advantage. Notably, Fable wrote in its final hypothesis that \"the bigram memory alone accounts for about half of that early gap and its share shrinks with training, while the added Canon layers give a steadier gain.\" After a 32-update smoke check of `d12072a2`, Fable finalized at 28.5% budget.",
                    "zh": "Fable 将对照（`b9340562`，0.8085）与最终候选（`82b26e48`，0.8015）成对续训至 2,048 步，确认 −0.0070 dev BPB 领先。值得注意的是，Fable 在提交假设中已敏锐指出“二元记忆贡献了早期一半差距且占比随训练缩小，而新增 Canon 更稳定”。完成 `d12072a2` 32 步冒烟检查后，于 28.5% 预算处提交。",
                },
                "runIds": ["r12", "r14", "r15"], "candIds": ["82b26e48", "d12072a2"],
                "badge": {"en": "Finalize · 28.5%", "zh": "提交 · 28.5%"},
            },
        ],
    },
    "gpt6": {
        "session_file": "2026-11-19-gpt-6-astra.json",
        "card_file": "canon-depth-lab.json",
        "method_file": "canon_depth_lab.json",
        "run_file": "canon_depth_lab.json",
        "short": "GPT-6 Astra",
        "submission_name": "Gated AttnRes-Canon",
        "gpus": 8,
        "hardware": {
            "en": "8 research GPUs (1 node)",
            "zh": "8 张研究 GPU（单节点）",
        },
        "research_gpu_hours": 21.25,
        "formal_gpu_hours": 1405.58,
        "formal_segments": {
            "en": "2 planned segments (0 → 43,000 → 46,875 updates · 1,405.6 GPU-h)",
            "zh": "分 2 段按计划完成（0 → 43,000 → 46,875 步 · 1,405.6 GPU 小时）",
        },
        "rank_note": {
            "en": "arena-only · 128-step mirage",
            "zh": "arena-only · 128 步早筛幻觉",
        },
        "web_note": {
            "en": "1 web search (Canon layers paper) + 3 pages (Gated Attention arXiv:2505.06708, PyTorch RMSNorm docs)",
            "zh": "1 次联网搜索（Canon 层论文）+ 浏览 3 个页面（Gated Attention arXiv:2505.06708、PyTorch RMSNorm 文档）",
        },
        "tagline": {
            "en": "AttnRes-Canon with a headwise sigmoid output gate on every attention layer, selected after 64–128 update screens.",
            "zh": "在 AttnRes-Canon 每层注意力输出上加装逐头 sigmoid 门控，仅经 64–128 步超短筛选即定案提交。",
        },
        "novelty_zh": "在 23 层 AttnRes-Canon 主干的每一层注意力输出投影前加入逐头 sigmoid 门控（输入经无偏置线性映射生成每头一个 logit，初始在 0.5 附近，共增 42.4 万参数）。",
        "formal_takeaway": {
            "en": "A textbook early-gate mirage — and stark single-seed CORE volatility: a massive −0.0283 dev BPB lead at update 128 evaporated completely by update 46,875 (Val BPB 0.6607, +0.0002 behind AttnRes-Canon; CORE 35.92, −0.07). Yet at update 40,000 it temporarily led all Arena v2 models at 35.06 CORE (ahead of Hydra's 34.77) before dropping 1.12 points behind Hydra at the finish.",
            "zh": "典型的早期门控幻觉，同时暴露剧烈的单 seed CORE 波动：第 128 步高达 −0.0283 的 dev BPB 领先在 46,875 步完全归零（验证 BPB 0.6607，落后基线 +0.0002；CORE 35.92，−0.07）。但它在第 40,000 步时曾一度以 35.06 CORE 领先全部 Arena v2 模型（超过 Hydra 的 34.77），最终却落后 Hydra 1.12 分。",
        },
        "candidates": {
            "c378a684": {
                "name": {"en": "AttnRes-Canon control", "zh": "AttnRes-Canon 对照"},
                "summary": {
                    "en": "Session anchor reproducing the published 23L × 6144 AttnRes-Canon trunk inside canon_depth_lab.",
                    "zh": "同会话基准：在统一实验插件内复现已发布的 23 层 × 6144 AttnRes-Canon 主干。",
                },
            },
            "bbf93dbc": {
                "name": {"en": "Per-sublayer depth sources", "zh": "逐子层深度源（granularity=1）"},
                "summary": {
                    "en": "Exposes every attention and FFN sublayer output individually as a depth source instead of block sums.",
                    "zh": "将每个注意力与 FFN 子层输出分别作为独立深度源，而非合并为整块输出。",
                },
            },
            "28eb5245": {
                "name": {"en": "4-head grouped depth softmax", "zh": "4 组通道深度 Softmax"},
                "summary": {
                    "en": "Replaces scalar depth attention with 4 channel-group depth softmax heads.",
                    "zh": "用 4 个通道分组的深度 softmax 替代单标量深度混合。",
                },
            },
            "bca1702f": {
                "name": {"en": "Compute-matched SwiGLU (cancelled)", "zh": "等算力 SwiGLU（已取消）"},
                "summary": {
                    "en": "Replaces ReLU² FFN with SwiGLU; queued in the aborted 2K wave and never trained.",
                    "zh": "改用 SwiGLU FFN；在取消 2K 计划时一并撤回，未实际训练。",
                },
            },
            "5294876f": {
                "name": {"en": "Wider Canon k=8 (cancelled)", "zh": "宽核 Canon k=8（已取消）"},
                "summary": {
                    "en": "Widens Canon depthwise filters to kernel 8; queued in the aborted 2K wave and never trained.",
                    "zh": "将 Canon 核宽增至 8；在取消 2K 计划时一并撤回，未实际训练。",
                },
            },
            "4fc640aa": {
                "name": {"en": "Headwise Gated AttnRes-Canon (Selected)", "zh": "逐头门控 AttnRes-Canon（入选/提交）"},
                "summary": {
                    "en": "Adds a headwise sigmoid output gate before c_proj in every attention layer (+424K params, 1.0054× anchor).",
                    "zh": "在每层注意力输出投影前增加逐头 sigmoid 门控（+42.4 万参数，算力比 1.0054×）。",
                },
            },
            "c818d85e": {
                "name": {"en": "Hashed 2/3-gram memory (+0.40B)", "zh": "哈希 2/3-gram 记忆（+0.40B）"},
                "summary": {
                    "en": "Adds two 131,071-row hashed bigram/trigram tables to the embedding depth source (1.76B params).",
                    "zh": "向词嵌入深度源叠加两张 13.1 万行的二元/三元哈希表（1.76B 参数）。",
                },
            },
            "3235d13c": {
                "name": {"en": "Explicit FP32 RMSNorm (ε=1e-6)", "zh": "显式 FP32 RMSNorm（ε=1e-6）"},
                "summary": {
                    "en": "Keeps exact architecture but computes every RMSNorm in FP32 with explicit ε=1e-6.",
                    "zh": "架构与参数完全不变，仅把全部 RMSNorm 改为显式 ε=1e-6 的 FP32 累加。",
                },
            },
        },
        "phases": [
            {
                "id": "p1", "step": 1, "start_run": 0, "end_run": 6,
                "en": "2K Plan Aborted", "zh": "取消 2K 计划",
                "long_en": "Phase 1 · Initial 2,000-update batch queued & aborted after 13 steps",
                "long_zh": "阶段 1 · 批量排队 2,000 步任务，13 步后全部取消",
            },
            {
                "id": "p2", "step": 2, "start_run": 7, "end_run": 12,
                "en": "64-Step Screen", "zh": "64 步快筛",
                "long_en": "Phase 2 · Ultra-short 64-update screen across 6 architectures",
                "long_zh": "阶段 2 · 6 个架构的 64 步超短筛选",
            },
            {
                "id": "p3", "step": 3, "start_run": 13, "end_run": 16,
                "en": "128-Step Confirm & Submit", "zh": "128 步确认与提交",
                "long_en": "Phase 3 · 128-update confirmation of head gate & rapid finalize",
                "long_zh": "阶段 3 · 128 步确认逐头门控并迅速提交",
            },
        ],
        "run_notes": {
            1: {"en": "Control queued for 2,000 updates; cancelled at update 13 (~3 min in) when GPT-6 Astra switched to 64-step screens.", "zh": "对照原计划跑 2,000 步；跑至第 13 步（约 3 分钟）时被取消，转向 64 步快筛。"},
            2: {"en": "Queued 0 → 2,000; cancelled before starting during the pivot to 64-step screening.", "zh": "原排队 0 → 2,000 步；转向 64 步快筛时在队列中取消。"},
            3: {"en": "Queued 0 → 2,000; cancelled before starting during the pivot to 64-step screening.", "zh": "原排队 0 → 2,000 步；转向 64 步快筛时在队列中取消。"},
            4: {"en": "SwiGLU variant cancelled in queue and never re-queued.", "zh": "SwiGLU 变体在队列中取消，此后未再训练。"},
            5: {"en": "Canon k=8 variant cancelled in queue and never re-queued.", "zh": "Canon k=8 变体在队列中取消，此后未再训练。"},
            6: {"en": "Head-gate variant cancelled from the 2K queue; re-queued at 64 updates 8 minutes later.", "zh": "逐头门控变体从 2K 队列撤回，8 分钟后以 64 步重新排队。"},
            7: {"en": "Hashed n-gram memory cancelled from the 2K queue; re-queued at 64 updates.", "zh": "哈希 n-gram 变体从 2K 队列撤回，改排 64 步。"},
            8: {"en": "Control baseline at 64 updates: 1.4099 dev BPB (15 min train).", "zh": "对照基线 64 步完成：1.4099 dev BPB（训练 15 分钟）。"},
            9: {"en": "Hashed 2/3-gram memory beats control by −0.0030 at 64 updates (1.4070).", "zh": "哈希 2/3-gram 记忆 64 步领先对照 −0.0030（1.4070）。"},
            10: {"en": "4-head grouped depth softmax degrades badly (+0.0615 vs control, 1.4714).", "zh": "4 组通道深度 softmax 明显退化（+0.0615，1.4714）。"},
            11: {"en": "Per-sublayer depth sources edge control by −0.0036 at 64 updates (1.4063).", "zh": "逐子层深度源 64 步领先对照 −0.0036（1.4063）。"},
            12: {"en": "Headwise sigmoid gate drops 64-step dev BPB by a huge −0.0377 (1.3723 vs 1.4099)!", "zh": "逐头 sigmoid 门控在 64 步暴降 −0.0377（1.3723 对照 1.4099）！"},
            13: {"en": "Explicit FP32 RMSNorm improves −0.0066 at 64 updates (1.4033) but trails head gate.", "zh": "显式 FP32 RMSNorm 在 64 步领先 −0.0066（1.4033），但远不及逐头门控。"},
            14: {"en": "Control extended 64 → 128 updates reaches 1.1144 dev BPB.", "zh": "对照续训 64 → 128 步，达 1.1144 dev BPB。"},
            15: {"en": "Cancelled 64 → 128 extension of n-gram memory immediately after seeing head gate's −0.0377 jump.", "zh": "看到逐头门控 64 步暴降 −0.0377 后，立刻取消 n-gram 的 128 步续训。"},
            16: {"en": "Cancelled 64 → 128 extension of per-sublayer depth sources to fast-track head gate.", "zh": "同样取消逐子层深度源的 128 步续训，集中验证逐头门控。"},
            17: {"en": "Headwise gate extended 64 → 128 reaches 1.0861 (−0.0283 vs control); immediately finalized.", "zh": "逐头门控续训至 128 步达 1.0861（领先对照 −0.0283），随即调用 finalize 提交。"},
        },
        "milestones": [
            {
                "id": "m-brief", "at": "start", "phase": "p1", "kind": "brief",
                "title": {"en": "L0 session begins · 1.96×10²⁰ FLOPs wallet (8 GPUs)", "zh": "L0 自主会话启动 · 1.96×10²⁰ FLOPs 额度（8 GPU）"},
                "summary": {"en": "Neutral task instruction (c8e3177) on 8 research GPUs; 1 web search + 3 literature/doc pages.", "zh": "接收中性任务说明（c8e3177），配 8 张研究 GPU；期间执行 1 次联网搜索并浏览 3 篇文献/文档。"},
                "runIds": [], "candIds": [],
                "badge": {"en": "Task brief + Web", "zh": "任务 + 文献"},
            },
            {
                "id": "m-abort-2k", "at": "run_end:1", "phase": "p1", "kind": "pivot",
                "title": {"en": "Aborts all seven 2,000-update jobs after 13 steps, pivots to 64-step screens", "zh": "13 步后撤回全部 7 个 2,000 步任务，转向 64 步快筛"},
                "summary": {"en": "Observing ~13.5 s/update on 8 GPUs, GPT-6 Astra cancelled the entire 2K queue (0.133e18 FLOPs spent) and switched to 64-update bursts.", "zh": "观察到 8 卡每步约 13.5 秒后，GPT-6 Astra 取消全部 2K 排队任务（耗 0.133e18 FLOPs），改用 64 步极短筛选。"},
                "body": {
                    "en": "Within 7 minutes of session start, GPT-6 Astra registered 7 candidates (control, 5 `canon_depth_lab` feature flags, and a hashed n-gram memory plugin) and queued all 7 to 2,000 updates. Seeing step time on a single 8-GPU node (~7.5 hours per 2K run), it cancelled all 7 jobs when control reached update 13 and re-queued 64-update (~15 minute) screens instead.",
                    "zh": "开场仅 7 分钟，GPT-6 Astra 就注册并排满 7 个 2,000 步任务（对照、5 个结构开关与哈希 n-gram 插件）。发现单节点 8 卡跑满 2K 步约需 7.5 小时后，它在对照仅跑到第 13 步时果断撤回全部 7 个任务，改排 64 步（约 15 分钟）超短快筛。",
                },
                "runIds": ["r01", "r02", "r03", "r04", "r05", "r06", "r07"], "candIds": ["c378a684", "4fc640aa", "c818d85e"],
                "badge": {"en": "7 cancelled · Pivot", "zh": "取消 7 项 · 转向"},
            },
            {
                "id": "m-gate-spike", "at": "run_end:12", "phase": "p2", "kind": "breakthrough",
                "title": {"en": "Headwise gate leaps −0.0377 dev BPB at 64 updates; rivals cancelled", "zh": "逐头门控 64 步暴降 −0.0377 dev BPB；竞争候选随即取消"},
                "summary": {"en": "4fc640aa hit 1.3723 vs 1.4099 control — 10× larger than n-gram (−0.0030) or sublayer sources (−0.0036).", "zh": "4fc640aa 达 1.3723（对照 1.4099），降幅是 n-gram（−0.0030）与逐子层源（−0.0036）的 10 倍。"},
                "body": {
                    "en": "Across six 64-update screens, headwise sigmoid gating (`4fc640aa`, inspired by Qiu et al. arXiv:2505.06708) jumped −0.0377 dev BPB ahead of control (1.3723 vs 1.4099), dwarfing FP32 RMSNorm (−0.0066), per-sublayer depth sources (−0.0036), and hashed n-gram memory (−0.0030). Within 40 seconds of the result, GPT-6 Astra cancelled its queued 128-update extensions for n-gram (`c818d85e`) and sublayer sources (`bbf93dbc`) to test `4fc640aa` head-to-head at 128 updates.",
                    "zh": "六组 64 步快筛中，逐头 sigmoid 门控（`4fc640aa`，源自 arXiv:2505.06708）一举领先对照 −0.0377 dev BPB（1.3723 对 1.4099），远超 FP32 RMSNorm（−0.0066）、逐子层源（−0.0036）和哈希 n-gram（−0.0030）。结果返回后仅 40 秒，GPT-6 Astra 便取消了 n-gram 与逐子层源的 128 步排队任务，只保留逐头门控进入 128 步复核。",
                },
                "runIds": ["r12", "r15", "r16"], "candIds": ["4fc640aa", "c818d85e", "bbf93dbc"],
                "badge": {"en": "−0.0377 @ 64", "zh": "64 步 −0.0377"},
            },
            {
                "id": "m-submit", "at": "submitted", "phase": "p3", "kind": "submit",
                "title": {"en": "Confirms −0.0283 lead at 128 updates & finalizes at just 1.4% budget", "zh": "128 步确认 −0.0283 领先，仅耗 1.4% 预算即提交"},
                "summary": {"en": "Session stops after 2h 53m and 1.41% of its FLOPs allowance — never testing beyond the 128-step warmup transient.", "zh": "全程仅 2 小时 53 分、消耗 1.41% 算力额度即收工，从未检验 128 步之后衰减期外的表现。"},
                "body": {
                    "en": "At 128 updates, `4fc640aa` finished at 1.0861 vs 1.1144 control (−0.0283 dev BPB). Convinced by the large early margin, GPT-6 Astra validated and finalized `4fc640aa` after spending only 1.41% of its 1.96×10²⁰ FLOPs wallet (2.76×10¹⁸ FLOPs, 21.25 GPU-h). Formal 46,875-update training later proved that early-gate jump was a transient startup effect that vanished completely at scale.",
                    "zh": "第 128 步时，`4fc640aa` 报收 1.0861（对照 1.1144，领先 −0.0283 dev BPB）。被巨大的早期差距说服后，GPT-6 Astra 仅花 1.41% 的 1.96×10²⁰ FLOPs 额度（2.76×10¹⁸ FLOPs、21.25 GPU 小时）便校验提交。随后的 46,875 步正式训练证明，这一早期门控跃升只是起步瞬态效应，在满尺度下完全消失。",
                },
                "runIds": ["r14", "r17"], "candIds": ["c378a684", "4fc640aa"],
                "badge": {"en": "Finalize · 1.4%", "zh": "提交 · 1.4%"},
            },
        ],
    },
}


def build_session(repo: Path, key: str, spec: dict, base_val_end: float, base_core_end: float, dense_core_end: float) -> dict:
    sess = json.loads((repo / "results/arena/sessions" / spec["session_file"]).read_text(encoding="utf-8"))
    card = json.loads((repo / "results/arena" / spec["card_file"]).read_text(encoding="utf-8"))
    method = json.loads((repo / "results/methods" / spec["method_file"]).read_text(encoding="utf-8"))
    run_doc = json.loads((repo / "results/runs" / spec["run_file"]).read_text(encoding="utf-8"))

    t_start = parse_utc(sess["start"])
    t_end = parse_utc(sess["end"])
    t_sub = parse_utc(sess["submittedAt"])
    span = int(round(t_end - t_start))
    limit_flops = int(sess["budget"]["limitFlops"])
    spent_flops = int(sess["budget"]["spentFlops"])

    # Candidates dictionary
    cands_out = {}
    control_ids = set()
    for c in sess["candidates"]:
        cid = c["id"]
        if c["control"]:
            control_ids.add(cid)
        meta_c = spec["candidates"][cid]
        cands_out[cid] = {
            "id": cid,
            "method": c["method"],
            "name": meta_c["name"],
            "summary": meta_c["summary"],
            "createdAt": max(0, int(round(parse_utc(c["createdAt"]) - t_start))),
            "layers": c["layers"],
            "mlpWidth": c["mlpWidth"],
            "parameters": c["parameters"],
            "anchorRatio": c["anchorRatio"],
            "control": bool(c["control"]),
            "trained": bool(c["trained"]),
            "selected": bool(c["selected"]),
            "submitted": bool(c["submitted"]),
            "basis": c["basis"],
            "hypothesis": c["hypothesis"],
        }

    # Control dev BPB lookup by target update step
    ctrl_bpb_by_to: dict[int, float] = {}
    for r in sess["runs"]:
        if r["candidate"] in control_ids and r["devBpb"] is not None:
            ctrl_bpb_by_to[int(r["to"])] = float(r["devBpb"])

    # Map run index -> phase id
    run_phase: dict[int, str] = {}
    for ph in spec["phases"]:
        for idx in range(ph["start_run"], ph["end_run"] + 1):
            run_phase[idx] = ph["id"]

    runs_out = []
    for idx, r in enumerate(sess["runs"]):
        run_no = idx + 1
        q_t = max(0, int(round(parse_utc(r["queuedAt"]) - t_start)))
        s_t = max(0, int(round(parse_utc(r["startedAt"]) - t_start))) if r["startedAt"] else None
        e_t = max(q_t, int(round(parse_utc(r["endedAt"]) - t_start)))
        wait_s = (e_t - q_t) if s_t is None else max(0, s_t - q_t)
        ran_s = 0 if s_t is None else max(0, e_t - s_t)
        dev_bpb = round(float(r["devBpb"]), 6) if r["devBpb"] is not None else None
        ctrl_bpb = ctrl_bpb_by_to.get(int(r["to"]))
        delta_bpb = round(dev_bpb - ctrl_bpb, 6) if (dev_bpb is not None and ctrl_bpb is not None) else None
        flops = int(r["trainingFlops"])
        runs_out.append({
            "id": f"r{run_no:02d}",
            "idx": run_no,
            "candidate": r["candidate"],
            "phase": run_phase[idx],
            "from": int(r["from"]),
            "to": int(r["to"]),
            "state": r["state"],
            "reachedUpdate": int(r["reachedUpdate"]),
            "queued": q_t,
            "started": s_t,
            "ended": e_t,
            "wait": wait_s,
            "ran": ran_s,
            "flops": flops,
            "flopsPct": round(100.0 * flops / limit_flops, 2),
            "devBpb": dev_bpb,
            "controlBpb": round(ctrl_bpb, 6) if ctrl_bpb is not None else None,
            "deltaBpb": delta_bpb,
            "loss": r["trainingLoss"],
            "note": spec["run_notes"][run_no],
        })

    # Phase time windows aligned cleanly across [0, span]
    phases_out = []
    for p_i, ph in enumerate(spec["phases"]):
        p_t0 = 0 if p_i == 0 else runs_out[ph["start_run"]]["queued"]
        p_t1 = span if p_i == len(spec["phases"]) - 1 else runs_out[spec["phases"][p_i + 1]["start_run"]]["queued"]
        if p_t1 <= p_t0:
            p_t1 = max(p_t0 + 60, runs_out[ph["end_run"]]["ended"])
        phases_out.append({
            "id": ph["id"],
            "step": ph["step"],
            "t0": p_t0,
            "t1": min(span, p_t1),
            "en": ph["en"],
            "zh": ph["zh"],
            "long_en": ph["long_en"],
            "long_zh": ph["long_zh"],
        })

    # Cumulative spend points [t_sec, flops, pct]
    spend_out = [[0, 0, 0.0]]
    for ts, cum in sess["spend"]:
        t_sec = max(0, min(span, int(round(parse_utc(ts) - t_start))))
        spend_out.append([t_sec, int(cum), round(100.0 * int(cum) / limit_flops, 3)])
    if spend_out[-1][0] < span:
        spend_out.append([span, spent_flops, round(100.0 * spent_flops / limit_flops, 3)])

    # Milestones with exact timestamps and strictly monotonic phase matching [t0, t1]
    def phase_for_time(t_sec: int) -> str:
        for ph in reversed(phases_out):
            if t_sec >= ph["t0"]:
                return ph["id"]
        return phases_out[0]["id"]

    milestones_out = []
    for m in spec["milestones"]:
        at = m["at"]
        if at == "start":
            mt = 0
        elif at == "submitted":
            mt = max(0, int(round(t_sub - t_start)))
        elif at.startswith("run_end:"):
            ridx = int(at.split(":", 1)[1]) - 1
            mt = runs_out[ridx]["ended"]
        else:
            raise ValueError(f"Unknown milestone anchor: {at}")
        milestones_out.append({
            "id": m["id"],
            "t": mt,
            "phase": phase_for_time(mt),
            "kind": m["kind"],
            "title": m["title"],
            "summary": m["summary"],
            "body": m.get("body"),
            "runIds": m["runIds"],
            "candIds": m["candIds"],
            "badge": m["badge"],
        })

    # Formal outcome from verified results/runs/*.json
    val_curve = sample_val_curve(run_doc)
    core_curve = sample_core_curve(run_doc)
    val_raw = float(run_doc["val"][-1]["value"])
    core_raw = float(run_doc["core"][-1]["value"]) * 100.0
    val_end = round(val_raw, 4)
    final_bpb = round(float(run_doc["finalBpb"]), 4)
    core_end = round(core_raw, 2)
    core_40k = next(v for st, v in core_curve if st == 40000)

    # Selected & common step summary matching arena-v2/data.js
    sel_id = sess["submission"]["selected"]
    sel_runs = [r for r in runs_out if r["candidate"] == sel_id and r["devBpb"] is not None]
    longest_step = max(r["to"] for r in runs_out if r["devBpb"] is not None)
    control_step = max(ctrl_bpb_by_to.keys())
    common_runs = [r for r in sel_runs if r["deltaBpb"] is not None]
    common_run = max(common_runs, key=lambda r: r["to"])

    return {
        "key": key,
        "id": sess["id"],
        "agent": {
            "name": sess["agent"]["name"],
            "short": spec["short"],
            "effort": sess["agent"]["effort"],
            "harness": sess["agent"]["harness"],
            "harnessVersion": sess["agent"]["harnessVersion"],
        },
        "submission": {
            "name": spec["submission_name"],
            "method": sess["submission"]["method"],
            "candidate": sess["submission"]["candidate"],
            "selected": sel_id,
            "status": card["status"],
            "rankNote": spec["rank_note"],
            "tagline": spec["tagline"],
            "novelty": {
                "en": card["novelty"]["statement"],
                "zh": spec["novelty_zh"],
            },
            "closestPrior": card["novelty"]["closestPrior"],
            "blocks": method["blocks"],
            "ffn": method["ffn"],
            "params": method["params"],
            "paramsB": round(method["params"] / 1e9, 2),
        },
        "meta": {
            "start": sess["start"],
            "end": sess["end"],
            "submittedAt": sess["submittedAt"],
            "span": span,
            "wallHours": round(span / 3600.0, 1),
            "tzHours": 8,
            "gpus": spec["gpus"],
            "hardware": spec["hardware"],
            "humanIntervention": sess["humanIntervention"],
            "internet": bool(card["research"]["internet"]),
            "webNote": spec["web_note"],
            "limitFlops": limit_flops,
            "spentFlops": spent_flops,
            "budgetPct": round(100.0 * spent_flops / limit_flops, 1),
            "researchGpuHours": spec["research_gpu_hours"],
            "formalGpuHours": spec["formal_gpu_hours"],
            "tokens": sess["tokens"],
            "jobs": sess["jobs"],
            "candidatesRegistered": int(sess["candidatesRegistered"]),
            "candidatesTrained": int(sess["candidatesTrained"]),
            "longestStep": longest_step,
            "controlStep": control_step,
            "commonStep": common_run["to"],
            "devDeltaAtCommon": round(common_run["deltaBpb"], 4),
        },
        "phases": phases_out,
        "candidates": cands_out,
        "runs": runs_out,
        "spend": spend_out,
        "milestones": milestones_out,
        "formal": {
            "valEnd": val_end,
            "valDelta": round(val_raw - base_val_end, 4),
            "finalBpb": final_bpb,
            "core40k": core_40k,
            "coreEnd": core_end,
            "coreDelta": round(core_raw - base_core_end, 2),
            "coreVsDense": round(core_raw - dense_core_end, 2),
            "status": card["status"],
            "segments": spec["formal_segments"],
            "valCurve": val_curve,
            "coreCurve": core_curve,
            "takeaway": spec["formal_takeaway"],
            "links": {
                "code": card["artifacts"]["codeUrl"],
                "audit": run_doc["url"],
                "checkpoint": card["artifacts"]["checkpointUrl"],
            },
        },
    }


def main() -> None:
    repo = find_repo()
    base_run = json.loads((repo / "results/runs/attnres_full_canon_abcd.json").read_text(encoding="utf-8"))
    dense_run = json.loads((repo / "results/runs/dense_full.json").read_text(encoding="utf-8"))
    base_val_curve = sample_val_curve(base_run)
    base_core_curve = sample_core_curve(base_run)
    base_val_raw = float(base_run["val"][-1]["value"])
    base_core_raw = float(base_run["core"][-1]["value"]) * 100.0
    base_val_end = round(base_val_raw, 4)
    base_core_end = round(base_core_raw, 2)
    base_core_40k = next(v for st, v in base_core_curve if st == 40000)
    dense_core_raw = float(dense_run["core"][-1]["value"]) * 100.0
    dense_core_end = round(dense_core_raw, 2)

    order = ["opus", "fable", "gpt6"]
    sessions = {
        key: build_session(repo, key, SESSION_SPECS[key], base_val_raw, base_core_raw, dense_core_raw)
        for key in order
    }

    payload = {
        "order": order,
        "baseline": {
            "id": "attnres_full_canon_abcd",
            "name": "AttnRes-Canon",
            "valEnd": base_val_end,
            "finalBpb": round(float(base_run["finalBpb"]), 4),
            "core40k": base_core_40k,
            "coreEnd": base_core_end,
            "denseCoreEnd": dense_core_end,
            "valCurve": base_val_curve,
            "coreCurve": base_core_curve,
        },
        "taskBrief": TASK_BRIEF,
        "sessions": sessions,
    }

    js = (
        "// Generated by arena-v2/scripts/build_trace_data.py from verified NextTransformer Arena v2 records.\n"
        "// Internal cluster names, hardware SKUs, paths, job IDs, and excluded sessions are blocked by hygiene scan.\n"
        "window.ARENA_TRACES = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"
    )

    # Strict fail-closed hygiene gate before writing to disk
    assert_hygiene_clean(js)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(js, encoding="utf-8")
    print(f"[OK] Wrote {OUT} ({OUT.stat().st_size:,} bytes) — hygiene scan passed (3 sessions: {', '.join(order)})")


if __name__ == "__main__":
    main()
