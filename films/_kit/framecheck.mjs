// Checks that both characters are always whole on a phone: not cut by the frame, not under the app's bottom bar,
// and their heads not hidden under the subtitle plate.
// usage (from the Lemo-Opuscar folder): node /home/user/behind-the-scenes/films/_kit/framecheck.mjs <abs film dir> [step=0.25]
// Safe area of the 1080x1920 frame inside the app's feed on a phone: x 110..970 (sides are cropped), y < 1550 (title bar and tabs).
import path from 'path';
const LIB = process.env.LIB || '/root/lemo-opuscar';
const { openDemo, closeServer, requireDemo } = await import(path.join(LIB, 'core/render/page.mjs'));
const [dir, stepArg] = process.argv.slice(2); requireDemo(dir);
const step = parseFloat(stepArg || '0.25'), SAFE = { x0: 110, x1: 970, y1: 1550 }, TOL = 6;
const { browser, page } = await openDemo(dir, { w: 1080, h: 1920, q: '', warnings: false });
const DUR = await page.evaluate(() => window.DUR || 60), PT = await page.evaluate(() => window.PT || null);
const bad = [];
for (let t = 0; t < DUR; t += step) {
  const r = await page.evaluate(t => { window.render(t); return { c: window.__chars || [], s: window.__sub }; }, t);
  for (const c of r.c) {
    if (c.x1 < 0 || c.x0 > 1080 || c.y1 < 0 || c.y0 > 1920) continue;          // fully off screen: not in this shot
    const why = [];
    if (c.x0 < SAFE.x0 - TOL) why.push('cut left');
    if (c.x1 > SAFE.x1 + TOL) why.push('cut right');
    if (c.y0 < 0) why.push('cut top');
    if (c.y1 > SAFE.y1 + TOL) why.push('under bottom bar');
    if (r.s && c.y0 < r.s.y1 - 10 && c.y0 + (c.y1 - c.y0) * .25 > r.s.y0 && c.x1 > 170 && c.x0 < 910) why.push('head under subtitles');
    if (why.length) bad.push([t, c.who, why.join(', '), Math.round(Math.max(SAFE.x0 - c.x0, c.x1 - SAFE.x1, -c.y0, c.y1 - SAFE.y1, 0))]);
  }
}
await browser.close(); closeServer();
// merge consecutive samples with the same problem into ranges
const out = []; for (const [t, who, why, px] of bad) { const last = out.findLast(o => o.who === who && o.why === why && t - o.t1 <= step + 1e-6); if (last) { last.t1 = t; last.px = Math.max(last.px, px); } else out.push({ t0: t, t1: t, who, why, px }); }
for (const o of out) console.log(`${o.t0.toFixed(2)}–${o.t1.toFixed(2)}s  ${o.who.padEnd(4)}  ${o.why}${o.px ? ` (up to ${o.px}px outside)` : ''}`);
console.log(out.length ? `${out.length} problem range(s). Note: the portal/swirl transition may legitimately cut.` : 'ok: both characters whole in every sampled frame');
process.exit(out.length ? 1 : 0);
