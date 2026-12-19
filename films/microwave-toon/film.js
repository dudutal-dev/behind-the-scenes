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

// ───────── המטבח ─────────
function microwaveFront(t) {
  // ארון עליון
  shape(rr(470, 360, 560, 340, 10), { fill: '#8a5e3c', lw: 7, shade: () => fillOnly(rect(960, 340, 90, 380), '#6f4a2e', { boil: .3 }) });
  stroke([[750, 370], [750, 690]], 6); shape(rr(720, 600, 14, 50, 5), { fill: P.steel, lw: 4 }); shape(rr(766, 600, 14, 50, 5), { fill: P.steel, lw: 4 });
  // גוף המיקרוגל
  shape(rr(540, 860, 460, 320, 22), { fill: C.mwBody, lw: 8, shade: () => fillOnly(rect(940, 840, 80, 360), C.mwBodyS, { boil: .3 }) });
  // חלון הדלת: האוכל מסתובב באור צהוב
  shape(rr(575, 895, 270, 250, 14), { fill: '#3b3a36', lw: 6, shade: () => {
    fillOnly(rr(590, 910, 240, 220, 10), '#d9b85e', { boil: .3 });
    fillOnly(ell(710, 1105, 110, 18, 24), '#efe6c8', { boil: .3 });
    const sp = Math.sin(t * 1.3) * 6;
    fillOnly(ell(710 + sp, 1080, 70, 26, 22), C.bowl, { boil: .3 }); fillOnly(ell(710 + sp, 1064, 60, 14, 20), C.soup, { boil: .3 });
    for (let k = 0; k < 3; k++) K.heatWave(680 + k * 30 + sp, 1050, 90, t + k, { col: '#fff6e0', lw: 4, amp: 6 });
    for (let x = 596; x < 830; x += 14) for (let y = 916; y < 1130; y += 14) K.dot(x, y, 2.2, 'rgba(30,30,30,.55)');
  } });
  // לוח בקרה
  shape(rr(865, 895, 110, 250, 10), { fill: C.panel, lw: 6 });
  shape(rr(878, 912, 84, 40, 6), { fill: '#142016', lw: 4 });
  K.text('0:' + String(Math.max(0, 45 - Math.floor(t))).padStart(2, '0'), 920, 933, { font: '700 28px Heebo', fill: C.lcd });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) shape(rr(882 + c * 42, 975 + r * 40, 32, 28, 6), { fill: '#7b808a', lw: 4 });
  shape(ell(920, 1110, 24, 24, 20), { fill: '#9aa0a8', lw: 5 });
  shape(rr(560, 1176, 40, 14, 4), { fill: '#555', lw: 4 }); shape(rr(940, 1176, 40, 14, 4), { fill: '#555', lw: 4 });
}
function kitchen(t) {
  K.room({ wall: '#eae3d6', floor: '#a9825a', floorS: '#8d6a45', tiles: [760, 1180, '#f2efe8', '#d9d3c6'] });
  K.counter(-300, 1140, 1180, { col: '#6f8a7a', colS: '#5b7465', slab: '#d8d2c6' });
  shape(rr(140, 1060, 70, 120, 10), { fill: '#d9d4c8', lw: 6 }); for (let k = 0; k < 3; k++) stroke(quad([160 + k * 15, 1060], [150 + k * 18, 1000], [170 + k * 14, 960], 6), 5, { line: '#6a4a2e' });   // כלי עם כפות
  microwaveFront(t);
}

// ───────── בתוך המיקרוגל ─────────
// התא: x 0..1000, y 300..1400. משמאל תא המגנטרון, מימין הדלת (רשת מתכת וזכוכית), ומעבר לה המטבח.
const FLOOR = 1400, TTY = 1345;
function backdrop(t) {
  K.screenRect('#2f3238');
  // מטבח מעבר לדלת
  fillOnly(rect(1060, -400, 1400, 2600), '#eae3d6', { boil: 0 });
  for (let y = 380; y < 1300; y += 90) stroke([[1070, y], [2400, y]], 3, { line: '#d9d3c6', boil: .3 });
  fillOnly(rect(1060, FLOOR, 1400, 900), '#a9825a', { boil: 0 });
  // מעטפת חיצונית
  fillOnly(rect(-620, 220, 1690, 80), C.wall, { boil: 0 }); stroke([[-620, 220], [1070, 220]], 7);
  fillOnly(rect(-620, FLOOR, 1690, 600), C.wallS, { boil: 0 });
  // תא המגנטרון
  shape(rect(-600, 300, 580, 1100), { fill: C.comp, lw: 7, shade: () => { for (let k = 0; k < 8; k++) stroke([[-600, 400 + k * 130], [-20, 400 + k * 130]], 3, { line: C.compS, boil: .2 }); } });
  // התא עצמו
  shape(rect(-20, 280, 40, 1140), { fill: C.wall, lw: 6 });
  shape(rect(20, 300, 980, 1100), { fill: C.cav, lw: 8, shade: () => { fillOnly(rect(880, 300, 140, 1100), C.cavS, { boil: .3 }); fillOnly(rect(20, 300, 980, 50), C.cavS, { boil: .3 }); } });
  stroke([[-620, FLOOR], [1070, FLOOR]], 7);
  // מנורה בתקרה
  shape(rr(820, 300, 90, 26, 6), { fill: '#bfc4ca', lw: 5 }); shape(ell(865, 336, 22, 16, 16), { fill: '#fff6c8', lw: 5 });
}
function door(t) {
  shape(rect(1000, 280, 70, 1140), { fill: '#8a9098', lw: 0, line: null });
  fillOnly(rect(1030, 380, 32, 940), C.glassDoor, { boil: .2 });
  // רשת מתכת: פסים עם חורים זעירים
  for (let y = 380; y < 1320; y += 20) shape(rect(1006, y, 14, 14), { fill: '#5b6068', lw: 3 });
  shape(rect(1000, 280, 70, 100), { fill: C.mwBody, lw: 6 }); shape(rect(1000, 1320, 70, 100), { fill: C.mwBody, lw: 6 });
  stroke([[1000, 280], [1000, 380]], 7); stroke([[1070, 280], [1070, 1420]], 7); stroke([[1030, 380], [1030, 1320]], 4);
}
function magnetron(t, on) {
  // חשמל נכנס בכבל
  K.tube([[-640, 1250], [-480, 1250], [-380, 1170], [-300, 1050], [-300, 960]], 18, '#2b2b2b', '#555');
  if (on) for (let k = 0; k < 8; k++) { const u = (t * .7 + k / 8) % 1, [x, y] = K.path([[-640, 1250], [-480, 1250], [-380, 1170], [-300, 1050], [-300, 960]]).at(u); dot(x, y, 9, INK); dot(x, y, 6, '#ffe45c'); }
  shape(rr(-370, 900, 140, 70, 10), { fill: '#565b63', lw: 6 });
  // מגנטים, צלעות קירור ואנודה מנחושת
  const pulse = on ? 1 + .03 * Math.sin(q12(t) * 30) : 1;
  push(); translate(-300, 760); scale(pulse);
  shape(rr(-110, 110, 220, 36, 12), { fill: C.magnet, lw: 6 });
  for (let k = 0; k < 7; k++) shape(rr(-150, -96 + k * 30, 300, 14, 5), { fill: C.fin, lw: 4 });
  shape(rr(-70, -100, 140, 210, 18), { fill: C.anode, lw: 7, shade: () => { fillOnly(rect(30, -110, 50, 230), C.anodeS, { boil: .3 }); for (let k = 0; k < 6; k++) stroke([[-50 + k * 20, -80], [-50 + k * 20, 90]], 3, { line: C.anodeS }); } });
  shape(rr(-110, -150, 220, 36, 12), { fill: C.magnet, lw: 6 });
  shape(rr(-14, -210, 28, 64, 10), { fill: P.brass, lw: 5 });     // אנטנה
  if (on) for (let k = 0; k < 5; k++) { const a = hash(Math.floor(t * 12) * 3 + k) * TAU; stroke([[0, -10], [Math.cos(a) * 40, -10 + Math.sin(a) * 40]], 4, { line: '#ffe45c' }); }
  pop();
  // מוליך גל: תעלה מהאנטנה אל קיר התא
  shape(rect(-370, 470, 350, 130), { fill: C.duct, lw: 7, shade: () => fillOnly(rect(-370, 470, 350, 20), '#2a2d33', { boil: .3 }) });
  fillOnly(rect(-30, 485, 60, 100), C.duct, { boil: 0 });
}
// גל לאורך מסלול: פולסים זזים, גל סינוס ניצב לכיוון
function waveAlong(pts, t, { lam = 150, amp = 26, col = C.wave, lw = 9, speed = 420, on = 1, seg0 = .0, segLen = 1, ph = 0 } = {}) {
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
  waveAlong([[-300, 560], [-30, 535], [40, 535]], t, { on, lam: 120, amp: 22, ph: 0 });
  waveAlong([[-300, 560], [-30, 535], [40, 535]], t, { on, lam: 120, amp: 22, ph: 330 });
  const R = pot ? [[[20, 535], [230, 800]], [[20, 535], [420, 300], [560, 770]], [[20, 535], [1000, 700], [810, 880]], [[20, 535], [300, 300], [1000, 1000], [820, 1150]]]
    : [[[20, 535], [540, 1110]], [[20, 535], [420, 300], [760, 1110]], [[20, 535], [1000, 760], [500, 1110]], [[20, 535], [300, 300], [1000, 880], [640, 1340]]];
  R.forEach((r, i) => waveAlong(r, t, { on, ph: i * 260, lam: 140 }));
  // מול הדלת: גל פוגע ברשת וחוזר
  if (dr) for (let k = 0; k < 2; k++) waveAlong([[420, 470], [1000, 690], [420, 910]], t, { on: dr, ph: k * 560, lam: 150, amp: 34, lw: 11, speed: 380 });
}
function lightRays(t, on) {
  if (on <= 0) return;
  for (let k = 0; k < 4; k++) waveAlong([[865, 345], [1500, 470 + k * 110]], t, { on, lam: 20, amp: 6, col: C.light, lw: 6, speed: 520, ph: k * 230 });
}
function turntable(t) {
  shape(ell(520, TTY, 380, 34, 40), { fill: 'rgba(223,238,242,.85)', lw: 6 });
  for (let k = 0; k < 6; k++) { const a = t * 1.3 + k / 6 * TAU; if (Math.sin(a) > 0) stroke([[520 + Math.cos(a) * 330, TTY + Math.sin(a) * 26], [520 + Math.cos(a) * 360, TTY + Math.sin(a) * 30]], 5, { line: '#a7c4cc' }); }
  shape(rr(480, TTY + 34, 80, 22, 6), { fill: '#7d848c', lw: 5 });
}
// מולקולת מים: חמצן אדום עם מינוס, שני מימנים לבנים עם פלוס; a = הכיוון שאליו המימנים פונים
function mol(x, y, a, s = 1, labels = true) {
  push(); translate(x, y); rotate(a); scale(s);
  for (const sg of [-1, 1]) { const b = sg * .9; shape(ell(Math.cos(b) * 26, Math.sin(b) * 26, 12, 12, 14), { fill: C.H, lw: 4 }); }
  shape(ell(0, 0, 19, 19, 18), { fill: C.O, lw: 5 });
  pop();
  if (labels) { K.text('−', x - Math.cos(a) * 4, y - Math.sin(a) * 4 + 1, { font: '800 26px Heebo', fill: '#fff' }); { const px = x + Math.cos(a) * 30, py = y + Math.sin(a) * 30; stroke([[px - 7, py], [px + 7, py]], 4); stroke([[px, py - 7], [px, py + 7]], 4); } }
}
// שדה הגל: עכשיו כלפי מעלה או מטה (מתהפך כל שישית שנייה, על שניים)
const fieldSign = t => Math.sin(q12(t) * TAU * 3 + .3) > 0 ? 1 : -1;
// קערת המרק בחתך
const MOLS = []; for (let i = 0; i < 17; i++) { const r = Math.floor(i / 6), c = i % 6; MOLS.push([380 + c * 68 + (r % 2) * 34 + hash(i * 3.3) * 8, 1150 + r * 62 + hash(i * 5.1) * 8, hash(i * 7.7) * TAU]); }
function bowl(t, { heat = 0, molOn = 0, steam = 0 } = {}) {
  const field = fieldSign(t);
  shape([[300, 1070], [800, 1070], [760, 1250], [700, 1320], [400, 1320], [340, 1250]], { fill: C.bowl, lw: 8, shade: () => { fillOnly(rect(700, 1050, 120, 300), C.bowlS, { boil: .3 }); fillOnly(rect(280, 1080, 560, 18), C.stripe, { boil: .3 }); } });
  shape([[322, 1110], [778, 1110], [744, 1240], [690, 1298], [410, 1298], [356, 1240]], { fill: heat > .5 ? '#e9863a' : C.soup, lw: 6, shade: () => fillOnly(rect(660, 1100, 140, 220), C.soupS, { boil: .3 }) });
  if (molOn > 0) for (let i = 0; i < MOLS.length; i++) { const [x, y, a0] = MOLS[i], j = (hash(i + Math.floor(t * 12) * .37) - .5) * .5;
    mol(x + j * 6, y, molOn ? -Math.PI / 2 * field + j : a0, .9); }
  if (steam) for (let k = 0; k < 4; k++) K.heatWave(380 + k * 110, 1080, 150 * steam, t + k * .7, { col: '#ffffff', lw: 6, amp: 9 });
  shape(rr(296, 1060, 508, 20, 10), { fill: C.bowl, lw: 6 });
}
// הגל הגדול מעל המרק: פלוס בפסגות, מינוס בשקעים
function fieldWave(t, on) {
  if (on <= 0) return;
  const f = fieldSign(t), pts = []; for (let x = 300; x <= 820; x += 8) pts.push([x, 990 - f * 44 * Math.sin((x - 300) / 520 * Math.PI)]);
  stroke(pts, 16, { line: INK, boil: .4 }); stroke(pts, 9, { line: C.wave, boil: .4 });
  K.tag(f > 0 ? '+' : '−', 560, 990 - f * 44 - f * 50, { size: 54, bg: f > 0 ? '#ffe2a8' : '#dfeaf7', fill: INK });
  for (const x of [380, 740]) { stroke([[x, 1020], [x, 1080]], 6, { line: C.waveS }); shape([[x - 14, f > 0 ? 1030 : 1070], [x + 14, f > 0 ? 1030 : 1070], [x, f > 0 ? 1006 : 1094]], { fill: C.waveS, lw: 4 }); }
}
// מה-אם: סיר קרמיקה ענק. רק השכבה החיצונית מתחממת, המרכז נשאר קר
const POTM = []; for (let i = 0; i < 70; i++) POTM.push([270 + hash(i * 1.7) * 500, 830 + hash(i * 2.9) * 470]);
function bigPot(t, app, heat) {
  if (app <= 0) return;
  push(); translate(520, 1330); scale(app); translate(-520, -1330);
  shape([[220, 760], [820, 760], [820, 1290], [780, 1330], [260, 1330], [220, 1290]], { fill: C.bowl, lw: 8, shade: () => { fillOnly(rect(740, 740, 100, 620), C.bowlS, { boil: .3 }); fillOnly(rect(200, 800, 660, 22), C.stripe, { boil: .3 }); } });
  shape(rr(196, 744, 648, 30, 12), { fill: C.bowl, lw: 6 });
  shape(ell(200, 900, 30, 46, 16), { fill: C.bowl, lw: 6 }); shape(ell(840, 900, 30, 46, 16), { fill: C.bowl, lw: 6 });
  // המרק: מרכז קר, שכבה חיצונית שמתחממת לפי heat
  const x0 = 250, x1 = 790, y0 = 820, y1 = 1305, d = 46 + 18 * heat;
  fillOnly(rr(x0, y0, x1 - x0, y1 - y0, 22), C.cold, { boil: .3 });
  fillOnly(rr(x0 + d + 30, y0 + d + 30, x1 - x0 - 2 * d - 60, y1 - y0 - 2 * d - 60, 40), C.coldS, { boil: .3 });
  if (heat > 0) { fillOnly(rr(x0, y0, x1 - x0, y1 - y0, 22), C.hot, { boil: .3, alpha: Math.min(1, heat * 1.4) });
    fillOnly(rr(x0 + d, y0 + d, x1 - x0 - 2 * d, y1 - y0 - 2 * d, 30), C.cold, { boil: .3 });
    fillOnly(rr(x0 + d + 30, y0 + d + 30, x1 - x0 - 2 * d - 60, y1 - y0 - 2 * d - 60, 40), C.coldS, { boil: .3 }); }
  // מולקולות: בחוץ רוקדות, בפנים כמעט עומדות
  const f = fieldSign(t);
  for (let i = 0; i < POTM.length; i++) { const [x, y] = POTM[i], edge = Math.min(x - x0, x1 - x, y - y0, y1 - y) < d;
    const a = edge && heat > 0 ? -Math.PI / 2 * f + (hash(i + Math.floor(t * 12)) - .5) * .6 : hash(i * 4.1) * TAU + t * .05; mol(x, y, a, .62, false); }
  // בועות בשוליים
  if (heat > .3) for (let k = 0; k < 12; k++) { const ph = (t * .8 + hash(k * 3.7)) % 1, side = k % 3, x = side === 0 ? x0 + 14 : side === 1 ? x1 - 14 : x0 + 40 + hash(k) * (x1 - x0 - 80), y = side === 2 ? y0 + 10 - ph * 30 : y1 - 20 - ph * (y1 - y0 - 40);
    shape(ell(x, y, 9, 9, 10), { fill: '#ffe1cf', lw: 3 }); }
  if (heat > .3) for (let k = 0; k < 5; k++) K.heatWave(300 + k * 110, 740, 200 * heat, t + k * .6, { col: '#ffffff', lw: 6, amp: 10 });
  pop();
}
function inside(t, o) {
  backdrop(t);
  magnetron(t, o.mag ?? 1);
  turntable(t);
  if (o.pot) bigPot(t, o.pot, o.potHeat || 0); else bowl(t, o);
  rays(t, o.rays ?? 1, { door: o.door || 0, pot: o.pot > 0 });
  fieldWave(t, o.field || 0);
  lightRays(t, o.light || 0);
  door(t);
}

// ───────── מצלמה ─────────
const WIDE = [130, 900, .78];
const SH = [...K.introShots([560, 1120, 1.02], [480, 1190, 1.38], [710, 1020]),
  [PT.sw, WIDE, [280, 900, .8]],
  [AT.c2 + .8, [-230, 940, 1.22], [-230, 930, 1.28]],
  [AT.g2 - .05, [-350, 1220, 2.0], [-350, 1215, 2.06]],
  [AT.c3 - .1, [420, 1130, 1.7], [430, 1120, 1.76]],
  [AT.c3 + 4.2, [560, 1150, 2.3], [560, 1140, 2.45]],
  [AT.g3 - .05, [300, 1200, 2.0], [300, 1195, 2.06]],
  [AT.c4 - .1, [760, 1040, 1.4], [770, 1030, 1.45]],
  [AT.c4 + 3.0, [930, 540, 2.1], [940, 530, 2.2]],
  [AT.g4 - .05, [890, 1200, 2.0], [890, 1195, 2.06]],
  [AT.c5 - .1, [560, 1000, .98], [560, 990, 1.02]],
  [AT.c5 + 3.6, [520, 1060, 1.35], [520, 1060, 1.42]],
  [AT.g5 - .05, [940, 1210, 2.3], [940, 1210, 2.35]],
  [AT.c6 - 1.0, [720, 1110, 1.28], [730, 1110, 1.34]]];
K.shake(AT.g5 + .05, .5, 18);

function cast(t) {
  if (t < AT.c3 - .1) return { c: [-420, FLOOR, .42], g: [-330, FLOOR, .42, -1] };
  if (t < AT.c4 - .1) return { c: [170, TTY, .4], g: [250, TTY, .4, -1] };
  return { c: [850, FLOOR, .42], g: [935, FLOOR, .42, 1] };
}

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    kitchen(t);
    K.CUBE(190, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(410, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    K.portalAt(710, 1020, t, 130);
  } else {
    const wi = t >= AT.c5 - .1, app = wi ? back(seg(t, AT.c5 - .1, AT.c5 + .3)) : 0;
    const heat = wi ? eio(seg(t, AT.c5 + 1.0, AT.c5 + 5.0)) : 0;
    inside(t, { mag: 1, rays: t < AT.c2 + 1 ? seg(t, PT.sw + .3, PT.sw + 1) : t >= AT.c4 + 3.0 && t < AT.g4 ? 0 : 1,
      molOn: t >= AT.c3 + 1.5 && t < AT.c4 ? 1 : 0, steam: t >= AT.c3 + 6 && t < AT.c4 ? 1 : 0, heat: t >= AT.c3 + 6 ? 1 : 0,
      field: t >= AT.c3 + 1.5 && t < AT.g3 ? 1 : 0, door: t >= AT.c4 - .1 && t < AT.g4 ? 1 : 0, light: t >= AT.c4 + 3.0 && t < AT.g4 ? 1 : 0,
      pot: app, potHeat: heat });
    const { c, g } = cast(t), panic = t >= AT.g5 - .1 && t < AT.c6;
    K.CUBE(c[0], c[1], c[2], 1, t, { mood: t >= AT.c6 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: t >= AT.c6 ? [.9, -.1] : [.5, -.5] });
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
