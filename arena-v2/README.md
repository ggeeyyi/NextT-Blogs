# Inside Arena v2

A standalone, dependency-free post covering NextTransformer's Arena v2 design, the first three fully autonomous (L0)
research sessions and formal runs, and the four problems our follow-up audits found in the benchmark: no suitable and
efficient training indicator, exploration that stays close to the current SOTA architecture, design hacking by agents,
and loopholes in cost accounting. The audits include a Gym-side static prior-art check, pre-registered 4K indicator
mining, and freedom/ledger probes.

- `index.html`: English (default), *Inside Arena v2: Autonomous Architecture Research, First Results, and What Broke*
- `zh/index.html`: Simplified Chinese, *走进 Arena v2：全自主架构研究的设计、首批实验结果与暴露的问题*
- `trace/` and `zh/trace/`: interactive research trace replaying all three autonomous L0 sessions on a single time axis.

## Files

- `index.html` and `zh/index.html`: synchronized prose and tables sharing `styles.css`, `site.js`, `data.js` and
  `figures.js`.
- `assets/`: observatory brand assets and Kalam fonts copied from `attnres-canon/` so the folder stays self-contained.
- `figures.js`: draws the nine responsive, theme-aware, bilingual inline SVG figures from `window.BLOG_DATA`. Each
  animates once on scroll with a replay button and renders statically with reduced motion or in print.
- `scripts/build_data.py` & `scripts/check_numbers.py`: regenerate `data.js` from verified Arena v2 records and verify
  every table cell and hygiene constraint across both language pages.
