// רכב חשמלי: "בחורף רכב חשמלי מאבד את רוב הטווח בגלל הקור". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, noodle, dot, seg, eo, ei, eio, back, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { sky: ['#6f8fb8', '#86a3c8', '#9db6d6', '#b4c8e2'], bld: '#c77a52', bldS: '#a65d38', bld2: '#d9a441', bld2S: '#b8842a', bld3: '#6e8fc2', bld3S: '#5272a6', win: '#2c4560', winL: '#ffd77a',
  snow: '#f4f8fc', snowS: '#d3e0ee', asph: '#2f3238', asphS: '#26282d', curb: '#9a948a',
  paint: '#1f6fd1', paintS: '#164f9c', paintH: '#63a4f0', cabin: '#2c3138', tyre: '#1f1d1e', tyreS: '#121112', rim: '#d5dbe0', rimS: '#98a2ab', chrome: '#e8edf1',
  bg: '#2a3347', bgS: '#232b3c', door: '#c8ced4', doorS: '#aab2ba', cell: '#3b8f4e', cellS: '#2c6e3b', cellT: '#c9d0d6', pack: '#5a626d', packS: '#454c56', cool: '#3aa0ff', coolS: '#1f78d6',
  hv: '#ff8a1c', hvS: '#d0650a', inv: '#c9d0d6', invS: '#9aa6b1', igbt: '#2a2e35', stator: '#5d6670', statorS: '#47505a', copper: '#d6813f', copperS: '#a85d26', rotor: '#8e98a3',
  magN: '#e2402f', magS: '#3a6fd8', gear: '#b9c1c9', gearS: '#8d97a1', heat: '#ff5a2a', seat: '#3d4250', seatS: '#2d313c', dash: '#33302e', dashS: '#221f1e', dc: '#ffd84a', blanket: '#c8392f' };
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }

// ───────── זמנים ─────────
const HEAT0 = AT.g3 + .8;                                      // החימום נדלק
const BAR1 = [AT.c6 + .6, AT.c6 + 2.0], BAR2 = [AT.c6 + 2.6, AT.c6 + 4.6];
const heating = t => t > HEAT0 && t < AT.c7 - .2;
const spin = t => t < AT.c4 ? t * 1.2 : AT.c4 * 1.2 + (t - AT.c4) * 4.2;    // סיבוב הרוטור

function snowfall(t, x0, x1, y0, y1, n = 60) {
  for (let k = 0; k < n; k++) { const ph = (t * (.08 + hash(k) * .06) + hash(k * 2.3)) % 1, x = lerp(x0, x1, hash(k * 5.1)) + Math.sin(t * 1.5 + k) * 20, y = lerp(y0, y1, ph);
    dot(x, y, 5 + hash(k * 3) * 4, '#ffffff'); }
}
// ───────── עולם 1: רחוב מושלג ─────────
function wheelSide(x, y, r, sp = 0) {
  shape(ell(x, y, r, r, 48), { fill: C.tyre, lw: 7, shade: () => fillOnly(ell(x + r * .25, y + r * .2, r * .8, r * .8, 30), C.tyreS, { boil: .3 }) });
  for (let k = 0; k < 28; k++) { const a = k / 28 * TAU + sp; stroke([[x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9], [x + Math.cos(a) * r * .99, y + Math.sin(a) * r * .99]], 4, { line: '#3d3a3b', boil: .2 }); }
  shape(ell(x, y, r * .62, r * .62, 36), { fill: C.rim, lw: 6, shade: () => { fillOnly(ell(x + r * .2, y + r * .15, r * .5, r * .5, 24), C.rimS, { boil: .3 }); fillOnly(ell(x - r * .25, y - r * .3, r * .18, r * .08, 12), '#ffffff', { boil: .2 }); } });
  for (let k = 0; k < 6; k++) { const a = sp + k * TAU / 6; shape(noodle([x + Math.cos(a) * r * .16, y + Math.sin(a) * r * .16], [x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55], 0, r * .12, r * .08), { fill: C.rimS, lw: 4 }); }
  shape(ell(x, y, r * .16, r * .16, 18), { fill: C.chrome, lw: 5 });
}
function car(x, y, s) {   // האצ'בק חשמלי, חזית שמאלה, בלי גריל
  push(); translate(x, y); scale(s);
  const body = [[-450, -70], [-462, -130], [-440, -186], [-330, -206], [-200, -224], [-100, -332], [200, -338], [330, -250], [440, -226], [458, -160], [452, -70]];
  shape(spline(body, true, 6), { fill: C.paint, lw: 7, shade: () => { fillOnly(rect(-600, -112, 1200, 60), C.paintS, { boil: .3 }); fillOnly(rect(-480, -204, 940, 9), C.paintH, { boil: .3 }); fillOnly(spline([[-430, -150], [-300, -170], [-200, -172], [-200, -162], [-420, -140]], true, 4), C.paintH, { boil: .2 }); } });
  // שלג על הגג ועל מכסה המנוע
  shape(spline([[-90, -334], [-40, -362], [100, -366], [196, -342], [190, -334], [-80, -330]], true, 5), { fill: C.snow, lw: 5 });
  shape(spline([[-430, -192], [-350, -212], [-220, -228], [-214, -222], [-330, -204], [-430, -184]], true, 4), { fill: C.snow, lw: 4 });
  const glass = [[-184, -216], [-96, -320], [196, -326], [320, -246]];
  shape(glass, { fill: C.cabin, lw: 7, shade: () => {
    shape(ell(-124, -240, 15, 56, 20), { fill: null, lw: 8, line: '#0c0c0e' });
    fillOnly(rr(-40, -300, 70, 100, 18), '#1d2127', { boil: .3 }); fillOnly(rr(160, -300, 60, 90, 18), '#1d2127', { boil: .3 });
    for (const k of [0, 1]) fillOnly([[-110 + k * 230, -324], [-70 + k * 230, -324], [-150 + k * 230, -200], [-190 + k * 230, -200]], 'rgba(220,240,255,.32)', { boil: .2 });
  } });
  shape(rect(40, -330, 20, 116), { fill: '#1a1a1c', lw: 5 });
  for (const xx of [-188, 50]) stroke([[xx, -214], [xx, -82]], 5, { line: '#0f3a73' });
  stroke([[300, -238], [306, -100]], 5, { line: '#0f3a73' }); stroke([[-188, -82], [306, -82]], 5, { line: '#0f3a73' });
  for (const xx of [-30, 210]) shape(rr(xx, -190, 50, 12, 6), { fill: C.chrome, lw: 4 });
  shape(spline([[-198, -234], [-232, -252], [-246, -228], [-206, -214]], true, 4), { fill: C.paint, lw: 5, shade: () => fillOnly(rect(-250, -230, 60, 20), '#1d1d1f', { boil: .2 }) });
  shape(spline([[-458, -168], [-380, -184], [-366, -164], [-450, -150]], true, 4), { fill: '#eaf6ff', lw: 5, shade: () => fillOnly(rect(-450, -166, 80, 5), '#ffffff', { boil: 0 }) });
  shape(rr(-470, -132, 60, 26, 10), { fill: C.paintS, lw: 4 });           // חזית סגורה
  shape(rr(432, -214, 28, 50, 8), { fill: '#ff3a24', lw: 5 });
  shape(rr(-476, -100, 70, 40, 12), { fill: '#2a2a2d', lw: 5 }); shape(rr(410, -100, 60, 40, 12), { fill: '#2a2a2d', lw: 5 });
  shape(rr(-300, -66, 600, 22, 8), { fill: '#2a2a2d', lw: 5 });
  // דלת הטעינה בכנף האחורית, פתוחה, עם כבל
  shape(rr(352, -206, 44, 40, 8), { fill: '#111214', lw: 5, shade: () => { dot(366, -190, 5, '#666'); dot(382, -190, 5, '#666'); dot(374, -178, 5, '#666'); } });
  for (const xx of [-300, 300]) { fillOnly(ell(xx, -70, 106, 100, 30), '#121012', { boil: .3 }); wheelSide(xx, -70, 86, .3); }
  pop();
}
const CARX = 960, CARY = 1450, CS = 1.7, FLOOR = [CARX - 40, CARY - 130];
function street(t) {
  K.bands(C.sky, -900, 760);
  for (const [x, w, h, c, cS] of [[-420, 380, 760, C.bld, C.bldS], [-20, 300, 600, C.bld3, C.bld3S], [300, 420, 860, C.bld2, C.bld2S], [740, 340, 660, C.bld, C.bldS], [1100, 400, 780, C.bld3, C.bld3S]]) {
    const y0 = 1060 - h;
    shape(rect(x, y0, w, h), { fill: c, lw: 7, shade: () => { fillOnly(rect(x + w - 60, y0, 70, h), cS, { boil: .3 });
      for (let yy = y0 + 60; yy < 1000; yy += 120) for (let xx = x + 40; xx < x + w - 70; xx += 90) fillOnly(rect(xx, yy, 50, 70), hash(xx * .3 + yy) > .55 ? C.winL : C.win, { boil: .3 }); } });
    shape(spline([[x - 10, y0 + 6], [x + w * .3, y0 - 22], [x + w * .7, y0 - 18], [x + w + 10, y0 + 6]], true, 4), { fill: C.snow, lw: 5 });
  }
  // עץ חשוף עם שלג
  shape(rect(150, 760, 30, 320), { fill: '#5e4030', lw: 6 });
  for (const [a, b] of [[[165, 860], [80, 720]], [[165, 820], [260, 690]], [[165, 900], [250, 820]], [[120, 790], [110, 690]]]) { stroke([a, b], 14, { line: '#5e4030' }); dot(b[0], b[1] - 6, 14, C.snow); }
  fillOnly(rect(-800, 1060, 2800, 40), C.snow, { boil: 0 }); stroke([[-800, 1060], [2000, 1060]], 5);
  fillOnly(rect(-800, 1100, 2800, 350), C.asph, { boil: 0 }); stroke([[-800, 1100], [2000, 1100]], 6);
  for (let x = -800; x < 2000; x += 260) fillOnly(rect(x, 1235, 140, 14), '#cfd4da', { boil: .2 });
  for (let k = 0; k < 10; k++) shape(spline([[-700 + k * 290, 1440], [-660 + k * 290, 1420], [-560 + k * 290, 1418], [-520 + k * 290, 1440]], true, 4), { fill: C.snowS, lw: 4 });
  fillOnly(rect(-800, 1450, 2800, 44), C.curb, { boil: 0 }); stroke([[-800, 1450], [2000, 1450]], 6);
  shape(spline([[-800, 1480], [-300, 1470], [300, 1484], [900, 1468], [2000, 1480], [2000, 2300], [-800, 2300]], true, 4), { fill: C.snow, lw: 6, shade: () => { for (let k = 0; k < 6; k++) fillOnly(ell(-500 + k * 450, 1700 + (k % 2) * 120, 160, 26, 20), C.snowS, { boil: .3 }); } });
  car(CARX, CARY, CS);
  snowfall(t, -200, 1300, 0, 1600, 70);
  K.tag('‎-7°', 180, 980, { size: 54, bg: '#dff2fb', fill: INK });
}

// ───────── עולם 2: חתך הרכב החשמלי ─────────
const BAT = [-620, 1140, 1160, 240];           // x, y, w, h
const INV = [600, 980, 240, 170];
const M = [1000, 1180], MR = 160, WH = [1092, 1340], WR = 200, GR = 130, PR = 55;
const HEATER = [-760, 960];
const cables = { dc: [[BAT[0] + BAT[2] - 20, BAT[1] + 40], [560, 1100], [INV[0] + 10, INV[1] + 120]], heat: [[BAT[0] + 40, BAT[1] + 20], [-650, 1100], [HEATER[0] + 60, HEATER[1] + 70]] };
const ph3 = k => [[INV[0] + INV[2] - 10, INV[1] + 40 + k * 40], [880 + k * 10, INV[1] + 60 + k * 40], [M[0] - 120 + k * 30, M[1] - 100 + k * 20]];
const PDC = K.path(cables.dc), PH = K.path(cables.heat), P3 = [0, 1, 2].map(k => K.path(ph3(k)));
function inside(t) {
  K.screenRect(C.bg);
  snowfall(t, -1200, 1700, -200, 1700, 90);
  fillOnly(rect(-1800, 1540, 4400, 900), C.snow, { boil: 0 }); stroke([[-1800, 1540], [2600, 1540]], 7);
  for (let k = 0; k < 8; k++) fillOnly(ell(-1200 + k * 380, 1640 + (k % 2) * 90, 150, 22, 20), C.snowS, { boil: .3 });
  // גוף הרכב בחתך
  fillOnly([[-1000, 1000], [-560, 920], [-300, 540], [700, 520], [1150, 900], [1250, 1000], [1250, 1400], [-1000, 1400]], C.door, { boil: 0 });
  shape([[-470, 900], [-300, 600], [100, 590], [100, 900]], { fill: '#7fb0d6', lw: 6, shade: () => fillOnly([[-260, 590], [-200, 590], [-330, 900], [-390, 900]], '#ffffff', { alpha: .35, boil: 0 }) });
  shape([[140, 590], [660, 580], [960, 880], [140, 900]], { fill: '#7fb0d6', lw: 6, shade: () => fillOnly([[300, 580], [360, 580], [260, 900], [200, 900]], '#ffffff', { alpha: .35, boil: 0 }) });
  K.tube([[-1000, 1000], [-560, 920], [-300, 540], [700, 520], [1150, 900], [1250, 1000]], 24, C.paint, C.paintH);
  K.tube([[-1000, 1400], [1250, 1400]], 28, C.paint, C.paintH);
  // מושבים
  for (const sx of [-260, 300]) { shape(spline([[sx, 1120], [sx + 220, 1120], [sx + 240, 1060], [sx + 200, 1040], [sx, 1050]], true, 5), { fill: C.seat, lw: 7, shade: () => fillOnly(rect(sx, 1090, 260, 40), C.seatS, { boil: .3 }) });
    shape(spline([[sx + 150, 1060], [sx + 230, 1060], [sx + 210, 720], [sx + 150, 700], [sx + 120, 740]], true, 5), { fill: C.seat, lw: 7, shade: () => fillOnly(rect(sx + 200, 690, 60, 400), C.seatS, { boil: .3 }) });
    shape(rr(sx + 140, 610, 76, 100, 24), { fill: C.seat, lw: 7 }); }
  // לוח מחוונים ומחמם
  shape([[-1000, 1000], [-560, 920], [-470, 930], [-460, 1040], [-1000, 1060]], { fill: C.dash, lw: 7, shade: () => fillOnly(rr(-640, 950, 130, 50, 10), '#141a20', { boil: 0 }) });
  fillOnly(rr(-632, 958, 70, 34, 8), '#2fa3e8', { boil: 0, alpha: .85 });
  const hOn = heating(t);
  shape(rr(HEATER[0], HEATER[1], 160, 120, 14), { fill: '#4b525c', lw: 7, shade: () => { for (let k = 0; k < 6; k++) stroke(K.snake(HEATER[0] + 20, HEATER[1] + 20 + k * 14, 90, 8, 8), 4, { line: hOn ? '#ff6a2a' : '#8a939c' }); } });
  if (hOn) glowAt(HEATER[0] + 70, HEATER[1] + 60, 160, '#ff7a3a', .55);
  push(); translate(HEATER[0] + 130, HEATER[1] + 60); rotate(hOn ? q12(t) * 9 : 0); for (let k = 0; k < 4; k++) { rotate(TAU / 4); shape(ell(0, -18, 8, 16, 10), { fill: '#9aa6b1', lw: 3 }); } pop();
  if (hOn) for (let k = 0; k < 6; k++) { const ph = (t * .5 + k / 6) % 1; K.heatWave(HEATER[0] + 200 + ph * 700, 1000 - k * 30, 120, t + k, { col: C.heat, amp: 12 }); }
  // חבילת הסוללות: מארז, מודולים, תאים, צינור קירור
  const [bx, by, bw, bh] = BAT;
  shape(rr(bx - 20, by - 20, bw + 40, bh + 40, 18), { fill: C.pack, lw: 8, shade: () => { fillOnly(rect(bx - 20, by + bh - 10, bw + 40, 40), C.packS, { boil: .3 }); for (let x = bx; x < bx + bw; x += 120) dot(x + 10, by - 8, 5, '#8a939c'); } });
  fillOnly(rect(bx, by, bw, bh), '#1e2228', { boil: 0 });
  for (let m = 0; m < 4; m++) { const mx = bx + 20 + m * 285;
    shape(rr(mx, by + 14, 265, bh - 28, 10), { fill: '#2b3038', lw: 5, shade: () => {
      for (let c = 0; c < 11; c++) { const cx = mx + 18 + c * 23;
        fillOnly(rr(cx - 9, by + 40, 18, bh - 70, 7), C.cell, { boil: .2 }); fillOnly(rect(cx - 9, by + 40, 6, bh - 70), '#5cc06c', { boil: 0 }); fillOnly(rr(cx - 9, by + 34, 18, 12, 4), C.cellT, { boil: .2 }); }
      fillOnly(rect(mx, by + 24, 265, 8), '#c9a24e', { boil: .2 }); } });
    // מחשב הניהול: נורית לכל מודול
    dot(mx + 250, by + 26, 7, Math.floor(t * 2 + m) % 4 ? '#5dff8a' : '#1d5a2e'); }
  // צינור קירור שמתפתל בין המודולים
  const cool = []; for (let m = 0; m <= 4; m++) { const x = bx + 10 + m * 285; cool.push([x, by + bh - 6], [x, by + 6]); if (m < 4) cool.push([x + 6, by + 6]); }
  const CP = K.path([[bx - 60, by + bh + 4], ...cool.slice(0, 1), [bx + 10, by + bh - 6], [bx + bw + 40, by + bh - 6]]);
  stroke([[bx - 40, by + bh - 6], [bx + bw + 30, by + bh - 6]], 18, { line: INK }); stroke([[bx - 40, by + bh - 6], [bx + bw + 30, by + bh - 6]], 11, { line: C.cool });
  for (let k = 0; k < 24; k++) { const u = (k / 24 + t * .08) % 1; dot(lerp(bx - 40, bx + bw + 30, u), by + bh - 6, 5, '#d8f0ff'); }
  // כבלי מתח גבוה כתומים
  K.tube(cables.dc, 14, C.hv, '#ffc07a'); K.tube(cables.heat, 12, C.hv, '#ffc07a');
  for (let k = 0; k < 8; k++) { const [x, y] = PDC.at(Math.min(.999, (k / 8 + t * .5) % 1)); dot(x, y, 9, INK); dot(x, y, 6, C.dc); }
  if (hOn) for (let k = 0; k < 10; k++) { const [x, y] = PH.at(Math.min(.999, (k / 10 + t * .7) % 1)); dot(x, y, 9, INK); dot(x, y, 6, C.dc); }
  // הממיר: שישה מתגים שנדלקים בתורם
  const [ix, iy, iw, ih] = INV;
  shape(rr(ix, iy, iw, ih, 16), { fill: C.inv, lw: 8, shade: () => { fillOnly(rect(ix + iw - 40, iy - 10, 50, ih + 20), C.invS, { boil: .3 }); for (let k = 0; k < 7; k++) stroke([[ix + 16 + k * 26, iy + 6], [ix + 16 + k * 26, iy + 20]], 4, { line: C.invS }); } });
  for (const [qx, qy] of [[ix + 10, iy + 10], [ix + iw - 10, iy + 10], [ix + 10, iy + ih - 10], [ix + iw - 10, iy + ih - 10]]) dot(qx, qy, 5, '#6a737c');
  const sw = Math.floor(t * 6) % 6;
  for (let k = 0; k < 6; k++) { const qx = ix + 30 + (k % 3) * 62, qy = iy + 40 + Math.floor(k / 3) * 60, on = (k === sw || k === (sw + 3) % 6);
    shape(rr(qx, qy, 46, 42, 6), { fill: C.igbt, lw: 4, shade: () => fillOnly(rr(qx + 8, qy + 8, 30, 26, 4), on ? '#ffe14a' : '#454b55', { boil: 0 }) }); if (on) glowAt(qx + 23, qy + 21, 40, '#fff0a0', .5); }
  // שלושה כבלי פאזה: הזרם הולך וחוזר
  for (let k = 0; k < 3; k++) { K.tube(ph3(k), 10, C.hv, '#ffc07a');
    for (let j = 0; j < 5; j++) { const u = clamp(j / 5 + .1 + .08 * Math.sin(t * 9 + k * TAU / 3), 0, .999), [x, y] = P3[k].at(u); dot(x, y, 8, INK); dot(x, y, 5.5, ['#ffd84a', '#ff9a3a', '#ff5a7a'][k]); } }
  // צג קטן מעל הממיר: ישר נכנס, גלים יוצאים
  shape(rr(560, 760, 320, 170, 14), { fill: '#3b4148', lw: 6 });
  fillOnly(rect(576, 776, 288, 138), '#141a1f', { boil: 0 });
  stroke([[588, 845], [700, 845]], 6, { line: '#ffd84a', boil: .2 });
  for (let k = 0; k < 3; k++) { const p = []; for (let x = 0; x <= 140; x += 6) p.push([716 + x, 845 + Math.sin(x * .09 - t * 6 + k * TAU / 3) * 46]); stroke(p, 5, { line: ['#ffd84a', '#ff9a3a', '#ff5a7a'][k], boil: .2 }); }
  stroke([[708, 790], [708, 900]], 3, { line: '#4a5560' });
  // גלגל אחורי, גלגל שיניים גדול, מנוע
  const a = spin(t);
  wheelSide(WH[0], WH[1], WR, -a / (GR / PR));
  gear(WH[0], WH[1], GR, 30, -a / (GR / PR), C.gear, C.gearS);
  // המנוע בחתך: סטטור עם סלילים ושדה מסתובב, רוטור עם מגנטים
  shape(ell(M[0], M[1], MR + 22, MR + 22, 60), { fill: C.statorS, lw: 8, shade: () => { for (let k = 0; k < 24; k++) { const b = k / 24 * TAU; stroke([[M[0] + Math.cos(b) * (MR + 8), M[1] + Math.sin(b) * (MR + 8)], [M[0] + Math.cos(b) * (MR + 22), M[1] + Math.sin(b) * (MR + 22)]], 4, { line: '#39414a' }); } } });
  shape(ell(M[0], M[1], MR, MR, 60), { fill: C.stator, lw: 6 });
  const field = a;
  for (let k = 0; k < 9; k++) { const b = k / 9 * TAU, d = Math.cos(b - field), on = d > .6;
    push(); translate(M[0] + Math.cos(b) * (MR - 34), M[1] + Math.sin(b) * (MR - 34)); rotate(b);
    shape(rr(-22, -20, 44, 40, 8), { fill: on ? '#ffb15a' : C.copper, lw: 4, shade: () => { for (let j = 0; j < 4; j++) stroke([[-18 + j * 11, -18], [-18 + j * 11, 18]], 3, { line: C.copperS }); } }); pop();
    if (on) glowAt(M[0] + Math.cos(b) * (MR - 34), M[1] + Math.sin(b) * (MR - 34), 50, '#ffd27a', .6); }
  push(); translate(M[0], M[1]); rotate(a - Math.PI / 2);
  shape(ell(0, 0, MR - 64, MR - 64, 40), { fill: C.rotor, lw: 6, shade: () => { for (let k = 0; k < 4; k++) { rotate(TAU / 4); fillOnly(rr(-26, -(MR - 70), 52, 26, 6), k % 2 ? C.magN : C.magS, { boil: .2 }); } } });
  pop();
  gear(M[0], M[1], PR, 13, a, '#d9dfe4', C.gearS);
  shape(ell(M[0], M[1], 14, 14, 16), { fill: C.chrome, lw: 5 });
}
function gear(x, y, r, n, a, col, colS) {
  const p = []; for (let k = 0; k < n * 4; k++) { const b = a + k / (n * 4) * TAU, rr_ = k % 4 < 2 ? r + 12 : r - 4; p.push([x + Math.cos(b) * rr_, y + Math.sin(b) * rr_]); }
  shape(p, { fill: col, lw: 5, shade: () => { fillOnly(ell(x + r * .2, y + r * .2, r * .8, r * .8, 30), colS, { boil: .2 }); fillOnly(ell(x - r * .3, y - r * .35, r * .3, r * .12, 14), '#ffffff', { alpha: .5, boil: 0 }); } });
  if (r > 80) for (let k = 0; k < 5; k++) { const b = a + k / 5 * TAU; shape(ell(x + Math.cos(b) * r * .55, y + Math.sin(b) * r * .55, r * .15, r * .15, 14), { fill: '#6f7a85', lw: 4 }); }
}
// לוח השוואה: כמה מהאנרגיה מגיע לגלגלים
function board(t, on) {
  if (on <= 0) return;
  push(); translate(800, 790); scale(on * 1.15);
  shape(rr(-250, -150, 500, 300, 20), { fill: '#f7f3ea', lw: 7 });
  const rows = [['חשמלי', .8, 'יותר משלושה רבעים'], ['בנזין', .3, 'פחות משליש']];
  rows.forEach(([lab, f, txt], i) => { const y = -90 + i * 120, k = eo(seg(t, AT.c5 + .4 + i * 1.6, AT.c5 + 1.6 + i * 1.6));
    K.text(lab, 200, y, { font: '800 34px Heebo', align: 'right' });
    shape(rr(-230, y + 18, 400, 34, 10), { fill: '#ffd0bf', lw: 5, shade: () => { fillOnly(rect(-230, y + 18, 400 * f * k, 34), '#4cc35e', { boil: 0 }); for (let j = 0; j < 4; j++) if (k > .9) K.heatWave(-230 + 400 * f + 30 + j * 40 * (1 - f) * 2, y + 50, 30, t + j, { col: C.heat, lw: 4, amp: 5 }); } });
    if (k > .9) K.text(txt, -230 + 400 * f / 2 + (f < .5 ? 120 : 0), y + 76, { font: '700 26px Heebo', fill: '#333' }); });
  pop();
}
// לוח הטווח: קור בלבד מול קור עם חימום
function rangeBoard(t) {
  const k1 = eo(seg(t, ...BAR1)), k2 = eo(seg(t, ...BAR2)), on = eo(seg(t, BAR1[0] - .3, BAR1[0]));
  if (on <= 0) return;
  push(); translate(-480, 790); scale(on * 1.25);
  shape(rr(-180, -130, 360, 300, 20), { fill: '#f7f3ea', lw: 7 });
  K.text('טווח', 0, -96, { font: '800 32px Heebo' });
  for (const [i, k, f, lab, num] of [[0, k1, .12, 'קור', '‎-12%'], [1, k2, .41, 'קור + חימום', '‎-41%']]) {
    const x = -90 + i * 180, y0 = -60, h = 170;
    shape(rr(x - 40, y0, 80, h, 10), { fill: '#4cc35e', lw: 5, shade: () => fillOnly(rect(x - 40, y0, 80, h * f * k), '#e8e3d6', { boil: 0 }) });
    shape(rr(x - 14, y0 - 12, 28, 14, 4), { fill: '#888', lw: 3 });
    if (k > .05) K.tag(num, x, y0 + h * f * k + 4, { size: 30, bg: '#ffd0bf', fill: INK });
    K.text(lab, x, y0 + h + 28, { font: '700 24px Heebo' }); }
  pop();
}
function blanket(x, y, s) {   // שמיכה משובצת על כתפי הבחור
  const p = [[x - 120 * s, y - 440 * s], [x + 120 * s, y - 440 * s], [x + 140 * s, y - 120 * s], [x - 140 * s, y - 120 * s]];
  shape(spline([p[0], [x, y - 470 * s], p[1], p[2], [x, y - 100 * s], p[3]], true, 5), { fill: C.blanket, lw: 6, shade: () => {
    for (let k = -3; k <= 3; k++) fillOnly(rect(x + k * 44 * s - 8 * s, y - 480 * s, 16 * s, 400 * s), '#f2c21b', { alpha: .7, boil: 0 });
    for (let k = 0; k < 4; k++) fillOnly(rect(x - 160 * s, y - 420 * s + k * 80 * s, 320 * s, 14 * s), '#1d1d1f', { alpha: .45, boil: 0 }); } });
}

// ───────── מצלמה ─────────
const WIDE = [180, 1120, .45];
const BATC = [-120, 1090, 1.15], INVC = [610, 1060, 1.1], MOTC = [1050, 1200, 1.3], EFF = [680, 960, .95], HEATC = [-380, 940, 1.0];
const cast = t => t < AT.c3 ? { c: [-250, 1120, .45], g: [-100, 1120, .45, -1] } : t < AT.g3 - .3 ? { c: [300, 1120, .45], g: [440, 1120, .45, -1] } : { c: [-250, 1120, .45], g: [-110, 1120, .45, -1] };
const SH = [...K.introShots([580, 1170, .86], [520, 1250, 1.1], FLOOR),
  [PT.sw, WIDE, [180, 1120, .5]],
  [AT.c2 + .1, BATC, [-120, 1080, 1.2]],
  [AT.g2 - .1, [-140, 960, 2.2], [-140, 960, 2.25]],
  [AT.c3, INVC, [620, 1050, 1.12]],
  [AT.c4, MOTC, [1050, 1200, 1.4]],
  [AT.c5, EFF, [685, 960, .96]],
  [AT.g3 - .3, [-145, 960, 2.2], [-145, 960, 2.25]],
  [AT.c6, HEATC, [-380, 940, 1.04]],
  [AT.g4 - .05, [-145, 960, 2.25], [-145, 960, 2.3]],
  [AT.c7 - .2, [200, 1080, .62], [200, 1070, .68]]];
K.shake(AT.g4 + .1, .3, 10);

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    street(t);
    const shiv = t < AT.c1 ? Math.sin(q12(t) * 40) * 3 : 0;
    K.CUBE(300, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(500 + shiv, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    K.portalAt(FLOOR[0], FLOOR[1], t, 120);
  } else {
    inside(t);
    board(t, t >= AT.c5 && t < AT.g3 - .3 ? eo(seg(t, AT.c5, AT.c5 + .3)) : 0);
    if (t >= AT.c6 - .1 && t < AT.c7 - .2) rangeBoard(t);
    if (t < AT.c2 + 6) K.tag('‎25°', BAT[0] + 600, BAT[1] + BAT[2] * 0 - 60, { size: 40, bg: '#dff2fb', fill: INK });
    const { c, g } = cast(t), cold = t >= AT.g4 && t < AT.c7;
    K.CUBE(c[0], c[1], c[2], 1, t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [.8, -.3] });
    K.GUY(g[0], g[1], g[2], g[3], t, { mood: t >= AT.c7 ? 'happy' : cold ? 'calm' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.6] });
    if (t > AT.g4 + .2) blanket(g[0], g[1], g[2] * eo(seg(t, AT.g4 + .2, AT.g4 + .5)) || .001);
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'hiss', dur: 4, v: .08 }, { t: 1.5, type: 'whoosh', dur: 1.6, v: .2 },
  { t: AT.c2 + .4, type: 'bubbles', dur: 5, rate: 5, v: .18 },
  { t: AT.c3 + .3, type: 'hum', dur: 6, f: 180, v: .18 }, { t: AT.c3 + .5, type: 'tick', v: .4 }, { t: AT.c3 + 1.0, type: 'tick', v: .4 }, { t: AT.c3 + 1.5, type: 'tick', v: .4 },
  { t: AT.c4 + .2, type: 'sweep', dur: 4, f0: 120, f1: 900, v: .16 },
  { t: AT.c5 + .5, type: 'ding', m: 84, v: .3 }, { t: AT.c5 + 2.1, type: 'ding', m: 76, v: .3 },
  { t: HEAT0, type: 'clack', v: .6 }, { t: HEAT0 + .1, type: 'hum', dur: 7, f: 90, v: .25 },
  { t: BAR1[1], type: 'pop', v: .4 }, { t: BAR2[1], type: 'thump', v: .5 },
  { t: AT.g4 + .2, type: 'whoosh', dur: .6, v: .4 },
]);
