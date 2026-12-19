// בלמים ו-ABS: "ABS תמיד מקצר את מרחק הבלימה". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, dot, seg, eo, eio, lerp, clamp, hash, TAU, q12, AT, END, PT } = K;
K.init(); await K.load();
const WD = {};
await Promise.all(K.LINES.map(async l => { try { WD[l.id] = await (await fetch(`voice/${l.id}.words.json`)).json(); } catch { WD[l.id] = []; } }));
const wt = (id, w, d = 0) => { const a = (WD[id] || []).find(x => x.w.replace(/[^\u05d0-\u05ea]/g, '').includes(w)); return AT[id] + (a ? a.t0 : d); };
const env = (t, a, b, fi, fo) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));
function lerpCol(a, b, k) { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k, 0, 1))).toString(16).padStart(2, '0')).join(''); }
const C = { sky: ['#4fa3e0', '#6cb6ea', '#8ccaf2'], bld: ['#d9643c', '#e8b23a', '#2f8f8a', '#b8483e'], win: '#24506e', winH: '#7cc4ec',
  asphalt: '#2f3239', asphaltS: '#24272d', walk: '#c8bfae', walkS: '#a99f8c', curb: '#9a9286',
  bg: '#27324a', steel: '#c3cad2', steelS: '#959ea8', alu: '#cfd5db', aluS: '#a3abb4', fluid: '#e0a020', fluidS: '#b87d0c', caliper: '#d23a2a', caliperS: '#9c2a1f',
  disc: '#a5acb4', discS: '#7f878f', pad: '#5a4a3c', rubber: '#26262b', green: '#3fbf4a', red: '#e0352a', gravel: ['#b9aa92', '#9b8c75', '#d2c4aa', '#857661'] };

// ───────── מכונית מפורטת בצד (פונה ימינה; flip=-1 שמאלה). מקור באמצע בין הגלגלים על הקרקע. ─────────
// יחידות ב-s=1: אורך ~900, גובה ~350, גלגל R 88. ליד הבחור (s .9, ~670) מתאימה s≈1.8.
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }
function carWheel(x, y, R, a, cal = '#d23a2a') {
  shape(ell(x, y, R, R, 44), { fill: '#26262b', lw: 7, shade: () => { fillOnly(ell(x + R * .12, y + R * .14, R * .92, R * .92, 36), '#17171b', { boil: .2 }); } });
  for (let k = 0; k < 30; k++) { const b = a + k * TAU / 30; shape([[x + Math.cos(b - .05) * R * .9, y + Math.sin(b - .05) * R * .9], [x + Math.cos(b - .05) * R * 1.0, y + Math.sin(b - .05) * R * 1.0], [x + Math.cos(b + .05) * R * 1.0, y + Math.sin(b + .05) * R * 1.0], [x + Math.cos(b + .05) * R * .9, y + Math.sin(b + .05) * R * .9]], { fill: '#34343a', lw: 2 }); }
  stroke(K.arc(x, y, R * .8, R * .8, -2.6, -1.2, 16), 3, { line: '#55555c', boil: 0 });
  shape(ell(x, y, R * .7, R * .7, 40), { fill: '#d5dade', lw: 6 });
  fillOnly(ell(x, y, R * .62, R * .62, 36), '#1d1d22', { boil: 0 });
  // דיסק בלם וצבת מאחורי החישורים
  shape(ell(x, y, R * .5, R * .5, 30), { fill: '#9da4ac', lw: 4, shade: () => fillOnly(ell(x, y, R * .26, R * .26, 20), '#7b828a', { boil: 0 }) });
  push(); translate(x, y); rotate(-2.3); shape(rr(R * .3, -R * .16, R * .26, R * .32, 6), { fill: cal, lw: 4 }); pop();
  for (let k = 0; k < 5; k++) { const b = a + k * TAU / 5; for (const d of [-.13, .13]) shape(K.noodle([x + Math.cos(b) * R * .14, y + Math.sin(b) * R * .14], [x + Math.cos(b + d) * R * .62, y + Math.sin(b + d) * R * .62], 0, R * .11, R * .08), { fill: '#e3e7ea', lw: 3.5 }); }
  stroke(K.arc(x, y, R * .64, R * .64, -2.4, -1.4, 12), 3, { line: '#ffffff', boil: 0 });
  shape(ell(x, y, R * .17, R * .17, 18), { fill: '#c2c8ce', lw: 4 });
  for (let k = 0; k < 5; k++) { const b = a + k * TAU / 5 + TAU / 10; dot(x + Math.cos(b) * R * .1, y + Math.sin(b) * R * .1, 2.6, '#5d636b'); }
  dot(x - R * .05, y - R * .05, 3, '#ffffff');
}
function carSide(x, y, s, { flip = 1, col = '#d8302a', colS = '#a51f1b', colH = '#ff8a72', wa = 0, lights = 0, ev = false } = {}) {
  push(); translate(x, y); scale(s * flip, s);
  fillOnly(ell(0, -4, 500, 22, 30), 'rgba(20,14,30,.35)', { boil: 0 });
  // קשתות גלגלים (בטנה שחורה)
  for (const wx of [-265, 265]) fillOnly(ell(wx, -84, 112, 106, 30), '#121216', { boil: 0 });
  const body = [[-432, -78], [-446, -150], [-428, -212], [-322, -244], [-206, -340], [96, -348], [226, -254], [404, -228], [456, -186], [464, -104], [446, -72], [382, -66], [376, -100], [338, -170], [192, -170], [152, -100], [146, -66], [-148, -66], [-154, -100], [-194, -170], [-336, -170], [-378, -100], [-384, -66]];
  shape(body, { fill: col, lw: 7, shade: () => {
    fillOnly(rect(-470, -132, 950, 80), colS, { boil: 0 });                                              // צל תחתון
    fillOnly([[-420, -236], [220, -246], [404, -224], [404, -214], [220, -234], [-420, -224]], colH, { boil: 0 });   // קו כתף מואר
    for (const ox of [-120, 70]) fillOnly([[ox, -230], [ox + 40, -230], [ox - 20, -110], [ox - 60, -110]], '#ffffff', { boil: 0, alpha: .28 });   // השתקפות
    fillOnly([[330, -224], [430, -200], [440, -190], [330, -212]], colH, { boil: 0 });
  } });
  // שמשות: מסגרת כרום, עמוד שחור, ראשי מושבים, השתקפויות
  shape([[-318, -240], [-200, -332], [92, -340], [208, -248]], { fill: '#dfe4e8', lw: 5 });
  shape([[-300, -244], [-196, -324], [86, -330], [188, -252]], { fill: '#2b3f52', lw: 4, shade: () => {
    for (const hx of [-40, 120]) fillOnly(rr(hx - 26, -300, 52, 60, 18), '#1b2836', { boil: 0 });
    fillOnly([[-170, -330], [-130, -330], [-210, -244], [-250, -244]], '#9cc4de', { boil: 0, alpha: .8 });
    fillOnly([[10, -332], [34, -332], [-40, -248], [-64, -248]], '#9cc4de', { boil: 0, alpha: .7 });
  } });
  shape([[-64, -334], [-44, -334], [-50, -248], [-72, -248]], { fill: '#18181c', lw: 4 });
  // תפרי דלתות, ידיות כרום, מראה
  stroke([[-58, -246], [-66, -74]], 4); stroke([[200, -250], [186, -78]], 4); stroke([[-306, -236], [-318, -96]], 4, { boil: .2 });
  for (const hx of [-170, 84]) shape(rr(hx, -218, 56, 14, 7), { fill: '#e3e7ea', lw: 3.5, shade: () => fillOnly(rect(hx, -212, 56, 8), '#9aa1a9', { boil: 0 }) });
  shape([[206, -256], [248, -282], [262, -262], [252, -240], [212, -240]], { fill: col, lw: 5, shade: () => fillOnly(rect(206, -252, 60, 14), colS, { boil: 0 }) });
  shape(rr(204, -246, 22, 14, 4), { fill: '#18181c', lw: 3 });
  // סף שחור, פגושים, גריל ותאורה
  shape([[-150, -76], [148, -76], [148, -60], [-150, -60]], { fill: '#1c1c21', lw: 4 });
  shape([[400, -112], [462, -112], [466, -80], [446, -70], [400, -70]], { fill: '#1c1c21', lw: 4, shade: () => { for (let k = 0; k < 3; k++) stroke([[408, -104 + k * 11], [458, -104 + k * 11]], 2.5, { line: '#3a3a42', boil: 0 }); } });
  shape(ell(424, -128, 12, 8, 12), { fill: '#f7f4e2', lw: 3 });
  shape([[404, -222], [452, -190], [446, -170], [398, -190]], { fill: '#e8ecef', lw: 4 });
  shape([[410, -214], [446, -188], [442, -178], [404, -196]], { fill: '#fff8d8', lw: 3, shade: () => fillOnly([[414, -210], [430, -200], [428, -196], [412, -205]], '#ffffff', { boil: 0 }) });
  if (lights > 0) glowAt(450, -190, 120, '#fff6c8', .5 * lights);
  shape([[-444, -200], [-418, -226], [-404, -222], [-404, -196], [-434, -178]], { fill: '#b8231c', lw: 4, shade: () => fillOnly([[-430, -200], [-410, -218], [-406, -210], [-426, -194]], '#ff6a4a', { boil: 0 }) });
  shape(rr(-444, -126, 22, 30, 4), { fill: '#d0442e', lw: 3 });
  shape([[-446, -118], [-390, -118], [-386, -72], [-432, -74]], { fill: '#1c1c21', lw: 4 });
  // פתח דלק / טעינה, אנטנה
  shape(rr(-376, -218, 44, 34, 8), { fill: col, lw: 4, shade: () => { if (ev) dot(-354, -201, 5, '#62e06a'); } });
  shape([[-170, -340], [-150, -362], [-130, -342]], { fill: '#18181c', lw: 4 });
  for (const wx of [-265, 265]) carWheel(wx, -90, 90, wa);
  pop();
}


// ───────── הרחוב עם מעבר חצייה ורמזור ─────────
function street(t) {
  K.screenRect(C.sky[2]); K.bands(C.sky, -900, 700);
  for (let k = 0; k < 3; k++) { const cx = ((k * 470 + t * 14) % 1600) - 300, cy = 260 + k * 90; shape(spline([[cx - 90, cy], [cx - 50, cy - 50], [cx + 20, cy - 60], [cx + 90, cy - 20], [cx + 70, cy + 20], [cx - 80, cy + 20]]), { fill: '#ffffff', lw: 5 }); }
  const B = [[-300, 520, 300], [20, 420, 280], [320, 560, 260], [600, 380, 300], [920, 500, 320], [1240, 440, 300]];
  B.forEach(([x, top, w], i) => { shape(rect(x, top, w - 10, 1110 - top), { fill: C.bld[i % 4], lw: 7, shade: () => fillOnly(rect(x + w - 60, top, 60, 1110 - top), 'rgba(0,0,0,.08)', { boil: .3 }) });
    for (let yy = top + 50; yy < 880; yy += 120) for (let xx = x + 30; xx < x + w - 70; xx += 85) shape(rr(xx, yy, 52, 70, 6), { fill: C.win, lw: 4, shade: () => fillOnly(rect(xx, yy, 18, 70), C.winH, { boil: .3 }) }); });
  for (const [x, w, c] of [[30, 260, '#2f8fd8'], [330, 240, '#e8b23a'], [610, 280, '#2f9a5a']]) {
    shape(rr(x + 40, 960, 90, 150, 6), { fill: '#5a3c28', lw: 5, shade: () => { fillOnly(rect(x + 48, 970, 74, 60), '#9fd0ec', { boil: 0 }); dot(x + 116, 1040, 5, '#e3c060'); } });
    shape(rr(x + 150, 980, w - 180, 100, 6), { fill: '#bfe3f5', lw: 5, shade: () => fillOnly([[x + 170, 980], [x + 200, 980], [x + 170, 1080], [x + 150, 1080]], '#ffffff', { boil: 0, alpha: .6 }) });
    shape([[x + 20, 900], [x + w - 10, 900], [x + w + 10, 950], [x, 950]], { fill: c, lw: 6, shade: () => { for (let k = 0; k < 8; k++) fillOnly(rect(x + 10 + k * (w / 8), 900, w / 16, 50), '#ffffff', { boil: 0, alpha: .5 }); } }); }
  fillOnly(rect(-800, 1110, 2800, 60), C.walk, { boil: 0 }); stroke([[-800, 1110], [2000, 1110]], 6); stroke([[-800, 1170], [2000, 1170]], 6);
  fillOnly(rect(-800, 1170, 2800, 280), C.asphalt, { boil: 0 });
  for (let x = 0; x < 260; x += 60) fillOnly([[x, 1176], [x + 34, 1176], [x + 4, 1444], [x - 30, 1444]], '#f2efe2', { boil: 0 });   // מעבר חצייה
  for (let x = 400; x < 2000; x += 220) fillOnly(rect(x, 1296, 120, 14), '#e8e4d6', { boil: .3 });
  shape(rect(-800, 1440, 2800, 34), { fill: C.curb, lw: 6 });
  fillOnly(rect(-800, 1474, 2800, 900), C.walk, { boil: 0 });
  for (let x = -800; x < 2000; x += 160) stroke([[x, 1474], [x - 60, 2300]], 4, { line: C.walkS, boil: .3 });
  for (const y of [1600, 1780]) stroke([[-800, y], [2000, y]], 4, { line: C.walkS, boil: .3 });
  // רמזור: אדום דולק
  shape(rect(150, 760, 18, 360), { fill: '#3a3f47', lw: 5 });
  shape(rr(120, 600, 78, 180, 14), { fill: '#24272d', lw: 6 });
  for (const [y, c, on] of [[634, '#e0352a', 1], [690, '#f0b030', 0], [746, '#3fbf4a', 0]]) { shape(ell(159, y, 22, 22, 20), { fill: on ? c : lerpCol(c, '#24272d', .7), lw: 4 }); if (on) glowAt(159, y, 70, '#ff8a70', .6); }
}

// ───────── בפנים: דוושה, משאבה ראשית, יחידת ABS, גלגל ─────────
const WC = [640, 1180], WR = 220, ROAD = 1400, DR = 150;
const T_PRESS = wt('c2', 'לחיצה'), T_ARRIVE = wt('c2', 'מגיע'), T_CLAMP = wt('c3', 'נצמדות'), T_HEAT = wt('c3', 'לחום'), T_LOCK = wt('c4', 'ננעל'), T_SLIDE = wt('c4', 'מחליק'), T_NOSTEER = wt('c4', 'לנווט'),
  T_ABS = wt('c5', 'עוזר'), T_SENS = wt('c5', 'חיישן'), T_REL = wt('c5', 'משחררת'), T_GRAV = wt('c6', 'חצץ'), T_LONG = wt('c6', 'מתארכת'), T_TURN = wt('c6', 'לפנות');
const absOn = t => (t >= T_REL - .3 && t < AT.g3) || (t >= AT.c6 && t < AT.g4 + .4);
const pulse = t => absOn(t) ? (Math.floor(t * 12) % 2) : 0;
function pressure(t) {
  if (t < T_PRESS) return 0;
  if (t < AT.c4) return .55 * eo(seg(t, T_PRESS, T_PRESS + .6));
  if (t < T_REL - .3) return lerp(.55, 1, eo(seg(t, AT.c4, T_LOCK)));
  if (t < AT.g3) return pulse(t) ? .35 : .9;
  if (t < AT.c6) return 0;
  if (t < AT.g4 + .4) return pulse(t) ? .35 : .9;
  return 0;
}
function speed(t) {
  if (t < T_CLAMP) return 1;
  if (t < AT.c4) return lerp(1, .75, seg(t, T_CLAMP, AT.c4));
  if (t < AT.g3) return lerp(.75, .2, seg(t, AT.c4, AT.g3));
  if (t < AT.c6) return lerp(.2, .8, seg(t, AT.g3, AT.c6));
  return lerp(.8, 0, eio(seg(t, AT.c6, T_TURN + .4)));
}
const locked = t => t >= T_LOCK && t < T_REL - .3;
const wheelW = t => locked(t) ? 0 : speed(t) * (absOn(t) ? (pulse(t) ? 1 : .55) : 1);
const N = Math.ceil(K.DUR * 48) + 4, AW = [0], AR = [0];
for (let i = 1; i < N; i++) { const t = i / 48; AW.push(AW[i - 1] + wheelW(t) * 4.5 / 48); AR.push(AR[i - 1] + speed(t) * 900 / 48); }
const at = (A, t) => A[clamp(Math.round(t * 48), 0, N - 1)];
const heat = t => t < T_CLAMP ? 0 : Math.min(.9, seg(t, T_CLAMP, T_HEAT + 1) * .6 + seg(t, T_LOCK, T_LOCK + 2) * .3) * (1 - .7 * seg(t, AT.c7, K.DUR));
const gravel = t => env(t, T_GRAV - .3, AT.g4 + 1, .5, .6);

function backdrop(t) {
  K.screenRect(C.bg);
  for (let x = -800; x < 2000; x += 90) stroke([[x, -600], [x, ROAD]], 2, { line: '#33405c', boil: 0 });
  // הקיר הפנימי של בית הגלגל וקצה הרצפה
  shape(rect(-800, 470, 2800, 50), { fill: '#8d959e', lw: 7, shade: () => { for (let x = -800; x < 2000; x += 40) stroke([[x, 470], [x + 40, 520]], 3, { line: '#6f767e', boil: 0 }); } });
  fillOnly(rect(-800, ROAD, 2800, 900), C.asphalt, { boil: 0 }); stroke([[-800, ROAD], [2000, ROAD]], 7);
  const off = at(AR, t) % 260; for (let x = -800; x < 2200; x += 260) fillOnly(rect(x - off, ROAD + 50, 130, 16), '#f2efe2', { boil: 0 });
  const g = gravel(t); if (g > 0) for (let k = 0; k < 90; k++) { const x = ((hash(k) * 2600 - at(AR, t)) % 2600 + 2600) % 2600 - 800, y = ROAD + 4 + hash(k * 3) * 26; shape(ell(x, y - 6, 12 + hash(k * 5) * 8, 8 + hash(k * 7) * 5, 10), { fill: C.gravel[k % 4], lw: 3, alpha: g }); }
}
function pedal(t) {
  const p = pressure(t) + (absOn(t) ? Math.sin(t * 75) * .04 : 0), a = .28 * p;
  // מאגר נוזל בלמים שקוף ומשאבה ראשית
  shape(rr(300, 556, 90, 70, 10), { fill: '#eef4f6', lw: 5, alpha: .9, shade: () => { fillOnly(rect(300, 586, 90, 40), C.fluid, { boil: 0, alpha: .85 }); fillOnly(rect(308, 562, 10, 56), '#ffffff', { boil: 0, alpha: .7 }); } });
  shape(rr(320, 540, 50, 18, 6), { fill: '#24272d', lw: 4 });
  shape(rr(230, 624, 220, 56, 14), { fill: C.alu, lw: 7, shade: () => { fillOnly(rect(230, 660, 220, 20), C.aluS, { boil: 0 }); fillOnly(rect(240, 630, 200, 8), '#ffffff', { boil: 0, alpha: .6 }); } });
  const px = 262 + 90 * p;
  fillOnly(rect(px + 20, 634, 446 - px - 20, 36), C.fluid, { boil: 0 });
  shape(rr(px, 632, 22, 40, 4), { fill: '#5d636b', lw: 4 });
  // מוט הדחיפה והדוושה
  push(); translate(170, 560); rotate(-a);
  shape(K.noodle([0, 0], [10, 330], 20, 26, 22), { fill: '#3a3f47', lw: 6 });
  shape(rr(-50, 320, 110, 40, 10), { fill: '#24272d', lw: 6, shade: () => { for (let k = 0; k < 4; k++) stroke([[-40, 330 + k * 8], [50, 330 + k * 8]], 2, { line: '#4a4f58', boil: 0 }); } });
  pop();
  const arm = [170 + Math.sin(a) * 90, 560 + Math.cos(a) * 90];
  K.tube([arm, [px, 652]], 10, '#8b929d');
  dot(170, 560, 12, '#8b929d');
}
function absUnit(t) {
  const on = absOn(t) || (t >= T_ABS && t < T_REL), blink = on && Math.floor(t * 12) % 2;
  shape(rr(510, 580, 150, 120, 14), { fill: C.alu, lw: 7, shade: () => { fillOnly(rect(610, 580, 50, 120), C.aluS, { boil: 0 }); for (let k = 0; k < 3; k++) shape(ell(540 + k * 32, 620, 11, 11, 14), { fill: pulse(t) && k === 1 ? '#ffd84a' : '#7d858f', lw: 3 }); } });
  shape(rr(520, 650, 60, 36, 8), { fill: '#24272d', lw: 5 });
  shape(rr(540, 540, 70, 44, 10), { fill: '#3a3f47', lw: 5, shade: () => { for (let k = 0; k < 4; k++) stroke([[548 + k * 16, 548], [548 + k * 16, 578]], 3, { line: '#2a2e35', boil: 0 }); } });
  shape(ell(640, 668, 9, 9, 12), { fill: blink ? C.green : '#3a5040', lw: 3 }); if (blink) glowAt(640, 668, 40, '#9dffa0', .6);
}
function brakeLine(t) {
  const p = pressure(t), L = K.path([[446, 652], [510, 652], [585, 700], [585, 900], [600, 990], [WC[0] - 10, WC[1] - DR - 10]]);
  K.tube(L.pts.slice(0, 2), 12, '#9aa1a9'); K.tube(L.pts.slice(2), 12, '#9aa1a9');
  const flow = t < T_PRESS ? 0 : 1;
  for (let k = 0; k < 16; k++) { const u = clamp(((k / 16 + (absOn(t) ? Math.sin(t * 75) * .015 : t * .05 * flow)) % 1 + 1) % 1, 0, .999), [x, y] = L.at(u); if (u > .2 && u < .3) continue; dot(x, y, 5, lerpCol('#7a5a20', C.fluid, .3 + p)); }
}
function wheel(t) {
  const [x, y] = WC, a = at(AW, t), p = pressure(t), h = heat(t);
  shape(ell(x, y, WR, WR, 64), { fill: C.rubber, lw: 8, shade: () => fillOnly(ell(x + 16, y + 16, WR * .92, WR * .92, 48), '#17171b', { boil: 0 }) });
  for (let k = 0; k < 34; k++) { const b = a + k * TAU / 34; shape([[x + Math.cos(b - .04) * WR * .88, y + Math.sin(b - .04) * WR * .88], [x + Math.cos(b - .04) * WR, y + Math.sin(b - .04) * WR], [x + Math.cos(b + .04) * WR, y + Math.sin(b + .04) * WR], [x + Math.cos(b + .04) * WR * .88, y + Math.sin(b + .04) * WR * .88]], { fill: '#34343a', lw: 2 }); }
  stroke(K.arc(x, y, WR * .8, WR * .8, -2.6, -1.2, 18), 3, { line: '#55555c', boil: 0 });
  shape(ell(x, y, WR * .74, WR * .74, 50), { fill: '#3a3d44', lw: 5 });
  // דיסק מחורץ ומחורר: מתלהט
  const dc = lerpCol(C.disc, '#ff7a2a', h);
  shape(ell(x, y, DR, DR, 48), { fill: dc, lw: 6, shade: () => { fillOnly(ell(x, y, DR * .55, DR * .55, 36), lerpCol(C.discS, '#c85a20', h * .6), { boil: 0 }); stroke(K.arc(x, y, DR * .9, DR * .9, -2.5, -1.4, 16), 4, { line: '#ffffff', boil: 0 }); } });
  for (let k = 0; k < 6; k++) { const b = a + k * TAU / 6; stroke([[x + Math.cos(b) * DR * .62, y + Math.sin(b) * DR * .62], [x + Math.cos(b + .35) * DR * .92, y + Math.sin(b + .35) * DR * .92]], 4, { line: '#6f777f', boil: 0 }); }
  for (let k = 0; k < 12; k++) { const b = a + k * TAU / 12 + .2; dot(x + Math.cos(b) * DR * .76, y + Math.sin(b) * DR * .76, 5, '#5d636b'); }
  // טבעת חיישן עם שיניים ורכזת
  const tr = 70; const teeth = []; for (let i = 0; i < 24; i++) { const b = a + i * TAU / 24; teeth.push([x + Math.cos(b - .06) * tr, y + Math.sin(b - .06) * tr], [x + Math.cos(b - .06) * (tr + 10), y + Math.sin(b - .06) * (tr + 10)], [x + Math.cos(b + .06) * (tr + 10), y + Math.sin(b + .06) * (tr + 10)], [x + Math.cos(b + .06) * tr, y + Math.sin(b + .06) * tr], [x + Math.cos(b + .13) * tr, y + Math.sin(b + .13) * tr]); }
  shape(teeth, { fill: '#7d858f', lw: 4 });
  shape(ell(x, y, 58, 58, 30), { fill: C.steel, lw: 5 });
  for (let k = 0; k < 5; k++) { const b = a + k * TAU / 5; shape(ell(x + Math.cos(b) * 34, y + Math.sin(b) * 34, 8, 8, 10), { fill: '#e3e7ea', lw: 3 }); }
  dot(x - 10, y - 10, 5, '#ffffff');
  // חיישן ABS וחוט אל היחידה
  const sx = x + Math.cos(-2.5) * (tr + 30), sy = y + Math.sin(-2.5) * (tr + 30), sOn = (t >= T_SENS && t < T_SENS + 2.5) || absOn(t);
  stroke(spline([[sx - 10, sy - 10], [500, 980], [470, 800], [520, 690]], false, 8), 5, { line: '#1b1b20' });
  push(); translate(sx, sy); rotate(-2.5 + Math.PI / 2); shape(rr(-12, -34, 24, 44, 6), { fill: '#2a2e35', lw: 5 }); shape(rr(-8, 6, 16, 10, 3), { fill: sOn && Math.floor(t * 12) % 2 ? '#ffd84a' : '#8b929d', lw: 3 }); pop();
  if (sOn) glowAt(sx, sy, 50, '#fff2a0', .5);
  // צבת למעלה, רפידות לוחצות
  const gap = lerp(16, 2, clamp(p * 1.4, 0, 1));
  push(); translate(x, y - DR + 20);
  shape(rr(-80, -58, 160, 66, 22), { fill: C.caliper, lw: 7, shade: () => { fillOnly(rect(-80, -20, 160, 28), C.caliperS, { boil: 0 }); fillOnly(rect(-60, -50, 90, 8), '#ff8a76', { boil: 0 }); } });
  shape(rr(-66, 6 - gap * .3, 132, 12, 4), { fill: C.pad, lw: 4 });
  for (const sx2 of [-62, 62]) { dot(sx2, -48, 6, '#7a1c18'); dot(sx2 - 2, -50, 2.4, '#ffffff'); }
  pop();
  if (h > .25) { for (let k = 0; k < 4; k++) K.heatWave(x - 90 + k * 60, y - DR - 40, 110 * h, t + k * .9, { col: '#ff8a3a' });
    if (wheelW(t) > .1 && p > .3) for (let k = 0; k < 6; k++) { const ph = (t * 2.4 + k / 6) % 1; dot(x + 80 + ph * 90, y - DR + 20 - ph * 60 + Math.sin(k * 3) * 20, 7 * (1 - ph), '#ffb340'); } }
  // החלקה: סימני צמיג ועשן
  if (locked(t)) { const k = seg(t, T_LOCK, T_LOCK + 2.5); fillOnly(rect(x - 40 - 600 * k, ROAD - 2, 600 * k + 40, 14), '#141418', { boil: 0 });
    for (let i = 0; i < 5; i++) { const ph = (t * 1.4 + i / 5) % 1; shape(ell(x - 60 - ph * 160, ROAD - 20 - ph * 120, 24 + ph * 40, 18 + ph * 30, 16), { fill: '#e8eaee', lw: 4, alpha: 1 - ph }); } }
  if (gravel(t) > .3 && wheelW(t) > .05) for (let i = 0; i < 5; i++) { const ph = (t * 2 + i / 5) % 1; dot(x - 120 - ph * 120, ROAD - 10 - Math.sin(ph * 3) * 60, 7, C.gravel[i % 4]); }
}
// לוח היגוי: הגה אמיתי וחץ פנייה
function steerPanel(t) {
  const on = env(t, T_SLIDE, AT.c7 - .3, .3, .3); if (on <= 0) return;
  const ok = !locked(t), x = 860, y = 760, s = eo(Math.min(1, on));
  push(); translate(x, y); scale(s); translate(-x, -y);
  shape(rr(x - 100, y - 110, 200, 220, 26), { fill: '#f6f4ee', lw: 6 });
  const turn = ok ? Math.sin(t * 2.2) * .5 : Math.sin(t * 14) * .05;
  push(); translate(x, y - 20); rotate(turn);
  shape(ell(0, 0, 64, 64, 40), { fill: '#24272d', lw: 6 }); fillOnly(ell(0, 0, 50, 50, 36), '#f6f4ee', { boil: 0 });
  stroke(K.arc(0, 0, 57, 57, -2.6, -1.4, 14), 3, { line: '#5a5f68', boil: 0 });
  for (const b of [Math.PI / 2, Math.PI * 1.1, -.1]) shape(K.noodle([0, 0], [Math.cos(b) * 52, Math.sin(b) * 52], 0, 18, 14), { fill: '#3a3f47', lw: 4 });
  shape(ell(0, 0, 20, 20, 18), { fill: '#3a3f47', lw: 4, shade: () => dot(-5, -5, 4, '#9aa1a9') }); pop();
  if (ok) { const pts = []; for (let j = 0; j <= 10; j++) pts.push([x - 50 + j * 10, y + 70 - Math.pow(j / 10, 2) * 26]); K.tube(pts, 10, C.green); shape([[x + 52, y + 32], [x + 74, y + 48], [x + 48, y + 58]], { fill: C.green, lw: 4 }); }
  else { stroke([[x - 40, y + 50], [x + 40, y + 90]], 12, { line: C.red }); stroke([[x + 40, y + 50], [x - 40, y + 90]], 12, { line: C.red }); }
  pop();
}
// דגל עצירה על הכביש: מתרחק מעט על חצץ
function stopFlag(t) {
  const on = env(t, AT.c6, AT.g4 + .4, .4, .4); if (on <= 0) return;
  const x = 960 + 70 * eo(seg(t, T_LONG, T_LONG + .8)), y = ROAD;
  shape(rect(x - 5, y - 190, 10, 190), { fill: '#e3e7ea', lw: 4 });
  shape([[x + 5, y - 190], [x + 85, y - 165], [x + 5, y - 140]], { fill: C.red, lw: 5 });
  if (t > T_LONG) { const pts = [[960, y - 214], [x, y - 214]]; stroke(pts, 6, { line: '#ffd84a' }); }
}

// ───────── מצלמה ─────────
const WIDE = [530, 860, 1.0], GUYC = [365, 1130, 1.9];
const SH = [...K.introShots([580, 1120, 1.02], [460, 1150, 1.3], [673, 1290]),
  [PT.sw, WIDE, [530, 860, 1.03]],
  [AT.c2 + .2, [510, 860, 1.1], [510, 860, 1.14]],
  [AT.c3, [530, 880, 1.12], [530, 880, 1.16]],
  [AT.g2 - .1, GUYC, [365, 1128, 1.96]],
  [AT.c4, [540, 870, 1.08], [540, 870, 1.13]],
  [AT.c5, [520, 860, 1.04], [520, 860, 1.1]],
  [AT.g3 - .1, GUYC, [365, 1128, 1.96]],
  [AT.c6, [560, 870, 1.06], [560, 870, 1.1]],
  [AT.g4 - .1, GUYC, [365, 1128, 2.0]],
  [AT.c7 - .6, [530, 870, .98], [530, 860, 1.02]]];
K.shake(T_LOCK, .5, 14);

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    street(t);
    carSide(1150, 1452, 1.8, { flip: -1, col: '#f2b52a', colS: '#c98d12', colH: '#ffe08a', lights: 1 });
    K.CUBE(330, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(490, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [.9, -.4] : [.6, -.3] });
    K.portalAt(673, 1290, t, 115);
  } else {
    backdrop(t);
    brakeLine(t); pedal(t); absUnit(t); wheel(t); stopFlag(t); steerPanel(t);
    const sc = t >= T_SLIDE && t < AT.c5, happy = t >= AT.g4 && t < AT.c7;
    K.CUBE(240, ROAD, .4, 1, t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [.7, -.5] });
    K.GUY(365, ROAD, .4, -1, t, { mood: sc ? 'surprised' : happy ? 'happy' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [-.6, -.6] });
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'rumble', dur: 3, v: .08 },
  { t: PT.sw + .3, type: 'rumble', dur: T_CLAMP - PT.sw, v: .15 },
  { t: T_PRESS, type: 'clack', v: .5 }, { t: T_ARRIVE, type: 'hiss', dur: .6, v: .15 },
  { t: T_CLAMP, type: 'thump', v: .5 }, { t: T_CLAMP + .1, type: 'hiss', dur: 3, v: .15 },
  { t: T_LOCK, type: 'sweep', dur: 3, f0: 1800, f1: 1500, v: .18 }, { t: T_LOCK, type: 'hiss', dur: 3, v: .3 },
  { t: T_REL - .3, type: 'rumble', dur: AT.g3 - T_REL, v: .25 },
  ...Array.from({ length: 18 }, (_, i) => ({ t: T_REL + i * .3, type: 'tick', v: .25 })),
  { t: T_GRAV, type: 'rumble', dur: 4, v: .3 },
  ...Array.from({ length: 16 }, (_, i) => ({ t: AT.c6 + .4 + i * .3, type: 'tick', v: .2 })),
  { t: T_TURN + .4, type: 'ding', m: 79, v: .3 },
]);
