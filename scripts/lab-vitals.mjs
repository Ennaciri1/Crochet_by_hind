#!/usr/bin/env node
/**
 * Lab speed and layout check, run in your own Chrome without any extra download.
 *
 *   node scripts/lab-vitals.mjs                                   # the live site, a few key pages
 *   node scripts/lab-vitals.mjs --base http://localhost:3000      # a local `npm start`
 *   node scripts/lab-vitals.mjs --pages /,/blog/yarn-weight-chart --shots ./shots --json out.json
 *   node scripts/lab-vitals.mjs --pages all --layout-only        # every sitemap page, layout checks only
 *   options: --runs 3 (median of 3 loads) · --detail (bytes per host) · --block "*adsbygoogle*" · --no-layout
 *
 * Why this exists: Google's PageSpeed Insights API (no key) is often over its shared daily quota, and
 * Search Console has no Core Web Vitals field data for this site yet. This opens each page in a headless
 * Chrome, the way Lighthouse does, and reports:
 *   - phone (slow 4G, CPU slowed 4×) and desktop: time to first byte, first paint, Largest Contentful Paint,
 *     layout shift (CLS), blocking time (TBT, the lab stand-in for INP), requests and kilobytes;
 *   - at 360, 768 and 1280 px wide: sideways scrolling and tap targets smaller than 24 × 24 px.
 * These are LAB numbers, not real-visitor data (Chrome's CrUX). Throttling here is DevTools-style, so the
 * figures run a little different from PageSpeed's simulated ones; compare runs of this script with each other.
 * It only reads pages and changes nothing.
 */
import { spawn } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const BASE = flag("base", "https://www.crochethenouda.com").replace(/\/$/, "");
const PAGES_FLAG = flag(
  "pages",
  "/,/blog,/category/amigurumi,/blog/sunflower-granny-square-crochet-cardigan,/blog/crochet-game-controller-pattern,/blog/yarn-weight-chart,/shop",
).split(",");
const SHOTS = flag("shots", "");
const PAGES =
  PAGES_FLAG[0] === "all"
    ? [...(await (await fetch(BASE + "/sitemap.xml")).text()).matchAll(/<loc>([^<]+)<\/loc>/g)]
        .map((m) => m[1])
        .filter((u) => !/\.(webp|png|jpe?g|avif)$/i.test(u))
        .map((u) => new URL(u).pathname)
    : PAGES_FLAG;
const JSON_OUT = flag("json", "");
const RUNS = Number(flag("runs", "1"));
// --block "*adsbygoogle*,*googletagmanager*" leaves those scripts out, to see what they cost.
const BLOCK = flag("block", "").split(",").filter(Boolean);
const CHROME = flag("chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
const PORT = 9333;

const PROFILES = {
  mobile: {
    metrics: { width: 412, height: 823, deviceScaleFactor: 1.75, mobile: true },
    ua: "Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
    cpu: 4,
    net: { offline: false, latency: 150, downloadThroughput: (1638.4 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 },
  },
  desktop: {
    metrics: { width: 1350, height: 940, deviceScaleFactor: 1, mobile: false },
    ua: "",
    cpu: 1,
    net: { offline: false, latency: 40, downloadThroughput: (10240 * 1024) / 8, uploadThroughput: (10240 * 1024) / 8 },
  },
};

// Collected inside the page from the first byte on.
const OBSERVERS = `
window.__m = { lcp: 0, lcpEl: "", cls: 0, long: [] };
new PerformanceObserver(l => { for (const e of l.getEntries()) { window.__m.lcp = e.startTime;
  const el = e.element; window.__m.lcpEl = el ? (el.tagName.toLowerCase() + (el.className ? "." + String(el.className).split(" ")[0] : "") + (el.currentSrc ? " " + el.currentSrc.slice(0, 90) : "")) : ""; } })
  .observe({ type: "largest-contentful-paint", buffered: true });
let s = 0, last = 0, first = 0;
new PerformanceObserver(l => { for (const e of l.getEntries()) { if (e.hadRecentInput) continue;
  if (e.startTime - last > 1000 || e.startTime - first > 5000) { s = 0; first = e.startTime; }
  s += e.value; last = e.startTime; window.__m.cls = Math.max(window.__m.cls, s); } })
  .observe({ type: "layout-shift", buffered: true });
new PerformanceObserver(l => { for (const e of l.getEntries()) window.__m.long.push([e.startTime, e.duration]); })
  .observe({ type: "longtask", buffered: true });
`;

const COLLECT = `(() => {
  const n = performance.getEntriesByType("navigation")[0];
  const fcp = (performance.getEntriesByName("first-contentful-paint")[0] || {}).startTime || 0;
  const res = performance.getEntriesByType("resource");
  const bytes = res.reduce((a, r) => a + (r.transferSize || 0), n.transferSize || 0);
  const tbt = window.__m.long.filter(([t]) => t >= fcp).reduce((a, [, d]) => a + Math.max(0, d - 50), 0);
  const groups = {};
  for (const r of res) {
    const host = new URL(r.name).host === location.host ? "site" : new URL(r.name).host;
    const path = r.name.split("?")[0];
    const kind = path.endsWith(".js") || r.initiatorType === "script" ? "js" : path.endsWith(".css") ? "css" : /font|woff/.test(path) ? "font" : r.initiatorType === "img" || /_next.image|webp|png|jpg|jpeg|avif|gif|svg/.test(path) ? "img" : r.initiatorType;
    const k = host + " " + kind;
    groups[k] = groups[k] || { n: 0, kb: 0 };
    groups[k].n++; groups[k].kb += (r.transferSize || 0) / 1024;
  }
  for (const g of Object.values(groups)) g.kb = Math.round(g.kb);
  return { ttfb: n.responseStart, fcp, lcp: window.__m.lcp, lcpEl: window.__m.lcpEl, cls: window.__m.cls, tbt,
    requests: res.length + 1, kb: Math.round(bytes / 1024), htmlKb: Math.round((n.decodedBodySize || 0) / 1024),
    domNodes: document.getElementsByTagName("*").length, groups };
})()`;

const LAYOUT = `(() => {
  const vw = document.documentElement.clientWidth;
  const wide = [];
  for (const el of document.body.querySelectorAll("*")) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.right > vw + 1 && getComputedStyle(el).position !== "fixed") {
      let p = el.parentElement, clipped = false;
      while (p && p !== document.body) { const o = getComputedStyle(p).overflowX; if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") { clipped = true; break; } p = p.parentElement; }
      if (!clipped) wide.push(el.tagName.toLowerCase() + (el.className ? "." + String(el.className).split(" ")[0] : "") + " right=" + Math.round(r.right));
    }
  }
  const small = [];
  for (const el of document.querySelectorAll("a[href], button, input, select, textarea, summary, [role=button]")) {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (!r.width || !r.height || cs.visibility === "hidden" || cs.display === "none") continue;
    // Inline text links inside a sentence are exempt from the 24 px rule (WCAG 2.5.8).
    if (cs.display === "inline" && el.closest("p, li, td, figcaption, blockquote")) continue;
    if (r.width < 24 || r.height < 24) small.push((el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 40) + " " + Math.round(r.width) + "x" + Math.round(r.height));
  }
  return { scrollX: document.documentElement.scrollWidth > vw, vw, docWidth: document.documentElement.scrollWidth, wide: wide.slice(0, 6), small: [...new Set(small)].slice(0, 12), smallCount: small.length };
})()`;

function cdp(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const waiting = new Map();
  const listeners = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && waiting.has(msg.id)) {
      const { resolve, reject } = waiting.get(msg.id);
      waiting.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else if (msg.method && listeners.has(msg.method)) {
      for (const fn of listeners.get(msg.method)) fn(msg.params);
    }
  };
  return {
    open: new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }),
    send: (method, params = {}) => new Promise((resolve, reject) => { const i = ++id; waiting.set(i, { resolve, reject }); ws.send(JSON.stringify({ id: i, method, params })); }),
    once: (method, ms = 60000) => new Promise((resolve) => {
      const t = setTimeout(() => resolve(null), ms);
      const fn = (p) => { clearTimeout(t); listeners.set(method, (listeners.get(method) || []).filter((f) => f !== fn)); resolve(p); };
      listeners.set(method, [...(listeners.get(method) || []), fn]);
    }),
    close: () => ws.close(),
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function newPage() {
  const res = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" });
  const t = await res.json();
  const c = cdp(t.webSocketDebuggerUrl);
  await c.open;
  c.targetId = t.id;
  return c;
}
const closePage = (c) => { c.close(); return fetch(`http://127.0.0.1:${PORT}/json/close/${c.targetId}`).catch(() => {}); };

async function measure(path, profileName) {
  const p = PROFILES[profileName];
  const c = await newPage();
  await c.send("Page.enable");
  await c.send("Network.enable");
  await c.send("Network.clearBrowserCache");
  await c.send("Network.clearBrowserCookies");
  if (BLOCK.length) await c.send("Network.setBlockedURLs", { urls: BLOCK });
  await c.send("Emulation.setDeviceMetricsOverride", p.metrics);
  if (p.ua) await c.send("Emulation.setUserAgentOverride", { userAgent: p.ua });
  await c.send("Emulation.setCPUThrottlingRate", { rate: p.cpu });
  await c.send("Network.emulateNetworkConditions", p.net);
  await c.send("Page.addScriptToEvaluateOnNewDocument", { source: OBSERVERS });
  const loaded = c.once("Page.loadEventFired", 90000);
  await c.send("Page.navigate", { url: BASE + path });
  await loaded;
  await sleep(4000); // let late images, fonts and ads settle, as Lighthouse waits for network quiet
  const { result } = await c.send("Runtime.evaluate", { expression: COLLECT, returnByValue: true });
  if (SHOTS && profileName === "mobile") {
    const shot = await c.send("Page.captureScreenshot", { format: "png" });
    writeFileSync(join(SHOTS, `${slug(path)}-mobile.png`), Buffer.from(shot.data, "base64"));
  }
  await closePage(c);
  return result.value;
}

async function layout(path, width) {
  const c = await newPage();
  await c.send("Page.enable");
  await c.send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 800 });
  const loaded = c.once("Page.loadEventFired", 60000);
  await c.send("Page.navigate", { url: BASE + path });
  await loaded;
  await sleep(1500);
  const { result } = await c.send("Runtime.evaluate", { expression: LAYOUT, returnByValue: true });
  if (SHOTS) {
    const shot = await c.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    writeFileSync(join(SHOTS, `${slug(path)}-${width}.png`), Buffer.from(shot.data, "base64"));
  }
  await closePage(c);
  return result.value;
}

const slug = (p) => (p === "/" ? "home" : p.replace(/^\//, "").replace(/\//g, "_"));
const ms = (v) => `${(v / 1000).toFixed(2)} s`;
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

const dir = mkdtempSync(join(tmpdir(), "lab-vitals-"));
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${dir}`, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "about:blank"], { stdio: "ignore" });
const out = { base: BASE, checkedAt: new Date().toISOString(), pages: [] };
try {
  for (let i = 0; i < 40; i++) {
    try { await fetch(`http://127.0.0.1:${PORT}/json/version`); break; } catch { await sleep(250); }
  }
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  for (const path of PAGES) {
    const row = { path };
    const perf = !args.includes("--layout-only");
    for (const prof of perf ? ["mobile", "desktop"] : []) {
      const runs = [];
      for (let r = 0; r < RUNS; r++) runs.push(await measure(path, prof));
      const pick = runs.find((x) => x.lcp === median(runs.map((y) => y.lcp)));
      row[prof] = pick;
    }
    row.layout = {};
    if (!args.includes("--no-layout")) for (const w of [360, 768, 1280]) row.layout[w] = await layout(path, w);
    out.pages.push(row);
    const m = row.mobile, d = row.desktop;
    console.log(`\n${path}`);
    if (perf) console.log(`  phone   TTFB ${ms(m.ttfb)} · FCP ${ms(m.fcp)} · LCP ${ms(m.lcp)} · CLS ${m.cls.toFixed(3)} · TBT ${Math.round(m.tbt)} ms · ${m.requests} req · ${m.kb} KB`);
    if (perf) console.log(`          LCP element: ${m.lcpEl || "(none)"} · HTML ${m.htmlKb} KB unzipped · ${m.domNodes} DOM nodes`);
    if (perf && args.includes("--detail")) console.log("          " + Object.entries(m.groups).sort((a, b) => b[1].kb - a[1].kb).map(([k, g]) => `${k} ${g.n}×/${g.kb} KB`).join(" · "));
    if (perf) console.log(`  desktop TTFB ${ms(d.ttfb)} · FCP ${ms(d.fcp)} · LCP ${ms(d.lcp)} · CLS ${d.cls.toFixed(3)} · TBT ${Math.round(d.tbt)} ms · ${d.requests} req · ${d.kb} KB`);
    for (const [w, l] of Object.entries(row.layout)) {
      console.log(`  ${w}px    sideways scroll: ${l.scrollX ? `YES (page ${l.docWidth}px) ${l.wide.join(", ")}` : "no"} · small tap targets: ${l.smallCount}${l.small.length ? " — " + l.small.join(" | ") : ""}`);
    }
  }
  if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(out, null, 2));
} finally {
  chrome.kill();
  await sleep(500);
  rmSync(dir, { recursive: true, force: true });
}
