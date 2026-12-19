// ערכת הסדרה "מאחורי הקלעים": שתי הדמויות, השער, המעבר, הכתוביות, המצלמה וסדר הזמנים.
// כל סרט מייבא מכאן ומוסיף רק את העולם שלו. נבנה על toon.js (מנוע הציור של Lemo-Opuscar, MIT).
import { clamp, lerp, seg, ss, eo, ei, eio, back, hash, TAU, mulberry, vnoise } from '/core/lib.js';
import * as T from './toon.js';
export * from './toon.js';
export { clamp, lerp, seg, ss, eo, ei, eio, back, hash, TAU, mulberry, vnoise };
const { INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, quad, dot } = T;
export const W = 1080, H = 1920;
export const env = (t, a, b, fi = .15, fo = .15) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));
export const q12 = t => Math.floor(t * 12 + 1e-6) / 12;              // זמן "על שניים" לפוזות הדמויות

export const P = { skin: '#e3b48c', skinS: '#c6946c', hair: '#3f2a20', hairS: '#2c1d17', sweater: '#c9963a', sweaterS: '#a67a2a', pants: '#6c7548', pantsS: '#545c37',
  shoe: '#5e4030', frame: '#33261e', white: '#ffffff', mouthIn: '#4a1a2a', tongue: '#d9677a',
  cube: '#eb9c90', cubeS: '#cf7a6c', cubeT: '#f6c6bb', key: '#c5c9cf', keyS: '#989ea8', wall: '#ebe5d9',
  glow: '#9ef0ff', glowRim: '#35c9e8', core: '#f4ffff', coral: '#e8503c',
  steel: '#b3b9c2', steelS: '#8b929d', copper: '#c87a4a', copperS: '#a35f36', brass: '#c9a24e', brassS: '#a47f34',
  water: '#7fb6d6', waterS: '#5d97bb', heat: '#e8703c', cold: '#a9d8ee' };
// ───────── פנים ─────────
export function eye(cx, cy, rx, ry, { lid = 0, look = [0, 0], pupil = 4.5, skin = P.skin, closed = false, lw = 6, jitter = 0 } = {}) {
  if (closed) { stroke(arc(cx, cy + ry * .15, rx * .8, ry * .45, Math.PI * .1, Math.PI * .9, 14), lw); return; }
  shape(ell(cx, cy, rx, ry, 36), { fill: P.white, lw, shade: () => {
    dot(cx + look[0] * rx * .55 + jitter, cy + look[1] * ry * .5, pupil);
    if (lid > 0) { const yl = cy - ry + lid * 2 * ry;
      fillOnly([[cx - rx * 1.3, cy - ry * 1.4], [cx + rx * 1.3, cy - ry * 1.4], [cx + rx * 1.3, yl], [cx - rx * 1.3, yl + ry * .08]], skin, { boil: .5 });
      stroke([[cx - rx * 1.2, yl + ry * .08], [cx + rx * 1.2, yl]], lw); } } });
}
export function mouth(cx, cy, mw, { o = 0, w = 1, sm = 0, skew = 0, lw = 6, teeth = true } = {}) {
  const hw = mw * w / 2, k = mw * .22, lc = [cx - hw, cy - sm * k + skew * k], rc = [cx + hw, cy - sm * k - skew * k];
  if (o < .07) { stroke(quad(lc, [cx, cy + sm * k * 1.2], rc, 12), lw); return; }
  const h = o * mw * .62;
  const up = quad(lc, [cx, cy - h * .25 + sm * k * .4], rc, 12), dn = quad(rc, [cx, cy + h + sm * k * .6], lc, 14);
  shape([...up, ...dn], { fill: P.mouthIn, lw, shade: () => {
    if (teeth && o > .22) fillOnly(rect(cx - hw * 1.2, cy - h, hw * 2.4, h * .32 + 8), P.white, { boil: .3 });
    fillOnly(ell(cx + hw * .15, cy + h * .95, hw * .6, h * .45, 20), P.tongue, { boil: .3 }); } });
}
export const sweat = (x, y, s = 1) => shape(spline([[x, y - 16 * s], [x + 9 * s, y + 4 * s], [x, y + 12 * s], [x - 9 * s, y + 4 * s]]), { fill: '#bfe9ff', lw: 5 });
export function curls(cx, cy, r, n, amp, ph = 0) { const p = []; for (let i = 0; i < n * 2; i++) { const a = ph + i / (n * 2) * TAU, rr_ = r + (i % 2 ? amp : -amp * .25); p.push([cx + Math.cos(a) * rr_, cy + Math.sin(a) * rr_ * .95]); } return spline(p, true, 5); }
export function keyProp(x, y, a, s = 1) { push(); translate(x, y); rotate(a); scale(s);
  shape([[-8, 0], [8, 0], [8, 52], [16, 58], [8, 64], [8, 72], [18, 80], [8, 86], [8, 100], [0, 108], [-8, 100]], { fill: P.key, lw: 5 });
  shape(ell(0, -22, 26, 26, 24), { fill: P.key, lw: 6 }); shape(ell(0, -26, 9, 9, 14), { fill: P.wall, lw: 4 }); pop(); }

// ───────── הבחור ─────────
// מקור בכפות הרגליים, y למטה. pose: armR/armL יעדי כפות ידיים, look, lid, brow, o (פה), sm, panic, lean, squash, key
export function guy(x, y, s, face, p) {
  const { armR = [96, -250], armL = [-92, -250], look = [0, 0], lid = .12, brow = 0, o = 0, sm = .4, w = 1, panic = 0, lean = 0, sq = 0, key = null, blink = false, t = 0 } = p;
  push(); translate(x, y); scale(s * face * (1 + sq * .5), s * (1 - sq)); rotate(lean);
  const jx = panic ? (hash(Math.floor(t * 12) * 3.1) - .5) * 9 * panic : 0;
  translate(jx, 0);
  // רגליים ונעליים
  for (const sx of [-1, 1]) { shape(noodle([sx * 34, -240], [sx * 40, -22], sx * 4, 50, 42), { fill: P.pants, lw: 7, shade: () => fillOnly(rect(sx * 40 + 4, -260, 40, 260), P.pantsS, { boil: .3 }) });
    shape(spline([[sx * 40 - 26, -4], [sx * 40 - 22, -26], [sx * 40 + 14, -30], [sx * 40 + 44, -12], [sx * 40 + 44, 0]]), { fill: P.shoe, lw: 7 }); }
  // זרוע אחורית
  const shL = [-78, -405], shR = [78, -405];
  shape(noodle(shL, armL, -18, 46, 38), { fill: P.sweaterS, lw: 7 }); shape(ell(armL[0], armL[1], 22, 22, 18), { fill: P.skin, lw: 6 });
  // סוודר
  shape(spline([[-84, -420], [-50, -446], [50, -446], [84, -420], [80, -300], [74, -228], [-74, -228], [-80, -300]], true, 6), { fill: P.sweater, lw: 7, shade: () => {
    fillOnly(rect(34, -460, 80, 260), P.sweaterS, { boil: .3 });
    for (let k = -2; k <= 2; k++) stroke(quad([k * 24 - 8, -400], [k * 24, -330], [k * 24 - 8, -250], 8), 3, { line: P.sweaterS }); } });
  stroke([[-72, -244], [72, -244]], 5);
  shape(spline([[-34, -452], [0, -430], [34, -452], [26, -466], [-26, -466]]), { fill: P.sweaterS, lw: 6 });
  // ראש: שיער מאחור, פנים, תלתלים מלפנים
  const hy = -545;
  shape(curls(0, hy - 46, 132, 11, 20, .3), { fill: P.hair, lw: 7, shade: () => fillOnly(ell(70, hy - 20, 90, 150, 24), P.hairS, { boil: .3 }) });
  shape(ell(-92, hy + 8, 16, 22, 16), { fill: P.skin, lw: 6 }); shape(ell(92, hy + 8, 16, 22, 16), { fill: P.skinS, lw: 6 });
  shape(spline([[-90, hy - 20], [-60, hy - 92], [60, hy - 92], [90, hy - 20], [84, hy + 50], [44, hy + 96], [-44, hy + 96], [-84, hy + 50]], true, 6), { fill: P.skin, lw: 7, shade: () => fillOnly(ell(96, hy + 20, 46, 130, 20), P.skinS, { boil: .3 }) });
  shape(curls(0, hy - 78, 84, 8, 16, .9).filter(q => true), { fill: P.hair, lw: 7 });
  // עיניים בתוך משקפיים עגולים
  const ey = hy - 6, wide = 1 + panic * .22;
  for (const sx of [-1, 1]) { eye(sx * 44, ey, 34 * wide, 36 * wide, { lid: blink ? 0 : lid * (1 - panic), look, pupil: 5 - panic * 1.6, closed: blink, jitter: panic ? (hash(Math.floor(t * 12) + sx) - .5) * 6 : 0 });
    shape(ell(sx * 44, ey, 45 * wide, 46 * wide, 30), { fill: null, lw: 7, line: P.frame }); }
  stroke(quad([-8, ey - 6], [0, ey - 14], [8, ey - 6], 6), 6, { line: P.frame });
  stroke([[86 * wide, ey - 6], [96, ey - 12]], 6, { line: P.frame }); stroke([[-86 * wide, ey - 6], [-96, ey - 12]], 6, { line: P.frame });
  for (const sx of [-1, 1]) stroke(quad([sx * 22, ey - 62 - brow * 14 + sx * brow * 0], [sx * 46, ey - 74 - brow * 18], [sx * 70, ey - 60 - brow * 4 + panic * 10], 8), 8, { line: P.hair });
  stroke(quad([4, hy + 28], [18, hy + 40], [2, hy + 46], 8), 6);
  mouth(4, hy + 66, 60, { o, sm, w });
  if (panic > .3) { sweat(-112, hy - 30, 1.1); sweat(118, hy + 10, .9); }
  // זרוע קדמית והמפתח
  shape(noodle(shR, armR, 20, 46, 38), { fill: P.sweater, lw: 7 });
  if (key != null) keyProp(armR[0] + 4, armR[1] - 34, key, 1.0);
  shape(ell(armR[0], armR[1], 23, 23, 18), { fill: P.skin, lw: 6 });
  pop();
}

// ───────── הקובייה ─────────
export function cube(x, y, s, face, p) {
  const { armR = [128, -96], armL = [-126, -96], look = [0, 0], lid = .46, o = 0, sm = -.1, sq = 0, lean = 0, blink = false, device = 0, press = 0 } = p;
  push(); translate(x, y); scale(s * face * (1 + sq * .6), s * (1 - sq)); rotate(lean);
  for (const sx of [-1, 1]) shape(noodle([sx * 40, -44], [sx * 44, -8], 0, 32, 30), { fill: P.cubeS, lw: 7 });
  shape(noodle([-98, -140], armL, -10, 28, 24), { fill: P.cubeS, lw: 7 });
  shape(spline([[-104, -226], [-76, -274], [118, -274], [102, -226]], true, 4), { fill: P.cubeT, lw: 7 });
  shape(rr(-104, -232, 208, 196, 40), { fill: P.cube, lw: 7, shade: () => { fillOnly(rect(56, -240, 70, 220), P.cubeS, { boil: .3 }); fillOnly(ell(-58, -196, 22, 10, 12), 'rgba(255,255,255,.5)', { boil: .2 }); } });
  for (const sx of [-1, 1]) eye(sx * 42, -150, 30, 32, { lid: blink ? 0 : lid, look, pupil: 5, skin: P.cube, closed: blink });
  mouth(0, -92, 40, { o: o * .9, sm, w: .9, teeth: false });
  shape(noodle([100, -140], armR, 10, 28, 24), { fill: P.cube, lw: 7 });
  if (device > 0) { push(); translate(armR[0] + 8, armR[1] - 30); rotate(.15); scale(device);
    stroke(spline([[10, -40], [18, -62], [6, -78]], false), 5); dot(6, -80, 7, P.coral);
    shape(rr(-24, -42, 48, 76, 10), { fill: '#8d96a3', lw: 6, shade: () => fillOnly(rect(8, -44, 22, 84), '#6c7482', { boil: .3 }) });
    shape(ell(0, -18 + press * 3, 13, 12 - press * 3, 18), { fill: press ? P.glow : '#f3f0e6', lw: 5 });
    shape([[-5, 4], [5, 4], [8, 24], [-8, 24]], { fill: INK, lw: 2 }); dot(0, 2, 7); pop(); }
  shape(ell(armR[0], armR[1], 17, 17, 14), { fill: P.cube, lw: 6 });
  pop();
}

// ───────── שער ─────────
export function portal(x, y, R, t) {
  if (R <= 1) return;
  const rim = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = R * (1 + .09 * Math.sin(i * 2.3 + Math.floor(t * 12) * 1.3)); rim.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  shape(spline(rim, true, 5), { fill: P.glowRim, lw: 7, shade: () => {
    fillOnly(ell(x, y, R * .82, R * .82, 30), P.glow, { boil: .5 });
    for (let k = 0; k < 4; k++) { const a0 = t * 3.2 + k * TAU / 4, pts = []; for (let j = 0; j <= 14; j++) { const u = j / 14, a = a0 + u * 3.6, r = R * .86 * (1 - u); pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } stroke(pts, 6, { line: P.glowRim, boil: .5 }); }
    fillOnly(ell(x, y, R * .26, R * .26, 20), P.core, { boil: .5 }); } });
  for (let k = 0; k < 5; k++) { const a = t * 2.1 + k * 1.3, r = R * (1.18 + .1 * Math.sin(t * 5 + k)); dot(x + Math.cos(a) * r, y + Math.sin(a) * r, 5, P.glow); }
}


// ───────── נתונים וזמנים ─────────
export let TL, LINES, LIPS, DURS, AT = {}, END = {}, DUR = 60, PT = {}, CUT = 0;
export async function load() {
  const j = async f => (await fetch(f)).json();
  [TL, LINES, LIPS, DURS] = await Promise.all([j('timeline.json'), j('lines.json'), j('voice/lips.json'), j('voice/dur.json')]);
  for (const l of LINES) { AT[l.id] = TL.vo[l.id]; END[l.id] = TL.vo[l.id] + DURS[l.id]; }
  DUR = TL.dur; Object.assign(PT, TL.portal); CUT = TL.cut;
}
export function lip(id, t) { const t0 = AT[id], q = Math.floor((t - t0) * 12) / 12, L = LIPS[id]; if (q < 0 || q > DURS[id]) return 0; const i = Math.min(L.o.length - 1, Math.round(q * 24)); return Math.max(L.o[i], L.o[Math.min(L.o.length - 1, i + 1)] * .6); }
export const mouthOf = (who, t) => Math.max(0, ...LINES.filter(l => l.who === who).map(l => lip(l.id, t)));
export const talking = (who, t) => LINES.some(l => l.who === who && t >= AT[l.id] && t <= END[l.id]);
export const blinkAt = (t, ph) => ((t + ph) % 3.1) < .13;
export const lineAt = t => LINES.find(l => t >= AT[l.id] && t < END[l.id]);

// ───────── דמויות אוטומטיות ─────────
// mood: proud | neutral | curious | surprised | panic | calm | happy.  כל ערך אפשר לדרוס דרך o.
const GMOOD = { proud: { lid: .22, brow: .8, sm: .9 }, neutral: { lid: .12, brow: .2, sm: .3 }, curious: { lid: .05, brow: .7, sm: .1, look: [.5, -.7] },
  surprised: { lid: 0, brow: 1, sm: -.3, panic: .3 }, panic: { lid: 0, brow: 1, sm: -.8, panic: 1, w: 1.15 }, calm: { lid: .3, brow: -.1, sm: -.3 }, happy: { lid: .15, brow: .6, sm: 1 } };
function GUY_(x, y, s, face, t, o = {}) {
  if (o.shadow !== false) groundShadow(x, y, 120 * s);
  const q = q12(t), m = { ...GMOOD[o.mood || 'neutral'] }, tk = talking('GUY', t);
  let armR = [96, -250 + Math.sin(q * 3) * 3], armL = [-92, -250];
  if (tk) armR = [118 + Math.sin(q * 7) * 14, -330 + Math.sin(q * 9) * 22];
  if (o.mood === 'panic') { armR = [120, -470 + Math.sin(q * 30) * 8]; armL = [-120, -470]; }
  if (o.mood === 'curious' && !tk) armR = [30, -470];
  if (o.mood === 'proud') armR = [150, -500 + Math.sin(q * 9) * 6];
  guy(x, y, s, face, { armR, armL, look: [.4, -.2], blink: blinkAt(t, 1.3 + x * .001) && (m.panic || 0) < .5, t, sq: .012 * Math.sin(q * 4 + 1), ...m, o: mouthOf('GUY', t), ...o });
}
const CMOOD = { deadpan: { lid: .46, sm: -.1 }, explain: { lid: .32, sm: 0 }, smug: { lid: .5, sm: .3 }, surprised: { lid: 0, sm: -.4 }, happy: { lid: .2, sm: .6 } };
function CUBE_(x, y, s, face, t, o = {}) {
  if (o.shadow !== false) groundShadow(x, y, 135 * s);
  const q = q12(t), m = { ...CMOOD[o.mood || 'deadpan'] }, tk = talking('CUBE', t);
  let armR = [128, -96 + Math.sin(q * 3) * 3];
  if (o.point != null) { const a = o.point; armR = [100 + Math.cos(a) * 110, -140 + Math.sin(a) * 110]; }
  else if (tk) armR = [150 + Math.sin(q * 6) * 10, -150 + Math.sin(q * 8) * 18];
  cube(x, y, s, face, { armR, look: [.5, -.2], blink: blinkAt(t, .4 + x * .001), sq: .015 * Math.sin(q * 4), ...m, o: mouthOf('CUBE', t), ...o });
}

// ───────── מצלמה ─────────
// shots: [[t0, [x, y, z], [x, y, z], ease?]] כל שוט נמשך עד תחילת הבא. ease: 'io' | 'in3' (זום מואץ) | fn
let SHAKES = [];
// characters record their on-screen box every frame (framecheck.mjs reads window.__chars to catch cut-off characters)
function tracked(who, fn, args) { T.S.track = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; T.S.inChar = true; try { fn(...args); } finally { T.S.inChar = false; } const b = T.S.track; T.S.track = null; (window.__chars ||= []).push({ who, ...b }); }
export const GUY = (...a) => tracked('GUY', GUY_, a);
export const CUBE = (...a) => tracked('CUBE', CUBE_, a);
export const shake = (t0, d = .4, a = 24) => SHAKES.push([t0, d, a]);
export function camera(t, shots) {
  let i = shots.length - 1; while (i > 0 && t < shots[i][0]) i--;
  const s = shots[i], t1 = shots[i + 1]?.[0] ?? DUR, [a, b = a, e = 'io'] = [s[1], s[2], s[3]];
  let u = seg(t, s[0], t1); u = e === 'io' ? eio(u) : e === 'lin' ? u : e === 'in3' ? u * u * u : e(u);
  const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), z = e === 'in3' ? a[2] * Math.pow(b[2] / a[2], u) : lerp(a[2], b[2], u);
  let sx = 0, sy = 0;
  for (const [t0, d, A] of SHAKES) { const k = env(t, t0, t0 + d, .02, d * .8); if (k > 0) { sx += (hash(Math.floor(t * 24) * 1.7 + t0) - .5) * A * k; sy += (hash(Math.floor(t * 24) * 2.9 + t0) - .5) * A * .8 * k; } }
  translate(W / 2 + sx, H * .46 + sy); scale(z); translate(-x, -y);
}
// שוטי פתיחה סטנדרטיים: שניים בחדר בזמן g1, בינוני על הקובייה בזמן c1, זום מואץ לתוך השער
export function introShots(two, med, target) {
  return [[0, two, [two[0], two[1] - 10, two[2] * 1.05]], [AT.c1 - .15, med, [med[0] + 10, med[1] - 10, med[2] * 1.04]], [PT.rush, [med[0] + 10, med[1] - 10, med[2] * 1.04], [target[0], target[1], 14], 'in3']];
}

// ───────── שער ומעבר ─────────
export function portalAt(x, y, t, R = 120) {
  const open = t < PT.open ? 0 : back(seg(t, PT.open, PT.open + .35), 1.3);
  portal(x, y, R * open, t);
  if (open > 0) T.screenRect(P.glow, .1 * Math.min(1, open));
}
export function swirl(t) {
  const c0 = PT.sw - .45, cov = seg(t, c0, PT.sw), unc = seg(t, PT.sw, PT.sw + .5);
  if (cov <= 0 || unc >= 1) return;
  const g = T.g; g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.beginPath(); g.rect(0, 0, W, H);
  if (unc > 0) g.arc(W / 2, H * .46, 1500 * eo(unc), 0, TAU, true);
  g.clip('evenodd');
  const R = t < PT.sw ? 1500 * cov * cov : 3000; g.fillStyle = P.glow; g.beginPath(); g.arc(W / 2, H * .46, R, 0, TAU); g.fill();
  g.strokeStyle = P.glowRim; g.lineWidth = 46; g.lineCap = 'round';
  for (let k = 0; k < 5; k++) { g.beginPath(); for (let j = 0; j <= 40; j++) { const u = j / 40, a = t * 9 + k * TAU / 5 + u * 5, r = Math.max(R, 1500) * (1 - u); const x = W / 2 + Math.cos(a) * r, y = H * .46 + Math.sin(a) * r; j ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  g.fillStyle = P.core; g.beginPath(); g.arc(W / 2, H * .46, Math.min(R, 1500) * .2, 0, TAU); g.fill(); g.restore();
}
// הקובייה במסדרון: שולפת מכשיר ולוחצת לפני שהשער נפתח
export const deviceOut = t => eo(seg(q12(t), PT.open - 1.0, PT.open - .7));
export const devicePress = t => (q12(t) >= PT.open - .1 && q12(t) < PT.open + .2) ? 1 : 0;

// ───────── כתוביות ומיתוג ─────────
const WHO = { get GUY() { return P.sweater; }, get CUBE() { return P.cube; } };
function wrap(g, s, maxW) { const w = s.split(' '), out = []; let cur = ''; for (const x of w) { const n = cur ? cur + ' ' + x : x; if (g.measureText(n).width > maxW && cur) { out.push(cur); cur = x; } else cur = n; } out.push(cur); return out; }
// In the app's feed the video fills a phone screen (cropped about 100 px on each side), and the title bar and tabs
// cover its bottom fifth. So the subtitles sit near the top, like the rest of the series, and stay narrow.
export const SUB_Y = 300, SUB_W = 740, BX = 150;
// soft contact shadow under a character (look v2)
export function groundShadow(x, y, r) { const g = T.g, [a, b] = T.tx(x, y), z = T.zoom(); g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(a, b, 0, a, b, r * z); gr.addColorStop(0, 'rgba(20,12,30,.32)'); gr.addColorStop(1, 'rgba(20,12,30,0)');
  g.fillStyle = gr; g.save(); g.translate(a, b); g.scale(1, .22); g.translate(-a, -b); g.beginPath(); g.arc(a, b, r * z, 0, TAU); g.fill(); g.restore(); }
// gentle light falloff toward the corners: depth and focus (look v2)
export function vignette() { const g = T.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(W / 2, H * .45, H * .3, W / 2, H * .45, H * .78); gr.addColorStop(0, 'rgba(15,10,25,0)'); gr.addColorStop(1, 'rgba(15,10,25,.30)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H); }
export function subs(t) {
  const g = T.g, l = LINES.find(l => t >= AT[l.id] - .05 && t < Math.max(END[l.id] + .45, AT[l.id] + 1.3)); 
  g.setTransform(1, 0, 0, 1, 0, 0);
  // מיתוג קבוע בפינה
  g.font = '700 34px Heebo'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.lineJoin = 'round';
  g.lineWidth = 8; g.strokeStyle = 'rgba(27,20,34,.55)'; g.strokeText('מאחורי הקלעים', W - BX, 92); g.fillStyle = '#fff'; g.fillText('מאחורי הקלעים', W - BX, 92);
  g.beginPath(); g.arc(W - BX - g.measureText('מאחורי הקלעים').width - 22, 94, 9, 0, TAU); g.fillStyle = P.glowRim; g.fill();
  window.__sub = null;
  if (!l) return;
  g.font = '800 52px Heebo'; g.textAlign = 'center';
  const rows = wrap(g, l.text, SUB_W), a = seg(t, AT[l.id] - .05, AT[l.id] + .08), y0 = SUB_Y + (1 - a) * 12;
  g.globalAlpha = a;
  window.__sub = { y0: y0 - 50, y1: y0 - 50 + rows.length * 66 + 34 };
  const mw = Math.max(...rows.map(r => g.measureText(r).width));
  g.fillStyle = 'rgba(27,20,34,.62)'; g.beginPath(); g.roundRect(W / 2 - mw / 2 - 40, y0 - 50, mw + 110, rows.length * 66 + 34, 30); g.fill();
  rows.forEach((r, i) => { g.lineWidth = 10; g.strokeStyle = INK; g.strokeText(r, W / 2, y0 + i * 66); g.fillStyle = '#fff'; g.fillText(r, W / 2, y0 + i * 66); });
  const w = g.measureText(rows[0]).width;
  g.beginPath(); g.arc(W / 2 + mw / 2 + 36, y0 + 2, 14, 0, TAU); g.fillStyle = WHO[l.who]; g.fill(); g.lineWidth = 6; g.stroke(); g.globalAlpha = 1;
}

// ───────── תפאורת בית ─────────
// world-space linear gradient fill of a rect (look v2 sets)
function gradRect(x, y, w, h, c0, c1, { alpha = 1, horiz = false } = {}) { const g = T.g, [ax, ay] = T.tx(x, y), [bx, by] = T.tx(horiz ? x + w : x, horiz ? y : y + h); g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createLinearGradient(ax, ay, bx, by); gr.addColorStop(0, c0); gr.addColorStop(1, c1); const [px, py] = T.tx(x, y), [qx, qy] = T.tx(x + w, y + h);
  g.globalAlpha = alpha; g.fillStyle = gr; g.fillRect(Math.min(px, qx), Math.min(py, qy), Math.abs(qx - px), Math.abs(qy - py)); g.globalAlpha = 1; }
export function lightPool(x, y, r, col = 'rgba(255,244,214,1)', a = .45) { const g = T.g, [sx, sy] = T.tx(x, y), z = T.zoom(); g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }
// ───────── תפאורת בית (look v2: light, gloss, wood, contact shadows) ─────────
export function room({ wall = '#ebe5d9', wallS = '#ddd5c6', floor = '#a47a52', floorS = '#8a6340', tiles = null, floorY = 1560, base = '#f7f4ec' } = {}) {
  T.screenRect(wall);
  gradRect(-800, -400, 2800, floorY + 400, 'rgba(255,255,255,.35)', 'rgba(60,40,20,.10)');
  lightPool(150, 500, 900, 'rgba(255,240,200,1)', .35);                                  // warm daylight on the wall
  if (tiles) { const [y0, y1, c, cS] = tiles;
    fillOnly(rect(-800, y0, 2800, y1 - y0), cS, { boil: 0 });
    for (let y = y0; y < y1 - 10; y += 90) for (let x = -800; x < 2000; x += 90) {
      fillOnly(rr(x + 4, y + 4, 82, 82, 6), c, { boil: 0, flat: true });
      fillOnly([[x + 10, y + 10], [x + 46, y + 10], [x + 10, y + 46]], '#ffffff', { boil: 0, alpha: .45, flat: true });   // glaze highlight
    }
    gradRect(-800, y1 - 40, 2800, 40, 'rgba(0,0,0,0)', 'rgba(40,30,20,.18)'); }
  // wooden floor: planks with tone variation, staggered joints, grain, a sheen near the wall
  fillOnly(rect(-800, floorY, 2800, 900), floor, { boil: 0, flat: true });
  const fc = floor.match(/[0-9a-f]{2}/gi).map(h => parseInt(h, 16)), grey = Math.max(...fc) - Math.min(...fc) < 30;
  if (grey) {   // bathroom / laundry: large glossy floor tiles in perspective
    let yy = floorY; for (let k = 0; k < 8 && yy < floorY + 900; k++) { const h = 70 + k * 46, w = 160 + k * 60;
      for (let x = -800 - (k % 2) * w / 2, j = 0; x < 2000; x += w, j++) { fillOnly(rect(x + 3, yy + 3, w - 6, h - 6), hash(k * 17 + j) > .5 ? 'rgba(255,255,255,1)' : 'rgba(0,0,0,1)', { boil: 0, alpha: .05, flat: true });
        fillOnly([[x + 8, yy + 8], [x + w * .35, yy + 8], [x + 8, yy + h * .6]], '#ffffff', { boil: 0, alpha: .18, flat: true }); stroke([[x, yy], [x, yy + h]], 3, { line: floorS, boil: .2 }); }
      yy += h; stroke([[-800, yy], [2000, yy]], 3, { line: floorS, boil: .2 }); } }
  let y = grey ? floorY + 2000 : floorY;
  for (let k = 0; k < 9; k++) { const h = 34 + k * k * 9 + k * 18;
    for (let x = -800 + (k % 2) * 260, j = 0; x < 2000; x += 520, j++) { const v = hash(k * 31 + j * 7) - .5;
      fillOnly(rect(x, y, 520, h), v > 0 ? 'rgba(255,240,210,1)' : 'rgba(60,30,10,1)', { boil: 0, alpha: Math.abs(v) * .22, flat: true });
      stroke([[x, y + 2], [x, y + h - 2]], 3, { line: floorS, boil: .2 });
      for (let gr = 0; gr < 2; gr++) { const gy = y + h * (.3 + gr * .35); stroke([[x + 40, gy], [x + 200, gy + 4], [x + 420, gy - 3]], 2, { line: floorS, boil: .3, alpha: .5 }); } }
    y += h; stroke([[-800, y], [2000, y]], 4, { line: floorS, boil: .3 }); if (y > floorY + 900) break; }
  gradRect(-800, floorY, 2800, 260, 'rgba(255,250,235,.32)', 'rgba(255,250,235,0)');
  gradRect(-800, floorY, 2800, 50, 'rgba(30,18,10,.35)', 'rgba(30,18,10,0)');           // contact shadow at the wall
  // skirting board
  fillOnly(rect(-800, floorY - 60, 2800, 60), base, { boil: 0 }); fillOnly(rect(-800, floorY - 60, 2800, 10), '#ffffff', { boil: 0, alpha: .6, flat: true });
  stroke([[-800, floorY - 60], [2000, floorY - 60]], 6); stroke([[-800, floorY], [2000, floorY]], 6);
}
export function counter(x0, x1, top, { col = '#7b5539', colS = '#644329', slab = '#d9d4cb', floorY = 1560 } = {}) {
  shape(rect(x0, top + 30, x1 - x0, floorY - top - 30), { fill: col, lw: 7, shade: () => fillOnly(rect(x1 - 40, top, 60, floorY), colS, { boil: .3 }) });
  fillOnly(rect(x0, floorY - 50, x1 - x0, 50), '#2b2420', { boil: 0 });                 // toe kick
  for (let x = x0 + 20; x < x1 - 60; x += 220) {
    shape(rr(x, top + 56, 196, floorY - top - 120, 10), { fill: col, lw: 5, shade: () => {
      fillOnly(rr(x + 22, top + 80, 152, floorY - top - 168, 8), colS, { boil: .2 });              // recessed panel
      fillOnly(rr(x + 26, top + 84, 144, 10, 4), '#ffffff', { boil: 0, alpha: .25, flat: true });
      fillOnly([[x, top + 56], [x + 60, top + 56], [x, top + 200]], '#ffffff', { boil: 0, alpha: .18, flat: true }); } });
    shape(rr(x + 66, top + 92, 64, 14, 7), { fill: '#c9d0d6', lw: 4, shade: () => fillOnly(rect(x + 66, top + 92, 64, 5), '#ffffff', { boil: 0, alpha: .8, flat: true }) });
  }
  gradRect(x0, top + 30, x1 - x0, 40, 'rgba(20,12,6,.35)', 'rgba(20,12,6,0)');             // shadow under the worktop
  shape(rect(x0 - 20, top - 6, x1 - x0 + 40, 40), { fill: slab, lw: 7, shade: () => { fillOnly(rect(x0 - 20, top - 6, x1 - x0 + 40, 9), '#ffffff', { boil: 0, alpha: .55, flat: true });
    for (let k = 0; k < 6; k++) { const xx = x0 + (x1 - x0) * hash(k * 13 + 1); stroke([[xx, top + 8], [xx + 60, top + 22]], 2, { line: '#ffffff', boil: .2, alpha: .35 }); } } });
}
// כרטיס מספר (למשל מעלות, אחוזים) בתוך העולם
export function tag(str, x, y, { size = 46, fill = '#fff', col = INK, bg = null, rot = 0 } = {}) {
  if (bg) { const g = T.g; g.font = `800 ${size}px Heebo`; const w = g.measureText(str).width; shape(rr(x - w / 2 - 22, y - size * .75, w + 44, size * 1.5, size * .5), { fill: bg, lw: 6 }); }
  T.text(str, x, y, { font: `800 ${size}px Heebo`, fill, outlineW: bg ? 0 : 10, outlineCol: col, rot });
}

// ───────── הפעלה ─────────
// ev: אירועי סאונד של הסרט. נוספים אוטומטית אירועי השער והמעבר.
export function run(render, ev = []) {
  const std = [{ t: PT.open - 1.0, type: 'whip' }, { t: PT.open - .1, type: 'click' }, { t: PT.open, type: 'portal' }, { t: PT.rush, type: 'rush' }, { t: PT.sw + .05, type: 'land' }];
  window.DUR = DUR; window.EV = [...std, ...ev].sort((a, b) => a.t - b.t);
  window.render = t => { t = clamp(t, 0, DUR - 1e-4); window.__chars = []; window.__t = t; T.frame(t); T.g.setTransform(1, 0, 0, 1, 0, 0); T.g.clearRect(0, 0, W, H); T.reset(); render(t); vignette(); swirl(t); subs(t); };
  document.fonts.load('800 56px Heebo', 'אב').then(() => { window.render(0); window.READY = true; });
}
export function init() { T.init(document.getElementById('c')); }

// ───────── צנרת וזרימה ─────────
// צינור עבה עם קו מתאר והדגשה; path(pts) נותן נקודה לפי חלק מהאורך
export function tube(pts, w, col, hi = null, { boil = .6 } = {}) {
  stroke(pts, w + 14, { line: INK, boil }); stroke(pts, w, { line: col, boil });
  if (hi) stroke(pts.map(([x, y]) => [x - w * .18, y - w * .18]), w * .22, { line: hi, boil });
}
export function path(pts) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = L.at(-1);
  const at = u => { u = ((u % 1) + 1) % 1; const d = u * len; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; };
  return { pts, len, at, L };
}
// נחש (סליל שטוח): n פיתולים בתוך מלבן; vertical: הפיתולים לאורך y
export function snake(x0, y0, w, h, n, vertical = false) {
  const p = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    if (vertical) { const y = y0 + u * h; p.push(i % 2 ? [x0 + w, y] : [x0, y]); if (i < n) p.push(i % 2 ? [x0 + w, y + h / n] : [x0, y + h / n]); }
    else { const x = x0 + u * w; p.push(i % 2 ? [x, y0 + h] : [x, y0]); if (i < n) p.push(i % 2 ? [x + w / n, y0 + h] : [x + w / n, y0]); }
  }
  return p;
}
// קו גל של חום (אוויר חם שעולה)
export function heatWave(x, y, h, t, { col = P.heat, lw = 6, amp = 10 } = {}) {
  const p = []; for (let k = 0; k <= 12; k++) { const u = k / 12; p.push([x + Math.sin(u * 7 + t * 8) * amp, y - u * h]); }
  stroke(p, lw, { line: col, boil: .5 });
}
// מדחום עם מספר
export function thermo(x, y, val, frac, { hot = P.heat, s = 1 } = {}) {
  push(); translate(x, y); scale(s); x = 0; y = 0;
  shape(rr(x - 22, y - 260, 44, 260, 22), { fill: '#f4f6f7', lw: 6 });
  fillOnly(rect(x - 9, y - 30 - 210 * frac, 18, 210 * frac + 30), hot, { boil: .3 });
  shape(ell(x, y + 10, 36, 36, 24), { fill: hot, lw: 6 });
  tag(val, x + 110, y - 200 * frac - 20, { size: 52, bg: '#ffffff', fill: '#1b1422' }); pop();
}
