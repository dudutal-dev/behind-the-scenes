// מדיח כלים: "צריך לשטוף את הכלים היטב לפני המדיח". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, dot, seg, eo, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { steel: '#c9cfd5', steelS: '#aab2ba', steelD: '#8b939c', rack: '#6f7a86', plate: '#f6f4ee', plateS: '#dcd8cc', plateR: '#bcd3e6', cup: '#e9e3d4', cupS: '#cfc7b3',
  water: '#7fb6d6', cloudy: '#b3a785', jet: '#bfe6f7', heater: '#7a7f86', hot: '#e8603a', egg: '#f0c44c', sauce: '#c8463a', rice: '#fbf8ee', fat: '#e8d27a', enz: '#58b368', enzS: '#3f8f50',
  tab: '#4f8fd6', tabW: '#ffffff', frame: '#eef0f1', frameS: '#d2d6d9', crumb: '#7a5233', wood: '#7b5539', woodS: '#644329' };

// ───────── זמנים ─────────
const WI = AT.g4 - .1;                                  // תחילת "ואם"
const pumping = t => (t > AT.c2 + 4.5 && t < WI) || (t > AT.c6 && t < AT.c6 + 5.0);
const armSpeed = t => pumping(t) ? Math.min(1, seg(t, AT.c2 + 4.5, AT.c2 + 5.5) + (t > AT.c6 ? 1 : 0)) : 0;
let ARMA = []; { const dt = 1 / 96; let a = 0; for (let t = 0; t < K.DUR + 1; t += dt) { a += armSpeed(t) * 3.4 * dt; ARMA.push(a); } }
const armAng = (t, k = 1) => ARMA[clamp(Math.round(t * 96), 0, ARMA.length - 1)] * k;
const food = t => t < WI ? 1 - eio(seg(t, AT.c5 + .4, AT.c5 + 5.2)) : 0;             // כמה אוכל על הכלים
const cloudy = t => t < WI ? seg(t, AT.c3, AT.c4) * (1 - .6 * seg(t, AT.c5 + 4, AT.c5 + 6)) : 0;
const heatOn = t => t > AT.c2 + 1.5 && t < AT.c3 ? 1 : 0;
const tabOpen = t => t >= AT.c5 - .2 && t < WI;
const progress = t => t < WI ? .1 + .35 * seg(t, PT.sw, WI) : lerp(.15, 1, eio(seg(t, AT.c6 + 3.9, AT.c6 + 5.0)));
const leftover = t => t >= WI ? seg(t, AT.c6 + 5.2, AT.c6 + 6.0) : 0;           // כתם שנשאר בסוף התוכנית הקצרה

// ───────── המטבח ─────────
function plateProp(x, y, s, a = 0, shine = 0, t = 0) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(ell(0, 0, 70, 70, 30), { fill: C.plate, lw: 6, shade: () => { fillOnly(ell(14, 10, 60, 60, 24), C.plateS, { boil: .3 }); stroke(ell(0, 0, 46, 46, 24), 4, { line: C.plateR }); } });
  if (shine) for (let k = 0; k < 2; k++) { const r = (14 + 6 * Math.sin(t * 8 + k * 2)) * shine, cx = -30 + k * 50, cy = -36 + k * 20; stroke([[cx - r, cy], [cx + r, cy]], 5, { line: '#ffffff', boil: .2 }); stroke([[cx, cy - r], [cx, cy + r]], 5, { line: '#ffffff', boil: .2 }); }
  pop();
}
function dishwasherFront(t) {
  // גוף המדיח מתחת למשטח, הדלת פתוחה
  shape(rect(560, 1190, 420, 370), { fill: '#4a4f55', lw: 7, shade: () => {
    fillOnly(rect(570, 1200, 400, 300), '#b9c0c7', { boil: .2 });
    for (let k = 0; k < 9; k++) stroke([[590 + k * 44, 1210], [590 + k * 44, 1490]], 3, { line: '#a6aeb6', boil: .2 });
    for (let k = 0; k < 5; k++) shape(ell(620 + k * 75, 1370, 46, 64, 20), { fill: C.plate, lw: 5 });
    stroke([[575, 1430], [965, 1430]], 7, { line: C.rack });
    for (let k = 0; k < 4; k++) shape(rr(600 + k * 92, 1230, 56, 62, 10), { fill: C.cup, lw: 5 });
    stroke([[575, 1300], [965, 1300]], 7, { line: C.rack }); } });
  shape([[540, 1500], [1000, 1500], [1020, 1545], [520, 1545]], { fill: '#d8dde2', lw: 7, shade: () => fillOnly(rect(520, 1530, 500, 20), '#b3bac1', { boil: .2 }) });
}
function kitchen(t) {
  K.room({ wall: '#eae3d6', floor: '#a9825a', floorS: '#8d6a45', tiles: [860, 1150, '#f2efe8', '#d9d3c6'] });
  // ארונות עליונים
  for (const x of [-200, 140, 600]) shape(rr(x, 380, 320, 380, 12), { fill: '#e1d7c5', lw: 7, shade: () => { fillOnly(rect(x + 250, 370, 80, 400), '#cbbfa9', { boil: .3 }); shape(rr(x + 140, 640, 40, 14, 6), { fill: P.steel, lw: 4 }); } });
  K.counter(-300, 1200, 1150, { col: C.wood, colS: C.woodS, slab: '#d8d2c6' });
  dishwasherFront(t);
  // כיור וברז פתוח
  shape(rr(170, 1150, 260, 30, 8), { fill: '#b9c0c7', lw: 6 });
  K.tube([[380, 1150], [380, 990], [330, 960], [290, 990]], 16, P.steel, '#e6eaee');
  if (t < AT.c1) for (let k = 0; k < 5; k++) { const y = 1000 + ((t * 2.2 + k / 5) % 1) * 150; dot(290, y, 9, INK); dot(290, y, 6, C.water); }
}

// ───────── בתוך המדיח ─────────
const SUMP = [630, 910], FLOOR = 1500, ARM_LO = [540, 1310], ARM_UP = [540, 770];
const SUMP_OUT = [[770, 1545], [770, 1650], [440, 1650]], LO_FEED = [[380, 1590], [380, 1570], [540, 1570], [540, 1320]], UP_FEED = [[325, 1650], [110, 1650], [110, 790], [520, 790]];
const PS = K.path(SUMP_OUT), PL = K.path(LO_FEED), PU = K.path(UP_FEED);
function mix(a, b, k) { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); }
function backdrop(t) {
  K.screenRect('#eae3d6');
  shape(rect(40, 90, 1000, 1640), { fill: C.frameS, lw: 8 });
  // תא הנירוסטה
  shape(rect(80, 220, 920, 1280), { fill: C.steel, lw: 7, shade: () => { for (let k = 0; k < 22; k++) stroke([[100 + k * 42, 230], [100 + k * 42, 1490]], 3, { line: C.steelS, boil: .2 }); fillOnly(rect(900, 220, 100, 1280), C.steelS, { boil: .3 }); } });
  // מסגרת עליונה עם שעון התוכנית
  shape(rect(40, 90, 1000, 130), { fill: C.frame, lw: 7 });
  const p = progress(t), pc = [880, 155];
  shape(ell(pc[0], pc[1], 50, 50, 30), { fill: '#2f3a3f', lw: 6, shade: () => fillOnly([[pc[0], pc[1]], ...K.arc(pc[0], pc[1], 46, 46, -Math.PI / 2, -Math.PI / 2 + p * TAU, 30)], '#7fd18a', { boil: .2 }) });
  stroke([[pc[0], pc[1]], [pc[0] + Math.cos(-Math.PI / 2 + p * TAU) * 40, pc[1] + Math.sin(-Math.PI / 2 + p * TAU) * 40]], 6, { line: '#ffffff' });
  for (let k = 0; k < 3; k++) dot(200 + k * 50, 155, 10, k === 0 && pumping(t) ? '#7fd18a' : '#9aa2ab');
  // תא המכונות מתחת לרצפה
  shape(rect(40, FLOOR, 1000, 230), { fill: '#5b6068', lw: 7 });
}
function plumbing(t) {
  K.tube(SUMP_OUT, 26, '#5d656d', '#7b838b'); K.tube(LO_FEED, 26, '#5d656d', '#7b838b'); K.tube(UP_FEED, 24, C.steelD, '#b7bec5');
  // משאבה
  shape(ell(380, 1640, 62, 58, 26), { fill: '#3b4248', lw: 7 });
  push(); translate(380, 1640); rotate(pumping(t) ? q12(t) * 16 : .2); for (let k = 0; k < 5; k++) { const a = k * TAU / 5; stroke([[0, 0], [Math.cos(a) * 40, Math.sin(a) * 40]], 7, { line: '#9aa2ab' }); } pop(); dot(380, 1640, 9, '#9aa2ab');
  if (pumping(t)) { const col = mix(C.water, C.cloudy, cloudy(t));
    for (const [pp, n, sp] of [[PS, 8, 1.1], [PL, 8, 1.4], [PU, 22, .7]]) for (let k = 0; k < n; k++) { const [x, y] = pp.at(k / n + t * sp); dot(x, y, 11, INK); dot(x, y, 7, col); } }
}
function sump(t) {
  const col = mix(C.water, C.cloudy, cloudy(t));
  // רצפה משופעת, שקע עם מים
  shape([[80, FLOOR - 30], [SUMP[0], FLOOR - 10], [SUMP[0] + 10, FLOOR + 50], [SUMP[1] - 10, FLOOR + 50], [SUMP[1], FLOOR - 10], [1000, FLOOR - 30], [1000, FLOOR], [80, FLOOR]], { fill: C.steelS, lw: 6 });
  shape([[SUMP[0] + 4, FLOOR - 18 + Math.sin(t * 3) * 3], [SUMP[1] - 4, FLOOR - 18 - Math.sin(t * 3) * 3], [SUMP[1] - 12, FLOOR + 46], [SUMP[0] + 12, FLOOR + 46]], { fill: col, lw: 5, alpha: .9 });
  // גוף חימום בשקע
  const hk = heatOn(t), hc = hk ? (q12(t) * 12 % 2 < 1 ? '#f0703c' : '#e85a30') : C.heater;
  const coil = []; for (let k = 0; k <= 7; k++) coil.push([SUMP[0] + 22 + k * 19, FLOOR + 22 + (k % 2 ? -10 : 10)]);
  if (hk) fillOnly(ell(770, FLOOR + 22, 100, 30, 20), 'rgba(255,140,60,.35)', { boil: .4 });
  stroke(coil.slice(0, 3), 20, { line: INK }); stroke(coil.slice(0, 3), 11, { line: hc }); stroke(coil.slice(5), 20, { line: INK }); stroke(coil.slice(5), 11, { line: hc });
  if (hk) for (let k = 0; k < 4; k++) K.heatWave(SUMP[0] + 30 + k * 40, FLOOR - 20, 140, t + k, { lw: 5, amp: 7 });
  // מסנן: גליל רשת עם שאריות שנתפסות
  const fx = 770;
  shape(rr(fx - 32, FLOOR - 70, 64, 120, 10), { fill: 'rgba(230,235,240,.55)', lw: 6, shade: () => { for (let k = 0; k < 6; k++) stroke([[fx - 32, FLOOR - 60 + k * 20], [fx + 32, FLOOR - 60 + k * 20]], 3, { line: C.steelD, boil: .2 });
    for (let k = 0; k < 4; k++) stroke([[fx - 24 + k * 16, FLOOR - 70], [fx - 24 + k * 16, FLOOR + 50]], 3, { line: C.steelD, boil: .2 });
    const n = Math.floor(16 * seg(t, AT.c3, AT.c4 + 3)) * (t < WI ? 1 : 0); for (let k = 0; k < n; k++) dot(fx - 22 + hash(k) * 44, FLOOR + 40 - hash(k * 3) * 50, 6, C.crumb); } });
  // חיישן עכירות: קרן אור שעוברת במים
  shape(rr(SUMP[1] - 8, FLOOR - 4, 30, 34, 6), { fill: '#2f3a3f', lw: 5 }); shape(rr(SUMP[0] - 22, FLOOR - 4, 30, 34, 6), { fill: '#2f3a3f', lw: 5 });
  const cl = cloudy(t), bc = t >= WI ? '#b8ff6a' : mix('#b8ff6a', '#6f6a55', cl);
  stroke([[SUMP[0] + 8, FLOOR + 12], [SUMP[1] - 8, FLOOR + 12]], cl > .5 && t < WI ? 4 : 8, { line: bc, boil: .3 });
  // שאריות שזורמות אל המסנן
  if (pumping(t) && t < WI) for (let k = 0; k < 8; k++) { const ph = (t * .5 + hash(k)) % 1, x = lerp(200 + hash(k * 2) * 400, fx - 30, ph), y = FLOOR - 32 + ph * 30; dot(x, y, 6, C.crumb); }
}
function jet(x, y, dx, len, t, k) {
  const pts = []; for (let j = 0; j <= 6; j++) { const u = j / 6; pts.push([x + dx * u * len + Math.sin(t * 20 + k + u * 4) * 3, y - u * len + u * u * 40]); }
  stroke(pts, 15, { line: INK, boil: .4 }); stroke(pts, 9, { line: C.jet, boil: .4 }); dot(pts[6][0], pts[6][1], 8, C.jet);
}
function arm([cx, cy], L, a, t, on, tall) {
  // זרוע מסתובבת במבט מלמעלה-קדימה; הנחירים מתיזים בזווית
  const pt = s => [cx + Math.cos(a) * L * s, cy + Math.sin(a) * L * .28 * s];
  if (on > 0) for (const sd of [-1, 1]) for (const s of [.4, .7, .97]) { const [x, y] = pt(sd * s); jet(x, y, -Math.sin(a) * sd * .35, tall * (.8 + .2 * s), t, s * 5 + sd); }
  const p0 = pt(-1), p1 = pt(1);
  K.tube([p0, p1], 26, '#d9dde1', '#ffffff', { boil: .4 });
  for (const sd of [-1, 1]) for (const s of [.4, .7, .97]) { const [x, y] = pt(sd * s); dot(x, y, 5, '#4b5259'); }
  shape(ell(cx, cy, 30, 16, 18), { fill: '#b9c0c7', lw: 6 });
}
const PLATES = [[250, '#f6f4ee'], [370, '#f6f4ee'], [490, '#f6f4ee'], [610, '#f6f4ee'], [730, '#f6f4ee'], [850, '#f6f4ee']];
function plate(x, y, i, t) {
  shape(ell(x, y, 92, 100, 36), { fill: C.plate, lw: 6, shade: () => { fillOnly(ell(x + 18, y + 10, 82, 92, 24), C.plateS, { boil: .3 }); stroke(ell(x, y, 62, 68, 24), 4, { line: C.plateR }); } });
  const f = food(t);
  if (f > .02) { // שאריות: ביצה, רוטב, אורז, שומן
    const kinds = [[C.egg, -22, -20, 26], [C.sauce, 24, 18, 20], [C.rice, -10, 30, 8], [C.fat, 30, -28, 14]];
    kinds.forEach(([c, dx, dy, r], k) => { if ((i + k) % 2 === 0 || k === 0) { const rr_ = r * (.3 + .7 * f); if (k === 2) for (let j = 0; j < 4; j++) shape(ell(x + dx + j * 12, y + dy + (j % 2) * 6, 7 * f + 2, 4 * f + 1.5, 8), { fill: c, lw: 3 }); else shape(ell(x + dx, y + dy, rr_, rr_ * .8, 14), { fill: c, lw: 4 }); } });
  }
  const lo = leftover(t); if (lo > 0 && (i === 1 || i === 4)) shape(ell(x + 20, y - 18, 20 * lo, 14 * lo, 14), { fill: '#a88a5e', lw: 4 });
}
function racks(t) {
  // סל עליון עם כוסות הפוכות
  for (let k = 0; k < 7; k++) { const x = 170 + k * 120; shape([[x - 42, 690], [x + 42, 690], [x + 34, 590], [x - 34, 590]], { fill: C.cup, lw: 6, shade: () => fillOnly(rect(x + 14, 580, 40, 120), C.cupS, { boil: .3 }) }); }
  stroke([[100, 700], [980, 700]], 9, { line: C.rack }); for (let k = 0; k < 16; k++) stroke([[110 + k * 57, 700], [110 + k * 57, 670]], 5, { line: C.rack });
  // סל תחתון עם צלחות
  PLATES.forEach(([x], i) => plate(x, 1080, i, t));
  stroke([[100, 1190], [980, 1190]], 9, { line: C.rack }); for (let k = 0; k < 16; k++) stroke([[110 + k * 57, 1190], [110 + k * 57, 1150]], 5, { line: C.rack });
  // מגש הטבלית
  shape(rr(140, 860, 100, 60, 8), { fill: '#e5e7e9', lw: 6, shade: () => { if (!tabOpen(t) || t < AT.c5 + 1) { const a = 1 - seg(t, AT.c5 + .2, AT.c5 + 1) * (t < WI ? 1 : 0); shape(rr(160, 868, 60, 44, 8), { fill: C.tabW, lw: 4, alpha: a, shade: () => { fillOnly(rect(150, 892, 80, 30), C.tab, { boil: .2 }); dot(190, 892, 8, '#e8503c'); } }); } } });
  if (tabOpen(t)) { shape([[140, 920], [240, 920], [250, 960], [150, 960]], { fill: '#d5d8db', lw: 5 });
    for (let k = 0; k < 14; k++) { const ph = (t * .6 + hash(k)) % 1, x = 190 + Math.sin(k + ph * 5) * 30 + ph * 60, y = 930 + ph * 520; dot(x, y, 6, C.tab); } }
}
function enzymes(t) {
  if (t < AT.c5 || (t >= WI && t < AT.c6) || t > AT.c6 + 2.2) return;
  const wi = t >= WI;
  for (let k = 0; k < 10; k++) { const i = k % 6, [px] = PLATES[i], tgt = [px - 22 + (k > 5 ? 46 : 0), 1060 + (k > 5 ? 38 : -20)];
    const start = [px + (hash(k) - .5) * 300, 1250 + hash(k * 3) * 100];
    const u = eo(seg(t, AT.c5 + .3 + k * .1, AT.c5 + 1.6 + k * .1));
    let x = lerp(start[0], tgt[0], u), y = lerp(start[1], tgt[1], u);
    if (wi) { const qx = PLATES[2 + k % 4][0]; x = qx + Math.sin(t * 1.3 + k * 2) * 60; y = 1060 + Math.cos(t * 1.1 + k) * 50; }
    const mo = .5 + .5 * Math.sin(q12(t) * 18 + k), sc = 1, a = wi ? Math.sin(t * 2 + k) : 0;
    push(); translate(x, y); rotate(a); scale(sc);
    shape([[0, 0], ...K.arc(0, 0, 22, 22, .5 * mo + .1, TAU - .5 * mo - .1, 18)], { fill: C.enz, lw: 5, shade: () => fillOnly(ell(6, 8, 16, 14, 12), C.enzS, { boil: .3 }) });
    dot(-4, -10, 4); pop();
  }
}
function droplets(t) {
  if (!pumping(t)) return;
  for (let k = 0; k < 24; k++) { const ph = (t * .9 + hash(k)) % 1, x = 140 + hash(k * 7) * 820, y = lerp(1200, FLOOR - 30, ph); dot(x, y, 8, INK); dot(x, y, 5, C.jet); }
  for (let k = 0; k < 14; k++) { const ph = (t * .9 + hash(k + 50)) % 1, x = 140 + hash(k * 5.1) * 820, y = lerp(710, 1000, ph); dot(x, y, 8, INK); dot(x, y, 5, C.jet); }
}
function inside(t) {
  backdrop(t); plumbing(t);
  const on = armSpeed(t);
  arm(ARM_UP, 330, armAng(t, 1.15) + 1, t, on, 120);
  racks(t);
  sump(t);
  arm(ARM_LO, 400, armAng(t), t, on, 230);
  droplets(t);
  enzymes(t);
  if (t >= AT.c2 + 1.5 && t < AT.c3) K.tag('‎50–70°', 770, 1330, { size: 46, bg: '#ffd9c8', fill: INK });
}

// ───────── מצלמה ─────────
const WIDE = [540, 930, .93];
const SH = [...K.introShots([560, 1120, 1.02], [480, 1190, 1.38], [770, 1365]),
  [PT.sw, WIDE, [540, 920, .96]],
  [AT.c2 - .2, [565, 1320, 1.35], [565, 1310, 1.4]],
  [AT.g2 - .1, [320, 1340, 2.3], [320, 1340, 2.34]],
  [AT.c3, [540, 1150, 1.15], [540, 1140, 1.2]],
  [AT.c3 + 2.9, [650, 1250, 2.2], [650, 1240, 2.25]],
  [AT.c4, WIDE, [540, 940, .97]],
  [AT.c4 + 1.5, [760, 1440, 2.2], [760, 1440, 2.25]],
  [AT.c4 + 3.6, WIDE, [540, 940, .96]],
  [AT.g3 - .1, [320, 1340, 2.3], [320, 1340, 2.34]],
  [AT.c5 - .1, [400, 1010, 1.7], [420, 1010, 1.75]],
  [AT.g4 - .1, [240, 1040, 2.3], [240, 1040, 2.34]],
  [AT.c6, WIDE, [540, 930, .98]],
  [AT.c6 + 2.1, [770, 1420, 2.0], [770, 1420, 2.05]],
  [AT.c6 + 3.8, [820, 330, 2.2], [820, 330, 2.25]],
  [AT.c6 + 5.4, [420, 1060, 1.6], [420, 1060, 1.64]],
  [AT.g5 - .05, [240, 1040, 2.4], [240, 1040, 2.44]],
  [AT.c7 - .6, [250, 1060, 1.9], [250, 1060, 2.0]]];
K.shake(AT.g5, .35, 12);

function cast(t) {
  if (t < AT.c5 - .1) return { c: [230, FLOOR - 25, .4, 1], g: [340, FLOOR - 22, .4, 1] };
  return { c: [170, 1190, .36, 1], g: [270, 1190, .36, -1] };
}

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    kitchen(t);
    K.CUBE(190, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.3] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35), g1 = t < AT.c1 - .15;
    if (g1) { const q = q12(t), hx = 410 + 150 * .9, hy = 1560 + (-500 + Math.sin(q * 9) * 6) * .9; plateProp(hx + 10, hy - 40, .8, .2, 1, t); }
    K.GUY(410, 1560, .9, g1 ? 1 : -1, t, { mood: sc ? 'surprised' : g1 ? 'proud' : 'neutral', look: sc ? [.9, -.2] : g1 ? [.5, -.3] : [.6, -.3] });
    K.portalAt(770, 1365, t, 125);
  } else {
    inside(t);
    const { c, g } = cast(t), wi = t >= WI, sur = t >= AT.g5 - .1 && t < AT.c7;
    K.CUBE(c[0], c[1], c[2], c[3], t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [.5, -.4] });
    if (wi && t < AT.c6) { const q = q12(t), hx = g[0] + 150 * g[2] * g[3], hy = g[1] + (-500 + Math.sin(q * 9) * 6) * g[2]; plateProp(hx + 4 * g[3], hy - 26, .45, .2, 1, t); }
    K.GUY(g[0], g[1], g[2], g[3], t, { mood: sur ? 'surprised' : t >= AT.c7 ? 'calm' : wi && t < AT.c6 ? 'proud' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.5] });
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'hiss', dur: 3.4, v: .14 },
  { t: AT.c2 + .3, type: 'bubbles', dur: 2.5, rate: 4, v: .2 },
  { t: AT.c2 + 1.5, type: 'hum', dur: 3, f: 60, v: .22 },
  { t: AT.c2 + 4.5, type: 'hum', dur: WI - AT.c2 - 4.6, f: 90, v: .22 },
  { t: AT.c3 + .3, type: 'hiss', dur: 6, v: .22 },
  { t: AT.c4 + 1.6, type: 'drip', v: .4 },
  { t: AT.c5 + .3, type: 'pop', v: .5 },
  { t: AT.c5 + 1.5, type: 'tick', v: .35 }, { t: AT.c5 + 2.1, type: 'tick', v: .35 }, { t: AT.c5 + 2.7, type: 'tick', v: .35 },
  { t: AT.c6, type: 'hiss', dur: 3.8, v: .2 },
  { t: AT.c6 + 2.6, type: 'sweep', dur: 1.4, f0: 300, f1: 1400, v: .25 },
  { t: AT.c6 + 4.1, type: 'beep', v: .3 }, { t: AT.c6 + 4.35, type: 'beep', v: .3 },
]);
