// מכונת כביסה: "יותר אבקה, כביסה נקייה יותר". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, dot, seg, eo, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { enamel: '#f3f3ef', enamelS: '#d8dadb', tub: '#8f979e', tubS: '#737b83', tubIn: '#4b5259', drum: '#c6ccd2', drumS: '#9aa2ab', drumBack: '#aeb5bc', drumBackS: '#959da5',
  back: '#d5d8d3', backS: '#c3c7c1', base: '#7d848c', baseS: '#5f656c', conc: '#a9a49b', concS: '#8f8a80', hose: '#9aa0a6', hoseS: '#747a80', powder: '#f2f5fa', powderB: '#5c8fd6',
  water: '#7fb6d6', dirty: '#9a9370', foam: '#fbfcfd', foamS: '#dfe7ee', heater: '#7a7f86', hot: '#e8603a', box: '#e98a2f', boxS: '#c86e1c', glass: '#a9c7d6',
  cloth: ['#c8463a', '#4f7fc1', '#e2b53c', '#5f9a5a', '#efece4', '#8c5aa6', '#e07a9a', '#3f8f8f', '#d9823a'] };

// ───────── גאומטריה ─────────
const TC = [540, 820], TR = 400, DR = 320, RC = DR - 40;
const FULL = 1000, EMPTY = TC[1] + TR - 4;
const wrapA = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
const tubTopY = x => TC[1] - Math.sqrt(Math.max(0, TR * TR - (x - TC[0]) ** 2));

// ───────── מה קורה בכל רגע ─────────
const SPIN0 = AT.c5, SPIN1 = AT.g4 - .15;
const spinning = t => t >= SPIN0 && t < SPIN1;
function omega(t) {
  if (t < AT.c3 - .4) return .5;
  if (t < SPIN0) return 2.1 * clamp(Math.sin((t - AT.c3 + .4) * TAU / 4.4) * 3, -1, 1);
  if (t < SPIN1) return lerp(1, 13, eio(seg(t, SPIN0, SPIN0 + 1.8)));
  return 2.1 * clamp(Math.sin((t - SPIN1) * TAU / 4.4) * 3, -1, 1);
}
function level(t) {
  if (t < AT.c2) return EMPTY;
  if (t < AT.c4) return lerp(EMPTY, FULL, eio(seg(t, AT.c2 + .4, AT.c2 + 4.6)));
  if (t < SPIN0) return lerp(lerp(FULL, EMPTY, eio(seg(t, AT.c4 + .2, AT.c4 + 2.3))), FULL, eio(seg(t, AT.c4 + 2.9, SPIN0 - .2)));
  if (t < SPIN1) return lerp(FULL, EMPTY, eio(seg(t, SPIN0 + .1, SPIN0 + 2)));
  return FULL;
}
const dirt = t => t < AT.c4 + 2.6 ? seg(t, AT.c3 + 1, AT.c4) : 0;                 // כמה המים מלוכלכים
const clothDirt = t => 1 - seg(t, AT.c3 + 1, AT.c4 + 4);                          // כתמים על הבגדים
const residue = t => seg(t, AT.c6 + 4.2, AT.c6 + 5.6);                            // שאריות אבקה בבד
const foamTop = t => t < AT.c6 - .3 ? null : lerp(FULL, 520, eo(seg(t, AT.c6 - .3, AT.c6 + 2.4)));
const inletOn = t => (t > AT.c2 + .3 && t < AT.c2 + 4.8) || (t > AT.c4 + 2.8 && t < SPIN0 - .2);
const drainOn = t => (t > AT.c4 + .1 && t < AT.c4 + 2.6) || (t > SPIN0 && t < SPIN0 + 3.5);
const heatOn = t => t > AT.c3 + 5 && t < AT.c4 + .4 ? 1 : 0;
const shakeOff = t => spinning(t) ? [(hash(Math.floor(t * 24) * 1.3) - .5) * 7 * seg(t, SPIN0, SPIN0 + 1.5), (hash(Math.floor(t * 24) * 2.7) - .5) * 5 * seg(t, SPIN0, SPIN0 + 1.5)] : [0, 0];

// ───────── סימולציה של הכביסה (מחושבת מראש, דטרמיניסטית) ─────────
const T0 = PT.sw - 1, DT = 1 / 96, NS = Math.ceil((K.DUR - T0) / DT) + 2, NCL = 9;
const PHI = new Float32Array(NS), CX = [], CY = [], CR = [], SPL = [];
{
  let phi = 0; const cl = [];
  for (let i = 0; i < NCL; i++) { const a = Math.PI / 2 + (i - 4) * .16; cl.push({ m: 'rest', th: a, x: TC[0] + Math.cos(a) * RC, y: TC[1] + Math.sin(a) * RC, vx: 0, vy: 0, k: 0, off: 0, rot: i * 1.7, rel: 1.85 + hash(i * 5.1) * .5, rest: (hash(i * 2.3) - .5) * .7 });
    CX.push(new Float32Array(NS)); CY.push(new Float32Array(NS)); CR.push(new Float32Array(NS)); }
  for (let s = 0; s < NS; s++) {
    const t = T0 + s * DT, w = omega(t), wl = level(t), ft = foamTop(t), sp = spinning(t) && t > SPIN0 + .3;
    phi += w * DT; PHI[s] = phi;
    cl.forEach((c, i) => {
      if (sp) { if (c.m !== 'pin') { c.m = 'pin'; c.off = wrapA(c.th - phi); }
        c.off = lerp(c.off, wrapA(i * TAU / NCL + .3 - 0) , 0) + wrapA(i * TAU / NCL - c.off) * Math.min(1, DT * 1.5);
        c.th = phi + c.off; c.x = TC[0] + Math.cos(c.th) * RC; c.y = TC[1] + Math.sin(c.th) * RC; c.rot = c.th; }
      else if (c.m === 'pin') { c.m = 'fall'; c.vx = 0; c.vy = 0; }
      if (c.m === 'rest') {
        const target = Math.PI / 2 + c.rest; c.th += (target - c.th) * Math.min(1, DT * 3);
        c.x = TC[0] + Math.cos(c.th) * RC; c.y = TC[1] + Math.sin(c.th) * RC;
        if (Math.abs(w) > .4) for (let k = 0; k < 3; k++) { const a = phi + k * TAU / 3, d = wrapA(a - c.th);
          if (Math.abs(d) < Math.abs(w) * DT * 1.6 + .02) { c.m = 'ride'; c.k = k; c.off = wrapA(c.th - a); c.off = Math.sign(w) * Math.max(.1, Math.abs(c.off)); break; } }
      } else if (c.m === 'ride') {
        c.th = phi + c.k * TAU / 3 + c.off; c.rot += w * DT;
        c.x = TC[0] + Math.cos(c.th) * RC; c.y = TC[1] + Math.sin(c.th) * RC;
        const b = wrapA(c.th - Math.PI / 2);
        if (Math.abs(b) > c.rel && Math.sign(b) === Math.sign(w)) { c.m = 'fall'; c.vx = -Math.sin(c.th) * w * RC; c.vy = Math.cos(c.th) * w * RC; }
        else if (Math.sign(b) !== Math.sign(w) && Math.abs(b) < .15) c.m = 'rest';
      } else if (c.m === 'fall') {
        const y0 = c.y; let g = 2600;
        if (ft != null && c.y > ft) { g = 300; c.vx *= Math.exp(-9 * DT); c.vy *= Math.exp(-9 * DT); }
        else if (c.y > wl) { c.vx *= Math.exp(-5 * DT); c.vy *= Math.exp(-5 * DT); }
        c.vy += g * DT; c.x += c.vx * DT; c.y += c.vy * DT; c.rot += DT * 4;
        if (y0 <= wl && c.y > wl && ft == null && c.vy > 300) SPL.push([t, c.x, wl]);
        const dx = c.x - TC[0], dy = c.y - TC[1], r = Math.hypot(dx, dy);
        if (r >= RC && dx * c.vx + dy * c.vy > 0) { c.m = 'rest'; c.th = Math.atan2(dy, dx); if (c.th < -Math.PI / 2) c.th += TAU; }
      }
      CX[i][s] = c.x; CY[i][s] = c.y; CR[i][s] = c.rot;
    });
  }
}
const idx = t => clamp(Math.round((t - T0) / DT), 0, NS - 1);

// ───────── החדר ─────────
function laundryTowels() {
  shape(rect(560, 600, 430, 22), { fill: '#8a6340', lw: 6 });
  [['#4f7fc1', 600, 60], ['#efece4', 610, 46], ['#c8463a', 595, 40]].reduce((y, [c, x, h]) => { shape(rr(x, y - h, 150, h, 10), { fill: c, lw: 5 }); return y - h; }, 600);
  [['#5f9a5a', 800, 50], ['#e2b53c', 805, 44]].reduce((y, [c, x, h]) => { shape(rr(x, y - h, 140, h, 10), { fill: c, lw: 5 }); return y - h; }, 600);
}
function powderBox(x, y, s, a = 0) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(rect(-55, -80, 110, 150), { fill: C.box, lw: 6, shade: () => { fillOnly(rect(25, -90, 40, 170), C.boxS, { boil: .3 }); fillOnly(ell(0, -5, 34, 34, 20), '#ffffff', { boil: .3 }); fillOnly(ell(0, -5, 20, 20, 16), C.powderB, { boil: .3 }); } });
  shape([[-55, -80], [55, -80], [40, -104], [-40, -104]], { fill: C.boxS, lw: 5 });
  pop();
}
function washerFront(t, boxOnTop) {
  shape(rr(540, 800, 450, 760, 22), { fill: C.enamel, lw: 8, shade: () => fillOnly(rect(930, 780, 80, 800), C.enamelS, { boil: .3 }) });
  stroke([[545, 925], [985, 925]], 6);
  // מגירת האבקה, גדושה מדי
  shape(rr(562, 836, 170, 72, 10), { fill: '#e7e8e8', lw: 6 }); shape(rr(612, 880, 70, 14, 6), { fill: C.enamelS, lw: 4 });
  shape(spline([[566, 840], [600, 800], [650, 790], [700, 802], [730, 840]], false), { fill: C.powder, lw: 5, shade: () => { for (let k = 0; k < 14; k++) dot(580 + hash(k) * 140, 805 + hash(k * 3) * 32, 4, C.powderB); } });
  for (let k = 0; k < 6; k++) dot(580 + hash(k * 7) * 200, 915 + hash(k * 5) * 8, 4, C.powder);
  shape(rr(770, 846, 86, 36, 8), { fill: '#2f3a3f', lw: 5, shade: () => fillOnly(rect(782, 856, 40, 14), '#7fd18a', { boil: .3 }) });
  shape(ell(918, 864, 30, 30, 22), { fill: '#cfd3d6', lw: 6 }); stroke([[918, 864], [918 + 18 * Math.cos(-1), 864 + 18 * Math.sin(-1)]], 6);
  // דלת עגולה: רואים את הכביסה מסתובבת במים
  const cx = 765, cy = 1230;
  shape(ell(cx, cy, 182, 182, 48), { fill: '#c9cdd1', lw: 8, shade: () => fillOnly(ell(cx + 60, cy + 30, 150, 170, 30), '#aeb3b8', { boil: .3 }) });
  shape(ell(cx, cy, 140, 140, 40), { fill: C.glass, lw: 7, shade: () => {
    fillOnly(rect(cx - 160, cy + 30 + Math.sin(t * 3) * 6, 320, 200), C.water, { boil: .3 });
    for (let k = 0; k < 5; k++) { const a = t * 1.4 + k * TAU / 5, r = 70 + (k % 2) * 25; fillOnly(ell(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 34, 26, 14), C.cloth[k], { boil: .4 }); }
    fillOnly(ell(cx - 50, cy - 60, 40, 18, 14), 'rgba(255,255,255,.45)', { boil: .2 }); } });
  shape(rr(cx + 150, cy - 40, 26, 80, 10), { fill: '#b9bec3', lw: 5 });
  shape(rect(540, 1500, 450, 60), { fill: C.enamelS, lw: 6 });
  if (boxOnTop) powderBox(660, 790, .8, .05);
}
function laundryRoom(t, boxOnTop) {
  K.room({ wall: '#e6e8e3', floor: '#b9b2a6', floorS: '#a39b8d', tiles: [700, 1500, '#eef2f2', '#cfd8d9'], base: '#eef2f2' });
  laundryTowels();
  // סל כביסה
  shape([[-40, 1560], [-60, 1330], [150, 1330], [130, 1560]], { fill: '#d2b98a', lw: 7, shade: () => { for (let k = 0; k < 5; k++) stroke([[-55 + k * 4, 1370 + k * 40], [145 - k * 4, 1370 + k * 40]], 4, { line: '#b39a6a' }); } });
  for (let k = 0; k < 4; k++) shape(ell(-20 + k * 45, 1325 - (k % 2) * 14, 40, 26, 16), { fill: C.cloth[k + 2], lw: 5 });
  washerFront(t, boxOnTop);
}

// ───────── בתוך המכונה ─────────
function backdrop() {
  K.screenRect('#e6e8e3');
  shape(rect(20, 130, 1040, 1430), { fill: C.back, lw: 8, shade: () => { fillOnly(rect(20, 130, 1040, 220), C.backS, { boil: 0 }); for (const [x, y] of [[70, 200], [1010, 200], [70, 1450], [1010, 1450]]) dot(x, y, 7, C.drumS); } });
  // דפנות הפח החתוכות
  shape(rect(-600, 100, 640, 1500), { fill: C.enamel, lw: 7 }); shape(rect(1040, 100, 640, 1500), { fill: C.enamel, lw: 7, shade: () => fillOnly(rect(1040, 100, 60, 1500), C.enamelS, { boil: 0 }) });
  shape(rect(-600, 60, 2280, 80), { fill: C.enamel, lw: 7 });
  fillOnly(rect(-600, 1560, 2280, 900), '#b9b2a6', { boil: 0 }); stroke([[-600, 1560], [1700, 1560]], 6);
  shape(rect(20, 1500, 1040, 60), { fill: C.base, lw: 7, shade: () => fillOnly(rect(20, 1535, 1040, 30), C.baseS, { boil: .3 }) });
}
// צנרת: ברז כניסה → מגירת אבקה → צינור אל המְכל
const INLET = [[-200, 230], [60, 230], [120, 230]], FEED = [[330, 300], [330, 360], [340, 470]];
const DRAIN = [[600, 1212], [620, 1300], [800, 1330], [905, 1400]], HOSE = [[970, 1400], [1000, 1300], [1005, 640], [980, 560], [1040, 540], [1300, 540]];
const DP = K.path(DRAIN), HP = K.path(HOSE), IP = K.path([...INLET, [230, 230]]), FP = K.path(FEED);
function plumbing(t) {
  K.tube(INLET, 22, C.hose, '#c6cbd0');
  shape(rr(100, 196, 70, 70, 10), { fill: '#2f3a3f', lw: 6, shade: () => fillOnly(rect(140, 190, 40, 80), '#1f2629', { boil: .3 }) });   // שסתום
  stroke([[170, 230], [210, 230]], 18, { line: INK }); stroke([[170, 230], [210, 230]], 8, { line: C.hose });
  K.tube(FEED, 30, '#cfd3d6', '#eef0f2');
  K.tube(HOSE, 26, C.hose, '#c6cbd0'); K.tube(DRAIN, 30, '#5d656d', '#7b838b');
  // מגירת האבקה
  shape(rr(200, 200, 260, 110, 12), { fill: '#e7e8e8', lw: 7, shade: () => {
    const p = 1 - seg(t, AT.c2 + 1, AT.c2 + 4.8) + (t > AT.g4 ? 1.2 * seg(t, AT.g4, AT.g4 + .8) : 0);
    if (p > .02) fillOnly(spline([[214, 296], [240, 296 - 50 * p], [330, 296 - 70 * p], [430, 296 - 50 * p], [446, 296]], true), C.powder, { boil: .3 });
    if (inletOn(t)) fillOnly(rect(206, 270, 248, 36), C.water, { boil: .3 });
    for (let k = 0; k < 10; k++) if (p > .1) dot(240 + hash(k) * 180, 280 - hash(k * 3) * 40 * p, 4, C.powderB); } });
  // משאבה עם מאוורר
  shape(ell(940, 1430, 62, 58, 26), { fill: '#3b4248', lw: 7, shade: () => fillOnly(ell(960, 1450, 40, 40, 20), '#2a3035', { boil: .3 }) });
  push(); translate(940, 1430); rotate(drainOn(t) ? q12(t) * 14 : .3);
  for (let k = 0; k < 5; k++) { const a = k * TAU / 5; stroke([[0, 0], [Math.cos(a) * 38, Math.sin(a) * 38]], 7, { line: '#9aa2ab' }); }
  pop(); dot(940, 1430, 9, '#9aa2ab');
  // זרימה
  if (inletOn(t)) {
    for (let k = 0; k < 10; k++) { const [x, y] = IP.at(k / 10 + t * .9); dot(x, y, 9, INK); dot(x, y, 6, C.water); }
    for (let k = 0; k < 8; k++) { const [x, y] = FP.at(k / 8 + t * 1.4); dot(x, y, 12, INK); dot(x, y, 8, C.water); if (k % 2) dot(x + 6, y - 4, 3, C.powder); }
  }
  if (drainOn(t)) { const col = t < SPIN0 ? C.dirty : C.water;
    for (let k = 0; k < 8; k++) { const [x, y] = DP.at(k / 8 + t * 1.2); dot(x, y, 12, INK); dot(x, y, 8, col); }
    for (let k = 0; k < 16; k++) { const [x, y] = HP.at(k / 16 + t * .8); dot(x, y, 11, INK); dot(x, y, 7, col); } }
}
function struts(t, o) {
  // בולמים מתחת למְכל ומנוע
  for (const [a, b] of [[[390, 1180], [350, 1500]], [[690, 1180], [730, 1500]]]) {
    const top = [a[0] + o[0], a[1] + o[1]], mid = [lerp(top[0], b[0], .45), lerp(top[1], b[1], .45)];
    stroke([top, mid], 22, { line: INK }); stroke([top, mid], 12, { line: '#c6ccd2' });
    shape([[mid[0] - 16, mid[1] - 10], [mid[0] + 16, mid[1] - 10], [b[0] + 16, b[1]], [b[0] - 16, b[1]]], { fill: '#3b4248', lw: 6 });
  }
  shape(rr(470, 1370, 140, 110, 20), { fill: '#4b5259', lw: 7, shade: () => { for (let k = 0; k < 4; k++) stroke([[480, 1392 + k * 22], [600, 1392 + k * 22]], 4, { line: '#3a4046' }); } });
  shape(rect(500, 1470, 80, 30), { fill: C.baseS, lw: 5 });
}
function cloth(x, y, r, s, col, d, res) {
  push(); translate(x, y); rotate(r);
  const pts = []; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, rad = s * (.75 + .45 * hash(col.charCodeAt(3) + k * 1.7)); pts.push([Math.cos(a) * rad * 1.25, Math.sin(a) * rad * .8]); }
  shape(spline(pts, true, 5), { fill: col, lw: 6, shade: () => {
    stroke([[-s * .6, -s * .1], [s * .5, s * .15]], 4, { line: 'rgba(0,0,0,.18)' });
    if (d > .02) for (let k = 0; k < 3; k++) dot(-s * .4 + k * s * .4, (k % 2 ? 8 : -6), 7 * d, '#6b4a2a');
    if (res > .02) for (let k = 0; k < 6; k++) dot(-s * .7 + hash(k) * s * 1.4, -s * .4 + hash(k * 3) * s * .8, 5 * res, '#ffffff'); } });
  pop();
}
function foamField(t, top, x0, x1, y1, seed = 0, rmax = 34, n = 140) {
  for (let k = 0; k < n; k++) { const x = lerp(x0, x1, hash(k * 1.31 + seed)), yy = lerp(top, y1, hash(k * 2.17 + seed));
    const r = (12 + hash(k * 3.7 + seed) * rmax) * (1 + .06 * Math.sin(t * 3 + k));
    shape(ell(x + Math.sin(t * .8 + k) * 4, yy, r, r, 14), { fill: C.foam, lw: 4, line: C.foamS, shade: () => fillOnly(ell(x - r * .3, yy - r * .3, r * .3, r * .2, 10), '#ffffff', { boil: .2 }) }); }
  for (let k = 0; k < Math.ceil(n / 5); k++) { const x = lerp(x0, x1, hash(k * 5.3 + seed + 9)), r = 16 + hash(k * 1.9 + seed) * 22; shape(ell(x, top + Math.sin(t * 2 + k) * 4, r, r, 14), { fill: C.foam, lw: 5, line: C.foamS }); }
}
function machine(t) {
  const o = shakeOff(t), s = idx(t), phi = PHI[s], w = omega(t), wl = level(t), ft = foamTop(t), dx = TC[0] + o[0], dy = TC[1] + o[1];
  struts(t, o);
  push(); translate(o[0], o[1]);
  // משקולת בטון על המְכל
  const cw = [[560, 330], [860, 330], [860, tubTopY(860) + 10], ...Array.from({ length: 9 }, (_, i) => { const x = lerp(860, 560, i / 8); return [x, tubTopY(x) + 10]; })];
  shape(cw, { fill: C.conc, lw: 7, shade: () => { fillOnly(rect(800, 320, 70, 300), C.concS, { boil: .3 }); for (let k = 0; k < 40; k++) dot(570 + hash(k) * 280, 345 + hash(k * 2.3) * 90, 3 + hash(k * 4) * 3, C.concS); } });
  for (const x of [600, 820]) { shape(rr(x - 12, 340, 24, 24, 6), { fill: '#c6ccd2', lw: 4 }); }
  // המְכל
  shape(ell(TC[0], TC[1], TR, TR, 80), { fill: C.tub, lw: 8, shade: () => fillOnly(ell(TC[0] + 120, TC[1] + 40, TR * .8, TR, 40), C.tubS, { boil: .3 }) });
  shape(ell(TC[0], TC[1], TR - 22, TR - 22, 80), { fill: C.tubIn, lw: 7, shade: () => {
    // דופן התוף האחורית, מחוררת, מסתובבת
    push(); translate(TC[0], TC[1]);
    shape(ell(0, 0, DR, DR, 70), { fill: C.drumBack, lw: 6, shade: () => {
      for (const [r, n] of [[90, 8], [160, 14], [230, 20], [290, 26]]) for (let j = 0; j < n; j++) { const a = phi + j * TAU / n + r; dot(Math.cos(a) * r, Math.sin(a) * r, 6, C.drumBackS); }
      for (let k = 0; k < 3; k++) { const a = phi + k * TAU / 3; stroke([[0, 0], [Math.cos(a) * 120, Math.sin(a) * 120]], 14, { line: C.drumBackS }); }
      dot(0, 0, 26, C.drumBackS); dot(0, 0, 12, INK); } });
    pop();
    // המים
    const col = mix(C.water, C.dirty, dirt(t));
    if (wl < EMPTY - 2) { const pts = [[TC[0] - TR, EMPTY + 40], [TC[0] - TR, wl]]; for (let k = 0; k <= 16; k++) { const x = TC[0] - TR + k * TR * 2 / 16; pts.push([x, wl + Math.sin(k * 1.3 + t * 4) * 6 + Math.sin(t * 1.3) * (k - 8) * (Math.abs(w) > .5 && !spinning(t) ? 1.2 : 0)]); } pts.push([TC[0] + TR, EMPTY + 40]);
      shape(pts, { fill: col, lw: 6, alpha: .85 }); }
    // גוף חימום בתחתית (שקוע במים)
    const hk = heatOn(t), hcol = hk ? (q12(t) * 12 % 2 < 1 ? '#f0703c' : '#e85a30') : C.heater;
    const coil = []; for (let k = 0; k <= 12; k++) coil.push([400 + k * 23, 1168 + (k % 2 ? -12 : 12)]);
    if (hk) fillOnly(ell(538, 1168, 175, 40, 24), 'rgba(255,140,60,.35)', { boil: .4 });
    stroke(coil, 24, { line: INK }); stroke(coil, 14, { line: hcol });
    if (hk) for (let k = 0; k < 5; k++) K.heatWave(420 + k * 60, 1150, 120, t + k, { lw: 5, amp: 7 });
    // בועות חום
    if (heatOn(t)) for (let k = 0; k < 14; k++) { const ph = (t * .7 + hash(k)) % 1, y = lerp(1160, wl + 10, ph); if (y > wl) shape(ell(410 + hash(k * 3) * 260 + Math.sin(ph * 9 + k) * 8, y, 7, 7, 10), { fill: '#d6f0fb', lw: 3 }); }
    // הכביסה
    for (let i = 0; i < NCL; i++) cloth(CX[i][s], CY[i][s], CR[i][s], 50 + (i % 3) * 8, C.cloth[i], clothDirt(t), residue(t));
    // קצף
    if (ft != null) foamField(t, ft, TC[0] - TR, TC[0] + TR, EMPTY, 0, 34);
    // התזות מים כשהכביסה נופלת
    for (const [ts, sx, sy] of SPL) { const u = (t - ts) / .5; if (u < 0 || u > 1) continue;
      for (let j = 0; j < 7; j++) { const vx = (j - 3) * 26, h = 70 + hash(j + ts) * 60; const x = sx + vx * u * 1.6, y = sy - Math.sin(Math.PI * u) * h; dot(x, y, 11 * (1 - u * .5), INK); dot(x, y, 7 * (1 - u * .5), C.water); } }
    // סחיטה: מים נזרקים החוצה דרך החורים
    if (spinning(t) && t < SPIN0 + 3.6) { const on = seg(t, SPIN0 + .4, SPIN0 + 1.2) * (1 - seg(t, SPIN0 + 2.8, SPIN0 + 3.6));
      for (let k = 0; k < 46; k++) { const ph = (t * 2.2 + hash(k)) % 1, a = hash(k * 3.3) * TAU + t * .3, r = lerp(DR, TR - 24, ph);
        if (on > hash(k * 7)) { const x = TC[0] + Math.cos(a) * r, y = TC[1] + Math.sin(a) * r + ph * ph * 40; stroke([[x, y], [x - Math.cos(a) * 18, y - Math.sin(a) * 18]], 9, { line: INK }); stroke([[x, y], [x - Math.cos(a) * 18, y - Math.sin(a) * 18]], 5, { line: C.water }); } } }
  } });
  // שפת התוף: חורים ובליטות
  const ring = ell(TC[0], TC[1], DR, DR, 90); K.tube([...ring, ring[0], ring[1]], 22, C.drum, '#eef1f4', { boil: .4 });
  const fast = Math.abs(w) > 5;
  for (let j = 0; j < 40; j++) { const a = phi + j * TAU / 40, x = TC[0] + Math.cos(a) * DR, y = TC[1] + Math.sin(a) * DR;
    if (fast) stroke(K.arc(TC[0], TC[1], DR, DR, a, a - Math.sign(w) * .14, 4), 5, { line: C.drumS, boil: .3 }); else dot(x, y, 4.5, '#4b5259'); }
  for (let k = 0; k < 3; k++) { const a = phi + k * TAU / 3;
    const p = (r, da) => [TC[0] + Math.cos(a + da) * r, TC[1] + Math.sin(a + da) * r];
    shape([p(DR, -.16), p(DR - 62, -.05), p(DR - 66, .05), p(DR, .16)], { fill: '#dfe3e7', lw: 6, shade: () => fillOnly([p(DR, 0), p(DR - 66, .05), p(DR, .16)], C.drumS, { boil: .3 }) }); }
  if (fast) for (let k = 0; k < 4; k++) { const a = phi * .5 + k * TAU / 4; stroke(K.arc(TC[0], TC[1], DR - 90, DR - 90, a, a + Math.sign(w) * 1.1, 14), 6, { line: 'rgba(255,255,255,.8)', boil: .4 }); }
  pop();
}
function mix(a, b, k) { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); }

// קצף שבורח מהמגירה ומגיע לרגליים של הדמויות
function foamSpill(t) {
  const k = seg(t, AT.c6 + 1.8, AT.g5);
  if (k <= 0) return;
  foamField(t, 300 - 40 * k, 200, 200 + 300 * k, 330, 7, 26);
  const k2 = seg(t, AT.c6 + 3.5, AT.g5 + .2), st = 1 - .4 * seg(t, AT.c7 - .5, AT.c7 + 2.5);
  if (k2 > 0) { foamField(t, 336 - 8 * k2 * st, 520, 520 + 180 * k2, 340, 13, 12, 30); foamField(t, 330 - 120 * k2 * st, 720, 720 + 150 * k2, 338, 21, 26, 50); }
}

// ───────── מצלמה ─────────
const TOP = 330, FLOOR = 1500;
const WIDE = [540, 870, .95];
const SH = [...K.introShots([570, 1120, 1.0], [450, 1190, 1.38], [765, 1230]),
  [PT.sw, WIDE, [540, 860, .98]],
  [AT.c2 - .2, [500, 640, 1.15], [500, 630, 1.2]],
  [AT.g2 - .1, [715, 230, 2.1], [715, 230, 2.15]],
  [AT.c3, [500, 1080, 1.22], [500, 1075, 1.26]],
  [AT.c3 + 5.1, [610, 1110, 2.0], [610, 1110, 2.05]],
  [AT.c4, [720, 1130, 1.22], [720, 1120, 1.26]],
  [AT.g3 - .1, [860, 1330, 2.1], [860, 1330, 2.15]],
  [AT.c5, [540, 900, .98], [540, 900, 1.02]],
  [AT.g4 - .15, [715, 230, 2.1], [715, 230, 2.15]],
  [AT.c6, [540, 620, 1.12], [540, 610, 1.16]],
  [AT.g5 - .05, [730, 230, 2.4], [730, 230, 2.44]],
  [AT.c7 - .6, [710, 220, 1.9], [710, 220, 2.0]]];
K.shake(AT.g5, .4, 14);

function cast(t) {
  if (t < AT.c3) return { c: [645, TOP, .42, 1], g: [780, TOP, .42, -1] };
  if (t < AT.c4) return { c: [160, FLOOR, .42, 1], g: [270, FLOOR, .42, 1] };
  if (t < AT.c5) return { c: [800, FLOOR, .4, 1], g: [890, FLOOR, .4, -1], gs: 1 };
  if (t < SPIN1) return { c: [160, FLOOR, .42, 1], g: [270, FLOOR, .42, 1] };
  return { c: [645, TOP, .42, 1], g: [780, TOP, .42, -1] };
}

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    laundryRoom(t, t >= AT.c1 - .15);
    K.CUBE(190, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.3] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35), g1 = t < AT.c1 - .15;
    if (g1) { const q = q12(t), hx = 410 + 150 * .9, hy = 1560 + (-500 + Math.sin(q * 9) * 6) * .9; powderBox(hx + 8, hy - 30, .75, .15); }
    K.GUY(410, 1560, .9, g1 ? 1 : -1, t, { mood: sc ? 'surprised' : g1 ? 'proud' : 'neutral', look: sc ? [.9, -.2] : g1 ? [.5, -.3] : [.6, -.3] });
    K.portalAt(765, 1230, t, 140);
  } else {
    backdrop();
    plumbing(t);
    machine(t);
    const { c, g } = cast(t), wi = t >= SPIN1, panic = t >= AT.g5 - .1 && t < AT.c7;
    K.CUBE(c[0], c[1], c[2], c[3], t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [.5, -.4] });
    if (wi && t < AT.c6) { const q = q12(t), hx = g[0] + 150 * g[2] * g[3], hy = g[1] + (-500 + Math.sin(q * 9) * 6) * g[2]; powderBox(hx - 6 * g[3], hy - 12, .34, -.15); }
    K.GUY(g[0], g[1], g[2], g[3], t, { mood: panic ? 'panic' : t >= AT.c7 ? 'calm' : wi && t < AT.c6 ? 'proud' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.5] });
    if (wi) foamSpill(t);
  }
  pop();
}
const SPLS = SPL.filter(([ts]) => ts > AT.c3 && ts < AT.c4).filter((_, i) => i % 2 === 0).slice(0, 5);
K.run(render, [
  { t: AT.c1 - .2, type: 'thump', v: .4 },
  { t: AT.c2 + .3, type: 'hiss', dur: 4.4, v: .22 },
  { t: AT.c2 + 2, type: 'bubbles', dur: 3, rate: 5, v: .2 },
  { t: AT.c3, type: 'rumble', dur: 7, v: .25 },
  ...SPLS.map(([ts]) => ({ t: ts, type: 'splash', v: .35 })),
  { t: AT.c3 + 5, type: 'hum', dur: 2.5, f: 60, v: .25 },
  { t: AT.c4 + .1, type: 'hum', dur: 2.6, f: 95, v: .3 },
  { t: AT.c4 + .2, type: 'bubbles', dur: 2.2, rate: 9, v: .25 },
  { t: AT.c4 + 2.8, type: 'hiss', dur: 2.2, v: .2 },
  { t: SPIN0, type: 'sweep', dur: 2, f0: 50, f1: 380, v: .3 },
  { t: SPIN0 + .5, type: 'rumble', dur: 4.5, v: .45 },
  { t: SPIN0 + .5, type: 'hiss', dur: 2.6, v: .22 },
  { t: AT.c6 - .2, type: 'bubbles', dur: 5, rate: 12, v: .3 },
  { t: AT.g5 - .1, type: 'pop', v: .6 },
]);
