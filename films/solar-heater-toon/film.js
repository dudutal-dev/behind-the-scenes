// דוד שמש: "דוד שמש עובד רק כשחם בחוץ". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, dot, arc, seg, eo, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { sky: '#9fd3f0', skyW: '#cfe9f7', night: '#22305a', cloudy: '#b9c3cb', sun: '#ffd23c', sunS: '#f0a92a', ray: '#ffe36b',
  roof: '#cfc8bb', roofS: '#b5ad9f', parapet: '#e6dfd2', glassC: '#bfe3f0', absorber: '#26282e', absorberS: '#3a3d45', frame: '#9aa1a9',
  tankShell: '#eef0f1', tankS: '#cdd2d6', foam: '#f2d36b', foamS: '#d9b84a', hot: '#e8603a', warm: '#e8a33c', cold: '#5aa3d6', coldS: '#3f86bb',
  pipe: '#c87a4a', pipeHi: '#e0a37c', ir: '#e8503c', cloud: '#ffffff', cloudS: '#d6dde3', element: '#7a2a22', elementHot: '#ff5a2a' };

// מזג האוויר בכל רגע: sun (0..1), night (0..1), cloud (0..1), winter (0..1)
function weather(t) {
  let night = 0, cloud = 0, winter = 0, summerC = 0;
  if (t >= AT.c5 - .05 && t < AT.g4 - .05) { night = 1 - seg(t, AT.c5 + 1.9, AT.c5 + 2.3); cloud = seg(t, AT.c5 + 1.9, AT.c5 + 2.3); }
  if (t >= AT.g4 - .05 && t < AT.c7 - 1.0) { winter = 1 - seg(t, AT.c6 + 5.0, AT.c6 + 5.4); summerC = seg(t, AT.c6 + 5.0, AT.c6 + 5.4); cloud = summerC; }
  const sun = (1 - night) * (1 - cloud * .8);
  return { night, cloud, winter, summerC, sun };
}
function skyCol(w) { return w.night > .5 ? C.night : w.cloud > .5 ? C.cloudy : w.winter > .5 ? C.skyW : C.sky; }
function sunDisk(x, y, R, t, w) {
  if (w.night > .5) { shape(ell(x, y, R * .7, R * .7, 30), { fill: '#f4f1e0', lw: 6, shade: () => fillOnly(ell(x + R * .35, y - R * .2, R * .62, R * .62, 26), C.night, { boil: .3 }) });
    for (let k = 0; k < 14; k++) dot(-600 + hash(k) * 2200, -300 + hash(k * 3.3) * 900, 4, '#fff'); return; }
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + t * .2, r0 = R * 1.2, r1 = R * (1.55 + .1 * Math.sin(t * 4 + k)); stroke([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], 9, { line: C.sunS }); }
  shape(ell(x, y, R, R, 36), { fill: C.sun, lw: 7, shade: () => fillOnly(ell(x + R * .4, y + R * .3, R * .7, R * .7, 24), C.sunS, { boil: .3 }) });
}
function cloud(x, y, s, a = 1) {
  if (a <= 0) return; push(); translate(x, y); scale(s * a);
  shape(spline([[-160, 40], [-150, -20], [-90, -60], [-20, -90], [60, -70], [120, -30], [170, 10], [160, 50]], true, 6), { fill: C.cloud, lw: 7, shade: () => fillOnly(rect(-200, 20, 400, 60), C.cloudS, { boil: .3 }) });
  pop();
}

// ───────── הגג בפתיחה ─────────
function roofScene(t) {
  K.screenRect(C.sky);
  sunDisk(130, 330, 90, t, { night: 0 });
  cloud(780, 260, .8); cloud(1050, 420, .55);
  // בניין ממול
  fillOnly(rect(-400, 900, 500, 700), '#d9cbb3', { boil: 0 }); for (let y = 960; y < 1500; y += 140) for (let x = -360; x < 80; x += 120) shape(rect(x, y, 70, 80), { fill: '#7fa8c4', lw: 4 });
  // גג
  fillOnly(rect(-800, 1460, 2800, 900), C.roof, { boil: 0 }); for (let k = 0; k < 5; k++) stroke([[-800, 1500 + k * k * 18 + k * 30], [2000, 1500 + k * k * 18 + k * 30]], 4, { line: C.roofS, boil: .4 });
  shape(rect(-800, 1380, 2800, 80), { fill: C.parapet, lw: 7 });
  // מסגרת, קולט ודוד
  for (const x of [560, 960]) { stroke([[x, 1500], [x, 1180]], 14, { line: INK }); stroke([[x, 1500], [x, 1180]], 8, { line: C.frame }); }
  stroke([[560, 1180], [960, 1180]], 12, { line: INK }); stroke([[560, 1180], [960, 1180]], 6, { line: C.frame });
  shape([[520, 1440], [1000, 1440], [970, 1100], [550, 1100]], { fill: C.absorber, lw: 8, shade: () => {
    for (let k = 0; k < 9; k++) { const u = (k + .5) / 9; stroke([[lerp(530, 1000, u), 1430], [lerp(558, 966, u), 1110]], 6, { line: '#4b4f5a' }); }
    fillOnly([[560, 1110], [640, 1110], [600, 1430], [530, 1430]], 'rgba(255,255,255,.18)', { boil: .3 }); } });
  shape(rr(530, 860, 460, 180, 90), { fill: C.tankShell, lw: 8, shade: () => fillOnly(rect(880, 840, 130, 220), C.tankS, { boil: .3 }) });
  for (const x of [600, 920]) { stroke([[x, 1040], [x, 1100]], 14, { line: INK }); stroke([[x, 1040], [x, 1100]], 8, { line: C.frame }); }
  K.tube([[990, 960], [1030, 960], [1030, 1420], [1000, 1420]], 10, P.copper, '#e0a37c');
  for (let k = 0; k < 3; k++) stroke([[200 + k * 120 + Math.sin(t * 2 + k) * 10, 560], [430 + k * 90, 1080]], 7, { line: C.ray, alpha: .7 });
}

// ───────── בפנים: חתך של המערכת ─────────
const ROOF = 1560;
const A = [160, 1460], B = [700, 1040];
const AX = [(B[0] - A[0]), (B[1] - A[1])], AL = Math.hypot(...AX), U = [AX[0] / AL, AX[1] / AL], N = [U[1], -U[0]];   // N: כלפי מעלה-שמאל
const co = (u, off) => [A[0] + AX[0] * u + N[0] * off, A[1] + AX[1] * u + N[1] * off];
const TK = { x: 600, y: 470, w: 500, h: 300 };
const LOOP = [co(0, -8), co(1, -8), [740, 990], [740, 660], [790, 610], [960, 600], [1040, 650], [1020, 730], [1100, 760], [1160, 800], [1160, 1620], [200, 1620], [200, 1500], co(0, -8)];
const LP = K.path(LOOP);
const L1 = LP.L[1] / LP.len, L4 = LP.L[4] / LP.len, L8 = LP.L[8] / LP.len;
function waterCol(u) {
  if (u < L1) { const k = u / L1; return k < .33 ? C.cold : k < .7 ? C.warm : C.hot; }
  if (u < L4) return C.hot;
  if (u < L8) return u < (L4 + L8) / 2 ? C.hot : C.warm;
  return C.cold;
}
function backdrop(t, w) {
  K.screenRect(skyCol(w));
  sunDisk(-80, 200, 130, t, w);
  if (w.cloud > 0) { cloud(-60, 260, 1.3, w.cloud); cloud(300, 160, 1.0, w.cloud); cloud(1180, 140, 1.1, w.cloud); }
  fillOnly(rect(-800, ROOF, 2800, 900), C.roof, { boil: 0 }); stroke([[-800, ROOF], [2000, ROOF]], 7);
  for (let k = 0; k < 4; k++) stroke([[-800, ROOF + 60 + k * k * 30 + k * 40], [2000, ROOF + 60 + k * k * 30 + k * 40]], 4, { line: C.roofS, boil: .4 });
  if (w.winter > .5) for (let k = 0; k < 10; k++) shape(ell(-400 + k * 180 + hash(k) * 60, ROOF + 6, 50, 10, 12), { fill: '#ffffff', lw: 3 });
}
function frame() {
  for (const [u, h] of [[.15, 1], [.85, 1]]) { const p = co(u, -70); stroke([[p[0], p[1]], [p[0], ROOF]], 16, { line: INK }); stroke([[p[0], p[1]], [p[0], ROOF]], 9, { line: C.frame }); }
  for (const x of [680, 1020]) { stroke([[x, TK.y + TK.h - 20], [x, ROOF]], 16, { line: INK }); stroke([[x, TK.y + TK.h - 20], [x, ROOF]], 9, { line: C.frame }); }
}
function collector(t, w, heat) {
  // קופסה: בידוד מאחור, לוח שחור, מרווח אוויר, זכוכית
  shape([co(0, -70), co(1, -70), co(1, 70), co(0, 70)], { fill: '#6b7078', lw: 8 });
  shape([co(.01, -60), co(.99, -60), co(.99, -24), co(.01, -24)], { fill: C.foam, lw: 4, shade: () => { for (let k = 0; k < 30; k++) { const p = co(.02 + k / 31, -40 + hash(k) * 20); dot(p[0], p[1], 4, C.foamS); } } });
  shape([co(.01, -24), co(.99, -24), co(.99, 6), co(.01, 6)], { fill: C.absorber, lw: 4 });
  K.tube([co(-.02, -8), co(1.02, -8)], 14, P.copper, '#e0a37c', { boil: .3 });
  fillOnly([co(.01, 6), co(.99, 6), co(.99, 54), co(.01, 54)], heat > 0 ? '#f3d9c8' : '#e8eef1', { boil: .3, alpha: .6 });
  shape([co(0, 54), co(1, 54), co(1, 66), co(0, 66)], { fill: C.glassC, lw: 4 });
  for (let k = 0; k < 6; k++) { const p = co(.08 + k * .16, 60); stroke([[p[0] - 12, p[1] + 6], [p[0] + 10, p[1] - 10]], 3, { line: '#ffffff' }); }
}
// קרני שמש: מגיעות, עוברות בזכוכית, נבלעות בלוח. חום אדום חוזר ונעצר בזכוכית
function sunRays(t, on, trap = 0) {
  if (on <= 0) return;
  for (let k = 0; k < 6; k++) { const end = co(.08 + k * .17, 6), start = [-80 + 90, 200 + 90], ph = (t * .9 + k * .17) % 1;
    const pts = []; for (let j = 0; j <= 30; j++) { const u = j / 30, x = lerp(start[0], end[0], u), y = lerp(start[1], end[1], u), d = Math.hypot(end[0] - start[0], end[1] - start[1]);
      const o = 7 * Math.sin(u * d / 26 - t * 14); pts.push([x - (end[1] - start[1]) / d * o, y + (end[0] - start[0]) / d * o]); }
    stroke(pts, 13, { line: INK, alpha: on }); stroke(pts, 7, { line: C.ray, alpha: on });
    shape(ell(end[0], end[1], 12 + 6 * Math.sin(t * 9 + k), 8, 10), { fill: C.hot, lw: 3, alpha: on }); }
  if (trap > 0) for (let k = 0; k < 6; k++) { const u = .1 + k * .15, ph = (t * 1.1 + k * .3) % 1, up = ph < .5 ? ph * 2 : 2 - ph * 2, p = co(u + ph * .05, 4 + up * 46);
    shape(ell(p[0], p[1], 8, 8, 10), { fill: C.ir, lw: 3, alpha: trap }); }
}
function tank(t, w, el) {
  const { x, y, w: tw, h } = TK;
  shape(rr(x, y, tw, h, h / 2), { fill: C.tankShell, lw: 8 });
  shape(rr(x + 14, y + 14, tw - 28, h - 28, h / 2 - 14), { fill: C.foam, lw: 5, shade: () => { for (let k = 0; k < 40; k++) dot(x + 20 + hash(k) * (tw - 40), y + 20 + hash(k * 2.3) * (h - 40), 4, C.foamS); } });
  const ix = x + 50, iy = y + 50, iw = tw - 100, ih = h - 100;
  shape(rr(ix, iy, iw, ih, ih / 2), { fill: C.cold, lw: 6, shade: () => {
    fillOnly(rect(ix, iy, iw, ih * .4), C.hot, { boil: .3 }); fillOnly(rect(ix, iy + ih * .4, iw, ih * .22), C.warm, { boil: .3 });
    fillOnly(rect(ix, iy + ih * .62, iw, ih * .38), C.cold, { boil: .3 }); } });
  // גוף חימום חשמלי
  const ex = x + 130, ey = y + h - 80;
  stroke(spline([[ex, ey], [ex + 40, ey - 18], [ex + 80, ey], [ex + 120, ey - 18], [ex + 160, ey], [ex + 200, ey - 18]], false, 6), 16, { line: INK });
  stroke(spline([[ex, ey], [ex + 40, ey - 18], [ex + 80, ey], [ex + 120, ey - 18], [ex + 160, ey], [ex + 200, ey - 18]], false, 6), 9, { line: el > 0 ? C.elementHot : C.element });
  if (el > 0) for (let k = 0; k < 4; k++) K.heatWave(ex + 30 + k * 50, ey - 20, 60, t + k, { col: C.hot, lw: 5, amp: 6 });
  // כבל אל המתג
}
function pipes() {
  K.tube(LOOP.slice(1, 5), 22, P.copper, '#e0a37c');
  K.tube(LOOP.slice(7, 13).concat([co(0, -8)]), 22, P.copper, '#e0a37c');
}
function flow(t, sp, heat) {
  const n = 64; for (let k = 0; k < n; k++) { const u = ((k / n + t * .03 * sp) % 1 + 1) % 1, [x, y] = LP.at(u);
    if (u > LP.L[4] / LP.len && u < LP.L[7] / LP.len) continue;   // בתוך הדוד: לא מציירים נקודות
    const col = heat > .3 ? waterCol(u) : C.cold; dot(x, y, 12, INK); dot(x, y, 8, col); }
}
// חיצי זרימה גדולים: החם עולה, הקר יורד
function arrows(t, on) {
  if (on <= 0) return;
  const bob = Math.sin(t * 5) * 8;
  K.tag('↑', 800, 820 + bob, { size: 64, bg: '#ffd9c8', fill: INK }); K.tag('↓', 1070, 1150 - bob, { size: 64, bg: '#d6ecfa', fill: INK });
}

// ───────── מצלמה ─────────
const WIDE = [560, 1020, .84];
const SH = [...K.introShots([560, 1120, 1.02], [480, 1190, 1.38], [760, 1270]),
  [PT.sw, WIDE, [560, 1010, .87]],
  [AT.c2 + .3, [345, 1200, 1.3], [350, 1190, 1.36]],
  [AT.c2 + 4.0, [460, 1170, 2.0], [470, 1160, 2.1]],
  [AT.c3 - .05, [440, 1240, 2.4], [450, 1230, 2.5]],
  [AT.g2 - .05, [70, 1400, 2.1], [70, 1395, 2.15]],
  [AT.c4 - .05, WIDE, [580, 1000, .9]],
  [AT.g3 - .05, [70, 1400, 2.1], [70, 1395, 2.15]],
  [AT.c5 - .05, [820, 560, 1.35], [830, 550, 1.4]],
  [AT.g4 - .05, [800, 330, 2.0], [800, 325, 2.05]],
  [AT.c6 - .1, [520, 1000, .86], [540, 990, .9]],
  [AT.g5 - .05, [70, 1400, 2.3], [70, 1400, 2.35]],
  [AT.c7 - 1.0, [250, 1350, 1.45], [260, 1345, 1.52]]];
K.shake(AT.g5 + .05, .4, 12);

function cast(t) {
  if (t >= AT.c5 - .05 && t < AT.c6 - .1) return { c: [760, TK.y + 4, .42], g: [845, TK.y + 4, .42, -1] };
  return { c: [10, ROOF, .42], g: [95, ROOF, .42, -1] };
}

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    roofScene(t);
    K.CUBE(190, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(410, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    K.portalAt(760, 1270, t, 120);
  } else {
    const w = weather(t);
    // הזרימה: מלאה בשמש, נעצרת בלילה, חלשה בעננים. לפני c3 הקולט עוד מתחמם
    const sp = t < AT.c3 + 1 ? 0 : w.night > .5 ? 0 : w.cloud > .5 ? .25 : 1;
    const heat = t < AT.c3 ? 0 : 1;
    backdrop(t, w);
    frame();
    pipes();
    collector(t, w, heat);
    tank(t, w, w.cloud > .5 && t < AT.g4 ? 1 : 0);
    flow(t, sp, heat);
    sunRays(t, w.sun > .3 ? (w.summerC > .5 ? .25 : 1) : 0, t >= AT.c2 + 3.5 && t < AT.c3 + .5 ? 1 : 0);
    arrows(t, t >= AT.c4 + 1.0 && t < AT.g3 ? 1 : 0);
    if ((w.winter > .5 || w.summerC > .5) && t >= AT.c6 - .1) K.tag(w.winter > .5 ? 'חורף, בהיר' : 'קיץ, מעונן', 820, 260, { size: 50, bg: w.winter > .5 ? '#e4f3fb' : '#fff1d6', fill: INK });
    if (w.night > .5 && t >= AT.c5) for (let k = 0; k < 6; k++) { const a = t * 2 + k, r = 160; }
    const { c, g } = cast(t), wow = t >= AT.g5 - .1 && t < AT.c7;
    K.CUBE(c[0], c[1], c[2], 1, t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: t >= AT.c7 ? [.9, -.1] : [.6, -.5] });
    K.GUY(g[0], g[1], g[2], g[3], t, { mood: wow ? 'surprised' : t >= AT.c7 ? 'calm' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.6] });
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'hiss', dur: 6, v: .05 },
  { t: AT.c2 + .8, type: 'sweep', dur: 1.5, f0: 900, f1: 1400, v: .12 },
  { t: AT.c3 + 1, type: 'bubbles', dur: 4, rate: 4, v: .2 },
  { t: AT.c4 + 1.0, type: 'bubbles', dur: 5, rate: 6, v: .25 },
  { t: AT.c5 - .05, type: 'whoosh', dur: .6, v: .3 },
  { t: AT.c5 + 2.0, type: 'whoosh', dur: .8, v: .3 },
  { t: AT.c5 + 4.0, type: 'clack', v: .6 }, { t: AT.c5 + 4.1, type: 'hum', dur: 2.2, f: 50, v: .25 },
  { t: AT.c6 + 5.0, type: 'whoosh', dur: .9, v: .3 },
  { t: AT.g5, type: 'ding', m: 84, v: .25 },
]);
