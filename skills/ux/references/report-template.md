# report-template — the shared `.html` shell

All three modes render their `.html` from this one skeleton so the reports look like one system. Fill the `<!-- … -->` slots; keep the CSS inline (self-contained). Swap the title/heading per mode and drop in that mode's body (profile: pages + diagrams; audit: count table + ranked issues; fix: applied/asked/skipped + delta).

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><!-- MODE --> — <!-- TARGET --></title>
<style>
  :root { color-scheme: light dark; --fg:#1a1a1a; --bg:#fff; --muted:#666; --line:#e3e3e3;
          --crit:#c0392b; --major:#d68910; --minor:#7f8c8d; --ok:#1e8449; --card:#fafafa; }
  @media (prefers-color-scheme: dark) {
    :root { --fg:#e8e8e8; --bg:#161616; --muted:#9a9a9a; --line:#333; --card:#1e1e1e; } }
  * { box-sizing: border-box; }
  body { font: 15px/1.55 -apple-system, system-ui, sans-serif; color: var(--fg); background: var(--bg);
         max-width: 960px; margin: 0 auto; padding: 2.2rem 1.2rem 5rem; }
  h1 { font-size: 1.6rem; margin: 0 0 .2rem; }
  h2 { font-size: 1.2rem; margin: 2.2rem 0 .6rem; border-bottom: 1px solid var(--line); padding-bottom: .3rem; }
  .sub { color: var(--muted); margin: 0 0 1.6rem; }
  table { border-collapse: collapse; width: 100%; margin: .6rem 0; }
  th, td { text-align: left; padding: .45rem .6rem; border-bottom: 1px solid var(--line); vertical-align: top; }
  th { font-size: .8rem; text-transform: uppercase; letter-spacing: .04em; color: var(--muted); }
  .card { background: var(--card); border: 1px solid var(--line); border-radius: 8px; padding: 1rem 1.2rem; margin: 1rem 0; }
  .tag { display: inline-block; font-size: .72rem; font-weight: 600; padding: .1rem .5rem; border-radius: 999px; color: #fff; }
  .critical { background: var(--crit); } .major { background: var(--major); } .minor { background: var(--minor); }
  .safe { color: var(--ok); } .destructive { color: var(--crit); }
  .num { font-variant-numeric: tabular-nums; }
  code, pre { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
  pre.mermaid { background: var(--card); border: 1px solid var(--line); border-radius: 8px; padding: 1rem; overflow-x: auto; }
</style>
</head>
<body>
  <h1><!-- MODE --> · <!-- TARGET --></h1>
  <p class="sub"><!-- coverage / sources / generated note --></p>

  <!-- MODE BODY -->

  <!-- Diagrams: emit each as <pre class="mermaid"> holding the stateDiagram-v2 source. -->
  <!-- ponytail: mermaid renders via the CDN loader below; offline it degrades to readable text. -->
  <!--          One external dep; drop the <script> for strict-offline and the source still reads fine. -->
  <script type="module">
    import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";
    mermaid.initialize({ startOnLoad: true, theme: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "default" });
  </script>
</body>
</html>
```

## Per-mode body

- **profile** — one `<h2>` per page with a facts table (route/file/canLeave/persistence/connectsTo), then a `.card` per state (primary action + determinability, info priority, actions with class tags and feedback), then the page's `<pre class="mermaid">` diagram.
- **audit** — the count table (per page + total, tier columns) at top, then the ranked `issues[]` as a table (priority · tier tag · route/state/action · gap · principle). Rows with a non-null `asks` get a marker.
- **fix** — `applied` / `asked` / `skipped` sections, build/test results, and the `delta` (before → after counts) as the headline.
