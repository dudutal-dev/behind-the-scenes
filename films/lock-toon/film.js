// מנעול צילינדר: "לכל מנעול יש מפתח יחיד בעולם". סרט בסדרת מאחורי הקלעים.
// העולם של הדוגמית המאושרת: המסדרון עם הדלת, הפינים, הקפיצים, קו הגזירה ופרופיל המפתח.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, noodle, dot, seg, eo, eio, back, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { wall: '#ebe5d9', floor: '#a47a52', floorS: '#8a6340', door: '#2f4f7f', doorS: '#263f66', trim: '#f7f4ec', lamp: '#f6ecc8', gold: '#b8bcc3',
  cave: ['#2a2420', '#322a25', '#3a312a'], body: '#9c7a38', bodyS: '#86672c', plug: '#c2a050', plugS: '#a3833c', hole: '#17120f',
  pin: '#dcb95e', pinS: '#b8923c', drv: '#b3b9c2', drvS: '#8b929d', spring: '#d9dde3', wood: '#7b5539', woodS: '#644329', board: '#d8c09a', boardS: '#c4a97e' };

// ───────── עולם 1: המסדרון (מהדוגמית) ─────────
const DOORX = 560, LOCK = [612, 1190];
function hallway(t) {
  K.screenRect(C.wall);
  fillOnly(rect(-600, 1560, 2400, 700), C.floor, { boil: 0 });
  for (let k = 0; k < 6; k++) stroke([[-600, 1600 + k * k * 14 + k * 30], [1800, 1600 + k * k * 14 + k * 30]], 4, { line: C.floorS, boil: .4 });
  fillOnly(rect(-600, 1500, 2400, 60), C.trim, { boil: 0 }); stroke([[-600, 1500], [1800, 1500]], 6); stroke([[-600, 1560], [1800, 1560]], 6);
  fillOnly(rect(-600, 300, 2400, 46), C.trim, { boil: 0 }); stroke([[-600, 346], [1800, 346]], 5);
  shape(spline([[430, 300], [460, 372], [620, 372], [650, 300]], true, 5), { fill: C.lamp, lw: 7 }); shape(rect(470, 286, 140, 22), { fill: C.gold, lw: 6 });
  shape(rect(DOORX - 30, 560, 480, 950), { fill: C.trim, lw: 7 });
  shape(rect(DOORX, 590, 420, 920), { fill: C.door, lw: 7, shade: () => fillOnly(rect(DOORX + 330, 560, 120, 980), C.doorS, { boil: .3 }) });
  for (const [yy, hh] of [[650, 340], [1040, 400]]) shape(rr(DOORX + 70, yy, 280, hh, 8), { fill: C.doorS, lw: 5 });
  shape(rr(LOCK[0] - 34, LOCK[1] - 120, 68, 190, 12), { fill: P.brass, lw: 6 });
  shape(noodle([LOCK[0], LOCK[1] - 80], [LOCK[0] + 96, LOCK[1] - 84], 6, 22, 20), { fill: P.brass, lw: 6 });
  shape(ell(LOCK[0], LOCK[1], 22, 22, 20), { fill: '#d8dbe2', lw: 6 }); shape([[LOCK[0] - 4, LOCK[1] - 6], [LOCK[0] + 4, LOCK[1] - 6], [LOCK[0] + 6, LOCK[1] + 12], [LOCK[0] - 6, LOCK[1] + 12]], { fill: INK, lw: 2 }); dot(LOCK[0], LOCK[1] - 6, 6);
  shape(ell(150, 700, 110, 140, 40), { fill: P.brass, lw: 7 }); shape(ell(150, 700, 90, 120, 36), { fill: '#f3ead6', lw: 6, shade: () => fillOnly([[90, 570], [135, 570], [80, 830], [35, 830]], '#fffaf0', { boil: .3 }) });
}

// ───────── עולם 2א: חתך לאורך המנעול (מהדוגמית) ─────────
const SL = 720, KT = 1290, PX = [470, 590, 710, 830, 950], CODE = [3, 7, 2, 8, 5], depth = c => 14 * c + 10, REST = KT + 135, PW = 88, LDRV = 240;
const LKP = CODE.map(c => KT + depth(c) - SL);
function keyTop(xl, bump = 0) {
  let d = 0; for (let i = 0; i < 5; i++) d = Math.max(d, (depth(CODE[i]) - (i === 0 ? bump : 0)) - Math.max(0, Math.abs(xl - PX[i]) - 22));
  let y = KT + Math.max(0, d); if (xl > 1005) y += (xl - 1005) * 1.7; return y;
}
function pinY(i, kx, bump) { if (kx < -1500) return REST; const xl = PX[i] - kx; if (xl > 1075) return REST; let y = REST; for (let s = -30; s <= 30; s += 6) y = Math.min(y, keyTop(xl + s, bump) + Math.abs(s) * .55); return Math.min(y, REST); }
function sectionA(t, st) {
  const { kx, bump, aligned, block, wrong, keyCol, drop } = st;
  K.bands(C.cave, -600, 2600);
  shape(rect(-1600, -400, 3400, SL + 400), { fill: C.body, stroke: false, shade: () => { for (let k = 0; k < 20; k++) fillOnly([[k * 190 - 1500, -400], [k * 190 - 1440, -400], [k * 190 - 1740, SL], [k * 190 - 1800, SL]], C.bodyS, { boil: .3 }); } });
  shape(rect(-1600, SL, 3400, 300), { fill: C.plug, stroke: false, shade: () => fillOnly(rect(-1600, SL + 210, 3400, 100), C.plugS, { boil: .3 }) });
  fillOnly(rect(-1600, 1600, 3400, 700), C.plugS, { boil: 0 }); stroke([[-1600, 1600], [1800, 1600]], 7); stroke([[-1600, SL + 300], [1800, SL + 300]], 7);
  for (let i = 0; i < 5; i++) fillOnly(rect(PX[i] - PW / 2 - 8, -400, PW + 16, SL + 400 + 300), C.hole, { boil: 0 });
  for (let i = 0; i < 5; i++) {
    const yb = pinY(i, kx, bump) - (drop || 0), yj = yb - LKP[i], x0 = PX[i] - PW / 2, bad = wrong && i === 0, crossD = block > 0 && yj > SL + 4;
    for (let k = 0; k < 9; k++) { const ya = yj - LDRV - k * (yj - LDRV + 240) / 9, yb2 = yj - LDRV - (k + 1) * (yj - LDRV + 240) / 9; stroke([[x0 + 6, ya], [x0 + PW - 6, (ya + yb2) / 2], [x0 + 6, yb2]], 7, { line: C.spring, boil: .6 }); }
    shape(rr(x0, yj - LDRV, PW, LDRV, 10), { fill: crossD ? P.coral : C.drv, lw: 7, shade: () => fillOnly(rect(x0 + PW * .62, yj - LDRV - 10, PW, LDRV + 20), crossD ? '#bd3a2a' : C.drvS, { boil: .3 }) });
    shape([[x0, yj], [x0 + PW, yj], [x0 + PW, yb - 34], [PX[i] + 14, yb], [PX[i] - 14, yb], [x0, yb - 34]], { fill: bad ? P.coral : C.pin, lw: 7, shade: () => fillOnly(rect(x0 + PW * .62, yj - 10, PW, LKP[i] + 20), bad ? '#bd3a2a' : C.pinS, { boil: .3 }) });
  }
  // קו הגזירה
  for (let k = 0; k < 56; k++) stroke([[k * 60 - 1600, SL], [k * 60 - 1564 + (aligned ? 24 : 0), SL]], aligned ? 10 : 6, { line: aligned ? P.coral : '#e8f4f2', boil: .4 });
  if (kx > -1500) { push(); translate(kx, 0);
    const top = []; for (let x = -1400; x <= 1090; x += 6) top.push([x, keyTop(x, bump)]);
    shape([...top, [1090, 1500], [1060, 1540], [-1400, 1540]], { fill: keyCol || P.key, lw: 7, shade: () => { fillOnly(rect(-1400, 1470, 2600, 90), P.keyS, { boil: .3 }); fillOnly(rect(-1400, KT + 150, 2600, 16), P.keyS, { boil: .3 }); } });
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
  const bshade = () => { for (let k = 0; k < 10; k++) fillOnly([[BX - 500 + k * 140, 150], [BX - 450 + k * 140, 150], [BX - 700 + k * 140, 1400], [BX - 750 + k * 140, 1400]], C.bodyS, { boil: .3 }); };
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
  shape(K.ell(0, 0, RP, RP, 60), { fill: C.plug, lw: 8, shade: () => { fillOnly(K.ell(70, 60, RP, RP, 40), C.plugS, { boil: .3 }); } });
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
  const bl = [[-24, 70]]; for (let i = 0; i < 5; i++) { const yy = 110 + i * 46, d = code[i] * 4; bl.push([-24, yy - 18], [-24 - d * .2, yy - 10], [-24 + 0, yy]); }
  const prof = []; for (let i = 0; i < 5; i++) { const yy = 110 + i * 46, d = 8 + code[i] * 5; prof.push([24, yy - 20], [24 + 0, yy - 14], [24 + d * .0 + 0, yy - 14]); }
  const right = []; for (let i = 0; i < 5; i++) { const yy = 110 + i * 46, d = 10 + code[i] * 6; right.push([22, yy - 22], [22 + d, yy - 6], [22 + d, yy + 6], [22, yy + 22]); }
  shape([[-22, 60], [22, 60], ...right, [22, 360], [0, 384], [-22, 360]], { fill: col, lw: 6, shade: () => fillOnly(rect(-24, 60, 14, 330), colS, { boil: .3 }) });
  shape(K.ell(0, 0, 62, 62, 30), { fill: col, lw: 7, shade: () => fillOnly(K.ell(16, 12, 50, 56, 20), colS, { boil: .3 }) }); shape(K.ell(0, -28, 14, 14, 14), { fill: C.board, lw: 5 });
  pop();
}
function keyBoard(t, hit) {
  K.screenRect(C.cave[1]);
  K.bands(C.cave, -600, 2600, CX - 1200, CX + 1200);
  shape(rect(CX - 470, 300, 940, 1040), { fill: C.board, lw: 8, shade: () => { for (let k = 0; k < 108; k++) dot(CX - 440 + (k % 12) * 80, 340 + Math.floor(k / 12) * 110, 7, C.boardS); } });
  shape(rect(CX - 700, SHELF, 1400, 40), { fill: C.wood, lw: 7 }); fillOnly(rect(CX - 1400, SHELF + 40, 2800, 900), C.cave[0], { boil: 0 });
  CODES.forEach((code, i) => { const x = CX - 330 + (i % 4) * 220, y = 440 + Math.floor(i / 4) * 470, match = code === CODE && hit > 0;
    dot(x, y - 34, 10, '#6b5a40');
    keyV(x, y, code, match ? P.brass : P.key, match ? P.brassS : P.keyS, match ? Math.sin((t - st7) * 9) * .12 * Math.exp(-(t - st7) * 1.5) : 0); });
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
const SH = [...K.introShots([420, 1130, 1.22], [410, 1290, 1.6], LOCK),
  [PT.sw, [2260, 980, .92], [2260, 975, .95]],
  [AT.c2 + 4.0, [2285, 1000, 1.06], [2290, 995, 1.09]],
  [AT.c3, [560, 1000, .95], [560, 990, 1.0]],
  [AT.g2 - .1, [300, 1350, 2.0], [300, 1350, 2.06]],
  [AT.c4, [-150, 1050, .9], [520, 990, 1.0]],
  [KIN1 + .1, [520, 990, 1.0], [520, 980, 1.05]],
  [AT.c5, [2260, 980, .95]], [TURN0, [2260, 980, .95], [2150, 980, .95]],
  [AT.g3, [260, 1100, 2.1], [260, 1100, 2.16]],
  [AT.c6, [540, 1000, 1.0], [540, 990, 1.03]],
  [AT.g4 - .1, [260, 1100, 2.1], [260, 1100, 2.16]],
  [AT.c7, [CX, 950, .95], [CX, 940, .98]],
  [AT.g5 - .05, [CX - 70, 1280, 2.2], [CX - 70, 1280, 2.25]],
  [AT.c8 - .4, [380, 1040, 1.35], [380, 1040, 1.42]]];
K.shake(WRONG + .05, .45, 18); K.shake(AT.g5 + .05, .4, 14);

function render(t) {
  push(); K.camera(t, SH);
  const w = where(t);
  if (w === 'hall') {
    hallway(t);
    K.CUBE(190, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35), lift = back(seg(q12(t), .25, .6), 1.6);
    K.GUY(400, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [.9, .2] : [.5, -.4],
      armR: [lerp(96, 150, lift) - sc * 60, lerp(-250, -520, lift) + sc * 150], key: lerp(2.6, 3.4, lift) });
    K.portalAt(LOCK[0], LOCK[1], t, 120);
  } else if (w === 'B') {
    const s = stB(t); sectionB(t, s);
    const talkC = K.talking('CUBE', t);
    K.CUBE(BX - 560 - s.shift, BOLT, .42, 1, t, { mood: talkC ? 'explain' : 'deadpan', device: 1, look: [.7, -.6], point: t > AT.c2 + 1 && t < END.c2 ? -.9 : null });
    K.GUY(BX - 455 - s.shift, BOLT, .42, 1, t, { mood: t > TURN0 && t < TURN1 + 1 ? 'happy' : 'curious', look: [.6, -.7] });
  } else if (w === 'A') {
    const s = stA(t); sectionA(t, s);
    const onKey = s.kx > -1500, cy = onKey ? KT : 1600, cx = onKey ? 140 + s.kx : 200, gx = onKey ? 300 + s.kx : 330;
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
    if (t >= AT.c7 + 3) K.tag('‎10 × 10 × 10 × 10 × 10', CX, 225, { size: 52, bg: '#ffffff', fill: INK });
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
