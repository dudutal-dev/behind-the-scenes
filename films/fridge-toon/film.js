// מקרר: "אשאיר את המקרר פתוח ויהיה קריר". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, dot, seg, eo, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { inner: '#e8eff2', innerS: '#d3dde2', foam: '#eee2c2', foamS: '#d9c9a0', back: '#d6c9b1', backS: '#c4b597', mach: '#4a443d', machS: '#3a352f',
  alu: '#cdd5db', aluS: '#a8b3bb', frost: '#ffffff', fridge: '#eef0f1', fridgeS: '#d2d6d9', comp: '#2f2c2a', compS: '#1f1d1c',
  liq: '#4f9fd6', gas: '#cfe9f7', hot: '#e8603a', warm: '#e8a33c', milk: '#f4f4f0', milkB: '#4a7fc1', cheese: '#f0c44c', apple: '#c8463a', bottle: '#5f9a5a' };

// ───────── המטבח ─────────
function fridgeFront(t) {
  shape(rr(560, 380, 400, 1180, 26), { fill: C.fridge, lw: 8, shade: () => fillOnly(rect(880, 360, 120, 1220), C.fridgeS, { boil: .3 }) });
  // הדלת פתוחה: רואים את התא
  shape(rr(585, 410, 350, 1120, 16), { fill: '#f7fbfc', lw: 6, shade: () => fillOnly(ell(760, 430, 160, 60, 20), '#fffbe0', { boil: .3 }) });
  for (const y of [700, 960, 1220]) stroke([[590, y], [930, y]], 6, { line: C.aluS });
  shape(rr(620, 600, 70, 100, 6), { fill: C.milk, lw: 5, shade: () => fillOnly(rect(620, 640, 70, 26), C.milkB, { boil: .3 }) });
  shape([[730, 700], [830, 700], [830, 660]], { fill: C.cheese, lw: 5 });
  for (const [x, y] of [[640, 1192], [690, 1196]]) shape(ell(x, y, 26, 24, 18), { fill: C.apple, lw: 5 });
  shape(rr(820, 1100, 46, 120, 14), { fill: C.bottle, lw: 5 });
  // הדלת עצמה, פתוחה לכיוון המצלמה
  shape([[960, 400], [1060, 440], [1060, 1500], [960, 1540]], { fill: C.fridge, lw: 7, shade: () => fillOnly([[1030, 420], [1080, 420], [1080, 1520], [1030, 1520]], C.fridgeS, { boil: .3 }) });
  // אוויר קר שנשפך החוצה: מה שהבחור חושב שיקרר את החדר
  for (let k = 0; k < 4; k++) { const ph = (t * .5 + k * .25) % 1, x = 600 - ph * 380, y = 1300 + k * 50 + ph * 120;
    stroke(quad([x + 120, y], [x + 60, y - 30 + Math.sin(t * 3 + k) * 10], [x, y]), 6, { line: C.gas, boil: .5 }); }
}
function kitchen(t) {
  K.room({ wall: '#eae3d6', floor: '#a9825a', floorS: '#8d6a45', tiles: [880, 1180, '#f2efe8', '#d9d3c6'] });
  K.counter(-300, 360, 1180, { col: '#6f8a7a', colS: '#5b7465', slab: '#d8d2c6' });
  shape(rr(40, 1040, 90, 140, 12), { fill: '#c95a3a', lw: 6 }); shape(rr(54, 1010, 62, 40, 8), { fill: '#3a3a3a', lw: 5 });   // קומקום
  // a real fridge is about as tall as a person: scale it around its foot
  push(); translate(760, 1560); scale(.8); translate(-760, -1560); fridgeFront(t); pop();
}

// ───────── בתוך המקרר: מעגל הקירור ─────────
const EVAP = K.snake(130, 360, 440, 150, 8), COND = K.snake(780, 330, 220, 900, 9, true);
const LOOP = [...EVAP, [700, 360], [700, 1460], [800, 1520], [920, 1500], [1040, 1500], [1040, 300], [780, 300], ...COND, [1000, 1380], [460, 1380], [340, 1380], [100, 1380], [100, 360]];
const LP = K.path(LOOP);
const uOf = pt => { const i = LOOP.findIndex(p => p[0] === pt[0] && p[1] === pt[1]); return LP.L[i] / LP.len; };
const U = { evapEnd: uOf(EVAP.at(-1)), comp0: uOf([800, 1520]), comp1: uOf([920, 1500]), cond0: uOf(COND[0]), cond1: uOf(COND.at(-1)), valve0: uOf([460, 1380]), valve1: uOf([340, 1380]) };
// מצב הנוזל בכל נקודה במעגל
function state(u) {
  if (u < U.evapEnd) return [lerp(0, 1, u / U.evapEnd) > .55 ? C.gas : C.liq, u / U.evapEnd > .55 ? 7 : 10];
  if (u < U.comp1) return [C.gas, 7];
  if (u < U.cond0) return [C.hot, 8];
  if (u < U.cond1) { const k = (u - U.cond0) / (U.cond1 - U.cond0); return [k < .5 ? C.hot : C.warm, k < .5 ? 8 : 10]; }
  if (u < U.valve1) return [C.warm, 10];
  return [C.liq, 10];
}
function backdrop() {
  K.screenRect(C.back);
  fillOnly(rect(-600, -400, 2400, 700), C.backS, { boil: 0 });
  fillOnly(rect(-600, 1300, 2400, 1000), C.mach, { boil: 0 }); fillOnly(rect(-600, 1700, 2400, 600), C.machS, { boil: 0 }); stroke([[-600, 1700], [1700, 1700]], 6);
  // התא, הקיר המבודד וגב המקרר
  shape(rect(60, 300, 600, 1000), { fill: C.inner, lw: 8, shade: () => fillOnly(rect(560, 300, 100, 1000), C.innerS, { boil: .3 }) });
  shape(rect(660, 300, 70, 1000), { fill: C.foam, lw: 7, shade: () => { for (let k = 0; k < 26; k++) dot(675 + hash(k) * 40, 320 + k * 37, 4, C.foamS); } });
  fillOnly(rect(-600, 300, 660, 1000), C.foam, { boil: 0 }); stroke([[60, 300], [60, 1300]], 7);
  fillOnly(rect(-600, 230, 1330, 70), C.foam, { boil: 0 }); stroke([[-600, 230], [730, 230]], 7); stroke([[-600, 300], [730, 300]], 7);
}
function shelves(door) {
  for (const y of [800, 1080]) { shape(rect(66, y, 590, 14), { fill: C.aluS, lw: 5 }); }
  shape(rr(440, 960, 90, 120, 6), { fill: C.milk, lw: 6, shade: () => fillOnly(rect(440, 1000, 90, 30), C.milkB, { boil: .3 }) });
  shape([[160, 1080], [300, 1080], [300, 1030]], { fill: C.cheese, lw: 6 });
  for (const [x, y] of [[300, 1268], [360, 1272], [330, 1236]]) shape(ell(x, y, 32, 30, 18), { fill: C.apple, lw: 6, shade: () => fillOnly(ell(x + 12, y + 6, 18, 22, 14), '#a73a30', { boil: .3 }) });
  shape(rr(500, 1130, 60, 170, 18), { fill: C.bottle, lw: 6 });
  if (door > 0) { // הדלת (הקיר השמאלי) נפתחת
    push(); translate(60, 300); rotate(door * 1.25); shape(rect(-70, 0, 70, 1000), { fill: C.fridge, lw: 7 }); pop();
  }
}
function machines(t, hl) {
  // מדחס: כיפה שחורה שפועמת כשהיא דוחסת
  const pump = hl === 'comp' ? 1 + .05 * Math.sin(q12(t) * 18) : 1;
  push(); translate(860, 1640); scale(pump, 1 / pump);
  shape(rr(-110, -150, 220, 170, 70), { fill: C.comp, lw: 8, shade: () => fillOnly(ell(-40, -110, 40, 22, 14), '#55504b', { boil: .3 }) });
  shape(rect(-130, 10, 260, 40), { fill: C.machS, lw: 6 }); pop();
  // שסתום ההתפשטות: צוואר צר מפליז
  shape([[470, 1360], [440, 1372], [350, 1376], [330, 1360], [330, 1400], [350, 1384], [440, 1388], [470, 1400]], { fill: P.brass, lw: 6 });
}
function heatDots(t, src, dst, n, { col = C.hot, r = 11, sp = .35, from = 0, on = 1 } = {}) {
  if (on <= 0) return;
  for (let k = 0; k < n; k++) { const ph = (t * sp + k / n + hash(k * 7.3) * .3) % 1, s = src(k), d = dst(k);
    const x = lerp(s[0], d[0], ph) + Math.sin(ph * 9 + k) * 18, y = lerp(s[1], d[1], ph);
    shape(ell(x, y, r * on * (1 - ph * .4), r * on * (1 - ph * .4), 12), { fill: col, lw: 4 }); }
}
function inside(t, o) {
  backdrop();
  shelves(o.door || 0);
  // מאייד מאלומיניום עם כפור
  K.tube(EVAP, 20, C.alu, '#ffffff');
  for (let k = 0; k < 30; k++) dot(130 + hash(k) * 440, 360 + hash(k * 3.1) * 150, 3 + hash(k * 9) * 3, C.frost);
  // שאר המעגל מנחושת; המעבה שחור
  K.tube(LOOP.slice(EVAP.length - 1, LOOP.indexOf(COND[0]) + 1), 16, P.copper, '#e0a37c');
  K.tube(COND, 18, '#2b2b2b', '#5a5a5a');
  K.tube(LOOP.slice(LOOP.indexOf(COND.at(-1))), 14, P.copper, '#e0a37c');
  for (let k = 0; k < 7; k++) stroke([[770 + k * 38, 320], [770 + k * 38, 1240]], 3, { line: '#5a5a5a', boil: .3 });   // רשת המעבה
  machines(t, o.hl);
  // הנוזל זורם
  for (let k = 0; k < 70; k++) { const u = (k / 70 + t * .045) % 1, [col, r] = state(u), [x, y] = LP.at(u); dot(x, y, r + 3, INK); dot(x, y, r, col); }
  // חום: מהאוכל אל המאייד, מהמעבה ומהמדחס אל החדר
  heatDots(t, k => [200 + (k % 4) * 100, 1250 - (k % 2) * 200], k => [140 + (k % 5) * 100, 460], 10, { on: o.hFood ?? 0 });
  heatDots(t, k => [800 + (k % 5) * 45, 400 + k * 85], k => [1180, 300 + k * 85], 10, { on: o.hCond ?? 0, sp: .4 });
  heatDots(t, k => [860, 1520], k => [940 + (k % 3) * 80, 1330], 5, { on: o.hComp ?? 0, r: 9, sp: .5 });
  if (o.hCond) for (let k = 0; k < 4; k++) K.heatWave(1080 + k * 40, 600 + k * 220, 160, t + k);
  // אוויר החדר נכנס לתא הפתוח
  if (o.hRoom) heatDots(t, k => [-260, 420 + k * 95], k => [250 + (k % 3) * 120, 420 + k * 70], 9, { on: o.hRoom, col: C.warm, sp: .3 });
  // תגיות טמפרטורה
  if (o.tags === 'c3') K.tag('‎+60°', 1000, 1330, { size: 50, bg: '#ffd9c8', fill: INK });
  if (o.tags === 'c4') K.tag('‎+60°', 890, 250, { size: 50, bg: '#ffd9c8', fill: INK });
  if (o.tags === 'c2') K.tag('‎−20°', 150, 560, { size: 50, bg: '#dff2fb', fill: INK });
}

// ───────── מצלמה ─────────
const WIDE = [560, 1010, .93];
const SH = [...K.introShots([560, 1120, 1.02], [480, 1190, 1.38], [760, 900]),
  [PT.sw, WIDE, [560, 1000, .96]],
  [AT.c2 - .2, [360, 700, 1.5], [360, 690, 1.56]],
  [AT.g2, [330, 640, 1.8], [330, 640, 1.84]],
  [AT.c3, [760, 1480, 1.55], [760, 1470, 1.6]],
  [AT.c4, [880, 880, 1.18], [880, 870, 1.22]],
  [AT.g3, [920, 1060, 1.9], [920, 1060, 1.95]],
  [AT.c5, [520, 1250, 1.5], [500, 1250, 1.56]],
  [AT.g4 - .3, WIDE, [560, 990, .95]],
  [AT.g5 - .05, [380, 610, 2.3], [380, 610, 2.34]],
  [AT.c7 - 1.0, [350, 650, 1.9], [350, 650, 2.0]]];
K.shake(AT.g5 + .05, .5, 18);

// מיקום הדמויות בכל קטע (סיטקום: חותכים, לא הולכים)
function cast(t) {
  if (t < AT.c3) return { c: [230, 800, .5], g: [440, 800, .5, -1] };
  if (t < AT.c4) return { c: [690, 1700, .55], g: [560, 1700, .55, 1] };
  if (t < AT.c5) return { c: [830, 1290, .42], g: [960, 1290, .42, -1] };
  if (t < AT.g4 - .3) return { c: [560, 1380, .42], g: [690, 1380, .42, -1] };
  return { c: [230, 800, .5], g: [440, 800, .5, -1] };
}

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    kitchen(t);
    K.CUBE(190, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(410, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    K.portalAt(760, 900, t, 130);
  } else {
    const wi = t >= AT.g4 - .3, door = wi ? eo(seg(t, AT.g4 + .4, AT.g4 + 1.1)) : 0;
    inside(t, { hl: t >= AT.c3 && t < AT.c4 ? 'comp' : null, hFood: t >= AT.c2 && t < AT.c3 ? 1 : 0, hCond: (t >= AT.c4 && t < AT.c5) || (wi && t > AT.c6 + 1.5) ? 1 : 0,
      hComp: (t >= AT.c3 && t < AT.c4) || (wi && t > AT.c6 + 3.2) ? 1 : 0, hRoom: wi && t > AT.c6 ? 1 : 0, door, tags: t >= AT.c2 && t < AT.c3 ? 'c2' : t >= AT.c3 && t < AT.c4 ? 'c3' : t >= AT.c4 && t < AT.c5 ? 'c4' : null });
    if (wi) K.thermo(170, 290, t > AT.c6 + 4.5 ? '27°' : '24°', t > AT.c6 + 4.5 ? .75 : .45, { s: .6 });
    const { c, g } = cast(t), panic = t >= AT.g5 - .1;
    K.CUBE(c[0], c[1], c[2], 1, t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: t >= AT.c7 ? [.9, -.1] : [.5, -.5] });
    K.GUY(g[0], g[1], g[2], g[3], t, { mood: panic && t < AT.c7 ? 'panic' : t >= AT.c7 ? 'calm' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.6] });
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'hum', dur: 3.5, f: 55, v: .18 },
  { t: AT.c2 + .5, type: 'bubbles', dur: 4, rate: 6, v: .25 },
  { t: AT.c3 + .2, type: 'hum', dur: 3.6, f: 70, v: .45 },
  { t: AT.c4 + .3, type: 'hiss', dur: 3, v: .12 },
  { t: AT.c5 + 1.3, type: 'hiss', dur: 1.6, v: .3 },
  { t: AT.g4 + .4, type: 'creak', v: .5 },
  { t: AT.c6 + 4.5, type: 'ding', m: 81, v: .3 },
  { t: AT.g5, type: 'slam' },
]);
