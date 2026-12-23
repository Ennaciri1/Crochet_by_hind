#!/usr/bin/env node
/**
 * Draws the pictures for four free tutorials written for the winter 2026–27 calendar: yarn weights,
 * blocking granny squares, common crochet mistakes and amigurumi basics. Each gets a 4:5 cover
 * (Pinterest pins the cover) and one wide diagram for the body.
 *
 * Why: AdSense refused the site as "low value content". Free, useful tutorials with original
 * pictures are the part of that we can add ourselves. Every number drawn here is the same as in the
 * article text, so picture and words always agree.
 *
 *   1. node scripts/visual-guides/make-free-tutorials.mjs   → one .html per picture in <tmp>/visual-guides-free
 *   2. it prints the headless Chrome command that turns each one into a PNG in content/visual-guides/
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const dir = path.join(os.tmpdir(), "visual-guides-free");
fs.mkdirSync(dir, { recursive: true });

const C = {
  bg: "#fffdfa", ink: "#2b2320", soft: "#5a4d46", muted: "#8a7c73", line: "#f0e4dc", red: "#d62839",
  redSoft: "#ffe9ec", yellow: "#ffc93c", yellowSoft: "#fff4d1", cream: "#fff5ef", brown: "#6b3f22",
  mint: "#3fc79a", mintSoft: "#dcf6ec", sky: "#4dabf7", skySoft: "#e1f0fd", lilac: "#9b7be0", peach: "#ff9f68",
};

const page = (w, h, title, sub, body) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${w}px;height:${h}px;background:${C.bg};color:${C.ink};font-family:"Source Serif 4",Georgia,serif}
.wrap{position:relative;width:${w}px;height:${h}px;padding:48px 56px 40px;display:flex;flex-direction:column}
h1{font-family:"Bricolage Grotesque",sans-serif;font-weight:800;font-size:${w < 1100 ? 52 : 44}px;letter-spacing:-.5px;line-height:1.05}
.sub{font-size:22px;color:${C.soft};margin-top:12px;line-height:1.35}
.stage{flex:1;position:relative;margin-top:26px}
.foot{display:flex;justify-content:space-between;align-items:center;font-family:"Bricolage Grotesque",sans-serif;font-size:18px;color:${C.muted};border-top:2px dashed ${C.line};padding-top:14px}
.foot b{color:${C.red};font-weight:700}
.g{font-family:"Bricolage Grotesque",sans-serif}
</style></head><body><div class="wrap"><h1>${title}</h1><div class="sub">${sub}</div><div class="stage">${body}</div>
<div class="foot"><span><b>Crochet by Henouda</b> · crochethenouda.com</span><span>US crochet terms</span></div></div></body></html>`;

const out = [];
const save = (name, w, h, html) => { fs.writeFileSync(path.join(dir, name + ".html"), html); out.push([name, w, h]); };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

/* ---------- 1. Yarn weight chart (cover, 4:5) ---------- */
// Craft Yarn Council standard yarn weight system; hooks match the table in the hook sizes chart post.
export const YARN_WEIGHTS = [
  { n: 0, name: "Lace", also: "lace · crochet thread", hook: "steel–2.25 mm", us: "steel hooks, B-1", gauge: "see pattern", w: 2 },
  { n: 1, name: "Super fine", also: "fingering · sock · 4 ply", hook: "2.25–3.5 mm", us: "B-1 to E-4", gauge: "21–32 sc", w: 4 },
  { n: 2, name: "Fine", also: "sport · baby · 5 ply", hook: "3.5–4.5 mm", us: "E-4 to 7", gauge: "16–20 sc", w: 6 },
  { n: 3, name: "Light", also: "DK · light worsted · 8 ply", hook: "4.5–5.5 mm", us: "7 to I-9", gauge: "12–17 sc", w: 8.5 },
  { n: 4, name: "Medium", also: "worsted · aran · 10 ply", hook: "5.5–6.5 mm", us: "I-9 to K-10½", gauge: "11–14 sc", w: 11 },
  { n: 5, name: "Bulky", also: "chunky · craft · 12 ply", hook: "6.5–9 mm", us: "K-10½ to M/N-13", gauge: "8–11 sc", w: 15 },
  { n: 6, name: "Super bulky", also: "super chunky · roving", hook: "9–15 mm", us: "M/N-13 to P/Q", gauge: "7–9 sc", w: 20 },
  { n: 7, name: "Jumbo", also: "jumbo · roving", hook: "15 mm and up", us: "P/Q and larger", gauge: "6 sc or fewer", w: 26 },
];
{
  const W = 1000, H = 1250, sw = W - 112;
  const colors = [C.lilac, C.sky, C.mint, C.yellow, C.peach, C.red, "#c0587e", C.brown];
  const rowH = 104, top = 52;
  let rows = `<text x="0" y="22" class="g" font-size="17" font-weight="700" fill="${C.muted}" letter-spacing="1">WEIGHT</text>
    <text x="350" y="22" class="g" font-size="17" font-weight="700" fill="${C.muted}" letter-spacing="1">THICKNESS</text>
    <text x="560" y="22" class="g" font-size="17" font-weight="700" fill="${C.muted}" letter-spacing="1">HOOK</text>
    <text x="${sw}" y="22" text-anchor="end" class="g" font-size="17" font-weight="700" fill="${C.muted}" letter-spacing="1">GAUGE*</text>`;
  YARN_WEIGHTS.forEach((y, i) => {
    const cy = top + i * rowH + rowH / 2;
    const col = colors[i];
    if (i % 2 === 0) rows += `<rect x="-14" y="${cy - rowH / 2 + 4}" width="${sw + 28}" height="${rowH - 8}" rx="14" fill="${C.cream}"/>`;
    rows += `<circle cx="30" cy="${cy}" r="26" fill="${col}"/><text x="30" y="${cy + 10}" text-anchor="middle" class="g" font-size="28" font-weight="800" fill="#fff">${y.n}</text>`;
    rows += `<text x="74" y="${cy - 4}" class="g" font-size="27" font-weight="800" fill="${C.ink}">${esc(y.name)}</text>`;
    rows += `<text x="74" y="${cy + 24}" font-size="17" fill="${C.soft}">${esc(y.also)}</text>`;
    const x0 = 350, x1 = 530;
    const d = `M${x0} ${cy + 6} C ${x0 + 45} ${cy - 16}, ${x0 + 90} ${cy + 22}, ${x0 + 135} ${cy - 2} S ${x1 - 10} ${cy - 10}, ${x1} ${cy + 2}`;
    rows += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${y.w}" stroke-linecap="round"/>`;
    if (y.w >= 6) rows += `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="${Math.max(1.5, y.w * 0.18)}" stroke-dasharray="${y.w * 0.5} ${y.w * 0.9}" stroke-linecap="round"/>`;
    rows += `<text x="560" y="${cy - 4}" class="g" font-size="24" font-weight="700" fill="${C.ink}">${esc(y.hook)}</text>`;
    rows += `<text x="560" y="${cy + 24}" font-size="17" fill="${C.soft}">${esc(y.us)}</text>`;
    rows += `<text x="${sw}" y="${cy + 8}" text-anchor="end" class="g" font-size="21" font-weight="700" fill="${i === 0 ? C.muted : C.red}">${esc(y.gauge)}</text>`;
  });
  rows += `<text x="0" y="${top + 8 * rowH + 36}" font-size="17" fill="${C.soft}">* Single crochet stitches in 10 cm (4 in). Ranges follow the Craft Yarn Council’s standard</text>
    <text x="0" y="${top + 8 * rowH + 60}" font-size="17" fill="${C.soft}">yarn weight system. Your pattern’s own gauge always comes first.</text>`;
  save("yarn-weight-chart-cover", W, H, page(W, H, "Yarn weight chart for crochet", "The eight standard weights, the hook to start with and the usual gauge.", `<svg width="${sw}" height="900" viewBox="-14 0 ${sw + 28} 900" overflow="visible">${rows}</svg>`));
}

/* ---------- 2. How to read a yarn label (body) ---------- */
{
  const W = 1200, H = 820;
  // The label: a wide band, as wrapped around a ball. Example values only (a medium #4 cotton).
  const L = { x: 24, y: 30, w: 540, h: 470 };
  const pin = (n, x, y) => `<circle cx="${x}" cy="${y}" r="17" fill="${C.red}"/><text x="${x}" y="${y + 7}" text-anchor="middle" class="g" font-size="20" font-weight="800" fill="#fff">${n}</text>`;
  let s = `<rect x="${L.x}" y="${L.y}" width="${L.w}" height="${L.h}" rx="22" fill="${C.mintSoft}" stroke="${C.mint}" stroke-width="3"/>
  <rect x="${L.x + 18}" y="${L.y + 18}" width="${L.w - 36}" height="${L.h - 36}" rx="14" fill="#fff" stroke="#cfeee1" stroke-width="2"/>
  <text x="${L.x + 44}" y="${L.y + 72}" class="g" font-size="34" font-weight="800" fill="${C.ink}">Example Cotton</text>
  <text x="${L.x + 44}" y="${L.y + 104}" font-size="20" fill="${C.soft}">example label, not a real brand</text>
  <!-- 1 weight symbol: a skein with the number -->
  <g transform="translate(${L.x + 430},${L.y + 78})">
    <ellipse cx="0" cy="0" rx="46" ry="34" fill="${C.yellowSoft}" stroke="${C.ink}" stroke-width="3"/>
    <path d="M-36 -19 Q0 -11 36 -19 M-36 21 Q0 29 36 21" fill="none" stroke="${C.ink}" stroke-width="2"/>
    <text x="0" y="10" text-anchor="middle" class="g" font-size="30" font-weight="800" fill="${C.ink}">4</text>
    <text x="0" y="56" text-anchor="middle" class="g" font-size="15" font-weight="800" fill="${C.ink}" letter-spacing="1">MEDIUM</text>
  </g>
  <!-- 2 fiber, 3 weight and length -->
  <text x="${L.x + 44}" y="${L.y + 166}" class="g" font-size="24" font-weight="700" fill="${C.ink}">100% cotton</text>
  <text x="${L.x + 44}" y="${L.y + 206}" class="g" font-size="24" font-weight="700" fill="${C.ink}">100 g / 3.5 oz · 180 m / 197 yd</text>
  <!-- 4 gauge square -->
  <g transform="translate(${L.x + 44},${L.y + 240})">
    <rect x="0" y="0" width="120" height="120" fill="${C.cream}" stroke="${C.ink}" stroke-width="2.5"/>
    ${[1, 2, 3].map((k) => `<line x1="${k * 30}" y1="0" x2="${k * 30}" y2="120" stroke="#e2cfc0" stroke-width="2"/><line x1="0" y1="${k * 30}" x2="120" y2="${k * 30}" stroke="#e2cfc0" stroke-width="2"/>`).join("")}
    <text x="60" y="-10" text-anchor="middle" font-size="16" fill="${C.soft}">10 cm / 4 in</text>
    <text x="140" y="52" class="g" font-size="22" font-weight="700" fill="${C.ink}">13 sc</text>
    <text x="140" y="82" class="g" font-size="22" font-weight="700" fill="${C.ink}">× 15 rows</text>
  </g>
  <!-- 5 hook -->
  <g transform="translate(${L.x + 320},${L.y + 236})">
    <path d="M0 80 L150 6" stroke="${C.sky}" stroke-width="11" stroke-linecap="round"/>
    <path d="M150 6 q12 -8 6 8 q-6 8 -14 0" fill="none" stroke="${C.sky}" stroke-width="7" stroke-linecap="round"/>
    <text x="10" y="118" class="g" font-size="22" font-weight="700" fill="${C.ink}">5.5 mm (I-9)</text>
  </g>
  <!-- 6 color + dye lot, 7 care -->
  <text x="${L.x + 44}" y="${L.y + 410}" class="g" font-size="20" font-weight="700" fill="${C.ink}">Color 012 Sage · Lot 4471B</text>
  <g transform="translate(${L.x + 362},${L.y + 388})" stroke="${C.ink}" stroke-width="2.5" fill="none">
    <path d="M0 0 L6 30 L40 30 L46 0"/><path d="M2 8 q6 -6 11 0 q6 6 11 0 q6 -6 11 0 q6 6 9 0"/><text x="23" y="25" text-anchor="middle" font-size="13" stroke="none" fill="${C.ink}">30°</text>
    <path d="M64 30 L84 -2 L104 30 Z"/><path d="M64 -2 L104 30 M104 -2 L64 30"/>
    <rect x="122" y="-2" width="32" height="32"/><line x1="128" y1="14" x2="148" y2="14"/>
  </g>
  ${pin(1, L.x + 494, L.y + 50)}${pin(2, L.x + 6, L.y + 159)}${pin(3, L.x + 6, L.y + 199)}${pin(4, L.x + 6, L.y + 300)}${pin(5, L.x + 494, L.y + 226)}${pin(6, L.x + 6, L.y + 403)}${pin(7, L.x + L.w - 6, L.y + 403)}`;
  const notes = [
    ["Weight number", "Match it to the weight your pattern asks for."],
    ["Fiber", "Cotton holds its shape; wool felts in hot water."],
    ["Weight and length", "Buy by length (yards or meters), not by grams."],
    ["Gauge square", "Stitches and rows in 10 cm (4 in)."],
    ["Hook size", "A starting point: change it to get gauge."],
    ["Color and dye lot", "Buy one color all from the same lot."],
    ["Care symbols", "How to wash it, and how gently to block it."],
  ];
  let n = "";
  notes.forEach(([t, d], i) => {
    const y = 40 + i * 70;
    n += `${pin(i + 1, 620, y + 10)}<text x="652" y="${y + 6}" class="g" font-size="22" font-weight="800" fill="${C.ink}">${t}</text><text x="652" y="${y + 34}" font-size="18" fill="${C.soft}">${esc(d)}</text>`;
  });
  save("yarn-label", W, H, page(W, H, "How to read a yarn label", "Everything you need to match a yarn to a pattern is printed on the ball band.", `<svg width="${W - 112}" height="560" viewBox="0 0 ${W - 112} 560">${s}${n}</svg>`));
}

/* ---------- granny square helper ---------- */
function granny(cx, cy, size, rounds = 4) {
  const cols = [C.yellow, C.red, C.mint, "#f3e3d3"];
  let g = "";
  for (let r = rounds - 1; r >= 0; r--) {
    const half = (size / 2) * ((r + 1) / rounds);
    g += `<rect x="${cx - half}" y="${cy - half}" width="${half * 2}" height="${half * 2}" rx="${Math.max(4, half * 0.08)}" fill="${cols[r % cols.length]}"/>`;
    // clusters: short white gaps along each side suggest 3-dc groups
    if (r > 0) {
      const inner = (size / 2) * (r / rounds) + (size / rounds) * 0.25;
      g += `<rect x="${cx - inner}" y="${cy - inner}" width="${inner * 2}" height="${inner * 2}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-dasharray="${size / 16} ${size / 40}"/>`;
    }
  }
  return g;
}
const pinHead = (x, y, col = C.red) => `<line x1="${x}" y1="${y}" x2="${x + 9}" y2="${y - 16}" stroke="#9aa3ab" stroke-width="3" stroke-linecap="round"/><circle cx="${x + 10}" cy="${y - 18}" r="8" fill="${col}" stroke="#fff" stroke-width="2"/>`;

/* ---------- 3. How to block granny squares (cover, 4:5) ---------- */
{
  const W = 1000, H = 1250, sw = W - 112;
  const B = 700, bx = (sw - B) / 2, by = 10, grid = B / 14;
  let s = `<rect x="${bx}" y="${by}" width="${B}" height="${B}" rx="18" fill="${C.skySoft}"/>`;
  for (let k = 1; k < 14; k++) s += `<line x1="${bx + k * grid}" y1="${by}" x2="${bx + k * grid}" y2="${by + B}" stroke="#c4def6" stroke-width="2"/><line x1="${bx}" y1="${by + k * grid}" x2="${bx + B}" y2="${by + k * grid}" stroke="#c4def6" stroke-width="2"/>`;
  const sq = grid * 10, sx = bx + grid * 2, sy = by + grid * 2, cx = sx + sq / 2, cy = sy + sq / 2;
  // the unblocked square, slightly wavy and smaller, as a ghost outline
  const wav = `M${sx + 18} ${sy + 22} Q ${cx} ${sy + 46} ${sx + sq - 24} ${sy + 16} Q ${sx + sq - 44} ${cy} ${sx + sq - 14} ${sy + sq - 26} Q ${cx} ${sy + sq - 50} ${sx + 26} ${sy + sq - 14} Q ${sx + 46} ${cy} ${sx + 18} ${sy + 22} Z`;
  s += granny(cx, cy, sq, 4);
  s += `<path d="${wav}" fill="none" stroke="${C.ink}" stroke-opacity=".45" stroke-width="3" stroke-dasharray="10 8"/>`;
  // pins: 1 corners, 2 mid-sides, 3 fill-in every grid square
  const p1 = [[sx, sy], [sx + sq, sy], [sx, sy + sq], [sx + sq, sy + sq]];
  const p2 = [[cx, sy], [cx, sy + sq], [sx, cy], [sx + sq, cy]];
  const p3 = [];
  for (let k = 1; k < 10; k++) if (k !== 5) { const t = k * grid; p3.push([sx + t, sy], [sx + t, sy + sq], [sx, sy + t], [sx + sq, sy + t]); }
  p3.forEach(([x, y]) => { s += pinHead(x, y, C.mint); });
  p2.forEach(([x, y]) => { s += pinHead(x, y, C.yellow); });
  p1.forEach(([x, y]) => { s += pinHead(x, y, C.red); });
  // the measurement
  s += `<line x1="${sx}" y1="${by + B - grid * 0.9}" x2="${sx + sq}" y2="${by + B - grid * 0.9}" stroke="${C.ink}" stroke-width="3"/>
  <path d="M${sx} ${by + B - grid * 0.9 - 10} v20 M${sx + sq} ${by + B - grid * 0.9 - 10} v20" stroke="${C.ink}" stroke-width="3"/>
  <rect x="${cx - 110}" y="${by + B - grid * 0.9 - 20}" width="220" height="40" rx="10" fill="#fff"/>
  <text x="${cx}" y="${by + B - grid * 0.9 + 9}" text-anchor="middle" class="g" font-size="24" font-weight="800" fill="${C.ink}">your target size</text>`;
  const leg = [[C.red, "1", "Corners first, to your target size"], [C.yellow, "2", "Then the middle of each side"], [C.mint, "3", "Then fill in about every inch (2.5 cm)"]];
  leg.forEach(([col, n, t], i) => {
    const y = by + B + 60 + i * 56;
    s += `<circle cx="${bx + 22}" cy="${y}" r="20" fill="${col}"/><text x="${bx + 22}" y="${y + 8}" text-anchor="middle" class="g" font-size="22" font-weight="800" fill="#fff">${n}</text><text x="${bx + 58}" y="${y + 9}" class="g" font-size="27" font-weight="700" fill="${C.ink}">${t}</text>`;
  });
  s += `<text x="${bx + B}" y="${by + B + 236}" text-anchor="end" font-size="18" fill="${C.soft}">Dashed line: the same square before blocking</text>`;
  save("block-granny-squares-cover", W, H, page(W, H, "How to block granny squares", "Pin them to one size on a grid, let them dry, and every seam will line up.", `<svg width="${sw}" height="960" viewBox="0 0 ${sw} 960">${s}</svg>`));
}

/* ---------- 4. Wet, spray or steam (body) ---------- */
{
  const W = 1200, H = 780, cw = 340, gap = 24;
  const card = (i, col, soft, title, icon, steps, best) => {
    const x = i * (cw + gap);
    let c = `<rect x="${x}" y="0" width="${cw}" height="470" rx="20" fill="${soft}"/><g transform="translate(${x + cw / 2},86)">${icon}</g>
      <text x="${x + cw / 2}" y="176" text-anchor="middle" class="g" font-size="30" font-weight="800" fill="${C.ink}">${title}</text>`;
    steps.forEach((t, k) => { c += `<text x="${x + 28}" y="${226 + k * 34}" font-size="20" fill="${C.ink}">${k + 1}. ${esc(t)}</text>`; });
    c += `<rect x="${x + 20}" y="376" width="${cw - 40}" height="74" rx="12" fill="#fff"/><text x="${x + 36}" y="406" class="g" font-size="16" font-weight="800" fill="${col}" letter-spacing="1">BEST FOR</text><text x="${x + 36}" y="434" font-size="19" fill="${C.ink}">${esc(best)}</text>`;
    return c;
  };
  const bowl = `<g transform="translate(0,12)"><path d="M-70 -6 h140 a70 56 0 0 1 -140 0 Z" fill="#fff" stroke="${C.sky}" stroke-width="4"/><path d="M-62 4 q16 -10 31 0 q16 10 31 0 q16 -10 31 0 q16 10 31 0" fill="none" stroke="${C.sky}" stroke-width="4"/><path d="M-10 -58 q10 -16 0 -28 q-10 12 0 28 Z M26 -44 q8 -12 0 -22 q-8 10 0 22 Z" fill="${C.sky}"/></g>`;
  const spray = `<rect x="-26" y="-20" width="52" height="76" rx="12" fill="#fff" stroke="${C.mint}" stroke-width="4"/><path d="M-14 -20 v-18 h40 v12 h-14" fill="none" stroke="${C.mint}" stroke-width="4"/><path d="M30 -32 l6 -2 M34 -22 l9 2 M32 -42 l8 -7" stroke="${C.mint}" stroke-width="4" stroke-linecap="round"/><circle cx="54" cy="-30" r="4" fill="${C.mint}"/><circle cx="60" cy="-14" r="4" fill="${C.mint}"/><circle cx="52" cy="-50" r="4" fill="${C.mint}"/>`;
  const iron = `<g transform="translate(0,-14) scale(.78)"><path d="M-70 40 Q-60 -6 -6 -10 H60 V40 Z" fill="#fff" stroke="${C.red}" stroke-width="4"/><path d="M-30 -10 Q-26 -36 4 -36 H40 V-10" fill="none" stroke="${C.red}" stroke-width="4"/><path d="M-40 62 q8 -8 0 -16 M-6 62 q8 -8 0 -16 M28 62 q8 -8 0 -16" fill="none" stroke="${C.muted}" stroke-width="3" stroke-linecap="round"/><line x1="-80" y1="74" x2="80" y2="74" stroke="${C.ink}" stroke-width="3" stroke-dasharray="6 6"/></g>`;
  let s = card(0, C.sky, C.skySoft, "Wet blocking", bowl, ["Soak in cool water", "Press out in a towel", "Pin to size on the grid", "Leave until fully dry"], "wool, cotton and blends");
  s += card(1, C.mint, C.mintSoft, "Spray blocking", spray, ["Pin the dry squares", "Mist until damp", "Smooth the edges", "Leave until fully dry"], "cotton, quick touch-ups");
  s += card(2, C.red, C.redSoft, "Steam blocking", iron, ["Pin the dry squares", "Hover the iron above", "Never press it down", "Cool and dry pinned"], "acrylic (test a square first)");
  s += `<rect x="0" y="494" width="${3 * cw + 2 * gap}" height="64" rx="14" fill="${C.yellowSoft}"/>
    <text x="24" y="534" class="g" font-size="21" font-weight="700" fill="${C.ink}">Steam changes acrylic for good: it gets flatter and drapier. Hot water and rubbing felt wool.</text>`;
  save("blocking-methods", W, H, page(W, H, "Wet, spray or steam?", "Choose the blocking method by fiber. When in doubt, block one test square first.", `<svg width="${W - 112}" height="570" viewBox="0 0 ${W - 112} 570">${s}</svg>`));
}

/* ---------- 5. Common crochet mistakes (cover, 4:5) ---------- */
export const MISTAKES = [
  ["Edges that creep in or out", "Count every row; mark the first and last stitch"],
  ["A tight foundation chain", "Make the chain with a hook one size up"],
  ["Working into one loop by accident", "Go under both loops unless the pattern says not to"],
  ["Losing the start of the round", "Clip a stitch marker into the first stitch"],
  ["Skipping the gauge swatch", "Swatch for anything that has to fit"],
  ["Mixing up US and UK terms", "Check which terms the pattern uses"],
  ["Ends that work loose", "Weave 5 cm (2 in) and change direction"],
  ["A dark, fuzzy first yarn", "Learn on smooth, light worsted"],
];
{
  const W = 1000, H = 1250, sw = W - 112, rowH = 114;
  const cols = [C.red, C.peach, C.yellow, C.mint, C.sky, C.lilac, "#c0587e", C.brown];
  let s = "";
  MISTAKES.forEach(([m, f], i) => {
    const y = i * rowH;
    s += `<rect x="0" y="${y}" width="${sw}" height="${rowH - 14}" rx="18" fill="${i % 2 ? C.cream : "#fff"}" stroke="${C.line}" stroke-width="2"/>
      <circle cx="46" cy="${y + (rowH - 14) / 2}" r="28" fill="${cols[i]}"/><text x="46" y="${y + (rowH - 14) / 2 + 10}" text-anchor="middle" class="g" font-size="30" font-weight="800" fill="#fff">${i + 1}</text>
      <text x="96" y="${y + 40}" class="g" font-size="28" font-weight="800" fill="${C.ink}">${esc(m)}</text>
      <text x="96" y="${y + 74}" font-size="21" fill="${C.soft}"><tspan fill="${C.red}" font-weight="600">Fix:</tspan> ${esc(f)}</text>`;
  });
  save("crochet-mistakes-cover", W, H, page(W, H, "8 common crochet mistakes", "What each one looks like in your work, and the quick fix.", `<svg width="${sw}" height="920" viewBox="0 0 ${sw} 920">${s}</svg>`));
}

/* ---------- 6. Where the first and last stitch go (body) ---------- */
{
  const W = 1200, H = 860, panelW = 520;
  const V = (x, y, col = C.ink) => `<path d="M${x - 14} ${y - 8} L${x} ${y + 6} L${x + 14} ${y - 8}" fill="none" stroke="${col}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const post = (x, yb, h, col) => `<rect x="${x - 7}" y="${yb - h}" width="14" height="${h}" rx="6" fill="${col}"/>`;
  const arrow = (x1, y1, x2, y2, col) => `<path d="M${x1} ${y1} Q ${(x1 + x2) / 2 - 30} ${(y1 + y2) / 2} ${x2} ${y2}" fill="none" stroke="${col}" stroke-width="3" marker-end="url(#ah${col.slice(1)})"/>`;
  const defs = `<defs>${[C.red, C.mint].map((c) => `<marker id="ah${c.slice(1)}" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="${c}"/></marker>`).join("")}</defs>`;
  const step = 50;
  // panel A: single crochet. ch 1 does not count; first sc in the first stitch, last sc in the last stitch.
  let a = `<text x="0" y="24" class="g" font-size="28" font-weight="800" fill="${C.ink}">Single crochet rows</text>
    <text x="0" y="56" font-size="19" fill="${C.soft}">Ch 1 to turn. It does not count as a stitch.</text>`;
  const baseY = 330, x0 = 80;
  for (let k = 0; k < 8; k++) { a += post(x0 + k * step, baseY + 70, 46, "#e7d6c8") + V(x0 + k * step, baseY + 20, C.muted); }
  a += `<circle cx="${x0 - 50}" cy="${baseY - 30}" r="11" fill="none" stroke="${C.muted}" stroke-width="3" stroke-dasharray="4 4"/><text x="${x0 - 50}" y="${baseY - 52}" text-anchor="middle" font-size="16" fill="${C.muted}">ch 1</text>`;
  for (let k = 0; k < 8; k++) { const c = k === 0 || k === 7 ? C.red : C.mint; a += post(x0 + k * step, baseY - 6, 40, c) + V(x0 + k * step, baseY - 52, C.ink); }
  a += arrow(x0 + 10, baseY - 150, x0 - 4, baseY + 8, C.red) + `<text x="${x0 - 40}" y="${baseY - 162}" font-size="18" class="g" font-weight="700" fill="${C.red}">1st sc: first stitch</text>`;
  a += arrow(x0 + 7 * step + 40, baseY - 120, x0 + 7 * step + 6, baseY + 8, C.red) + `<text x="${x0 + 7 * step + 50}" y="${baseY - 132}" text-anchor="end" font-size="18" class="g" font-weight="700" fill="${C.red}">last sc: last stitch</text>`;
  a += `<text x="${x0 - 40}" y="${baseY + 122}" font-size="20" fill="${C.ink}">8 stitches below → <tspan font-weight="700">8 sc</tspan> in the new row</text>`;
  // panel B: double crochet. ch 3 counts as the first dc; skip the first stitch; last dc in the top of the turning chain.
  const bx = panelW + 48;
  let b = `<g transform="translate(${bx},0)"><text x="0" y="24" class="g" font-size="28" font-weight="800" fill="${C.ink}">Double crochet rows</text>
    <text x="0" y="56" font-size="19" fill="${C.soft}">Ch 3 to turn. It counts as the first dc.</text>`;
  for (let k = 0; k < 8; k++) { const tc = k === 7; b += post(x0 + k * step, baseY + 70, 80, tc ? "#f6c6cd" : "#e7d6c8") + V(x0 + k * step, baseY - 14, C.muted); }
  b += `<text x="${x0 + 7 * step + 18}" y="${baseY + 60}" font-size="15" fill="${C.muted}">old ch-3</text>`;
  b += `<path d="M${x0 - 6} ${baseY - 24} l12 12 M${x0 + 6} ${baseY - 24} l-12 12" stroke="${C.red}" stroke-width="4" stroke-linecap="round"/>`;
  // new row: ch-3 standing above the first stitch, then 7 dc
  b += `<rect x="${x0 - 7}" y="${baseY - 104}" width="14" height="80" rx="6" fill="none" stroke="${C.mint}" stroke-width="3.5" stroke-dasharray="7 5"/>
    <text x="${x0 - 18}" y="${baseY - 74}" text-anchor="end" font-size="16" fill="${C.mint}" class="g" font-weight="700">ch 3</text>
    <text x="${x0 - 18}" y="${baseY - 54}" text-anchor="end" font-size="16" fill="${C.mint}" class="g" font-weight="700">= 1st dc</text>`;
  for (let k = 1; k < 8; k++) { const c = k === 1 || k === 7 ? C.red : C.mint; b += post(x0 + k * step, baseY - 24, 80, c) + V(x0 + k * step, baseY - 112, C.ink); }
  b += arrow(x0 + step + 30, baseY - 168, x0 + step + 6, baseY - 22, C.red) + `<text x="${x0 + step - 20}" y="${baseY - 180}" font-size="18" class="g" font-weight="700" fill="${C.red}">1st dc: 2nd stitch</text>`;
  b += arrow(x0 + 7 * step + 30, baseY - 208, x0 + 7 * step + 8, baseY - 22, C.red) + `<text x="${x0 + 7 * step + 40}" y="${baseY - 220}" text-anchor="end" font-size="18" class="g" font-weight="700" fill="${C.red}">last dc: top of the old ch-3</text>`;
  b += `<text x="${x0 - 22}" y="${baseY - 10}" text-anchor="end" font-size="15" fill="${C.red}" class="g" font-weight="700">skip</text>`;
  b += `<text x="${x0 - 40}" y="${baseY + 122}" font-size="20" fill="${C.ink}">8 stitches below → <tspan font-weight="700">ch 3 + 7 dc = 8</tspan></text></g>`;
  const note = `<rect x="0" y="520" width="${W - 112}" height="60" rx="14" fill="${C.yellowSoft}"/><text x="22" y="558" font-size="20" fill="${C.ink}">Some patterns turn with a ch 2 that does not count. Whatever the rule, the pattern says it: follow it, then count.</text>`;
  save("first-and-last-stitch", W, H, page(W, H, "Where the first and last stitch go", "Most edges that grow or shrink come from the ends of the row. Red marks the two stitches to watch.", `<svg width="${W - 112}" height="600" viewBox="0 0 ${W - 112} 600">${defs}${a}${b}${note}</svg>`));
}

/* ---------- 7. Amigurumi ball (cover, 4:5) ---------- */
export const BALL = [
  [1, 6, "6 sc in a magic ring", "inc"], [2, 12, "inc in each st", "inc"], [3, 18, "(sc, inc) × 6", "inc"], [4, 24, "(sc 2, inc) × 6", "inc"],
  [5, 24, "sc in each st", "even"], [6, 24, "sc in each st", "even"], [7, 24, "sc in each st", "even"], [8, 24, "sc in each st", "even"],
  [9, 18, "(sc 2, dec) × 6", "dec"], [10, 12, "(sc, dec) × 6 · stuff", "dec"], [11, 6, "dec × 6 · close", "dec"],
];
{
  const W = 1000, H = 1250, sw = W - 112, barH = 58, unit = 15.5, cx = 250;
  const col = { inc: C.yellow, even: C.mint, dec: C.sky };
  let s = "";
  // Draw from the top of the ball (round 11) down to round 1, so the picture reads like the ball sits on the table.
  [...BALL].reverse().forEach(([r, n, what, kind], i) => {
    const y = 20 + i * (barH + 6), w = n * unit;
    s += `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="${barH}" rx="${barH / 2}" fill="${col[kind]}"/>`;
    for (let k = 0; k < n; k++) { const x = cx - w / 2 + (k + 0.5) * unit; if (w > 60) s += `<path d="M${x - 5} ${y + barH / 2 - 5} L${x} ${y + barH / 2 + 3} L${x + 5} ${y + barH / 2 - 5}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2"/>`; }
    s += `<text x="470" y="${y + barH / 2 + 8}" class="g" font-size="24" font-weight="800" fill="${C.ink}">R${r}</text>
      <text x="530" y="${y + barH / 2 + 8}" font-size="21" fill="${C.ink}">${esc(what)}</text>
      <text x="${sw}" y="${y + barH / 2 + 8}" text-anchor="end" class="g" font-size="22" font-weight="800" fill="${C.red}">${n}</text>`;
  });
  const ly = 20 + 11 * (barH + 6) + 30;
  [["inc", "Rounds 1–4: add 6 stitches a round"], ["even", "Rounds 5–8: 24 sc, no shaping"], ["dec", "Rounds 9–11: take away 6 a round"]].forEach(([k, t], i) => {
    s += `<rect x="0" y="${ly + i * 44}" width="34" height="26" rx="13" fill="${col[k]}"/><text x="50" y="${ly + i * 44 + 21}" class="g" font-size="23" font-weight="700" fill="${C.ink}">${t}</text>`;
  });
  save("amigurumi-ball-cover", W, H, page(W, H, "Amigurumi basics: how a ball is shaped", "Every amigurumi head and body starts from this: increase, work even, decrease.", `<svg width="${sw}" height="900" viewBox="0 0 ${sw} 900">${s}</svg>`));
}

/* ---------- 8. Spiral rounds and the right side (body) ---------- */
{
  const W = 1200, H = 890;
  let s = "";
  // Left: a spiral of V stitches from the center out, with a marker at the start of each round.
  const cx = 200, cy = 250;
  const pts = [];
  for (let t = 0.9; t < 6 * Math.PI; t += 0.2) { const r = 14 + t * 9; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t), t]); }
  s += `<path d="M${pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L")}" fill="none" stroke="${C.peach}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`;
  pts.forEach(([x, y, t], i) => { if (i % 2 === 0) { const a = (t * 180) / Math.PI + 90; s += `<path d="M-5 -4 L0 3 L5 -4" transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${a.toFixed(0)})" fill="none" stroke="#fff" stroke-width="2.2"/>`; } });
  // markers where each round starts (angle 0 + 2πk)
  [1, 2].forEach((k) => { const t = 2 * Math.PI * k; const r = 14 + t * 9; const x = cx + r, y = cy; s += `<g transform="translate(${x},${y})"><path d="M-6 -18 v24 a6 6 0 0 0 12 0 v-24" fill="none" stroke="${C.red}" stroke-width="5"/><circle cx="0" cy="-22" r="7" fill="${C.red}"/></g>`; });
  s += `<text x="398" y="${cy + 46}" class="g" font-size="20" font-weight="700" fill="${C.red}">marker: first stitch</text>
    <text x="398" y="${cy + 70}" font-size="18" fill="${C.soft}">move it up every round</text>`;
  s += `<text x="0" y="560" class="g" font-size="27" font-weight="800" fill="${C.ink}">Spiral rounds</text><text x="0" y="592" font-size="19" fill="${C.soft}">No slip stitch, no turning chain. Just keep going.</text>`;
  // Right: right side vs wrong side swatches.
  const sx = 640, sy = 40, sq = 180;
  const vs = (x, y) => { let g = `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" rx="16" fill="${C.yellowSoft}" stroke="${C.yellow}" stroke-width="3"/>`; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const px = x + 22 + c * 27, py = y + 24 + r * 27; g += `<path d="M${px - 9} ${py - 7} L${px} ${py + 8} L${px + 9} ${py - 7}" fill="none" stroke="${C.brown}" stroke-width="2.6" stroke-linecap="round"/>`; } return g; };
  const bars = (x, y) => { let g = `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" rx="16" fill="${C.cream}" stroke="#e7d6c8" stroke-width="3"/>`; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const px = x + 22 + c * 27, py = y + 24 + r * 27; g += `<path d="M${px - 10} ${py} q10 -7 20 0" fill="none" stroke="${C.brown}" stroke-opacity=".75" stroke-width="2.6" stroke-linecap="round"/>`; } return g; };
  s += vs(sx, sy) + bars(sx + sq + 40, sy);
  s += `<text x="${sx + sq / 2}" y="${sy + sq + 40}" text-anchor="middle" class="g" font-size="23" font-weight="800" fill="${C.ink}">Right side</text><text x="${sx + sq / 2}" y="${sy + sq + 68}" text-anchor="middle" font-size="18" fill="${C.soft}">neat little V's</text>`;
  s += `<text x="${sx + sq * 1.5 + 40}" y="${sy + sq + 40}" text-anchor="middle" class="g" font-size="23" font-weight="800" fill="${C.ink}">Wrong side</text><text x="${sx + sq * 1.5 + 40}" y="${sy + sq + 68}" text-anchor="middle" font-size="18" fill="${C.soft}">bumps and bars</text>`;
  s += `<rect x="${sx}" y="${sy + sq + 100}" width="${sq * 2 + 40}" height="110" rx="14" fill="${C.mintSoft}"/>
    <text x="${sx + 20}" y="${sy + sq + 138}" font-size="19" fill="${C.ink}">If your piece cups the wrong way, push it</text>
    <text x="${sx + 20}" y="${sy + sq + 166}" font-size="19" fill="${C.ink}">inside out. The V's belong on the outside,</text>
    <text x="${sx + 20}" y="${sy + sq + 194}" font-size="19" fill="${C.ink}">where they make a smooth, even surface.</text>`;
  s += `<text x="${sx}" y="560" class="g" font-size="27" font-weight="800" fill="${C.ink}">Which side faces out</text><text x="${sx}" y="592" font-size="19" fill="${C.soft}">Check after the first few rounds.</text>`;
  save("amigurumi-spiral", W, H, page(W, H, "Work in a spiral, mark the first stitch", "Amigurumi is usually crocheted in continuous rounds, right side out.", `<svg width="${W - 112}" height="610" viewBox="0 0 ${W - 112} 610">${s}</svg>`));
}

const chrome = '"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"';
for (const [name, w, h] of out) {
  console.log(`${chrome} --headless=new --hide-scrollbars --virtual-time-budget=6000 --window-size=${w},${h} --screenshot=content/visual-guides/${name}.png file://${path.join(dir, name + ".html")}`);
}
