// שעון קוורץ: "שעון מכני יקר מדויק יותר משעון קוורץ זול". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, dot, seg, eo, eio, back, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { case: '#3d4046', caseS: '#33363b', rib: '#4a4e55', pcb: '#2f6b45', pcbS: '#25573a', trace: '#c79a4a', can: '#c9ced4', canS: '#9aa1a9', canIn: '#7f868f',
  qz: '#ece6f2', qzS: '#d2c9e0', elec: '#d9b24a', chip: '#24262b', chipS: '#1a1b1f', die: '#3b4a5e', dieS: '#33415a', leg: '#c5ccd3', lampOff: '#4b5568', lamp: '#ffd34d',
  bat: '#2f6fb5', batS: '#245a94', yoke: '#7d838b', yokeS: '#666c74', copper: '#c87a4a', copperS: '#a35f36', gear: '#f1efe9', gearS: '#d6d2c8', face: '#fbf8f0', gold: '#d4a94a', goldS: '#b08830', zap: '#ffe066' };
const FLOOR = 1450;

// ───────── הסלון (פתיחה) ─────────
function clockFace(x, y, R, { rim = '#f4f4f2', rimS = '#d8d8d4', face = C.face, sec = null, minA = 0, hrA = 0, err = 0, errCol = P.coral } = {}) {
  shape(ell(x, y, R, R, 50), { fill: rim, lw: 8, shade: () => fillOnly(ell(x + R * .25, y + R * .2, R, R, 40), rimS, { boil: .3 }) });
  shape(ell(x, y, R * .86, R * .86, 50), { fill: face, lw: 6 });
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; stroke([[x + Math.cos(a) * R * .72, y + Math.sin(a) * R * .72], [x + Math.cos(a) * R * .8, y + Math.sin(a) * R * .8]], k % 3 ? 5 : 9); }
  if (err) { const a0 = minA - Math.PI / 2 - err; fillOnly([[x, y], ...K.arc(x, y, R * .7, R * .7, a0, a0 + err, 12)], errCol, { boil: .2, alpha: .8 }); }
  const hand = (a, L, w, col) => stroke([[x - Math.cos(a - Math.PI / 2) * L * .15, y - Math.sin(a - Math.PI / 2) * L * .15], [x + Math.cos(a - Math.PI / 2) * L, y + Math.sin(a - Math.PI / 2) * L]], w, { line: col });
  hand(hrA, R * .45, 12, INK); hand(minA, R * .66, 8, INK);
  if (sec != null) hand(sec, R * .74, 4, P.coral);
  dot(x, y, R * .06);
}
function livingRoom(t) {
  K.room({ wall: '#e9e2d4', floor: '#a47a52', floorS: '#8a6340' });
  K.counter(520, 1160, 1180, { col: '#7b5539', colS: '#644329', slab: '#8e6646' });
  // השעון היקר מתחת לכיפת זכוכית
  shape(rect(610, 1160, 140, 22), { fill: '#5a3d2a', lw: 6 });
  shape(rr(668, 1060, 24, 100, 6), { fill: '#5a3d2a', lw: 5 });
  shape([[650, 1020], [710, 1020], [700, 1150], [660, 1150]], { fill: '#6b4a32', lw: 5 });
  clockFace(680, 1040, 46, { rim: C.gold, rimS: C.goldS, minA: 1.2, hrA: 4.4 });
  shape([...K.arc(680, 1040, 80, 120, Math.PI, TAU, 20), [760, 1160], [600, 1160]], { fill: 'rgba(210,235,245,.35)', lw: 6 });
  fillOnly(rr(620, 960, 14, 120, 7), 'rgba(255,255,255,.6)', { boil: .2 });
  // שעון הקיר הזול: מחוג שניות קופץ כל שנייה
  clockFace(800, 700, 150, { sec: Math.floor(t) / 60 * TAU, minA: 2.1, hrA: 5.2 });
  // תמונה על הקיר ועציץ
  shape(rr(110, 520, 220, 170, 8), { fill: '#7b5539', lw: 7, shade: () => {} }); shape(rr(128, 538, 184, 134, 4), { fill: '#9fc6d8', lw: 5, shade: () => { fillOnly([[128, 672], [200, 590], [260, 650], [312, 600], [312, 672]], '#6f9a5c', { boil: .3 }); } });
  shape(rr(980, 1110, 90, 70, 10), { fill: '#c4643c', lw: 6 }); for (let k = 0; k < 4; k++) shape(spline([[1025, 1110], [990 + k * 25, 1010 - (k % 2) * 30], [1010 + k * 18, 1110]], true, 5), { fill: '#5f8d4e', lw: 5 });
}

// ───────── בתוך השעון ─────────
const TINE = (sx, b) => { const pts = []; const x0 = sx < 0 ? 250 : 370;
  for (let k = 0; k <= 10; k++) { const y = 1150 - k * 67, h = k / 10; pts.push([x0 + sx * b * h * h, y]); }
  const right = pts.map(([x, y]) => [x + 80, y]).reverse(); return [...pts, ...right]; };
const WIRE = K.path([[300, 1330], [300, 1480], [600, 1480], [980, 1480], [1000, 1470], [1000, 1050], [1060, 1050]]);
const BATW = K.path([[880, 1395], [940, 1395], [940, 1480], [600, 1480], [420, 1480], [420, 1330]]);
const OUTW = K.path([[2200, 1050], [2300, 1050], [2300, 1255], [2450, 1255]]);
function backdrop() {
  K.screenRect(C.case);
  for (let x = -1000; x < 6000; x += 180) fillOnly(rect(x, -600, 40, 2100), C.rib, { boil: 0 });
  shape(rect(-1000, FLOOR, 7000, 900), { fill: C.pcb, lw: 8, shade: () => { fillOnly(rect(-1000, FLOOR + 120, 7000, 800), C.pcbS, { boil: 0 }); for (let k = 0; k < 40; k++) dot(-900 + k * 170, FLOOR + 60, 9, C.trace); } });
}
function crystal(t, s) {
  // הקופסית הכסופה, פתוחה לחצי
  shape(rr(150, 400, 400, 1000, 70), { fill: C.canIn, lw: 8, shade: () => fillOnly(rect(150, 400, 80, 1000), C.canS, { boil: .3 }) });
  shape(rr(130, 1300, 440, 100, 20), { fill: C.can, lw: 7 });
  for (const x of [300, 420]) stroke([[x, 1400], [x, FLOOR]], 10, { line: C.leg });
  // מזלג הקוורץ
  const b = s.bend + s.vib;
  for (const sx of [-1, 1]) { const pts = TINE(sx, b);
    shape(pts, { fill: C.qz, lw: 7, shade: () => { fillOnly(rect(sx < 0 ? 300 : 420, 400, 40, 800), C.qzS, { boil: .3 }); } });
    const ex = (sx < 0 ? 290 : 410); stroke([[ex + sx * b * .05, 1100], [ex + sx * b * .7, 560]], 8, { line: C.elec, boil: .3 });
    if (s.vibA > 0) { const tx = (sx < 0 ? 290 : 410) + sx * Math.abs(b); for (let k = 0; k < 3; k++) stroke(K.arc(tx, 480, 70 + k * 22, 30 + k * 10, sx < 0 ? Math.PI * .8 : -Math.PI * .2, sx < 0 ? Math.PI * 1.2 : Math.PI * .2, 6), 5, { line: '#e9e2f5', boil: .4 }); } }
  shape(rr(240, 1140, 220, 170, 20), { fill: C.qz, lw: 7, shade: () => fillOnly(rect(400, 1130, 80, 200), C.qzS, { boil: .3 }) });
  shape(rr(270, 1200, 160, 40, 10), { fill: C.elec, lw: 5 });
  // מתח: נקודות צהובות נכנסות או יוצאות
  if (s.zIn > 0 || s.zOut > 0) for (let k = 0; k < 10; k++) { const ph = (k / 10 + t * .9) % 1, u = s.zIn > 0 ? 1 - ph : ph, [x, y] = WIRE.at(u * .62); dot(x, y, 13, INK); dot(x, y, 10, C.zap); }
  if (s.zOut > 0) for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + q12(t) * 3; stroke([[350 + Math.cos(a) * 140, 800 + Math.sin(a) * 200], [350 + Math.cos(a) * 175, 800 + Math.sin(a) * 240]], 6, { line: C.zap }); }
}
function battery(t, s) {
  shape(rr(560, 1340, 320, 110, 20), { fill: C.bat, lw: 8, shade: () => { fillOnly(rect(560, 1410, 320, 50), C.batS, { boil: .3 }); fillOnly(rect(800, 1330, 90, 130), C.can, { boil: .3 }); } });
  stroke([[800, 1340], [800, 1450]], 6); shape(rr(878, 1372, 18, 46, 6), { fill: C.can, lw: 5 });
  K.text('+', 845, 1395, { font: '900 54px Heebo', fill: INK });
  if (s.batt > 0) for (let k = 0; k < 6; k++) { const ph = (k / 6 + t * .8) % 1, [x, y] = BATW.at(ph); dot(x, y, 12, INK); dot(x, y, 9, C.zap); }
}
function lampState(i, t, act) {
  if (!act) return 0;
  const f = 32768 / Math.pow(2, i);
  if (f > 9) return hash(Math.floor(t * 24) * 1.37 + i * 7.1) > .45 ? 1 : .25;
  return ((t * f) % 1) < .5 ? 1 : 0;
}
function chip(t, s) {
  for (let k = 0; k < 16; k++) { stroke([[1040 + k * 76, 1300], [1040 + k * 76, FLOOR]], 12, { line: C.leg }); }
  shape(rr(1000, 800, 1240, 500, 30), { fill: C.chip, lw: 8, shade: () => fillOnly(rect(1000, 1210, 1240, 100), C.chipS, { boil: .3 }) });
  shape(rr(1040, 860, 1160, 330, 16), { fill: C.die, lw: 6, shade: () => { for (let k = 0; k < 12; k++) stroke([[1040, 880 + k * 28], [2200, 880 + k * 28]], 2, { line: C.dieS }); } });
  // הכניסה: גל מהיר מהגביש
  if (s.osc) { const p = []; for (let k = 0; k <= 16; k++) p.push([1046 + k * 3, 1050 + (k % 2 ? -22 : 22)]); stroke(p, 5, { line: C.zap }); }
  for (let i = 1; i <= 15; i++) { const x = 1060 + i * 72, act = t >= s.act0 + i * .3, v = lampState(i, t, act && s.osc);
    shape(rr(x - 28, 1022, 56, 56, 10), { fill: '#2a3444', lw: 5 });
    shape(ell(x, 1050, 18, 18, 16), { fill: v > .5 ? C.lamp : v > 0 ? '#9a8a4a' : C.lampOff, lw: 4 });
    if (i < 15) { const cl = act ? '#ffffff' : '#7c879a'; stroke([[x + 22, 990], [x + 36, 990]], 4, { line: cl, boil: 0 }); dot(x + 29, 982, 2.6, cl); dot(x + 29, 998, 2.6, cl); K.text('2', x + 48, 991, { font: '800 24px Heebo', fill: cl }); } }
  if (s.osc) { const v = lampState(15, t, t >= s.act0 + 4.5); if (v > .5) for (let k = 0; k < 2; k++) stroke(K.ell(2140, 1050, 38 + k * 16, 38 + k * 16, 24), 5, { line: C.lamp, boil: .5 }); }
}
function motor(t, s) {
  const steps = s.steps, frac = s.stepFrac;
  // מחוגה ומחוג השניות
  clockFace(3000, 560, 300, { sec: (steps + frac) / 60 * TAU + .5, minA: 1.0, hrA: 5.6 });
  // גלגלי שיניים
  const gear = (x, y, R, a, n) => { const p = []; for (let k = 0; k < n * 2; k++) { const r = k % 2 ? R : R * .86, b = a + k / (n * 2) * TAU; p.push([x + Math.cos(b) * r, y + Math.sin(b) * r]); } shape(p, { fill: C.gear, lw: 6, shade: () => fillOnly(ell(x + R * .3, y + R * .2, R * .7, R * .7, 20), C.gearS, { boil: .3 }) }); dot(x, y, 8); };
  const ra = (steps + eo(frac)) * Math.PI;
  gear(2960, 1020, 110, -ra * .25, 18); gear(3000, 870, 70, ra * .5, 12);
  stroke([[3000, 870], [3000, 560]], 10, { line: C.leg });
  // סליל ומגנט
  shape([[2440, 1150], [2780, 1150], [2780, 1190], [2480, 1190], [2480, 1320], [2780, 1320], [2780, 1360], [2440, 1360]], { fill: C.yoke, lw: 7 });
  const glow = s.coil;
  shape(rr(2500, 1180, 200, 150, 14), { fill: glow ? '#e8a06a' : C.copper, lw: 7, shade: () => { for (let k = 0; k < 9; k++) stroke([[2510 + k * 21, 1182], [2516 + k * 21, 1328]], 4, { line: C.copperS }); } });
  push(); translate(2860, 1255); rotate(ra);
  shape(K.arc(0, 0, 72, 72, -Math.PI / 2, Math.PI / 2, 16), { fill: P.coral, lw: 6 }); shape(K.arc(0, 0, 72, 72, Math.PI / 2, Math.PI * 1.5, 16), { fill: '#3f72c4', lw: 6 }); dot(0, 0, 10);
  pop();
  if (glow) for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + q12(t) * 2; stroke([[2600 + Math.cos(a) * 110, 1255 + Math.sin(a) * 100], [2600 + Math.cos(a) * 140, 1255 + Math.sin(a) * 125]], 6, { line: C.zap }); }
  // דחף שנע מהשבב אל הסליל
  if (s.pulseU >= 0) { const [x, y] = OUTW.at(Math.min(.999, s.pulseU)); dot(x, y, 18, INK); dot(x, y, 14, C.zap); }
}
function wires(t) {
  for (const W of [WIRE, BATW, OUTW]) K.tube(W.pts, 10, C.trace, null, { boil: .3 });
}
function compare(t, s) {
  // לוח שנה תלוש וזמן שרץ
  shape(rr(4080, 140, 240, 240, 16), { fill: '#ffffff', lw: 7, shade: () => fillOnly(rect(4080, 140, 240, 60), P.coral, { boil: .2 }) });
  for (const x of [4140, 4260]) shape(rr(x - 8, 120, 16, 44, 8), { fill: C.leg, lw: 4 });
  K.text('‎' + s.day, 4200, 295, { font: '900 110px Heebo', fill: INK });
  if (s.flip > .05 && s.flip < .6) shape([[4080, 200], [4320, 200], [4320 - 30 * s.flip, 200 - 120 * s.flip], [4080 + 20 * s.flip, 200 - 110 * s.flip]], { fill: '#f1eee6', lw: 6 });
  // שעון מכני יקר: זהב, גלגל איזון שמתנדנד
  const base = s.spin;
  push(); translate(3920, 760);
  shape(rr(-70, -330, 140, 120, 30), { fill: '#6b4a32', lw: 6 }); shape(rr(-70, 210, 140, 120, 30), { fill: '#6b4a32', lw: 6 });
  pop();
  clockFace(3920, 760, 230, { rim: C.gold, rimS: C.goldS, face: '#f3ead2', minA: base + s.errM, hrA: base / 12, err: s.errM });
  push(); translate(3920, 860); rotate(Math.sin(t * 9) * .9);
  stroke(K.ell(0, 0, 44, 44, 20), 6, { line: C.goldS }); stroke([[-44, 0], [44, 0]], 5, { line: C.goldS }); pop();
  // שעון קוורץ זול
  clockFace(4480, 760, 210, { minA: base + s.errQ, hrA: base / 12, err: s.errQ });
}
function state(t) {
  const s = {};
  s.zIn = env(t, AT.c2 + 1.6, AT.c2 + 3.2, .1, .2); s.zOut = env(t, AT.c2 + 4.5, AT.c2 + 5.7, .1, .2);
  s.bend = 46 * env(t, AT.c2 + 1.8, AT.c2 + 4.6, .4, .5);
  const vibOn = t >= AT.c3 ? 1 : 0; s.vibA = vibOn;
  s.vib = vibOn ? 26 * (Math.floor(t * 24) % 2 ? 1 : -1) : 0;
  s.batt = t >= AT.c3 + 5.1 && t < AT.g2 + 1 ? 1 : 0;
  s.osc = t >= AT.c3; s.act0 = t < AT.c4 + .5 ? -100 : AT.c4 + .5;
  s.tagN = t >= AT.c3 + 2.5;
  // מנוע: דחף בכל שנייה
  const P0 = AT.c5 + .3, k = (t - P0);
  s.steps = t < P0 ? 0 : Math.floor(k) + 1; s.stepFrac = t < P0 ? 1 : Math.min(1, (k % 1) / .15);
  s.coil = t >= P0 && (k % 1) < .25; s.pulseU = t >= P0 - .3 && ((k + .3) % 1) < .3 ? ((k + .3) % 1) / .3 : -1;
  // השוואה
  const d = eio(seg(t, AT.c6 + .4, AT.c6 + 6.4)); s.day = 1 + Math.floor(d * 29); s.flip = ((d * 29) % 1);
  s.spin = d * 29 * 2 * TAU * .5; s.errM = d * 1.25; s.errQ = d * .045;
  return s;
}
function inside(t) {
  const s = state(t);
  backdrop(); wires(t);
  crystal(t, s); battery(t, s); chip(t, s); motor(t, s);
  if (s.tagN && t < AT.c5) K.tag('‎32,768 בשנייה', 360, 330, { size: 48, bg: '#ffffff', fill: INK });
  if (t >= AT.c4 + .4 && t < AT.c5) K.tag('‎32,768', 1100, 740, { size: 44, bg: '#ffffff', fill: INK });
  if (t >= AT.c4 + 5 && t < AT.c5) K.tag('‎1', 2140, 740, { size: 44, bg: '#ffffff', fill: INK });
  compare(t, s);
  return s;
}

// ───────── מצלמה ─────────
const S1 = [520, 900, 1.0];
const SH = [...K.introShots([560, 1120, 1.02], [480, 1190, 1.38], [800, 700]),
  [PT.sw, S1, [520, 890, 1.03]],
  [AT.c3 + 4.8, [700, 1050, 1.35], [700, 1050, 1.4]],
  [AT.g2 - .05, [730, 1170, 2.0], [730, 1170, 2.05]],
  [AT.c4, [1620, 1060, .85], [1620, 1050, .88]],
  [AT.c4 + 6.2, [1960, 1060, 1.25], [1960, 1060, 1.3]],
  [AT.c5, [2720, 860, .9], [2720, 850, .93]],
  [AT.g3 - .05, [2340, 1180, 2.0], [2340, 1180, 2.05]],
  [AT.c6, [4150, 850, .85], [4150, 840, .88]],
  [AT.g4 - .05, [3720, 1180, 2.1], [3720, 1180, 2.15]],
  [AT.c7 - .8, [560, 950, 1.1], [560, 950, 1.17]]];
K.shake(AT.g4 + .05, .4, 14);

function cast(t) {
  if (t < AT.c4) return { c: [650, 1340, .45, 1], g: [790, 1340, .45, -1] };
  if (t < AT.c5) return { c: [2050, FLOOR, .45, -1], g: [1890, FLOOR, .45, -1] };
  if (t < AT.c6) return { c: [2230, FLOOR, .45, 1], g: [2360, FLOOR, .45, 1] };
  if (t < AT.c7 - .8) return { c: [3590, FLOOR, .45, 1], g: [3720, FLOOR, .45, 1] };
  return { c: [650, 1340, .45, 1], g: [790, 1340, .45, -1] };
}
function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    livingRoom(t);
    K.CUBE(190, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.4] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(410, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.4] : [.6, -.3] });
    K.portalAt(800, 700, t, 130);
  } else {
    inside(t);
    const { c, g } = cast(t);
    let gm = K.talking('GUY', t) ? 'curious' : 'neutral';
    if (t >= AT.g3 && t < AT.c6) gm = 'proud';
    if (t >= AT.g4 - .1 && t < AT.c7) gm = 'surprised';
    if (t >= AT.c6 + 6.0 && t < AT.g4) gm = 'surprised';
    if (t >= AT.c7) gm = 'calm';
    K.CUBE(c[0], c[1], c[2], c[3], t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [.6, -.6] });
    K.GUY(g[0], g[1], g[2], g[3], t, { mood: gm, look: [.6, -.7] });
  }
  pop();
}
const ticks = []; for (let k = 0; k < 5; k++) ticks.push({ t: AT.c5 + .3 + k, type: 'tick', v: .7 });
K.run(render, [
  ...[1, 2, 3, 4, 5, 6, 7].map(k => ({ t: k - .1, type: 'tick', v: .35 })),
  { t: AT.c2 + 1.6, type: 'sweep', dur: 1.4, f0: 300, f1: 700, v: .15 },
  { t: AT.c2 + 4.5, type: 'sweep', dur: 1.0, f0: 700, f1: 300, v: .15 },
  { t: AT.c3, type: 'hum', dur: 5.5, f: 420, v: .08 },
  { t: AT.c3 + 5.1, type: 'beep', f: 1800, d: .08, v: .15 },
  { t: AT.c4 + .5, type: 'sweep', dur: 4.5, f0: 1800, f1: 120, v: .15 },
  ...[0, 1, 2].map(k => ({ t: AT.c4 + 6.2 + k, type: 'beep', f: 1400, d: .06, v: .15 })),
  ...ticks,
  { t: AT.c6 + .4, type: 'whoosh', dur: 6, v: .2 },
  { t: AT.g4, type: 'thump', v: .6 },
]);
