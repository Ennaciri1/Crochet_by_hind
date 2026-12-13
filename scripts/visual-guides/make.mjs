#!/usr/bin/env node
/**
 * Draws the visual guides used in the tutorial posts (cardigan layout, joining in strips,
 * US vs UK stitch heights, hook sizes, reading a pattern line, pages of a PDF pattern).
 *
 * Why: these tutorials were text only, and a crochet tutorial with no picture is thin for
 * readers and for Google AdSense ("low value content"). The guides are drawn from the
 * numbers already written in each post, so picture and text always agree.
 *
 *   1. node scripts/visual-guides/make.mjs            → writes one .html per guide in /tmp/visual-guides
 *   2. screenshot each one with headless Chrome at the size printed below, e.g.
 *      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars \
 *        --virtual-time-budget=6000 --window-size=1200,900 --screenshot=content/visual-guides/cardigan-layout.png \
 *        file:///tmp/visual-guides/cardigan-layout.html
 *   3. node --env-file=.env.local scripts/add-visual-guides.mjs [--apply]
 *
 * Sizes: cardigan-layout 1200×900, join-in-strips 1200×700, us-uk-stitch-heights 1200×860,
 * hook-sizes 1200×800, read-a-pattern 1200×720, pdf-pages 1200×880.
 */
import fs from "node:fs";
const dir = "/tmp/visual-guides/"; fs.mkdirSync(dir, { recursive: true });

const C = { bg: "#fffdfa", ink: "#2b2320", soft: "#5a4d46", muted: "#8a7c73", line: "#f0e4dc", red: "#d62839", redSoft: "#ffe9ec", yellow: "#ffc93c", cream: "#fff5ef", brown: "#6b3f22", mint: "#3fc79a", sky: "#4dabf7" };

const page = (w, h, title, sub, body) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${w}px;height:${h}px;background:${C.bg};color:${C.ink};font-family:"Source Serif 4",Georgia,serif}
.wrap{position:relative;width:${w}px;height:${h}px;padding:48px 56px 40px;display:flex;flex-direction:column}
h1{font-family:"Bricolage Grotesque",sans-serif;font-weight:800;font-size:44px;letter-spacing:-.5px;line-height:1.05}
.sub{font-size:22px;color:${C.soft};margin-top:10px}
.stage{flex:1;position:relative;margin-top:28px}
.foot{display:flex;justify-content:space-between;align-items:center;font-family:"Bricolage Grotesque",sans-serif;font-size:18px;color:${C.muted};border-top:2px dashed ${C.line};padding-top:14px}
.foot b{color:${C.red};font-weight:700}
.g{font-family:"Bricolage Grotesque",sans-serif}
</style></head><body><div class="wrap"><h1>${title}</h1><div class="sub">${sub}</div><div class="stage">${body}</div>
<div class="foot"><span><b>Crochet by Henouda</b> · crochethenouda.com</span><span>US crochet terms</span></div></div></body></html>`;

/* ---------- 1. Cardigan five-panel layout ---------- */
function grid(x, y, cols, rows, s, label, count) {
  let out = `<g>`;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const px = x + c * s, py = y + r * s;
    out += `<rect x="${px + 2}" y="${py + 2}" width="${s - 4}" height="${s - 4}" rx="4" fill="${C.cream}" stroke="#e7d6c8" stroke-width="2"/>`;
    out += `<circle cx="${px + s / 2}" cy="${py + s / 2}" r="${s * 0.3}" fill="${C.yellow}"/><circle cx="${px + s / 2}" cy="${py + s / 2}" r="${s * 0.14}" fill="${C.brown}"/>`;
  }
  out += `<rect x="${x}" y="${y}" width="${cols * s}" height="${rows * s}" fill="none" stroke="${C.ink}" stroke-width="3" rx="6"/>`;
  out += `<text x="${x + (cols * s) / 2}" y="${y + rows * s + 34}" text-anchor="middle" class="g" font-size="24" font-weight="700" fill="${C.ink}">${label}</text>`;
  out += `<text x="${x + (cols * s) / 2}" y="${y + rows * s + 62}" text-anchor="middle" font-size="20" fill="${C.soft}">${count}</text></g>`;
  return out;
}
{
  const s = 58, W = 1200, H = 900;
  const backX = (W - 112 - 5 * s) / 2, y = 10;
  const svg = `<svg width="${W - 112}" height="640" viewBox="0 0 ${W - 112} 640">
  ${grid(backX - 2 * s - 40, y, 2, 4, s, "Left front", "2 wide × 4 tall = 8")}
  ${grid(backX, y, 5, 4, s, "Back", "5 wide × 4 tall = 20")}
  ${grid(backX + 5 * s + 40, y, 2, 4, s, "Right front", "2 wide × 4 tall = 8")}
  ${grid(backX - 2 * s - 40, 380, 3, 3, s, "Sleeve", "3 × 3 = 9")}
  ${grid(backX + 4 * s + 40, 380, 3, 3, s, "Sleeve", "3 × 3 = 9")}
  <g transform="translate(${(W - 112) / 2},500)">
    <rect x="-112" y="-50" width="224" height="100" rx="16" fill="${C.redSoft}"/>
    <text x="0" y="-8" text-anchor="middle" class="g" font-size="34" font-weight="800" fill="${C.red}">54 squares</text>
    <text x="0" y="26" text-anchor="middle" font-size="20" fill="${C.soft}">20 + 8 + 8 + 9 + 9</text>
  </g></svg>`;
  fs.writeFileSync(dir + "cardigan-layout.html", page(W, H, "The five panels of a granny square cardigan", "Worked example: the sunflower cardigan, size S–M. No shaping, just rectangles.", svg));
}

/* ---------- 2. Join in strips ---------- */
{
  const W = 1200, H = 700, s = 92;
  const sq = (x, y, fill) => `<rect x="${x + 3}" y="${y + 3}" width="${s - 6}" height="${s - 6}" rx="6" fill="${fill}" stroke="#e7d6c8" stroke-width="2"/><rect x="${x + 22}" y="${y + 22}" width="${s - 44}" height="${s - 44}" rx="4" fill="#fff" opacity=".6"/>`;
  const cols = ["#ffd9df", "#fff1c9", "#d8f3e9", "#dcecfd", "#eadffd", "#ffe2cc", "#fff1c9", "#ffd9df", "#d8f3e9"];
  const panel = (ox, step) => {
    let o = "";
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const gap = step === 1 ? 18 : 0;
      o += sq(ox + c * s, 20 + r * (s + gap), cols[r * 3 + c]);
    }
    if (step === 1) {
      for (let r = 0; r < 3; r++) for (let c = 1; c < 3; c++) o += `<line x1="${ox + c * s}" y1="${20 + r * (s + 18) + 6}" x2="${ox + c * s}" y2="${20 + r * (s + 18) + s - 6}" stroke="${C.red}" stroke-width="6" stroke-linecap="round"/>`;
    } else {
      for (let c = 0; c < 3; c++) for (let r = 1; r < 3; r++) o += `<line x1="${ox + c * s}" y1="${20 + r * s}" x2="${ox + c * s + s}" y2="${20 + r * s}" stroke="#e7d6c8" stroke-width="2"/>`;
      for (let c = 1; c < 3; c++) o += `<line x1="${ox + c * s}" y1="26" x2="${ox + c * s}" y2="${20 + 3 * s - 6}" stroke="${C.muted}" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>`;
      for (let r = 1; r < 3; r++) o += `<line x1="${ox + 4}" y1="${20 + r * s}" x2="${ox + 3 * s - 4}" y2="${20 + r * s}" stroke="${C.red}" stroke-width="7" stroke-linecap="round"/>`;
    }
    return o;
  };
  const label = (x, n, t1, t2) => `<g transform="translate(${x},0)"><circle cx="0" cy="0" r="22" fill="${C.red}"/><text x="0" y="8" text-anchor="middle" class="g" font-size="24" font-weight="800" fill="#fff">${n}</text><text x="36" y="-2" class="g" font-size="26" font-weight="700" fill="${C.ink}">${t1}</text><text x="36" y="26" font-size="20" fill="${C.soft}">${t2}</text></g>`;
  const svg = `<svg width="${W - 112}" height="450" viewBox="0 0 ${W - 112} 450">
   <g transform="translate(60,80)">${panel(0, 1)}</g>
   <g transform="translate(60,40)">${label(22, 1, "Join squares into rows", "short seams, one row at a time")}</g>
   <text x="${(W - 112) / 2}" y="270" text-anchor="middle" class="g" font-size="64" fill="${C.muted}">→</text>
   <g transform="translate(${W - 112 - 60 - 3 * s},80)">${panel(0, 2)}</g>
   <g transform="translate(${W - 112 - 60 - 3 * s},40)">${label(22, 2, "Join the rows", "two long, continuous seams")}</g>
  </svg>`;
  fs.writeFileSync(dir + "join-in-strips.html", page(W, H, "Join in strips, not one square at a time", "Fewer yarn ends, straighter lines and neater corners where four squares meet.", svg));
}

/* ---------- 3. US vs UK stitch heights ---------- */
{
  const W = 1200, H = 860;
  const sts = [
    { us: "chain", usa: "ch", uk: "chain", uka: "ch", h: 0, sym: "ch", tc: "—" },
    { us: "slip stitch", usa: "sl st", uk: "slip stitch", uka: "ss", h: 0.25, sym: "sl", tc: "—" },
    { us: "single crochet", usa: "sc", uk: "double crochet", uka: "dc", h: 1, sym: "sc", tc: "1 ch" },
    { us: "half double", usa: "hdc", uk: "half treble", uka: "htr", h: 2, sym: "hdc", tc: "2 ch" },
    { us: "double crochet", usa: "dc", uk: "treble crochet", uka: "tr", h: 3, sym: "dc", tc: "3 ch" },
    { us: "treble crochet", usa: "tr", uk: "double treble", uka: "dtr", h: 4, sym: "tr", tc: "4 ch" },
  ];
  const colW = 172, base = 420, unit = 78;
  let g = "";
  sts.forEach((st, i) => {
    const cx = 40 + i * colW + colW / 2;
    const top = base - Math.max(st.h, 0.12) * unit;
    // bar showing height
    if (st.h > 0) g += `<rect x="${cx - 34}" y="${top}" width="68" height="${base - top}" rx="8" fill="${i % 2 ? C.redSoft : "#fff1c9"}"/>`;
    // symbol
    const sy = st.h > 0 ? top + 6 : base - 30;
    const stemTop = top + 14, stemBot = base - 10;
    if (st.sym === "ch") g += `<ellipse cx="${cx}" cy="${base - 22}" rx="22" ry="12" fill="none" stroke="${C.ink}" stroke-width="4"/>`;
    if (st.sym === "sl") g += `<ellipse cx="${cx}" cy="${base - 18}" rx="12" ry="8" fill="${C.ink}"/>`;
    if (st.sym === "sc") g += `<path d="M${cx - 18} ${base - 62} L${cx + 18} ${base - 26} M${cx + 18} ${base - 62} L${cx - 18} ${base - 26}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`;
    if (["hdc", "dc", "tr"].includes(st.sym)) {
      g += `<path d="M${cx - 22} ${stemTop} L${cx + 22} ${stemTop} M${cx} ${stemTop} L${cx} ${stemBot}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`;
      const slashes = st.sym === "dc" ? 1 : st.sym === "tr" ? 2 : 0;
      for (let k = 0; k < slashes; k++) { const yy = (stemTop + stemBot) / 2 - 14 + k * 30; g += `<path d="M${cx - 14} ${yy + 10} L${cx + 14} ${yy - 10}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`; }
    }
    // labels
    g += `<text x="${cx}" y="40" text-anchor="middle" class="g" font-size="30" font-weight="800" fill="${C.red}">${st.usa}</text>`;
    g += `<text x="${cx}" y="68" text-anchor="middle" font-size="18" fill="${C.soft}">${st.us}</text>`;
    g += `<text x="${cx}" y="${base + 46}" text-anchor="middle" class="g" font-size="30" font-weight="800" fill="${C.ink}">${st.uka}</text>`;
    g += `<text x="${cx}" y="${base + 74}" text-anchor="middle" font-size="18" fill="${C.soft}">${st.uk}</text>`;
    g += `<text x="${cx}" y="${base + 118}" text-anchor="middle" font-size="18" fill="${C.muted}">turning: ${st.tc}</text>`;
  });
  const svg = `<svg width="${W - 112}" height="580" viewBox="0 0 ${W - 112} 580">
    <text x="0" y="40" class="g" font-size="18" font-weight="700" fill="${C.red}" transform="rotate(-90 14 200)" > </text>
    <line x1="30" y1="${base}" x2="${W - 140}" y2="${base}" stroke="${C.ink}" stroke-width="3"/>
    ${g}
    <text x="0" y="40" class="g" font-size="16" font-weight="700" fill="${C.red}">US</text>
    <text x="0" y="${base + 46}" class="g" font-size="16" font-weight="700" fill="${C.ink}">UK</text>
  </svg>`;
  fs.writeFileSync(dir + "us-uk-stitch-heights.html", page(W, H, "Same stitch, different name", "Each stitch is shown at its height in chains, with its chart symbol. Read the US name on top, the UK name below.", svg));
}

/* ---------- 4. Hook sizes ---------- */
{
  const W = 1200, H = 800;
  const hooks = [["2.25", "B-1", "13"], ["3.5", "E-4", "9"], ["4", "G-6", "8"], ["5", "H-8", "6"], ["5.5", "I-9", "5"], ["6", "J-10", "4"], ["6.5", "K-10½", "3"], ["8", "L-11", "0"], ["9", "M/N-13", "00"], ["10", "N/P-15", "000"], ["15", "P/Q", "—"]];
  const k = 7.2; // px per mm of diameter
  let x = 20, g = "";
  const row1 = hooks.slice(0, 7), row2 = hooks.slice(7);
  const drawRow = (row, y, gap) => {
    let xx = 20;
    for (const [mm, us, uk] of row) {
      const d = parseFloat(mm) * k, cx = xx + gap / 2;
      g += `<circle cx="${cx}" cy="${y}" r="${d / 2}" fill="${C.red}"/>`;
      g += `<text x="${cx}" y="${y + 86}" text-anchor="middle" class="g" font-size="28" font-weight="800" fill="${C.ink}">${mm} mm</text>`;
      g += `<text x="${cx}" y="${y + 114}" text-anchor="middle" font-size="20" fill="${C.soft}">US ${us}</text>`;
      g += `<text x="${cx}" y="${y + 140}" text-anchor="middle" font-size="18" fill="${C.muted}">old UK ${uk}</text>`;
      xx += gap;
    }
  };
  drawRow(row1, 70, 150);
  drawRow(row2, 330, 262);
  const svg = `<svg width="${W - 112}" height="560" viewBox="0 0 ${W - 112} 560">${g}</svg>`;
  fs.writeFileSync(dir + "hook-sizes.html", page(W, H, "Crochet hook sizes at a glance", "Each red circle is drawn in proportion to the hook's diameter. The millimeter size is the one to trust.", svg));
}

/* ---------- 5. How to read a pattern line ---------- */
{
  const W = 1200, H = 720;
  const body = `
  <style>
   .line{font-family:"Bricolage Grotesque",sans-serif;font-size:31px;font-weight:600;background:#fff;border:3px solid ${C.ink};border-radius:14px;padding:22px 24px;line-height:1.35}
   .line span{border-radius:6px;padding:2px 4px}
   .a{background:#fff1c9}.b{background:${C.redSoft}}.c{background:#d8f3e9}.d{background:#dcecfd}.e{background:#eadffd}
   .notes{display:grid;grid-template-columns:1fr 1fr;gap:16px 28px;margin-top:26px}
   .n{display:flex;gap:14px;align-items:flex-start;font-size:21px;line-height:1.3}
   .n i{flex:none;width:30px;height:30px;border-radius:8px;margin-top:2px}
   .n b{font-family:"Bricolage Grotesque",sans-serif}
   .ex{margin-top:30px}
  </style>
  <div class="line"><span class="a">Rnd 3:</span> <span class="b">*</span><span class="c">sc in next st, inc in next st</span><span class="b">*</span>, <span class="b">repeat from * around</span>. <span class="d">(18 sts)</span></div>
  <div class="notes">
   <div class="n"><i class="a"></i><div><b>Rnd 3:</b> which round you are on. Rows go back and forth, rounds go around.</div></div>
   <div class="n"><i class="b"></i><div><b>* … *, repeat from *:</b> work the part between the asterisks again and again to the end.</div></div>
   <div class="n"><i class="c"></i><div><b>sc in next st, inc in next st:</b> one single crochet, then 2 sc in the same stitch.</div></div>
   <div class="n"><i class="d"></i><div><b>(18 sts):</b> the stitch count. Count yours before you start the next round.</div></div>
  </div>
  <div class="line ex"><span class="e">[2 dc, ch 2, 2 dc]</span> in next ch-2 sp</div>
  <div class="notes"><div class="n" style="grid-column:1/3"><i class="e"></i><div><b>Brackets [ … ]:</b> the whole group goes into one place. This one is the classic granny square corner.</div></div></div>`;
  fs.writeFileSync(dir + "read-a-pattern.html", page(W, H, "How to read one line of a crochet pattern", "Each colored part of the instruction is explained underneath.", body));
}

/* ---------- 6. Pages of a PDF pattern (the free Floppy Ear Bunny PDF) ---------- */
{
  // pdftoppm -r 130 -png -f 1 -l 3 public/downloads/floppy-ear-bunny-crochet-pattern.pdf /tmp/visual-guides/bp
  const pages = [["bp-1.png", "1. Cover", "finished size, skill level"], ["bp-2.png", "2. Before you begin", "yarn, hook, gauge, abbreviations"], ["bp-3.png", "3. The pattern", "a row per round, with counts"]];
  const body = `<div style="display:flex;gap:28px;justify-content:center;align-items:flex-start">${pages
    .map(([f, a, b]) => `<figure style="width:340px;text-align:center"><img src="${f}" style="width:340px;border-radius:10px;box-shadow:0 6px 24px rgba(43,35,32,.18);display:block"><figcaption style="margin-top:16px"><div class="g" style="font-size:24px;font-weight:700">${a}</div><div style="font-size:19px;color:#5a4d46;margin-top:4px">${b}</div></figcaption></figure>`)
    .join("")}</div>`;
  fs.writeFileSync(dir + "pdf-pages.html", page(1200, 880, "What is inside a crochet PDF pattern", "Three pages from my free Floppy Ear Bunny PDF: the cover, the materials and terms, then round-by-round tables with stitch counts.", body));
}
console.log("Wrote the guides to " + dir);
