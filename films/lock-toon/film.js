// מנעול צילינדר: "לכל מנעול יש מפתח יחיד בעולם". סרט בסדרת מאחורי הקלעים.
// העולם של הדוגמית המאושרת: המסדרון עם הדלת, הפינים, הקפיצים, קו הגזירה ופרופיל המפתח.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, noodle, dot, seg, eo, eio, back, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { wall: '#ebe5d9', floor: '#a47a52', floorS: '#8a6340', door: '#2f62a8', doorS: '#244d86', trim: '#f7f4ec', lamp: '#f6ecc8', gold: '#b8bcc3',
  cave: ['#2a2420', '#322a25', '#3a312a'], body: '#a57a35', bodyS: '#8a6429', plug: '#cfa548', plugS: '#a98533', hole: '#17120f',
  pin: '#f2c95c', pinS: '#c99a34', drv: '#b3b9c2', drvS: '#8b929d', spring: '#d9dde3', wood: '#7b5539', woodS: '#644329', board: '#d8c09a', boardS: '#c4a97e' };

// ───────── עולם 1: המסדרון ─────────
P.key = '#e0b54a'; P.keyS = '#a97f26';           // a brass key, everywhere in this film
const DOORX = 590, DW = 420, LOCK = [DOORX + 46, 1196];
const gl = (pts, a = .8, w = 5) => stroke(pts, w, { line: '#ffffff', boil: .1, alpha: a });
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }
// a raised panel: frame groove, bevels lit from the top-left, flat field
function panel(x, y, w, h) {
  shape(rect(x, y, w, h), { fill: C.doorS, lw: 5 });
  fillOnly([[x, y], [x + w, y], [x + w - 22, y + 22], [x + 22, y + 22]], '#5b86c4', { boil: 0 });
  fillOnly([[x, y], [x + 22, y + 22], [x + 22, y + h - 22], [x, y + h]], '#4b76b4', { boil: 0 });
  fillOnly([[x + w, y], [x + w, y + h], [x + w - 22, y + h - 22], [x + w - 22, y + 22]], '#1d3458', { boil: 0 });
  fillOnly([[x, y + h], [x + w, y + h], [x + w - 22, y + h - 22], [x + 22, y + h - 22]], '#182c4b', { boil: 0 });
  shape(rect(x + 22, y + 22, w - 44, h - 44), { fill: C.door, lw: 3, shade: () => gl([[x + 30, y + 30], [x + 30, y + h - 60]], .35, 4) });
}
function hinge(x, y) { shape(rr(x - 8, y, 18, 80, 5), { fill: P.brass, lw: 5, shade: () => { for (const k of [26, 54]) stroke([[x - 8, y + k], [x + 10, y + k]], 3, { line: P.brassS, boil: 0 }); gl([[x - 3, y + 6], [x - 3, y + 74]], .7, 3); } });
  shape(rr(x - 4, y - 8, 10, 10, 4), { fill: P.brass, lw: 4 }); }
function hallway(t) {
  K.room({ wall: '#efe4cf', floor: '#a9784b', floorS: '#87592f', base: '#f7f2e8' });
  // wainscoting below a chair rail
  fillOnly(rect(-800, 1130, 2800, 370), '#e4d6bd', { boil: 0 });
  for (let x = -760; x < DOORX - 60; x += 190) shape(rr(x, 1170, 150, 290, 6), { fill: '#e8dbc3', lw: 3, shade: () => { stroke([[x + 4, 1174], [x + 146, 1174]], 3, { line: '#ffffff', alpha: .7, boil: 0 }); stroke([[x + 146, 1176], [x + 146, 1456]], 3, { line: '#c9b89a', boil: 0 }); } });
  shape(rect(-800, 1118, 2800, 20), { fill: '#f7f2e8', lw: 5, shade: () => fillOnly(rect(-800, 1118, 2800, 5), '#ffffff', { boil: 0 }) });
  // a framed picture
  shape(rect(80, 640, 230, 290), { fill: '#6a4428', lw: 7, shade: () => fillOnly(rect(80, 640, 230, 10), '#8c6040', { boil: 0 }) });
  shape(rect(104, 664, 182, 242), { fill: '#f6f0e2', lw: 4 });
  fillOnly(rect(124, 684, 142, 202), '#8fcbe8', { boil: 0 }); fillOnly([[124, 886], [124, 800], [180, 760], [230, 820], [266, 790], [266, 886]], '#4f9a54', { boil: 0 });
  fillOnly([[124, 886], [190, 830], [266, 886]], '#3b7d44', { boil: 0 }); dot(230, 720, 16, '#ffd24a');
  // the door frame (architrave) with mitred corners
  const X0 = DOORX - 46, X1 = DOORX + DW + 46;
  shape([[X0, 540], [X1, 540], [X1, 1500], [X0, 1500]], { fill: '#fbf8f1', lw: 8, shade: () => { fillOnly(rect(X1 - 14, 540, 14, 960), '#ddd5c4', { boil: 0 }); stroke([[X0 + 10, 552], [X0 + 10, 1500]], 3, { line: '#ffffff', boil: 0 }); } });
  stroke([[X0, 540], [DOORX - 8, 572]], 3, { line: '#cfc6b4', boil: 0 }); stroke([[X1, 540], [DOORX + DW + 8, 572]], 3, { line: '#cfc6b4', boil: 0 });
  fillOnly(rect(DOORX - 8, 572, DW + 16, 990), '#2b2520', { boil: 0 });        // the gap round the door
  // the door slab: stiles, rails, four raised panels
  shape(rect(DOORX, 580, DW, 978), { fill: C.door, lw: 7, shade: () => { fillOnly(rect(DOORX, 580, DW, 8), '#5f8bc8', { boil: 0 }); fillOnly(rect(DOORX + DW - 26, 580, 26, 978), C.doorS, { boil: 0 }); } });
  panel(DOORX + 100, 650, 140, 400); panel(DOORX + 270, 650, 110, 400); panel(DOORX + 100, 1270, 140, 230); panel(DOORX + 270, 1270, 110, 230);
  for (const y of [690, 1060, 1420]) hinge(DOORX + DW - 4, y);
  // peephole and number plate
  shape(ell(DOORX + 255, 900, 14, 14, 14), { fill: P.brass, lw: 5, shade: () => dot(DOORX + 255, 900, 6, '#1b1422') });
  shape(rr(DOORX + 216, 586, 80, 50, 8), { fill: P.brass, lw: 5, shade: () => gl([[DOORX + 224, 594], [DOORX + 286, 594]], .8, 3) });
  K.text('12', DOORX + 256, 612, { font: '800 34px Heebo', fill: '#4a3410' });
  // lock hardware: long brass backplate, lever handle on a rose, round cylinder with its keyway
  const [lx, ly] = LOCK;
  shape(rr(lx - 30, ly - 166, 60, 236, 18), { fill: P.brass, lw: 6, shade: () => { fillOnly(rect(lx + 10, ly - 170, 24, 244), P.brassS, { boil: 0 }); gl([[lx - 20, ly - 150], [lx - 20, ly + 50]], .8, 4);
    for (const y of [ly - 146, ly + 52]) { shape(ell(lx, y, 7, 7, 10), { fill: '#e6c36a', lw: 3 }); stroke([[lx - 4, y], [lx + 4, y]], 2); } } });
  shape(ell(lx, ly - 86, 22, 22, 20), { fill: '#e3bf5e', lw: 5 });
  shape(spline([[lx - 6, ly - 98], [lx + 60, ly - 104], [lx + 128, ly - 98], [lx + 136, ly - 84], [lx + 128, ly - 72], [lx + 60, ly - 76], [lx - 6, ly - 74]], true, 6), { fill: P.brass, lw: 6, shade: () => { gl([[lx + 6, ly - 94], [lx + 120, ly - 94]], .9, 4); fillOnly(rect(lx, ly - 82, 136, 10), P.brassS, { boil: 0 }); } });
  shape(ell(lx, ly, 22, 22, 20), { fill: '#e6c870', lw: 6, shade: () => { fillOnly(ell(lx, ly, 15, 15, 16), '#cfa64a', { boil: 0 }); gl(K.arc(lx, ly, 18, 18, 3.6, 5.0, 8), .9, 3); } });
  shape([[lx - 3, ly - 12], [lx + 3, ly - 12], [lx + 5, ly + 2], [lx + 2, ly + 4], [lx + 4, ly + 12], [lx - 4, ly + 12], [lx - 2, ly + 4], [lx - 5, ly + 2]], { fill: '#1b1422', lw: 2 });
  // kick plate and threshold
  shape(rect(DOORX + 6, 1500, DW - 12, 52), { fill: '#d7b35a', lw: 5, shade: () => { gl([[DOORX + 14, 1508], [DOORX + DW - 20, 1508]], .7, 3); fillOnly(rect(DOORX + 6, 1536, DW - 12, 16), P.brassS, { boil: 0 }); } });
  // ceiling lamp light, doormat
  glowAt(540, 360, 420, 'rgba(255,240,200,1)', .5);
  shape(rr(DOORX - 30, 1568, DW + 60, 50, 12), { fill: '#a3743e', lw: 6, shade: () => { fillOnly(rr(DOORX - 14, 1576, DW + 28, 34, 8), '#c49253', { boil: 0 }); for (let x = DOORX - 6; x < DOORX + DW + 20; x += 12) stroke([[x, 1578], [x + 2, 1608]], 2, { line: '#9a6a36', boil: .3 }); } });
}

// ───────── עולם 2א: חתך לאורך המנעול (מהדוגמית) ─────────
const SL = 720, KT = 1290, PX = [470, 590, 710, 830, 950], CODE = [3, 7, 2, 8, 5], depth = c => 14 * c + 10, REST = KT + 135, PW = 88, LDRV = 240;
const LKP = CODE.map(c => KT + depth(c) - SL);
function keyTop(xl, bump = 0) {
  let d = 0; for (let i = 0; i < 5; i++) d = Math.max(d, (depth(CODE[i]) - (i === 0 ? bump : 0)) - Math.max(0, Math.abs(xl - PX[i]) - 22));
  let y = KT + Math.max(0, d); if (xl > 1005) y += (xl - 1005) * 1.7; return y;
}
function pinY(i, kx, bump) { if (kx < -1500) return REST; const xl = PX[i] - kx; if (xl > 1075) return REST; let y = REST; for (let s = -30; s <= 30; s += 6) y = Math.min(y, keyTop(xl + s, bump) + Math.abs(s) * .55); return Math.min(y, REST); }
// a coil spring seen from the side: back half of each turn darker, front half bright
function coil(x0, x1, y0, y1, n) { const h = (y1 - y0) / n;
  for (let k = 0; k < n; k++) { const ya = y0 + k * h; stroke([[x0, ya + h * .5], [x1, ya]], 7, { line: '#8e959e', boil: .2 }); }
  for (let k = 0; k < n; k++) { const ya = y0 + k * h; stroke([[x0, ya + h * .5], [x1, ya + h]], 9, { line: '#eef2f5', boil: .2 }); stroke([[x0 + 6, ya + h * .5 + 2], [x1 - 6, ya + h - 2]], 3, { line: '#ffffff', boil: 0 }); } }
function sectionA(t, st) {
  const { kx, bump, aligned, block, wrong, keyCol, drop } = st;
  K.bands(C.cave, -600, 2600);
  shape(rect(-1600, -400, 3400, SL + 400), { fill: C.body, stroke: false, shade: () => { for (let y = -380; y < SL; y += 26) stroke([[-1600, y], [1800, y]], 2, { line: C.bodyS, boil: 0, alpha: .5 }); fillOnly(rect(-1600, SL - 60, 3400, 60), C.bodyS, { boil: 0, alpha: .6 }); } });
  shape(rect(-1600, SL, 3400, 300), { fill: C.plug, stroke: false, shade: () => { fillOnly(rect(-1600, SL + 210, 3400, 100), C.plugS, { boil: .3 }); fillOnly(rect(-1600, SL + 8, 3400, 14), '#fff1c2', { boil: 0, alpha: .6 }); } });
  fillOnly(rect(-1600, 1600, 3400, 700), C.plugS, { boil: 0 }); stroke([[-1600, 1600], [1800, 1600]], 7); stroke([[-1600, SL + 300], [1800, SL + 300]], 7);
  for (let i = 0; i < 5; i++) { const bx = PX[i] - PW / 2 - 8;
    fillOnly(rect(bx, -400, PW + 16, SL + 400 + 300), C.hole, { boil: 0 });
    fillOnly(rect(bx, -400, 10, SL + 700), '#3a2c18', { boil: 0 }); fillOnly(rect(bx + PW + 6, -400, 10, SL + 700), '#5a4424', { boil: 0 });   // machined bore walls
    stroke([[bx - 4, -400], [bx - 4, SL + 300]], 3, { line: '#f3d98a', boil: 0, alpha: .8 }); }
  for (let i = 0; i < 5; i++) {
    const yb = pinY(i, kx, bump) - (drop || 0), yj = yb - LKP[i], x0 = PX[i] - PW / 2, bad = wrong && i === 0, crossD = block > 0 && yj > SL + 4;
    coil(x0 + 4, x0 + PW - 4, -380, yj - LDRV, 10);
    shape(rr(x0, yj - LDRV, PW, LDRV, 14), { fill: crossD ? P.coral : C.drv, lw: 7, shade: () => { fillOnly(rect(x0 + PW * .64, yj - LDRV - 10, PW, LDRV + 20), crossD ? '#bd3a2a' : C.drvS, { boil: .2 });
      fillOnly(rect(x0 + 12, yj - LDRV + 12, 12, LDRV - 24), '#ffffff', { boil: 0, alpha: .75 }); stroke([[x0 + 4, yj - LDRV + 18], [x0 + PW - 4, yj - LDRV + 18]], 2, { line: C.drvS, boil: 0 }); } });
    shape([[x0, yj], [x0 + PW, yj], [x0 + PW, yb - 34], [PX[i] + 14, yb], [PX[i] - 14, yb], [x0, yb - 34]], { fill: bad ? P.coral : C.pin, lw: 7, shade: () => { fillOnly(rect(x0 + PW * .64, yj - 10, PW, LKP[i] + 20), bad ? '#bd3a2a' : C.pinS, { boil: .2 });
      fillOnly(rect(x0 + 12, yj + 10, 12, LKP[i] - 60), '#fff4c8', { boil: 0, alpha: .8 }); } });
  }
  // קו הגזירה
  for (let k = 0; k < 56; k++) stroke([[k * 60 - 1600, SL], [k * 60 - 1564 + (aligned ? 24 : 0), SL]], aligned ? 10 : 6, { line: aligned ? P.coral : '#e8f4f2', boil: .4 });
  if (kx > -1500) { push(); translate(kx, 0);
    const top = []; for (let x = -1400; x <= 1090; x += 6) top.push([x, keyTop(x, bump)]);
    shape([...top, [1090, 1500], [1060, 1540], [-1400, 1540]], { fill: keyCol || P.key, lw: 7, shade: () => { fillOnly(rect(-1400, 1470, 2600, 90), P.keyS, { boil: .3 }); fillOnly(rect(-1400, KT + 150, 2600, 16), P.keyS, { boil: .3 }); fillOnly(rect(-1400, KT + 196, 2600, 10), '#fff1c2', { boil: 0, alpha: .7 }); fillOnly(rect(-1400, KT + 60, 2600, 8), '#fff1c2', { boil: 0, alpha: .5 }); } });
    pop(); }
}

// ───────── עולם 2ב: חתך רוחב, הגליל בתוך הגוף והלשון ─────────
const BX = 2400, BY = 1000, RP = 230, RH = 330, FLOORB = 1560, BOLT = 1340;
const KW = [[-26, -150], [26, -150], [26, -70], [40, -46], [20, -6], [38, 34], [26, 170], [-26, 170], [-38, 70], [-18, 26], [-38, -16], [-26, -70]];
function sectionB(t, st) {
  const { th, keyIn, ring, arrows, shift } = st;
  K.bands(C.cave, -600, 2600, 1400, 3600);
  fillOnly(rect(1400, FLOORB, 2200, 800), C.plugS, { boil: 0 }); stroke([[1400, FLOORB], [3600, FLOORB]], 7);
  // משקוף הדלת שהלשון נכנסת אליו
  shape(rect(2700, 700, 400, FLOORB - 700), { fill: C.wood, lw: 8, shade: () => { fillOnly(rect(2960, 680, 160, 900), C.woodS, { boil: .3 }); for (let k = 0; k < 6; k++) stroke(quad([2720, 760 + k * 130], [2800, 800 + k * 130], [2880, 760 + k * 130]), 4, { line: C.woodS }); } });
  shape(rect(2700, 1330, 150, 112), { fill: C.hole, lw: 7 });
  // גוף המנעול: מגדל הפינים ועיגול סביב הגליל
  const tower = rect(BX - 150, 180, 300, BY - 180), body = K.ell(BX, BY, RH, RH, 60);
  shape(tower, { fill: null, lw: 14 }); shape(body, { fill: null, lw: 14 });
  const bshade = () => { for (let y = 190; y < BY + RH; y += 24) stroke([[BX - 400, y], [BX + 400, y]], 2, { line: C.bodyS, boil: 0, alpha: .45 }); fillOnly(rect(BX + 90, 150, 300, 1300), C.bodyS, { boil: 0, alpha: .55 }); gl([[BX - 130, 200], [BX - 130, BY - RH + 40]], .7, 5); gl(K.arc(BX, BY, RH - 14, RH - 14, 3.3, 4.4, 16), .7, 5); };
  fillOnly(tower, C.body, { shade: bshade }); fillOnly(body, C.body, { shade: bshade });
  // הקידוח בגוף, קפיץ ופין עליון
  const bot = keyIn ? -130 : -100, topB = bot - 100, drvBot = th > .02 ? -RP : topB;
  fillOnly(rect(BX - 46, 230, 92, BY - RP - 230 + 2), C.hole, { boil: 0 });
  const dy = BY + drvBot, dTop = dy - 120;
  for (let k = 0; k < 7; k++) { const ya = 236 + k * (dTop - 236) / 7, yb2 = 236 + (k + 1) * (dTop - 236) / 7; stroke([[BX - 34, ya], [BX + 34, (ya + yb2) / 2], [BX - 34, yb2]], 7, { line: C.spring, boil: .6 }); }
  const cross = dy > BY - RP + 4;
  shape(rr(BX - 40, dTop, 80, 120, 10), { fill: cross && st.block ? P.coral : C.drv, lw: 7, shade: () => fillOnly(rect(BX + 10, dTop - 10, 40, 140), cross && st.block ? '#bd3a2a' : C.drvS, { boil: .3 }) });
  // הגליל המסתובב
  push(); translate(BX, BY); rotate(th);
  shape(K.ell(0, 0, RP, RP, 60), { fill: C.plug, lw: 8, shade: () => { fillOnly(K.ell(70, 60, RP, RP, 40), C.plugS, { boil: .3 }); for (const r of [RP - 30, RP - 70, RP - 110]) stroke(K.arc(0, 0, r, r, 0, TAU, 40), 2, { line: C.plugS, boil: 0, alpha: .6 }); gl(K.arc(0, 0, RP - 14, RP - 14, 3.4, 4.5, 14), .8, 5); } });
  fillOnly(rect(-46, -RP - 2, 92, RP - 150 + 6), C.hole, { boil: 0 });
  shape(KW, { fill: C.hole, lw: 6 });
  if (keyIn) shape(KW.map(([x, y]) => [x * .72, y < 0 ? Math.max(y, -128) : y * .9]), { fill: P.key, lw: 5, shade: () => fillOnly(rect(4, -140, 30, 320), P.keyS, { boil: .3 }) });
  shape([[-40, topB], [40, topB], [40, bot - 24], [12, bot], [-12, bot], [-40, bot - 24]], { fill: C.pin, lw: 7, shade: () => fillOnly(rect(10, topB - 10, 40, 120), C.pinS, { boil: .3 }) });
  // לשונית מאחור שמושכת את הלשון
  shape([[-22, 150], [22, 150], [16, RH + 20], [-16, RH + 20]], { fill: P.brass, lw: 6 });
  pop();
  // קו הגזירה: העיגול שבין הגליל לגוף
  if (ring > 0) { for (let k = 0; k < 28; k++) { const a = k / 28 * TAU + t * .4; stroke(K.arc(BX, BY, RP, RP, a, a + TAU / 28 * .6, 5), 10, { line: P.coral, boil: .3, alpha: ring }); } }
  if (arrows > 0) for (const s of [0, Math.PI]) { const a0 = s + t * 1.5, pts = K.arc(BX, BY, RH + 60, RH + 60, a0, a0 + 1.1, 16), e = pts.at(-1), b = pts.at(-3), ang = Math.atan2(e[1] - b[1], e[0] - b[0]);
    stroke(pts, 12, { line: P.coral, alpha: arrows }); shape([[e[0] + Math.cos(ang) * 30, e[1] + Math.sin(ang) * 30], [e[0] + Math.cos(ang + 2.3) * 30, e[1] + Math.sin(ang + 2.3) * 30], [e[0] + Math.cos(ang - 2.3) * 30, e[1] + Math.sin(ang - 2.3) * 30]], { fill: P.coral, lw: 5, alpha: arrows }); }
  // הלשון
  const x0 = BX - 640 - shift, x1 = BX + 420 - shift;
  shape([[x0, BOLT], [x1 - 60, BOLT], [x1, BOLT + 46], [x1, BOLT + 92], [x0, BOLT + 92]], { fill: C.drv, lw: 8, shade: () => fillOnly(rect(x0, 1405, x1 - x0, 30), C.drvS, { boil: .3 }) });
  shape(rr(BX - 40 - shift, BOLT - 28, 80, 40, 8), { fill: C.drvS, lw: 6 });
}

// ───────── עולם 2ג: לוח מפתחות (כמה צירופים יש) ─────────
const CX = -2200, SHELF = 1500;
const CODES = [[5, 2, 8, 3, 6], [1, 4, 6, 9, 2], CODE, [7, 3, 1, 5, 8], CODE, [2, 9, 4, 6, 1], [8, 5, 3, 2, 7], [6, 1, 9, 4, 3]];
function keyV(x, y, code, col, colS, sw = 0) {
  push(); translate(x, y); rotate(sw);
  const right = []; for (let i = 0; i < 5; i++) { const yy = 120 + i * 46, d = 8 + code[i] * 5; right.push([22, yy - 22], [22 + d, yy - 6], [22 + d, yy + 6], [22, yy + 22]); }
  // blade: shoulder, cuts, tip; a milled groove and a bright edge
  shape([[-22, 60], [34, 60], [34, 82], [22, 90], ...right, [22, 360], [0, 386], [-22, 360]], { fill: col, lw: 6, shade: () => {
    fillOnly(rect(-24, 60, 14, 330), colS, { boil: .2 }); stroke([[-2, 96], [-2, 356]], 5, { line: colS, boil: 0 }); stroke([[6, 96], [6, 350]], 3, { line: '#ffffff', boil: 0, alpha: .7 }); } });
  // bow: a rounded head with a raised rim, a highlight, and the hanging hole
  shape(K.ell(0, 8, 62, 58, 32), { fill: col, lw: 7, shade: () => { fillOnly(K.ell(14, 20, 48, 46, 24), colS, { boil: .2, alpha: .7 }); stroke(K.arc(0, 8, 48, 44, 0, TAU, 30), 3, { line: colS, boil: 0 }); gl(K.arc(0, 8, 52, 48, 3.5, 4.6, 10), .9, 5); } });
  shape(K.ell(0, -28, 14, 14, 14), { fill: C.board, lw: 5 });
  pop();
}
function keyBoard(t, hit) {
  K.screenRect(C.cave[1]);
  K.bands(C.cave, -600, 2600, CX - 1200, CX + 1200);
  shape(rect(CX - 470, 300, 940, 1040), { fill: C.board, lw: 8, shade: () => { for (let k = 0; k < 108; k++) dot(CX - 440 + (k % 12) * 80, 340 + Math.floor(k / 12) * 110, 7, C.boardS); } });
  shape(rect(CX - 700, SHELF, 1400, 40), { fill: C.wood, lw: 7 }); fillOnly(rect(CX - 1400, SHELF + 40, 2800, 900), C.cave[0], { boil: 0 });
  CODES.forEach((code, i) => { const x = CX - 330 + (i % 4) * 220, y = 440 + Math.floor(i / 4) * 470, match = code === CODE && hit > 0;
    dot(x, y - 34, 10, '#6b5a40');
    if (match) shape(rr(x - 84, y - 84, 168, 490, 44), { fill: '#ffe16a', lw: 6, alpha: .9 });
    keyV(x, y, code, match ? '#f2c24a' : ['#c9ced5', '#d8b36a', '#c08454'][i % 3], match ? '#b88a22' : ['#959ca6', '#a98545', '#93603a'][i % 3], match ? Math.sin((t - st7) * 9) * .12 * Math.exp(-(t - st7) * 1.5) : 0); });
}
let st7 = 0;

// ───────── מה קורה מתי ─────────
const KIN0 = AT.c4 + .2, KIN1 = KIN0 + 3.2, TURN0 = AT.c5 + 1.65, TURN1 = TURN0 + 1.3, WRONG = AT.c6 + .1, HIT = AT.c7 + 5.6;
st7 = HIT;
function stA(t) {
  let kx = -9999, bump = 0, wrong = false, keyCol = null;
  if (t >= AT.c4 - .02) kx = lerp(-640, 0, seg(t, KIN0, KIN1));
  if (t >= AT.g3 - .2 && t < AT.c8 - .5) { bump = 62 * back(seg(t, WRONG, WRONG + .17), 2.2); wrong = t >= WRONG; keyCol = '#b4bcc6'; }
  const aligned = t >= KIN1 + .2 && !wrong;
  const block = t >= AT.c3 + 4.5 && t < AT.g2 + .3 ? 1 : 0;
  const drop = t >= AT.c3 + .9 && t < AT.c3 + 2 ? 46 * Math.exp(-(t - AT.c3 - .9) * 5) * Math.abs(Math.cos((t - AT.c3 - .9) * 14)) : 0;
  return { kx, bump, wrong, keyCol, aligned, block, drop };
}
function stB(t) {
  const th = (Math.PI / 2) * eio(seg(t, TURN0, TURN1));
  return { th, keyIn: t >= AT.c4, ring: t < AT.c3 ? env(t, AT.c2 + 5.8, END.c2 + .6, .2, .3) : env(t, AT.c5 + .2, TURN0, .2, .2), arrows: env(t, AT.c2 + 1.4, AT.c2 + 3.6, .2, .3), shift: 180 * eio(seg(t, TURN0, TURN1)), block: t < AT.c3 };
}
const where = t => t < PT.sw ? 'hall' : t < AT.c3 ? 'B' : t < AT.c5 ? 'A' : t < AT.g3 ? 'B' : t < AT.c7 ? 'A' : t < AT.c8 - .4 ? 'C' : 'A';

// ───────── מצלמה ─────────
const SH = [...K.introShots([560, 1000, .92], [470, 1060, 1.12], LOCK),
  [PT.sw, [2200, 1000, .85], [2200, 995, .88]],
  [AT.c2 + 4.0, [2230, 1000, 1.0], [2235, 995, 1.03]],
  [AT.c3, [556, 862, .85], [556, 858, .86]],
  [AT.g2 - .1, [290, 1246, 1.6], [290, 1246, 1.64]],
  [AT.c4, [-150, 820, .9], [560, 800, .9], 'lin'],
  [KIN1 + .1, [560, 800, .9], [560, 795, .94]],
  [AT.c5, [2175, 1000, .75], [2175, 995, .77]],
  [AT.g3, [290, 935, 1.6], [290, 935, 1.64]],
  [AT.c6, [560, 800, .9], [560, 795, .93]],
  [AT.g4 - .1, [290, 935, 1.6], [290, 935, 1.64]],
  [AT.c7, [CX, 710, .8], [CX, 705, .82]],
  [AT.g5 - .05, [CX - 70, 1122, 1.5], [CX - 70, 1122, 1.54]],
  [AT.c8 - .4, [480, 860, 1.05], [480, 860, 1.1]]];
K.shake(WRONG + .05, .45, 18); K.shake(AT.g5 + .05, .4, 14);

function render(t) {
  push(); K.camera(t, SH);
  const w = where(t);
  if (w === 'hall') {
    hallway(t);
    K.CUBE(270, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35), lift = back(seg(q12(t), .25, .6), 1.6);
    K.GUY(430, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [.9, .2] : [.5, -.4],
      armR: [lerp(96, 150, lift) - sc * 60, lerp(-250, -520, lift) + sc * 150], key: lerp(2.6, 3.4, lift) });
    K.portalAt(LOCK[0], LOCK[1], t, 120);
  } else if (w === 'B') {
    const s = stB(t); sectionB(t, s);
    const talkC = K.talking('CUBE', t);
    K.CUBE(BX - 500 - s.shift, BOLT, .42, 1, t, { mood: talkC ? 'explain' : 'deadpan', device: 1, look: [.7, -.6], point: t > AT.c2 + 1 && t < END.c2 ? -.9 : null });
    K.GUY(BX - 400 - s.shift, BOLT, .42, 1, t, { mood: t > TURN0 && t < TURN1 + 1 ? 'happy' : 'curious', look: [.6, -.7] });
  } else if (w === 'A') {
    const s = stA(t); sectionA(t, s);
    const onKey = s.kx > -1500, cy = onKey ? KT : 1600, cx = onKey ? 200 + s.kx : 200, gx = onKey ? 330 + s.kx : 330;
    const ride = t > KIN0 && t < KIN1 ? Math.sin(q12(t) * 11) * 5 : 0;
    let gm = K.talking('GUY', t) ? 'curious' : 'neutral';
    if (s.wrong && t < AT.g4) gm = t < WRONG + 1.6 ? 'panic' : 'surprised';
    if (t >= AT.g4 && t < AT.c7) gm = 'proud';
    if (t >= AT.c8) gm = 'calm';
    if (s.aligned && t < AT.c5 && t > END.c4 - 1) gm = 'happy';
    K.CUBE(cx, cy, .58, 1, t, { mood: t >= AT.c8 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: t >= AT.c8 ? [.9, -.1] : [.6, -.6], lean: ride * .004 });
    K.GUY(gx, cy, .56, 1, t, { mood: gm, look: gm === 'panic' ? [.4, -.8] : [.5, -.9], lean: ride * .006 });
  } else {
    keyBoard(t, t >= HIT ? 1 : 0);
    if (t >= AT.c7 + 3 && t < AT.g5 - .05) K.tag('‎10 × 10 × 10 × 10 × 10', CX + 262, 1420, { size: 40, bg: '#ffffff', fill: INK });
    K.CUBE(CX - 260, SHELF, .52, 1, t, { mood: K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [.6, -.7] });
    const pan = t >= AT.g5 - .1;
    K.GUY(CX - 80, SHELF, .5, 1, t, { mood: pan ? 'panic' : t >= HIT ? 'surprised' : 'proud', look: [.5, -.8], ...(pan ? {} : { armR: [150, -500], key: 3.3 }) });
  }
  pop();
}
const PINT = PX.map(x => KIN0 + 3.2 * (x - 450) / 640);
K.run(render, [
  { t: .3, type: 'tick', v: .4 }, { t: .45, type: 'tick', p: 1.3, v: .35 },
  { t: AT.c2 + 1.4, type: 'sweep', dur: 2.0, f0: 200, f1: 420, v: .18 },
  { t: AT.c2 + 5.9, type: 'ding', m: 81, v: .25 },
  { t: AT.c3 + .9, type: 'creak', v: .35 }, { t: AT.c3 + 1.0, type: 'tick', v: .5 },
  { t: AT.c3 + 4.6, type: 'clack', v: .8 }, { t: AT.c3 + 4.9, type: 'clack', p: .8, v: .6 },
  { t: KIN0, type: 'whoosh', dur: 3.2, v: .3 },
  ...PINT.map(t => ({ t, type: 'pin' })),
  { t: KIN1 + .15, type: 'align' },
  { t: TURN0, type: 'sweep', dur: 1.3, f0: 160, f1: 260, v: .2 }, { t: TURN1 - .05, type: 'clack', v: .9 }, { t: TURN1, type: 'thump', v: .6 },
  { t: WRONG, type: 'slam' }, { t: WRONG + .5, type: 'clack', p: .8, v: .7 },
  { t: HIT, type: 'ding', m: 84, v: .3 }, { t: HIT + .12, type: 'ding', m: 88, v: .25 },
  { t: AT.g5, type: 'thump', v: .6 },
]);
