// בלימה ברכב חשמלי: "בלימה רגנרטיבית מחזירה את כל האנרגיה". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, dot, seg, eo, eio, lerp, clamp, hash, TAU, q12, AT, END, PT } = K;
K.init(); await K.load();
// זמני מילים מתוך התמלול, לסנכרון התמונה עם הדיבור
const WD = {};
await Promise.all(K.LINES.map(async l => { try { WD[l.id] = await (await fetch(`voice/${l.id}.words.json`)).json(); } catch { WD[l.id] = []; } }));
const wt = (id, w, d = 0) => { const a = (WD[id] || []).find(x => x.w.replace(/[^\u05d0-\u05ea]/g, '').includes(w)); return AT[id] + (a ? a.t0 : d); };
const env = (t, a, b, fi, fo) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));
function lerpCol(a, b, k) { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); }

const C = { sky: ['#4fa3e0', '#6cb6ea', '#8ccaf2'], bld: ['#d9643c', '#e8b23a', '#2f8f8a', '#b8483e'], win: '#24506e', winH: '#7cc4ec',
  asphalt: '#2f3239', asphaltS: '#24272d', walk: '#c8bfae', walkS: '#a99f8c', curb: '#9a9286',
  body: '#d8302a', bodyS: '#a8201c', bodyH: '#ff7a62', glass: '#33495a', glassH: '#7fa2b8', tyre: '#232326', tyreS: '#141416', rim: '#c9ced4', rimS: '#9aa1a9',
  bg: '#25324a', floor: '#8d959e', alu: '#a9b1ba', aluS: '#8a929b', cell: '#2a62b0', cellS: '#1f4c8c', charge: '#6fd66a',
  orange: '#f08a24', stator: '#6d737b', coil: '#c87a4a', coilS: '#a35f36', magN: '#d24b3c', magS: '#3f6fc4', steel: '#b3b9c2', steelS: '#8b929d',
  disc: '#9da4ac', discS: '#7b828a', caliper: '#c0392b', caliperS: '#962a1f', pad: '#5a4a3c', amp: '#ffd84a', regen: '#7be07a', heat: '#e8603a' };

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

// ───────── הרחוב (פתיחה) ─────────
function street(t) {
  K.screenRect(C.sky[2]); K.bands(C.sky, -900, 700);
  for (let k = 0; k < 3; k++) { const cx = ((k * 470 + t * 14) % 1600) - 300, cy = 260 + k * 90; shape(spline([[cx - 90, cy], [cx - 50, cy - 50], [cx + 20, cy - 60], [cx + 90, cy - 20], [cx + 70, cy + 20], [cx - 80, cy + 20]]), { fill: '#ffffff', lw: 5 }); }
  const B = [[-300, 520, 300], [20, 420, 280], [320, 560, 260], [600, 380, 300], [920, 500, 320], [1240, 440, 300]];
  B.forEach(([x, top, w], i) => { shape(rect(x, top, w - 10, 1110 - top), { fill: C.bld[i % 4], lw: 7, shade: () => fillOnly(rect(x + w - 60, top, 60, 1110 - top), 'rgba(0,0,0,.08)', { boil: .3 }) });
    for (let yy = top + 50; yy < 1030; yy += 120) for (let xx = x + 30; xx < x + w - 70; xx += 85) shape(rr(xx, yy, 52, 70, 6), { fill: C.win, lw: 4, shade: () => fillOnly(rect(xx, yy, 18, 70), C.winH, { boil: .3 }) }); });
  for (const [x, w, c] of [[30, 260, '#2f8fd8'], [330, 240, '#e8b23a'], [610, 280, '#2f9a5a']]) {
    shape(rr(x + 40, 960, 90, 150, 6), { fill: '#5a3c28', lw: 5, shade: () => { fillOnly(rect(x + 48, 970, 74, 60), '#9fd0ec', { boil: 0 }); dot(x + 116, 1040, 5, '#e3c060'); } });
    shape(rr(x + 150, 980, w - 180, 100, 6), { fill: '#bfe3f5', lw: 5, shade: () => fillOnly([[x + 170, 980], [x + 200, 980], [x + 170, 1080], [x + 150, 1080]], '#ffffff', { boil: 0, alpha: .6 }) });
    shape([[x + 20, 900], [x + w - 10, 900], [x + w + 10, 950], [x, 950]], { fill: c, lw: 6, shade: () => { for (let k = 0; k < 8; k++) fillOnly(rect(x + 10 + k * (w / 8), 900, w / 16, 50), '#ffffff', { boil: 0, alpha: .5 }); } }); }
  shape(rect(170, 560, 16, 560), { fill: '#4a4f55', lw: 5 }); shape(rr(150, 540, 70, 26, 10), { fill: '#4a4f55', lw: 5 });
  shape(rect(470, 900, 26, 220), { fill: '#7a5638', lw: 5 });
  shape(K.curls(484, 840, 110, 9, 14, t * .3), { fill: '#6f9a52', lw: 6, shade: () => fillOnly(ell(520, 870, 80, 70, 20), '#5a8343', { boil: .3 }) });
  fillOnly(rect(-800, 1110, 2800, 60), C.walk, { boil: 0 }); stroke([[-800, 1110], [2000, 1110]], 6); stroke([[-800, 1170], [2000, 1170]], 6);
  fillOnly(rect(-800, 1170, 2800, 280), C.asphalt, { boil: 0 });
  for (let x = -800; x < 2000; x += 220) fillOnly(rect(x, 1296, 120, 14), '#e8e4d6', { boil: .3 });
  shape(rect(-800, 1440, 2800, 34), { fill: C.curb, lw: 6 });
  fillOnly(rect(-800, 1474, 2800, 900), C.walk, { boil: 0 });
  for (let x = -800; x < 2000; x += 160) stroke([[x, 1474], [x - 60, 2300]], 4, { line: C.walkS, boil: .3 });
  for (const y of [1600, 1780]) stroke([[-800, y], [2000, y]], 4, { line: C.walkS, boil: .3 });
}

// ───────── בפנים: סוללה, ממיר, מנוע, רצועה, גלגל ─────────
const MC = [300, 960], MR = 150, WC = [760, 1250], WR = 200, ROAD = 1450;
const BATT = [120, 560, 840, 190];
const FLOW = K.path([[760, 715], [640, 715], [640, 840], [580, 840], [430, 840], [300, 840], [300, 880]]);
const T_STOP = wt('c3', 'נפסק'), T_GEN = wt('c3', 'גנרטור'), T_RES = wt('c4', 'מתנגד'), T_BACK = wt('c4', 'חוזר'), T_FRIC = wt('c5', 'החיכוך'),
  T_HM = wt('c5', 'ובמנוע'), T_HC = wt('c5', 'בכבלים'), T_HB = wt('c5', 'בסוללה');
const speed = t => t < T_RES ? 1 : t < T_FRIC ? lerp(1, .55, eio(seg(t, T_RES, T_RES + 2.5))) : t < AT.c6 ? lerp(.55, 0, eio(seg(t, T_FRIC, T_FRIC + 2.6))) : .5 * eio(seg(t, AT.c6 + .3, AT.c6 + 2));
const ANG = []; { let a = 0; for (let i = 0; i <= Math.ceil(K.DUR * 48) + 2; i++) { ANG.push(a); a += speed(i / 48) * 4.2 / 48; } }
const angle = t => ANG[clamp(Math.round(t * 48), 0, ANG.length - 1)];
const drive = t => t < T_STOP ? 1 : 1 - seg(t, T_STOP, T_STOP + .6);
const regen = t => t < T_GEN ? 0 : t < AT.c6 ? seg(t, T_GEN, T_GEN + .5) * (t < T_FRIC ? 1 : speed(t) / .55) : seg(t, AT.c6 + .5, AT.c6 + 1.5);
const charge = t => .62 - .04 * seg(t, PT.sw, T_STOP) + .1 * seg(t, T_GEN, T_FRIC + 2) + .04 * seg(t, AT.c6 + .5, K.DUR);
const squeeze = t => t < T_FRIC ? 0 : t < AT.c6 ? eo(seg(t, T_FRIC, T_FRIC + .3)) : 1 - seg(t, AT.c6, AT.c6 + .6);
const discHeat = t => t < T_FRIC ? 0 : seg(t, T_FRIC + .3, T_FRIC + 2.4) * (1 - .7 * seg(t, AT.c6, K.DUR));
const lossOn = (t, t0) => t < t0 ? 0 : eo(seg(t, t0, t0 + .4)) * (1 - seg(t, AT.c6 - .4, AT.c6 + .4));
const resist = t => env(t, T_RES - .2, T_BACK + .4, .3, .3);

function backdrop(t) {
  K.screenRect(C.bg);
  fillOnly(rect(-800, -600, 2800, 1060), '#2c343d', { boil: 0 });
  for (const sx of [180, 640]) shape([[sx, 500], [sx + 20, 300], [sx + 110, 290], [sx + 120, 500]], { fill: '#232830', lw: 6 });   // מושבים
  shape(rect(-800, 500, 2800, 50), { fill: C.floor, lw: 7, shade: () => { for (let x = -800; x < 2000; x += 40) stroke([[x, 500], [x + 40, 550]], 3, { line: '#6f767e', boil: .2 }); } });
  fillOnly(rect(-800, ROAD, 2800, 900), C.asphalt, { boil: 0 }); stroke([[-800, ROAD], [2000, ROAD]], 7);
  const off = (angle(t) * WR) % 260;
  for (let x = -800; x < 2200; x += 260) fillOnly(rect(x - off, ROAD + 50, 130, 16), '#e8e4d6', { boil: .3 });
  for (let k = 0; k < 30; k++) { const x = ((hash(k) * 2600 - angle(t) * WR) % 2600 + 2600) % 2600 - 800; dot(x, ROAD + 20 + hash(k * 3) * 120, 4, C.asphaltS); }
}
function battery(t, heatK) {
  const [x, y, w, h] = BATT, ch = charge(t), n = 12, cw = (w - 60) / n;
  shape(rr(x, y, w, h, 18), { fill: C.alu, lw: 8, shade: () => { fillOnly(rect(x, y + h - 26, w, 26), C.aluS, { boil: .3 }); fillOnly(rect(x + 10, y + 6, w - 20, 8), '#e4e9ee', { boil: 0 }); } });
  for (let k = 0; k < 15; k++) { dot(x + 14 + k * (w - 28) / 14, y + 11, 4.5, '#6d757e'); dot(x + 14 + k * (w - 28) / 14, y + h - 12, 4.5, '#6d757e'); }
  shape(rr(x + w - 230, y + h - 8, 70, 30, 6), { fill: C.orange, lw: 5 });
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
    const cx = x + 30 + i * cw, cy = y + 22 + j * 80, full = (i + .5) / n < ch;
    shape(rr(cx + 4, cy, cw - 8, 66, 8), { fill: full ? C.charge : C.cell, lw: 5, shade: () => { fillOnly(rect(cx + cw - 22, cy, 18, 66), full ? '#56b552' : C.cellS, { boil: .3 }); fillOnly(rect(cx + 10, cy + 6, 6, 50), '#ffffff', { boil: 0, alpha: .45 }); } });
    dot(cx + cw / 2 - 8, cy - 4, 4, '#d8dde2'); dot(cx + cw / 2 + 8, cy - 4, 4, '#d8dde2');
  }
  if (heatK > 0) for (let k = 0; k < 4; k++) K.heatWave(220 + k * 200, y + h + 70, 60 * heatK, t + k, { amp: 8 });
}
function cables(t, heatK) {
  K.tube(FLOW.pts.slice(1, 6), 22, heatK > 0 ? lerpCol(C.orange, '#ff5a2a', heatK) : C.orange, '#ffc07a');
  shape(rr(430, 790, 160, 100, 14), { fill: '#565d66', lw: 7, shade: () => { for (let k = 0; k < 5; k++) stroke([[452 + k * 28, 806], [452 + k * 28, 874]], 4, { line: '#444a52', boil: .2 }); } });
  if (heatK > 0) for (let k = 0; k < 3; k++) K.heatWave(660 + k * 40 - (k === 2 ? 340 : 0), 930, 80 * heatK, t + k * .7, { amp: 7 });
}
function motor(t, genK, heatK) {
  const [x, y] = MC, a = angle(t) * 1.6, blink = Math.floor(t * 8);
  for (let k = 0; k < 16; k++) { const b = k * TAU / 16; stroke([[x + Math.cos(b) * (MR - 4), y + Math.sin(b) * (MR - 4)], [x + Math.cos(b) * (MR + 14), y + Math.sin(b) * (MR + 14)]], 10); }
  shape(ell(x, y, MR, MR, 48), { fill: C.steel, lw: 8, shade: () => fillOnly(ell(x + 24, y + 24, MR * .95, MR * .95, 40), C.steelS, { boil: .3 }) });
  for (let k = 0; k < 8; k++) { const b = k * TAU / 8 + .2; dot(x + Math.cos(b) * MR * .92, y + Math.sin(b) * MR * .92, 6, '#6d737b'); dot(x + Math.cos(b) * MR * .92 - 2, y + Math.sin(b) * MR * .92 - 2, 2.5, '#e8ecef'); }
  stroke(K.arc(x, y, MR * .97, MR * .97, -2.6, -1.4, 16), 4, { line: '#eef2f5', boil: 0 });
  shape(ell(x, y, MR * .84, MR * .84, 40), { fill: C.stator, lw: 6 });
  for (let k = 0; k < 12; k++) { const b = k * TAU / 12, cx = x + Math.cos(b) * MR * .68, cy = y + Math.sin(b) * MR * .68, lit = (k + blink) % 3 === 0;
    push(); translate(cx, cy); rotate(b); shape(rr(-16, -14, 32, 28, 7), { fill: genK > 0 && lit ? C.regen : drive(t) > .5 && lit ? C.amp : C.coil, lw: 5, shade: () => { for (let j = -1; j <= 1; j++) stroke([[-12, j * 7], [12, j * 7]], 2, { line: C.coilS, boil: .2 }); } }); pop(); }
  shape(ell(x, y, MR * .5, MR * .5, 36), { fill: '#4b5058', lw: 6 });
  for (let k = 0; k < 4; k++) { const b = a + k * TAU / 4, pts = []; for (let j = 0; j <= 8; j++) { const c = b - .55 + j * 1.1 / 8; pts.push([x + Math.cos(c) * MR * .48, y + Math.sin(c) * MR * .48]); }
    for (let j = 8; j >= 0; j--) { const c = b - .55 + j * 1.1 / 8; pts.push([x + Math.cos(c) * MR * .28, y + Math.sin(c) * MR * .28]); }
    shape(pts, { fill: k % 2 ? C.magS : C.magN, lw: 5 }); }
  shape(ell(x, y, 40, 40, 24), { fill: '#33373d', lw: 6 }); shape(ell(x, y, 15, 15, 14), { fill: C.steel, lw: 5 });
  if (heatK > 0) for (let k = 0; k < 3; k++) K.heatWave(x - 70 + k * 70, y - MR - 16, 90 * heatK, t + k * 1.3);
}
function resistArrows(t, k) {
  if (k <= 0) return;
  const [x, y] = MC, R = MR + 44;
  for (let i = 0; i < 2; i++) { const b0 = -.6 + i * Math.PI + Math.sin(q12(t) * 10) * .05, pts = []; for (let j = 0; j <= 14; j++) { const b = b0 - j * .09; pts.push([x + Math.cos(b) * R, y + Math.sin(b) * R]); }
    K.tube(pts, 14 * k, '#e0453a', null, { boil: .4 });
    const e = pts.at(-1), p = pts.at(-2), dx = e[0] - p[0], dy = e[1] - p[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    shape([[e[0] + ux * 36 * k, e[1] + uy * 36 * k], [e[0] - uy * 26 * k, e[1] + ux * 26 * k], [e[0] + uy * 26 * k, e[1] - ux * 26 * k]], { fill: '#e0453a', lw: 5 }); }
}
function belt(t) {
  const [x1, y1] = MC, [x2, y2] = WC, r1 = 40, r2 = 70, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  for (const sg of [1, -1]) stroke([[x1 + nx * r1 * sg, y1 + ny * r1 * sg], [x2 + nx * r2 * sg, y2 + ny * r2 * sg]], 14, { line: '#202226' });
  const off = (angle(t) * 50) % 50;
  for (let d = off; d < L; d += 50) { const u = d / L; dot(lerp(x1 + nx * r1, x2 + nx * r2, u), lerp(y1 + ny * r1, y2 + ny * r2, u), 5, '#8a8f96'); dot(lerp(x2 - nx * r2, x1 - nx * r1, u), lerp(y2 - ny * r2, y1 - ny * r1, u), 5, '#8a8f96'); }
}
function bigWheel(t) {
  const [x, y] = WC, a = angle(t), sq = squeeze(t), h = discHeat(t);
  shape(ell(x, y, WR, WR, 60), { fill: C.tyre, lw: 8, shade: () => fillOnly(ell(x + 18, y + 18, WR * .9, WR * .9, 40), C.tyreS, { boil: .3 }) });
  for (let k = 0; k < 24; k++) { const b = a + k * TAU / 24; stroke([[x + Math.cos(b) * WR * .88, y + Math.sin(b) * WR * .88], [x + Math.cos(b) * WR * .99, y + Math.sin(b) * WR * .99]], 6, { line: '#3a3a3f' }); }
  shape(ell(x, y, WR * .68, WR * .68, 48), { fill: C.rimS, lw: 6 });
  shape(ell(x, y, WR * .58, WR * .58, 44), { fill: lerpCol(C.disc, '#ff7a2a', h), lw: 6, shade: () => fillOnly(ell(x, y, WR * .3, WR * .3, 30), C.discS, { boil: .3 }) });
  for (let k = 0; k < 10; k++) { const b = a + k * TAU / 10; dot(x + Math.cos(b) * WR * .45, y + Math.sin(b) * WR * .45, 6, '#5d636b'); }
  shape(ell(x, y, 70, 70, 32), { fill: '#33373d', lw: 6 }); shape(ell(x, y, 24, 24, 16), { fill: C.steel, lw: 5 });
  for (let k = 0; k < 4; k++) { const b = a + k * TAU / 4; dot(x + Math.cos(b) * 50, y + Math.sin(b) * 50, 6, '#8a8f96'); }
  // צבת ורפידות (למעלה משמאל)
  push(); translate(x, y); rotate(-2.2);
  const gap = lerp(20, 3, sq);
  shape(rr(WR * .4, -42, WR * .34, 84, 18), { fill: C.caliper, lw: 7, shade: () => { fillOnly(rect(WR * .4, 18, WR * .34, 30), C.caliperS, { boil: .3 }); fillOnly(rect(WR * .44, -34, WR * .2, 8), '#ff7a66', { boil: 0 }); } });
  dot(WR * .48, 0, 6, '#5d636b'); dot(WR * .66, 0, 6, '#5d636b');
  shape(rr(WR * .45, -12 - gap, WR * .24, 12, 4), { fill: C.pad, lw: 4 }); shape(rr(WR * .45, gap, WR * .24, 12, 4), { fill: C.pad, lw: 4 });
  pop();
  if (h > .2) { for (let k = 0; k < 4; k++) K.heatWave(x - 90 + k * 60, y - WR * .62, 120 * h, t + k * .9, { col: C.heat });
    const cx = x + Math.cos(-2.2) * WR * .58, cy = y + Math.sin(-2.2) * WR * .58;
    if (speed(t) > .05) for (let k = 0; k < 6; k++) { const ph = (t * 2.2 + k / 6) % 1; dot(cx + 20 + ph * 80, cy - 20 - ph * 50 + Math.sin(k * 3) * 26, 7 * (1 - ph), '#ffb340'); } }
}
// זרם: צהוב מהסוללה אל המנוע, ירוק מהמנוע אל הסוללה; חלק מהירוק נושר כחום
function current(t) {
  const d = drive(t), r = regen(t), n = 20;
  for (let k = 0; k < n; k++) {
    if (d > 0) { const u = (k / n + t * .3) % 1, [x, y] = FLOW.at(Math.min(u, .999)); dot(x, y, 13 * d, INK); dot(x, y, 9.5 * d, C.amp); }
    if (r > 0) { const u = 1 - ((k / n + t * .28) % 1), [x, y] = FLOW.at(Math.min(u, .999)), lost = t > wt('c5', 'וגם') && t < AT.c6 && k % 3 === 0;
      if (lost) { const ph = (t * .5 + k / n) % 1; dot(x + ph * 40, y + ph * 90, 10 * r * (1 - ph), INK); dot(x + ph * 40, y + ph * 90, 7 * r * (1 - ph), C.heat); }
      else { dot(x, y, 13 * r, INK); dot(x, y, 9.5 * r, C.regen); } }
  }
}
function gauge(t) {
  const x = 870, y = 900, R = 78;
  const pw = t < T_STOP ? .7 : t < T_GEN ? lerp(.7, 0, seg(t, T_STOP, T_STOP + .6)) : -.75 * regen(t);
  shape(rr(x - R - 22, y - R - 22, 2 * R + 44, R + 66, 22), { fill: '#1f2329', lw: 7 });
  const band = (a0, a1) => { const p = []; for (let j = 0; j <= 16; j++) { const a = lerp(a0, a1, j / 16); p.push([x + Math.cos(a) * R, y + Math.sin(a) * R]); } for (let j = 16; j >= 0; j--) { const a = lerp(a0, a1, j / 16); p.push([x + Math.cos(a) * R * .7, y + Math.sin(a) * R * .7]); } return p; };
  shape(band(Math.PI, Math.PI * 1.5), { fill: C.regen, lw: 4 }); shape(band(Math.PI * 1.5, TAU), { fill: C.orange, lw: 4 });
  K.text('טעינה', x - R * .55, y + 24, { font: '800 24px Heebo', fill: C.regen });
  K.text('צריכה', x + R * .55, y + 24, { font: '800 24px Heebo', fill: C.orange });
  const na = Math.PI * 1.5 + pw * Math.PI * .5 + Math.sin(q12(t) * 13) * .02;
  stroke([[x, y], [x + Math.cos(na) * R * .9, y + Math.sin(na) * R * .9]], 7, { line: '#ffffff' }); dot(x, y, 10, '#ffffff');
}

// ───────── מצלמה (כתוביות למעלה: אזור y≈230–540 במסך נשאר פנוי מפנים) ─────────
const WIDE = [548, 834, 1.04], GUYC = [320, 1198, 2.0];
const SH = [...K.introShots([640, 1120, 1.02], [540, 1150, 1.3], [773, 1294]),
  [PT.sw, WIDE, [548, 830, 1.06]],
  [AT.c2 + 1.4, [470, 900, 1.15], [480, 900, 1.18]],
  [AT.g2 - .1, GUYC, [320, 1196, 2.06]],
  [AT.c3, [540, 1000, 1.0], [540, 995, 1.03]],
  [T_RES - .3, [330, 1080, 1.4], [335, 1078, 1.44]],
  [T_BACK - .2, [540, 800, .95], [540, 800, .98]],
  [AT.g3 - .1, GUYC, [320, 1196, 2.06]],
  [AT.c5, [520, 1110, 1.1], [525, 1105, 1.13]],
  [T_HM - .5, WIDE, [548, 830, 1.06]],
  [AT.g4 - .1, GUYC, [320, 1196, 2.1]],
  [AT.c6 - .6, [548, 840, 1.0], [548, 834, 1.04]]];
K.shake(T_FRIC + .1, .5, 14);

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    street(t);
    carSide(1250, 1452, 1.8, { ev: true });
    K.CUBE(390, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(570, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    K.portalAt(773, 1294, t, 130);
  } else {
    backdrop(t);
    battery(t, lossOn(t, T_HB)); cables(t, lossOn(t, T_HC)); belt(t); motor(t, regen(t), lossOn(t, T_HM)); bigWheel(t); current(t); gauge(t); resistArrows(t, resist(t));
    const sad = t >= AT.g4 - .1 && t < AT.c6;
    K.CUBE(200, ROAD, .4, 1, t, { mood: t >= AT.c6 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [.6, -.5] });
    K.GUY(320, ROAD, .4, -1, t, { mood: sad ? 'calm' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [-.6, -.6], ...(sad ? { brow: -.4, sm: -.8 } : {}) });
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'rumble', dur: 3, v: .1 },
  { t: PT.sw + .3, type: 'hum', dur: T_STOP - PT.sw - .3, f: 180, v: .2 },
  { t: T_STOP, type: 'sweep', dur: .8, f0: 300, f1: 120, v: .15 },
  { t: T_GEN, type: 'sweep', dur: 1.2, f0: 120, f1: 420, v: .15 }, { t: T_GEN + .4, type: 'hum', dur: T_FRIC - T_GEN, f: 140, v: .15 },
  { t: T_RES, type: 'thump', v: .5 },
  { t: T_BACK + .4, type: 'ding', m: 84, v: .3 },
  { t: T_FRIC, type: 'clack', v: .7 }, { t: T_FRIC + .05, type: 'hiss', dur: 2.6, v: .3 },
  { t: T_HM, type: 'hiss', dur: .6, v: .12 }, { t: T_HC, type: 'hiss', dur: .6, v: .12 }, { t: T_HB, type: 'hiss', dur: .6, v: .12 },
  { t: AT.g4, type: 'pop', v: .3 },
  { t: AT.c6 + .5, type: 'hum', dur: 4, f: 140, v: .1 },
]);
