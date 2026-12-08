# NextT-Blogs

Research posts from [NextTransformer](https://github.com/Interactive-Active-AI/NextTransformer), published with GitHub
Pages at <https://interactive-active-ai.github.io/NextT-Blogs/>.

| Post | English | Chinese |
| --- | --- | --- |
| Inside Arena v2: Autonomous Architecture Research, First Results, and What Broke (Arena v2, December 2026) | [`arena-v2/`](arena-v2/) | [`arena-v2/zh/`](arena-v2/zh/) |
| How Opus Found AttnRes-Canon: The Discovery Trace of an Architecture Search (Arena v1, November 2026) | [`attnres-canon/`](attnres-canon/) | [`attnres-canon/zh/`](attnres-canon/zh/) |

Both posts come with interactive research traces placing the autonomous sessions on a time axis:
- Arena v2 (3 autonomous L0 sessions): [`arena-v2/trace/`](arena-v2/trace/) and [`arena-v2/zh/trace/`](arena-v2/zh/trace/).
- Arena v1 (AttnRes-Canon): [`attnres-canon/trace/`](attnres-canon/trace/) and [`attnres-canon/zh/trace/`](attnres-canon/zh/trace/).

## Layout

- `index.html` is the list of posts. It wears the same look as the posts and borrows the stylesheet and brand
  assets of `attnres-canon/`.
- Each post is a self-contained static folder (`<post>/index.html`, `<post>/zh/index.html`, its own CSS, scripts and
  data) that uses relative links only, so it works under any URL prefix and when opened from disk.
- There is no build step: Pages serves the `main` branch as is (`.nojekyll` turns Jekyll off).

## Preview locally

```bash
python3 -m http.server 8080
```

Then open <http://localhost:8080/>.

## Adding a post

1. Put the post in a new folder named after it, with the English page (the default) at `index.html` and the Chinese
   page at `zh/index.html`.
2. Add a card to `index.html` and a row to the table above.
