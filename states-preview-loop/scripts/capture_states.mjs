#!/usr/bin/env node
// Capture UI states at several viewport widths with Playwright and write a states.html contact sheet.
// Dependency: Playwright installed in the current project (see --help). No other packages.
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const HELP = `capture_states.mjs - screenshot UI states at several widths and build states.html

Usage:
  node capture_states.mjs --url <url> --widths 390,1280 --out <folder> [options]
  node capture_states.mjs --config states.json --out <folder> [options]

Options:
  --url <url>          One page to capture; the state is named "default" (or --name).
  --name <state>       State name for --url. Default: default
  --config <file>      JSON: {"widths":[390,1280],"height":900,
                              "states":[{"name":"normal","url":"..."},{"name":"empty","url":"..."}]}
  --widths <list>      Comma-separated viewport widths in px. Overrides config widths.
  --height <px>        Viewport height. Default: 900 (or config "height").
  --out <folder>       Output folder (required). Only <state>-<width>.png and states.html are written.
  --full-page          Capture the full scrollable page instead of the viewport.
  --wait-ms <ms>       Extra wait after load before each screenshot. Default: 300
  --timeout <ms>       Navigation timeout. Default: 30000
  --allow-remote       Allow non-loopback http(s) URLs. Default: only localhost, 127.0.0.1, [::1] and file: URLs.
  --dry-run            Validate input and print the planned matrix; do not launch a browser or write files.
  -h, --help           Show this help and exit without writing anything.

Network: requests to any origin other than the state URLs' own origins are blocked.

Setup (project-local, no global installs), run in your project folder:
  npm i -D playwright
  npx playwright install chromium
Run this script from that project folder so Node can resolve "playwright".`;

function fail(message) {
  console.error(`capture_states: ${message}\nRun with --help for usage.`);
  process.exit(2);
}

function parseArgs(argv) {
  const opts = { name: 'default', waitMs: 300, timeout: 30000, fullPage: false, allowRemote: false, dryRun: false };
  const takes = { '--url': 'url', '--name': 'name', '--config': 'config', '--widths': 'widths',
    '--height': 'height', '--out': 'out', '--wait-ms': 'waitMs', '--timeout': 'timeout' };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') { opts.help = true; continue; }
    if (arg === '--full-page') { opts.fullPage = true; continue; }
    if (arg === '--allow-remote') { opts.allowRemote = true; continue; }
    if (arg === '--dry-run') { opts.dryRun = true; continue; }
    if (!(arg in takes)) fail(`unknown option ${arg}`);
    const value = argv[i + 1];
    if (value === undefined || value.startsWith('--')) fail(`${arg} needs a value`);
    opts[takes[arg]] = value;
    i += 1;
  }
  return opts;
}

function positiveInt(value, label, max) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > max) fail(`${label} must be an integer from 1 to ${max}`);
  return n;
}

function checkUrl(raw, allowRemote) {
  let url;
  try { url = new URL(raw); } catch { fail(`not a valid URL: ${raw}`); }
  if (url.protocol === 'file:') return url;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') fail(`unsupported URL scheme: ${url.protocol}`);
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (!loopback && !allowRemote) fail(`${url.origin} is not a local preview; pass --allow-remote only if approved`);
  return url;
}

async function buildPlan(opts) {
  if (!opts.out) fail('--out is required');
  if (!opts.url === !opts.config) fail('give exactly one of --url or --config');
  let config = {};
  if (opts.config) {
    try { config = JSON.parse(await readFile(opts.config, 'utf8')); } catch (error) { fail(`cannot read config: ${error.message}`); }
  }
  const states = opts.url ? [{ name: opts.name, url: opts.url }] : config.states;
  if (!Array.isArray(states) || states.length === 0) fail('config needs a non-empty "states" array');
  const seen = new Set();
  const planned = states.map((state, index) => {
    if (!state || typeof state.name !== 'string' || typeof state.url !== 'string') fail(`state ${index + 1} needs "name" and "url"`);
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(state.name)) fail(`state name "${state.name}" may use only letters, digits, - and _`);
    if (seen.has(state.name)) fail(`duplicate state name "${state.name}"`);
    seen.add(state.name);
    return { name: state.name, url: checkUrl(state.url, opts.allowRemote) };
  });
  const rawWidths = opts.widths ? opts.widths.split(',') : config.widths;
  if (!Array.isArray(rawWidths) || rawWidths.length === 0) fail('give --widths or config "widths"');
  const widths = [...new Set(rawWidths.map((w) => positiveInt(String(w).trim(), 'width', 7680)))];
  const height = positiveInt(opts.height ?? config.height ?? 900, 'height', 4320);
  return {
    states: planned, widths, height, out: resolve(opts.out), fullPage: opts.fullPage,
    waitMs: positiveInt(opts.waitMs, '--wait-ms', 600000), timeout: positiveInt(opts.timeout, '--timeout', 600000),
  };
}

function loadPlaywright() {
  try {
    return createRequire(join(process.cwd(), 'package.json'))('playwright');
  } catch {
    console.error('capture_states: Playwright is not installed in this folder.\n'
      + 'In your project folder run:\n  npm i -D playwright\n  npx playwright install chromium\n'
      + 'Then run this script from that folder. Do not install it globally.');
    process.exit(3);
  }
}

const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function contactSheet(plan, results) {
  const head = plan.widths.map((w) => `<th scope="col">${w}px</th>`).join('');
  const rows = plan.states.map((state) => {
    const cells = plan.widths.map((w) => {
      const r = results.get(`${state.name}@${w}`);
      if (!r.ok) return `<td class="error">Not captured: ${escapeHtml(r.error)}</td>`;
      return `<td><a href="${r.file}"><img src="${r.file}" width="${Math.round(w / 2)}" alt="${escapeHtml(state.name)} at ${w}px" loading="lazy"></a></td>`;
    }).join('');
    return `<tr><th scope="row">${escapeHtml(state.name)}<small>${escapeHtml(state.url.href)}</small></th>${cells}</tr>`;
  }).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self'; style-src 'unsafe-inline'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>UI states</title>
<style>
body{font:14px/1.5 system-ui,sans-serif;margin:16px;color:#1f2933}
table{border-collapse:collapse}th,td{border:1px solid #d5dde3;padding:8px;vertical-align:top;text-align:left}
thead th{position:sticky;top:0;background:#f5f7f9}small{display:block;color:#52606d;font-weight:400;word-break:break-all;max-width:220px}
img{display:block;height:auto}.error{color:#b42318}
</style>
</head>
<body>
<h1>UI states</h1>
<p>Rows are states, columns are viewport widths (height ${plan.height}px${plan.fullPage ? ', full page' : ''}), shown at 50% scale; click an image for full size. Captured ${escapeHtml(new Date().toISOString())}. Screenshots show rendering only; interactions are not verified.</p>
<table>
<thead><tr><th scope="col">State</th>${head}</tr></thead>
<tbody>
${rows}
</tbody>
</table>
</body>
</html>
`;
}

async function capture(plan) {
  const { chromium } = loadPlaywright();
  await mkdir(plan.out, { recursive: true });
  const allowed = new Set(plan.states.map((s) => s.url.origin));
  const browser = await chromium.launch();
  const results = new Map();
  try {
    for (const width of plan.widths) {
      const context = await browser.newContext({ viewport: { width, height: plan.height } });
      await context.route('**/*', (route) => {
        const target = new URL(route.request().url());
        const ok = target.protocol === 'data:' || target.protocol === 'blob:' || allowed.has(target.origin);
        return ok ? route.continue() : route.abort('blockedbyclient');
      });
      const page = await context.newPage();
      for (const state of plan.states) {
        const file = `${state.name}-${width}.png`;
        try {
          const response = await page.goto(state.url.href, { waitUntil: 'load', timeout: plan.timeout });
          if (response && !response.ok()) throw new Error(`HTTP ${response.status()}`);
          await page.waitForTimeout(plan.waitMs);
          await page.screenshot({ path: join(plan.out, file), fullPage: plan.fullPage });
          results.set(`${state.name}@${width}`, { ok: true, file });
          console.log(`captured ${file}`);
        } catch (error) {
          results.set(`${state.name}@${width}`, { ok: false, error: error.message.split('\n')[0] });
          console.error(`failed ${state.name} at ${width}px: ${error.message.split('\n')[0]}`);
        }
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
  const sheet = join(plan.out, 'states.html');
  await writeFile(sheet, contactSheet(plan, results), 'utf8');
  const failed = [...results.values()].filter((r) => !r.ok).length;
  console.log(`${results.size - failed}/${results.size} screenshots captured. Contact sheet: ${sheet}`);
  return failed === 0 ? 0 : 1;
}

const opts = parseArgs(process.argv.slice(2));
if (opts.help) {
  console.log(HELP);
  process.exit(0);
}
const plan = await buildPlan(opts);
if (opts.dryRun) {
  console.log(`dry run: ${plan.states.length} state(s) x ${plan.widths.length} width(s), height ${plan.height}px`);
  for (const state of plan.states) for (const w of plan.widths) console.log(`  ${state.name}-${w}.png  <- ${state.url.href}`);
  console.log(`  states.html -> ${plan.out}`);
  process.exit(0);
}
process.exit(await capture(plan));
