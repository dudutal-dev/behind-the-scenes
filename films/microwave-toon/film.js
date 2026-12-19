// מיקרוגל: "המיקרוגל מחמם מבפנים החוצה". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, dot, seg, eo, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { mwBody: '#e9ebed', mwBodyS: '#c9ced3', glass: '#2a2b30', panel: '#3a3d44', lcd: '#9fe08a',
  cav: '#ece4cc', cavS: '#d8ceb0', wall: '#9aa1a9', wallS: '#7d848c', comp: '#4d525a', compS: '#3d4148',
  anode: '#c87a4a', anodeS: '#a35f36', fin: '#c3c8ce', magnet: '#6d737c', duct: '#3a3e45',
  wave: '#f2b23c', waveS: '#c9831f', light: '#fff1a6', glassDoor: '#b9d3dc',
  soup: '#e0953c', soupS: '#c97b28', hot: '#e8503c', cold: '#8fc3e0', coldS: '#6aa6cc',
  bowl: '#f4f1ea', bowlS: '#d9d3c6', stripe: '#3f6fb0', O: '#d9483b', H: '#ffffff', tt: '#dfeef2' };
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }
// ───────── props ─────────
const hiS = (pts, a = .55) => fillOnly(pts, '#ffffff', { boil: 0, alpha: a });
function at(x, y, s, fn) { push(); translate(x, y); scale(s); fn(); pop(); }
const label = (str, x, y, size, fill, w = 800) => K.text(str, x, y, { font: `${w} ${size}px Heebo`, fill });

// ───────── props: food and drinks that read as the real thing (origin: bottom centre) ─────────
function milkCarton(x, y, s = 1) { at(x, y, s, () => {
  shape([[30, 0], [30, -120], [44, -128], [44, -6]], { fill: '#d3dce4', lw: 4, shade: () => { for (let k = 0; k < 6; k++) stroke([[33, -104 + k * 13], [41, -108 + k * 13]], 2, { line: '#8a96a2', boil: 0 }); } });
  shape([[30, -120], [44, -128], [36, -150], [24, -144]], { fill: '#e3e8ed', lw: 4 });
  shape(rect(-34, -120, 64, 120), { fill: '#fbfbf8', lw: 5, shade: () => {
    fillOnly(rect(-34, -82, 64, 38), '#1d6fd6', { boil: 0 });
    fillOnly(spline([[-34, -82], [-10, -90], [14, -80], [30, -88], [30, -78], [-34, -74]]), '#7cc0ff', { boil: 0 });
    label('חלב', -2, -60, 24, '#ffffff');
    label('3%', -2, -27, 17, '#1d6fd6');
    fillOnly(rect(-34, -12, 64, 12), '#1d6fd6', { boil: 0, alpha: .8 });
    hiS(rect(-29, -118, 7, 116), .6);
  } });
  shape([[-34, -120], [30, -120], [24, -144], [-28, -144]], { fill: '#eef1f4', lw: 5 });
  shape(rect(-28, -154, 52, 10), { fill: '#f6f6f2', lw: 4 });
  shape(ell(-4, -130, 9, 6, 14), { fill: '#2b8de8', lw: 4, shade: () => hiS(ell(-7, -132, 3, 2, 8), .8) });
}); }
function jamJar(x, y, s = 1, jam = '#b5162e', txt = 'ריבה') { at(x, y, s, () => {
  shape(rr(-32, -70, 64, 70, 12), { fill: jam, lw: 5, shade: () => {
    fillOnly(rect(-32, -70, 64, 11), '#e6f2f7', { boil: 0, alpha: .75 });
    for (const [a, b] of [[-14, -16], [10, -10], [-4, -62]]) dot(a, b, 3, '#7d0a1c');
    fillOnly(rect(-32, -52, 64, 30), '#f6ecd2', { boil: 0 });
    stroke([[-32, -51], [32, -51]], 2, { line: '#c79a4a', boil: 0 }); stroke([[-32, -23], [32, -23]], 2, { line: '#c79a4a', boil: 0 });
    label(txt, 0, -37, 15, jam);
    hiS(rr(-26, -64, 7, 58, 3), .65); hiS(rect(22, -60, 3, 44), .3);
  } });
  shape(rr(-34, -84, 68, 16, 4), { fill: '#d93030', lw: 5, shade: () => { for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) fillOnly(rect(-34 + i * 11.4, -84 + j * 8, 11.4, 8), '#ffffff', { boil: 0, flat: true }); } });
}); }
function yoghurt(x, y, s = 1, col = '#e2457a', fruit = '#b8143e') { at(x, y, s, () => {
  shape([[-20, 0], [20, 0], [25, -54], [-25, -54]], { fill: '#ffffff', lw: 4, shade: () => {
    fillOnly([[-24, -46], [24, -46], [22, -22], [-22, -22]], col, { boil: 0 });
    dot(-7, -34, 6, fruit); dot(6, -32, 5, fruit); fillOnly(ell(-1, -41, 5, 2, 8), '#3f9a3a', { boil: 0 });
    hiS(rect(-17, -52, 5, 50), .55);
  } });
  shape(ell(0, -55, 27, 6, 20), { fill: '#cfd5dc', lw: 4, shade: () => hiS(ell(-8, -57, 11, 2, 10), .85) });
  shape([[22, -57], [34, -63], [37, -57], [25, -53]], { fill: '#cfd5dc', lw: 3 });
}); }
function cheese(x, y, s = 1) { at(x, y, s, () => {
  shape([[50, 0], [64, -8], [64, -58], [50, -50]], { fill: '#d07f16', lw: 4 });
  shape([[-56, 0], [50, 0], [50, -50]], { fill: '#f7c83a', lw: 5, shade: () => {
    for (const [cx, cy, r] of [[22, -13, 7], [37, -30, 6], [2, -6, 5], [41, -9, 4], [-20, -4, 4], [14, -2, 3]]) { fillOnly(ell(cx, cy, r, r * .85, 12), '#d99b1a', { boil: 0 }); fillOnly(ell(cx + 1, cy + 1.6, r * .6, r * .45, 10), '#a96f0c', { boil: 0 }); }
    fillOnly(rect(46, -52, 6, 54), '#e9a42a', { boil: 0 });
  } });
  shape([[-56, 0], [50, -50], [64, -58], [-42, -8]], { fill: '#fde48a', lw: 5, shade: () => { fillOnly(ell(8, -27, 5, 3, 10), '#d99b1a', { boil: 0 }); fillOnly(ell(36, -41, 3, 2, 8), '#d99b1a', { boil: 0 }); } });
}); }
function egg(x, y, rx, ry, brown) { shape(ell(x, y, rx, ry, 18), { fill: brown ? '#e8c095' : '#f7f1e4', lw: 4, shade: () => { fillOnly(ell(x + rx * .3, y + ry * .25, rx * .7, ry * .7, 12), brown ? '#c99a6a' : '#e0d6c2', { boil: 0, alpha: .6 }); hiS(ell(x - rx * .35, y - ry * .4, rx * .25, ry * .3, 10), .85); } }); }
function eggTray(x, y, s = 1, n = 4) { at(x, y, s, () => {
  const w = n * 30;
  for (let k = 0; k < n; k++) egg(-w / 2 + 15 + k * 30, -32, 12, 17, k % 2 === 0);
  shape([[-w / 2 - 4, -22], [w / 2 + 4, -22], [w / 2, 0], [-w / 2, 0]], { fill: '#c9b48e', lw: 5, shade: () => {
    for (let k = 0; k < n; k++) fillOnly(ell(-w / 2 + 15 + k * 30, -4, 12, 10, 12), '#b09a72', { boil: 0 });
    fillOnly(rect(-w / 2 - 4, -22, w + 8, 4), '#e4d6b8', { boil: 0 });
  } });
}); }
function apple(x, y, r = 24, col = '#d8262f', leaf = true) { push(); translate(x, y);
  const body = spline([[0, -r * .72], [r * .55, -r * 1.0], [r * 1.0, -r * .5], [r * .92, r * .45], [r * .42, r * .95], [0, r * .82], [-r * .42, r * .95], [-r * .92, r * .45], [-r * 1.0, -r * .5], [-r * .55, -r * 1.0]]);
  shape(body, { fill: col, lw: 5, shade: () => {
    fillOnly(ell(r * .4, r * .35, r * .7, r * .7, 16), '#40000a', { boil: 0, alpha: .2 });
    for (let k = 0; k < 4; k++) stroke([[-r * .55 + k * r * .36, -r * .55], [-r * .62 + k * r * .4, r * .55]], 2, { line: '#ffd35a', boil: .2, alpha: .35 });
    fillOnly(ell(-r * .42, -r * .4, r * .17, r * .28, 12), '#ffffff', { boil: 0, alpha: .8 });
  } });
  stroke(quad([0, -r * .7], [-2, -r * 1.05], [r * .2, -r * 1.3]), 4, { line: '#5a3a1c' });
  if (leaf) shape(spline([[r * .1, -r * 1.05], [r * .5, -r * 1.38], [r * .9, -r * 1.22], [r * .45, -r * .98]]), { fill: '#4aa83a', lw: 3, shade: () => stroke([[r * .15, -r * 1.06], [r * .78, -r * 1.2]], 2, { line: '#2f7a25', boil: 0 }) });
  pop(); }
function wineLying(x, y, s = 1) { at(x, y, s, () => {
  shape([[0, -36], [118, -36], [142, -30], [160, -24], [200, -24], [200, -12], [160, -12], [142, -6], [118, 0], [0, 0]], { fill: '#5a0f2a', lw: 5, shade: () => {
    fillOnly(rect(22, -36, 72, 36), '#f2e7c9', { boil: 0 });
    stroke([[26, -32], [90, -32]], 2, { line: '#a8202e', boil: 0 }); stroke([[26, -4], [90, -4]], 2, { line: '#a8202e', boil: 0 });
    label('יין', 58, -18, 16, '#7a1030');
    fillOnly(rect(166, -25, 34, 14), '#c9a13a', { boil: 0 }); fillOnly(rect(166, -25, 34, 4), '#f3d77a', { boil: 0 });
    hiS(rect(4, -31, 112, 5), .5); hiS(rect(140, -26, 56, 3), .35);
  } });
}); }
// an upright bottle with liquid, label and cap
function bottle(x, y, s, { w = 30, h = 120, liq = '#f6a31c', glass = '#eaf5fb', cap = '#e8e8e8', lab = '#ffffff', txt = '', txtCol = INK, lvl = .82, lw = 4 } = {}) { at(x, y, s, () => {
  const n = w * .2, sh = -h * .6, nk = -h * .84;
  const pts = [[-w / 2, -4], [-w / 2 + 4, 0], [w / 2 - 4, 0], [w / 2, -4], [w / 2, sh], ...quad([w / 2, sh], [w / 2, nk + 6], [n, nk]).slice(1), [n, -h], [-n, -h], ...quad([-n, nk], [-w / 2, nk + 6], [-w / 2, sh])];
  shape(pts, { fill: glass, lw, shade: () => {
    fillOnly(rect(-w / 2, -h * lvl, w, h * lvl), liq, { boil: 0 });
    fillOnly(rect(-w / 2, -h * lvl - 3, w, 5), '#ffffff', { boil: 0, alpha: .5 });
    fillOnly(rect(-w / 2, -h * .52, w, h * .26), lab, { boil: 0 });
    if (txt) label(txt, 0, -h * .39, Math.max(8, w * .34), txtCol);
    hiS(rect(-w / 2 + w * .14, -h * .8, w * .12, h * .74), .6);
  } });
  shape(rr(-n - 2, -h - 12, 2 * n + 4, 13, 2), { fill: cap, lw: lw - 1, shade: () => { for (let k = 1; k < 4; k++) stroke([[-n - 2 + k * (2 * n + 4) / 4, -h - 11], [-n - 2 + k * (2 * n + 4) / 4, -h]], 1.5, { line: '#00000055', boil: 0 }); } });
}); }
function lettuce(x, y, s) { at(x, y, s, () => {
  const L = [[-46, -22, 40, 34, '#3f8f2c', -.5], [46, -24, 40, 34, '#3f8f2c', .5], [-22, -52, 42, 38, '#5fb03e', -.25], [24, -50, 42, 38, '#5fb03e', .25], [0, -34, 50, 36, '#8fd35a', 0]];
  for (const [cx, cy, rx, ry, c, a] of L) { push(); translate(cx, cy); rotate(a);
    const p = []; for (let i = 0; i < 40; i++) { const an = i / 40 * TAU, k = 1 + .08 * Math.sin(an * 11); p.push([Math.cos(an) * rx * k, Math.sin(an) * ry * k]); }
    shape(p, { fill: c, lw: 4, shade: () => { stroke([[0, ry], [0, -ry * .6]], 4, { line: '#e9f8cf', boil: .2 }); for (const sg of [-1, 1]) for (let k = 0; k < 3; k++) stroke([[0, ry * .55 - k * ry * .42], [sg * rx * .62, ry * .1 - k * ry * .42]], 2, { line: '#dcf3b4', boil: .2, alpha: .8 }); } });
    pop(); }
}); }
function carrot(x, y, s, a) { push(); translate(x, y); rotate(a); scale(s);
  for (const d of [-8, -3, 2, 7]) { stroke(quad([d * .4, -60], [d * 1.6, -80], [d * 3, -104]), 3, { line: '#2f8a26' }); dot(d * 3, -104, 5, '#4fb33a'); dot(d * 2.2, -92, 4, '#4fb33a'); }
  shape(spline([[-11, -60], [11, -60], [9, -20], [3, 38], [-3, 38], [-9, -20]], true, 6), { fill: '#f27b16', lw: 4, shade: () => { for (let k = 0; k < 6; k++) stroke([[-10 + k, -48 + k * 14], [-1, -46 + k * 14]], 2, { line: '#c0550a', boil: .2 }); hiS(rect(-7, -58, 3, 60), .45); } });
  shape(ell(0, -60, 11, 4, 12), { fill: '#e06a10', lw: 3 });
  pop(); }
function foodBox(x, y, s) { at(x, y, s, () => {
  shape(rr(-32, -62, 64, 62, 8), { fill: '#e8f4f9', lw: 5, alpha: .95, shade: () => {
    fillOnly(rect(-32, -40, 64, 40), '#e2642a', { boil: 0 });
    for (let k = 0; k < 9; k++) stroke([[-28 + hash(k) * 52, -34 + hash(k * 3) * 26], [-20 + hash(k) * 52, -30 + hash(k * 5) * 24]], 3, { line: '#f7c15a', boil: .2 });
    dot(-12, -18, 4, '#3d9a3a'); dot(14, -28, 3, '#3d9a3a');
    hiS(rect(-27, -58, 5, 54), .5);
  } });
  shape(rr(-36, -74, 72, 15, 5), { fill: '#2f9a4a', lw: 4, shade: () => hiS(rect(-36, -74, 72, 4), .5) });
}); }
function bread(x, y, s) { at(x, y, s, () => {
  shape(spline([[-70, 0], [-74, -40], [-40, -66], [20, -70], [66, -50], [72, 0]], true, 8), { fill: '#c9782e', lw: 5, shade: () => {
    for (const k of [-40, -10, 20, 48]) stroke(quad([k - 14, -58], [k, -40], [k + 12, -60]), 4, { line: '#f3c27a', boil: .2 });
    fillOnly(ell(-20, -56, 30, 8, 14), '#e39a4a', { boil: 0, alpha: .7 });
  } });
  shape(ell(-80, -30, 14, 30, 16), { fill: '#f7e2b0', lw: 4, shade: () => { for (let k = 0; k < 6; k++) dot(-84 + hash(k) * 10, -48 + hash(k * 7) * 36, 1.8, '#d9b77a'); } });
}); }

// an electric kettle: steel body, water window, black handle and base, blue power light
function kettle(x, y, s) { at(x, y, s, () => {
  shape(rr(-64, -18, 128, 18, 6), { fill: '#2a2e34', lw: 5, shade: () => hiS(rect(-64, -18, 128, 4), .3) });
  stroke(spline([[48, -40], [86, -60], [92, -120], [60, -150]], false, 8), 26, { line: INK }); stroke(spline([[48, -40], [86, -60], [92, -120], [60, -150]], false, 8), 16, { line: '#2a2e34' });
  shape([[-40, -134], [-78, -158], [-82, -150], [-46, -110]], { fill: '#c4ccd4', lw: 5 });
  shape(spline([[-52, -18], [52, -18], [50, -80], [40, -150], [-36, -150], [-48, -80]], true, 6), { fill: '#d7dee5', lw: 6, shade: () => {
    fillOnly(rect(20, -160, 40, 160), '#9ea9b4', { boil: 0 });
    fillOnly(rr(-34, -128, 16, 96, 7), '#8fd1f5', { boil: 0 }); for (let k = 0; k < 4; k++) stroke([[-32, -112 + k * 20], [-24, -112 + k * 20]], 2, { line: '#2a6ea0', boil: 0 });
    hiS(rect(-14, -146, 9, 126), .75);
    stroke([[-50, -40], [50, -40]], 3, { line: '#8a96a2', boil: 0 });
  } });
  shape(ell(2, -152, 42, 9, 20), { fill: '#e6ebf0', lw: 5 }); shape(rr(-6, -170, 24, 14, 5), { fill: '#2a2e34', lw: 4 });
  dot(44, -30, 5, '#38c8ff');
}); }
// a bowl of fruit on the counter
function fruitBowl(x, y, s) { at(x, y, s, () => {
  apple(-34, -44, 22, '#d8262f'); apple(10, -52, 22, '#79bf34', false); apple(40, -40, 20, '#f2a11c');
  shape(spline([[-80, -40], [80, -40], [60, -6], [-60, -6]], true, 6), { fill: '#3a7fc9', lw: 5, shade: () => { stroke([[-70, -30], [70, -30]], 3, { line: '#ffffff', boil: 0, alpha: .6 }); hiS(ell(-40, -26, 20, 5, 10), .5); } });
  shape(rr(-30, -8, 60, 8, 3), { fill: '#2f62a0', lw: 4 });
}); }

// ───────── המטבח ─────────
// the microwave on the counter: stainless body, black glass door with mesh, lit window with a bowl of soup, keypad and display
const MW = { x0: 610, y1: 1180, w: 350, h: 220 };
function soupBowlSmall(x, y, s, t) { at(x, y, s, () => {
  shape(spline([[-60, -40], [60, -40], [50, -12], [26, 0], [-26, 0], [-50, -12]], true, 6), { fill: '#f6f3ec', lw: 4, shade: () => { fillOnly(rect(-62, -36, 124, 7), '#2f74c9', { boil: 0 }); hiS(ell(-30, -24, 12, 4, 10), .6); } });
  shape(ell(0, -40, 60, 10, 22), { fill: '#e07a2a', lw: 4, shade: () => { dot(-20, -40, 4, '#f6b23c'); dot(12, -42, 3, '#3d9a3a'); dot(28, -38, 3, '#f6b23c'); } });
  for (let k = 0; k < 3; k++) K.heatWave(-24 + k * 24, -54, 50, t + k, { col: '#ffffff', lw: 4, amp: 5 });
}); }
function microwaveFront(t) {
  const { x0, y1, w, h } = MW, y0 = y1 - h;
  // left side panel in depth, with vent slots
  shape([[x0 - 30, y0 + 16], [x0, y0], [x0, y1 - 6], [x0 - 30, y1 - 10]], { fill: '#9aa4ae', lw: 6, shade: () => { for (let k = 0; k < 8; k++) stroke([[x0 - 22, y0 + 40 + k * 18], [x0 - 8, y0 + 34 + k * 18]], 4, { line: '#5d6670', boil: 0 }); } });
  // stainless body: brushed lines and a reflection streak
  shape(rr(x0, y0, w, h, 14), { fill: '#d3dae0', lw: 8, shade: () => { for (let k = 0; k < 14; k++) stroke([[x0, y0 + 8 + k * 15], [x0 + w, y0 + 8 + k * 15]], 1.5, { line: '#ffffff', boil: 0, alpha: .35 });
    fillOnly([[x0 + 40, y0], [x0 + 90, y0], [x0 + 30, y1], [x0 - 20, y1]], '#ffffff', { boil: 0, alpha: .3 }); fillOnly(rect(x0 + w - 30, y0, 30, h), '#a9b3bc', { boil: 0 }); } });
  // door: black glass frame, lit window with mesh
  shape(rr(x0 + 10, y0 + 12, 244, h - 24, 10), { fill: '#24272c', lw: 6 });
  shape(rr(x0 + 28, y0 + 30, 190, h - 60, 8), { fill: '#f2c65a', lw: 5, shade: () => {
    glowAt(x0 + 123, y0 + 50, 160, '#fff6d0', .9);
    fillOnly(ell(x0 + 123, y1 - 46, 90, 14, 24), '#e9e4d6', { boil: 0 });                       // glass turntable
    soupBowlSmall(x0 + 123 + Math.sin(t * 1.3) * 5, y1 - 48, .8, t);
    for (let x = x0 + 34; x < x0 + 214; x += 9) for (let y = y0 + 36; y < y1 - 32; y += 9) dot(x, y, 1.6, 'rgba(20,20,20,.5)');
    fillOnly([[x0 + 28, y0 + 30], [x0 + 90, y0 + 30], [x0 + 28, y0 + 110]], '#ffffff', { boil: 0, alpha: .22 });
  } });
  shape(rr(x0 + 232, y0 + 34, 14, h - 68, 7), { fill: '#b9c2cb', lw: 5, shade: () => hiS(rect(x0 + 234, y0 + 36, 4, h - 72), .7) });   // door handle
  // control panel: display, keypad, start/stop, dial
  shape(rr(x0 + 264, y0 + 14, 74, h - 28, 8), { fill: '#2e3238', lw: 5 });
  shape(rr(x0 + 272, y0 + 24, 58, 30, 5), { fill: '#0d1a12', lw: 4 });
  K.text('0:' + String(Math.max(0, 45 - Math.floor(t))).padStart(2, '0'), x0 + 301, y0 + 40, { font: '700 21px Heebo', fill: '#7cf07a' });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const bx = x0 + 272 + c * 20, by = y0 + 64 + r * 20; shape(rr(bx, by, 16, 15, 4), { fill: '#6f7680', lw: 3 }); label(String(1 + r * 3 + c), bx + 8, by + 8, 10, '#ffffff', 700); }
  shape(rr(x0 + 272, y0 + 128, 26, 16, 5), { fill: '#3fbf5a', lw: 3 }); shape(rr(x0 + 304, y0 + 128, 26, 16, 5), { fill: '#e2453a', lw: 3 });
  shape(ell(x0 + 301, y0 + 172, 18, 18, 20), { fill: '#b9c2cb', lw: 4, shade: () => { stroke([[x0 + 301, y0 + 160], [x0 + 301, y0 + 170]], 3, { line: INK, boil: 0 }); hiS(ell(x0 + 295, y0 + 166, 6, 4, 10), .7); } });
  // feet
  for (const fx of [x0 + 20, x0 + w - 50]) shape(rr(fx, y1 - 4, 30, 10, 3), { fill: '#2a2e34', lw: 4 });
}
// a crock of wooden spoons and a whisk
function utensils(x, y, s) { at(x, y, s, () => {
  stroke(quad([-10, -90], [-14, -140], [-24, -180]), 7, { line: '#b07a40' }); shape(ell(-26, -192, 12, 18, 14), { fill: '#c58a4a', lw: 4 });
  stroke([[8, -90], [16, -170]], 5, { line: '#8a96a2' }); for (let k = -2; k <= 2; k++) stroke(quad([16, -170], [16 + k * 8, -195], [18, -215]), 3, { line: '#c9d0d6' });
  stroke([[22, -90], [34, -150]], 7, { line: '#2a2e34' }); shape(rr(26, -200, 24, 52, 6), { fill: '#2a2e34', lw: 4 });
  shape(spline([[-36, 0], [-40, -60], [-34, -96], [34, -96], [40, -60], [36, 0]], true, 6), { fill: '#e8e0cf', lw: 5, shade: () => { fillOnly(rect(-40, -70, 80, 14), '#2f74c9', { boil: 0 }); hiS(rect(-28, -90, 7, 84), .5); } });
}); }
function kitchen(t) {
  K.room({ wall: '#eae3d6', floor: '#a9825a', floorS: '#8d6a45', tiles: [760, 1180, '#f2efe8', '#d9d3c6'] });
  for (let x = -300; x < 1100; x += 220) shape(rr(x, 360, 210, 330, 10), { fill: '#9a6a42', lw: 6, shade: () => { fillOnly(rr(x + 22, 384, 166, 282, 8), '#865a36', { boil: .2 }); for (let k = 0; k < 5; k++) stroke(quad([x + 30, 400 + k * 55], [x + 100, 410 + k * 55], [x + 180, 398 + k * 55]), 2, { line: '#6f4a2c', boil: .3, alpha: .6 }); fillOnly([[x, 360], [x + 60, 360], [x, 520]], '#ffffff', { boil: 0, alpha: .15, flat: true }); } });
  for (let x = -300; x < 1100; x += 220) shape(rr(x + 80, 640, 50, 12, 6), { fill: '#c9d0d6', lw: 4 });
  shape(rect(-310, 690, 1420, 14), { fill: '#f6f1e6', lw: 5 }); K.lightPool(780, 800, 420, 'rgba(255,240,200,1)', .45);
  K.counter(-300, 1140, 1180, { col: '#6f8a7a', colS: '#5b7465', slab: '#d8d2c6' });
  kettle(110, 1180, .85); fruitBowl(260, 1180, .85); utensils(1040, 1180, .8);
  microwaveFront(t);
}

// ───────── בתוך המיקרוגל ─────────
// התא: x 20..1000, y 300..1400, עם עומק (תקרה, רצפה וקיר שמאלי בפרספקטיבה). משמאל תא החשמל והמגנטרון, מימין הדלת ומעבר לה המטבח.
const FLOOR = 1400, TTY = 1345, BK = { x0: 110, y0: 370, y1: 1320 };
const CV = { wall: '#eef0ec', wallS: '#d6dbd6', back: '#e3e7e2' };
function backdrop(t) {
  K.screenRect('#2c3036');
  // kitchen beyond the door
  fillOnly(rect(1060, -400, 1400, 2000), '#eae3d6', { boil: 0 });
  for (let y = 380; y < 1520; y += 90) stroke([[1110, y], [2400, y]], 3, { line: '#d9d3c6', boil: .3 });
  fillOnly(rect(1060, 1530, 1400, 70), '#d8d2c6', { boil: 0 }); stroke([[1060, 1530], [2400, 1530]], 6);
  // outer casing: top and the base under the cavity
  shape(rect(-640, 214, 1710, 86), { fill: '#b8c1c9', lw: 7, shade: () => hiS(rect(-640, 214, 1710, 10), .5) });
  // electrics bay: dark steel with a punched pattern
  shape(rect(-620, 300, 600, 1100), { fill: '#3b4047', lw: 7, shade: () => { for (let y = 330; y < 1390; y += 34) for (let x = -600; x < -30; x += 34) dot(x + (y % 68 ? 17 : 0), y, 4, '#2a2e33'); } });
  // the cavity with depth: back wall, ceiling, floor, left wall
  shape(rect(-20, 280, 40, 1140), { fill: '#9aa3ab', lw: 6 });
  fillOnly(rect(20, 300, 980, 1100), CV.back, { boil: 0 });
  shape(rect(BK.x0, BK.y0, 1000 - BK.x0, BK.y1 - BK.y0), { fill: CV.back, lw: 5, shade: () => { glowAt(860, 420, 700, '#fff8dc', .55); } });
  shape([[20, 300], [1000, 300], [1000, BK.y0], [BK.x0, BK.y0]], { fill: CV.wallS, lw: 5 });
  shape([[20, FLOOR], [1000, FLOOR], [1000, BK.y1], [BK.x0, BK.y1]], { fill: '#dfe3de', lw: 5 });
  shape([[20, 300], [BK.x0, BK.y0], [BK.x0, BK.y1], [20, FLOOR]], { fill: CV.wall, lw: 5 });
  // mica cover over the waveguide opening, on the left wall
  shape([[30, 470], [100, 500], [100, 600], [30, 600]], { fill: '#d9c38c', lw: 4, shade: () => { for (let k = 0; k < 3; k++) stroke([[38, 506 + k * 30], [92, 520 + k * 30]], 2, { line: '#b89c5c', boil: .2 }); } });
  // lamp behind a perforated grille in the ceiling
  shape([[800, 300], [920, 300], [912, 330], [808, 330]], { fill: '#c9d0d6', lw: 5, shade: () => { for (let x = 812; x < 910; x += 10) dot(x, 315, 2.5, '#6f7882'); } });
  glowAt(860, 330, 120, '#fff3b0', .8);
  // base: steel floor plate, turntable motor, feet, and the counter under the oven
  shape(rect(-640, FLOOR, 1710, 60), { fill: '#a7b0b8', lw: 7, shade: () => hiS(rect(-640, FLOOR, 1710, 8), .4) });
  fillOnly(rect(-640, 1460, 1710, 80), '#33383e', { boil: 0 });
  shape(rr(478, 1460, 84, 22, 4), { fill: '#c9d0d6', lw: 4 }); shape(ell(520, 1498, 40, 26, 24), { fill: '#e8e3d4', lw: 5, shade: () => { hiS(ell(506, 1488, 12, 6, 10), .7); stroke([[486, 1506], [554, 1506]], 2, { line: '#a9a291', boil: 0 }); } }); stroke(quad([556, 1500], [600, 1510], [610, 1540]), 5, { line: '#2b2b2b' });
  shape(rect(510, 1440, 20, 22), { fill: '#c9d0d6', lw: 4 });
  for (const fx of [-560, 900]) shape(rr(fx, 1500, 70, 36, 8), { fill: '#1d1f22', lw: 5 });
  shape(rect(-800, 1534, 2000, 50), { fill: '#d8d2c6', lw: 7, shade: () => hiS(rect(-800, 1534, 2000, 8), .55) });
  fillOnly(rect(-800, 1584, 2000, 600), '#6f8a7a', { boil: 0 }); stroke([[-800, 1584], [1200, 1584]], 6);
}
function door(t) {
  // section of the door: outer glass, perforated mesh plate, choke frame; the handle sticks out
  shape(rect(1000, 280, 74, 1140), { fill: '#7f8890', lw: 6 });
  fillOnly(rect(1046, 380, 26, 940), '#bfe1ee', { boil: .2, alpha: .9 });
  for (let y = 380; y < 1320; y += 20) shape(rect(1008, y, 16, 13), { fill: '#565c64', lw: 3 });
  shape(rect(1000, 280, 74, 100), { fill: '#d3dae0', lw: 6 }); shape(rect(1000, 1320, 74, 100), { fill: '#d3dae0', lw: 6 });
  stroke([[1030, 380], [1030, 1320]], 4); stroke([[1046, 380], [1046, 1320]], 3, { line: '#ffffff', boil: 0 });
  shape(rr(1074, 640, 44, 420, 14), { fill: '#c3ccd4', lw: 6, shade: () => hiS(rect(1080, 650, 8, 400), .7) });
}
// transformer, capacitor, fan and the magnetron with its fins, magnets and antenna
function electrics(t, on) {
  // high-voltage transformer: laminated iron core and copper windings
  shape(rect(-240, 1210, 200, 190), { fill: '#4d545c', lw: 6, shade: () => { for (let y = 1220; y < 1400; y += 9) stroke([[-240, y], [-40, y]], 1.5, { line: '#3a4047', boil: 0 }); } });
  shape(rr(-210, 1180, 140, 230, 20), { fill: '#b8692c', lw: 6, shade: () => { for (let y = 1192; y < 1400; y += 11) stroke([[-206, y], [-74, y]], 2, { line: '#8a4a1a', boil: 0 }); hiS(rect(-196, 1186, 10, 216), .4); } });
  for (const bx of [-226, -54]) { shape(rr(bx - 8, 1386, 16, 14, 3), { fill: '#c9d0d6', lw: 3 }); }
  // HV capacitor lying down, with two terminals
  shape(rr(-590, 1330, 150, 64, 30), { fill: '#c9d0d6', lw: 6, shade: () => { hiS(rect(-570, 1336, 110, 8), .7); fillOnly(rect(-560, 1350, 80, 26), '#2f74c9', { boil: 0 }); } });
  for (const tx_ of [-470, -450]) shape(rect(tx_, 1314, 8, 18), { fill: '#d0a636', lw: 3 });
  // cooling fan on the side wall
  shape(rr(-600, 820, 170, 170, 16), { fill: '#2a2e34', lw: 6 });
  push(); translate(-515, 905); rotate(t * 9); for (let k = 0; k < 5; k++) { rotate(TAU / 5); shape(spline([[0, -10], [26, -62], [44, -40], [12, 0]], true, 6), { fill: '#9aa4ae', lw: 4 }); } pop();
  shape(ell(-515, 905, 16, 16, 14), { fill: '#c9d0d6', lw: 4 });
  // wires from the transformer up to the magnetron filter box
  const W1 = [[-150, 1180], [-150, 1060], [-260, 1000], [-260, 976]], W2 = [[-110, 1180], [-110, 1040], [-226, 990], [-226, 976]];
  K.tube(W1, 9, '#2b2b2b', '#555'); K.tube(W2, 9, '#c0392b', '#e57060');
  if (on) for (let k = 0; k < 6; k++) { const u = (t * .7 + k / 6) % 1, [x, y] = K.path(W1).at(u); dot(x, y, 8, INK); dot(x, y, 5, '#ffe45c'); }
  shape(rr(-380, 900, 160, 76, 8), { fill: '#8f989f', lw: 6, shade: () => { for (let k = 0; k < 5; k++) stroke([[-366 + k * 14, 912], [-366 + k * 14, 940]], 3, { line: '#5d666e', boil: 0 }); hiS(rect(-380, 900, 160, 6), .5); } });
  for (const cx of [-290, -250]) { shape(rr(cx - 10, 944, 20, 26, 4), { fill: '#f2efe6', lw: 4 }); shape(rect(cx - 3, 968, 6, 10), { fill: '#d0a636', lw: 3 }); }
  const pulse = on ? 1 + .025 * Math.sin(q12(t) * 30) : 1;
  push(); translate(-300, 760); scale(pulse);
  shape(rr(-150, -176, 300, 24, 6), { fill: '#a7b0b8', lw: 6 }); shape(rr(-150, 126, 300, 24, 6), { fill: '#a7b0b8', lw: 6 });
  shape(rr(-150, -176, 22, 326, 6), { fill: '#a7b0b8', lw: 6 }); shape(rr(128, -176, 22, 326, 6), { fill: '#a7b0b8', lw: 6 });
  for (const [bx, by] of [[-139, -164], [139, -164], [-139, 138], [139, 138]]) { dot(bx, by, 6, '#5d666e'); dot(bx - 1.5, by - 1.5, 2.5, '#ffffff'); }
  shape(rr(-58, -120, 116, 240, 18), { fill: '#d0743a', lw: 6, shade: () => { fillOnly(rect(20, -120, 38, 240), '#a85a2a', { boil: 0 }); hiS(rect(-46, -116, 8, 232), .45); } });
  for (let k = 0; k < 9; k++) shape(rr(-124, -104 + k * 24, 248, 9, 4), { fill: '#d6dde3', lw: 3, shade: () => hiS(rect(-124, -104 + k * 24, 248, 3), .7) });
  shape(rr(-100, -152, 200, 32, 10), { fill: '#5d646c', lw: 6, shade: () => stroke([[-90, -138], [90, -138]], 2, { line: '#7d858e', boil: 0 }) });
  shape(rr(-100, 96, 200, 32, 10), { fill: '#5d646c', lw: 6, shade: () => stroke([[-90, 110], [90, 110]], 2, { line: '#7d858e', boil: 0 }) });
  shape(rr(-22, -214, 44, 40, 6), { fill: '#f2efe6', lw: 5 });
  shape(ell(0, -216, 26, 14, 18), { fill: '#c9d0d6', lw: 5, shade: () => hiS(ell(-8, -220, 8, 4, 10), .8) });
  if (on) { glowAt(0, 0, 90, '#ffd84a', .35); for (let k = 0; k < 5; k++) { const a = hash(Math.floor(t * 12) * 3 + k) * TAU; stroke([[0, -10], [Math.cos(a) * 46, -10 + Math.sin(a) * 46]], 4, { line: '#ffe45c' }); } }
  pop();
  // waveguide: a steel duct from the antenna to the cavity wall
  shape(rect(-370, 470, 380, 130), { fill: '#7d868f', lw: 7, shade: () => { fillOnly(rect(-370, 470, 380, 22), '#9aa4ae', { boil: 0 }); fillOnly(rect(-370, 578, 380, 22), '#5d666e', { boil: 0 }); for (const bx of [-330, -200, -60]) { dot(bx, 481, 4, '#4a5158'); dot(bx, 589, 4, '#4a5158'); } } });
}
// גל לאורך מסלול: פולסים זזים, גל סינוס ניצב לכיוון
function waveAlong(pts, t, { lam = 150, amp = 26, col = C.wave, lw = 9, speed = 420, on = 1, ph = 0 } = {}) {
  if (on <= 0) return;
  const pa = K.path(pts), L = pa.len, out = [], n = Math.ceil(L / 8);
  const head = ((t * speed + ph) % (L + 400));
  for (let i = 0; i <= n; i++) {
    const d = i / n * L; if (d > head || d < head - 520) { if (out.length > 1) break; else { out.length = 0; continue; } }
    const [x, y] = pa.at(Math.min(.9999, d / L)), [x2, y2] = pa.at(Math.min(.9999, (d + 4) / L)); let tx = x2 - x, ty = y2 - y; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const fade = Math.min(1, (d - (head - 520)) / 100, (head - d) / 60 + .2), A = amp * on * Math.min(1, fade);
    const o = A * Math.sin((d - t * speed) / lam * TAU);
    out.push([x - ty * o, y + tx * o]);
  }
  if (out.length > 2) { stroke(out, lw + 7, { line: INK, boil: .4 }); stroke(out, lw, { line: col, boil: .4 }); }
}
function rays(t, on, { door: dr = 0, pot = 0 } = {}) {
  if (on <= 0) return;
  waveAlong([[-300, 545], [-30, 535], [60, 535]], t, { on, lam: 120, amp: 22, ph: 0 });
  waveAlong([[-300, 545], [-30, 535], [60, 535]], t, { on, lam: 120, amp: 22, ph: 330 });
  const R = pot ? [[[60, 535], [230, 800]], [[60, 535], [420, 620], [560, 770]], [[60, 535], [980, 700], [810, 880]], [[60, 535], [300, 640], [980, 1000], [820, 1150]]]
    : [[[60, 535], [540, 1110]], [[60, 535], [420, 640], [760, 1110]], [[60, 535], [980, 760], [500, 1110]], [[60, 535], [300, 660], [980, 880], [640, 1300]]];
  R.forEach((r, i) => waveAlong(r, t, { on, ph: i * 260, lam: 140 }));
  if (dr) for (let k = 0; k < 2; k++) waveAlong([[420, 640], [1000, 760], [420, 960]], t, { on: dr, ph: k * 560, lam: 150, amp: 34, lw: 11, speed: 380 });
}
function lightRays(t, on) {
  if (on <= 0) return;
  for (let k = 0; k < 4; k++) waveAlong([[860, 345], [1500, 600 + k * 110]], t, { on, lam: 20, amp: 6, col: C.light, lw: 6, speed: 520, ph: k * 230 });
}
function turntable(t) {
  // roller ring and coupler under a glass plate
  shape(ell(520, TTY + 14, 250, 20, 36), { fill: '#9aa4ae', lw: 4 });
  for (let k = 0; k < 6; k++) { const a = t * 1.3 + k / 6 * TAU; if (Math.sin(a) > 0) shape(ell(520 + Math.cos(a) * 250, TTY + 14 + Math.sin(a) * 20, 12, 8, 10), { fill: '#2a2e34', lw: 3 }); }
  shape(ell(520, TTY, 390, 36, 48), { fill: '#d8eef4', lw: 6, alpha: .9, shade: () => { fillOnly(ell(520, TTY - 4, 330, 24, 40), '#ffffff', { boil: 0, alpha: .35 }); hiS(ell(360, TTY - 14, 70, 6, 16), .8); } });
}
// מולקולת מים: חמצן אדום עם מינוס, שני מימנים לבנים עם פלוס; a = הכיוון שאליו המימנים פונים
function mol(x, y, a, s = 1, labels = true) {
  push(); translate(x, y); rotate(a); scale(s);
  for (const sg of [-1, 1]) { const b = sg * .9; shape(ell(Math.cos(b) * 26, Math.sin(b) * 26, 12, 12, 14), { fill: C.H, lw: 4, shade: () => hiS(ell(Math.cos(b) * 26 - 4, Math.sin(b) * 26 - 4, 4, 3, 8), .9) }); }
  shape(ell(0, 0, 19, 19, 18), { fill: C.O, lw: 5, shade: () => hiS(ell(-6, -7, 6, 4, 10), .7) });
  pop();
  if (labels) { K.text('−', x - Math.cos(a) * 4, y - Math.sin(a) * 4 + 1, { font: '800 26px Heebo', fill: '#fff' }); { const px = x + Math.cos(a) * 30, py = y + Math.sin(a) * 30; stroke([[px - 7, py], [px + 7, py]], 4); stroke([[px, py - 7], [px, py + 7]], 4); } }
}
const fieldSign = t => Math.sin(q12(t) * TAU * 3 + .3) > 0 ? 1 : -1;
// the soup bowl in section: glazed ceramic with a blue rim band and a foot ring; soup with vegetables
const MOLS = []; for (let i = 0; i < 17; i++) { const r = Math.floor(i / 6), c = i % 6; MOLS.push([380 + c * 68 + (r % 2) * 34 + hash(i * 3.3) * 8, 1160 + r * 56 + hash(i * 5.1) * 8, hash(i * 7.7) * TAU]); }
const VEG = []; for (let i = 0; i < 14; i++) VEG.push([360 + hash(i * 2.1) * 380, 1140 + hash(i * 4.3) * 140, i % 3]);
function bowl(t, { heat = 0, molOn = 0, steam = 0 } = {}) {
  const field = fieldSign(t);
  shape(rr(440, 1300, 220, 24, 6), { fill: '#e6e1d6', lw: 6 });
  shape(spline([[296, 1076], [804, 1076], [784, 1190], [720, 1290], [380, 1290], [316, 1190]], true, 8), { fill: '#f6f3ec', lw: 8, shade: () => {
    fillOnly(rect(700, 1060, 120, 260), '#ddd6c8', { boil: 0 });
    fillOnly(rect(280, 1084, 560, 20), '#2f74c9', { boil: 0 }); fillOnly(rect(280, 1108, 560, 5), '#2f74c9', { boil: 0 });
    hiS(spline([[340, 1130], [380, 1126], [400, 1220], [366, 1222]], true, 6), .55);
  } });
  shape(spline([[322, 1118], [778, 1118], [760, 1196], [704, 1268], [396, 1268], [340, 1196]], true, 8), { fill: heat > .5 ? '#ec7d2e' : '#e0953c', lw: 6, shade: () => {
    fillOnly(rect(660, 1110, 140, 170), '#c97b28', { boil: 0, alpha: .7 });
    for (const [x, y, k] of VEG) { if (k === 0) shape(rr(x - 9, y - 9, 18, 18, 3), { fill: '#f58a1c', lw: 3 }); else if (k === 1) shape(ell(x, y, 8, 8, 10), { fill: '#5fb33a', lw: 3 }); else stroke(quad([x - 20, y], [x, y - 10], [x + 20, y + 4]), 5, { line: '#f7dc8a' }); }
  } });
  if (molOn > 0) for (let i = 0; i < MOLS.length; i++) { const [x, y, a0] = MOLS[i], j = (hash(i + Math.floor(t * 12) * .37) - .5) * .5;
    mol(x + j * 6, y, molOn ? -Math.PI / 2 * field + j : a0, .9); }
  if (steam) for (let k = 0; k < 4; k++) K.heatWave(380 + k * 110, 1070, 150 * steam, t + k * .7, { col: '#ffffff', lw: 6, amp: 9 });
  shape(rr(290, 1064, 520, 20, 10), { fill: '#f6f3ec', lw: 6, shade: () => hiS(rect(300, 1066, 400, 5), .8) });
}
function fieldWave(t, on) {
  if (on <= 0) return;
  const f = fieldSign(t), pts = []; for (let x = 300; x <= 820; x += 8) pts.push([x, 990 - f * 44 * Math.sin((x - 300) / 520 * Math.PI)]);
  stroke(pts, 16, { line: INK, boil: .4 }); stroke(pts, 9, { line: C.wave, boil: .4 });
  K.tag(f > 0 ? '+' : '−', 560, 990 - f * 44 - f * 50, { size: 54, bg: f > 0 ? '#ffe2a8' : '#dfeaf7', fill: INK });
  for (const x of [380, 740]) { stroke([[x, 1020], [x, 1060]], 6, { line: C.waveS }); shape([[x - 14, f > 0 ? 1030 : 1052], [x + 14, f > 0 ? 1030 : 1052], [x, f > 0 ? 1006 : 1070]], { fill: C.waveS, lw: 4 }); }
}
// what-if: a huge ceramic pot. Only the outer layer heats, the centre stays cold
const POTM = []; for (let i = 0; i < 70; i++) POTM.push([270 + hash(i * 1.7) * 500, 830 + hash(i * 2.9) * 470]);
function bigPot(t, app, heat) {
  if (app <= 0) return;
  push(); translate(520, 1330); scale(app); translate(-520, -1330);
  // side handles, the glazed pot, a thick rim, and a lid leaning on it
  for (const sx of [-1, 1]) shape(spline([[520 + sx * 300, 860], [520 + sx * 352, 850], [520 + sx * 360, 930], [520 + sx * 300, 940]], true, 6), { fill: '#c8432c', lw: 6 });
  shape([[220, 760], [820, 760], [820, 1290], [780, 1330], [260, 1330], [220, 1290]], { fill: '#d9512f', lw: 8, shade: () => { fillOnly(rect(740, 740, 100, 620), '#b23a22', { boil: 0 }); hiS(rect(240, 800, 14, 460), .45); hiS(rect(262, 800, 5, 460), .3); } });
  shape(rr(196, 744, 648, 30, 12), { fill: '#e8603a', lw: 6, shade: () => hiS(rect(206, 746, 560, 6), .6) });
  const x0 = 250, x1 = 790, y0 = 820, y1 = 1305, d = 46 + 18 * heat;
  fillOnly(rr(x0, y0, x1 - x0, y1 - y0, 22), C.cold, { boil: .3 });
  fillOnly(rr(x0 + d + 30, y0 + d + 30, x1 - x0 - 2 * d - 60, y1 - y0 - 2 * d - 60, 40), C.coldS, { boil: .3 });
  if (heat > 0) { fillOnly(rr(x0, y0, x1 - x0, y1 - y0, 22), C.hot, { boil: .3, alpha: Math.min(1, heat * 1.4) });
    fillOnly(rr(x0 + d, y0 + d, x1 - x0 - 2 * d, y1 - y0 - 2 * d, 30), C.cold, { boil: .3 });
    fillOnly(rr(x0 + d + 30, y0 + d + 30, x1 - x0 - 2 * d - 60, y1 - y0 - 2 * d - 60, 40), C.coldS, { boil: .3 }); }
  stroke(rr(x0, y0, x1 - x0, y1 - y0, 22), 5, { boil: .3 });
  const f = fieldSign(t);
  for (let i = 0; i < POTM.length; i++) { const [x, y] = POTM[i], edge = Math.min(x - x0, x1 - x, y - y0, y1 - y) < d;
    const a = edge && heat > 0 ? -Math.PI / 2 * f + (hash(i + Math.floor(t * 12)) - .5) * .6 : hash(i * 4.1) * TAU + t * .05; mol(x, y, a, .62, false); }
  if (heat > .3) for (let k = 0; k < 12; k++) { const ph = (t * .8 + hash(k * 3.7)) % 1, side = k % 3, x = side === 0 ? x0 + 14 : side === 1 ? x1 - 14 : x0 + 40 + hash(k) * (x1 - x0 - 80), y = side === 2 ? y0 + 10 - ph * 30 : y1 - 20 - ph * (y1 - y0 - 40);
    shape(ell(x, y, 9, 9, 10), { fill: '#ffe1cf', lw: 3 }); }
  if (heat > .3) for (let k = 0; k < 5; k++) K.heatWave(300 + k * 110, 740, 200 * heat, t + k * .6, { col: '#ffffff', lw: 6, amp: 10 });
  if (heat > .3) { K.tag('‎100°', 300, 880, { size: 40, bg: '#ffd9c8', fill: INK }); K.tag('‎12°', 520, 1070, { size: 40, bg: '#dff2fb', fill: INK }); }
  pop();
}
function inside(t, o) {
  backdrop(t);
  electrics(t, o.mag ?? 1);
  turntable(t);
  if (o.pot) bigPot(t, o.pot, o.potHeat || 0); else bowl(t, o);
  rays(t, o.rays ?? 1, { door: o.door || 0, pot: o.pot > 0 });
  fieldWave(t, o.field || 0);
  lightRays(t, o.light || 0);
  door(t);
}

// ───────── מצלמה ─────────
const WIDE = [20, 900, .78];
const SH = [...K.introShots([560, 1010, .95], [480, 1130, 1.18], [733, 1065]),
  [PT.sw, WIDE, [60, 900, .8]],
  [AT.c2 + .8, [-230, 940, 1.22], [-230, 930, 1.28]],
  [AT.g2 - .05, [-350, 1220, 2.0], [-350, 1215, 2.06]],
  [AT.c3 - .1, [370, 1130, 1.45], [380, 1120, 1.5]],
  [AT.c3 + 4.2, [560, 1150, 2.3], [560, 1140, 2.45]],
  [AT.g3 - .05, [300, 1200, 2.0], [300, 1195, 2.06]],
  [AT.c4 - .1, [760, 1040, 1.4], [770, 1030, 1.45]],
  [AT.c4 + 3.0, [930, 540, 2.1], [940, 530, 2.2]],
  [AT.g4 - .05, [890, 1200, 2.0], [890, 1195, 2.06]],
  [AT.c5 - .1, [600, 1000, .9], [600, 990, .92]],
  [AT.c5 + 3.6, [420, 1080, 1.4], [420, 1080, 1.44]],
  [AT.g5 - .05, [940, 1210, 2.3], [940, 1210, 2.35]],
  [AT.c6 - 1.0, [720, 1110, 1.28], [730, 1110, 1.34]]];
K.shake(AT.g5 + .05, .5, 18);

function cast(t) {
  if (t < AT.c3 - .1) return { c: [-420, FLOOR, .42], g: [-330, FLOOR, .42, -1] };
  if (t < AT.c4 - .1) return { c: [165, TTY, .4], g: [250, TTY, .4, -1] };
  if (t >= AT.c5 + 3.6 && t < AT.g5 - .05) return { c: [1600, FLOOR, .42], g: [1700, FLOOR, .42, 1] };   // pot-only shot
  return { c: [860, FLOOR, .42], g: [940, FLOOR, .42, 1] };
}

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    kitchen(t);
    K.CUBE(320, 1560, 1.0, 1, t, { mood: 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(490, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    K.portalAt(733, 1065, t, 80);
  } else {
    const wi = t >= AT.c5 - .1, app = wi ? back(seg(t, AT.c5 - .1, AT.c5 + .3)) : 0;
    const heat = wi ? eio(seg(t, AT.c5 + 1.0, AT.c5 + 5.0)) : 0;
    inside(t, { mag: 1, rays: t < AT.c2 + 1 ? seg(t, PT.sw + .3, PT.sw + 1) : t >= AT.c4 + 3.0 && t < AT.g4 ? 0 : 1,
      molOn: t >= AT.c3 + 1.5 && t < AT.c4 ? 1 : 0, steam: t >= AT.c3 + 6 && t < AT.c4 ? 1 : 0, heat: t >= AT.c3 + 6 ? 1 : 0,
      field: t >= AT.c3 + 1.5 && t < AT.g3 ? 1 : 0, door: t >= AT.c4 - .1 && t < AT.g4 ? 1 : 0, light: t >= AT.c4 + 3.0 && t < AT.g4 ? 1 : 0,
      pot: app, potHeat: heat });
    const { c, g } = cast(t), panic = t >= AT.g5 - .1 && t < AT.c6;
    K.CUBE(c[0], c[1], c[2], 1, t, { mood: t >= AT.c6 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'happy', device: 1, look: t >= AT.c6 ? [.9, -.1] : [.5, -.5] });
    K.GUY(g[0], g[1], g[2], g[3], t, { mood: panic ? 'panic' : t >= AT.c6 ? 'calm' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.6] });
  }
  pop();
}
function back(u) { return K.back(u, 1.4); }
K.run(render, [
  { t: .15, type: 'beep', f: 2400, d: .1, v: .25 },
  { t: .3, type: 'hum', dur: 7.5, f: 60, v: .2 },
  { t: PT.sw + .3, type: 'hum', dur: AT.c3 - PT.sw, f: 110, v: .3 },
  { t: AT.c2 + .4, type: 'sweep', dur: 1.2, f0: 300, f1: 900, v: .15 },
  { t: AT.c3 + 1.5, type: 'hum', dur: 8, f: 240, v: .12 },
  { t: AT.c3 + 6, type: 'hiss', dur: 3, v: .15 },
  { t: AT.c4 + .6, type: 'tick', v: .5 }, { t: AT.c4 + 1.4, type: 'tick', v: .5 }, { t: AT.c4 + 2.2, type: 'tick', v: .5 },
  { t: AT.c4 + 3.4, type: 'ding', m: 88, v: .18 },
  { t: AT.c5 - .1, type: 'pop', v: .8 },
  { t: AT.c5 + 1.5, type: 'bubbles', dur: 5, rate: 7, v: .3 },
  { t: AT.g5, type: 'slam' },
  { t: END.c6 + .5, type: 'beep', f: 2400, d: .1, v: .2 }, { t: END.c6 + .75, type: 'beep', f: 2400, d: .1, v: .2 }, { t: END.c6 + 1.0, type: 'beep', f: 2400, d: .1, v: .2 },
]);
