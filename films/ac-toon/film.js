// מזגן: "אם מכוונים ל־16 מעלות, החדר מתקרר מהר יותר". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, quad, dot, seg, eo, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { wall: '#e3d5bd', wallS: '#d2c2a5', floor: '#9b7350', floorS: '#7e5a3b', plast: '#f3f3ef', plastS: '#d6d8d3', inner: '#e2e5e3', innerS: '#cdd2d0',
  alu: '#cdd5db', aluS: '#a8b3bb', fan: '#7d868e', fanS: '#646c73', tray: '#9aa3aa', trayS: '#7f8890', comp: '#2f2c2a', compS: '#1f1d1c',
  case: '#e9e8e1', caseS: '#c9c8bf', plaster: '#cdbfa6', plasterS: '#b8a88c', pave: '#b4a48c', paveS: '#9a8a72',
  liq: '#4f9fd6', gas: '#cfe9f7', hot: '#e8603a', warm: '#e8a33c', cold: '#a9d8ee', water: '#7fb6d6', sofa: '#5f7f8f', sofaS: '#4b6876', lcd: '#203028', lcdOn: '#8af0a8', bolt: '#ffd23c' };
const WINTER = AT.c6 + 5.0;                    // "ובחורף": הזרימה מתהפכת
const winter = t => t >= WINTER + .25;

// ───────── הסלון (פתיחה) ─────────
const gl = (pts, a = .8, w = 5) => stroke(pts, w, { line: '#ffffff', boil: .1, alpha: a });
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }
// a real wall-mounted split unit (~ 90 x 30 cm): glossy front panel, intake grille on top, side depth,
// the outlet with its swing louvre and the vertical vanes behind it, a display, the refrigerant pipes going into the wall
const AC = [580, 610, 400, 140];
function acFront(t, on) {
  const [x, y, w, h] = AC;
  // pipe cover and drain hose going down the wall at the left
  shape(rr(x + 20, y + h - 10, 34, 330, 8), { fill: '#f1f1ec', lw: 6, shade: () => fillOnly(rect(x + 42, y + h - 10, 12, 330), '#d3d4cf', { boil: 0 }) });
  // side depth (right): it is seen a little from the left
  shape([[x + w, y + 6], [x + w + 22, y + 18], [x + w + 22, y + h - 4], [x + w, y + h]], { fill: '#cfd2d4', lw: 6 });
  shape(rr(x, y, w, h, 26), { fill: '#fbfbf8', lw: 8, shade: () => {
    fillOnly(rect(x, y + h - 52, w, 60), '#dfe1e0', { boil: 0 });
    for (let k = 0; k < 26; k++) stroke([[x + 24 + k * 14, y + 6], [x + 30 + k * 14, y + 22]], 3, { line: '#b7bcbf', boil: 0 });   // top intake grille
    stroke([[x + 10, y + 30], [x + w - 10, y + 30]], 3, { line: '#d7dad9', boil: 0 });                                         // panel seam
    gl([[x + 30, y + 44], [x + w * .55, y + 44]], .9, 6); gl([[x + 30, y + 56], [x + w * .3, y + 56]], .6, 3); } });
  // outlet: dark mouth, vertical vanes inside, the louvre flap swung open
  shape(rr(x + 20, y + h - 40, w - 40, 30, 12), { fill: '#2b2f33', lw: 5, shade: () => { for (let k = 0; k < 14; k++) stroke([[x + 40 + k * 25, y + h - 38], [x + 36 + k * 25, y + h - 12]], 3, { line: '#5a6066', boil: 0 }); } });
  shape([[x + 24, y + h - 12], [x + w - 24, y + h - 12], [x + w - 30, y + h + 14], [x + 30, y + h + 14]], { fill: '#eef0ef', lw: 5, shade: () => gl([[x + 40, y + h - 6], [x + w - 40, y + h - 6]], .8, 2) });
  // display: LCD digits, a status LED, a small logo plate
  shape(rr(x + w - 104, y + 62, 64, 36, 8), { fill: '#1c2724', lw: 4, shade: () => fillOnly(rect(x + w - 100, y + 64, 56, 8), '#ffffff', { boil: 0, alpha: .15 }) });
  if (on) { K.text('16', x + w - 72, y + 81, { font: '800 26px Heebo', fill: C.lcdOn }); glowAt(x + w - 72, y + 80, 50, 'rgba(120,255,160,1)', .25); }
  dot(x + w - 124, y + 80, 6, on ? '#3fe07a' : '#7a7a7a');
  shape(rr(x + 24, y + 70, 70, 16, 5), { fill: '#d8dcdf', lw: 3 });
  if (on) for (let k = 0; k < 5; k++) { const ph = (t * .6 + k * .2) % 1, xx = x + 50 + k * 74, yy = y + h + 20 + ph * 220;
    stroke(quad([xx, yy], [xx - 30, yy + 40], [xx - 10 - ph * 40, yy + 90]), 6, { line: C.cold, boil: .5, alpha: 1 - ph }); }
}
function windowSun(x, y, w, h, t) {
  shape(rr(x - 16, y - 16, w + 32, h + 32, 8), { fill: '#f4efe4', lw: 7 });
  shape(rect(x, y, w, h), { fill: '#a9d6ee', lw: 6, shade: () => {
    K.bands(['#a9d6ee', '#bfe0ef', '#e7e8c8', '#f3dd9c'], y, y + h, x, x + w);
    shape(ell(x + w * .72, y + h * .3, 50, 50, 24), { fill: '#ffd85a', lw: 5 });
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + t * .3; stroke([[x + w * .72 + Math.cos(a) * 66, y + h * .3 + Math.sin(a) * 66], [x + w * .72 + Math.cos(a) * 86, y + h * .3 + Math.sin(a) * 86]], 5, { line: '#e8b23a' }); }
    fillOnly(rect(x, y + h * .78, w, h * .22), '#8fae6a', { boil: .3 });
    for (let k = 0; k < 3; k++) K.heatWave(x + 60 + k * 90, y + h * .76, 120, t + k, { col: '#f0b46a', lw: 4, amp: 7 }); } });
  stroke([[x + w / 2, y], [x + w / 2, y + h]], 7); stroke([[x, y + h / 2], [x + w, y + h / 2]], 7);
  for (const sx of [-1, 1]) { const cx = sx < 0 ? x - 40 : x + w + 40; shape(K.spline([[cx - 34, y - 40], [cx + 34, y - 40], [cx + 44, y + h + 50], [cx - 44, y + h + 50]], true, 4), { fill: '#c8674a', lw: 6, shade: () => fillOnly(rect(cx + 6, y - 50, 50, h + 120), '#a9543b', { boil: .3 }) }); }
  stroke([[x - 100, y - 44], [x + w + 100, y - 44]], 10, { line: '#6b4a32' });
}
function sofa(x0, x1, y) {
  shape(rr(x0, y - 300, x1 - x0, 200, 40), { fill: C.sofa, lw: 7, shade: () => fillOnly(rect(x0, y - 140, x1 - x0, 50), C.sofaS, { boil: .3 }) });
  shape(rr(x0 - 20, y - 160, x1 - x0 + 40, 110, 30), { fill: C.sofa, lw: 7, shade: () => fillOnly(rect(x0 - 20, y - 80, x1 - x0 + 40, 40), C.sofaS, { boil: .3 }) });
  for (const xx of [x0 + 20, x1 - 40]) shape(rect(xx, y - 52, 22, 52), { fill: '#4a3424', lw: 5 });
  shape(rr(x0 + 70, y - 250, 120, 100, 26), { fill: '#e0b24a', lw: 6 });
}
function livingRoom(t) {
  K.room({ wall: C.wall, wallS: C.wallS, floor: C.floor, floorS: C.floorS });
  windowSun(650, 900, 300, 320, t);
  sofa(620, 1080, 1560);
  // עציץ
  shape([[30, 1560], [120, 1560], [130, 1440], [20, 1440]], { fill: '#b4643c', lw: 6 });
  for (let k = 0; k < 5; k++) { const a = -2.4 + k * .4; shape(ell(75 + Math.cos(a) * 70, 1420 + Math.sin(a) * 90, 22, 60, 14, a + Math.PI / 2), { fill: '#5b8a4a', lw: 5 }); }
  acFront(t, t > AT.g1 + 2.2);
}
function remote(x, y, t) {
  push(); translate(x, y); rotate(-.35);
  shape(rr(-20, -70, 40, 110, 12), { fill: '#e8e8e4', lw: 5, shade: () => fillOnly(rect(8, -80, 20, 130), '#c8c9c4', { boil: .3 }) });
  shape(rr(-13, -60, 26, 22, 4), { fill: C.lcd, lw: 3 });
  if (t > AT.g1 + 2.2) K.text('16', 0, -49, { font: '800 15px Heebo', fill: C.lcdOn });
  for (const [a, b] of [[-6, -20], [6, -20], [-6, -6], [6, -6]]) dot(a, b, 4, '#7a7d80');
  dot(0, 14, 7, '#d24a3a'); pop();
}

// ───────── בפנים: היחידה הפנימית, הקיר, היחידה החיצונית ─────────
const EVAP = K.snake(100, 280, 380, 135, 9);                 // מתחיל [100,280], נגמר [480,415]
const CONDr = K.snake(980, 1120, 60, 320, 7, true).reverse(); // מלמטה [1040,1440] למעלה [980,1120]
const LOOP = [...EVAP, [540, 415], [690, 415], [690, 1430], [795, 1430], [925, 1490], [1040, 1490], ...CONDr, [980, 1105], [730, 1105], [730, 240], [100, 240], [100, 280]];
const LP = K.path(LOOP);
const uOf = pt => { const i = LOOP.findIndex(p => p[0] === pt[0] && p[1] === pt[1]); return LP.L[i] / LP.len; };
const U = { evapEnd: uOf(EVAP.at(-1)), comp0: uOf([795, 1430]), comp1: uOf([925, 1490]), cond0: uOf(CONDr[0]), cond1: uOf(CONDr.at(-1)), valve: (LP.L[LOOP.findIndex(p => p[0] === 730 && p[1] === 1105)] + 110) / LP.len };
// מצב הנוזל בכל נקודה. בקיץ: מתאדה בפנים, מתעבה בחוץ. בחורף להפך.
function state(u, w) {
  if (!w) {
    if (u < U.evapEnd) { const k = u / U.evapEnd; return [k > .55 ? C.gas : C.liq, k > .55 ? 7 : 10]; }
    if (u < U.comp1) return [C.gas, 7];
    if (u < U.cond0) return [C.hot, 8];
    if (u < U.cond1) { const k = (u - U.cond0) / (U.cond1 - U.cond0); return [k < .5 ? C.hot : C.warm, k < .5 ? 8 : 10]; }
    if (u < U.valve) return [C.warm, 10];
    return [C.liq, 10];
  }
  if (u < U.evapEnd) { const k = u / U.evapEnd; return [k > .5 ? C.hot : C.warm, k > .5 ? 8 : 10]; }
  if (u < U.comp1) return [C.hot, 8];
  if (u < U.cond0) return [C.gas, 7];
  if (u < U.cond1) { const k = (u - U.cond0) / (U.cond1 - U.cond0); return [k < .5 ? C.gas : C.liq, k < .5 ? 7 : 10]; }
  if (u < U.valve) return [C.liq, 10];
  return [C.warm, 10];
}
function backdrop(t) {
  const w = winter(t);
  K.screenRect(C.wall);
  // החוץ: שמיים, שמש, מדרכה
  K.bands(w ? ['#8e9ba8', '#9eabb7', '#afbac4', '#c3cbd2'] : ['#9fd3ee', '#b5dcef', '#d3e6e6', '#f1e2b4'], -600, 1560, 630, 2400);
  if (!w) {
    shape(ell(1010, 640, 62, 62, 26), { fill: '#ffd85a', lw: 6 });
    for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + t * .25; stroke([[1010 + Math.cos(a) * 80, 640 + Math.sin(a) * 80], [1010 + Math.cos(a) * 104, 640 + Math.sin(a) * 104]], 6, { line: '#e8b23a' }); }
    K.tag('‎40°', 860, 640, { size: 46, bg: '#ffd9c8', fill: INK });
  } else {
    for (const [x, y, s] of [[880, 620, 1], [1120, 720, .8]]) { const pts = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = 100 * s * (1 + .16 * Math.cos(a * 6)); pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r * .5]); }
      shape(K.spline(pts, true, 5), { fill: '#eef1f4', lw: 6, shade: () => fillOnly(ell(x + 20, y + 40 * s, 110 * s, 30 * s, 20), '#d2d9df', { boil: .3 }) }); }
    for (let k = 0; k < 70; k++) { const x = 640 + hash(k * 3.3) * 700 + Math.sin(t * 2 + k) * 14, y = -300 + ((hash(k * 7.1) * 1900 + t * 140) % 1860); dot(x, y, 8 + hash(k) * 5, INK); dot(x, y, 6 + hash(k) * 5, '#ffffff'); }
  }
  fillOnly(rect(630, 1560, 1800, 800), C.pave, { boil: 0 }); stroke([[630, 1560], [2400, 1560]], 6);
  for (let k = 0; k < 6; k++) stroke([[700 + k * 180, 1560], [660 + k * 180, 2000]], 4, { line: C.paveS, boil: .3 });
  // החדר: רצפה, פנל
  fillOnly(rect(-800, 1560, 1360, 800), C.floor, { boil: 0 });
  for (let k = 0; k < 6; k++) stroke([[-800, 1600 + k * k * 14 + k * 30], [560, 1600 + k * k * 14 + k * 30]], 4, { line: C.floorS, boil: .4 });
  fillOnly(rect(-800, 1500, 1360, 60), '#f7f4ec', { boil: 0 }); stroke([[-800, 1500], [560, 1500]], 6); stroke([[-800, 1560], [560, 1560]], 6);
  // תמונה על הקיר ועציץ
  shape(rr(140, 1000, 220, 160, 6), { fill: '#7a5a3e', lw: 7, shade: () => {} });
  shape(rect(160, 1020, 180, 120), { fill: '#bcd9c9', lw: 5, shade: () => { fillOnly([[160, 1140], [230, 1060], [290, 1110], [340, 1070], [340, 1140]], '#6f9a6a', { boil: .3 }); dot(300, 1050, 14, '#f2d36a'); } });
  // הקיר החיצוני של הבית, בחתך
  shape(rect(560, -600, 70, 2200), { fill: C.plaster, lw: 7, shade: () => { for (let k = 0; k < 60; k++) dot(570 + hash(k) * 50, -560 + k * 36, 4 + hash(k * 2) * 4, C.plasterS); } });
}
function indoorUnit(t, o) {
  // גוף היחידה הפנימית, פתוח בחתך
  shape(rr(40, 190, 520, 755, 30), { fill: C.inner, lw: 9, shade: () => fillOnly(rect(470, 180, 100, 760), C.innerS, { boil: .3 }) });
  for (let k = 0; k < 12; k++) stroke([[70 + k * 38, 198], [90 + k * 38, 222]], 5, { line: '#9aa0a4' });     // סורג יניקה
  // מאייד: צלעות אלומיניום וסליל נחושת
  shape(rect(86, 262, 410, 172), { fill: C.alu, lw: 7, shade: () => { for (let k = 0; k < 40; k++) stroke([[92 + k * 10.3, 264], [92 + k * 10.3, 432]], 2, { line: C.aluS, boil: .2 }); gl([[92, 270], [490, 270]], .7, 4); } });
  // the dust filter above the coil: a fine blue mesh in a frame
  shape(rect(80, 232, 420, 22), { fill: '#7fb8e0', lw: 5, shade: () => { for (let k = 0; k < 42; k++) stroke([[84 + k * 10, 234], [90 + k * 10, 252]], 1.5, { line: '#4f8fc0', boil: 0 }); } });
  // the wall mounting plate behind, with its screws
  for (const y of [300, 700]) { shape(ell(28, y, 10, 10, 10), { fill: '#b8bec4', lw: 3 }); stroke([[22, y], [34, y]], 2); }
  gl([[56, 214], [56, 920]], .8, 6);
}
function fanBarrel(t, on, x, y, w, h) {
  shape(rr(x, y, w, h, h / 2), { fill: C.fan, lw: 7, shade: () => {
    for (let k = 0; k < 9; k++) { const a = ((k / 9 + t * (on ? 1.6 : .05)) % 1) * Math.PI, yy = y + h / 2 - Math.cos(a) * h / 2;
      stroke([[x, yy], [x + w, yy]], 5, { line: C.fanS, boil: .2 }); }
    fillOnly(rect(x, y, w, h * .22), '#98a0a7', { boil: .2 }); } });
}
function outdoorUnit(t, o) {
  shape(rr(760, 1080, 320, 440, 16), { fill: C.case, lw: 9, shade: () => fillOnly(rect(1000, 1070, 90, 460), C.caseS, { boil: .3 }) });
  shape(rect(750, 1062, 340, 20), { fill: C.caseS, lw: 6 });                                  // מכסה (עליו עומדים)
  for (const x of [790, 1030]) shape(rect(x, 1520, 22, 40), { fill: '#6a6e72', lw: 5 });
  gl([[772, 1096], [772, 1500]], .8, 6);
  // rating label and service valves with brass caps
  shape(rr(1005, 1470, 60, 34, 4), { fill: '#f6f6f2', lw: 4, shade: () => { for (let k = 0; k < 3; k++) stroke([[1011, 1478 + k * 8], [1059, 1478 + k * 8]], 2, { line: '#9aa0a6', boil: 0 }); } });
  // צלעות המעבה
  shape(rect(965, 1110, 90, 345), { fill: C.alu, lw: 6, shade: () => { for (let k = 0; k < 34; k++) stroke([[966, 1114 + k * 10], [1054, 1114 + k * 10]], 2, { line: C.aluS, boil: .2 }); } });
}
function outdoorFan(t, on) {
  const x = 870, y = 1250, R = 88;
  shape(ell(x, y, R + 14, R + 14, 40), { fill: '#5f666c', lw: 7 });
  push(); translate(x, y); rotate(on ? t * 14 : .4);
  for (let k = 0; k < 3; k++) { push(); rotate(k * TAU / 3); shape(K.spline([[0, -8], [R * .5, -30], [R * .95, -14], [R * .9, 18], [R * .4, 16], [0, 8]], true, 4), { fill: '#d9dcdf', lw: 5 }); pop(); }
  pop(); shape(ell(x, y, 18, 18, 16), { fill: '#3a3f44', lw: 5 });
  for (const r of [34, 58, 82]) stroke(K.arc(x, y, r, r, 0, TAU, 36), 3, { line: '#2b2f33', boil: 0, alpha: .8 });
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; stroke([[x + Math.cos(a) * 20, y + Math.sin(a) * 20], [x + Math.cos(a) * (R + 12), y + Math.sin(a) * (R + 12)]], 3, { line: '#2b2f33', boil: 0, alpha: .8 }); }
  gl(K.arc(x, y, R + 6, R + 6, 3.5, 4.6, 10), .6, 4);
}
function compressor(t, hl) {
  const pump = hl ? 1 + .05 * Math.sin(q12(t) * 18) : 1;
  push(); translate(860, 1500); scale(pump, 1 / pump);
  shape(rr(-65, -142, 130, 145, 55), { fill: C.comp, lw: 8, shade: () => { fillOnly(ell(-24, -112, 22, 14, 12), '#6a645e', { boil: .3 }); stroke([[-65, -70], [65, -70]], 4, { line: '#555049', boil: 0 }); gl([[-50, -110], [-50, -20]], .4, 6); } });
  shape(rr(20, -60, 40, 34, 6), { fill: '#3f3b38', lw: 4 });    // terminal box
  pop();
  // the accumulator beside it
  shape(rr(918, 1380, 34, 110, 14), { fill: '#3a3634', lw: 5, shade: () => gl([[926, 1392], [926, 1476]], .4, 4) }); shape(rect(780, 1494, 160, 20), { fill: '#55595d', lw: 6 });
}
function revValve(t) {
  const w = winter(t) ? 1 : 0, p = eo(seg(t, WINTER, WINTER + .25));
  shape(rr(958, 1474, 62, 32, 12), { fill: P.brass, lw: 6, shade: () => fillOnly(rect(958, 1494, 62, 14), P.brassS, { boil: .3 }) });
  shape(rect(966 + 30 * (w ? p : 0), 1468, 16, 44), { fill: P.brassS, lw: 4 });
}
function expValve() {
  shape([[716, 960], [744, 960], [740, 980], [734, 1000], [734, 1020], [740, 1040], [744, 1060], [716, 1060], [720, 1040], [726, 1020], [726, 1000], [720, 980]], { fill: P.brass, lw: 6 });
}
function dots(t, list) { for (const [x, y, col, r] of list) shape(ell(x, y, r, r, 12), { fill: col, lw: 4 }); }

let flowPh = 0;
function inside(t, o) {
  backdrop(t);
  indoorUnit(t, o);
  outdoorUnit(t, o);
  const w = winter(t);
  // צנרת: סליל המאייד והקווים מנחושת
  K.tube(LOOP, 16, P.copper, '#e0a37c');
  K.tube(EVAP, 18, P.copper, '#e0a37c');
  K.tube(CONDr, 18, P.copper, '#e0a37c');
  expValve();
  // צינור הניקוז מהמגש החוצה
  K.tube([[520, 762], [600, 762], [646, 788], [652, 840]], 12, '#dcdcd4', '#ffffff');
  // אוויר החדר עובר דרך היחידה הפנימית (חם למעלה, קר למטה)
  const air = [];
  for (let k = 0; k < 16; k++) { const ph = (t * .16 + k / 16 + hash(k * 3.7) * .06) % 1, x0 = 110 + (k % 8) * 52 + Math.sin(ph * 8 + k) * 10;
    const y = lerp(90, 1060, ph), x = y > 945 ? x0 - (y - 945) * .9 : x0;
    const warmK = w ? seg(y, 300, 440) : 1 - seg(y, 300, 440);
    air.push([x, y, warmK > .5 ? (w ? C.hot : C.warm) : C.cold, 9 * (y > 945 ? 1 - seg(y, 945, 1060) : 1) + .01]); }
  dots(t, air);
  // חום מהאוויר אל הסליל (קיץ) או מהסליל אל האוויר (חורף)
  if (o.hCoil) for (let k = 0; k < 8; k++) { const ph = (t * .5 + k / 8) % 1, sx = 130 + k * 48, a = w ? [sx, 360] : [sx + 20, 230], b = w ? [sx + 20, 520] : [sx, 350];
    shape(ell(lerp(a[0], b[0], ph), lerp(a[1], b[1], ph), 10 * (1 - ph * .4), 10 * (1 - ph * .4), 12), { fill: C.hot, lw: 4 }); }
  fanBarrel(t, true, 90, 790, 400, 92);
  // רפפות היציאה
  for (let k = 0; k < 2; k++) { push(); translate(290, 905 + k * 22); rotate(.2); shape(rect(-180, -5, 360, 10), { fill: C.plastS, lw: 4 }); pop(); }
  // צג
  shape(rr(488, 896, 58, 32, 8), { fill: C.lcd, lw: 4 }); K.text('16', 517, 913, { font: '800 22px Heebo', fill: C.lcdOn });
  // מגש הטפטוף
  shape(rect(66, 745, 458, 34), { fill: C.tray, lw: 7, shade: () => fillOnly(rect(66, 745, 458, 10), C.water, { boil: .3 }) });
  // טיפות שמתעבות על הסליל ונופלות למגש
  if (!w) for (let k = 0; k < 6; k++) { const per = 1.6, ph = ((t + hash(k * 5.1) * per) % per) / per, x = 120 + k * 72;
    if (ph < .55) { const r = 4 + ph * 12; shape(K.spline([[x, 432], [x + r * .8, 432 + r * 1.4], [x, 432 + r * 2.2], [x - r * .8, 432 + r * 1.4]]), { fill: C.water, lw: 4 }); }
    else { const f = (ph - .55) / .45, y = 440 + f * f * 305; if (!(k === 3 && t > AT.g2 - 1.5 && t < AT.c3)) shape(K.spline([[x, y - 12], [x + 8, y + 4], [x, y + 11], [x - 8, y + 4]]), { fill: C.water, lw: 4 }); } }
  // טפטוף בחוץ
  if (!w) for (let k = 0; k < 3; k++) { const ph = (t * .7 + k / 3) % 1, y = 850 + ph * ph * 715; shape(K.spline([[652, y - 12], [660, y + 4], [652, y + 11], [644, y + 4]]), { fill: C.water, lw: 4 }); }
  if (!w) shape(ell(652, 1566, 46, 10, 20), { fill: C.water, lw: 4 });
  // היחידה החיצונית
  compressor(t, o.hl === 'comp');
  revValve(t);
  outdoorFan(t, true);
  // הנוזל זורם במעגל
  flowPh = t < WINTER ? t * .045 : WINTER * .045 - (t - WINTER) * .045;
  for (let k = 0; k < 84; k++) { const u = ((k / 84 + flowPh) % 1 + 1) % 1; if (u > U.comp0 && u < U.comp1) continue;
    const [col, r] = state(u, w), [x, y] = LP.at(u); dot(x, y, r + 3, INK); dot(x, y, r, col); }
  // אוויר החוץ דרך המעבה: בקיץ יוצא חם, בחורף נותן חום לסליל
  const out = [];
  for (let k = 0; k < 12; k++) { const ph = (t * .45 + k / 12 + hash(k * 2.3) * .1) % 1, y = 1130 + (k % 6) * 60 + Math.sin(ph * 7 + k) * 10;
    if (!w) out.push([lerp(960, 1300, ph), y, ph > .25 ? C.hot : C.warm, 10 * (1 - ph * .5)]);
    else out.push([lerp(1300, 990, ph), y, C.warm, 10 * (.5 + ph * .5)]); }
  dots(t, out);
  if (!w && o.hOut) for (let k = 0; k < 3; k++) K.heatWave(1120 + k * 50, 1460 - k * 40, 200, t + k);
  // חשמל: כבל מהשקע אל היחידה
  K.tube([[520, 1470], [520, 950]], 8, '#f4f4f0');
  shape(rr(495, 1440, 50, 64, 8), { fill: '#f4f4f0', lw: 5 }); dot(512, 1470, 4); dot(528, 1470, 4);
  if (o.power) for (let k = 0; k < 4; k++) { const ph = (t * o.power + k / 4) % 1, y = lerp(1450, 960, ph);
    shape([[520, y - 22], [508, y + 2], [520, y], [514, y + 24], [534, y - 4], [522, y - 2]], { fill: C.bolt, lw: 4 }); }
}
// מדחום החדר: יורד באותו קצב עד היעד
const T0 = 28, RATE = .9;
const roomT = t => t < AT.g3 + .3 ? T0 : Math.max(16, T0 - (t - AT.g3 - .3) / RATE);
function roomThermo(t) {
  const T = roomT(t), f = (T - 14) / 16;
  K.thermo(470, 1340, `‎${Math.round(T)}°`, f, { s: .62, hot: T > 24 ? P.heat : P.water });
  // סימון של "נעים" (24)
  const y24 = 1340 - .62 * (30 + 210 * ((24 - 14) / 16));
  stroke([[440, y24], [500, y24]], 6, { line: '#3e9a5a' });
}

// ───────── מצלמה ─────────
const WIDE = [560, 640, .72];
const SH = [...K.introShots([560, 1010, .92], [470, 1060, 1.12], [780, 680]),
  [PT.sw, WIDE, [560, 640, .73]],
  [AT.c2 + 2.2, [290, 500, 1.1], [300, 505, 1.12]],
  [AT.g2 - 1.3, [330, 634, 1.6], [330, 634, 1.64]],
  [AT.c3, [380, 520, 1.2], [415, 540, 1.2]],
  [AT.c4, [900, 1080, 1.0], [900, 1075, 1.04]],
  [AT.g3 - .3, [300, 1200, 1.15], [300, 1200, 1.2]],
  [AT.g4 - .15, [330, 1250, 1.45], [330, 1250, 1.5]],
  [AT.c6 - .6, [560, 665, .72], [560, 665, .725]]];
K.shake(AT.g2 - .36, .25, 8);

function cast(t) {
  if (t < AT.c4) return { c: [180, 745, .42], g: [360, 745, .4, -1] };
  if (t < AT.g3 - .3) return { c: [830, 1062, .42], g: [975, 1062, .42, -1] };
  return { c: [150, 1560, .55], g: [350, 1560, .55, -1] };
}

// טיפה שמתעבה מעל הראש של הבחור ונופלת עליו
function headDrop(t) {
  const dt = t - (AT.g2 - 1.1);
  if (dt > 0 && dt < .7) { const r = 4 + dt / .7 * 10; shape(K.spline([[362, 432], [362 + r * .8, 432 + r * 1.4], [362, 432 + r * 2.2], [362 - r * .8, 432 + r * 1.4]]), { fill: C.water, lw: 4 }); }
  const d2 = dt - .7;
  if (d2 >= 0 && d2 < .12) { const y = 446 + 3000 * d2 * d2 / 2; shape(K.spline([[362, y - 14], [372, y + 4], [362, y + 13], [352, y + 4]]), { fill: C.water, lw: 4 }); }
  if (d2 >= .12 && d2 < .7) { const f = seg(d2, .12, .7); for (const s of [-1, 1]) dot(362 + s * (16 + f * 46), 462 - f * 40 + f * f * 90, 8 * (1 - f * .7), C.water); }
}
function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    livingRoom(t);
    K.CUBE(270, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35), proud = t < AT.c1;
    K.GUY(430, 1560, .9, -1, t, { mood: sc ? 'surprised' : proud ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    if (proud) remote(295, 1112 + Math.sin(q12(t) * 9) * 5, t);
    K.portalAt(780, 680, t, 115);
  } else {
    inside(t, { hl: t >= AT.c4 && t < AT.g3 - .3 || (t > AT.c5 + 2.4 && t < AT.c6) ? 'comp' : null, hCoil: t >= AT.c2 + 4 && t < AT.g2 - 1.3 || winter(t),
      hOut: t >= AT.c4 || t < AT.c2 + 2.2, power: t >= AT.c5 + 4.4 && t < AT.c6 ? 1.4 : t >= AT.g3 ? .5 : 0 });
    roomThermo(t);
    const { c, g } = cast(t), cold = t >= AT.c5 + 3.4 && t < AT.c6 + .5;
    if (cold) K.screenRect('#bfe3ff', .16 * seg(t, AT.c5 + 3.4, AT.g4));
    const hit = t > AT.g2 - .38 && t < AT.c3;
    K.CUBE(c[0], c[1], c[2], 1, t, { mood: t >= AT.c6 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: t >= AT.c6 ? [.9, -.1] : [.5, -.5] });
    K.GUY(g[0], g[1], g[2], g[3], t, { mood: cold && t < AT.c6 ? 'surprised' : t >= AT.c6 ? 'calm' : hit ? 'surprised' : K.talking('GUY', t) ? 'curious' : 'neutral',
      look: hit ? [0, -1] : [.6, -.6], ...(cold && t < AT.c6 ? { panic: .28, sm: -.6 } : {}) });
    if (t > AT.g2 - 1.2 && t < AT.g2 + .5) headDrop(t);
    if (cold && t < AT.c6) for (let k = 0; k < 2; k++) { const ph = (t * .8 + k * .5) % 1, x = g[0] - 70 - ph * 90, y = g[1] - 300 * g[2] / .55 * .9 - 20 - ph * 30;
      shape(ell(x, y, 16 + ph * 22, 12 + ph * 14, 16), { fill: '#f4f8fb', lw: 4, alpha: 1 - ph }); }
  }
  pop();
}
const ev = [
  { t: .3, type: 'hum', dur: 3.6, f: 60, v: .15 },
  { t: AT.g1 + 2.1, type: 'beep', f: 2600, d: .1, v: .25 }, { t: AT.g1 + 2.3, type: 'beep', f: 3200, d: .08, v: .2 },
  { t: PT.sw + .3, type: 'hum', dur: 9, f: 95, v: .14 },
  { t: AT.c2 + 2.2, type: 'whoosh', dur: 2.2, v: .25 },
  { t: AT.g2 - .38, type: 'drip', v: .6 },
  { t: AT.c3 + .6, type: 'drip', v: .35 }, { t: AT.c3 + 2.0, type: 'drip', v: .3 }, { t: AT.c3 + 3.4, type: 'drip', v: .35 }, { t: AT.c3 + 4.8, type: 'drip', v: .3 },
  { t: AT.c4 + .1, type: 'hum', dur: 7.6, f: 55, v: .4 },
  { t: AT.c4 + 4.2, type: 'whoosh', dur: 3, v: .35 },
  { t: AT.g3 + .1, type: 'beep', f: 2600, d: .1, v: .25 },
];
for (let T = 27; T >= 16; T--) { const tt = AT.g3 + .3 + (T0 - T) * RATE; if (tt < AT.c6) ev.push(T === 24 ? { t: tt, type: 'ding', m: 84, v: .3 } : { t: tt, type: 'tick', v: .35 }); }
ev.push({ t: AT.c5 + 4.4, type: 'hum', dur: 2.6, f: 50, v: .4 }, { t: AT.c5 + 4.6, type: 'sweep', dur: .8, f0: 400, f1: 1600, v: .15 },
  { t: WINTER, type: 'clack', v: .8 }, { t: WINTER + .05, type: 'sweep', dur: .6, f0: 900, f1: 300, v: .2 }, { t: WINTER + .2, type: 'whoosh', dur: 1.2, v: .3 });
K.run(render, ev);
