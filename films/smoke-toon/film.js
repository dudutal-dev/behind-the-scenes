// גלאי עשן: "אם תפרוץ שריפה בלילה, ריח העשן יעיר אותי". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, quad, spline, dot, seg, eo, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { wall: '#3f5a8c', wallS: '#344b76', ceil: '#5a6f9c', ceilS: '#4b5f8a', floor: '#8a5a36', floorS: '#6e4527',
  plast: '#f4f3ee', plastS: '#d2d1c9', plastD: '#b5b4ac', cham: '#1d1e24', chamS: '#15161b', vane: '#34363f', vaneH: '#5a5d6a',
  beam: '#ff3b3b', smoke: '#a3a6ae', smokeS: '#7f838c', pcb: '#1f8a4c', pcbS: '#17703c', cu: '#e0a64a', pad: '#dfe3e8', chip: '#1c1c21',
  bat: '#26272c', batG: '#e8b62c', batR: '#d83a2a', brass: '#d9a845', sensor: '#24324f', sensorOn: '#9ef0ff',
  wood: '#8b5a34', woodS: '#6c4325', woodH: '#b07a4a', duvet: '#3f7fd0', duvetS: '#2e62a8', sheet: '#f6f4ef', pillow: '#ffffff', lampY: '#ffd36b', moon: '#fff4c4', night: '#14203f' };

// a soft light pool in world coordinates
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }

// ───────── זמנים ─────────
const SMOKE0 = AT.c4 - .3;
const smokeK = t => t < SMOKE0 ? 0 : t < AT.c7 - .5 ? eo(seg(t, SMOKE0, SMOKE0 + 2)) : .4;
const BATOUT = AT.c6 + 2.9, BATIN = AT.g4 + .8;
const batOff = t => t < BATOUT ? 0 : t < BATIN ? eo(seg(t, BATOUT, BATOUT + .35)) : 1 - eo(seg(t, BATIN, BATIN + .3));
const powered = t => batOff(t) < .5;
const alarmOn = t => t > AT.c5 + 1.4 && t < AT.g3 - .2;
const chirps = [AT.g3 + 1.4, AT.c6 + .1];
const chirpOn = t => chirps.some(c => t > c && t < c + .25);

// ───────── חדר השינה (פתיחה) ─────────
const CEIL = 640, DX = 790;
// a real ceiling smoke detector, seen slightly from below: base plate, domed cover with vent slots, test button, LED
function detectorFront(x, y, t) {
  shape(rr(x - 118, y, 236, 16, 6), { fill: C.plastS, lw: 6 });                                         // mounting plate
  for (const sx of [-92, 92]) { dot(x + sx, y + 8, 6, '#9a9a94'); stroke([[x + sx - 4, y + 8], [x + sx + 4, y + 8]], 2, { line: '#5c5c58', boil: 0 }); }
  shape(spline([[x - 112, y + 14], [x + 112, y + 14], [x + 104, y + 58], [x + 70, y + 76], [x - 70, y + 76], [x - 104, y + 58]], true, 6), { fill: C.plast, lw: 7, shade: () => {
    fillOnly(rect(x + 50, y + 10, 80, 80), C.plastS, { boil: .2 });
    // vent slots all round the rim
    for (let k = -4; k <= 4; k++) { const xx = x + k * 23; shape(rr(xx - 6, y + 26, 12, 26, 5), { fill: '#3a3b42', lw: 3, boil: .2 }); }
    fillOnly([[x - 90, y + 18], [x - 60, y + 18], [x - 80, y + 60], [x - 100, y + 52]], '#ffffff', { boil: 0, alpha: .7 });
  } });
  // bottom face: a ring and the round test button
  shape(ell(x, y + 76, 72, 10, 20), { fill: C.plastS, lw: 5 });
  shape(ell(x, y + 82, 34, 9, 18), { fill: '#e9e8e2', lw: 5, shade: () => fillOnly(ell(x - 10, y + 79, 12, 3, 10), '#ffffff', { boil: 0, alpha: .9 }) });
  // status LED: blinks red every few seconds, with a halo
  const on = (t % 3) < .18;
  if (on) glowAt(x + 64, y + 62, 40, 'rgba(255,60,40,1)', .8);
  dot(x + 64, y + 62, 8, INK); dot(x + 64, y + 62, 6, on ? '#ff3b2a' : '#8a1f1a'); dot(x + 62, y + 60, 2, '#ffffff');
}
function bedroom(t) {
  K.room({ wall: C.wall, wallS: C.wallS, floor: C.floor, floorS: C.floorS, base: '#c7cfe0' });
  // ceiling with a cornice
  fillOnly(rect(-800, -800, 2800, CEIL + 800), C.ceil, { boil: 0, flat: true });
  fillOnly(rect(-800, CEIL - 60, 2800, 60), C.ceilS, { boil: 0, flat: true });
  shape(rect(-800, CEIL, 2800, 26), { fill: '#d9deea', lw: 6, shade: () => fillOnly(rect(-800, CEIL + 16, 2800, 10), '#aab3c8', { boil: 0 }) });
  // moonlight on the wall
  glowAt(860, 900, 480, 'rgba(170,200,255,1)', .25);
  // window: night sky, moon, stars, rooftops; frame, sill, curtains
  const wx0 = 700, wx1 = 1010, wy0 = 720, wy1 = 1000;
  shape(rect(wx0 - 18, wy0 - 18, wx1 - wx0 + 36, wy1 - wy0 + 36), { fill: '#e9ecf3', lw: 7 });
  shape(rect(wx0, wy0, wx1 - wx0, wy1 - wy0), { fill: C.night, lw: 6, flat: true, shade: () => {
    fillOnly(rect(wx0, wy0 + 200, wx1 - wx0, 160), '#1d2c55', { boil: 0, flat: true });
    glowAt(930, 790, 120, 'rgba(255,245,200,1)', .5);
    shape(ell(930, 790, 34, 34, 22), { fill: C.moon, lw: 4, shade: () => { dot(918, 782, 7, '#e8dca8'); dot(942, 802, 5, '#e8dca8'); } });
    for (let k = 0; k < 14; k++) dot(wx0 + 14 + hash(k) * (wx1 - wx0 - 28), wy0 + 12 + hash(k * 3.3) * 110, 2 + hash(k * 7) * 2, '#ffffff');
    // rooftops with lit windows
    shape([[wx0, wy1], [wx0, 890], [760, 890], [760, 850], [830, 850], [830, 900], [900, 900], [900, 870], [960, 870], [960, 910], [wx1, 910], [wx1, wy1]], { fill: '#0d1530', lw: 3 });
    for (const [lx, ly] of [[775, 870], [848, 916], [920, 890], [975, 930]]) fillOnly(rect(lx, ly, 12, 14), '#ffd36b', { boil: 0 });
  } });
  stroke([[(wx0 + wx1) / 2, wy0], [(wx0 + wx1) / 2, wy1]], 9); stroke([[wx0, 800], [wx1, 800]], 9);
  shape(rr(wx0 - 34, wy1 + 14, wx1 - wx0 + 68, 22, 6), { fill: '#f1f3f8', lw: 6 });
  for (const [cx, dir] of [[wx0 - 40, -1], [wx1 + 40, 1]]) {
    shape([[cx - 46 * dir, wy0 - 40], [cx + 40 * dir, wy0 - 40], [cx + 60 * dir, 1120], [cx - 40 * dir, 1140]], { fill: '#8e3b5e', lw: 6, shade: () => {
      for (let k = 0; k < 4; k++) stroke([[cx + (-30 + k * 22) * dir, wy0 - 30], [cx + (-24 + k * 26) * dir, 1130]], 4, { line: '#6d2a47', boil: .3 });
      fillOnly([[cx - 20 * dir, wy0 - 40], [cx - 6 * dir, wy0 - 40], [cx + 4 * dir, 1130], [cx - 10 * dir, 1130]], '#c25a86', { boil: 0, alpha: .7 }); } });
  }
  shape(rr(wx0 - 110, wy0 - 52, wx1 - wx0 + 220, 16, 8), { fill: '#b8a27a', lw: 5 });                // curtain rod
  // bed: wooden frame, headboard, mattress, fitted sheet, duvet with stitched pattern, two pillows
  shape(rr(640, 1020, 46, 540, 10), { fill: C.wood, lw: 7, shade: () => fillOnly(rect(670, 1020, 20, 540), C.woodS, { boil: .2 }) });
  shape(rr(650, 1060, 30, 20, 6), { fill: C.woodH, lw: 4 });
  shape(rect(680, 1150, 420, 280), { fill: C.wood, lw: 7, shade: () => { fillOnly(rect(690, 1160, 400, 40), C.woodH, { boil: 0, alpha: .5 }); for (let k = 0; k < 5; k++) stroke([[700 + k * 80, 1180], [770 + k * 80, 1182]], 2, { line: C.woodS, boil: .3 }); } });
  shape(rr(686, 1270, 440, 110, 22), { fill: C.sheet, lw: 7, shade: () => fillOnly(rect(686, 1350, 440, 40), '#dcd8cf', { boil: .2 }) });   // mattress
  shape(spline([[702, 1252], [760, 1214], [880, 1226], [900, 1270], [860, 1294], [720, 1290]]), { fill: C.pillow, lw: 6, shade: () => { fillOnly(ell(800, 1278, 90, 14, 16), '#e4e6ee', { boil: .2 }); stroke([[730, 1246], [780, 1238]], 3, { line: '#c9ccd6' }); } });
  shape(spline([[870, 1236], [1000, 1230], [1130, 1280], [1130, 1410], [890, 1412], [860, 1300]]), { fill: C.duvet, lw: 7, shade: () => {
    for (let k = 0; k < 4; k++) stroke([[880 + k * 70, 1250 + k * 6], [900 + k * 70, 1410]], 4, { line: C.duvetS, boil: .3 });
    for (let k = 0; k < 7; k++) dot(900 + hash(k) * 200, 1290 + hash(k * 3) * 100, 5, '#a9cdf6');
    fillOnly([[880, 1244], [1000, 1236], [1000, 1256], [884, 1270]], '#ffffff', { boil: 0, alpha: .35 }); } });
  fillOnly(rr(886, 1236, 70, 34, 10), C.sheet, { boil: .2 });                                         // folded sheet edge
  for (const lx of [700, 1070]) shape(rr(lx, 1430, 30, 130, 6), { fill: C.woodS, lw: 6 });
  K.groundShadow(900, 1560, 300);
  // nightstand with a drawer, a lamp and an alarm clock
  push(); translate(60, 0);
  shape(rect(-90, 1250, 250, 310), { fill: C.wood, lw: 7, shade: () => { fillOnly(rect(120, 1250, 40, 310), C.woodS, { boil: .2 }); fillOnly(rect(-90, 1250, 250, 12), C.woodH, { boil: 0 }); } });
  shape(rr(-70, 1290, 190, 110, 8), { fill: C.woodH, lw: 5 }); shape(rr(5, 1330, 40, 14, 6), { fill: P.brass, lw: 4 });
  shape(rr(-70, 1420, 190, 110, 8), { fill: C.woodH, lw: 5 }); shape(rr(5, 1460, 40, 14, 6), { fill: P.brass, lw: 4 });
  glowAt(40, 1130, 320, 'rgba(255,210,120,1)', .55);
  shape(spline([[20, 1250], [60, 1250], [58, 1210], [72, 1170], [8, 1170], [22, 1210]], true, 4), { fill: '#e7d8bf', lw: 5, shade: () => fillOnly(rect(46, 1160, 30, 100), '#c8b593', { boil: .2 }) });  // lamp base
  stroke([[40, 1170], [40, 1120]], 5);
  shape([[-10, 1040], [90, 1040], [120, 1124], [-40, 1124]], { fill: C.lampY, lw: 6, shade: () => { fillOnly([[0, 1040], [24, 1040], [-10, 1124], [-30, 1124]], '#fff2c0', { boil: 0, alpha: .7 }); fillOnly(rect(-40, 1110, 170, 14), '#e8a83a', { boil: 0 }); } });
  shape(rr(76, 1196, 70, 54, 10), { fill: '#2b2d33', lw: 5, shade: () => fillOnly(rr(84, 1206, 54, 28, 4), '#3a0f0f', { boil: 0 }) });   // clock
  K.text('02:14', 111, 1221, { font: '800 20px Heebo', fill: '#ff5a4a' });
  pop();
  // a framed landscape on the wall
  shape(rect(110, 780, 200, 150), { fill: '#c9a24e', lw: 6, shade: () => fillOnly(rect(110, 780, 200, 10), '#f0d58a', { boil: 0 }) });
  shape(rect(126, 796, 168, 118), { fill: '#f3b26a', lw: 4, flat: true, shade: () => {
    shape([[126, 880], [180, 830], [220, 866], [260, 820], [294, 860], [294, 914], [126, 914]], { fill: '#4f8a52', lw: 3 });
    shape(ell(250, 826, 14, 14, 14), { fill: '#fff1b0', lw: 3 }); fillOnly(rect(126, 896, 168, 18), '#3a6fb0', { boil: .2 }); } });
  // rug
  shape(ell(520, 1640, 420, 50, 40), { fill: '#7a3b5a', lw: 6, shade: () => { stroke(ell(520, 1640, 360, 36, 40), 4, { line: '#e7b65a', boil: .2 }); } });
  push(); translate(DX, CEIL + 26); scale(.95); detectorFront(0, 0, t); pop();
}

// ───────── בתוך הגלאי ─────────
const CH = { x0: 130, x1: 950, y0: 420, y1: 1250 };
const LED = [210, 640], DUMP = [900, 1160], SENS = [830, 540];
const BEAM = (u) => [lerp(LED[0], DUMP[0], u), lerp(LED[1], DUMP[1], u)];
const sensorLit = t => smokeK(t) > .25;
// labyrinth: black plastic chevrons that let air in but block light
function vane(pts) { shape(pts, { fill: C.vane, lw: 5, shade: () => stroke(pts.slice(0, 2), 5, { line: C.vaneH, boil: 0 }) }); }
function vanes(t) {
  for (const side of [-1, 1]) for (let k = 0; k < 9; k++) {
    const x = side < 0 ? CH.x0 : CH.x1, y = CH.y0 + 40 + k * 90;
    vane([[x - 50 * side, y], [x + 30 * side, y + 36], [x - 50 * side, y + 72], [x - 50 * side, y + 52], [x + 4 * side, y + 36], [x - 50 * side, y + 20]]);
  }
  for (let k = 0; k < 8; k++) { const x = CH.x0 + 70 + k * 100, y = CH.y0;
    vane([[x, y - 50], [x + 36, y + 28], [x + 72, y - 50], [x + 52, y - 50], [x + 36, y - 6], [x + 20, y - 50]]); }
}
function housing(t) {
  K.screenRect(C.wall);
  // ceiling slab above (plaster, with the joist line)
  fillOnly(rect(-800, -800, 2800, 1000), C.ceil, { boil: 0, flat: true });
  shape(rect(-800, 150, 2800, 50), { fill: '#d9deea', lw: 7, shade: () => { for (let k = 0; k < 40; k++) dot(-760 + k * 70 + hash(k) * 30, 172, 3, '#b8c0d2'); } });
  fillOnly(rect(-800, 1640, 2800, 900), C.wallS, { boil: 0 });
  // the detector body in cross-section: white ABS shell with thickness, side vents, screw bosses
  shape(rr(20, 260, 1040, 1300, 60), { fill: C.plast, lw: 9, shade: () => {
    fillOnly(rect(980, 240, 100, 1340), C.plastS, { boil: .2 });
    fillOnly(rr(44, 290, 40, 1240, 16), '#ffffff', { boil: 0, alpha: .7 });
    for (let k = 0; k < 6; k++) { shape(rr(990, 480 + k * 120, 40, 70, 12), { fill: '#2a2b31', lw: 4 }); }
  } });
  shape(rr(330, 196, 420, 70, 10), { fill: C.plastS, lw: 7, shade: () => fillOnly(rect(330, 196, 420, 14), '#ffffff', { boil: 0, alpha: .5 }) });   // mounting plate
  for (const sx of [380, 700]) { shape(ell(sx, 230, 18, 18, 14), { fill: P.steel, lw: 4 }); stroke([[sx - 10, 230], [sx + 10, 230]], 4); }
  // the dark chamber, matte inside, a faint ring of reflected light
  shape(rect(CH.x0 - 60, CH.y0 - 60, CH.x1 - CH.x0 + 120, CH.y1 - CH.y0 + 60), { fill: C.cham, lw: 8, flat: true, shade: () => {
    fillOnly(rect(CH.x0 - 60, CH.y1 - 120, CH.x1 - CH.x0 + 120, 120), C.chamS, { boil: .3 });
    glowAt(540, 820, 420, 'rgba(70,80,110,1)', .25); } });
  stroke([[CH.x0 - 60, CH.y1], [CH.x1 + 60, CH.y1]], 7);
  // circuit board under the chamber
  shape(rr(70, 1282, 940, 150, 10), { fill: C.pcb, lw: 7, shade: () => {
    fillOnly(rect(70, 1282, 940, 16), '#4fbf7a', { boil: 0, alpha: .6 });
    for (let k = 0; k < 14; k++) dot(110 + k * 64, 1418, 5, C.pad);
    for (const [hx, hy] of [[96, 1306], [984, 1306], [96, 1408], [984, 1408]]) { dot(hx, hy, 11, C.cu); dot(hx, hy, 6, '#0d3a20'); }
  } });
}
function ledUnit(t, on) {
  push(); translate(LED[0], LED[1]); rotate(Math.atan2(DUMP[1] - LED[1], DUMP[0] - LED[0]));
  shape(rr(-92, -34, 96, 68, 10), { fill: '#101014', lw: 6, shade: () => fillOnly(rect(-92, -34, 96, 10), '#3a3b44', { boil: 0 }) });   // holder
  // a real 5 mm LED: flange, cylinder, clear domed lens, the tiny chip inside
  shape(rr(-4, -24, 10, 48, 3), { fill: on ? '#ff9a9a' : '#9c4a4a', lw: 4 });
  shape(spline([[6, -18], [30, -18], [44, -10], [48, 0], [44, 10], [30, 18], [6, 18]], true, 4), { fill: on ? '#ffc0c0' : '#b06060', lw: 5, alpha: .92, shade: () => {
    fillOnly(rect(14, -4, 10, 8), '#5a5a5a', { boil: 0 }); fillOnly(rect(24, -2, 6, 4), on ? '#ff2020' : '#6a1a1a', { boil: 0 });
    fillOnly([[14, -15], [34, -14], [32, -9], [14, -10]], '#ffffff', { boil: 0, alpha: .8 }); } });
  pop();
  if (on) glowAt(LED[0] + 36, LED[1] + 26, 70, 'rgba(255,80,80,1)', .55);
  stroke([[LED[0] - 40, LED[1] + 30], [LED[0] - 40, 1290]], 4, { line: '#c9ccd2' });                       // leads down to the board
  stroke([[LED[0] - 20, LED[1] + 40], [LED[0] - 20, 1290]], 4, { line: '#c9ccd2' });
}
function sensorUnit(t, lit) {
  push(); translate(SENS[0], SENS[1]); rotate(2.4);
  shape(rr(-90, -36, 110, 72, 10), { fill: '#101014', lw: 6, shade: () => fillOnly(rect(-90, -36, 110, 10), '#3a3b44', { boil: 0 }) });
  // photodiode: flat dark lens behind a window
  shape(rr(14, -28, 16, 56, 4), { fill: '#2a2d36', lw: 4 });
  shape(ell(30, 0, 14, 24, 18), { fill: lit ? C.sensorOn : C.sensor, lw: 5, shade: () => { fillOnly(rect(24, -10, 10, 20), lit ? '#ffffff' : '#3e5684', { boil: 0 }); fillOnly(ell(26, -12, 4, 6, 8), '#ffffff', { boil: 0, alpha: .7 }); } });
  pop();
  if (lit) { glowAt(SENS[0] - 20, SENS[1] + 24, 110, 'rgba(158,240,255,1)', .6);
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + t * 2; stroke([[SENS[0] - 20 + Math.cos(a) * 50, SENS[1] + 24 + Math.sin(a) * 50], [SENS[0] - 20 + Math.cos(a) * 68, SENS[1] + 24 + Math.sin(a) * 68]], 5, { line: C.sensorOn }); } }
}
function beam(t) {
  const a = [LED[0] + 40, LED[1] + 26], b = DUMP;
  stroke([a, b], 60, { line: 'rgba(255,60,60,.16)', boil: .2 });
  stroke([a, b], 30, { line: 'rgba(255,60,60,.3)', boil: .2 });
  stroke([a, b], 10, { line: C.beam, boil: .2 });
  stroke([a, b], 3, { line: '#ffd0d0', boil: .2 });
  // light trap: ridged black cone that swallows the beam
  push(); translate(b[0], b[1]); rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
  shape([[-10, -40], [70, -56], [70, 56], [-10, 40]], { fill: '#101014', lw: 6, shade: () => { for (let k = 0; k < 5; k++) stroke([[k * 14, -38 - k * 3], [k * 14, 38 + k * 3]], 3, { line: '#3a3b44', boil: 0 }); } });
  pop();
}
// smoke particles: soft grey puffs drift in through the labyrinth and scatter the beam
function smoke(t, k) {
  if (k <= 0) return;
  const n = Math.round(46 * k), hits = [];
  for (let i = 0; i < n; i++) {
    const per = 7 + hash(i) * 4, ph = ((t - SMOKE0) / per + hash(i * 3.1)) % 1, side = i % 2 ? 1 : -1;
    let x, y; const enter = seg(ph, 0, .2);
    const yy = CH.y0 + 80 + hash(i * 7.7) * (CH.y1 - CH.y0 - 160);
    if (ph < .2) { x = side < 0 ? lerp(-60, CH.x0 + 20, enter) : lerp(1140, CH.x1 - 20, enter); y = yy + Math.sin(enter * 18) * 22; }
    else { const u = (ph - .2) / .8; x = side < 0 ? lerp(CH.x0 + 20, CH.x1 - 40, u) : lerp(CH.x1 - 20, CH.x0 + 40, u); y = yy + Math.sin(u * 7 + i) * 50; }
    const r = 9 + hash(i * 2.2) * 10, al = Math.min(1, ph * 12, (1 - ph) * 10);
    for (let j = 0; j < 3; j++) { const ox = (hash(i * 3 + j) - .5) * r * 1.6, oy = (hash(i * 5 + j) - .5) * r, rj = r * (.6 + hash(i + j * 9) * .5);
      shape(ell(x + ox, y + oy, rj * 1.2, rj, 14), { fill: j === 1 ? C.smokeS : C.smoke, lw: 2, line: '#5d6068', alpha: al * .6 }); }
    const ux = clamp((x - LED[0]) / (DUMP[0] - LED[0])), [bx, by] = BEAM(ux);
    if (Math.abs(y - by) < 34 && ux > .08 && ux < .95) hits.push([x, y, i]);
  }
  for (const [x, y, i] of hits) {
    glowAt(x, y, 60, 'rgba(255,90,90,1)', .7);
    shape(ell(x, y, 14, 14, 14), { fill: '#ffb0a8', lw: 4 });
    for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + i, L = 60 + 30 * Math.sin(t * 9 + j); stroke([[x + Math.cos(a) * 20, y + Math.sin(a) * 20], [x + Math.cos(a) * L, y + Math.sin(a) * L]], 5, { line: C.beam }); }
    stroke([[x, y], [lerp(x, SENS[0] - 26, .92), lerp(y, SENS[1] + 34, .92)]], 5, { line: '#ff8f8f', boil: .3 });
  }
}
// board parts: SMD resistors, electrolytic capacitor, the IC, a piezo horn, the 9 V battery with its snap
function board(t, al) {
  const tr = [[SENS[0] - 30, SENS[1] + 40], [990, 700], [990, 1330], [600, 1330]];
  stroke(tr.slice(1), 6, { line: C.cu }); stroke([[600, 1366], [760, 1366]], 6, { line: C.cu }); stroke([[360, 1350], [470, 1350]], 6, { line: C.cu });
  stroke([[200, 1300], [200, 1296]], 6, { line: C.cu });
  // the IC: DIP package with legs and a notch
  shape(rr(470, 1312, 130, 76, 8), { fill: C.chip, lw: 6, shade: () => { fillOnly(rect(470, 1312, 130, 10), '#45464f', { boil: 0 }); dot(488, 1332, 6, '#3a3a40'); } });
  for (let k = 0; k < 5; k++) { stroke([[484 + k * 24, 1312], [484 + k * 24, 1298]], 5, { line: '#d8dbe0' }); stroke([[484 + k * 24, 1388], [484 + k * 24, 1402]], 5, { line: '#d8dbe0' }); }
  // resistors with colour bands
  for (const [rx, ry] of [[640, 1300], [700, 1300], [640, 1390]]) { shape(rr(rx, ry, 44, 18, 8), { fill: '#d9c39a', lw: 4, shade: () => { for (const [o, c] of [[8, '#7a3a1a'], [16, '#1b1b1b'], [24, '#e0402a'], [34, '#d4a53a']]) fillOnly(rect(rx + o, ry, 4, 18), c, { boil: 0 }); } }); }
  // electrolytic capacitor
  shape(rr(710, 1326, 38, 54, 8), { fill: '#2f5fc8', lw: 5, shade: () => { fillOnly(rect(736, 1326, 8, 54), '#c9d6f2', { boil: 0 }); fillOnly(rect(710, 1326, 38, 7), '#c9ccd2', { boil: 0 }); } });
  // red indicator LED and the test button
  dot(760, 1300, 12, INK); dot(760, 1300, 9, (t % 3) < .18 ? '#ff3b2a' : '#8a1f1a');
  // piezo horn: black cup, brass disc, white ceramic centre, red/black leads
  const hx = 860, hy = 1352;
  shape(ell(hx, hy, 104, 46, 30), { fill: '#1b1c21', lw: 7 });
  shape(ell(hx, hy - 4, 88, 36, 30), { fill: C.brass, lw: 5, shade: () => fillOnly(ell(hx - 30, hy - 18, 30, 8, 14), '#fff0c0', { boil: 0, alpha: .7 }) });
  shape(ell(hx, hy - 4, 52, 22, 24), { fill: '#f2f0ea', lw: 4, shade: () => fillOnly(ell(hx, hy - 2, 32, 12, 20), '#c9ccd2', { boil: 0 }) });
  stroke(quad([hx - 30, hy - 6], [hx - 100, hy - 60], [760, 1366]), 4, { line: '#d83a2a' });
  if (al) for (let k = 0; k < 3; k++) { const ph = (t * 2 + k / 3) % 1; shape(K.arc(hx, hy, 110 + ph * 220, 60 + ph * 140, Math.PI * 1.1, Math.PI * 1.9, 20), { closed: false, lw: 8, line: '#ff6a4a', alpha: 1 - ph }); }
  // 9 V battery: black body, gold top band, printed label, snap terminals on the end
  const off = batOff(t);
  push(); translate(-off * 420, 0);
  shape(rr(110, 1306, 240, 100, 12), { fill: C.bat, lw: 7, shade: () => {
    fillOnly(rect(110, 1306, 240, 34), C.batG, { boil: .2 }); fillOnly(rect(110, 1306, 240, 8), '#fff2b0', { boil: 0, alpha: .7 });
    fillOnly(rect(300, 1306, 50, 100), '#3a3b42', { boil: 0 }); fillOnly(rect(120, 1380, 170, 6), '#5a5b64', { boil: 0 }); } });
  K.text('9V', 200, 1366, { font: '900 34px Heebo', fill: '#ffffff' });
  shape([[352, 1322], [364, 1316], [376, 1322], [376, 1338], [364, 1344], [352, 1338]], { fill: '#d8dbe0', lw: 4 });   // hex terminal
  shape(rr(352, 1362, 24, 24, 10), { fill: '#d8dbe0', lw: 4 });                                                     // round terminal
  pop();
  // the clip and its red/black wires stay on the board
  stroke(quad([380, 1330], [410, 1300], [470, 1330]), 5, { line: C.batR }); stroke(quad([380, 1374], [420, 1400], [470, 1370]), 5, { line: '#202024' });
  // low-battery LED
  dot(420, 1300, 12, INK); dot(420, 1300, 9, chirpOn(t) ? '#ffd84a' : '#5a4a20');
  if (chirpOn(t)) glowAt(420, 1300, 60, 'rgba(255,220,80,1)', .7);
}
function inside(t) {
  housing(t);
  const k = smokeK(t), lit = sensorLit(t);
  // room light stopped by the labyrinth (only in the labyrinth shot)
  if (t < AT.c3 + 1) for (let i = 0; i < 5; i++) { const y = 560 + i * 150, ph = (t * .9 + i * .2) % 1; stroke([[1180, y - 40], [lerp(1180, CH.x1 + 50, Math.min(1, ph * 2)), y - 40]], 9, { line: C.lampY, alpha: 1 - ph }); }
  // air zig-zags in
  if (t < AT.c3 + 1) for (let i = 0; i < 6; i++) { const ph = (t * .35 + i / 6) % 1, y = 520 + i * 120, x = lerp(1160, CH.x1 - 120, ph); dot(x, y + Math.sin(ph * 20) * 26, 7, '#cfd8e8'); }
  beam(t);
  ledUnit(t, true);
  smoke(t, k);
  vanes(t);
  sensorUnit(t, lit && t > SMOKE0 + 1.5);
  board(t, alarmOn(t));
  if (alarmOn(t) && (q12(t) % .5) < .25) K.screenRect('#ff4a3a', .14);
  if (alarmOn(t)) K.tag('‎85 dB', 860, 1200, { size: 44, bg: '#ffd9c8', fill: INK });
  // zzz: without a detector, smoke only deepens sleep
  if (t > AT.c6 + 4.3 && t < AT.g4) for (let i = 0; i < 3; i++) { const ph = (t * .5 + i / 3) % 1; K.text('Z', 640 + ph * 120 + i * 20, 820 - ph * 160, { font: `800 ${40 + ph * 40}px Heebo`, fill: '#e9e4f2', outlineW: 8 }); }
}

// ───────── מצלמה ─────────
const WIDE = [540, 740, .86];
const SH = [...K.introShots([530, 945, 1.0], [520, 1020, 1.12], [DX, 840]),
  [PT.sw, WIDE, [540, 730, .9]],
  [AT.c2 + .3, [700, 760, 1.05], [690, 750, 1.1]],
  [AT.c3, [560, 760, 1.0], [560, 750, 1.04]],
  [AT.g2 - .1, [540, 1020, 1.6], [540, 1020, 1.64]],
  [AT.c4, [540, 760, .94], [540, 750, .98]],
  [AT.c5, [600, 1100, 1.2], [600, 1100, 1.24]],
  [AT.g3 - .2, [520, 1080, 1.3], [520, 1080, 1.35]],
  [AT.c6 + 2.6, WIDE, [540, 730, .89]],
  [AT.g4 - .1, [520, 1030, 1.6], [520, 1030, 1.65]],
  [AT.c7 - .6, [540, 760, .94], [540, 750, .99]]];
K.shake(AT.c5 + 1.4, .4, 12);

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    bedroom(t);
    K.CUBE(330, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(565, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    K.portalAt(DX, 840, t, 90);
  } else {
    inside(t);
    const al = alarmOn(t);
    K.CUBE(420, 1250, .45, 1, t, { point: t > AT.c3 + .1 && t < AT.c3 + 1.3 ? -2.6 : t > AT.c3 + 1.4 && t < AT.c3 + 3.2 ? -1.0 : null, mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: t >= AT.c7 ? [.9, -.1] : [.5, -.5] });
    K.GUY(610, 1250, .4, -1, t, { mood: al ? 'panic' : t >= AT.g4 - .2 && t < AT.c7 ? 'surprised' : t >= AT.c7 ? 'calm' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.6],
      ...(al ? { armR: [100, -560], armL: [-100, -560] } : {}) });
  }
  pop();
}
const ev = [
  { t: 2.2, type: 'blink' },
  { t: AT.c2 + .4, type: 'whoosh', dur: 2, v: .2 },
  { t: AT.c3 + .2, type: 'pop', v: .4 }, { t: AT.c3 + 1.6, type: 'tick', v: .4 },
  { t: SMOKE0 + .2, type: 'whoosh', dur: 3, v: .3 }, { t: SMOKE0 + 1.5, type: 'ding', m: 86, v: .25 },
  { t: AT.c5 + .6, type: 'sweep', dur: .7, f0: 400, f1: 1400, v: .15 },
  { t: AT.c5 + 1.4, type: 'alarm', dur: AT.g3 - .2 - AT.c5 - 1.4, v: .3 },
  ...chirps.map(c => ({ t: c, type: 'beep', f: 3400, d: .07, v: .35 })),
  { t: BATOUT, type: 'pop', v: .7 }, { t: BATIN, type: 'clack', v: .7 }, { t: BATIN + .1, type: 'ding', m: 84, v: .25 },
];
K.run(render, ev);
