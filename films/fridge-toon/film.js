// מקרר: "אשאיר את המקרר פתוח ויהיה קריר". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, dot, seg, eo, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { inner: '#e8eff2', innerS: '#d3dde2', foam: '#eee2c2', foamS: '#d9c9a0', back: '#d6c9b1', backS: '#c4b597', mach: '#4a443d', machS: '#3a352f',
  alu: '#cdd5db', aluS: '#a8b3bb', frost: '#ffffff', fridge: '#eef0f1', fridgeS: '#d2d6d9', comp: '#2f2c2a', compS: '#1f1d1c',
  liq: '#4f9fd6', gas: '#cfe9f7', hot: '#e8603a', warm: '#e8a33c', milk: '#f4f4f0', milkB: '#4a7fc1', cheese: '#f0c44c', apple: '#c8463a', bottle: '#5f9a5a' };

// ───────── המטבח ─────────
// a soft light pool in world coordinates (screen-space radial gradient)
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }
const F = { body: '#f3f5f7', bodyS: '#c9d0d8', side: '#b9c2cc', cav: '#f4f9fc', cavS: '#d7e4ec', glass: '#cfeaf6', gasket: '#8d969f', kick: '#3d4249',
  handle: '#9aa4ae', handleS: '#6f7a85', bin: '#e3f2f9', lettuce: '#5fb34a', lettuceS: '#3f8c33', carrot: '#f08a24', juice: '#f6a31c', water: '#9fd6f2', wine: '#7a1f3d', jar: '#d8462f', lid: '#2f6fd6', egg: '#f6efe0' };
function fridgeFront(t) {
  // depth: the left side panel, then the cabinet
  shape([[540, 400], [560, 380], [560, 1560], [540, 1560]], { fill: F.side, lw: 6 });
  shape(rr(560, 380, 400, 1180, 22), { fill: F.body, lw: 8, shade: () => fillOnly(rect(925, 360, 60, 1220), F.bodyS, { boil: .2 }) });
  // freezer door (closed), with a vertical handle, a badge and a reflection streak
  shape(rr(566, 386, 388, 290, 16), { fill: F.body, lw: 6, shade: () => { fillOnly([[640, 386], [700, 386], [600, 676], [566, 676]], '#ffffff', { boil: 0, alpha: .55 }); fillOnly(rect(910, 386, 50, 290), F.bodyS, { boil: .2 }); } });
  shape(rr(590, 440, 26, 170, 12), { fill: F.handle, lw: 5, shade: () => fillOnly(rect(604, 440, 14, 170), F.handleS, { boil: .2 }) });
  shape(rr(820, 410, 90, 26, 8), { fill: '#d9dee3', lw: 4 });
  // fridge cavity: white plastic, back wall with ribs, light at the top
  shape(rr(570, 690, 380, 790, 14), { fill: F.gasket, lw: 6 });
  shape(rr(584, 704, 352, 762, 10), { fill: F.cav, lw: 5, shade: () => {
    fillOnly(rr(612, 724, 296, 700, 8), F.cavS, { boil: 0 });
    for (let x = 640; x < 900; x += 44) stroke([[x, 740], [x, 1250]], 3, { line: '#c6d6e0', boil: .2 });
    glowAt(760, 712, 330, '#fffbe6', .85);
  } });
  shape(rr(680, 708, 160, 18, 8), { fill: '#fffbe6', lw: 4 });   // LED strip
  // glass shelves: translucent, bright front edge
  for (const y of [905, 1085, 1260]) { fillOnly(rect(588, y - 6, 344, 14), F.glass, { alpha: .8 }); stroke([[588, y + 8], [932, y + 8]], 5, { line: '#7fa9bd' }); stroke([[596, y + 2], [924, y + 2]], 3, { line: '#ffffff', boil: 0 }); }
  // top shelf: milk carton (gable top), a jam jar, a yoghurt pair
  shape([[618, 900], [618, 800], [636, 776], [674, 776], [692, 800], [692, 900]], { fill: '#fbfbf7', lw: 5, shade: () => { fillOnly(rect(618, 830, 74, 34), '#2f74c9', { boil: .2 }); fillOnly(rect(676, 776, 20, 130), '#dfe3e6', { boil: .2 }); } });
  stroke([[636, 776], [655, 796], [674, 776]], 4);
  shape(rr(716, 826, 66, 76, 14), { fill: F.jar, lw: 5, shade: () => fillOnly(rect(726, 836, 12, 56), '#ff9a85', { boil: 0, alpha: .8 }) }); shape(rr(712, 810, 74, 22, 6), { fill: F.lid, lw: 5 });
  for (const x of [812, 862]) { shape(rr(x, 846, 42, 56, 8), { fill: '#ffffff', lw: 5, shade: () => fillOnly(rect(x, 846, 42, 14), '#e2457a', { boil: 0 }) }); }
  // middle shelf: cheese wedge, egg tray, leftovers box
  shape([[616, 1080], [716, 1080], [716, 1030]], { fill: '#f5c63c', lw: 5, shade: () => { for (const [x, y, r] of [[690, 1064, 7], [702, 1048, 5], [668, 1072, 5]]) dot(x, y, r, '#d9a41f'); } });
  shape(rr(732, 1050, 124, 30, 6), { fill: '#e9e1cf', lw: 5 }); for (let k = 0; k < 4; k++) shape(ell(748 + k * 30, 1040, 13, 17, 14), { fill: F.egg, lw: 4 });
  shape(rr(866, 1010, 64, 70, 8), { fill: '#e8f3f8', lw: 5, shade: () => fillOnly(rect(866, 1040, 64, 40), '#e2763a', { boil: .3 }) }); shape(rr(862, 1000, 72, 16, 5), { fill: '#4bb35a', lw: 4 });
  // lower shelf: apples and a bottle lying down
  for (const [x, y, c] of [[628, 1230, '#d93a2b'], [676, 1234, '#e1452f'], [652, 1206, '#7cbf3a']]) { shape(ell(x, y, 24, 22, 18), { fill: c, lw: 5, shade: () => fillOnly(ell(x - 8, y - 8, 7, 5, 10), '#ffffff', { boil: 0, alpha: .7 }) }); stroke([[x, y - 22], [x + 4, y - 32]], 4); }
  shape([[720, 1226], [860, 1226], [890, 1236], [916, 1236], [916, 1248], [890, 1248], [860, 1256], [720, 1256]], { fill: F.wine, lw: 5, shade: () => fillOnly(rect(740, 1230, 100, 6), '#ffffff', { boil: 0, alpha: .45 }) });
  // crisper drawers with vegetables
  for (const x0 of [590, 764]) { shape(rr(x0, 1280, 166, 176, 12), { fill: F.bin, lw: 5, alpha: .95, shade: () => {
      if (x0 < 700) { shape(spline([[610, 1370], [640, 1310], [690, 1300], [730, 1330], [735, 1380], [680, 1400]]), { fill: F.lettuce, lw: 4, shade: () => fillOnly(ell(690, 1380, 50, 26, 16), F.lettuceS, { boil: .3 }) }); }
      else { for (let k = 0; k < 4; k++) { push(); translate(790 + k * 30, 1380); rotate(-.5 + k * .12); shape([[-8, -60], [8, -60], [3, 30], [-3, 30]], { fill: F.carrot, lw: 4 }); fillOnly(ell(0, -68, 10, 12, 10), F.lettuce, { boil: .3 }); pop(); } }
      fillOnly(rect(x0, 1280, 166, 30), '#ffffff', { boil: 0, alpha: .5 }); } });
    shape(rr(x0 + 50, 1292, 66, 14, 7), { fill: F.handle, lw: 4 }); }
  // kick plate with vents, and feet
  shape(rr(566, 1486, 388, 64, 10), { fill: F.kick, lw: 6, shade: () => { for (let x = 600; x < 930; x += 26) stroke([[x, 1500], [x, 1536]], 5, { line: '#22262b', boil: .2 }); } });
  // the open door, swung toward the camera: in perspective its free edge is nearer, so taller; we see its inside face and its thickness
  const D = (u, v) => [lerp(962, 1110, u), lerp(lerp(694, 650, u), lerp(1478, 1522, u), v)];
  const quadUV = (u0, u1, v0, v1) => [D(u0, v0), D(u1, v0), D(u1, v1), D(u0, v1)];
  shape([D(1, 0), [1134, 662], [1134, 1510], D(1, 1)], { fill: F.side, lw: 6 });                       // door thickness
  shape(quadUV(0, 1, 0, 1), { fill: F.body, lw: 7 });                                                     // door slab
  shape(quadUV(.05, .95, .025, .975), { fill: F.gasket, lw: 4 });                                         // magnetic gasket
  shape(quadUV(.11, .89, .05, .95), { fill: F.cav, lw: 4, shade: () => fillOnly([D(.2, .05), D(.34, .05), D(.2, .95), D(.11, .95)], '#ffffff', { boil: 0, alpha: .5 }) });
  // three door bins, each with what stands in it
  const bins = [[.34, [[.28, F.egg, .07, .1], [.5, F.egg, .07, .1], [.72, F.egg, .07, .1]]], [.62, [[.3, F.juice, .16, .22], [.62, '#ffffff', .15, .2]]], [.9, [[.28, F.water, .15, .25], [.6, '#3e8f4a', .14, .27]]]];
  for (const [vb, items] of bins) {
    for (const [u, c, w, h] of items) {
      const [x0, yb] = D(u - w / 2, vb), [x1, yb1] = D(u + w / 2, vb), top = yb - h * 790;
      if (c === F.egg) { shape(ell((x0 + x1) / 2, (yb + yb1) / 2 - 22, (x1 - x0) / 2, 24, 16), { fill: c, lw: 4 }); continue; }
      shape([[x0, yb], [x0, top + 30], [x0 + (x1 - x0) * .3, top], [x1 - (x1 - x0) * .3, top], [x1, top + 30], [x1, yb1]], { fill: c, lw: 4, shade: () => fillOnly(rect(x0 + 5, top + 30, 7, yb - top - 40), '#ffffff', { boil: 0, alpha: .6 }) });
      shape(rr((x0 + x1) / 2 - 9, top - 16, 18, 18, 4), { fill: c === F.water ? '#2f6fd6' : '#e8e8e8', lw: 4 });
    }
    shape(quadUV(.1, .9, vb - .005, vb + .07), { fill: F.bin, lw: 4, alpha: .9, shade: () => fillOnly(quadUV(.1, .9, vb - .005, vb + .015), '#ffffff', { boil: 0, alpha: .7 }) });
  }
  // cold air spilling out: what the guy thinks will cool the room
  for (let k = 0; k < 4; k++) { const ph = (t * .5 + k * .25) % 1, x = 600 - ph * 380, y = 1300 + k * 50 + ph * 120;
    stroke(quad([x + 120, y], [x + 60, y - 30 + Math.sin(t * 3 + k) * 10], [x, y]), 6, { line: C.gas, boil: .5 }); }
}
function kitchen(t) {
  K.room({ wall: '#eae3d6', floor: '#a9825a', floorS: '#8d6a45', tiles: [880, 1180, '#f2efe8', '#d9d3c6'] });
  K.counter(-300, 360, 1180, { col: '#6f8a7a', colS: '#5b7465', slab: '#d8d2c6' });
  shape(rr(40, 1040, 90, 140, 12), { fill: '#c95a3a', lw: 6 }); shape(rr(54, 1010, 62, 40, 8), { fill: '#3a3a3a', lw: 5 });   // קומקום
  // a real fridge is about as tall as a person: scale it around its foot
  push(); translate(700, 1560); scale(.8); translate(-760, -1560); fridgeFront(t); pop();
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
const SH = [...K.introShots([560, 1120, 1.02], [540, 1170, 1.3], [700, 1090]),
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
    K.portalAt(700, 1090, t, 120);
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
