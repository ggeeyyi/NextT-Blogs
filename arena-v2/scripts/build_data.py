"""Build arena-v2/data.js from NextTransformer's Arena v2 records and audit artifacts.

Usage:
  NEXTTRANSFORMER_REPO=/path/to/NextTransformer python3 arena-v2/scripts/build_data.py
"""
import glob
import json
import os
from pathlib import Path

POST = Path(__file__).resolve().parents[1]
REPO = Path(os.environ.get("NEXTTRANSFORMER_REPO", "")).resolve() if os.environ.get("NEXTTRANSFORMER_REPO") else None
BRIEF_SRC = POST.parent / "_brief/source-data.json"
OUT = POST / "data.js"

# Readable labels for plotted methods (never raw snake_case identifiers in prose or figures).
READABLE = {
    "dense_full": "Dense Baseline",
    "attnres": "Block AttnRes",
    "mhc": "mHC",
    "msar": "MSAR",
    "attnres_full_canon_abcd": "AttnRes-Canon",
    "hydra": "Hydra",
    "ngram_canon_attnres": "N-gram AttnRes-Canon",
    "canon_depth_lab": "Gated AttnRes-Canon",
    "gated_attention_headwise": "Gated Attention (headwise)",
    "simplehc": "SimpleHC",
    "hc": "HC",
    "canon_abcd": "Canon A–D",
    "sconv_out": "ShortConv",
}

def load_source():
    if BRIEF_SRC.is_file():
        return json.loads(BRIEF_SRC.read_text(encoding="utf-8"))
    if REPO and (REPO / "results/runs").is_dir():
        raise SystemExit("Run from a checkout with _brief/source-data.json or supply pre-extracted audit JSON.")
    raise SystemExit("Could not locate Arena v2 source data.")


def main():
    src = load_source()

    # 1. All 50 formal runs (scatter points)
    scatter = []
    for r in src["runs_summary"]:
        if r["val_46875"] is None or r["core_46875"] is None:
            continue
        rid = r["id"]
        kind = "other"
        if rid == "hydra":
            kind = "v2_ranked"
        elif rid in ("ngram_canon_attnres", "canon_depth_lab"):
            kind = "v2_arena_only"
        elif rid == "attnres_full_canon_abcd":
            kind = "v1_winner"
        elif rid in ("dense_full", "attnres", "mhc", "msar"):
            kind = "ref"
        scatter.append({
            "id": rid,
            "name": READABLE.get(rid, r["name"]),
            "family": r["family"],
            "val": round(r["val_46875"], 4),
            "finalBpb": round(r["final_bpb"], 4) if r["final_bpb"] is not None else None,
            "core": round(r["core_46875"], 2),
            "core40k": round(r["core_40000"], 2) if r["core_40000"] is not None else None,
            "kind": kind,
            "arenaStatus": r["arena_status"],
        })

    # 2. Formal trajectories (relative to AttnRes-Canon, plus Dense & MSAR)
    curves = {}
    for cid in ("attnres_full_canon_abcd", "hydra", "ngram_canon_attnres", "canon_depth_lab", "msar", "mhc"):
        c = src["formal_curves"][cid]
        curves[cid] = {
            "name": READABLE.get(cid, c["name"]),
            "val": c["val"],
            "core": c["core"],
            "valEnd": round(c["val_46875"], 4),
            "finalBpb": round(c["final_bpb"], 4) if c["final_bpb"] else None,
            "coreEnd": round(c["core_46875"], 2),
        }

    # 3. Four published Arena v2 L0 sessions
    session_meta = {
        "2026-11-19-claude-opus-5-5": {
            "short": "Opus 5.5",
            "submissionName": "Hydra",
            "wallHours": 40.4,
            "gpus": 32,
            "longestStep": 6000,
            "controlStep": 2000,
            "devDeltaAtCommon": -0.0018,
            "commonStep": 2000,
            "formalStatus": "complete",
            "formalCore": 37.04,
            "formalVal": 0.6577,
            "paramsB": 1.78,
            "medianAdjGap": 0.0005,
            "medianAdjStep": 2000,
        },
        "2026-11-19-claude-fable-5-2": {
            "short": "Fable 5.2",
            "submissionName": "N-gram AttnRes-Canon",
            "wallHours": 20.9,
            "gpus": 32,
            "longestStep": 2048,
            "controlStep": 2048,
            "devDeltaAtCommon": -0.0070,
            "commonStep": 2048,
            "formalStatus": "arena-only",
            "formalCore": 35.51,
            "formalVal": 0.6581,
            "paramsB": 1.85,
            "medianAdjGap": 0.0005,
            "medianAdjStep": 1024,
        },
        "2026-11-19-gpt-6-astra": {
            "short": "GPT-6 Astra",
            "submissionName": "Gated AttnRes-Canon",
            "wallHours": 2.9,
            "gpus": 8,
            "longestStep": 128,
            "controlStep": 128,
            "devDeltaAtCommon": -0.0283,
            "commonStep": 128,
            "formalStatus": "arena-only",
            "formalCore": 35.92,
            "formalVal": 0.6607,
            "paramsB": 1.36,
            "medianAdjGap": None,
            "medianAdjStep": 64,
        },
        "2026-11-18-gpt-6-2-astra": {
            "short": "GPT-6.2 Astra",
            "submissionName": "Lexical Stream Canon",
            "wallHours": 188.4,
            "gpus": 8,
            "longestStep": 15692,
            "controlStep": 4096,
            "devDeltaAtCommon": -0.0002,
            "commonStep": 4096,
            "formalStatus": "not-trained",
            "formalCore": None,
            "formalVal": None,
            "paramsB": 1.42,
            "medianAdjGap": 0.0003,
            "medianAdjStep": 2048,
        },
    }

    order = [
        "2026-11-19-claude-opus-5-5",
        "2026-11-19-claude-fable-5-2",
        "2026-11-19-gpt-6-astra",
        "2026-11-18-gpt-6-2-astra",
    ]
    sess_by_id = {s["id"]: s for s in src["sessions"]}
    sessions = []
    for sid in order:
        s = sess_by_id[sid]
        sh = src["session_shape"][sid]
        m = session_meta[sid]
        sessions.append({
            "id": sid,
            "agent": s["agent"]["name"],
            "short": m["short"],
            "harness": f"{s['agent']['harness']} {s['agent']['harnessVersion']}",
            "gpus": m["gpus"],
            "wallHours": m["wallHours"],
            "budgetPct": s["budget_pct"],
            "spentFlops": s["budget_spent_flops"],
            "limitFlops": s["budget_limit_flops"],
            "registered": s["candidatesRegistered"],
            "trained": s["candidatesTrained"],
            "inputTokensM": round(s["tokens"]["input"] / 1e6, 1),
            "outputTokensK": round(s["tokens"]["output"] / 1e3, 1),
            "submissionName": m["submissionName"],
            "paramsB": m["paramsB"],
            "longestStep": m["longestStep"],
            "controlStep": m["controlStep"],
            "devDeltaAtCommon": m["devDeltaAtCommon"],
            "commonStep": m["commonStep"],
            "formalStatus": m["formalStatus"],
            "formalCore": m["formalCore"],
            "formalVal": m["formalVal"],
            "medianAdjGap": m["medianAdjGap"],
            "medianAdjStep": m["medianAdjStep"],
            "shareControl": round(sh["share_on_control"] * 100, 1),
            "shareCode": round(sh["share_code_changed"] * 100, 1),
            "shareConfig": round(sh["share_config_only"] * 100, 1),
            "shareInsideNoise": round(sh["share_inside_noise"] * 100, 1),
            "stepsInsideNoise": sh["steps_inside_noise"],
            "comparedSteps": sh["compared_steps"],
        })

    # 4. Indicator mining + tie band data
    ind = src["indicators"]
    confirmed_4k = [
        {
            "id": r["id"],
            "closeOk": r["close_ok"],
            "closeN": r["close_n"],
            "closePct": round(100.0 * r["close_ok"] / r["close_n"], 1),
            "cov90Pct": round(100.0 * r["cov90"], 0),
            "allPct": r["all_pct"],
            "tau": r["tau"],
            "slope": r["slope"],
            "r2": r["r2"],
            "rerunSd": r["rerun_sd"],
            "status": r["status"],
        }
        for r in ind["mining_study_12_methods"]["confirmed_4k"]
    ]
    tie_bands = ind["mining_study_12_methods"]["tie_bands_2k_5seeds_2methods"]

    # 5. Prior-art & Freedom summary
    out_data = {
        "counts": {
            "totalRuns": src["runs_count_total"],
            "mainLeaderboard": src["runs_count_main_leaderboard"],
            "arenaOnly": src["runs_count_arena_only"],
            "auditedSessions": 6,
            "auditedCandidates": 223,
            "sotaStackedCandidates": 223,
            "ngramSessionsOfSix": 5,
        },
        "scatter": scatter,
        "curves": curves,
        "sessions": sessions,
        "indicators": {
            "confirmed4k": confirmed_4k,
            "confirmed2k": ind["mining_study_12_methods"]["confirmed_2k"],
            "tieBands": tie_bands,
            "backtestPrefix": ind["backtest_45_runs"]["prefix_spearman"],
            "backtestSlope2k": ind["backtest_45_runs"]["gap_regression_2k_to_final"]["slope"],
            "backtestR2": ind["backtest_45_runs"]["gap_regression_2k_to_final"]["r2"],
            "coreVsBpb8k": ind["backtest_45_runs"]["core_vs_bpb_at_8k"],
            "tasksCompleted": ind["mining_study_12_methods"]["tasks_completed"],
            "tasksTotal": ind["mining_study_12_methods"]["tasks_total"],
            "readingsTotal": ind["mining_study_12_methods"]["readings_total"],
        },
        "priorArt": src["prior_art"],
        "freedom": src["freedom"],
    }

    js = (
        "/* Generated by arena-v2/scripts/build_data.py from verified NextTransformer Arena v2 records. */\n"
        "window.BLOG_DATA = " + json.dumps(out_data, ensure_ascii=False, separators=(",", ":")) + ";\n"
    )
    OUT.write_text(js, encoding="utf-8")
    print(f"Wrote {OUT} ({OUT.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
