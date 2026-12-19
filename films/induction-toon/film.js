// כיריים אינדוקציה: "כל סיר מתכת עובד על אינדוקציה". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, dot, arc, seg, eo, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { glass: '#1f2026', glassHi: '#4a4d58', house: '#3b3f47', houseS: '#30333a', ferrite: '#55585e', board: '#2f6b4a', boardS: '#25583c',
  steel: '#a9b0b9', steelS: '#878f99', steelHot: '#d9774a', alu: '#dde2e6', aluS: '#bfc6cc', water: '#7fb6d6', waterS: '#5d97bb',
  field: '#a88be0', fieldS: '#7c5fc0', eddy: '#ffb347', cur: '#ffe45c', led: '#ff6a3c', ledOff: '#5a3a34' };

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
// a stainless pot with riveted handles, a glass lid with a steam vent, steam
function steelPot(x, y, w, h, t, steam = 1) {
  for (const sx of [-1, 1]) { shape(spline([[x + sx * w / 2, y - h * .78], [x + sx * (w / 2 + 30), y - h * .8], [x + sx * (w / 2 + 34), y - h * .66], [x + sx * w / 2, y - h * .64]], true, 6), { fill: '#c9d0d6', lw: 5 }); dot(x + sx * (w / 2 - 8), y - h * .72, 3.5, '#5d666e'); }
  shape([[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y - 10], [x + w / 2 - 8, y], [x - w / 2 + 8, y], [x - w / 2, y - 10]], { fill: '#c3cbd2', lw: 7, shade: () => {
    fillOnly(rect(x + w * .22, y - h, w * .28, h), '#98a3ad', { boil: 0 }); hiS(rect(x - w * .36, y - h + 8, w * .08, h - 18), .8); hiS(rect(x - w * .22, y - h + 8, w * .03, h - 18), .5);
    fillOnly(rect(x - w / 2, y - 16, w, 16), '#8a96a2', { boil: 0 }); } });
  // glass lid: steel rim, clear dome, black knob
  shape(spline([[x - w / 2 - 6, y - h], [x - w * .3, y - h - 26], [x + w * .3, y - h - 26], [x + w / 2 + 6, y - h]], true, 8), { fill: '#d8eef6', lw: 6, alpha: .9, shade: () => hiS(spline([[x - w * .3, y - h - 12], [x - w * .1, y - h - 22], [x - w * .05, y - h - 18], [x - w * .28, y - h - 8]], true, 6), .8) });
  stroke([[x - w / 2 - 6, y - h], [x + w / 2 + 6, y - h]], 8, { line: '#9aa4ae' });
  shape(rr(x - 16, y - h - 46, 32, 22, 8), { fill: '#24272c', lw: 4, shade: () => hiS(rect(x - 12, y - h - 44, 10, 4), .5) });
  if (steam) for (let k = 0; k < 3; k++) K.heatWave(x - w * .25 + k * w * .25, y - h - 50, 110 * steam, t + k, { col: '#ffffff', lw: 6, amp: 8 });
}
// grandma's old aluminium pot: dull, dented, bakelite handles
function aluPot(x, y, w, h) {
  for (const sx of [-1, 1]) shape(rr(x + (sx < 0 ? -w / 2 - 30 : w / 2 - 4), y - h * .78, 34, 16, 6), { fill: '#3a2a22', lw: 4 });
  shape([[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y - 12], [x + w / 2 - 12, y], [x - w / 2 + 12, y], [x - w / 2, y - 12]], { fill: '#d5dade', lw: 6, shade: () => {
    fillOnly(rect(x + w * .2, y - h - 10, w * .35, h + 20), '#b5bcc2', { boil: .2 });
    fillOnly(ell(x - w * .12, y - h * .45, w * .12, h * .16, 16), '#b5bcc2', { boil: .2 });
    stroke(quad([x - w * .22, y - h * .5], [x - w * .12, y - h * .62], [x - w * .02, y - h * .5], 8), 3, { line: '#8e979f' });
    for (let k = 0; k < 6; k++) stroke([[x - w / 2 + 6, y - h + 14 + k * h * .14], [x + w / 2 - 6, y - h + 16 + k * h * .14]], 1.5, { line: '#ffffff', boil: .2, alpha: .4 }); } });
  shape(ell(x, y - h, w / 2 + 4, 10, 22), { fill: '#b5bcc2', lw: 5 });
}
// the hob: black glass set in the worktop, seen slightly from above: zone rings and touch controls
function hob(t) {
  shape([[500, 1186], [1040, 1186], [1010, 1150], [530, 1150]], { fill: '#1d1f25', lw: 6, shade: () => {
    for (const [cx, rx] of [[650, 90], [880, 110]]) { stroke(ell(cx, 1168, rx, 14, 40), 2.5, { line: '#7a7f8c', boil: 0 }); stroke(ell(cx, 1168, rx * .7, 10, 30), 2, { line: '#5a5f6a', boil: 0 }); }
    for (let k = 0; k < 5; k++) dot(560 + k * 16, 1180, 3, k < 4 ? '#ff6a3c' : '#5a3a34');
    label('+', 960, 1178, 14, '#d9dce4'); label('−', 930, 1178, 14, '#d9dce4');
    fillOnly([[560, 1152], [620, 1152], [600, 1184], [540, 1184]], '#ffffff', { boil: 0, alpha: .12 });
  } });
  stroke([[500, 1186], [1040, 1186]], 5, { line: '#9aa4ae' });
}
function kitchen(t) {
  K.room({ wall: '#eae3d6', floor: '#a9825a', floorS: '#8d6a45', tiles: [880, 1180, '#f2efe8', '#d9d3c6'] });
  K.counter(-300, 1140, 1180, { col: '#7b5539', colS: '#644329', slab: '#d8d2c6' });
  // a wooden shelf on brackets, with grandma's aluminium pot and two jars
  shape(rect(20, 760, 400, 22), { fill: '#8a5e3c', lw: 6, shade: () => hiS(rect(20, 760, 400, 5), .35) }); for (const x of [70, 370]) shape([[x - 8, 782], [x + 8, 782], [x, 830]], { fill: '#6f4a2e', lw: 4 });
  aluPot(200, 758, 150, 100);
  jamJar(330, 758, 1, '#e08a1c', 'דבש'); jamJar(390, 758, .85, '#7a1030', 'ריבה');
  hob(t);
  steelPot(880, 1168, 190, 130, t);
  bread(220, 1180, .8);
}

// ───────── בתוך הכיריים ─────────
const GY = 1000, CX = 620, CY = 1140, HFLOOR = 1500;
const flip = t => Math.sin(q12(t) * TAU * 1.5 + .2) > 0 ? 1 : -1;  // הזרם מתהפך (בהדמיה, לאט)
function spiralPts(n = 200) { const p = []; for (let i = 0; i <= n; i++) { const s = i / n, r = 60 + 320 * s, a = s * 5 * TAU; p.push([CX + Math.cos(a) * r, CY + Math.sin(a) * r * .13]); } return p; }
const SPI = spiralPts(), SPP = K.path(SPI);
function housing(t, power) {
  K.screenRect('#e6dfd2');
  // kitchen above the hob: tiled wall, worktop on both sides of the glass
  fillOnly(rect(-800, -600, 2800, GY + 600), '#eae3d6', { boil: 0 });
  for (let y = 520; y < GY - 60; y += 90) for (let x = -800; x < 2000; x += 90) fillOnly(rr(x + 4, y + 4, 82, 82, 6), '#f4f1ea', { boil: 0, flat: true });
  K.lightPool(300, 600, 800, 'rgba(255,240,205,1)', .4);
  // the hob's steel tray: galvanised back panel with pressed ribs, side walls, base
  shape(rect(40, GY + 50, 1080, HFLOOR - GY - 50), { fill: '#9aa3ab', lw: 7, shade: () => { for (let k = 0; k < 5; k++) { fillOnly(rect(40, 1130 + k * 72, 1080, 22), '#b3bbc2', { boil: 0 }); stroke([[40, 1152 + k * 72], [1120, 1152 + k * 72]], 2, { line: '#7d868f', boil: 0 }); } K.lightPool(560, 1250, 600, 'rgba(255,255,255,1)', .25); } });
  fillOnly(rect(-800, GY + 50, 840, 900), '#7b5539', { boil: 0 }); fillOnly(rect(1120, GY + 50, 900, 900), '#7b5539', { boil: 0 });
  stroke([[40, GY + 50], [40, HFLOOR]], 7); stroke([[1120, GY + 50], [1120, HFLOOR]], 7);
  shape(rect(-800, HFLOOR, 2800, 40), { fill: '#6f7882', lw: 7 }); fillOnly(rect(-800, HFLOOR + 40, 2800, 700), '#644329', { boil: 0 });
  // ferrite bars under the coil
  for (let k = 0; k < 6; k++) shape(rr(260 + k * 125, CY + 60, 100, 26, 6), { fill: '#3d4046', lw: 5, shade: () => hiS(rect(262 + k * 125, CY + 62, 96, 5), .3) });
  // power board: heatsink with IGBT, smoothing capacitors, resonant capacitor, choke, fan
  shape(rr(640, 1300, 460, 190, 10), { fill: '#2f7a4c', lw: 6, shade: () => { for (let k = 0; k < 7; k++) stroke([[650, 1320 + k * 24], [1090, 1324 + k * 24]], 2, { line: '#5fb37c', boil: .2, alpha: .6 }); } });
  shape(rect(660, 1250, 130, 110), { fill: '#c9d0d6', lw: 6, shade: () => { for (let x = 672; x < 790; x += 14) fillOnly(rect(x, 1250, 6, 110), '#9aa4ae', { boil: 0 }); } });
  shape(rr(690, 1360, 70, 50, 5), { fill: '#1d1f22', lw: 5 }); for (let k = 0; k < 3; k++) shape(rect(700 + k * 20, 1410, 6, 24), { fill: '#c9d0d6', lw: 3 });
  for (const [x, h] of [[810, 100], [870, 120], [930, 90]]) shape(rr(x, 1470 - h, 50, h, 10), { fill: '#2f5fb5', lw: 5, shade: () => { fillOnly(rect(x, 1470 - h, 50, 14), '#c9d0d6', { boil: 0 }); stroke([[x + 25, 1460 - h], [x + 25, 1464 - h + 6]], 2, { boil: 0 }); hiS(rect(x + 8, 1484 - h, 6, h - 30), .4); } });
  shape(rr(992, 1380, 90, 60, 6), { fill: '#f2c21a', lw: 5, shade: () => label('MKP', 1037, 1410, 18, '#3a3020') });
  shape(ell(1036, 1338, 40, 32, 22), { fill: '#c06a2a', lw: 5, shade: () => { fillOnly(ell(1036, 1338, 16, 12, 14), '#2f7a4c', { boil: 0 }); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; stroke([[1036 + Math.cos(a) * 18, 1338 + Math.sin(a) * 14], [1036 + Math.cos(a) * 38, 1338 + Math.sin(a) * 30]], 2, { line: '#8a4a1a', boil: 0 }); } } });
  K.tube([[760, 1250], [760, 1215], [CX - 60, CY + 30]], 10, '#c87a3a', '#f0b585');
  K.tube([[1000, 1300], [1000, 1215], [CX + 380, CY + 10]], 10, '#c87a3a', '#f0b585');
  // control board under the glass with the power LEDs that shine through it
  shape(rr(40, GY + 56, 330, 40, 6), { fill: '#2f7a4c', lw: 5 });
  for (let k = 0; k < 9; k++) { const on = k < Math.round(power * 9); shape(rr(56 + k * 34, GY + 62, 22, 26, 5), { fill: on ? '#ff6a3c' : '#5a3a34', lw: 4 }); if (on) glowAt(67 + k * 34, GY + 60, 40, '#ff8a5c', .35); }
}
function glass() {
  shape(rect(40, GY, 1080, 50), { fill: '#1d1f25', lw: 7, shade: () => { for (let x = 80; x < 1100; x += 260) stroke([[x, GY + 12], [x + 120, GY + 12]], 4, { line: '#4a4d58' }); fillOnly(rect(40, GY, 1080, 6), '#ffffff', { boil: 0, alpha: .2 }); } });
  for (const x of [20, 1120]) shape(rect(x, GY - 6, 20, 62), { fill: '#b8c1c9', lw: 5 });
  shape(rect(-800, GY - 6, 820, 62), { fill: '#d8d2c6', lw: 7, shade: () => hiS(rect(-800, GY - 6, 820, 8), .6) });
  shape(rect(1140, GY - 6, 900, 62), { fill: '#d8d2c6', lw: 7, shade: () => hiS(rect(1140, GY - 6, 900, 8), .6) });
}
function coil(t, power) {
  // carrier disc, litz-wire spiral with strand texture, a temperature sensor in the middle
  shape(ell(CX, CY + 16, 400, 58, 64), { fill: '#2a2d33', lw: 6, shade: () => hiS(ell(CX - 120, CY - 10, 150, 8, 20), .15) });
  K.tube(SPI, 12, '#c87a3a', '#f6c49c', { boil: .3 });
  stroke(SPI.map(([x, y]) => [x + 2, y + 2]), 2, { line: '#8a4a1a', boil: .3, alpha: .6 });
  shape(ell(CX, CY - 2, 28, 7, 16), { fill: '#f2efe6', lw: 4 });
  if (power > 0) { const f = flip(t), n = Math.round(26 * power);
    for (let k = 0; k < n; k++) { const u = ((k / n + f * t * .12) % 1 + 1) % 1, [x, y] = SPP.at(Math.min(.999, u)); dot(x, y, 8, INK); dot(x, y, 5, '#ffe45c'); } }
}
// magnetic field lines: loops through the glass into the pot base; arrows flip with the current
function field(t, on, conc = 1) {
  if (on <= 0) return;
  const f = flip(t);
  for (let k = 0; k < 4; k++) {
    const rx = 90 + k * 75, ry = 70 + k * 55 * conc, pts = arc(CX, CY - 40, rx, ry, 0, TAU, 60);
    stroke(pts, 5, { line: C.fieldS, boil: .4, alpha: .9 * on });
    for (let j = 0; j < 3; j++) { const a = (j / 3) * TAU + k * .7 + f * t * .9, x = CX + Math.cos(a) * rx, y = CY - 40 + Math.sin(a) * ry, d = f * (-1);
      const tx = -Math.sin(a) * d * -1, ty = Math.cos(a) * d * -1;
      shape([[x + tx * 16, y + ty * 16], [x - tx * 8 - ty * 10, y - ty * 8 + tx * 10], [x - tx * 8 + ty * 10, y - ty * 8 - tx * 10]], { fill: C.field, lw: 3, alpha: on }); }
  }
}
// pot in section: thin walls, a capsule base (steel / aluminium core / magnetic steel), water, eddy currents and heat
const PX0 = 340, PX1 = 960, PB = GY, PT0 = 420, BOT = 95;
function potSection(t, { kind = 'steel', heat = 0, eddy = 0, app = 1, magnet = 0 }) {
  if (app <= 0) return;
  push(); translate((PX0 + PX1) / 2, PB); scale(1, app); translate(-(PX0 + PX1) / 2, -PB);
  const steel = kind === 'steel', metal = steel ? '#c3cbd2' : '#d5dade', metalS = steel ? '#98a3ad' : '#b5bcc2', WT = 22;
  // handles (riveted loops / old bakelite)
  for (const sx of [-1, 1]) { const hx = sx < 0 ? PX0 : PX1;
    if (steel) { shape(spline([[hx, PT0 + 70], [hx + sx * 80, PT0 + 64], [hx + sx * 90, PT0 + 120], [hx, PT0 + 126]], true, 6), { fill: '#c9d0d6', lw: 6, shade: () => hiS(rect(hx + sx * 20 - 10, PT0 + 70, 40, 6), .6) }); fillOnly(spline([[hx + sx * 10, PT0 + 84], [hx + sx * 64, PT0 + 82], [hx + sx * 68, PT0 + 108], [hx + sx * 10, PT0 + 110]], true, 6), '#eae3d6', { boil: 0 }); stroke(spline([[hx + sx * 10, PT0 + 84], [hx + sx * 64, PT0 + 82], [hx + sx * 68, PT0 + 108], [hx + sx * 10, PT0 + 110]], true, 6), 5); dot(hx - sx * 10, PT0 + 80, 5, '#5d666e'); dot(hx - sx * 10, PT0 + 116, 5, '#5d666e'); }
    else shape(rr(sx < 0 ? PX0 - 80 : PX1 - 2, PT0 + 70, 82, 32, 10), { fill: '#3a2a22', lw: 5, shade: () => hiS(rect(sx < 0 ? PX0 - 74 : PX1 + 4, PT0 + 74, 70, 5), .3) }); }
  // walls with a rolled rim
  shape(rect(PX0, PT0, WT, PB - PT0), { fill: metal, lw: 6, shade: () => hiS(rect(PX0 + 4, PT0, 5, PB - PT0), .7) });
  shape(rect(PX1 - WT, PT0, WT, PB - PT0), { fill: metalS, lw: 6 });
  for (const x of [PX0 + WT / 2, PX1 - WT / 2]) shape(ell(x, PT0, 16, 12, 12), { fill: metal, lw: 5 });
  // water
  shape(rect(PX0 + WT, PT0 + 70, PX1 - PX0 - 2 * WT, PB - BOT - PT0 - 70), { fill: '#5fb0e0', lw: 5, shade: () => {
    fillOnly(rect(PX0 + WT, PT0 + 70, PX1 - PX0 - 2 * WT, 16), '#bfe6fb', { boil: .2 });
    fillOnly(rect(PX0 + WT, PT0 + 300, PX1 - PX0 - 2 * WT, 300), '#3f8fc9', { boil: 0, alpha: .35 });
    hiS(rect(PX0 + 60, PT0 + 100, 14, 300), .25);
    if (heat > .2) for (let k = 0; k < 18; k++) { const ph = (t * (.4 + heat * .5) + hash(k * 2.7)) % 1, x = PX0 + 70 + hash(k * 9.1) * (PX1 - PX0 - 140) + Math.sin(ph * 8 + k) * 10, y = PB - BOT - 10 - ph * (PB - BOT - PT0 - 80);
      shape(ell(x, y, 9 * heat + 3, 9 * heat + 3, 10), { fill: '#e4f5fd', lw: 3, shade: () => hiS(ell(x - 3, y - 3, 3, 2, 6), .9) }); } } });
  // the base: steel pot = three-layer capsule; aluminium pot = one thin aluminium layer
  const y0 = PB - BOT;
  if (steel) {
    shape(rect(PX0, y0, PX1 - PX0, 20), { fill: metal, lw: 5 });
    shape(rect(PX0 + 10, y0 + 20, PX1 - PX0 - 20, 40), { fill: '#e3e7ea', lw: 4, shade: () => { for (let x = PX0 + 30; x < PX1 - 20; x += 40) stroke([[x, y0 + 26], [x + 14, y0 + 54]], 2, { line: '#c3cbd2', boil: 0 }); } });
  } else shape(rect(PX0, y0, PX1 - PX0, 60), { fill: metal, lw: 5 });
  shape(rect(PX0, y0 + 60, PX1 - PX0, BOT - 60), { fill: steel ? '#7d8892' : metal, lw: 6, shade: () => {
    if (heat > 0) fillOnly(rect(PX0, y0 + 60, PX1 - PX0, BOT - 60), '#ff6a2a', { boil: .3, alpha: heat * .9 });
    if (heat > .5) glowAt((PX0 + PX1) / 2, PB - 18, 300, '#ffb070', heat * .5);
    if (eddy > 0) { const f = flip(t);
      for (let k = 0; k < 6; k++) { const ex = PX0 + 70 + k * 96, ey = PB - (BOT - 60) / 2, a0 = f * t * 5 + k;
        stroke(arc(ex, ey, 34, 13, a0, a0 + 4.6, 20), 5, { line: C.eddy, alpha: eddy });
        const ae = a0 + 4.6; dot(ex + Math.cos(ae) * 34, ey + Math.sin(ae) * 13, 6 * eddy, C.eddy); } } } });
  if (steel && heat > .4) { shape(rect(PX0, y0, PX1 - PX0, 20), { fill: '#e8a070', lw: 5, alpha: heat * .6 }); }
  if (heat > .4) for (let k = 0; k < 4; k++) K.heatWave(PX0 + 120 + k * 130, PT0 + 50, 160 * heat, t + k * .5, { col: '#ffffff', lw: 6, amp: 10 });
  pop();
  // a red horseshoe magnet with steel pole tips: it falls off the aluminium
  if (magnet > 0) { const fall = magnet, y = lerp(PT0 + 260, GY - 30, eio(fall)), a = fall * 1.4;
    push(); translate(PX0 + 90, y); rotate(-a); scale(1.5);
    shape([[-32, -40], ...K.arc(0, 0, 32, 32, Math.PI, 0, 16), [32, -40], [14, -40], ...K.arc(0, 0, 14, 14, 0, Math.PI, 12), [-14, -40]], { fill: '#d8302a', lw: 5, shade: () => { fillOnly(rect(-34, -42, 68, 16), '#d9dde2', { boil: 0 }); hiS(rect(-28, -20, 5, 30), .5); } });
    pop(); }
}

// ───────── מצלמה ─────────
const WIDE = [600, 960, .88];
const SH = [...K.introShots([560, 1010, .95], [480, 1130, 1.18], [880, 1110]),
  [PT.sw, WIDE, [600, 980, .92]],
  [AT.c2 + .5, [570, 1230, 1.25], [580, 1225, 1.3]],
  [AT.g2 - .05, [380, 1330, 2.1], [380, 1330, 2.15]],
  [AT.c3 - .05, [620, 1000, .95], [620, 990, 1.0]],
  [AT.c4 - .1, [730, 880, 1.5], [730, 870, 1.55]],
  [AT.c4 + 3.6, [650, 930, 2.3], [650, 920, 2.4]],
  [AT.g3 - .05, [240, 880, 2.1], [240, 875, 2.15]],
  [AT.c5 - .05, [560, 960, .95], [560, 950, .97]],
  [AT.g4 - .05, [240, 880, 2.0], [240, 875, 2.05]],
  [AT.c6 - .1, [480, 880, 1.15], [480, 870, 1.18]],
  [AT.g5 - .05, [250, 870, 2.3], [250, 870, 2.35]],
  [AT.c7 - 1.0, [380, 830, 1.5], [380, 830, 1.58]]];
K.shake(AT.g5 + .05, .4, 12);

function cast(t) {
  if (t < AT.c4 - .1) return { c: [330, HFLOOR, .42], g: [420, HFLOOR, .42, -1] };
  return { c: [215, GY, .42], g: [290, GY, .42, -1] };
}
// עוצמה: מלאה, יורדת באמצע c5 ועולה שוב
function powerAt(t) {
  if (t < AT.c5 + .9 || t >= AT.g4) return 1;
  if (t < AT.c5 + 2.3) return .33;
  return 1;
}

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    kitchen(t);
    K.CUBE(320, 1560, 1.0, 1, t, { mood: 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(490, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    K.portalAt(880, 1110, t, 90);
  } else {
    const pw = powerAt(t), alu = t >= AT.g4 + .6 && t < AT.c7 - 1.0;
    const swap = alu ? eo(seg(t, AT.g4 + .6, AT.g4 + 1.0)) : t >= AT.c7 - 1.0 ? eo(seg(t, AT.c7 - 1.0, AT.c7 - .6)) : 1;
    housing(t, pw);
    coil(t, pw);
    glass();
    // חום התחתית: נבנה ב-c4, מגיב מיד לעוצמה ב-c5
    let heat = 0;
    if (t >= AT.c4 + 1.5) heat = eio(seg(t, AT.c4 + 1.5, AT.c4 + 4)) * (pw < 1 ? .35 : 1);
    if (alu) heat = 0;
    const eddy = t >= AT.c4 + .8 ? (alu ? .25 : pw) : 0;
    potSection(t, { kind: alu ? 'alu' : 'steel', heat, eddy, app: swap, magnet: alu && t >= AT.c6 ? seg(t, AT.c6 + .4, AT.c6 + 1.6) : 0 });
    field(t, t >= AT.c3 ? (alu ? .8 : 1) * Math.min(1, pw + .2) : 0);
    const { c, g } = cast(t), worry = t >= AT.g5 - .1 && t < AT.c7;
    K.CUBE(c[0], c[1], c[2], 1, t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'happy', device: 1, look: t >= AT.c7 ? [.9, -.1] : [.6, -.5] });
    K.GUY(g[0], g[1], g[2], g[3], t, { mood: worry ? 'surprised' : t >= AT.c7 ? 'calm' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.6] });
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'bubbles', dur: 7.5, rate: 4, v: .15 },
  { t: PT.sw + .3, type: 'hum', dur: AT.c4 - PT.sw, f: 120, v: .2 },
  { t: AT.c3 + .3, type: 'sweep', dur: 1.4, f0: 200, f1: 700, v: .15 },
  { t: AT.c4 + 1.5, type: 'bubbles', dur: 5, rate: 8, v: .3 },
  { t: AT.c5 + .9, type: "beep", f: 1800, v: .2 }, { t: AT.c5 + 2.3, type: 'beep', f: 2400, v: .2 },
  { t: AT.c5 + 2.4, type: "bubbles", dur: 2.5, rate: 9, v: .3 },
  { t: AT.g4 + .6, type: 'clack', v: .7 },
  { t: AT.c6 + 1.5, type: 'clack', p: 1.3, v: .6 },
  { t: AT.g5, type: 'thump', v: .5 },
  { t: AT.c7 - .6, type: 'clack', v: .5 },
]);
