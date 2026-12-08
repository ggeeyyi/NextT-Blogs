"""Verify every key table number and hygiene rule across arena-v2/index.html, arena-v2/zh/index.html, and data.js."""
import json
import re
from pathlib import Path

POST = Path(__file__).resolve().parents[1]
REPO = POST.parent
DATA = json.loads(
    (POST / "data.js").read_text(encoding="utf-8")
    .split("window.BLOG_DATA = ", 1)[1]
    .rstrip(";\n ")
)
PAGES = {"en": POST / "index.html", "zh": POST / "zh/index.html"}

FORBID = re.compile(
    r"\b(attnres_full_canon_abcd|dense_full|canon_depth_lab|ngram_canon_attnres|lexical_stream_canon)\b"
    r"|gpt[-_\s]?6\.2|lexical[\s_-]+stream|2026-11-18-gpt-6-2-astra|/Users/|/home/|/data/",
    re.I,
)
FORBID_REMOVED = re.compile(r"gpt[-_\s]?6\.2|lexical[\s_-]+stream|2026-11-18-gpt-6-2-astra", re.I)


def strip_tags(s):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s)).strip()


def table_rows(html, tbl_id):
    m = re.search(rf'<figure[^>]+id="{tbl_id}"[^>]*>.*?</figure>', html, re.S)
    assert m, f"Missing table {tbl_id}"
    tbody = re.search(r"<tbody>(.*?)</tbody>", m.group(0), re.S)
    assert tbody, f"Missing tbody in {tbl_id}"
    rows = []
    for tr in re.findall(r"<tr>(.*?)</tr>", tbody.group(1), re.S):
        cells = [strip_tags(td) for td in re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)]
        rows.append(cells)
    return rows


def check_page(lang, path):
    html = path.read_text(encoding="utf-8")
    # 1. Hygiene scan on visible text (strip href URLs so GitHub artifact links don't false-positive)
    no_links = re.sub(r'href="[^"]+"', "", html)
    hits = FORBID.findall(no_links)
    assert not hits, f"[{lang}] Forbidden strings found: {set(hits)}"

    # 2. Check all 8 figure containers exist
    figs = set(re.findall(r'data-figure="([^"]+)"', html))
    expected_figs = {
        "gym-arch", "sessions-overview", "formal-scatter", "formal-trajectories",
        "indicator-study", "search-collapse", "prior-art-flow", "freedom-ledger",
    }
    assert figs == expected_figs, f"[{lang}] Figure mismatch: {figs ^ expected_figs}"

    # 3. Check Table 2 (3 formal L0 sessions) against data.js
    assert len(DATA["sessions"]) == 3, f"data.js expected 3 sessions, got {len(DATA['sessions'])}"
    t2 = table_rows(html, "tab-sessions")
    assert len(t2) == 3, f"[{lang}] tab-sessions expected 3 rows, got {len(t2)}"
    for row, sess in zip(t2, DATA["sessions"]):
        assert row[1] == f"{sess['budgetPct']:.1f}%", f"[{lang}] budget mismatch: {row[1]} vs {sess['budgetPct']}"
        assert row[2] == f"{sess['trained']} / {sess['registered']}", f"[{lang}] cands mismatch: {row[2]}"
        assert row[3] == f"{sess['longestStep']:,}", f"[{lang}] max step mismatch: {row[3]}"
        assert row[4] == sess["submissionName"], f"[{lang}] submission mismatch: {row[4]} vs {sess['submissionName']}"
        assert row[5] == f"{sess['paramsB']:.2f}B", f"[{lang}] params mismatch: {row[5]}"

    # 4. Check Table 3 (formal runs) against data.js scatter
    by_id = {p["id"]: p for p in DATA["scatter"]}
    expected_order = [
        "dense_full", "attnres", "mhc", "attnres_full_canon_abcd",
        "msar", "hydra", "ngram_canon_attnres", "canon_depth_lab",
    ]
    t3 = table_rows(html, "tab-formal")
    assert len(t3) == len(expected_order), f"[{lang}] tab-formal row count mismatch"
    for row, rid in zip(t3, expected_order):
        pt = by_id[rid]
        assert row[2] == f"{pt['val']:.4f}", f"[{lang}] {rid} val mismatch: {row[2]} vs {pt['val']:.4f}"
        assert row[4] == f"{pt['core']:.2f}", f"[{lang}] {rid} core mismatch: {row[4]} vs {pt['core']:.2f}"
        assert row[6] == f"{pt['core40k']:.2f}", f"[{lang}] {rid} core40k mismatch: {row[6]} vs {pt['core40k']:.2f}"

    # 5. Check Table 4 (4k indicators) against data.js
    ind_by_id = {r["id"]: r for r in DATA["indicators"]["confirmed4k"]}
    ind_order = ["04000-raw", "04000-ema", "04000-fork10", "mini04000", "04000-trend1-raw", "04000-trend1-ema"]
    t4 = table_rows(html, "tab-indicators")
    assert len(t4) == len(ind_order), f"[{lang}] tab-indicators row count mismatch"
    for row, iid in zip(t4, ind_order):
        r = ind_by_id[iid]
        assert row[1] == f"{r['closeOk']} / {r['closeN']} ({r['closePct']:.1f}%)", f"[{lang}] {iid} close mismatch: {row[1]}"
        assert row[2] == f"{int(r['cov90Pct'])}%", f"[{lang}] {iid} cov90 mismatch: {row[2]}"
        assert row[3] == f"{r['allPct']:.1f}%", f"[{lang}] {iid} all mismatch: {row[3]}"
        assert row[4] == f"{r['tau']:.2f}", f"[{lang}] {iid} tau mismatch: {row[4]}"

    # 6. Check key prose constants appear accurately
    for must in ("1.96×10²⁰", "223", "244 / 261", "6,446", "776", "1.8"):
        assert must in html, f"[{lang}] missing expected prose stat: {must}"

    print(f"[OK] {lang}: all tables (3 sessions), 8 figures, key prose stats and hygiene rules verified.")


def check_no_removed_records():
    for rel in (POST / "data.js", POST / "figures.js", POST / "README.md", REPO / "index.html"):
        if not rel.is_file():
            continue
        hits = FORBID_REMOVED.findall(rel.read_text(encoding="utf-8"))
        assert not hits, f"[{rel.name}] Removed GPT-6.2 / Lexical Stream record found: {set(hits)}"


def main():
    check_no_removed_records()
    for lang, p in PAGES.items():
        check_page(lang, p)


if __name__ == "__main__":
    main()
