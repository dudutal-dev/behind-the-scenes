// שעון קוורץ: "שעון מכני יקר מדויק יותר משעון קוורץ זול". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, dot, seg, eo, eio, back, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { case: '#3d4046', caseS: '#33363b', rib: '#4a4e55', pcb: '#2f6b45', pcbS: '#25573a', trace: '#c79a4a', can: '#c9ced4', canS: '#9aa1a9', canIn: '#7f868f',
  qz: '#ece6f2', qzS: '#d2c9e0', elec: '#d9b24a', chip: '#24262b', chipS: '#1a1b1f', die: '#3b4a5e', dieS: '#33415a', leg: '#c5ccd3', lampOff: '#4b5568', lamp: '#ffd34d',
  bat: '#2f6fb5', batS: '#245a94', yoke: '#7d838b', yokeS: '#666c74', copper: '#c87a4a', copperS: '#a35f36', gear: '#f1efe9', gearS: '#d6d2c8', face: '#fbf8f0', gold: '#d4a94a', goldS: '#b08830', zap: '#ffe066' };
const FLOOR = 1450;
const gl = (pts, a = .8, w = 5) => stroke(pts, w, { line: '#ffffff', boil: .1, alpha: a });
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }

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
  K.lightPool(820, 760, 380, 'rgba(255,246,220,1)', .45);
  K.counter(560, 1180, 1180, { col: '#7b5539', colS: '#644329', slab: '#8e6646' });
  // the cheap quartz wall clock: black plastic rim, white dial, red second hand that jumps once a second, glass glare
  const CX = 820, CY = 830, R = 86;
  shape(ell(CX + 6, CY + 8, R + 4, R + 4, 40), { fill: 'rgba(40,30,20,.25)', stroke: false });
  clockFace(CX, CY, R, { rim: '#2c2f35', rimS: '#1d1f23', sec: Math.floor(t) / 60 * TAU, minA: 2.1, hrA: 5.2 });
  fillOnly([[CX - 50, CY - 62], [CX - 20, CY - 72], [CX - 70, CY + 20], [CX - 76, CY - 6]], '#ffffff', { boil: 0, alpha: .45 });
  K.text('QUARTZ', CX, CY + 30, { font: '700 13px Heebo', fill: '#6b6f78' });
  // a framed picture
  shape(rr(110, 640, 220, 170, 8), { fill: '#7b5539', lw: 7 }); shape(rr(128, 658, 184, 134, 4), { fill: '#9fd3ea', lw: 5, shade: () => { fillOnly([[128, 792], [200, 710], [260, 770], [312, 720], [312, 792]], '#5aa04e', { boil: .3 }); dot(270, 690, 12, '#ffd24a'); } });
  // the expensive mechanical watch, in an open presentation box on the sideboard
  watchBox(640, 1180, t);
  // a potted plant
  shape([[1000, 1180], [1080, 1180], [1070, 1110], [1010, 1110]], { fill: '#d0683e', lw: 6, shade: () => fillOnly(rect(1000, 1110, 80, 12), '#a94f2c', { boil: 0 }) });
  for (const [a, l] of [[-.6, 90], [-.25, 120], [.1, 130], [.45, 100], [.8, 76]]) { push(); translate(1040, 1112); rotate(a); shape(spline([[0, 0], [-16, -l * .5], [0, -l], [16, -l * .5]]), { fill: '#4fae4a', lw: 4, shade: () => stroke([[0, -4], [0, -l + 10]], 2, { line: '#2f7d33', boil: 0 }) }); pop(); }
}
// open watch box: lid tilted back (its inside satin face visible, far edge shorter), velvet cushion, the watch wrapped round it
function watchBox(x, y, t) {
  const w = 150, h = 54;
  // lid: hinged at the back top edge, opened past vertical; seen from the front it is a trapezoid
  shape([[x + 4, y - h], [x + w - 4, y - h], [x + w - 14, y - h - 96], [x + 14, y - h - 96]], { fill: '#3a1f14', lw: 6 });
  shape([[x + 14, y - h - 6], [x + w - 14, y - h - 6], [x + w - 22, y - h - 88], [x + 22, y - h - 88]], { fill: '#efe6d2', lw: 4, shade: () => fillOnly([[x + 22, y - h - 88], [x + 60, y - h - 88], [x + 44, y - h - 6], [x + 14, y - h - 6]], '#ffffff', { boil: 0, alpha: .5 }) });
  // box body: lacquered wood with a gloss streak and a brass clasp
  shape(rr(x, y - h, w, h, 6), { fill: '#5a2e1c', lw: 6, shade: () => { fillOnly(rect(x + w - 30, y - h, 30, h), '#45221a', { boil: 0 }); gl([[x + 8, y - h + 8], [x + w - 40, y - h + 8]], .6, 3); } });
  shape(rr(x + w / 2 - 10, y - h + 14, 20, 14, 3), { fill: '#e2b54c', lw: 3 });
  shape(rr(x + 10, y - h - 14, w - 20, 22, 8), { fill: '#7a1f2c', lw: 5 });   // velvet lining
  // the cushion and the watch: leather strap, gold case with lugs and crown, white dial, sapphire glare
  shape(ell(x + w / 2, y - h - 18, 40, 22, 20), { fill: '#8a2433', lw: 5 });
  const wx = x + w / 2, wy = y - h - 40;
  shape(rr(wx - 16, wy - 2, 32, 46, 6), { fill: '#6b3a1f', lw: 4, shade: () => { for (let k = 0; k < 4; k++) dot(wx, wy + 12 + k * 9, 2, '#3a1f10'); } });
  for (const s of [-1, 1]) shape([[wx - 16, wy + s * 26], [wx + 16, wy + s * 26], [wx + 14, wy + s * 34], [wx - 14, wy + s * 34]], { fill: C.gold, lw: 4 });
  shape(rr(wx + 26, wy - 5, 8, 10, 3), { fill: C.gold, lw: 3 });
  shape(ell(wx, wy, 30, 30, 28), { fill: C.gold, lw: 5, shade: () => { fillOnly(ell(wx + 8, wy + 6, 24, 24, 20), C.goldS, { boil: 0 }); gl(K.arc(wx, wy, 26, 26, 3.5, 4.6, 8), .9, 3); } });
  shape(ell(wx, wy, 23, 23, 24), { fill: '#f6f0e0', lw: 3 });
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; stroke([[wx + Math.cos(a) * 17, wy + Math.sin(a) * 17], [wx + Math.cos(a) * 21, wy + Math.sin(a) * 21]], 2, { line: '#3a2a10', boil: 0 }); }
  const sa = t * TAU / 60 * 1.0;   // a mechanical second hand sweeps smoothly
  stroke([[wx, wy], [wx + Math.cos(-1.1) * 12, wy + Math.sin(-1.1) * 12]], 3); stroke([[wx, wy], [wx + Math.cos(.5) * 17, wy + Math.sin(.5) * 17]], 2.5);
  stroke([[wx, wy], [wx + Math.cos(sa - Math.PI / 2) * 19, wy + Math.sin(sa - Math.PI / 2) * 19]], 1.5, { line: '#c8383a', boil: 0 });
  fillOnly([[wx - 16, wy - 12], [wx - 6, wy - 19], [wx - 20, wy + 4]], '#ffffff', { boil: 0, alpha: .6 });
  glowAt(wx, wy, 60, 'rgba(255,230,150,1)', .3);
}

// ───────── בתוך השעון ─────────
const TINE = (sx, b) => { const pts = []; const x0 = sx < 0 ? 250 : 370;
  for (let k = 0; k <= 10; k++) { const y = 1150 - k * 67, h = k / 10; pts.push([x0 + sx * b * h * h, y]); }
  const right = pts.map(([x, y]) => [x + 80, y]).reverse(); return [...pts, ...right]; };
const WIRE = K.path([[300, 1330], [300, 1480], [600, 1480], [980, 1480], [1000, 1470], [1000, 1050], [1060, 1050]]);
const BATW = K.path([[950, 1379], [950, 1395], [940, 1480], [600, 1480], [420, 1480], [420, 1330]]);
const OUTW = K.path([[2200, 1050], [2300, 1050], [2300, 1255], [2450, 1255]]);
function backdrop() {
  K.screenRect(C.case);
  for (let x = -1000; x < 6000; x += 180) fillOnly(rect(x, -600, 40, 2100), C.rib, { boil: 0 });
  shape(rect(-1000, FLOOR, 7000, 900), { fill: C.pcb, lw: 8, shade: () => { fillOnly(rect(-1000, FLOOR + 120, 7000, 800), C.pcbS, { boil: 0 }); for (let k = 0; k < 40; k++) dot(-900 + k * 170, FLOOR + 60, 9, C.trace); } });
}
function crystal(t, s) {
  // the metal can, cut open: brushed nickel outside, dark inside, a glass seal at the base and two leads
  shape(rr(150, 400, 400, 1000, 70), { fill: '#6d747d', lw: 8, shade: () => { fillOnly(rect(150, 400, 90, 1000), '#565c64', { boil: 0 }); fillOnly(rect(470, 400, 80, 1000), '#80878f', { boil: 0 }); } });
  stroke([[160, 470], [160, 1290]], 10, { line: '#dfe4e9' }); stroke([[540, 470], [540, 1290]], 10, { line: '#b6bdc5' });
  shape(rr(130, 1300, 440, 100, 20), { fill: C.can, lw: 7, shade: () => { fillOnly(rect(130, 1360, 440, 40), C.canS, { boil: 0 }); gl([[150, 1312], [540, 1312]], .9, 4); } });
  shape(rr(250, 1318, 200, 40, 12), { fill: '#a8d8c8', lw: 4, alpha: .9 });     // glass seal
  for (const x of [300, 420]) { stroke([[x, 1400], [x, FLOOR]], 12, { line: C.leg }); stroke([[x - 3, 1404], [x - 3, FLOOR]], 3, { line: '#ffffff', boil: 0 }); }
  // the quartz tuning fork: translucent, faceted, with silver electrodes plated on each tine
  const b = s.bend + s.vib;
  for (const sx of [-1, 1]) { const pts = TINE(sx, b);
    shape(pts, { fill: C.qz, lw: 7, alpha: .95, shade: () => { fillOnly(rect(sx < 0 ? 300 : 420, 400, 30, 800), C.qzS, { boil: .2 });
      const ex = sx < 0 ? 262 : 382; fillOnly([[ex + sx * b * .02, 1120], [ex + 14 + sx * b * .02, 1120], [ex + 14 + sx * b * .9, 520], [ex + sx * b * .9, 520]], '#ffffff', { boil: 0, alpha: .7 }); } });
    const ex = (sx < 0 ? 290 : 410); stroke([[ex + sx * b * .05, 1100], [ex + sx * b * .7, 560]], 12, { line: '#8e969f', boil: .2 }); stroke([[ex + sx * b * .05, 1100], [ex + sx * b * .7, 560]], 6, { line: '#e8edf2', boil: .1 });
    if (s.vibA > 0) { const tx = (sx < 0 ? 290 : 410) + sx * Math.abs(b); for (let k = 0; k < 3; k++) stroke(K.arc(tx, 600, 70 + k * 22, 30 + k * 10, sx < 0 ? Math.PI * .8 : -Math.PI * .2, sx < 0 ? Math.PI * 1.2 : Math.PI * .2, 6), 5, { line: '#e9e2f5', boil: .4 }); } }
  shape(rr(240, 1140, 220, 170, 20), { fill: C.qz, lw: 7, shade: () => { fillOnly(rect(400, 1130, 80, 200), C.qzS, { boil: .3 }); gl([[256, 1156], [256, 1290]], .8, 5); } });
  shape(rr(270, 1200, 160, 40, 10), { fill: '#d8dde3', lw: 5, shade: () => gl([[282, 1210], [416, 1210]], .9, 3) });
  // מתח: נקודות צהובות נכנסות או יוצאות
  if (s.zIn > 0 || s.zOut > 0) for (let k = 0; k < 10; k++) { const ph = (k / 10 + t * .9) % 1, u = s.zIn > 0 ? 1 - ph : ph, [x, y] = WIRE.at(u * .62); dot(x, y, 13, INK); dot(x, y, 10, C.zap); }
  if (s.zOut > 0) for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + q12(t) * 3; stroke([[350 + Math.cos(a) * 140, 800 + Math.sin(a) * 200], [350 + Math.cos(a) * 175, 800 + Math.sin(a) * 240]], 6, { line: C.zap }); }
}
// a button cell, three-quarter view: stainless top with + and a print, a crimped edge, a darker side band
function battery(t, s) {
  const cx = 720, cy = 1340, rx = 172, ry = 34;
  shape([...K.arc(cx, cy, rx, ry, 0, Math.PI, 30), [cx - rx, cy], [cx - rx, cy + 80], ...K.arc(cx, cy + 80, rx, ry, Math.PI, 0, 30), [cx + rx, cy]], { fill: '#9aa3ad', lw: 7, shade: () => { fillOnly(rect(cx + 60, cy, 140, 130), '#7d8690', { boil: 0 }); gl([[cx - rx + 16, cy + 20], [cx - rx + 16, cy + 84]], .8, 5); } });
  stroke(K.arc(cx, cy + 40, rx, ry, .1, Math.PI - .1, 30), 3, { line: '#5d6772', boil: 0 });
  shape(ell(cx, cy, rx, ry, 40), { fill: '#dfe4ea', lw: 7, shade: () => { fillOnly(ell(cx + 30, cy + 6, rx - 40, ry - 8, 30), '#c4ccd4', { boil: 0 }); fillOnly([[cx - 120, cy - 20], [cx - 60, cy - 28], [cx - 140, cy + 18], [cx - 160, cy + 6]], '#ffffff', { boil: 0, alpha: .7 }); } });
  K.text('+', cx + 110, cy + 2, { font: '900 40px Heebo', fill: '#5d6772' });
  K.text('CR2016  3V', cx - 10, cy + 4, { font: '800 22px Heebo', fill: '#6b737d' });
  shape(rr(cx + rx - 10, cy + 30, 70, 18, 5), { fill: '#d6dde4', lw: 4 });       // contact tab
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
// brass gear with real teeth, spokes, a ruby jewel at the pivot
function gear(x, y, R, a, n, col = '#e2b54c', colS = '#b88a22') {
  const p = []; for (let k = 0; k < n * 4; k++) { const ph = k % 4, r = ph < 2 ? R : R * .86, b = a + (k + (ph === 1 || ph === 2 ? .15 : 0)) / (n * 4) * TAU; p.push([x + Math.cos(b) * r, y + Math.sin(b) * r]); }
  shape(p, { fill: col, lw: 5, shade: () => { fillOnly(ell(x + R * .2, y + R * .15, R * .78, R * .78, 24), colS, { boil: 0, alpha: .6 });
    for (let k = 0; k < 4; k++) { const b = a + k * TAU / 4 + .4; fillOnly(ell(x + Math.cos(b) * R * .48, y + Math.sin(b) * R * .48, R * .2, R * .2, 12), '#2b2a30', { boil: 0 }); }
    gl(K.arc(x, y, R * .72, R * .72, 3.5, 4.5, 8), .8, 4); } });
  shape(ell(x, y, R * .16 + 6, R * .16 + 6, 14), { fill: '#f0f2f4', lw: 4 }); shape(ell(x, y, R * .11 + 4, R * .11 + 4, 12), { fill: '#d0233a', lw: 3, shade: () => dot(x - 3, y - 3, 3, '#ffb3bd') });
}
function motor(t, s) {
  const steps = s.steps, frac = s.stepFrac, ra = (steps + eo(frac)) * Math.PI;
  // the movement plate behind the gears
  shape(rr(2880, 760, 300, 420, 40), { fill: '#b9c0c8', lw: 6, shade: () => { for (let k = 0; k < 18; k++) stroke(K.arc(3030, 970, 30 + k * 14, 30 + k * 14, 3.3, 4.6, 10), 2, { line: '#d6dce2', boil: 0 }); } });
  for (const [x, y] of [[2910, 790], [3150, 790], [2910, 1150], [3150, 1150]]) { shape(ell(x, y, 10, 10, 10), { fill: '#7d8893', lw: 3 }); stroke([[x - 6, y], [x + 6, y]], 2); }
  // gear train: rotor pinion -> wheel -> wheel -> second hand
  gear(2970, 1090, 96, -ra * .25, 20); gear(3060, 950, 66, ra * .5, 14);
  K.tube([[3060, 950], [3060, 730]], 16, '#c5ccd3', '#ffffff');
  // the dial and the second hand that jumps once a second
  clockFace(3060, 720, 160, { sec: (steps + frac) / 60 * TAU + .5, minA: 1.0, hrA: 5.6 });
  // stator: laminated soft-iron yoke round the rotor, and the copper coil on it
  const yoke = [[2440, 1150], [2780, 1150], [2780, 1190], [2480, 1190], [2480, 1320], [2780, 1320], [2780, 1360], [2440, 1360]];
  shape(yoke, { fill: C.yoke, lw: 7, shade: () => { for (let y = 1156; y < 1360; y += 10) stroke([[2440, y], [2790, y]], 1.5, { line: C.yokeS, boil: 0 }); } });
  shape(ell(2860, 1255, 92, 92, 30), { fill: C.yoke, lw: 6, shade: () => fillOnly(ell(2860, 1255, 80, 80, 28), '#2b2a30', { boil: 0 }) });
  const glow = s.coil;
  shape(rr(2500, 1180, 200, 150, 14), { fill: glow ? '#f2a86e' : C.copper, lw: 7, shade: () => { for (let k = 0; k < 12; k++) stroke([[2506 + k * 16, 1182], [2512 + k * 16, 1328]], 4, { line: C.copperS, boil: 0 }); gl([[2510, 1196], [2690, 1196]], .7, 5); } });
  if (glow) glowAt(2600, 1255, 200, 'rgba(255,200,90,1)', .5);
  // the rotor: a two-pole magnet with a tiny brass pinion
  push(); translate(2860, 1255); rotate(ra);
  shape(K.arc(0, 0, 72, 72, -Math.PI / 2, Math.PI / 2, 16), { fill: P.coral, lw: 6 }); shape(K.arc(0, 0, 72, 72, Math.PI / 2, Math.PI * 1.5, 16), { fill: '#3f72c4', lw: 6 });
  K.text('N', 34, 0, { font: '900 34px Heebo', fill: '#ffffff' }); K.text('S', -34, 0, { font: '900 34px Heebo', fill: '#ffffff' });
  pop(); gear(2860, 1255, 26, ra, 6);
  if (glow) for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + q12(t) * 2; stroke([[2600 + Math.cos(a) * 110, 1255 + Math.sin(a) * 100], [2600 + Math.cos(a) * 140, 1255 + Math.sin(a) * 125]], 6, { line: C.zap }); }
  if (s.pulseU >= 0) { const [x, y] = OUTW.at(Math.min(.999, s.pulseU)); dot(x, y, 18, INK); dot(x, y, 14, C.zap); }
}
function wires(t) {
  for (const W of [WIRE, BATW, OUTW]) K.tube(W.pts, 10, C.trace, '#f4d08a', { boil: .3 });
}
// a wristwatch: strap behind, case with lugs and crown, bezel glare
function wristwatch(x, y, R, o) {
  const sw = R * .78;
  shape(rr(x - sw / 2, y - R - 170, sw, 2 * R + 340, 26), { fill: o.strap, lw: 7, shade: () => { fillOnly(rect(x + sw * .2, y - R - 170, sw * .3, 2 * R + 340), o.strapS, { boil: 0 });
    if (o.stitch) for (const sx of [-1, 1]) for (let yy = y - R - 150; yy < y + R + 160; yy += 22) stroke([[x + sx * (sw / 2 - 12), yy], [x + sx * (sw / 2 - 12), yy + 10]], 2.5, { line: o.stitch, boil: 0 });
    for (let k = 0; k < 4; k++) shape(ell(x, y + R + 70 + k * 26, 7, 5, 8), { fill: '#1b1422', lw: 2 }); } });
  for (const sy of [-1, 1]) shape([[x - sw / 2 - 6, y + sy * R * .75], [x + sw / 2 + 6, y + sy * R * .75], [x + sw / 2 + 4, y + sy * (R + 30)], [x - sw / 2 - 4, y + sy * (R + 30)]], { fill: o.rim, lw: 6 });
  shape(rr(x + R + 2, y - 22, 34, 44, 10), { fill: o.rim, lw: 6, shade: () => { for (let k = 0; k < 5; k++) stroke([[x + R + 8 + k * 6, y - 18], [x + R + 8 + k * 6, y + 18]], 2, { line: o.rimS, boil: 0 }); } });
}
function compare(t, s) {
  const base = s.spin;
  // mechanical: gold case, leather strap, cream dial, the balance wheel swinging under a window
  wristwatch(3820, 720, 190, { strap: '#7a4423', strapS: '#5e3218', stitch: '#e8d3a8', rim: C.gold, rimS: C.goldS });
  clockFace(3820, 720, 190, { rim: C.gold, rimS: C.goldS, face: '#f3ead2', minA: base + s.errM, hrA: base / 12, err: s.errM });
  shape(ell(3820, 800, 44, 44, 24), { fill: '#2b2a30', lw: 5 });
  push(); translate(3820, 800); rotate(Math.sin(t * 9) * .9);
  stroke(K.ell(0, 0, 34, 34, 20), 6, { line: '#e2b54c' }); stroke([[-34, 0], [34, 0]], 4, { line: '#e2b54c' }); dot(0, 0, 5, '#d0233a'); pop();
  gl(K.arc(3820, 720, 150, 150, 3.6, 4.6, 10), .6, 8);
  // quartz: plain steel case, black rubber strap
  wristwatch(4480, 720, 180, { strap: '#2b2d33', strapS: '#1d1f23', rim: '#c9ced5', rimS: '#959ca6' });
  clockFace(4480, 720, 180, { rim: '#c9ced5', rimS: '#959ca6', minA: base + s.errQ, hrA: base / 12, err: s.errQ });
  gl(K.arc(4480, 720, 140, 140, 3.6, 4.6, 10), .6, 8);
  // a tear-off calendar between them: the days fly by
  const CX = 4150, CY = 560;
  shape(rr(CX - 100, CY, 200, 200, 14), { fill: '#ffffff', lw: 7, shade: () => fillOnly(rect(CX - 100, CY, 200, 52), P.coral, { boil: .2 }) });
  for (const x of [CX - 50, CX + 50]) shape(rr(x - 8, CY - 18, 16, 40, 8), { fill: C.leg, lw: 4 });
  K.text('‎' + s.day, CX, CY + 130, { font: '900 96px Heebo', fill: INK });
  if (s.flip > .05 && s.flip < .6) shape([[CX - 100, CY + 52], [CX + 100, CY + 52], [CX + 100 - 30 * s.flip, CY + 52 - 120 * s.flip], [CX - 100 + 20 * s.flip, CY + 52 - 110 * s.flip]], { fill: '#f1eee6', lw: 6 });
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
  if (s.tagN && t < AT.c3 + 4.8) K.tag('‎32,768 בשנייה', 360, 640, { size: 48, bg: '#ffffff', fill: INK });
  if (t >= AT.c4 + .4 && t < AT.c5) K.tag('‎32,768', 1100, 740, { size: 44, bg: '#ffffff', fill: INK });
  if (t >= AT.c4 + 5 && t < AT.c5) K.tag('‎1', 2140, 740, { size: 44, bg: '#ffffff', fill: INK });
  compare(t, s);
  return s;
}

// ───────── מצלמה ─────────
const S1 = [560, 760, .85];
const SH = [...K.introShots([560, 1000, .92], [470, 1060, 1.12], [820, 830]),
  [PT.sw, S1, [560, 750, .88]],
  [AT.c3 + 4.8, [700, 1050, 1.35], [700, 1050, 1.4]],
  [AT.g2 - .05, [730, 1110, 1.6], [730, 1110, 1.64]],
  [AT.c4, [1660, 1060, .85], [1660, 1050, .87]],
  [AT.c4 + 6.2, [1990, 1060, 1.25], [1990, 1060, 1.28]],
  [AT.c5, [2750, 920, .75], [2750, 915, .77]],
  [AT.g3 - .05, [2330, 1090, 1.6], [2330, 1090, 1.64]],
  [AT.c6, [4150, 850, .8], [4150, 845, .82]],
  [AT.g4 - .05, [4150, 1100, 1.6], [4150, 1100, 1.64]],
  [AT.c7 - .8, [560, 840, .95], [560, 840, 1.0]]];
K.shake(AT.g4 + .05, .4, 14);

function cast(t) {
  if (t < AT.c4) return { c: [650, 1340, .45, 1], g: [790, 1340, .45, -1] };
  if (t < AT.c5) return { c: [2050, FLOOR, .45, -1], g: [1890, FLOOR, .45, -1] };
  if (t < AT.c6) return { c: [2260, FLOOR, .45, 1], g: [2370, FLOOR, .45, 1] };
  if (t < AT.c7 - .8) return { c: [4080, FLOOR, .45, 1], g: [4210, FLOOR, .45, 1] };
  return { c: [650, 1340, .45, 1], g: [790, 1340, .45, -1] };
}
function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    livingRoom(t);
    K.CUBE(270, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.4] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(430, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.4] : [.6, -.3] });
    K.portalAt(820, 830, t, 100);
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
