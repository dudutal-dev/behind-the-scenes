// המפתח היחיד בעולם: דוגמית קריקטורה, 15 שניות, 1080×1920.
// שתי הדמויות של "מאחורי הקלעים" בסגנון סיטקום מדע בדיוני: קו עבה ורוטט, צבע שטוח, דמויות על שניים (12 פריימים), מצלמה על אחדים.
import { clamp, lerp, seg, ss, eo, eio, back, hash, TAU } from '/core/lib.js';
import * as T from './toon.js';
const { INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, quad, dot } = T;

const TL = await (await fetch('timeline.json')).json();
const LINES = await (await fetch('lines.json')).json();
const LIPS = await (await fetch('voice/lips.json')).json();
const DURS = await (await fetch('voice/dur.json')).json();
const W = 1080, H = 1920, DUR = TL.dur;
const cv = document.getElementById('c'); const g = T.init(cv);
const env = (t, a, b, fi = .15, fo = .15) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));

const P = { skin: '#e3b48c', skinS: '#c6946c', hair: '#3f2a20', hairS: '#2c1d17', sweater: '#c9963a', sweaterS: '#a67a2a', pants: '#6c7548', pantsS: '#545c37',
  shoe: '#5e4030', frame: '#33261e', white: '#ffffff', mouthIn: '#4a1a2a', tongue: '#d9677a',
  cube: '#eb9c90', cubeS: '#cf7a6c', cubeT: '#f6c6bb', brass: '#c9a24e', brassS: '#a47f34', key: '#c5c9cf', keyS: '#989ea8',
  wall: '#ebe5d9', wallS: '#d8d0c0', floor: '#a47a52', floorS: '#8a6340', door: '#7b5539', doorS: '#644329', trim: '#f7f4ec', lamp: '#f6ecc8', gold: '#b8bcc3',
  glow: '#9ef0ff', glowRim: '#35c9e8', core: '#f4ffff',
  cave: ['#2a2420', '#322a25', '#3a312a'], body: '#9c7a38', bodyS: '#86672c', plug: '#c2a050', plugS: '#a3833c', hole: '#17120f',
  pin: '#dcb95e', pinS: '#b8923c', drv: '#b3b9c2', drvS: '#8b929d', spring: '#d9dde3', coral: '#e8503c' };

// ───────── פנים ─────────
function eye(cx, cy, rx, ry, { lid = 0, look = [0, 0], pupil = 4.5, skin = P.skin, closed = false, lw = 6, jitter = 0 } = {}) {
  if (closed) { stroke(arc(cx, cy + ry * .15, rx * .8, ry * .45, Math.PI * .1, Math.PI * .9, 14), lw); return; }
  shape(ell(cx, cy, rx, ry, 36), { fill: P.white, lw, shade: () => {
    dot(cx + look[0] * rx * .55 + jitter, cy + look[1] * ry * .5, pupil);
    if (lid > 0) { const yl = cy - ry + lid * 2 * ry;
      fillOnly([[cx - rx * 1.3, cy - ry * 1.4], [cx + rx * 1.3, cy - ry * 1.4], [cx + rx * 1.3, yl], [cx - rx * 1.3, yl + ry * .08]], skin, { boil: .5 });
      stroke([[cx - rx * 1.2, yl + ry * .08], [cx + rx * 1.2, yl]], lw); } } });
}
function mouth(cx, cy, mw, { o = 0, w = 1, sm = 0, skew = 0, lw = 6, teeth = true } = {}) {
  const hw = mw * w / 2, k = mw * .22, lc = [cx - hw, cy - sm * k + skew * k], rc = [cx + hw, cy - sm * k - skew * k];
  if (o < .07) { stroke(quad(lc, [cx, cy + sm * k * 1.2], rc, 12), lw); return; }
  const h = o * mw * .62;
  const up = quad(lc, [cx, cy - h * .25 + sm * k * .4], rc, 12), dn = quad(rc, [cx, cy + h + sm * k * .6], lc, 14);
  shape([...up, ...dn], { fill: P.mouthIn, lw, shade: () => {
    if (teeth && o > .22) fillOnly(rect(cx - hw * 1.2, cy - h, hw * 2.4, h * .32 + 8), P.white, { boil: .3 });
    fillOnly(ell(cx + hw * .15, cy + h * .95, hw * .6, h * .45, 20), P.tongue, { boil: .3 }); } });
}
const sweat = (x, y, s = 1) => shape(spline([[x, y - 16 * s], [x + 9 * s, y + 4 * s], [x, y + 12 * s], [x - 9 * s, y + 4 * s]]), { fill: '#bfe9ff', lw: 5 });
function curls(cx, cy, r, n, amp, ph = 0) { const p = []; for (let i = 0; i < n * 2; i++) { const a = ph + i / (n * 2) * TAU, rr_ = r + (i % 2 ? amp : -amp * .25); p.push([cx + Math.cos(a) * rr_, cy + Math.sin(a) * rr_ * .95]); } return spline(p, true, 5); }
function keyProp(x, y, a, s = 1) { push(); translate(x, y); rotate(a); scale(s);
  shape([[-8, 0], [8, 0], [8, 52], [16, 58], [8, 64], [8, 72], [18, 80], [8, 86], [8, 100], [0, 108], [-8, 100]], { fill: P.key, lw: 5 });
  shape(ell(0, -22, 26, 26, 24), { fill: P.key, lw: 6 }); shape(ell(0, -26, 9, 9, 14), { fill: P.wall, lw: 4 }); pop(); }

// ───────── הבחור ─────────
// מקור בכפות הרגליים, y למטה. pose: armR/armL יעדי כפות ידיים, look, lid, brow, o (פה), sm, panic, lean, squash, key
function guy(x, y, s, face, p) {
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
function cube(x, y, s, face, p) {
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
function portal(x, y, R, t) {
  if (R <= 1) return;
  const rim = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = R * (1 + .09 * Math.sin(i * 2.3 + Math.floor(t * 12) * 1.3)); rim.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  shape(spline(rim, true, 5), { fill: P.glowRim, lw: 7, shade: () => {
    fillOnly(ell(x, y, R * .82, R * .82, 30), P.glow, { boil: .5 });
    for (let k = 0; k < 4; k++) { const a0 = t * 3.2 + k * TAU / 4, pts = []; for (let j = 0; j <= 14; j++) { const u = j / 14, a = a0 + u * 3.6, r = R * .86 * (1 - u); pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } stroke(pts, 6, { line: P.glowRim, boil: .5 }); }
    fillOnly(ell(x, y, R * .26, R * .26, 20), P.core, { boil: .5 }); } });
  for (let k = 0; k < 5; k++) { const a = t * 2.1 + k * 1.3, r = R * (1.18 + .1 * Math.sin(t * 5 + k)); dot(x + Math.cos(a) * r, y + Math.sin(a) * r, 5, P.glow); }
}

// ───────── עולם 1: המסדרון ─────────
const DOORX = 560, LOCK = [612, 1190];
function hallway(t) {
  T.screenRect(P.wall);
  fillOnly(rect(-600, 1560, 2400, 700), P.floor, { boil: 0 });
  for (let k = 0; k < 6; k++) stroke([[-600, 1600 + k * k * 14 + k * 30], [1800, 1600 + k * k * 14 + k * 30]], 4, { line: P.floorS, boil: .4 });
  fillOnly(rect(-600, 1500, 2400, 60), P.trim, { boil: 0 }); stroke([[-600, 1500], [1800, 1500]], 6); stroke([[-600, 1560], [1800, 1560]], 6);
  fillOnly(rect(-600, 300, 2400, 46), P.trim, { boil: 0 }); stroke([[-600, 346], [1800, 346]], 5);
  // מנורת תקרה
  shape(spline([[430, 300], [460, 372], [620, 372], [650, 300]], true, 5), { fill: P.lamp, lw: 7 }); shape(rect(470, 286, 140, 22), { fill: P.gold, lw: 6 });
  // דלת
  shape(rect(DOORX - 30, 560, 480, 950), { fill: P.trim, lw: 7 });
  shape(rect(DOORX, 590, 420, 920), { fill: P.door, lw: 7, shade: () => fillOnly(rect(DOORX + 330, 560, 120, 980), P.doorS, { boil: .3 }) });
  for (const [yy, hh] of [[650, 340], [1040, 400]]) shape(rr(DOORX + 70, yy, 280, hh, 8), { fill: P.doorS, lw: 5 });
  // ידית ומנעול
  shape(rr(LOCK[0] - 34, LOCK[1] - 120, 68, 190, 12), { fill: P.gold, lw: 6 });
  shape(noodle([LOCK[0], LOCK[1] - 80], [LOCK[0] + 96, LOCK[1] - 84], 6, 22, 20), { fill: P.brass, lw: 6 });
  shape(ell(LOCK[0], LOCK[1], 22, 22, 20), { fill: '#d8dbe2', lw: 6 }); shape([[LOCK[0] - 4, LOCK[1] - 6], [LOCK[0] + 4, LOCK[1] - 6], [LOCK[0] + 6, LOCK[1] + 12], [LOCK[0] - 6, LOCK[1] + 12]], { fill: INK, lw: 2 }); dot(LOCK[0], LOCK[1] - 6, 6);
  // מראה עגולה
  shape(ell(150, 700, 110, 140, 40), { fill: P.doorS, lw: 7 }); shape(ell(150, 700, 90, 120, 36), { fill: '#f3ead6', lw: 6, shade: () => fillOnly([[90, 570], [135, 570], [80, 830], [35, 830]], '#fffaf0', { boil: .3 }) });
}

// ───────── עולם 2: בתוך המנעול ─────────
const SL = 720, KT = 1290, PX = [470, 590, 710, 830, 950], CODE = [3, 7, 2, 8, 5], depth = c => 14 * c + 10, REST = KT + 135, PW = 88, LDRV = 240;
const LKP = CODE.map(c => KT + depth(c) - SL);
function keyTop(xl, bump = 0) {          // פרופיל השיניים (y למטה); bump מרים את השן הראשונה
  let d = 0; for (let i = 0; i < 5; i++) d = Math.max(d, (depth(CODE[i]) - (i === 0 ? bump : 0)) - Math.max(0, Math.abs(xl - PX[i]) - 22));
  let y = KT + Math.max(0, d); if (xl > 1005) y += (xl - 1005) * 1.7; return y;
}
function pinY(i, kx, bump) { const xl = PX[i] - kx; if (xl > 1075) return REST; let y = REST; for (let s = -30; s <= 30; s += 6) y = Math.min(y, keyTop(xl + s, bump) + Math.abs(s) * .55); return Math.min(y, REST); }
function inside(t, st) {
  const { kx, bump, flash, wrong } = st;
  T.bands(P.cave, 0, H);
  // גוף המנעול מעל קו הגזירה, הגליל מתחתיו
  shape(rect(-400, -300, 1900, SL + 300), { fill: P.body, lw: 0, stroke: false, shade: () => { for (let k = 0; k < 9; k++) fillOnly([[k * 190 - 300, -300], [k * 190 - 240, -300], [k * 190 - 540, SL], [k * 190 - 600, SL]], P.bodyS, { boil: .3 }); } });
  shape(rect(-400, SL, 1900, 300), { fill: P.plug, lw: 0, stroke: false, shade: () => fillOnly(rect(-400, SL + 210, 1900, 100), P.plugS, { boil: .3 }) });
  fillOnly(rect(-400, 1600, 1900, 500), P.plugS, { boil: 0 }); stroke([[-400, 1600], [1500, 1600]], 7); stroke([[-400, SL + 300], [1500, SL + 300]], 7);
  for (let i = 0; i < 5; i++) fillOnly(rect(PX[i] - PW / 2 - 8, -300, PW + 16, SL + 300 + 300), P.hole, { boil: 0 });
  // פינים וקפיצים
  for (let i = 0; i < 5; i++) {
    const yb = pinY(i, kx, bump), yj = yb - LKP[i], x0 = PX[i] - PW / 2, bad = wrong && i === 0;
    for (let k = 0; k < 9; k++) { const ya = yj - LDRV - k * (yj - LDRV + 140) / 9, yb2 = yj - LDRV - (k + 1) * (yj - LDRV + 140) / 9; stroke([[x0 + 6, ya], [x0 + PW - 6, (ya + yb2) / 2], [x0 + 6, yb2]], 7, { line: P.spring, boil: .6 }); }
    shape(rr(x0, yj - LDRV, PW, LDRV, 10), { fill: P.drv, lw: 7, shade: () => fillOnly(rect(x0 + PW * .62, yj - LDRV - 10, PW, LDRV + 20), P.drvS, { boil: .3 }) });
    shape([[x0, yj], [x0 + PW, yj], [x0 + PW, yb - 34], [PX[i] + 14, yb], [PX[i] - 14, yb], [x0, yb - 34]], { fill: bad ? P.coral : P.pin, lw: 7, shade: () => fillOnly(rect(x0 + PW * .62, yj - 10, PW, LKP[i] + 20), bad ? '#bd3a2a' : P.pinS, { boil: .3 }) });
  }
  // קו הגזירה
  const aligned = flash > 0 && !wrong;
  for (let k = 0; k < 20; k++) stroke([[k * 60 - 40, SL], [k * 60 - 4 + (aligned ? 24 : 0), SL]], aligned ? 10 : 6, { line: aligned ? P.coral : '#e8f4f2', boil: .4 });
  // המפתח
  push(); translate(kx, 0);
  const top = []; for (let x = -500; x <= 1090; x += 6) top.push([x, keyTop(x, bump)]);
  shape([...top, [1090, 1500], [1060, 1540], [-500, 1540]], { fill: P.key, lw: 7, shade: () => { fillOnly(rect(-500, 1470, 1700, 90), P.keyS, { boil: .3 }); fillOnly(rect(-500, KT + 150, 1700, 16), P.keyS, { boil: .3 }); } });
  pop();
}

// ───────── דיבור ─────────
function lip(id, t) { const t0 = TL.vo[id], q = Math.floor((t - t0) * 12) / 12, L = LIPS[id]; if (q < 0 || q > DURS[id]) return 0; const i = Math.min(L.o.length - 1, Math.round(q * 24)); return Math.max(L.o[i], L.o[Math.min(L.o.length - 1, i + 1)] * .6); }
const talking = (id, t) => t >= TL.vo[id] && t <= TL.vo[id] + DURS[id];
const blinkAt = (t, ph) => ((t + ph) % 2.9) < .13;

// ───────── מצלמה ─────────
const CAM = [ // [t0, t1, [cx, cy, z] התחלה, סוף]
  [0, 2.9, [420, 1130, 1.22], [420, 1120, 1.28]],
  [2.9, 5.25, [410, 1290, 1.6], [420, 1280, 1.66]],
  [5.25, 6.0, [420, 1280, 1.66], [LOCK[0], LOCK[1], 13]],
  [6.0, 9.4, [400, 990, 1.0], [540, 990, 1.0]],
  [9.4, 10.5, [540, 990, 1.0], [540, 990, 1.03]],
  [10.5, 11.7, [330, 1050, 2.5], [330, 1050, 2.56]],
  [11.7, 15.01, [300, 1130, 2.05], [300, 1125, 2.16]],
];
function cam(t) { const c = CAM.find(c => t >= c[0] && t < c[1]) || CAM.at(-1); let u = seg(t, c[0], c[1]); if (c[0] === 5.25) u = u * u * u; if (c[0] === 6.0) u = eio(seg(t, 6.9, 9.4)); const cx = lerp(c[2][0], c[3][0], u), cy = lerp(c[2][1], c[3][1], u), z = c[0] === 5.25 ? c[2][2] * Math.pow(c[3][2] / c[2][2], u) : lerp(c[2][2], c[3][2], u);
  let sx = 0, sy = 0; const sh = env(t, 10.95, 11.45, .05, .3); if (sh > 0) { sx = (hash(Math.floor(t * 24) * 1.7) - .5) * 26 * sh; sy = (hash(Math.floor(t * 24) * 2.9) - .5) * 20 * sh; }
  const th = env(t, 10.05, 10.4, .02, .3); if (th > 0) sy += Math.sin(t * 70) * 14 * th;
  translate(W / 2 + sx, H * .46 + sy); scale(z); translate(-cx, -cy); }

// ───────── כתוביות ─────────
const WHO = { GUY: P.sweater, CUBE: P.cube };
function subs(t) {
  const l = LINES.find(l => { const a = TL.vo[l.id]; return t >= a - .05 && t < a + Math.max(DURS[l.id] + .5, 1.4); }); if (!l) return;
  if (t > 11.65 && l.id === 'g2') return;
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = '800 58px Heebo'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
  const y = 1640, a = seg(t, TL.vo[l.id] - .05, TL.vo[l.id] + .08), w = g.measureText(l.text).width;
  g.globalAlpha = a; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = INK; g.strokeText(l.text, W / 2, y + (1 - a) * 12); g.fillStyle = '#fff'; g.fillText(l.text, W / 2, y + (1 - a) * 12);
  g.beginPath(); g.arc(W / 2 + w / 2 + 34, y + 2, 15, 0, TAU); g.fillStyle = WHO[l.who]; g.fill(); g.lineWidth = 6; g.stroke(); g.globalAlpha = 1;
}

// ───────── הסרט ─────────
function render(t) {
  t = clamp(t, 0, DUR - 1e-4); const q = Math.floor(t * 12 + 1e-6) / 12;      // q: זמן "על שניים" לפוזות
  T.frame(t); g.clearRect(0, 0, W, H); push(); cam(t);
  if (t < 6.0) {
    hallway(t);
    const open = t < 4.45 ? 0 : back(seg(t, 4.45, 4.8), 1.3);
    // הקובייה: מסתכלת, שולפת מכשיר, לוחצת
    const dev = eo(seg(q, 3.4, 3.7)), press = q >= 4.4 && q < 4.7 ? 1 : 0;
    const cArm = dev > 0 ? [lerp(128, 150, dev), lerp(-96, -190, dev) + press * 8] : [128, -96 + Math.sin(q * 3) * 3];
    cube(190, 1560, 1.0, 1, { look: q < 2.9 ? [.7, -.5] : q < 4.4 ? [.2, 0] : [.8, -.3], o: Math.max(lip('c1', t)), armR: cArm, device: dev, press, blink: blinkAt(t, .4), sq: .015 * Math.sin(q * 4), lid: q > 4.5 ? .3 : .46, sm: -.1 });
    // הבחור: מניף מפתח, מתרברב; נבהל מהשער
    const lift = back(seg(q, .25, .6), 1.6), sc = seg(q, 4.5, 4.75);
    const gArm = [lerp(96, 150, lift) - sc * 60, lerp(-250, -520, lift) + Math.sin(q * 9) * 6 * (talking('g1', t) ? 1 : 0) + sc * 150];
    guy(400, 1560, .9, -1, { armR: gArm, key: lerp(2.6, 3.4, lift), look: sc ? [.9, .2] : q < 2.7 ? [.5, -.4] : [.8, .5], lid: sc ? 0 : .22, brow: sc ? 1 : .8 * lift, o: lip('g1', t), sm: sc ? -.6 : .9, panic: sc * .5, armL: [-96, -260 + sc * -60], blink: blinkAt(t, 1.3) && !sc, t, sq: .012 * Math.sin(q * 4 + 1), lean: sc * -.06 });
    portal(LOCK[0], LOCK[1], 120 * open, t);
    if (open > 0) T.screenRect(P.glow, .1 * Math.min(1, open));
  } else {
    const kx = lerp(-180, 0, eio(seg(t, 6.9, 9.4))), bump = 62 * back(seg(t, 10.05, 10.22), 2.2), wrong = t >= 10.05;
    inside(t, { kx, bump, flash: t >= 9.4 ? 1 : 0, wrong });
    const ride = Math.sin(q * 11) * 5 * (t > 6.9 && t < 9.4 ? 1 : 0), land = t < 6.5 ? Math.exp(-(t - 6.0) * 7) * Math.cos((t - 6.0) * 22) * .2 : 0;
    const pan = t >= 10.05 ? 1 : 0, calm = seg(q, 11.7, 12.3);
    // הקובייה מצביעה למעלה ומסבירה
    const pt = env(q, 6.7, 9.9, .25, .3), prs = q >= 9.95 && q < 10.3 ? 1 : 0;
    cube(140 + kx, KT, .62, 1, { armR: [lerp(128, 150, pt), lerp(-96, -250, pt) + prs * 10], device: 1, press: prs, look: t < 10.5 ? [.6, -.6] : t < 12.6 ? [.9, -.1] : [.3, 0], o: Math.max(lip('c2', t), lip('c3', t)), blink: blinkAt(t, .9) || (q > 12.3 && q < 12.5), sq: land + .012 * Math.sin(q * 4), lean: ride * .004, lid: t > 11.7 ? .52 : .4, sm: t > 12.9 ? .25 : -.1 });
    guy(310 + kx, KT, .58, 1, { armR: pan ? [120 - calm * 30, -470 + calm * 230] : [110, -260 + ride], armL: pan ? [-120 + calm * 30, -470 + calm * 220] : [-100, -250 - ride],
      look: pan ? (calm > .5 ? [-.8, .3] : [.6, -.8]) : [.5, -.9], lid: calm * .3, brow: pan ? 1 - calm * .6 : .5, o: Math.max(lip('g2', t), pan && t < 10.5 ? .7 : 0, t < 6.6 ? .5 : 0), sm: pan ? -.8 : -.2, w: pan ? 1.15 : 1,
      panic: pan ? 1 - calm * .85 : (t < 6.6 ? .4 : 0), blink: blinkAt(t, 2.2) && !pan, t, sq: land + .012 * Math.sin(q * 4 + 2), lean: ride * .006 + (pan ? -.05 * (1 - calm) : 0) });
  }
  pop();
  // מעבר מערבולת
  const cov = seg(t, 5.55, 6.0), unc = seg(t, 6.0, 6.5);
  if (cov > 0 && unc < 1) { g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.beginPath(); g.rect(0, 0, W, H);
    if (unc > 0) { g.arc(W / 2, H * .46, 1500 * eo(unc), 0, TAU, true); } g.clip('evenodd');
    const R = t < 6 ? 1500 * cov * cov : 3000; g.fillStyle = P.glow; g.beginPath(); g.arc(W / 2, H * .46, R, 0, TAU); g.fill();
    g.strokeStyle = P.glowRim; g.lineWidth = 46; g.lineCap = 'round';
    for (let k = 0; k < 5; k++) { g.beginPath(); for (let j = 0; j <= 40; j++) { const u = j / 40, a = t * 9 + k * TAU / 5 + u * 5, r = Math.max(R, 1500) * (1 - u); const x = W / 2 + Math.cos(a) * r, y = H * .46 + Math.sin(a) * r; j ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    g.fillStyle = P.core; g.beginPath(); g.arc(W / 2, H * .46, Math.min(R, 1500) * .2, 0, TAU); g.fill(); g.restore(); }
  subs(t);
}
window.DUR = DUR; window.render = render;
window.EV = [{ t: .3, type: 'jingle' }, { t: 3.45, type: 'whip' }, { t: 4.4, type: 'click' }, { t: 4.45, type: 'portal' }, { t: 5.3, type: 'rush' }, { t: 6.02, type: 'land' }, { t: 6.9, type: 'slide', dur: 2.5 },
  { t: 7.55, type: 'pin' }, { t: 8.0, type: 'pin' }, { t: 8.4, type: 'pin' }, { t: 8.8, type: 'pin' }, { t: 9.15, type: 'pin' }, { t: 9.4, type: 'align' }, { t: 9.97, type: 'click' }, { t: 10.07, type: 'slam' }, { t: 12.4, type: 'blink' }];
document.fonts.load('800 58px Heebo', 'אב').then(() => { render(0); window.READY = true; });
