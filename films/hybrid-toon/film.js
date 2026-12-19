// רכב היברידי: "רכב היברידי צריך לחבר לחשמל". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, noodle, dot, seg, eo, ei, eio, back, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { sky: ['#5fb2ea', '#78c0ef', '#93cdf2', '#addaf5'], bld: '#d98b5f', bldS: '#b86a42', bld2: '#e6b84a', bld2S: '#c4952c', bld3: '#7f9fd0', bld3S: '#6280b3', win: '#33506e', winH: '#9cc7e6',
  asph: '#2f3238', line: '#f5f1e6', walk: '#c8c2b6', walkS: '#aea698', curb: '#9a948a', leaf: '#4f9a3a', leafS: '#3b7d2a',
  paint: '#2e9e4f', paintS: '#1f7a39', paintH: '#6fd18a', cabin: '#2c3138', tyre: '#1f1d1e', tyreS: '#121112', rim: '#d5dbe0', rimS: '#98a2ab', chrome: '#e8edf1',
  bg: '#33384a', bgS: '#2a2e3d', floor: '#4a505c', alu: '#c9d0d6', aluS: '#9aa6b1', block: '#9aa3ad', blockS: '#78828d', head: '#d13a2e', piston: '#d8dde2', fire: '#ffb02a',
  ring: '#4cbf62', ringS: '#2f9a47', carrier: '#ff9a2a', carrierS: '#d4761a', sun: '#3f86e8', sunS: '#2a64b8', planet: '#d5dbe0', planetS: '#a2abb4',
  mg: '#5d6670', mgS: '#47505a', copper: '#d6813f', copperS: '#a85d26', hv: '#ff8a1c', cell: '#3b8f4e', fuel: '#e8a01c', elec: '#ffe14a', cable: '#ff7a1a' };
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }

// ───────── מצבי הנסיעה ─────────
// wc: נושא הפלנטות (מנוע הבנזין), wr: הטבעת (גלגלים ומנוע החשמל), ws: השמש (הגנרטור)
const R = 3.5;
const C4MID = AT.c4 + (AT.c5 - AT.c4) * .5;
function mode(t) {
  if (t < AT.c3) return 'idle';
  if (t < AT.c4) return 'cruise';
  if (t < C4MID) return 'crawl';
  if (t < AT.c5) return 'boost';
  if (t < AT.g3 - .3) return 'brake';
  if (t < AT.c7) return 'cruise2';
  return 'cruise';
}
const SPEED = { idle: [.25, .25], cruise: [1, .8], crawl: [0, .6], boost: [1.5, 1.3], brake: [0, .7], cruise2: [.9, .7] };
function speeds(t) { const [wc, wr] = SPEED[mode(t)]; let r = wr; if (mode(t) === 'brake') r = lerp(.9, .15, seg(t, AT.c5, AT.c5 + 3.6)); return [wc, r, (1 + R) * wc - R * r]; }
const ANG = []; { let c = 0, r = 0, s = 0; for (let i = 0; i <= Math.ceil(K.DUR * 48) + 2; i++) { ANG.push([c, r, s]); const [wc, wr, ws] = speeds(i / 48); c += wc / 48 * 2.2; r += wr / 48 * 2.2; s += ws / 48 * 2.2; } }
const ang = t => ANG[clamp(Math.floor(q12(t) * 48), 0, ANG.length - 1)];
const engOn = t => speeds(t)[0] > .01;
const batLevel = t => { let v = .45; v += .25 * seg(t, AT.c3 + 1, AT.c4); v -= .2 * seg(t, AT.c4, C4MID); v -= .06 * seg(t, C4MID, AT.c5); v += .22 * seg(t, AT.c5, AT.c5 + 3.6); return clamp(v, .1, .95); };

// ───────── עולם 1: הרחוב ─────────
function wheelSide(x, y, r, sp = 0) {
  shape(ell(x, y, r, r, 48), { fill: C.tyre, lw: 7, shade: () => fillOnly(ell(x + r * .25, y + r * .2, r * .8, r * .8, 30), C.tyreS, { boil: .3 }) });
  for (let k = 0; k < 28; k++) { const a = k / 28 * TAU + sp; stroke([[x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9], [x + Math.cos(a) * r * .99, y + Math.sin(a) * r * .99]], 4, { line: '#3d3a3b', boil: .2 }); }
  shape(ell(x, y, r * .62, r * .62, 36), { fill: C.rim, lw: 6, shade: () => { fillOnly(ell(x + r * .2, y + r * .15, r * .5, r * .5, 24), C.rimS, { boil: .3 }); fillOnly(ell(x - r * .25, y - r * .3, r * .18, r * .08, 12), '#ffffff', { boil: .2 }); } });
  for (let k = 0; k < 5; k++) { const a = sp + k * TAU / 5; for (const o of [-.12, .12]) shape(noodle([x + Math.cos(a) * r * .16, y + Math.sin(a) * r * .16], [x + Math.cos(a + o) * r * .56, y + Math.sin(a + o) * r * .56], 0, r * .07, r * .05), { fill: C.rimS, lw: 3 }); }
  shape(ell(x, y, r * .16, r * .16, 18), { fill: C.chrome, lw: 5 });
}
function car(x, y, s) {   // האצ'בק היברידי, חזית שמאלה
  push(); translate(x, y); scale(s);
  const body = [[-450, -70], [-462, -126], [-440, -184], [-320, -204], [-196, -224], [-60, -340], [180, -340], [330, -250], [440, -226], [458, -160], [452, -70]];
  shape(spline(body, true, 6), { fill: C.paint, lw: 7, shade: () => { fillOnly(rect(-600, -112, 1200, 60), C.paintS, { boil: .3 }); fillOnly(rect(-480, -204, 940, 9), C.paintH, { boil: .3 }); fillOnly(spline([[-430, -150], [-300, -170], [-200, -172], [-200, -162], [-420, -140]], true, 4), C.paintH, { boil: .2 }); } });
  const glass = [[-184, -216], [-66, -326], [176, -328], [318, -248]];
  shape(glass, { fill: C.cabin, lw: 7, shade: () => {
    shape(ell(-124, -238, 15, 56, 20), { fill: null, lw: 8, line: '#0c0c0e' });
    fillOnly(rr(-20, -300, 70, 100, 18), '#1d2127', { boil: .3 }); fillOnly(rr(170, -300, 60, 90, 18), '#1d2127', { boil: .3 });
    for (const k of [0, 1]) fillOnly([[-90 + k * 230, -326], [-50 + k * 230, -326], [-150 + k * 230, -200], [-190 + k * 230, -200]], 'rgba(220,240,255,.32)', { boil: .2 });
  } });
  shape(rect(44, -330, 20, 116), { fill: '#1a1a1c', lw: 5 });
  for (const xx of [-188, 54]) stroke([[xx, -214], [xx, -82]], 5, { line: '#155a28' });
  stroke([[300, -238], [306, -100]], 5, { line: '#155a28' }); stroke([[-188, -82], [306, -82]], 5, { line: '#155a28' });
  for (const xx of [-30, 210]) shape(rr(xx, -190, 50, 12, 6), { fill: C.chrome, lw: 4 });
  shape(spline([[-198, -234], [-232, -252], [-246, -228], [-206, -214]], true, 4), { fill: C.paint, lw: 5, shade: () => fillOnly(rect(-250, -230, 60, 20), '#1d1d1f', { boil: .2 }) });
  shape(spline([[-458, -168], [-380, -184], [-366, -164], [-450, -150]], true, 4), { fill: '#fff3c4', lw: 5, shade: () => fillOnly(rect(-450, -166, 80, 5), '#ffffff', { boil: 0 }) });
  shape(rr(-476, -134, 54, 40, 10), { fill: '#1d1d1f', lw: 5, shade: () => { for (let k = 0; k < 4; k++) stroke([[-470, -126 + k * 9], [-428, -126 + k * 9]], 3, { line: '#55555a' }); } });
  shape(rr(-80, -150, 64, 24, 8), { fill: '#3f86e8', lw: 4 });       // תג "היברידי" כחול
  shape(rr(320, -170, 40, 34, 6), { fill: C.paintS, lw: 4 });         // מכסה דלק
  shape(rr(432, -214, 28, 50, 8), { fill: '#ff3a24', lw: 5 });
  shape(rr(-476, -100, 70, 40, 12), { fill: '#2a2a2d', lw: 5 }); shape(rr(410, -100, 60, 40, 12), { fill: '#2a2a2d', lw: 5 });
  shape(rr(-300, -66, 600, 22, 8), { fill: '#2a2a2d', lw: 5 });
  for (const xx of [-300, 300]) { fillOnly(ell(xx, -70, 106, 100, 30), '#121012', { boil: .3 }); wheelSide(xx, -70, 86, .3); }
  pop();
}
const CARX = 1210, CARY = 1450, CS = 1.7, PORT = [CARX - 320 * CS, CARY - 160 * CS];
function socket(x, y, s = 1) {   // שקע חשמל בקיר
  push(); translate(x, y); scale(s);
  shape(rr(-50, -50, 100, 100, 14), { fill: '#f4f1ea', lw: 6, shade: () => fillOnly(rect(30, -50, 30, 100), '#d9d4c8', { boil: .2 }) });
  shape(ell(0, 0, 32, 32, 20), { fill: '#e6e1d6', lw: 4 }); dot(-12, 0, 6); dot(12, 0, 6);
  pop();
}
function cableCoil(x, y, s, plug = 0) {   // כבל מאריך כתום מגולגל ביד
  push(); translate(x, y); scale(s);
  for (let k = 0; k < 4; k++) shape(ell(0, 60 + k * 6, 60 - k * 3, 70 - k * 4, 30), { fill: null, lw: 13, line: C.cable });
  for (let k = 0; k < 4; k++) stroke(ell(0, 60 + k * 6, 60 - k * 3, 70 - k * 4, 30), 5, { line: '#ffb26a' });
  stroke([[0, 130], [20, 170], [30, 200 + plug * 20]], 12, { line: C.cable });
  shape(rr(16, 196 + plug * 20, 30, 44, 8), { fill: '#262626', lw: 5 }); stroke([[24, 240 + plug * 20], [24, 256 + plug * 20]], 5, { line: '#cfd5da' }); stroke([[38, 240 + plug * 20], [38, 256 + plug * 20]], 5, { line: '#cfd5da' });
  pop();
}
function street(t) {
  K.bands(C.sky, -900, 760);
  for (const [x, w, h, c, cS] of [[-420, 380, 760, C.bld, C.bldS], [-20, 300, 600, C.bld3, C.bld3S], [300, 420, 860, C.bld2, C.bld2S], [740, 340, 660, C.bld, C.bldS], [1100, 400, 780, C.bld3, C.bld3S]]) {
    const y0 = 1060 - h;
    shape(rect(x, y0, w, h), { fill: c, lw: 7, shade: () => { fillOnly(rect(x + w - 60, y0, 70, h), cS, { boil: .3 }); fillOnly(rect(x, y0, w, 22), cS, { boil: .3 });
      for (let yy = y0 + 60; yy < 1000; yy += 120) for (let xx = x + 40; xx < x + w - 70; xx += 90) { fillOnly(rect(xx, yy, 50, 70), C.win, { boil: .3 }); fillOnly(rect(xx + 6, yy + 6, 12, 40), C.winH, { boil: .2 }); } } });
  }
  shape(rect(150, 780, 34, 300), { fill: '#6e4a30', lw: 6 }); shape(K.curls(165, 720, 130, 10, 18), { fill: C.leaf, lw: 7, shade: () => fillOnly(ell(215, 770, 110, 90, 20), C.leafS, { boil: .3 }) });
  fillOnly(rect(-800, 1060, 2800, 40), C.walkS, { boil: 0 }); stroke([[-800, 1060], [2000, 1060]], 5);
  fillOnly(rect(-800, 1100, 2800, 350), C.asph, { boil: 0 }); stroke([[-800, 1100], [2000, 1100]], 6);
  for (let x = -800; x < 2000; x += 260) fillOnly(rect(x, 1235, 140, 14), C.line, { boil: .2 });
  fillOnly(rect(-800, 1450, 2800, 44), C.curb, { boil: 0 }); stroke([[-800, 1450], [2000, 1450]], 6); stroke([[-800, 1494], [2000, 1494]], 5);
  fillOnly(rect(-800, 1494, 2800, 800), C.walk, { boil: 0 });
  for (let k = 0; k < 5; k++) stroke([[-800, 1540 + k * k * 18 + k * 30], [2000, 1540 + k * k * 18 + k * 30]], 4, { line: C.walkS, boil: .3 });
  for (let x = -800; x < 2000; x += 200) stroke([[x, 1494], [x - 80, 2000]], 4, { line: C.walkS, boil: .3 });
  // עמוד תאורה
  shape(rect(40, 520, 26, 940), { fill: '#3d4450', lw: 6 }); shape(rr(10, 500, 110, 34, 12), { fill: '#3d4450', lw: 6 }); shape(rr(70, 530, 50, 20, 8), { fill: '#fff4c4', lw: 4 });
  car(CARX, CARY, CS);
}

// ───────── עולם 2: מערכת ההנעה בחתך ─────────
const PG = [430, 930], RO = 240, RI = 210, SR = 58, PR = 70, ORB = 140;
const MG1 = [170, 700, 72], MG2 = [PG[0] + RO + 70, PG[1], 118], PIN = 70, WH = [830, 1405, 168];
const ENG = [-580, 760, 500, 540], TANK = [-840, 1120, 200, 280], BAT = [-560, 1440, 1120, 120];
function gear(x, y, r, n, a, col, colS, { hub = true } = {}) {
  const p = []; for (let k = 0; k < n * 4; k++) { const b = a + k / (n * 4) * TAU, q = k % 4 < 2 ? r + 11 : r - 5; p.push([x + Math.cos(b) * q, y + Math.sin(b) * q]); }
  shape(p, { fill: col, lw: 5, shade: () => { fillOnly(ell(x + r * .2, y + r * .2, r * .8, r * .8, 30), colS, { boil: .2 }); fillOnly(ell(x - r * .3, y - r * .35, r * .3, r * .12, 14), '#ffffff', { alpha: .5, boil: 0 }); } });
  if (hub) { shape(ell(x, y, r * .32, r * .32, 20), { fill: colS, lw: 4 }); for (let k = 0; k < 4; k++) { const b = a + k * TAU / 4; dot(x + Math.cos(b) * r * .2, y + Math.sin(b) * r * .2, 3.5); } }
}
function flowDots(path, t, n, col, sp = .5, rev = false) { for (let k = 0; k < n; k++) { let u = (k / n + t * sp) % 1; if (rev) u = 1 - u; const [x, y] = path.at(Math.min(.999, u)); dot(x, y, 9, INK); dot(x, y, 6, col); } }
const CAB1 = K.path([[MG1[0] - 40, MG1[1] + 50], [-40, 900], [-40, BAT[1] - 10], [-20, BAT[1] + 20]]);
const CAB2 = K.path([[MG2[0] + 30, MG2[1] + MG2[2] - 10], [MG2[0] + 60, 1200], [520, BAT[1] - 6], [480, BAT[1] + 20]]);
const FUEL = K.path([[TANK[0] + TANK[2] - 20, TANK[1] + 40], [-620, 1000], [ENG[0] + 40, 960]]);
function powertrain(t) {
  K.screenRect(C.bg);
  for (let x = -1400; x < 2200; x += 260) stroke([[x, -400], [x, 1600]], 4, { line: C.bgS, boil: .3 });
  fillOnly(rect(-1800, 1580, 4400, 900), C.floor, { boil: 0 }); stroke([[-1800, 1580], [2600, 1580]], 7);
  for (let k = 0; k < 5; k++) stroke([[-1800, 1630 + k * k * 20 + k * 30], [2600, 1630 + k * k * 20 + k * 30]], 4, { line: '#3d424c', boil: .4 });
  const [ac, ar, as] = ang(t), on = engOn(t), m = mode(t);
  // מיכל דלק
  const [tx0, ty0, tw, th] = TANK, fl = .7 - .1 * seg(t, AT.c3, AT.c7);
  shape(rr(tx0, ty0, tw, th, 30), { fill: '#7a838d', lw: 7, shade: () => { fillOnly(rect(tx0, ty0 + th * (1 - fl), tw, th * fl), C.fuel, { boil: .2, alpha: .85 }); for (let k = 0; k < 3; k++) stroke([[tx0 + 10, ty0 + 70 + k * 70], [tx0 + tw - 10, ty0 + 70 + k * 70]], 4, { line: '#5d6670' }); fillOnly(rect(tx0 + 20, ty0 + 20, 16, th - 40), '#ffffff', { alpha: .25, boil: 0 }); } });
  shape(rr(tx0 + 60, ty0 - 34, 70, 40, 10), { fill: '#3d4450', lw: 6 });
  K.tube(FUEL.pts, 8, '#5d6670'); if (on) flowDots(FUEL, t, 6, C.fuel, .8);
  // מנוע הבנזין: גוש עם צלעות, ראש אדום, שני צילינדרים בחתך
  const [ex, ey, ew, eh] = ENG;
  shape(rr(ex, ey + 80, ew, eh - 80, 20), { fill: C.block, lw: 8, shade: () => { fillOnly(rect(ex + ew - 70, ey + 60, 80, eh), C.blockS, { boil: .3 }); for (let k = 0; k < 8; k++) stroke([[ex + 14, ey + 330 + k * 22], [ex + ew - 14, ey + 330 + k * 22]], 4, { line: C.blockS }); } });
  shape(rr(ex + 20, ey, ew - 40, 100, 18), { fill: C.head, lw: 7, shade: () => { fillOnly(rect(ex + 20, ey + 70, ew - 40, 30), '#a62a20', { boil: .3 }); for (let k = 0; k < 6; k++) shape(ell(ex + 60 + k * 76, ey + 22, 9, 9, 10), { fill: C.chrome, lw: 3 }); } });
  for (let c = 0; c < 2; c++) { const cx = ex + 140 + c * 220, ph = ac * 2 + c * Math.PI, py = ey + 230 + Math.cos(ph) * 50;
    fillOnly(rect(cx - 80, ey + 110, 160, 260), '#2a2e35', { boil: 0 });
    const fire = on && Math.cos(ph) < -.85;
    if (fire) { fillOnly(rect(cx - 76, ey + 112, 152, py - ey - 150), C.fire, { boil: .3 }); glowAt(cx, ey + 150, 90, '#ffd27a', .6); }
    shape(rr(cx - 74, py - 60, 148, 90, 8), { fill: C.piston, lw: 6, shade: () => { for (let k = 0; k < 3; k++) stroke([[cx - 74, py - 48 + k * 12], [cx + 74, py - 48 + k * 12]], 3, { line: '#8a939c' }); } });
    const cr = [cx + Math.sin(ph) * 40, ey + 440 + Math.cos(ph) * 40];
    shape(noodle([cx, py + 10], cr, 0, 34, 30), { fill: C.aluS, lw: 5 }); dot(cx, py + 10, 7); shape(ell(cr[0], cr[1], 20, 20, 14), { fill: '#6f7a85', lw: 4 });
    // מצת
    shape(rr(cx - 10, ey - 30, 20, 40, 5), { fill: '#f4f1ea', lw: 4 });
  }
  shape(ell(ex + 250, ey + 440, 46, 46, 24), { fill: '#6f7a85', lw: 5 });
  // מפלט עם עשן כשהמנוע עובד
  K.tube([[ex + 60, ey + 120], [ex - 40, ey + 140], [ex - 60, ey + 480], [ex - 120, ey + 520]], 16, '#6c5a4c', '#9a8676');
  if (on) for (let k = 0; k < 5; k++) { const ph = (t * .8 + k / 5) % 1; shape(ell(ex - 140 - ph * 160, ey + 520 + ph * 30, 16 + ph * 40, 12 + ph * 30, 14), { fill: '#c9ccd1', lw: 4, alpha: 1 - ph }); }
  // צירים: מהמנוע אל נושא הפלנטות, מהגנרטור אל השמש
  K.tube([[ex + ew, PG[1]], [PG[0], PG[1]]], 34, C.carrier, '#ffc27a');
  K.tube([[MG1[0], MG1[1]], [PG[0], PG[1]]], 22, C.sun, '#8ab8ff');
  // הגנרטור
  gen(MG1[0], MG1[1], MG1[2], as, 'גנרטור');
  // מנוע החשמל (מאחורי הטבעת)
  gen(MG2[0], MG2[1], MG2[2], -ar * (RO / PIN), 'חשמל');
  // גלגל, שרשרת
  wheelSide(WH[0], WH[1], WH[2], ar * .9);
  K.tube([[MG2[0], MG2[1]], [WH[0], WH[1]]], 30, C.ring, '#9be3aa');
  for (let k = 0; k < 6; k++) { const u = (k / 6 + ar * .3) % 1; dot(lerp(MG2[0], WH[0], u), lerp(MG2[1], WH[1], u), 6, '#1f5a2c'); }
  // בלמים: דיסק שמאדים בבלימה
  if (m === 'brake') { glowAt(WH[0], WH[1], 90, '#ff7a3a', .4); }
  // הסוללה
  const [bx, by, bw, bh] = BAT, lv = batLevel(t);
  shape(rr(bx - 14, by - 14, bw + 28, bh + 28, 16), { fill: '#5a626d', lw: 8, shade: () => fillOnly(rect(bx - 14, by + bh - 10, bw + 28, 40), '#454c56', { boil: .3 }) });
  fillOnly(rect(bx, by, bw, bh), '#1e2228', { boil: 0 });
  for (let c = 0; c < 28; c++) { const cx = bx + 20 + c * 39.5; fillOnly(rr(cx, by + 14, 30, bh - 28, 8), C.cell, { boil: .2 }); fillOnly(rect(cx, by + 14, 8, bh - 28), '#5cc06c', { boil: 0 }); fillOnly(rr(cx, by + 8, 30, 10, 3), '#c9d0d6', { boil: .2 }); }
  // מד טעינה מעל הסוללה, בצד שמאל
  shape(rr(-520, 1300, 200, 60, 14), { fill: '#f7f3ea', lw: 6, shade: () => fillOnly(rect(-508, 1312, 176 * lv, 36), lv > .5 ? '#4cc35e' : '#f2c21b', { boil: 0 }) });
  shape(rr(-318, 1318, 14, 24, 4), { fill: '#888', lw: 3 });
  // כבלי מתח גבוה וזרימת חשמל
  K.tube(CAB1.pts, 10, C.hv, '#ffc07a'); K.tube(CAB2.pts, 10, C.hv, '#ffc07a');
  if (m === 'cruise' || m === 'boost' || m === 'cruise2') flowDots(CAB1, t, 7, C.elec, .7);                   // הגנרטור טוען
  if (m === 'crawl' || m === 'boost') flowDots(CAB2, t, 7, C.elec, .7, true);                                  // הסוללה מניעה
  if (m === 'brake') flowDots(CAB2, t, 7, C.elec, .7);                                                         // בלימה טוענת
  // גלגל השיניים הפלנטרי
  shape(ell(PG[0], PG[1], RO + 12, RO + 12, 80), { fill: C.ringS, lw: 7 });
  { const p = []; for (let k = 0; k < 60 * 4; k++) { const b = ar + k / 240 * TAU, q = k % 4 < 2 ? RO + 12 : RO + 2; p.push([PG[0] + Math.cos(b) * q, PG[1] + Math.sin(b) * q]); }
    shape(p, { fill: C.ring, lw: 5, shade: () => fillOnly(ell(PG[0] + 40, PG[1] + 40, RO, RO, 40), C.ringS, { boil: .2 }) }); }
  { const p = []; for (let k = 0; k < 52 * 4; k++) { const b = ar + k / 208 * TAU, q = k % 4 < 2 ? RI - 10 : RI + 2; p.push([PG[0] + Math.cos(b) * q, PG[1] + Math.sin(b) * q]); }
    shape(p, { fill: '#232730', lw: 5 }); }
  // נושא הפלנטות (כתום): לוח עם ארבע זרועות
  for (let k = 0; k < 4; k++) { const b = ac + k * TAU / 4; shape(noodle([PG[0], PG[1]], [PG[0] + Math.cos(b) * ORB, PG[1] + Math.sin(b) * ORB], 0, 54, 44), { fill: C.carrier, lw: 5 }); }
  shape(ell(PG[0], PG[1], 60, 60, 24), { fill: C.carrierS, lw: 5 });
  for (let k = 0; k < 4; k++) { const b = ac + k * TAU / 4, px = PG[0] + Math.cos(b) * ORB, py = PG[1] + Math.sin(b) * ORB;
    gear(px, py, PR - 6, 13, ac + (ar - ac) * (RI / PR), C.planet, C.planetS); shape(ell(px, py, 14, 14, 12), { fill: C.carrier, lw: 4 }); }
  gear(PG[0], PG[1], SR - 6, 11, as, C.sun, C.sunS);
  gear(MG2[0] - (MG2[0] - PG[0] - RO - PIN), MG2[1], PIN - 6, 13, -ar * (RO / PIN), '#d9dfe4', C.planetS);
}
function gen(x, y, r, a, label) {   // מכונה חשמלית בחתך: סטטור, סלילים, רוטור עם מגנטים
  shape(ell(x, y, r + 18, r + 18, 50), { fill: C.mgS, lw: 7, shade: () => { for (let k = 0; k < 20; k++) { const b = k / 20 * TAU; stroke([[x + Math.cos(b) * (r + 4), y + Math.sin(b) * (r + 4)], [x + Math.cos(b) * (r + 18), y + Math.sin(b) * (r + 18)]], 4, { line: '#39414a' }); } } });
  shape(ell(x, y, r, r, 40), { fill: C.mg, lw: 5 });
  for (let k = 0; k < 8; k++) { const b = k / 8 * TAU; push(); translate(x + Math.cos(b) * r * .74, y + Math.sin(b) * r * .74); rotate(b); shape(rr(-r * .14, -r * .13, r * .28, r * .26, 5), { fill: C.copper, lw: 3 }); pop(); }
  push(); translate(x, y); rotate(a); shape(ell(0, 0, r * .5, r * .5, 24), { fill: '#8e98a3', lw: 5, shade: () => { fillOnly(rect(-r * .5, -r * .5, r * .5, r * .5), '#e2402f', { boil: .2 }); fillOnly(rect(0, 0, r * .5, r * .5), '#e2402f', { boil: .2 }); fillOnly(rect(0, -r * .5, r * .5, r * .5), '#3a6fd8', { boil: .2 }); fillOnly(rect(-r * .5, 0, r * .5, r * .5), '#3a6fd8', { boil: .2 }); } }); pop();
  shape(ell(x, y, 12, 12, 12), { fill: C.chrome, lw: 4 });
}
// שלט: אין שקע
function noSocket(t, x, y, k) {
  if (k <= 0) return;
  push(); translate(x, y); scale(k);
  socket(0, 0, 1.3);
  stroke([[-80, -80], [80, 80]], 22, { line: INK }); stroke([[80, -80], [-80, 80]], 22, { line: INK });
  stroke([[-80, -80], [80, 80]], 14, { line: '#ff3a24' }); stroke([[80, -80], [-80, 80]], 14, { line: '#ff3a24' });
  pop();
}

// ───────── מצלמה ─────────
const WIDE = [120, 1080, .55];
const SH = [...K.introShots([580, 1170, .86], [520, 1250, 1.1], PORT),
  [PT.sw, WIDE, [130, 1070, .6]],
  [AT.c2 + .1, [250, 1090, .95], [260, 1080, .98]],
  [AT.g2 - .1, [430, 1290, 1.9], [430, 1290, 1.95]],
  [AT.c3, [110, 1090, .9], [120, 1080, .93]],
  [AT.c4, [520, 1100, .9], [525, 1090, .93]],
  [AT.c5, [540, 1110, .9], [540, 1100, .94]],
  [AT.g3 - .3, [430, 1290, 1.9], [430, 1290, 1.95]],
  [AT.c6, [150, 1090, .8], [155, 1080, .83]],
  [AT.g4 - .05, [430, 1290, 1.9], [430, 1290, 1.95]],
  [AT.c7 - .2, [140, 1080, .6], [150, 1070, .64]]];
K.shake(C4MID + .1, .4, 10);

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    street(t);
    socket(-60, 1180, .8);
    K.CUBE(300, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(500, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    cableCoil(500 + 92 * .9, 1560 - 250 * .9, .9);
    K.portalAt(PORT[0], PORT[1], t, 110);
  } else {
    powertrain(t);
    const m = mode(t), tg = { idle: null, cruise: 'שיוט', crawl: 'זחילה', boost: 'האצה', brake: 'בלימה', cruise2: null }[m];
    if (t >= AT.c3 && t < AT.g3 - .3 && tg) K.tag(tg, m === 'cruise' ? -420 : 790, m === 'cruise' ? 1235 : 770, { size: 40, bg: '#fff6d8', fill: INK });
    if (t >= AT.c2 && t < AT.g2) { K.tag('בנזין', -330, 720, { size: 34, bg: '#ffe0bf', fill: INK }); K.tag('גנרטור', MG1[0], MG1[1] + 120, { size: 30, bg: '#d6e6ff', fill: INK }); K.tag('לגלגלים', MG2[0], MG2[1] - 160, { size: 30, bg: '#d8f5dd', fill: INK }); }
    if (t >= AT.c6 && t < AT.g4) { K.tag('דלק', TANK[0] + 100, TANK[1] - 70, { size: 36, bg: '#ffe0bf', fill: INK }); K.tag('בלימה', WH[0], WH[1] - 230, { size: 34, bg: '#ffd0bf', fill: INK });
      noSocket(t, -560, 1200, eo(seg(t, AT.c6 + 4.2, AT.c6 + 4.6))); }
    const cx = 345, gx = 500, y = 1440, s = .42;
    K.CUBE(cx, y, s, 1, t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [.8, -.4] });
    const sad = t >= AT.g4 && t < AT.c7;
    K.GUY(gx, y, s, -1, t, { mood: sad ? 'calm' : t >= AT.c7 ? 'happy' : K.talking('GUY', t) ? 'curious' : 'neutral', look: sad ? [.2, .6] : [.6, -.6] });
    if (t >= AT.g3 - .3 && t < AT.c7) cableCoil(gx + 92 * s, y - 250 * s, s, sad ? 1 : 0);
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'rumble', dur: 3, v: .1 }, { t: 2.2, type: 'whoosh', dur: 1.4, v: .25 },
  { t: AT.c3 + .1, type: 'rumble', dur: AT.c4 - AT.c3, v: .35 }, { t: AT.c3 + .5, type: 'hum', dur: 5, f: 140, v: .15 },
  { t: AT.c4 + .1, type: 'hum', dur: C4MID - AT.c4, f: 220, v: .18 },
  { t: C4MID, type: 'rumble', dur: AT.c5 - C4MID, v: .5 }, { t: C4MID, type: 'sweep', dur: 2.5, f0: 200, f1: 700, v: .15 },
  { t: AT.c5 + .1, type: 'hiss', dur: 2.5, v: .25 }, { t: AT.c5 + .2, type: 'sweep', dur: 3, f0: 600, f1: 200, v: .15 }, { t: AT.c5 + 3.4, type: 'ding', m: 84, v: .3 },
  { t: AT.c6 + 4.3, type: 'pop', v: .5 }, { t: AT.g4 + .1, type: 'thump', v: .3 },
]);
