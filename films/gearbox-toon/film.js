// תיבת הילוכים: "הילוך גבוה נותן יותר כוח". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, dot, seg, eo, eio, lerp, clamp, hash, TAU, q12, AT, END, PT } = K;
K.init(); await K.load();
const WD = {};
await Promise.all(K.LINES.map(async l => { try { WD[l.id] = await (await fetch(`voice/${l.id}.words.json`)).json(); } catch { WD[l.id] = []; } }));
const wt = (id, w, d = 0) => { const a = (WD[id] || []).find(x => x.w.replace(/[^\u05d0-\u05ea]/g, '').includes(w)); return AT[id] + (a ? a.t0 : d); };
const env = (t, a, b, fi, fo) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));
function lerpCol(a, b, k) { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k, 0, 1))).toString(16).padStart(2, '0')).join(''); }
const C = { sky: ['#3f95da', '#5aa8e4', '#86c4ee'], hill2: '#7cbf5a', road: '#30333a', grass: '#62b04c', grassS: '#4e9a3c',
  bg: '#28324a', case: '#c3cad2', caseS: '#9aa3ad', caseD: '#7d8691', oil: '#c98a1e', oilS: '#a86f12', steel: '#c9d0d7', steelS: '#98a1ab',
  low: '#e0a43a', lowS: '#b98221', high: '#4a9ad8', highS: '#2f78b4', engine: '#5f666f', engineS: '#474d55', force: '#e8402a' };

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


// ───────── הפתיחה: כביש בתחתית עלייה תלולה ─────────
function hillRoad(t) {
  K.screenRect(C.sky[2]); K.bands(C.sky, -900, 760);
  for (let k = 0; k < 3; k++) { const cx = ((k * 520 + t * 12) % 1700) - 300, cy = 220 + k * 110; shape(spline([[cx - 90, cy], [cx - 50, cy - 50], [cx + 20, cy - 60], [cx + 90, cy - 20], [cx + 70, cy + 20], [cx - 80, cy + 20]]), { fill: '#ffffff', lw: 5 }); }
  shape(spline([[-800, 1000], [-200, 820], [300, 900], [800, 700], [1400, 760], [2000, 700], [2000, 1200], [-800, 1200]]), { fill: C.hill2, lw: 6 });
  for (const [x, h] of [[-60, 150], [80, 200], [1000, 170]]) { shape(rect(x - 9, 1000 - h * .4, 18, h * .4), { fill: '#7a5638', lw: 5 }); shape(K.curls(x, 1000 - h * .55, h * .3, 8, 10, t * .3 + x), { fill: '#3f8a3a', lw: 5, shade: () => fillOnly(ell(x + 20, 1000 - h * .45, h * .2, h * .16, 16), '#2f7030', { boil: 0 }) }); }
  // הכביש מטפס על הגבעה ימינה, עם קו הפרדה ומעקה
  shape([[-800, 1180], [300, 1180], [1300, 560], [1500, 560], [1500, 640], [420, 1260], [-800, 1260]], { fill: C.road, lw: 7, shade: () => { for (let k = 0; k < 7; k++) { const u = k / 7, x = lerp(360, 1300, u), y = lerp(1214, 610, u); fillOnly([[x, y], [x + 60, y - 37], [x + 64, y - 30], [x + 4, y + 7]], '#f2efe2', { boil: 0 }); } } });
  for (let k = 0; k < 5; k++) { const u = .1 + k * .2, x = lerp(330, 1300, u), y = lerp(1170, 550, u); shape(rect(x - 6, y - 90, 12, 90), { fill: '#e8e4d6', lw: 4 }); fillOnly(rect(x - 6, y - 70, 12, 14), '#d8302a', { boil: 0 }); }
  // תמרור עלייה תלולה
  shape(rect(214, 880, 16, 300), { fill: '#7d8691', lw: 5 });
  shape([[222, 760], [304, 900], [140, 900]], { fill: '#ffffff', lw: 7 });
  stroke([[222, 774], [294, 894], [150, 894], [222, 774]], 12, { line: '#d8302a', boil: 0 });
  shape([[170, 884], [270, 842], [270, 884]], { fill: '#1b1422', lw: 3 });
  fillOnly(rect(-800, 1260, 2800, 1200), C.grass, { boil: 0 }); stroke([[-800, 1260], [420, 1260]], 6);
  for (let k = 0; k < 70; k++) { const x = hash(k) * 1900 - 500, y = 1300 + hash(k * 3) * 700; stroke([[x, y], [x - 6, y - 20]], 4, { line: C.grassS }); stroke([[x + 8, y], [x + 12, y - 18]], 4, { line: C.grassS }); }
  for (let k = 0; k < 8; k++) { const x = hash(k * 7) * 1000, y = 1320 + hash(k * 11) * 500; for (let j = 0; j < 5; j++) { const b = j * TAU / 5; dot(x + Math.cos(b) * 9, y + Math.sin(b) * 9, 7, '#ffffff'); } dot(x, y, 6, '#f0c030'); }
}

// ───────── בפנים: גלגלי שיניים ─────────
const IN = [330, 760], OUT = [570, 760], WHL = [790, 1240], WR = 175, ROAD = 1415, CL = 240;
const PAIRS = { low: { a: 60, b: 180, col: C.low, colS: C.lowS }, high: { a: 144, b: 96, col: C.high, colS: C.highS } };
const T_SMALL = wt('c2', 'קטן'), T_FORCE = wt('c2', 'בכוח'), T_CUT = wt('c5', 'מנתק'), T_TSLOW = wt('c6', 'לאט'), T_STALL = wt('c6', 'ויחנק'), T_DOWN = wt('c6', 'מורידים');
const gearSel = t => t < AT.g2 + .4 ? 0 : t < T_DOWN ? eio(seg(t, AT.g2 + .4, AT.g2 + 1.2)) : 1 - eio(seg(t, T_DOWN, T_DOWN + .7));
const clutch = t => Math.max(env(t, AT.g2 + .2, AT.g2 + 1.4, .2, .3), env(t, T_CUT - .1, T_CUT + 1.6, .25, .4), env(t, T_DOWN - .2, T_DOWN + .9, .2, .3));
const slope = t => env(t, AT.g3 + .2, AT.c7 - .4, .8, .8);
function engW(t) {
  if (t < AT.c2) return 3;
  if (t < AT.g2 + .4) return t < AT.c3 ? 5.5 : 7;
  if (t < AT.g3 + .2) return 3.4;
  if (t < T_DOWN) return t < T_TSLOW ? lerp(3.4, 1.2, seg(t, AT.g3 + .2, T_TSLOW + .4)) : t < T_STALL ? lerp(1.2, .5, seg(t, T_TSLOW, T_STALL)) : lerp(.5, 0, seg(t, T_STALL, T_STALL + .4));
  return lerp(0, 6.5, eo(seg(t, T_DOWN + .3, T_DOWN + 1.3)));
}
const ratio = k => lerp(PAIRS.low.a / PAIRS.low.b, PAIRS.high.a / PAIRS.high.b, k);
const wheelW = t => (clutch(t) > .5 ? 0 : engW(t)) * ratio(gearSel(t));
const N = Math.ceil(K.DUR * 48) + 4, AE = [0], AG = [0], AW = [0];
for (let i = 1; i < N; i++) { const t = i / 48, w = engW(t); AE.push(AE[i - 1] + w / 48); AG.push(AG[i - 1] + (clutch(t) > .5 ? 0 : w) / 48); AW.push(AW[i - 1] + wheelW(t) / 48); }
const at = (A, t) => A[clamp(Math.round(t * 48), 0, N - 1)];

function gear(x, y, r, n, a, col, colS, dark = 0) {
  const pts = [], m = TAU / n, ro = r + 9, ri = r - 9;
  for (let i = 0; i < n; i++) { const b = a + i * m; pts.push([x + Math.cos(b - m * .42) * ri, y + Math.sin(b - m * .42) * ri], [x + Math.cos(b - m * .2) * ro, y + Math.sin(b - m * .2) * ro], [x + Math.cos(b + m * .2) * ro, y + Math.sin(b + m * .2) * ro], [x + Math.cos(b + m * .42) * ri, y + Math.sin(b + m * .42) * ri]); }
  const c = lerpCol(col, '#3a4256', dark), cS = lerpCol(colS, '#2a3042', dark);
  shape(pts, { fill: c, lw: 6, shade: () => {
    fillOnly(ell(x + r * .1, y + r * .1, r * .92, r * .92, 40), cS, { boil: 0 });
    fillOnly(ell(x, y, r * .8, r * .8, 40), c, { boil: 0 });
    fillOnly(ell(x, y, r * .66, r * .66, 40), cS, { boil: 0 });
    fillOnly(ell(x - 3, y - 3, r * .62, r * .62, 40), c, { boil: 0 });
    if (r > 80) for (let k = 0; k < 5; k++) { const b = a + k * TAU / 5 + .3; fillOnly(ell(x + Math.cos(b) * r * .42, y + Math.sin(b) * r * .42, r * .12, r * .12, 18), '#2a3042', { boil: 0 }); }
    if (!dark) stroke(K.arc(x, y, r * .74, r * .74, -2.6, -1.3, 16), 4, { line: '#ffffff', boil: 0 });
  } });
  shape(ell(x, y, Math.min(32, r * .36), Math.min(32, r * .36), 22), { fill: C.steel, lw: 5 });
  for (let k = 0; k < 4; k++) { const b = a + k * TAU / 4; dot(x + Math.cos(b) * Math.min(20, r * .22), y + Math.sin(b) * Math.min(20, r * .22), 3.5, '#5d636b'); }
}
function pair(t, which, front) {
  const P = PAIRS[which], na = Math.round(P.a / 6), nb = Math.round(P.b / 6), g = at(AG, t), a1 = -g, a2 = g * (P.a / P.b) + Math.PI + Math.PI / nb;
  gear(IN[0], IN[1], P.a, na, a1, P.col, P.colS, front ? 0 : .62);
  gear(OUT[0], OUT[1], P.b, nb, a2, P.col, P.colS, front ? 0 : .62);
}
function casing() {
  K.screenRect(C.bg);
  for (let x = -800; x < 2000; x += 90) stroke([[x, -600], [x, 1420]], 2, { line: '#33405c', boil: 0 });
  shape(rr(160, 520, 650, 500, 40), { fill: C.case, lw: 8, shade: () => { fillOnly(rect(720, 500, 100, 540), C.caseS, { boil: 0 }); fillOnly(rect(180, 534, 560, 12), '#e6ebf0', { boil: 0 }); } });
  fillOnly(rr(186, 546, 598, 448, 28), '#38404d', { boil: 0 });
  for (let k = 0; k < 5; k++) stroke([[200, 600 + k * 80], [770, 600 + k * 80]], 2, { line: '#434c5b', boil: 0 });
  shape([[188, 930], [782, 930], [782, 990], [188, 990]], { fill: C.oil, lw: 0, line: null, alpha: .85 });
  stroke([[188, 930], [782, 930]], 4, { line: C.oilS }); stroke([[260, 942], [420, 942]], 3, { line: '#f2c66a', boil: 0 });
  for (const [x, y] of [[186, 548], [784, 548], [186, 992], [784, 992], [485, 534], [485, 1006]]) { dot(x, y, 9, C.caseD); dot(x - 3, y - 3, 3, '#ffffff'); }
  for (let k = 0; k < 6; k++) shape(rr(210 + k * 95, 1018, 50, 26, 6), { fill: C.caseS, lw: 4 });
}
function engineBlock(t) {
  const sh = engW(t) > .3 ? Math.sin(q12(t) * 40) * 2 : 0, stall = env(t, T_STALL, T_DOWN + .2, .1, .3);
  push(); translate(sh, 0);
  shape(rr(-80, 600, 200, 330, 22), { fill: C.engine, lw: 8, shade: () => { fillOnly(rect(70, 590, 50, 350), C.engineS, { boil: 0 }); for (let k = 0; k < 7; k++) fillOnly(rect(-70, 630 + k * 42, 160, 14), C.engineS, { boil: 0 }); } });
  shape(rr(-90, 560, 220, 50, 14), { fill: '#d8302a', lw: 6, shade: () => fillOnly(rect(-80, 568, 200, 10), '#ff7a66', { boil: 0 }) });
  for (let k = 0; k < 4; k++) { dot(-60 + k * 52, 585, 6, '#7a1c18'); }
  pop();
  const c = clutch(t), gap = 28 * c;
  K.tube([[120, IN[1]], [CL - 18 - gap / 2, IN[1]]], 26, C.steel, '#ffffff');
  K.tube([[CL + 18 + gap / 2, IN[1]], [IN[0], IN[1]]], 26, C.steel, '#ffffff');
  shape(rr(CL - 30 - gap / 2, IN[1] - 110, 24, 220, 8), { fill: '#9aa3ad', lw: 6, shade: () => { for (let k = 0; k < 6; k++) dot(CL - 18 - gap / 2, IN[1] - 90 + k * 36, 4, '#5d636b'); } });
  shape(rr(CL + 6 + gap / 2, IN[1] - 96, 22, 192, 8), { fill: '#8a6a4a', lw: 6, shade: () => fillOnly(rect(CL + 6 + gap / 2, IN[1] - 96, 8, 192), '#b08a62', { boil: 0 }) });
  const ae = at(AE, t); for (let k = 0; k < 3; k++) { const ph = ((ae * .25 + k / 3) % 1 + 1) % 1; dot(130 + ph * (CL - 160), IN[1] - 6, 5, '#5d636b'); }
  if (stall > 0) for (let k = 0; k < 4; k++) { const ph = (t * .9 + k / 4) % 1; shape(ell(20 + k * 20 + Math.sin(k * 4) * 20, 540 - ph * 160, (22 + ph * 30) * stall, (18 + ph * 24) * stall, 16), { fill: '#5b5f66', lw: 5, alpha: 1 - ph }); }
}
function dial(x, y, R, v, label, col) {
  shape(ell(x, y, R + 12, R + 12, 40), { fill: '#1f232b', lw: 7 });
  shape(ell(x, y, R, R, 40), { fill: '#f6f4ee', lw: 4 });
  for (let i = 0; i <= 8; i++) { const a = Math.PI * (.75 + i * 1.5 / 8); stroke([[x + Math.cos(a) * R * .74, y + Math.sin(a) * R * .74], [x + Math.cos(a) * R * .92, y + Math.sin(a) * R * .92]], i > 6 ? 5 : 4, { line: i > 6 ? '#d8302a' : INK, boil: 0 }); }
  const a = Math.PI * (.75 + 1.5 * clamp(v, 0, 1));
  stroke([[x, y], [x + Math.cos(a) * R * .8, y + Math.sin(a) * R * .8]], 6, { line: col }); dot(x, y, 9, INK);
  K.text(label, x, y + R * .5, { font: '800 24px Heebo', fill: INK });
}
function wheelAndRoad(t) {
  const sl = slope(t);
  push(); translate(WHL[0], ROAD); rotate(-.16 * sl); translate(-WHL[0], -ROAD);
  fillOnly(rect(-1200, ROAD, 3200, 1200), C.road, { boil: 0 }); stroke([[-1200, ROAD], [2000, ROAD]], 7);
  const off = (at(AW, t) * WR) % 240; for (let x = -1200; x < 2200; x += 240) fillOnly(rect(x - off, ROAD + 50, 120, 14), '#f2efe2', { boil: 0 });
  pop();
  K.tube([[OUT[0], OUT[1]], [OUT[0] + 60, OUT[1] + 120], [WHL[0], WHL[1]]], 24, C.steel, '#ffffff');
  carWheel(WHL[0], WHL[1], WR, at(AW, t));
  const f = (clutch(t) > .5 ? 0 : clamp(engW(t) / 3, 0, 1)) * lerp(1, .3, gearSel(t));
  if (t > AT.c2 + 1 && f > .05) { const L = 60 + 150 * f, w = 10 + 30 * f, x = WHL[0] - 30, yy = WHL[1] + WR - 24 - sl * 10;
    shape([[x, yy - w / 2], [x + L, yy - w / 2], [x + L, yy - w], [x + L + w * 1.4, yy], [x + L, yy + w], [x + L, yy + w / 2], [x, yy + w / 2]], { fill: C.force, lw: 5 }); }
}
function inside(t) {
  casing();
  wheelAndRoad(t);
  engineBlock(t);
  const k = gearSel(t);
  if (k < .5) { pair(t, 'high', false); pair(t, 'low', true); } else { pair(t, 'low', false); pair(t, 'high', true); }
  dial(890, 690, 66, engW(t) / 7.6, 'מנוע', '#d8302a');
  dial(890, 880, 66, wheelW(t) / 6, 'גלגלים', '#2f78b4');
  K.tag(k < .5 ? 'הילוך נמוך' : 'הילוך גבוה', 470, 1090, { size: 38, bg: k < .5 ? '#ffe2a8' : '#cfe6fb', fill: INK });
}

// ───────── מצלמה ─────────
const WIDE = [530, 840, 1.0], GUYC = [340, 1150, 1.9];
const SH = [...K.introShots([600, 1120, 1.02], [470, 1230, 1.3], [820, 1150]),
  [PT.sw, WIDE, [530, 840, 1.03]],
  [AT.c2 + .3, [500, 850, 1.12], [500, 850, 1.15]],
  [AT.c3, [530, 860, 1.08], [530, 860, 1.12]],
  [AT.g2 - .1, GUYC, [340, 1148, 1.96]],
  [AT.c4, WIDE, [535, 840, 1.06]],
  [AT.c5, [450, 850, 1.12], [452, 850, 1.15]],
  [AT.g3 - .1, GUYC, [340, 1148, 1.96]],
  [AT.c6, [530, 860, 1.04], [530, 860, 1.08]],
  [AT.g4 - .1, GUYC, [340, 1148, 2.0]],
  [AT.c7 - .6, [530, 845, .98], [530, 840, 1.02]]];
K.shake(T_STALL, .5, 16);

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    hillRoad(t);
    carSide(1150, 1250, 1.8, { flip: -1, col: '#2f9a5a', colS: '#20784a', colH: '#7ad69a' });
    K.CUBE(350, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(500, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [.9, -.4] : [.6, -.3] });
    K.portalAt(820, 1150, t, 110);
  } else {
    inside(t);
    const sc = t >= T_STALL - .1 && t < AT.g4 + .3, ok = t >= AT.g4 + .3 && t < AT.c7;
    K.CUBE(210, ROAD, .4, 1, t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [.7, -.5] });
    K.GUY(340, ROAD, .4, -1, t, { mood: sc ? 'surprised' : ok ? 'happy' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [-.6, -.6] });
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'rumble', dur: 3, v: .08 },
  { t: PT.sw + .3, type: 'hum', dur: AT.g2 - PT.sw, f: 150, v: .18 },
  { t: T_SMALL, type: 'tick', v: .4 }, { t: T_FORCE, type: 'thump', v: .5 },
  { t: AT.g2 + .4, type: 'clack', v: .7 }, { t: AT.g2 + 1, type: 'hum', dur: AT.g3 - AT.g2, f: 90, v: .15 },
  { t: T_CUT, type: 'clack', v: .6 }, { t: T_CUT + 1.4, type: 'clack', v: .5 },
  { t: AT.g3 + .2, type: 'sweep', dur: 2.5, f0: 120, f1: 60, v: .15 },
  { t: T_STALL, type: 'crash', v: .35 }, { t: T_STALL + .1, type: 'hiss', dur: 1.2, v: .2 },
  { t: T_DOWN, type: 'clack', v: .7 }, { t: T_DOWN + .4, type: 'rumble', dur: 3, v: .2 },
  { t: AT.c7, type: 'hum', dur: 4, f: 150, v: .08 },
]);
