// טורבו: "טורבו מתאים רק למכוניות ספורט". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, noodle, dot, seg, eo, ei, eio, back, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { sky: ['#5fb2ea', '#78c0ef', '#93cdf2', '#addaf5'], house: '#f0d9a8', houseS: '#d6bb84', roof: '#c4492e', roofS: '#9e3520', house2: '#a9c7e8', house2S: '#86a8cf', win: '#33506e', winH: '#9cc7e6',
  grass: '#58b043', grassS: '#3f8f2f', asph: '#2f3238', line: '#f5f1e6', walk: '#c8c2b6', walkS: '#aea698', curb: '#9a948a', hedge: '#3f8f2f',
  paint: '#ea6a1f', paintS: '#b84d10', paintH: '#ffa064', cabin: '#2c3138', tyre: '#1f1d1e', tyreS: '#121112', rim: '#d5dbe0', rimS: '#98a2ab', chrome: '#e8edf1',
  bay: '#262a31', bayS: '#1d2026', block: '#9aa3ad', blockS: '#78828d', head: '#2f6fd6', headS: '#1f50a6', piston: '#d8dde2', fire: '#ffb02a',
  iron: '#4b4f56', ironS: '#373a40', hot: '#ff6a2a', alu: '#cfd6dc', aluS: '#9ba6b1', bronze: '#c98a3a', exh: '#ff7a3a', smoke: '#b9bcc2', air: '#bfe6ff', airHot: '#ffb070', airCool: '#7fc4ff',
  ic: '#3c434c', icS: '#2b3037', fin: '#7d8792', filter: '#20262e', scarf: '#d9427a' };
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }

// ───────── עוצמה לאורך הזמן: כמה פליטה, כמה מהר הטורבו ─────────
function load(t) {
  if (t < AT.c2 + .5) return .25;
  if (t < AT.g3 - .3) return lerp(.25, 1, eo(seg(t, AT.c2 + .5, AT.c2 + 2.5)));
  if (t < AT.c5 + 4.6) return .15;                                         // סבתא: נסיעה רגועה
  if (t < AT.c6) return lerp(.15, 1, eo(seg(t, AT.c5 + 4.6, AT.c5 + 5.6)));   // לוחצים
  return .7;
}
const ROT = []; { let a = 0; for (let i = 0; i <= Math.ceil(K.DUR * 48) + 2; i++) { ROT.push(a); a += (1.5 + 22 * load(i / 48)) / 48; } }
const rot = t => ROT[clamp(Math.floor(q12(t) * 48), 0, ROT.length - 1)];

// ───────── עולם 1: רחוב מגורים ─────────
function wheelSide(x, y, r, sp = 0) {
  shape(ell(x, y, r, r, 48), { fill: C.tyre, lw: 7, shade: () => fillOnly(ell(x + r * .25, y + r * .2, r * .8, r * .8, 30), C.tyreS, { boil: .3 }) });
  for (let k = 0; k < 28; k++) { const a = k / 28 * TAU + sp; stroke([[x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9], [x + Math.cos(a) * r * .99, y + Math.sin(a) * r * .99]], 4, { line: '#3d3a3b', boil: .2 }); }
  shape(ell(x, y, r * .62, r * .62, 36), { fill: C.rim, lw: 6, shade: () => { fillOnly(ell(x + r * .2, y + r * .15, r * .5, r * .5, 24), C.rimS, { boil: .3 }); fillOnly(ell(x - r * .25, y - r * .3, r * .18, r * .08, 12), '#ffffff', { boil: .2 }); } });
  for (let k = 0; k < 10; k++) { const a = sp + k * TAU / 10; shape(noodle([x + Math.cos(a) * r * .16, y + Math.sin(a) * r * .16], [x + Math.cos(a) * r * .56, y + Math.sin(a) * r * .56], 0, r * .07, r * .05), { fill: C.rimS, lw: 3 }); }
  shape(ell(x, y, r * .16, r * .16, 18), { fill: C.chrome, lw: 5 });
}
function car(x, y, s) {   // סטיישן משפחתי, חזית שמאלה
  push(); translate(x, y); scale(s);
  const body = [[-450, -70], [-462, -126], [-440, -184], [-320, -204], [-196, -222], [-90, -330], [330, -334], [440, -250], [458, -160], [452, -70]];
  shape(spline(body, true, 6), { fill: C.paint, lw: 7, shade: () => { fillOnly(rect(-600, -112, 1200, 60), C.paintS, { boil: .3 }); fillOnly(rect(-480, -204, 940, 9), C.paintH, { boil: .3 }); fillOnly(spline([[-430, -150], [-300, -170], [-200, -172], [-200, -162], [-420, -140]], true, 4), C.paintH, { boil: .2 }); } });
  // מסילות גג
  stroke([[-60, -350], [320, -352]], 10, { line: '#2a2a2d' }); for (const xx of [-40, 300]) stroke([[xx, -350], [xx, -336]], 8, { line: '#2a2a2d' });
  const glass = [[-184, -214], [-84, -318], [316, -322], [420, -250], [420, -214]];
  shape(glass, { fill: C.cabin, lw: 7, shade: () => {
    shape(ell(-124, -236, 15, 56, 20), { fill: null, lw: 8, line: '#0c0c0e' });
    fillOnly(rr(-30, -300, 70, 100, 18), '#1d2127', { boil: .3 }); fillOnly(rr(170, -300, 60, 90, 18), '#1d2127', { boil: .3 });
    for (const k of [0, 1, 2]) fillOnly([[-100 + k * 200, -322], [-60 + k * 200, -322], [-150 + k * 200, -200], [-190 + k * 200, -200]], 'rgba(220,240,255,.32)', { boil: .2 });
  } });
  for (const xx of [40, 260]) shape(rect(xx, -328, 18, 116), { fill: '#1a1a1c', lw: 5 });
  for (const xx of [-188, 50, 270]) stroke([[xx, -214], [xx, -82]], 5, { line: '#8a3a0c' });
  stroke([[-188, -82], [430, -82]], 5, { line: '#8a3a0c' });
  for (const xx of [-30, 190]) shape(rr(xx, -190, 50, 12, 6), { fill: C.chrome, lw: 4 });
  shape(spline([[-198, -232], [-232, -250], [-246, -226], [-206, -212]], true, 4), { fill: C.paint, lw: 5, shade: () => fillOnly(rect(-250, -228, 60, 20), '#1d1d1f', { boil: .2 }) });
  shape(spline([[-458, -168], [-380, -184], [-366, -164], [-450, -150]], true, 4), { fill: '#fff3c4', lw: 5, shade: () => fillOnly(rect(-450, -166, 80, 5), '#ffffff', { boil: 0 }) });
  shape(rr(-476, -134, 54, 40, 10), { fill: '#1d1d1f', lw: 5, shade: () => { for (let k = 0; k < 4; k++) stroke([[-470, -126 + k * 9], [-428, -126 + k * 9]], 3, { line: '#55555a' }); } });
  // תג "TURBO" על הכנף
  shape(rr(-238, -150, 84, 26, 6), { fill: C.chrome, lw: 4 });
  K.text('TURBO', -196, -136, { font: '800 18px Heebo', fill: '#1b1422' });
  shape(rr(436, -214, 22, 50, 8), { fill: '#ff3a24', lw: 5 });
  shape(rr(-476, -100, 70, 40, 12), { fill: '#2a2a2d', lw: 5 }); shape(rr(410, -100, 60, 40, 12), { fill: '#2a2a2d', lw: 5 });
  shape(rr(-300, -66, 600, 22, 8), { fill: '#2a2a2d', lw: 5 });
  for (const xx of [-300, 300]) { fillOnly(ell(xx, -70, 106, 100, 30), '#121012', { boil: .3 }); wheelSide(xx, -70, 86, .3); }
  pop();
}
const CARX = 1210, CARY = 1450, CS = 1.7, PORT = [CARX - 330 * CS, CARY - 170 * CS], BADGE = [CARX - 196 * CS, CARY - 137 * CS];
function street(t) {
  K.bands(C.sky, -900, 760);
  // בתים עם גגות רעפים
  for (const [x, w, h, c, cS] of [[-460, 420, 420, C.house, C.houseS], [20, 380, 360, C.house2, C.house2S], [460, 460, 440, C.house, C.houseS], [980, 420, 380, C.house2, C.house2S]]) {
    const y0 = 1000 - h;
    shape([[x - 30, y0], [x + w / 2, y0 - 170], [x + w + 30, y0]], { fill: C.roof, lw: 7, shade: () => { for (let k = 1; k < 5; k++) stroke([[x - 30 + k * 8, y0 - k * 34], [x + w + 30 - k * 8, y0 - k * 34]], 3, { line: C.roofS }); } });
    shape(rect(x, y0, w, h), { fill: c, lw: 7, shade: () => { fillOnly(rect(x + w - 50, y0, 60, h), cS, { boil: .3 });
      for (const wx of [x + 50, x + w - 150]) { fillOnly(rect(wx, y0 + 70, 90, 100), C.win, { boil: .2 }); fillOnly(rect(wx + 8, y0 + 78, 16, 60), C.winH, { boil: 0 }); stroke([[wx + 45, y0 + 70], [wx + 45, y0 + 170]], 4, { line: '#f7f3ea' }); } } });
  }
  fillOnly(rect(-800, 1000, 2800, 60), C.grass, { boil: 0 }); for (let x = -760; x < 2000; x += 180) shape(K.curls(x, 990, 50, 6, 8), { fill: C.hedge, lw: 5 });
  fillOnly(rect(-800, 1060, 2800, 40), C.walkS, { boil: 0 }); stroke([[-800, 1060], [2000, 1060]], 5);
  fillOnly(rect(-800, 1100, 2800, 350), C.asph, { boil: 0 }); stroke([[-800, 1100], [2000, 1100]], 6);
  for (let x = -800; x < 2000; x += 260) fillOnly(rect(x, 1235, 140, 14), C.line, { boil: .2 });
  fillOnly(rect(-800, 1450, 2800, 44), C.curb, { boil: 0 }); stroke([[-800, 1450], [2000, 1450]], 6); stroke([[-800, 1494], [2000, 1494]], 5);
  fillOnly(rect(-800, 1494, 2800, 800), C.walk, { boil: 0 });
  for (let k = 0; k < 5; k++) stroke([[-800, 1540 + k * k * 18 + k * 30], [2000, 1540 + k * k * 18 + k * 30]], 4, { line: C.walkS, boil: .3 });
  for (let x = -800; x < 2000; x += 200) stroke([[x, 1494], [x - 80, 2000]], 4, { line: C.walkS, boil: .3 });
  car(CARX, CARY, CS);
  if (t > AT.c1 + .6 && t < PT.open) { const k = Math.floor(t * 4) % 2; shape(ell(BADGE[0], BADGE[1], 90, 40, 24), { fill: null, lw: 7, line: k ? '#ff3a24' : '#ffd84a' }); }
}

// ───────── עולם 2: תא המנוע, הטורבו בחתך ─────────
const TB = [0, 1000, 160], CP = [470, 1000, 180], ENG = [-740, 700, 480, 600], IC = [230, 1250, 470, 130], FIL = [470, 690];
const EXH = K.path([[-250, 820], [-200, 840], [-150, 880], [-80, 860]]);
const DOWN = K.path([[0, 1000], [0, 1200], [10, 1700]]);
const AIRIN = K.path([[FIL[0], FIL[1] + 60], [FIL[0], CP[1] - 30]]);
const BOOST = K.path([[CP[0] + 110, CP[1] + 140], [600, 1250], [IC[0] + IC[2] - 40, IC[1] + 60], [IC[0] + 40, IC[1] + 60], [IC[0], IC[1] + 60], [-120, 1240], [-260, 1180]]);
function snail(x, y, r, col, colS, a, blades, hot) {
  // בית מעוקל: ספירלה שמתרחבת ופתח יציאה
  const sp = []; for (let k = 0; k <= 40; k++) { const u = k / 40, b = -Math.PI / 2 + u * TAU * .95, q = r * (.78 + .26 * u); sp.push([x + Math.cos(b) * q, y + Math.sin(b) * q]); }
  shape([...sp, [x + r * .2, y - r * 1.04], [x, y - r * .78]], { fill: col, lw: 8, shade: () => { fillOnly(ell(x + r * .3, y + r * .3, r, r, 30), colS, { boil: .3 }); fillOnly(ell(x - r * .45, y - r * .5, r * .3, r * .1, 14), '#ffffff', { alpha: .35, boil: 0 }); if (hot) glowAt(x, y, r * 1.1, '#ff8a3a', .35 * hot); } });
  for (let k = 0; k < 8; k++) { const b = k / 8 * TAU; dot(x + Math.cos(b) * r * .9, y + Math.sin(b) * r * .9, 5, '#9aa3ad'); }
  // הגלגל בפנים, עם להבים מעוקלים
  shape(ell(x, y, r * .66, r * .66, 40), { fill: '#1d2026', lw: 5 });
  for (let k = 0; k < blades; k++) { const b = a + k / blades * TAU, pts = []; for (let j = 0; j <= 6; j++) { const u = j / 6, q = lerp(r * .14, r * .6, u), bb = b + u * .7; pts.push([x + Math.cos(bb) * q, y + Math.sin(bb) * q]); }
    stroke(pts, 9, { line: INK }); stroke(pts, 5, { line: hot ? '#d6dde2' : '#e7ecf0' }); }
  shape(ell(x, y, r * .16, r * .16, 16), { fill: '#c9d0d6', lw: 4 }); dot(x, y, 6);
}
function bay(t) {
  K.screenRect(C.bay);
  for (let x = -1400; x < 2200; x += 220) stroke([[x, 480], [x, 1700]], 4, { line: C.bayS, boil: .3 });
  fillOnly(rect(-1800, 1620, 4400, 900), '#3a3f48', { boil: 0 }); stroke([[-1800, 1620], [2600, 1620]], 7);
  for (let k = 0; k < 5; k++) stroke([[-1800, 1670 + k * k * 20 + k * 30], [2600, 1670 + k * k * 20 + k * 30]], 4, { line: '#2e333b', boil: .4 });
  K.tube([[-1200, 470], [1300, 470]], 30, C.paint, C.paintH);             // מכסה המנוע
  const L = load(t), a = rot(t);
  // מנוע: גוש עם צלעות, ראש כחול, ארבעה צילינדרים
  const [ex, ey, ew, eh] = ENG;
  shape(rr(ex, ey + 90, ew, eh - 90, 20), { fill: C.block, lw: 8, shade: () => { fillOnly(rect(ex + ew - 70, ey + 70, 80, eh), C.blockS, { boil: .3 }); for (let k = 0; k < 7; k++) stroke([[ex + 14, ey + 400 + k * 24], [ex + ew - 14, ey + 400 + k * 24]], 4, { line: C.blockS }); } });
  shape(rr(ex + 10, ey, ew - 20, 110, 18), { fill: C.head, lw: 7, shade: () => { fillOnly(rect(ex + 10, ey + 80, ew - 20, 30), C.headS, { boil: .3 }); for (let k = 0; k < 6; k++) shape(ell(ex + 50 + k * 76, ey + 24, 9, 9, 10), { fill: C.chrome, lw: 3 }); } });
  K.text('‎1.0', ex + ew / 2, ey + 60, { font: '800 40px Heebo', fill: '#ffffff', outlineW: 6 });
  for (let c = 0; c < 2; c++) { const cx = ex + 130 + c * 220, ph = a * .35 + c * Math.PI, py = ey + 250 + Math.cos(ph) * 50;
    fillOnly(rect(cx - 80, ey + 120, 160, 260), '#2a2e35', { boil: 0 });
    // מזרק דלק
    shape(rr(cx + 40, ey + 100, 18, 50, 5), { fill: '#3d4450', lw: 4 });
    const fire = Math.cos(ph) < -.8, spray = Math.cos(ph) > .6;
    if (spray) for (let k = 0; k < 5; k++) dot(cx + 40 - k * 10, ey + 160 + k * 9, 4 + L * 3, '#ffd84a');
    if (fire) { fillOnly(rect(cx - 76, ey + 122, 152, py - ey - 172), C.fire, { boil: .3 }); glowAt(cx, ey + 170, 60 + 70 * L, '#ffd27a', .4 + .4 * L); }
    shape(rr(cx - 74, py - 60, 148, 90, 8), { fill: C.piston, lw: 6, shade: () => { for (let k = 0; k < 3; k++) stroke([[cx - 74, py - 48 + k * 12], [cx + 74, py - 48 + k * 12]], 3, { line: '#8a939c' }); } });
    const cr = [cx + Math.sin(ph) * 40, ey + 460 + Math.cos(ph) * 40];
    shape(noodle([cx, py + 10], cr, 0, 34, 30), { fill: C.aluS, lw: 5 }); dot(cx, py + 10, 7); shape(ell(cr[0], cr[1], 20, 20, 14), { fill: '#6f7a85', lw: 4 });
  }
  // "מנוע גדול" רפאים: הכוח של מנוע גדול
  const big = env(t, AT.c4 + 3.2, AT.g3 - .3, .6, .3) + env(t, AT.c5 + 4.8, AT.c6 + 1, .4, .4);
  if (big > 0) { for (let k = 0; k < 40; k++) { const u = k / 40, p = K.path([[ex - 60, ey - 60], [ex + ew + 60, ey - 60], [ex + ew + 60, ey + eh + 20], [ex - 60, ey + eh + 20], [ex - 60, ey - 60]]).at(u), q = K.path([[ex - 60, ey - 60], [ex + ew + 60, ey - 60], [ex + ew + 60, ey + eh + 20], [ex - 60, ey + eh + 20], [ex - 60, ey - 60]]).at(u + .012);
      stroke([p, q], 7, { line: '#ffd84a', alpha: big }); } }
  // ציר הפליטה ואוויר הדחוס (צינורות)
  K.tube(DOWN.pts, 44, C.iron, '#6c727b');
  K.tube(BOOST.pts, 36, C.alu, '#ffffff');
  K.tube(EXH.pts, 46, '#7a3a24', '#b45a34');
  // מצנן ביניים: רדיאטור עם צלעות
  const [ix, iy, iw, ih] = IC;
  shape(rr(ix, iy, iw, ih, 12), { fill: C.ic, lw: 7, shade: () => { for (let x = ix + 10; x < ix + iw - 6; x += 12) stroke([[x, iy + 8], [x, iy + ih - 8]], 3, { line: C.fin, boil: .2 }); } });
  for (const xx of [ix - 6, ix + iw - 20]) shape(rr(xx, iy - 10, 26, ih + 20, 8), { fill: C.alu, lw: 5 });
  // מסנן אוויר
  shape(rr(FIL[0] - 110, FIL[1] - 50, 220, 110, 20), { fill: C.filter, lw: 7, shade: () => { for (let k = 0; k < 9; k++) stroke([[FIL[0] - 90 + k * 22, FIL[1] - 40], [FIL[0] - 90 + k * 22, FIL[1] + 50]], 3, { line: '#3a434e' }); } });
  K.tube(AIRIN.pts, 40, '#2a2e35', '#4a525c');
  // הטורבו: בית טורבינה חם, גוף מרכזי עם צינורות שמן, בית מדחס מאלומיניום
  shape(rr(TB[0] + 110, TB[1] - 56, CP[0] - TB[0] - 220, 112, 20), { fill: C.bronze, lw: 7, shade: () => { fillOnly(rect(TB[0] + 110, TB[1] + 20, CP[0] - TB[0] - 220, 40), '#a06a26', { boil: .3 }); for (let k = 0; k < 4; k++) dot(TB[0] + 150 + k * 50, TB[1] - 36, 5, '#6a4a1c'); } });
  K.tube([[TB[0] + 180, TB[1] - 56], [TB[0] + 190, TB[1] - 160], [TB[0] + 240, TB[1] - 200]], 10, '#8a6a3a');
  stroke([[TB[0] + 100, TB[1]], [CP[0] - 100, CP[1]]], 14, { line: '#e7ecf0' });
  snail(TB[0], TB[1], TB[2], C.iron, C.ironS, a, 9, L);
  snail(CP[0], CP[1], CP[2], C.alu, C.aluS, a, 11, 0);
  // זרימות: פליטה כתומה, אוויר צח שהופך חם ודחוס ואז קר
  const nE = Math.round(6 + 12 * L);
  for (let k = 0; k < nE; k++) { const u = (k / nE + t * (.4 + .6 * L)) % 1, [x, y] = EXH.at(Math.min(.999, u)); dot(x, y, 10, INK); dot(x, y, 7, C.exh); }
  for (let k = 0; k < nE; k++) { const u = (k / nE + t * .3) % 1, b = -a * .5 - u * 5, q = TB[2] * (1 - u) * .9; const x = TB[0] + Math.cos(b) * q, y = TB[1] + Math.sin(b) * q; dot(x, y, 8, INK); dot(x, y, 5.5, C.exh); }
  for (let k = 0; k < 8; k++) { const u = (k / 8 + t * .5) % 1, [x, y] = DOWN.at(Math.min(.999, .1 + u * .9)); shape(ell(x, y, 12 + u * 16, 10 + u * 12, 12), { fill: C.smoke, lw: 3, alpha: .9 - u * .6 }); }
  for (let k = 0; k < 6; k++) { const u = (k / 6 + t * .6) % 1, [x, y] = AIRIN.at(Math.min(.999, u)); dot(x, y, 10, INK); dot(x, y, 7, C.air); }
  const nB = Math.round(6 + 16 * L);
  for (let k = 0; k < nB; k++) { const u = (k / nB + t * (.25 + .35 * L)) % 1, [x, y] = BOOST.at(Math.min(.999, u)), col = u < .38 ? C.airHot : C.airCool; dot(x, y, 9, INK); dot(x, y, 6, col); }
  if (L > .5) for (let k = 0; k < 3; k++) K.heatWave(620 + k * 26, 1220, 60, t + k, { col: C.hot, amp: 6, lw: 4 });
  // מד לחץ
  push(); translate(260, 760);
  shape(ell(0, 0, 70, 70, 36), { fill: '#141a1f', lw: 7, shade: () => fillOnly(ell(0, 0, 60, 60, 30), '#20262e', { boil: 0 }) });
  for (let i = 0; i <= 6; i++) { const b = Math.PI * (.8 + i * .233); stroke([[Math.cos(b) * 46, Math.sin(b) * 46], [Math.cos(b) * 58, Math.sin(b) * 58]], 4, { line: i > 4 ? '#ff5a48' : '#ffffff' }); }
  const nb = Math.PI * (.8 + 1.4 * L) + Math.sin(q12(t) * 30) * .02; stroke([[0, 0], [Math.cos(nb) * 50, Math.sin(nb) * 50]], 6, { line: '#ff8a1c' }); dot(0, 0, 8, '#e8edf1');
  pop();
}
function scarf(x, y, s, back) {   // מטפחת של סבתא: עוטפת את השיער, הפנים גלויות, קשר מתחת לסנטר
  const hy = y - 545 * s, P = (u, v) => [x + u * s, hy + v * s];
  if (back) { shape(spline([P(-150, 20), P(-168, -120), P(0, -215), P(168, -120), P(150, 20), P(120, 120), P(-120, 120)], true, 6), { fill: '#b8335f', lw: 3 }); return; }
  shape(spline([P(-152, 40), P(-160, -110), P(-70, -205), P(70, -205), P(160, -110), P(152, 40), P(104, 52), P(100, -40), P(70, -100), P(0, -118), P(-70, -100), P(-100, -40), P(-104, 52)], true, 4), { fill: C.scarf, lw: 3, shade: () => {
    for (const [u, v] of [[-120, -60], [-70, -150], [0, -170], [70, -150], [120, -60], [-128, 10], [128, 10]]) { const [a, b] = P(u, v); dot(a, b, 11 * s, '#ffe14a'); dot(a, b, 4 * s, '#ffffff'); }
    stroke([P(-150, -70), P(-60, -185), P(60, -185), P(150, -70)].map(q => q), 3, { line: '#f07aa3' }); } });
  stroke([P(-104, 52), P(-60, 112), P(0, 124)], 9, { line: C.scarf });
  stroke([P(104, 52), P(60, 112), P(0, 124)], 9, { line: C.scarf });
  shape([P(-8, 112), P(26, 104), P(30, 138), P(-6, 144)], { fill: '#b8335f', lw: 2.5 });
  shape([P(14, 136), P(38, 190), P(60, 176)], { fill: C.scarf, lw: 2.5 }); shape([P(4, 138), P(-18, 196), P(8, 200)], { fill: C.scarf, lw: 2.5 });
}

// ───────── מצלמה ─────────
const WIDE = [40, 1120, .55];
const SH = [...K.introShots([580, 1170, .86], [520, 1250, 1.1], PORT),
  [PT.sw, WIDE, [50, 1110, .6]],
  [AT.c2 + .1, [-60, 1100, 1.0], [-50, 1090, 1.04]],
  [AT.g2 - .1, [-160, 1400, 2.0], [-160, 1400, 2.05]],
  [AT.c3, [150, 1090, .8], [160, 1080, .83]],
  [AT.c4, [90, 1110, .85], [100, 1100, .88]],
  [AT.g3 - .3, [-160, 1400, 2.0], [-160, 1400, 2.05]],
  [AT.c5, [80, 1100, .85], [80, 1090, .88]],
  [AT.g4 - .05, [-160, 1400, 2.05], [-160, 1400, 2.1]],
  [AT.c6 - .2, [60, 1120, .6], [70, 1110, .64]]];
K.shake(AT.c5 + 4.8, .5, 12); K.shake(AT.g4, .3, 10);

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    street(t);
    K.CUBE(300, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(500, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : t > AT.c1 + 1 ? 'surprised' : 'neutral', look: sc ? [-.9, -.2] : t > AT.c1 + 1 ? [-.6, .5] : [.6, -.3] });
    K.portalAt(PORT[0], PORT[1], t, 110);
  } else {
    bay(t);
    if (t >= AT.c2 + 2 && t < AT.g2) { K.text('‎100,000+', TB[0], TB[1] + 230, { font: '800 44px Heebo', fill: '#ffffff', outlineW: 8 }); K.text('סיבובים בדקה', TB[0], TB[1] + 280, { font: '700 30px Heebo', fill: '#ffd0bf', outlineW: 6 }); }
    if (t >= AT.c3 && t < AT.c4) K.tag('אוויר צח', FIL[0] + 200, FIL[1] + 20, { size: 30, bg: '#d9f0ff', fill: INK });
    const cx = -230, gx = -90, y = 1620, s = .42, granny = t >= AT.g3 && t < AT.c6;
    K.CUBE(cx, y, s, 1, t, { mood: t >= AT.c6 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [.8, -.5] });
    if (granny) scarf(gx, y, s, true);
    K.GUY(gx, y, s, -1, t, { mood: t >= AT.g4 && t < AT.c6 ? 'happy' : t >= AT.c6 ? 'calm' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.6] });
    if (granny) scarf(gx, y, s, false);
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'rumble', dur: 3, v: .1 }, { t: AT.c1 + .6, type: 'ding', m: 88, v: .25 },
  { t: PT.sw + .2, type: 'rumble', dur: AT.g3 - PT.sw - .5, v: .3 },
  { t: AT.c2 + .5, type: 'sweep', dur: 2.2, f0: 300, f1: 2600, v: .14 }, { t: AT.c2 + 2.7, type: 'hum', dur: AT.g3 - AT.c2 - 3.3, f: 1800, v: .05 },
  { t: AT.c3 + .3, type: 'whoosh', dur: 2.5, v: .3 }, { t: AT.c4 + .3, type: 'hiss', dur: 3, v: .2 },
  { t: AT.c4 + 3.2, type: 'thump', v: .5 },
  { t: AT.g3 - .2, type: 'sweep', dur: 1.2, f0: 1600, f1: 400, v: .12 },
  { t: AT.c5 + 4.6, type: 'sweep', dur: 1.2, f0: 300, f1: 2600, v: .16 }, { t: AT.c5 + 4.7, type: 'rumble', dur: 2.5, v: .5 },
  { t: AT.g4 + .1, type: 'pop', v: .4 },
]);
