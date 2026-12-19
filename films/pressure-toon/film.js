// סיר לחץ: "ככל שהאש חזקה יותר, המים הרותחים חמים יותר". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, quad, dot, seg, eo, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { steel: '#c3c9cf', steelS: '#9aa2ab', steelD: '#7d858e', black: '#2b2a2a', blackS: '#1c1b1b', rubber: '#26221f', water: '#7fb6d6', waterS: '#5d97bb', waterL: '#a9d3ea',
  steam: '#f4f8fb', potato: '#e3c27a', potatoS: '#c9a35a', carrot: '#e57a2e', carrotS: '#c45f1c', flameB: '#4a8fe8', flameY: '#ffd04a', flameO: '#f08a2c',
  glass: '#2a2a2e', glassS: '#1c1c20', tiles: '#eef0ea', tilesS: '#d5d8cf', wall: '#e9e1d2', grate: '#3a3634' };

// ───────── זמנים ─────────
const LIDDOWN = AT.c3 + .3, LOCK = AT.c3 + 1.15;
const pres = t => eio(seg(t, LOCK + .3, AT.c3 + 5.4));                 // 0 = לחץ האוויר בחוץ, 1 = פי שניים
const temp = t => t < AT.c4 + 2.2 ? 100 : Math.round(lerp(100, 120, eio(seg(t, AT.c4 + 2.2, AT.c4 + 4.4))));
const flame = t => t < PT.sw ? (t < AT.g1 + 1.2 ? .5 : 1) : t < AT.c3 ? 1 : t < AT.g3 + .6 ? .55 : t < AT.c6 - .5 ? 1.25 : .45;
const venting = t => t > AT.c5 + 1.8 && t < AT.c6 - .3;               // השסתום משחרר אדים בשריקה
const timer = t => 1 - .667 * eio(seg(t, AT.c4 + 5.2, AT.c4 + 6.8));   // זמן הבישול: לשליש

// ───────── להבות ─────────
function flames(cx, y, w, k, t, s = 1) {
  if (k <= 0) return;
  const n = Math.round(w / 34);
  for (let i = 0; i < n; i++) { const x = cx - w / 2 + (i + .5) * w / n, h = (34 + 26 * k) * s * (1 + .25 * Math.sin(q12(t) * 17 + i * 2.1)), lean = Math.sin(q12(t) * 9 + i) * 5 * s;
    shape([[x - 13 * s, y], [x + lean, y - h], [x + 13 * s, y]], { fill: C.flameB, lw: 4, shade: () => fillOnly([[x - 6 * s, y], [x + lean * .6, y - h * .55], [x + 6 * s, y]], k > 1 ? C.flameO : '#9cc8ff', { boil: .3 }) }); }
}

// ───────── המטבח (פתיחה) ─────────
function cooker(x, y, t, s = 1) {   // x = מרכז, y = תחתית הסיר
  push(); translate(x, y); scale(s);
  // ידיות
  shape(rr(-260, -178, 120, 30, 14), { fill: C.black, lw: 6 });
  shape(rr(140, -150, 90, 30, 14), { fill: C.black, lw: 6 });
  shape(rr(-150, -200, 300, 200, 26), { fill: C.steel, lw: 8, shade: () => { fillOnly(rect(70, -210, 90, 220), C.steelS, { boil: .3 }); fillOnly(rect(-120, -190, 26, 170), '#e6eaee', { boil: .3 }); } });
  shape(rect(-160, -214, 320, 22), { fill: C.steelS, lw: 7 });
  shape(K.spline([[-150, -214], [-90, -262], [90, -262], [150, -214]], true, 6), { fill: C.steel, lw: 7, shade: () => fillOnly(ell(60, -230, 80, 30, 16), C.steelS, { boil: .3 }) });
  // שסתום משקולת
  shape(rect(-8, -296, 16, 40), { fill: C.steelD, lw: 5 });
  push(); translate(0, -296); rotate(venting(t) ? Math.sin(q12(t) * 30) * .25 : 0); shape(rr(-20, -36, 40, 40, 10), { fill: C.black, lw: 6 }); pop();
  pop();
}
function kitchen(t) {
  K.room({ wall: C.wall, floor: '#a9825a', floorS: '#8d6a45', tiles: [760, 1180, C.tiles, C.tilesS] });
  K.counter(-300, 1200, 1180, { col: '#6f8a7a', colS: '#5b7465', slab: '#d8d2c6' });
  // כיריים: זכוכית שחורה, מבער וכפתורים
  shape(rect(520, 1168, 380, 16), { fill: C.glass, lw: 6 });
  for (const [x, on] of [[620, 1], [800, 0]]) shape(rr(x - 26, 1212, 52, 52, 26), { fill: '#e6e2da', lw: 6, shade: () => {} });
  push(); translate(620, 1238); rotate(t < AT.g1 + 1.2 ? -.4 : 1.9); shape(rect(-5, -22, 10, 24), { fill: INK, lw: 2 }); pop();
  push(); translate(800, 1238); rotate(-.4); shape(rect(-5, -22, 10, 24), { fill: INK, lw: 2 }); pop();
  shape(rect(600, 1150, 220, 22), { fill: C.grate, lw: 6 });
  flames(710, 1166, 260, flame(t), t, 1);
  if (flame(t) > .8) for (const sx of [-1, 1]) flames(710 + sx * 195, 1150, 50, 1, t + 1, 1);   // להבות שמלקקות את הדפנות
  cooker(710, 1150, t, 1.25);
  // אדים קלים
  for (let k = 0; k < 3; k++) { const ph = (t * .4 + k / 3) % 1; stroke(quad([710 + k * 8, 730 - ph * 200], [740 + Math.sin(t * 2 + k) * 30, 660 - ph * 200], [700, 600 - ph * 200]), 6, { line: '#ffffff', alpha: (1 - ph) * .8 }); }
  // מדף ועליו צנצנות
  shape(rect(-60, 520, 420, 18), { fill: '#8a6444', lw: 6 });
  for (const [x, c] of [[20, '#d9a441'], [120, '#b85c3c'], [220, '#7c9a52']]) shape(rr(x, 420, 70, 100, 12), { fill: c, lw: 6, shade: () => fillOnly(rect(x, 420, 70, 24), '#e9e4da', { boil: .3 }) });
}

// ───────── בתוך הסיר ─────────
const X0 = 80, X1 = 1000, TOP = 720, BOT = 1520, WY = 1060;     // דפנות, פני המים
function potInside(t) {
  // רקע: קיר המטבח והכיריים
  K.screenRect(C.wall);
  const tl = [];
  fillOnly(rect(-600, 300, 2400, 1300), C.tiles, { boil: 0 });
  for (let y = 300; y < 1600; y += 120) stroke([[-600, y], [2000, y]], 3, { line: C.tilesS, boil: .3 });
  for (let x = -600; x < 2000; x += 120) stroke([[x, 300], [x, 1560]], 3, { line: C.tilesS, boil: .3 });
  fillOnly(rect(-600, 1600, 2400, 800), C.glass, { boil: 0 }); fillOnly(rect(-600, 1660, 2400, 800), '#5b7465', { boil: 0 }); stroke([[-600, 1600], [2000, 1600]], 7); stroke([[-600, 1660], [2000, 1660]], 6);
  // מבער ולהבות מתחת לסיר
  shape(rect(140, 1588, 800, 22), { fill: C.grate, lw: 6 });
  flames(540, 1590, 740, flame(t), t, 1.3);
  // דופן הסיר בחתך: פלדה, תחתית עבה
  shape(rect(X0, TOP - 10, X1 - X0, BOT - TOP + 50), { fill: '#d6dde2', lw: 8 });
  fillOnly(rect(X0 + 30, TOP - 10, X1 - X0 - 60, BOT - TOP + 10), '#e7ecef', { boil: 0 });
  for (const x of [X0, X1 - 30]) shape(rect(x, TOP - 10, 30, BOT - TOP + 20), { fill: C.steel, lw: 7, shade: () => fillOnly(rect(x + 18, TOP - 10, 14, BOT - TOP + 20), C.steelS, { boil: .3 }) });
  shape(rect(X0, BOT, X1 - X0, 44), { fill: C.steelS, lw: 7, shade: () => fillOnly(rect(X0, BOT + 26, X1 - X0, 18), C.steelD, { boil: .3 }) });
  // ידיות
  shape(rr(X0 - 150, TOP + 60, 152, 46, 20), { fill: C.black, lw: 7 }); shape(rr(X1 - 2, TOP + 90, 120, 46, 20), { fill: C.black, lw: 7 });
  // מים
  const wv = k => WY + Math.sin(k * .03 + t * 5) * 6 * (1 + flame(t) * .5);
  const surf = []; for (let x = X0 + 30; x <= X1 - 30; x += 20) surf.push([x, wv(x)]);
  shape([...surf, [X1 - 30, BOT], [X0 + 30, BOT]], { fill: C.water, lw: 0, line: null, shade: () => fillOnly(rect(X0, BOT - 120, X1 - X0, 120), C.waterS, { boil: .3 }) });
  stroke(surf, 6, { line: C.waterS });
  // אוכל בתחתית
  for (const [x, y, r, c, cS] of [[220, 1440, 70, C.potato, C.potatoS], [380, 1460, 60, C.carrot, C.carrotS], [520, 1430, 80, C.potato, C.potatoS], [700, 1455, 64, C.carrot, C.carrotS], [860, 1440, 70, C.potato, C.potatoS], [300, 1340, 55, C.potato, C.potatoS], [620, 1330, 58, C.carrot, C.carrotS]])
    shape(ell(x, y, r, r * .72, 22, hash(x) * 2), { fill: c, lw: 6, shade: () => fillOnly(ell(x + r * .3, y + r * .3, r * .7, r * .5, 16), cS, { boil: .3 }) });
  // בועות אדים שנולדות בתחתית ועולות
  const nb = Math.round(10 + 14 * flame(t));
  for (let k = 0; k < nb; k++) { const sp = .45 + .25 * flame(t), ph = (t * sp + hash(k * 4.7)) % 1, x = X0 + 70 + hash(k * 9.1) * (X1 - X0 - 140) + Math.sin(ph * 9 + k) * 12, y = lerp(BOT - 20, WY + 10, ph);
    shape(ell(x, y, 6 + ph * 18, 6 + ph * 16, 16), { fill: C.waterL, lw: 4 }); }
}
// מולקולות שקופצות מפני המים: בסיר פתוח בורחות, בלחץ נדחפות בחזרה
function escapers(t, p) {
  for (let k = 0; k < 14; k++) { const per = 1.3 + hash(k) * .6, ph = ((t + hash(k * 3.3) * per) % per) / per, x = 140 + k * 58 + Math.sin(k) * 10;
    const H = lerp(420, 90, p);
    let y; if (p < .5) y = WY - ph * H * 1.6; else y = WY - 4 * H * ph * (1 - ph);
    const fade = p < .5 ? 1 - seg(ph, .7, 1) : 1;
    if (fade > 0) { dot(x, y, 10 * fade, INK); dot(x, y, 7 * fade, p < .5 && ph > .3 ? C.steam : C.waterL); } }
}
// אדים בחלל שמעל המים
function steam(t, p, open) {
  const n = Math.round(10 + 46 * p);
  for (let k = 0; k < n; k++) { let x, y;
    if (open) { const ph = (t * .25 + hash(k * 2.1)) % 1; x = X0 + 60 + hash(k * 5.3) * (X1 - X0 - 120) + Math.sin(t * 2 + k) * 20; y = lerp(WY - 30, 260, ph); }
    else { x = X0 + 50 + (hash(k * 5.3) * (X1 - X0 - 100) + t * (60 + hash(k) * 120) * (hash(k * 7) > .5 ? 1 : -1)); const wd = X1 - X0 - 100; x = X0 + 50 + Math.abs(((x - X0 - 50) % (2 * wd) + 2 * wd) % (2 * wd) - wd);
      y = TOP + 40 + hash(k * 8.7) * (WY - TOP - 80) + Math.sin(t * 3 + k * 2) * 26; }
    dot(x, y, 10, INK); dot(x, y, 7.5, C.steam); }
}
function lid(t) {
  const d = eo(seg(t, LIDDOWN, LOCK - .1)), y = lerp(-330, 0, d), a = lerp(-.12, 0, d);
  push(); translate(540, TOP + y); rotate(a);
  // אטם גומי בשפה
  shape(rr(-468, -20, 936, 26, 12), { fill: C.rubber, lw: 6 });
  shape(K.spline([[-470, -18], [-380, -92], [380, -92], [470, -18]], true, 8), { fill: C.steel, lw: 8, shade: () => { fillOnly(ell(180, -60, 200, 40, 20), C.steelS, { boil: .3 }); fillOnly(ell(-260, -70, 90, 12, 14), '#eef2f5', { boil: .2 }); } });
  // זיזי נעילה
  for (const sx of [-1, 1]) { const lx = sx * (472 + (1 - eo(seg(t, LOCK - .05, LOCK + .15))) * 0); shape(rr(sx > 0 ? lx - 4 : lx - 34, -26, 38, 40, 8), { fill: C.steelD, lw: 6 }); }
  // ידית המכסה
  shape(rr(-200, -132, 400, 34, 16), { fill: C.black, lw: 7 });
  // מד לחץ
  const p = pres(t), gx = -300, gy = -150;
  shape(rect(gx - 8, gy + 30, 16, 40), { fill: C.steelD, lw: 5 });
  shape(ell(gx, gy, 64, 64, 36), { fill: '#fbfaf6', lw: 7, shade: () => fillOnly(ell(gx, gy + 40, 64, 30, 20), '#ece8de', { boil: .2 }) });
  for (let i = 0; i <= 4; i++) { const an = Math.PI * (.8 + i * .35); stroke([[gx + Math.cos(an) * 44, gy + Math.sin(an) * 44], [gx + Math.cos(an) * 56, gy + Math.sin(an) * 56]], 4); }
  K.text('1', gx + Math.cos(Math.PI * .8) * 30, gy + Math.sin(Math.PI * .8) * 30 - 2, { font: '800 24px Heebo' });
  K.text('2', gx + Math.cos(Math.PI * 2.2) * 30, gy + Math.sin(Math.PI * 2.2) * 30 - 2, { font: '800 24px Heebo' });
  const na = Math.PI * (.8 + 1.4 * p) + (venting(t) ? Math.sin(q12(t) * 25) * .04 : 0);
  stroke([[gx, gy], [gx + Math.cos(na) * 48, gy + Math.sin(na) * 48]], 7, { line: '#c8402e' }); dot(gx, gy, 8);
  // שסתום משקולת ושסתום ביטחון
  shape(rect(-10, -150, 20, 64), { fill: C.steelD, lw: 5 });
  push(); translate(0, -150); rotate(venting(t) ? Math.sin(q12(t) * 30) * .3 : 0); translate(0, venting(t) ? -6 - Math.abs(Math.sin(q12(t) * 30)) * 8 : 0);
  shape(rr(-30, -54, 60, 56, 14), { fill: C.black, lw: 7, shade: () => fillOnly(rect(10, -60, 24, 70), C.blackS, { boil: .3 }) }); pop();
  shape(rr(250, -112, 40, 30, 8), { fill: P.brass, lw: 5 }); shape(rr(258, -132, 24, 24, 6), { fill: '#d64a3a', lw: 5 });
  pop();
  return y;
}
function steamJet(t, k) {
  if (k <= 0) return;
  for (let i = 0; i < 9; i++) { const ph = (t * 1.6 + i / 9) % 1, x = 540 + (i % 2 ? 1 : -1) * (30 + ph * 220), y = TOP - 240 - ph * 260 + Math.sin(i + t * 6) * 10;
    shape(ell(x, y, 20 + ph * 50, 16 + ph * 36, 18), { fill: C.steam, lw: 5, alpha: (1 - ph) * k }); }
}
function thermoIn(t) {
  const T = temp(t);
  K.thermo(800, 1400, `‎${T}°`, (T - 20) / 110, { s: .9, hot: T > 100 ? '#d8402a' : P.heat });
}
function clockDial(t, on) {
  if (on <= 0) return;
  const x = 860, y = 600, r = 66 * on, f = timer(t);
  shape(ell(x, y, r + 8, r + 8, 30), { fill: '#fbfaf6', lw: 7 });
  const pts = [[x, y]]; for (let i = 0; i <= 30; i++) { const a = -Math.PI / 2 + i / 30 * TAU * f; pts.push([x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .86]); }
  shape(pts, { fill: '#f0b24a', lw: 5 });
  shape(rr(x - 12, y - r - 26, 24, 18, 5), { fill: C.steelD, lw: 5 });
}

// ───────── מצלמה ─────────
const WIDE = [540, 1100, .95];
const SH = [...K.introShots([560, 1120, 1.02], [480, 1190, 1.38], [710, 1040]),
  [PT.sw, WIDE, [540, 1090, .98]],
  [AT.c2 + 1.4, [570, 1050, 1.3], [570, 1040, 1.36]],
  [AT.g2 - .1, [390, 880, 1.9], [390, 880, 1.94]],
  [AT.c3, [540, 820, 1.0], [540, 840, 1.08]],
  [AT.c4, [580, 1060, 1.28], [590, 1040, 1.32]],
  [AT.c4 + 4.9, [700, 900, 1.25], [700, 900, 1.3]],
  [AT.g3 - .3, WIDE, [540, 1080, 1.0]],
  [AT.g4 - .1, [400, 870, 1.9], [400, 870, 1.95]],
  [AT.c6 - .6, [520, 1000, 1.15], [520, 990, 1.22]]];
K.shake(LOCK, .3, 14); K.shake(AT.g4, .5, 12);

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    kitchen(t);
    K.CUBE(190, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(410, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    K.portalAt(710, 1040, t, 120);
  } else {
    potInside(t);
    const p = pres(t), open = t < LOCK;
    escapers(t, open ? 0 : p);
    steam(t, open ? .35 : .2 + .8 * p, open);
    thermoIn(t);
    // מתקן אידוי: עליו עומדים
    for (const x of [190, 590]) shape(rect(x, 1040, 14, BOT - 1040), { fill: C.steelS, lw: 5 });
    shape(rr(150, 1026, 480, 18, 8), { fill: C.steel, lw: 6, shade: () => { for (let k = 0; k < 14; k++) dot(170 + k * 33, 1035, 4, C.steelD); } });
    const cold = t >= AT.c6;
    const scared = t >= AT.g4 - .4 && t < AT.c6;
    K.CUBE(270, 1026, .4, 1, t, { mood: cold ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: t >= AT.c6 ? [.9, -.1] : [.5, -.5] });
    K.GUY(450, 1026, .38, -1, t, { mood: scared ? 'panic' : cold ? 'calm' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.6], ...(scared ? { armR: [100, -560], armL: [-100, -560] } : {}) });
    lid(t);
    steamJet(t, venting(t) ? 1 : 0);
    if (open && t > AT.c2) for (let k = 0; k < 4; k++) { const ph = (t * .5 + k / 4) % 1; stroke(quad([200 + k * 200, 600 - ph * 300], [240 + k * 200 + Math.sin(t * 2 + k) * 40, 520 - ph * 300], [190 + k * 200, 440 - ph * 300]), 7, { line: '#ffffff', alpha: (1 - ph) * .9 }); }
    clockDial(t, t > AT.c4 + 4.9 && t < AT.g3 - .3 ? eo(seg(t, AT.c4 + 4.9, AT.c4 + 5.2)) : 0);
  }
  pop();
}
const ev = [
  { t: .4, type: 'whoosh', dur: .8, v: .3 }, { t: AT.g1 + 1.2, type: 'clack', v: .6 }, { t: AT.g1 + 1.25, type: 'whoosh', dur: 1.2, v: .45 },
  { t: .6, type: 'bubbles', dur: 4.5, rate: 6, v: .15 },
  { t: PT.sw + .3, type: 'bubbles', dur: 9, rate: 9, v: .25 },
  { t: AT.c2 + 4.5, type: 'hiss', dur: 3, v: .12 },
  { t: LIDDOWN, type: 'whoosh', dur: .8, v: .3 }, { t: LOCK, type: 'slam' }, { t: LOCK + .25, type: 'clack', v: .7 },
  { t: LOCK + .6, type: 'sweep', dur: 3.6, f0: 140, f1: 420, v: .12 },
  { t: AT.c4 + 2.2, type: 'sweep', dur: 2.2, f0: 300, f1: 800, v: .12 }, { t: AT.c4 + 4.4, type: 'ding', m: 84, v: .3 },
  { t: AT.c4 + 5.2, type: 'tick', v: .5 }, { t: AT.c4 + 6.8, type: 'ding', m: 88, v: .3 },
  { t: AT.g3 + .4, type: 'whoosh', dur: 1.2, v: .45 }, { t: AT.g3 + .5, type: 'bubbles', dur: 7, rate: 14, v: .3 },
  { t: AT.c5 + 1.8, type: 'hiss', dur: 6, v: .35 }, { t: AT.c5 + 1.9, type: 'sweep', dur: 5.6, f0: 2050, f1: 2150, v: .14 },
];
K.run(render, ev);
