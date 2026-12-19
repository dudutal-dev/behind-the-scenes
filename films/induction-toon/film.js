// כיריים אינדוקציה: "כל סיר מתכת עובד על אינדוקציה". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, dot, arc, seg, eo, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { glass: '#1f2026', glassHi: '#4a4d58', house: '#3b3f47', houseS: '#30333a', ferrite: '#55585e', board: '#2f6b4a', boardS: '#25583c',
  steel: '#a9b0b9', steelS: '#878f99', steelHot: '#d9774a', alu: '#dde2e6', aluS: '#bfc6cc', water: '#7fb6d6', waterS: '#5d97bb',
  field: '#a88be0', fieldS: '#7c5fc0', eddy: '#ffb347', cur: '#ffe45c', led: '#ff6a3c', ledOff: '#5a3a34' };

// ───────── המטבח ─────────
function steelPot(x, y, w, h, t, steam = 1) {
  shape(ell(x - w / 2 - 14, y - h * .7, 22, 12, 14), { fill: INK, lw: 4 }); shape(ell(x + w / 2 + 14, y - h * .7, 22, 12, 14), { fill: INK, lw: 4 });
  shape(rr(x - w / 2, y - h, w, h, 14), { fill: C.steel, lw: 7, shade: () => { fillOnly(rect(x + w * .25, y - h - 10, w * .3, h + 20), C.steelS, { boil: .3 }); fillOnly(rect(x - w * .35, y - h + 10, 14, h - 20), '#e8ecf0', { boil: .3 }); } });
  shape(ell(x, y - h, w / 2 + 6, 16, 26), { fill: C.steelS, lw: 6 }); shape(rr(x - 20, y - h - 30, 40, 22, 8), { fill: INK, lw: 4 });
  if (steam) for (let k = 0; k < 3; k++) K.heatWave(x - 50 + k * 50, y - h - 40, 130 * steam, t + k, { col: '#ffffff', lw: 6, amp: 9 });
}
function aluPot(x, y, w, h) {
  shape(rr(x - w / 2 - 30, y - h * .78, 34, 16, 6), { fill: '#3a2a22', lw: 4 });
  shape([[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y - 12], [x + w / 2 - 12, y], [x - w / 2 + 12, y], [x - w / 2, y - 12]], { fill: C.alu, lw: 7, shade: () => {
    fillOnly(rect(x + w * .2, y - h - 10, w * .35, h + 20), C.aluS, { boil: .3 });
    fillOnly(ell(x - w * .12, y - h * .45, w * .12, h * .16, 16), C.aluS, { boil: .3 });   // שקע
    stroke(quad([x - w * .22, y - h * .5], [x - w * .12, y - h * .62], [x - w * .02, y - h * .5], 8), 3, { line: '#8e979f' }); } });
  shape(ell(x, y - h, w / 2 + 4, 12, 22), { fill: C.aluS, lw: 6 });
}
function kitchen(t) {
  K.room({ wall: '#eae3d6', floor: '#a9825a', floorS: '#8d6a45', tiles: [880, 1180, '#f2efe8', '#d9d3c6'] });
  K.counter(-300, 1140, 1180, { col: '#7b5539', colS: '#644329', slab: '#d8d2c6' });
  // מדף עם הסיר של סבתא
  shape(rect(40, 760, 360, 22), { fill: '#8a5e3c', lw: 6 }); for (const x of [80, 360]) shape([[x - 8, 782], [x + 8, 782], [x, 820]], { fill: '#6f4a2e', lw: 4 });
  aluPot(220, 758, 180, 120);
  // משטח האינדוקציה: זכוכית שחורה בתוך השיש
  shape(rr(520, 1166, 500, 18, 4), { fill: C.glass, lw: 6 });
  for (let k = 0; k < 5; k++) dot(560 + k * 22, 1175, 4, k < 4 ? C.led : C.ledOff);
  steelPot(770, 1166, 260, 190, t);
}

// ───────── בתוך הכיריים ─────────
const GY = 1000, CX = 620, CY = 1140, HFLOOR = 1500;
const flip = t => Math.sin(q12(t) * TAU * 1.5 + .2) > 0 ? 1 : -1;  // הזרם מתהפך (בהדמיה, לאט)
function spiralPts(n = 200) { const p = []; for (let i = 0; i <= n; i++) { const s = i / n, r = 60 + 320 * s, a = s * 5 * TAU; p.push([CX + Math.cos(a) * r, CY + Math.sin(a) * r * .13]); } return p; }
const SPI = spiralPts(), SPP = K.path(SPI);
function housing(t, power) {
  K.screenRect('#e6dfd2');
  fillOnly(rect(-800, GY + 50, 2800, 1400), C.house, { boil: 0 });
  for (let k = 0; k < 6; k++) stroke([[-800, 1250 + k * 60], [2000, 1250 + k * 60]], 3, { line: C.houseS, boil: .2 });
  fillOnly(rect(-800, HFLOOR, 2800, 600), C.houseS, { boil: 0 }); stroke([[-800, HFLOOR], [2000, HFLOOR]], 7);
  // מטבח מעל הזכוכית
  fillOnly(rect(-800, -600, 2800, GY + 600), '#eae3d6', { boil: 0 });
  for (let y = -500; y < GY; y += 90) stroke([[-800, y], [2000, y]], 3, { line: '#ddd5c8', boil: .3 });
  // לוח פריט מתחת לסליל
  for (let k = 0; k < 6; k++) shape(rr(260 + k * 125, CY + 60, 100, 26, 6), { fill: C.ferrite, lw: 5 });
  // לוח האלקטרוניקה ומד העוצמה
  shape(rr(700, 1310, 330, 160, 10), { fill: C.board, lw: 6, shade: () => fillOnly(rect(960, 1300, 80, 180), C.boardS, { boil: .3 }) });
  for (const [x, h] of [[740, 70], [800, 90], [860, 60]]) shape(rr(x, 1440 - h, 40, h, 10), { fill: '#3a4fa0', lw: 5 });
  shape(rr(910, 1370, 90, 60, 6), { fill: '#222', lw: 5 });
  K.tube([[760, 1310], [760, 1240], [CX - 60, CY + 10]], 10, P.copper, '#e0a37c');
  K.tube([[960, 1310], [960, 1220], [CX + 380, CY]], 10, P.copper, '#e0a37c');
  // מד עוצמה על הזכוכית (שורת נוריות)
  for (let k = 0; k < 9; k++) shape(rr(40 + k * 32, GY + 60, 22, 34, 5), { fill: k < Math.round(power * 9) ? C.led : C.ledOff, lw: 4 });
}
function glass() {
  shape(rect(-800, GY, 2800, 50), { fill: C.glass, lw: 7, shade: () => { for (let x = -700; x < 2000; x += 260) stroke([[x, GY + 12], [x + 120, GY + 12]], 4, { line: C.glassHi }); } });
}
function coil(t, power) {
  K.tube(SPI, 12, P.copper, '#e8b08a', { boil: .3 });
  if (power > 0) { const f = flip(t), n = Math.round(26 * power);
    for (let k = 0; k < n; k++) { const u = ((k / n + f * t * .12) % 1 + 1) % 1, [x, y] = SPP.at(Math.min(.999, u)); dot(x, y, 8, INK); dot(x, y, 5, C.cur); } }
}
// קווי שדה מגנטי: לולאות שעוברות דרך הזכוכית אל תחתית הסיר; החצים מתהפכים עם הזרם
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
// סיר בחתך: תחתית עבה, מים, זרמי מערבולת וחום
const PX0 = 340, PX1 = 960, PB = GY, PT0 = 420, BOT = 95;
function potSection(t, { kind = 'steel', heat = 0, eddy = 0, app = 1, magnet = 0 }) {
  if (app <= 0) return;
  push(); translate((PX0 + PX1) / 2, PB); scale(1, app); translate(-(PX0 + PX1) / 2, -PB);
  const metal = kind === 'steel' ? C.steel : C.alu, metalS = kind === 'steel' ? C.steelS : C.aluS;
  // דפנות ומים
  shape(rect(PX0, PT0, PX1 - PX0, PB - PT0), { fill: metal, lw: 8, shade: () => fillOnly(rect(PX1 - 60, PT0, 60, PB - PT0), metalS, { boil: .3 }) });
  shape(rect(PX0 + 34, PT0 + 70, PX1 - PX0 - 68, PB - BOT - PT0 - 70), { fill: C.water, lw: 5, shade: () => {
    fillOnly(rect(PX0 + 34, PT0 + 70, PX1 - PX0 - 68, 16), '#a9d1e6', { boil: .3 });
    if (heat > .2) for (let k = 0; k < 18; k++) { const ph = (t * (.4 + heat * .5) + hash(k * 2.7)) % 1, x = PX0 + 70 + hash(k * 9.1) * (PX1 - PX0 - 140) + Math.sin(ph * 8 + k) * 10, y = PB - BOT - 10 - ph * (PB - BOT - PT0 - 80);
      shape(ell(x, y, 9 * heat + 3, 9 * heat + 3, 10), { fill: '#d9eef8', lw: 3 }); } } });
  // התחתית
  const hotCol = heat > 0 ? lerp(0, 1, heat) : 0;
  shape(rect(PX0, PB - BOT, PX1 - PX0, BOT), { fill: metal, lw: 7, shade: () => {
    if (hotCol > 0) fillOnly(rect(PX0, PB - BOT, PX1 - PX0, BOT), C.steelHot, { boil: .3, alpha: hotCol * .85 });
    if (eddy > 0) { const f = flip(t);
      for (let k = 0; k < 6; k++) { const ex = PX0 + 70 + k * 96, ey = PB - BOT / 2, a0 = f * t * 5 + k;
        stroke(arc(ex, ey, 34, 26, a0, a0 + 4.6, 20), 6, { line: C.eddy, alpha: eddy });
        const ae = a0 + 4.6, hx = ex + Math.cos(ae) * 34, hy = ey + Math.sin(ae) * 26;
        dot(hx, hy, 7 * eddy, C.eddy); } } } });
  if (heat > .4) for (let k = 0; k < 4; k++) K.heatWave(PX0 + 120 + k * 130, PT0 + 50, 160 * heat, t + k * .5, { col: '#ffffff', lw: 6, amp: 10 });
  // ידיות
  shape(rr(PX0 - 70, PT0 + 70, 72, 30, 10), { fill: kind === 'steel' ? INK : '#3a2a22', lw: 5 }); shape(rr(PX1 - 2, PT0 + 70, 72, 30, 10), { fill: kind === 'steel' ? INK : '#3a2a22', lw: 5 });
  pop();
  // מגנט פרסה אדום: נופל מהאלומיניום
  if (magnet > 0) { const fall = magnet, y = lerp(PT0 + 260, GY - 30, eio(fall)), a = fall * 1.4;
    push(); translate(PX0 - 30, y); rotate(-a); scale(1.5);
    shape([[-30, -40], [-12, -40], [-12, 10], [12, 10], [12, -40], [30, -40], [30, 24], [-30, 24]], { fill: '#d23b2f', lw: 5, shade: () => fillOnly(rect(-32, -42, 64, 16), '#d9dde2', { boil: .2 }) });
    pop(); }
}

// ───────── מצלמה ─────────
const WIDE = [600, 960, .88];
const SH = [...K.introShots([560, 1120, 1.02], [480, 1190, 1.38], [770, 1070]),
  [PT.sw, WIDE, [600, 980, .92]],
  [AT.c2 + .5, [570, 1230, 1.25], [580, 1225, 1.3]],
  [AT.g2 - .05, [250, 1330, 2.1], [250, 1330, 2.15]],
  [AT.c3 - .05, [620, 1000, .95], [620, 990, 1.0]],
  [AT.c4 - .1, [450, 870, 1.55], [455, 860, 1.6]],
  [AT.c4 + 3.6, [650, 930, 2.3], [650, 920, 2.4]],
  [AT.g3 - .05, [240, 880, 2.1], [240, 875, 2.15]],
  [AT.c5 - .05, [560, 960, 1.0], [560, 950, 1.04]],
  [AT.g4 - .05, [240, 880, 2.0], [240, 875, 2.05]],
  [AT.c6 - .1, [520, 860, 1.3], [520, 850, 1.36]],
  [AT.g5 - .05, [250, 870, 2.3], [250, 870, 2.35]],
  [AT.c7 - 1.0, [380, 830, 1.5], [380, 830, 1.58]]];
K.shake(AT.g5 + .05, .4, 12);

function cast(t) {
  if (t < AT.c4 - .1) return { c: [200, HFLOOR, .42], g: [290, HFLOOR, .42, -1] };
  return { c: [190, GY, .42], g: [270, GY, .42, -1] };
}
// עוצמה: מלאה, יורדת באמצע c5 ועולה שוב
function powerAt(t) {
  if (t < AT.c5 + 1.2 || t >= AT.g4) return 1;
  if (t < AT.c5 + 2.6) return .33;
  return 1;
}

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    kitchen(t);
    K.CUBE(190, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(410, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    K.portalAt(770, 1070, t, 120);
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
    K.CUBE(c[0], c[1], c[2], 1, t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: t >= AT.c7 ? [.9, -.1] : [.6, -.5] });
    K.GUY(g[0], g[1], g[2], g[3], t, { mood: worry ? 'surprised' : t >= AT.c7 ? 'calm' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.6] });
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'bubbles', dur: 7.5, rate: 4, v: .15 },
  { t: PT.sw + .3, type: 'hum', dur: AT.c4 - PT.sw, f: 120, v: .2 },
  { t: AT.c3 + .3, type: 'sweep', dur: 1.4, f0: 200, f1: 700, v: .15 },
  { t: AT.c4 + 1.5, type: 'bubbles', dur: 5, rate: 8, v: .3 },
  { t: AT.c5 + 1.2, type: 'beep', f: 1800, v: .2 }, { t: AT.c5 + 2.6, type: 'beep', f: 2400, v: .2 },
  { t: AT.c5 + 2.7, type: 'bubbles', dur: 2.5, rate: 9, v: .3 },
  { t: AT.g4 + .6, type: 'clack', v: .7 },
  { t: AT.c6 + 1.5, type: 'clack', p: 1.3, v: .6 },
  { t: AT.g5, type: 'thump', v: .5 },
  { t: AT.c7 - .6, type: 'clack', v: .5 },
]);
