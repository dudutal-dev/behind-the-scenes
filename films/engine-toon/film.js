// מנוע בעירה: "רוב האנרגיה שבדלק מניעה את הרכב". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, dot, seg, eo, eio, lerp, clamp, hash, TAU, q12, AT, END, PT } = K;
K.init(); await K.load();
const WD = {};
await Promise.all(K.LINES.map(async l => { try { WD[l.id] = await (await fetch(`voice/${l.id}.words.json`)).json(); } catch { WD[l.id] = []; } }));
const wt = (id, w, d = 0) => { const a = (WD[id] || []).find(x => x.w.replace(/[^\u05d0-\u05ea]/g, '').includes(w)); return AT[id] + (a ? a.t0 : d); };
const env = (t, a, b, fi, fo) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));
function lerpCol(a, b, k) { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k, 0, 1))).toString(16).padStart(2, '0')).join(''); }

const C = { sky: ['#3f95da', '#5aa8e4', '#7cbcec'], hill: '#4f9a45', hillS: '#3d7e36', conc: '#bfc2c8', concS: '#a5a9b0', canopy: '#d8302a', canopyW: '#f4f1ea',
  pump: '#d8302a', pumpS: '#a8201c', body: '#1f5fbf', bodyS: '#17468f', bodyH: '#5f98e8', glass: '#2c4459', glassH: '#86b2cf', tyre: '#232326', tyreS: '#141416', rim: '#c9ced4', rimS: '#9aa1a9',
  bg: '#2a2f3a', block: '#8e969f', blockS: '#717980', blockH: '#b4bcc4', head: '#9ba3ac', alu: '#c4cbd2', steel: '#b8bfc7', steelS: '#8b929d', oil: '#3a2f22', oilS: '#2a2118',
  air: '#bfe3f7', fuel: '#f0b030', mix: '#ead77a', fire: '#ff7a1a', fireY: '#ffd84a', smoke: '#8e877d', coolant: '#3aa0e8', hot: '#e8402a', rad: '#5a6068', radS: '#43484f', green: '#4cc24a' };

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

// ───────── תחנת דלק (פתיחה) ─────────
function station(t) {
  K.screenRect(C.sky[2]); K.bands(C.sky, -900, 820);
  shape(spline([[-800, 1000], [-300, 760], [200, 840], [700, 740], [1300, 860], [2000, 800], [2000, 1100], [-800, 1100]]), { fill: C.hill, lw: 6, shade: () => fillOnly(rect(-800, 960, 2800, 140), C.hillS, { boil: .3 }) });
  for (const [x, h] of [[-120, 160], [60, 220], [880, 190], [1020, 150]]) { shape(rect(x - 10, 1060 - h * .4, 20, h * .4), { fill: '#7a5638', lw: 5 }); shape(K.curls(x, 1060 - h * .55, h * .32, 8, 10, t * .3 + x), { fill: '#3f8a3a', lw: 5 }); }
  // גגון התחנה
  for (const x of [40, 1040]) shape(rect(x - 22, 560, 44, 560), { fill: C.canopyW, lw: 6, shade: () => fillOnly(rect(x + 6, 560, 16, 560), '#d6d1c6', { boil: .3 }) });
  shape(rect(-400, 470, 1880, 100), { fill: C.canopy, lw: 8, shade: () => fillOnly(rect(-400, 540, 1880, 30), C.pumpS, { boil: .3 }) });
  shape(rect(-400, 570, 1880, 22), { fill: C.canopyW, lw: 6 });
  for (let x = -300; x < 1400; x += 200) shape(rr(x, 594, 120, 14, 6), { fill: '#fffbe0', lw: 4 });
  // רצפת בטון
  fillOnly(rect(-800, 1100, 2800, 1300), C.conc, { boil: 0 }); stroke([[-800, 1100], [2000, 1100]], 6);
  for (let x = -800; x < 2000; x += 300) stroke([[x, 1100], [x - 200, 2400]], 4, { line: C.concS, boil: .3 });
  for (const y of [1300, 1700]) stroke([[-800, y], [2000, y]], 4, { line: C.concS, boil: .3 });
  // משאבת דלק מאחורי הקובייה
  const px = 140;
  shape(rr(px - 70, 1120, 140, 80, 10), { fill: '#6d737b', lw: 6 });
  shape(rr(px - 80, 760, 160, 380, 18), { fill: C.pump, lw: 8, shade: () => { fillOnly(rect(px + 40, 760, 40, 380), C.pumpS, { boil: .3 }); fillOnly(rect(px - 70, 770, 16, 360), '#ff6a5a', { boil: .3 }); } });
  shape(rr(px - 58, 790, 116, 90, 10), { fill: '#e9f2ea', lw: 5, shade: () => { for (let k = 0; k < 3; k++) fillOnly(rect(px - 46, 804 + k * 26, 92 - k * 20, 12), '#24343c', { boil: .2 }); } });
  shape(rr(px - 46, 900, 92, 40, 8), { fill: '#2a2a2e', lw: 5, shade: () => { for (let k = 0; k < 3; k++) dot(px - 26 + k * 26, 920, 7, ['#f0c030', '#3aa0e8', '#4cc24a'][k]); } });
  shape(rr(px - 80, 1080, 160, 30, 6), { fill: '#f4f1ea', lw: 5 });
  K.tube([[px + 70, 960], [px + 120, 1010], [px + 110, 1100], [px + 70, 1120]], 10, '#2a2a2e');
  shape(rr(px + 40, 940, 40, 70, 8), { fill: '#2e2e33', lw: 5 });
}

// ───────── בפנים: צילינדר, ראש, גל ארכובה, מצנן ───────── 
const BX0 = 372, BX1 = 708, DECK = 680, CR = [540, 1290], RAD = 110, ROD = 330, PH = 150;
const LEDGE = 1180;
// סיבוב גל הארכובה לאורך הסרט, מסונכרן לדיבור
const T_AIR = wt('c2', 'אוויר'), T_UP = wt('c3', 'עולה'), T_HARD = wt('c3', 'חזק'), T_SPARK = wt('c4', 'ניצוץ'), T_EXP = wt('c4', 'מתפשט'), T_OUT = wt('c5', 'יוצאים'), T_TURN = wt('c5', 'הופך'),
  T_BOIL = wt('c6', 'ירתח'), T_ONLY = wt('c6', 'רק'), T_THIRD = wt('c6', 'שליש'), T_REST = wt('c6', 'השאר'), T_EXH = wt('c6', 'בפליטה'), T_RADW = wt('c6', 'במצנן'), T_FRIC = wt('c6', 'ובחיכוך');
const PI = Math.PI;
function stepTheta(t) {
  if (t < AT.c2 + .6) return 0;
  if (t < AT.c3) return PI * eio(seg(t, AT.c2 + .6, T_AIR + .9));
  if (t < T_SPARK + .5) return PI + PI * eio(seg(t, T_UP - .1, T_HARD + .4));
  if (t < AT.c5) return 2 * PI + PI * eio(seg(t, T_SPARK + .5, T_EXP + .9));
  return 3 * PI + PI * eio(seg(t, AT.c5 + .4, T_OUT + .7));
}
const omega = t => t < T_TURN ? 0 : t < AT.g4 ? TAU * 1.1 * eio(seg(t, T_TURN, T_TURN + 1.2)) : TAU * lerp(1.1, .6, seg(t, AT.g4, AT.c7 + 1));
const TH = []; { let a = 0; for (let i = 0; i <= Math.ceil(K.DUR * 48) + 2; i++) { TH.push(a); a += omega(i / 48) / 48; } }
const theta = t => t < T_TURN ? stepTheta(t) : 4 * PI + TH[clamp(Math.round(t * 48), 0, TH.length - 1)] - TH[Math.round(T_TURN * 48)];
const kin = th => { const px = CR[0] + RAD * Math.sin(th), py = CR[1] - RAD * Math.cos(th), pin = CR[1] - (RAD * Math.cos(th) + Math.sqrt(ROD * ROD - (RAD * Math.sin(th)) ** 2)); return { cp: [px, py], pin, top: pin - 90 }; };
const phaseOf = th => ((th % (4 * PI)) + 4 * PI) % (4 * PI);
const block = t => env(t, AT.g3 + .6, AT.c6 + 3.4, .5, .6);        // קרטון שחוסם את המצנן
const boil = t => env(t, T_BOIL - .1, T_ONLY + .6, .4, .6);
const lossK = (t, t0) => t < t0 ? 0 : eo(seg(t, t0, t0 + .4)) * (1 - seg(t, AT.g4 + 1, AT.c7 + .5));
const barOn = t => env(t, T_ONLY - .2, AT.c7 - .3, .4, .4);

function backdrop() {
  K.screenRect(C.bg);
  fillOnly(rect(-800, 1480, 2800, 900), '#1f232b', { boil: 0 });
  for (let x = -800; x < 2000; x += 120) stroke([[x, -600], [x, 1480]], 2, { line: '#30364a', boil: .2 });
}
function ports(t, ph) {
  // תעלת יניקה משמאל ופליטה מימין, יצוקות בראש המנוע
  K.tube([[40, 615], [380, 615], [445, 672]], 46, '#7d8996', '#a9b6c3');
  K.tube([[635, 672], [700, 600], [800, 560], [1140, 560]], 46, '#6b5e53', '#8f8174');
  // מזרק דלק
  shape(rr(300, 540, 34, 70, 8), { fill: '#3a3f47', lw: 5 }); shape([[310, 610], [324, 610], [317, 628]], { fill: '#2a2a2e', lw: 4 });
}
function headAndBlock(t, cool) {
  // חסימה: גוף המנוע עם תעלות מי קירור
  shape(rect(320, DECK, 440, 1160 - DECK), { fill: C.block, lw: 8, shade: () => { fillOnly(rect(690, DECK, 70, 480), C.blockS, { boil: .3 }); fillOnly(rect(330, DECK + 10, 16, 460), C.blockH, { boil: .3 }); } });
  for (let k = 0; k < 7; k++) { shape(rr(300, DECK + 40 + k * 64, 24, 20, 6), { fill: C.blockS, lw: 4 }); shape(rr(756, DECK + 40 + k * 64, 24, 20, 6), { fill: C.blockS, lw: 4 }); }
  for (const y of [DECK + 16, 1144]) for (const x of [334, 746]) { dot(x, y, 7, '#5d636b'); dot(x - 2, y - 2, 2.5, '#eef2f5'); }
  const cc = lerpCol(C.coolant, C.hot, cool);
  for (const x of [338, 714]) shape(rect(x, DECK + 30, 28, 420), { fill: cc, lw: 5 });
  fillOnly(rect(BX0, DECK, BX1 - BX0, 1160 - DECK), '#d8dde2', { boil: 0 });
  for (let k = 0; k < 6; k++) stroke([[BX0 + 30 + k * 55, DECK + 20], [BX0 + 30 + k * 55, 1150]], 2, { line: '#c3c9cf', boil: .2 });
  stroke([[BX0, DECK], [BX0, 1160]], 7); stroke([[BX1, DECK], [BX1, 1160]], 7);
}
function headTop(t, ph, spark) {
  shape([[300, 560], [780, 560], [780, DECK], [300, DECK]], { fill: C.head, lw: 8, shade: () => { fillOnly(rect(720, 560, 60, 120), C.blockS, { boil: .3 }); fillOnly(rect(306, 566, 468, 10), '#d4dae0', { boil: 0 }); for (const x of [330, 750]) { dot(x, 590, 9, '#5d636b'); dot(x - 3, 587, 3, '#eef2f5'); } } });
  stroke([[300, DECK - 8], [780, DECK - 8]], 4, { line: '#3a3a40' });   // אטם ראש
  // שסתומים
  const li = ph < PI ? Math.sin(ph) : 0, le = ph >= 3 * PI ? Math.sin(ph - 3 * PI) : 0;
  for (const [x, l, col] of [[450, li, '#c4cbd2'], [630, le, '#b59a7a']]) { const y = DECK + l * 46;
    shape(rect(x - 7, 470 + l * 46, 14, y - 470 - l * 46), { fill: col, lw: 4 });
    shape([[x - 46, y], [x + 46, y], [x + 30, y - 14], [x - 30, y - 14]], { fill: col, lw: 5 });
    shape(rr(x - 26, 470 + l * 46, 52, 22, 6), { fill: '#5d636b', lw: 4 });
    for (let k = 0; k < 5; k++) stroke([[x - 20, 500 + l * 46 + k * 10 - 60], [x + 20, 505 + l * 46 + k * 10 - 60]], 4, { line: '#7a8089' }); }
  // מצת
  shape(rr(522, 470, 36, 70, 8), { fill: '#f2efe6', lw: 5 }); shape(rr(514, 540, 52, 34, 6), { fill: C.steel, lw: 5 }); shape(rect(534, 574, 12, DECK - 570), { fill: C.steelS, lw: 4 });
  if (spark > 0) { const s = spark; shape([[540, DECK + 2 - 40 * s], [552, DECK + 16], [590 * 1, DECK + 20], [552, DECK + 26], [540, DECK + 66 * s], [528, DECK + 26], [490, DECK + 20], [528, DECK + 16]], { fill: '#fff6a0', lw: 4 }); }
}
function chamber(t, th) {
  const ph = phaseOf(th), { top } = kin(th), h = top - DECK;
  let col = C.air;
  if (ph < PI) col = C.air; else if (ph < 2 * PI) col = lerpCol(C.air, C.mix, (ph - PI) / PI); else if (ph < 3 * PI) col = lerpCol(C.fireY, C.fire, (ph - 2 * PI) / PI * 2); else col = C.smoke;
  fillOnly(rect(BX0 + 4, DECK, BX1 - BX0 - 8, h), col, { boil: .2 });
  // חלקיקים בתא: נדחסים ומתפשטים עם הבוכנה
  const n = 34;
  for (let k = 0; k < n; k++) {
    const fx = hash(k * 1.7), fy = hash(k * 5.3), jx = Math.sin(t * 6 + k) * 6, jy = Math.cos(t * 5 + k * 2) * 6;
    let x = BX0 + 20 + fx * (BX1 - BX0 - 40) + jx, y = DECK + 10 + fy * Math.max(10, h - 20) + jy, c = k % 3 === 0 ? C.fuel : '#e9f6ff', r = k % 3 === 0 ? 7 : 9;
    if (ph < PI) { const vis = fy < ph / PI; if (!vis) continue; }
    if (ph >= 2 * PI && ph < 3 * PI) { c = k % 2 ? C.fireY : C.fire; r = 10; }
    if (ph >= 3 * PI) { const out = (ph - 3 * PI) / PI; if (fy < out) continue; c = '#6b655d'; }
    dot(x, y, r + 3, INK); dot(x, y, r, c);
  }
  // זרימה בתעלות: אוויר ודלק נכנסים, גזים שרופים יוצאים
  if (ph < PI) for (let k = 0; k < 12; k++) { const u = (t * .9 + k / 12) % 1, x = lerp(140, 440, u), y = 620 + Math.sin(k * 2 + t * 4) * 14 + (u > .85 ? (u - .85) * 400 : 0);
    dot(x, y, 11, INK); dot(x, y, 8, C.air); if (k % 2 && x > 300) { dot(x, y + 18, 7, INK); dot(x, y + 18, 5, C.fuel); } }
  if (ph >= 3 * PI) for (let k = 0; k < 14; k++) { const u = (t * .9 + k / 14) % 1, P = u < .35 ? [lerp(630, 760, u / .35), lerp(670, 610, u / .35)] : [lerp(800, 1100, (u - .35) / .65), 555 + Math.sin(k + t * 4) * 12];
    dot(P[0], P[1], 12, INK); dot(P[0], P[1], 9, '#7d766c'); }
}
function pistonCrank(t, th, fric) {
  const { cp, pin, top } = kin(th);
  // ארגז הארכובה עם שמן
  shape(rr(330, 1160, 420, 300, 30), { fill: '#5b5f66', lw: 8, shade: () => fillOnly(rect(330, 1390, 420, 70), C.oil, { boil: .3 }) });
  fillOnly(rect(350, 1170, 380, 210), '#3b3f46', { boil: 0 });
  // משקולת נגדית וזרוע הארכובה
  const ca = Math.atan2(cp[1] - CR[1], cp[0] - CR[0]) + PI, cw = [[CR[0], CR[1]]];
  for (let j = 0; j <= 16; j++) { const a = ca - 1.1 + j * 2.2 / 16; cw.push([CR[0] + Math.cos(a) * 125, CR[1] + Math.sin(a) * 125]); }
  shape(cw, { fill: C.steelS, lw: 6, shade: () => fillOnly(ell(CR[0] + Math.cos(ca) * 80, CR[1] + Math.sin(ca) * 80, 30, 30, 14), '#a0a7b0', { boil: .2 }) });
  shape(K.noodle([CR[0], CR[1]], cp, 0, 96, 76), { fill: C.steel, lw: 6 });
  shape(ell(CR[0], CR[1], 40, 40, 20), { fill: fric > 0 ? lerpCol(C.steel, C.hot, fric) : C.steel, lw: 6 });
  // טלטל
  shape(K.noodle([540, pin], cp, 0, 54, 64), { fill: '#a6adb5', lw: 6 });
  shape(ell(cp[0], cp[1], 30, 30, 18), { fill: '#7d848c', lw: 5 });
  // בוכנה עם טבעות
  shape(rr(BX0 + 6, top, BX1 - BX0 - 12, PH, 10), { fill: C.alu, lw: 7, shade: () => { fillOnly(rect(BX1 - 60, top, 54, PH), '#a4acb4', { boil: .3 }); fillOnly(rect(BX0 + 20, top + 4, 200, 10), '#e6ebef', { boil: .2 }); } });
  for (let k = 0; k < 3; k++) stroke([[BX0 + 8, top + 22 + k * 18], [BX1 - 8, top + 22 + k * 18]], 5, { line: fric > 0 ? lerpCol('#3a3a40', C.hot, fric) : '#3a3a40' });
  shape(ell(540, pin, 24, 24, 16), { fill: C.steelS, lw: 5 });
  // סימן סיבוב סביב הארכובה
  if (t > T_TURN) { const a0 = th, pts = []; for (let j = 0; j <= 12; j++) { const a = a0 + j * .12; pts.push([CR[0] + Math.cos(a) * 160, CR[1] + Math.sin(a) * 160]); }
    stroke(pts, 8, { line: '#ffd84a' }); }
  if (fric > .2) for (let k = 0; k < 3; k++) K.heatWave(470 + k * 70, 1150, 80 * fric, t + k);
}
function radiator(t, cool, blk, heatK) {
  const x0 = 800, x1 = 960, y0 = 900, y1 = 1300;
  const cc = lerpCol(C.coolant, C.hot, cool);
  K.tube([[760, 960], [790, 930], [820, 920]], 18, cc); K.tube([[760, 1120], [790, 1300], [820, 1300]], 18, cc);
  shape(rr(x0, y0, x1 - x0, y1 - y0, 12), { fill: C.rad, lw: 7, shade: () => { for (let y = y0 + 14; y < y1; y += 16) stroke([[x0 + 8, y], [x1 - 8, y]], 3, { line: C.radS, boil: .2 }); } });
  shape(rect(x0 - 10, y0 - 20, x1 - x0 + 20, 30), { fill: '#4a4f55', lw: 6 }); shape(rect(x0 - 10, y1 - 10, x1 - x0 + 20, 30), { fill: '#4a4f55', lw: 6 });
  shape(rr(870, y0 - 44, 34, 28, 6), { fill: C.steel, lw: 5 });
  // מי הקירור זורמים
  const flow = K.path([[760, 1000], [820, 925], [940, 925], [940, 1290], [820, 1300], [760, 1100]]);
  for (let k = 0; k < 14; k++) { const [x, y] = flow.at(((k / 14 + t * .18) % 1) * .999); dot(x, y, 8, INK); dot(x, y, 6, cc); }
  if (blk > 0) { const y = lerp(y1 + 300, y0 - 20, eo(blk)); shape(rr(x0 - 26, y, x1 - x0 + 52, y1 - y0 + 40, 8), { fill: '#c9a26a', lw: 7, shade: () => { stroke([[x0, y + 40], [x1, y + 80]], 3, { line: '#a8844f' }); stroke([[x0 + 30, y + 200], [x1 - 10, y + 160]], 3, { line: '#a8844f' }); } }); }
  if (heatK > 0) for (let k = 0; k < 3; k++) K.heatWave(830 + k * 50, y0 - 30, 120 * heatK, t + k * .8);
}
function steamPuffs(t, k) {
  if (k <= 0) return;
  for (let i = 0; i < 10; i++) { const ph = (t * 1.2 + i / 10) % 1, x = (i % 2 ? 887 : 540 + (i % 3 - 1) * 120) + Math.sin(i + t * 3) * 20, y = (i % 2 ? 850 : 640) - ph * 220;
    shape(ell(x, y, (24 + ph * 40) * k, (20 + ph * 30) * k, 16), { fill: '#f4f8fb', lw: 5, alpha: 1 - ph }); }
}
function energyBar(t, k) {
  if (k <= 0) return;
  const x = 830, y0 = 640, h = 230, w = 100, g = .3 * eio(seg(t, T_ONLY, T_THIRD + .4)), r = eio(seg(t, T_REST - .2, T_REST + .4));
  push(); translate(x + w / 2, y0 + h); scale(eo(k)); translate(-x - w / 2, -y0 - h);
  shape(rr(x - 10, y0 - 10, w + 20, h + 20, 14), { fill: '#1f232b', lw: 6 });
  if (g > 0) shape(rect(x, y0 + h - h * g, w, h * g), { fill: C.green, lw: 5 });
  if (r > 0) shape(rect(x, y0, w, (h - h * g) * r), { fill: C.hot, lw: 5 });
  if (g > .05) { push(); translate(x + w / 2, y0 + h - h * g / 2); carSide(0, 18, .085, { col: '#1f5fbf', colS: '#17468f', colH: '#6aa6f0' }); pop(); }
  if (r > .5) for (let i = 0; i < 3; i++) K.heatWave(x + 20 + i * 25, y0 + 60, 50, t + i, { lw: 5, col: '#ffd0b0' });
  pop();
}

// ───────── מצלמה ─────────
const WIDE = [545, 800, 1.0], GUYC = [320, 960, 2.0];
const SH = [...K.introShots([600, 1120, 1.02], [520, 1150, 1.3], [660, 1050]),
  [PT.sw, WIDE, [545, 800, 1.02]],
  [AT.c2 + .4, [470, 720, 1.3], [470, 718, 1.33]],
  [AT.c3 + .1, [500, 740, 1.25], [500, 742, 1.28]],
  [AT.c4, [450, 718, 1.33], [450, 718, 1.36], 'lin'],
  [T_EXP + .9, WIDE, [545, 805, 1.02]],
  [T_TURN - .3, [500, 980, 1.12], [500, 980, 1.16]],
  [AT.g3 - .1, GUYC, [320, 958, 2.06]],
  [AT.c6, WIDE, [555, 800, 1.02]],
  [T_ONLY - .2, [545, 860, 1.1], [550, 860, 1.12]],
  [AT.g4 - .1, GUYC, [320, 958, 2.1]],
  [AT.c7 - .6, [545, 810, .98], [545, 800, 1.0]]];
K.shake(T_SPARK + .4, .5, 22); K.shake(T_BOIL, .6, 12);

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    station(t);
    carSide(1150, 1452, 1.8, { flip: -1, col: '#1f5fbf', colS: '#17468f', colH: '#6aa6f0' });
    K.CUBE(360, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(520, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [.9, -.4] : [.6, -.3] });
    K.portalAt(660, 1050, t, 110);
  } else {
    backdrop();
    const th = theta(t), ph = phaseOf(th);
    const spark = ph >= 2 * PI && ph < 2 * PI + (t < T_TURN ? 1.2 : .5) && (t < T_TURN ? t > T_SPARK + .2 : true) ? 1 : 0;
    const cool = Math.max(boil(t), .4 * block(t) * seg(t, AT.c6 - .3, T_BOIL));
    ports(t, ph); headAndBlock(t, cool); chamber(t, th); pistonCrank(t, th, lossK(t, T_FRIC)); headTop(t, ph, spark);
    if (lossK(t, T_EXH) > 0) for (let k = 0; k < 3; k++) K.heatWave(900 + k * 60, 520, 120 * lossK(t, T_EXH), t + k, { col: C.fire });
    radiator(t, cool, block(t), lossK(t, T_RADW));
    steamPuffs(t, boil(t));
    // מדף ליד המנוע: עליו עומדים
    shape(rect(130, LEDGE, 220, 26), { fill: C.steel, lw: 6, shade: () => { for (let k = 0; k < 5; k++) dot(150 + k * 46, LEDGE + 13, 5, C.steelS); } });
    shape([[320, LEDGE + 26], [350, LEDGE + 26], [350, LEDGE + 120]], { fill: C.steelS, lw: 5 });
    const scared = t >= AT.g4 - .1 && t < AT.c7;
    K.CUBE(220, LEDGE, .4, 1, t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [.7, -.5] });
    K.GUY(320, LEDGE, .4, -1, t, { mood: scared ? 'surprised' : t >= AT.c7 ? 'calm' : K.talking('GUY', t) ? (AT.g3 < t ? 'curious' : 'neutral') : 'neutral', look: [-.7, -.6] });
    energyBar(t, barOn(t));
  }
  pop();
}
const ev = [
  { t: .3, type: 'rumble', dur: 2.5, v: .08 }, { t: AT.c2 + .7, type: 'whoosh', dur: 3, v: .25 },
  { t: T_UP, type: 'sweep', dur: 2.6, f0: 120, f1: 260, v: .12 },
  { t: T_SPARK + .2, type: 'pop', v: .6 }, { t: T_SPARK + .4, type: 'thump', v: .9 }, { t: T_SPARK + .45, type: 'whoosh', dur: 1.2, v: .4 },
  { t: AT.c5 + .4, type: 'hiss', dur: 2, v: .2 },
  { t: T_TURN, type: 'rumble', dur: AT.g4 - T_TURN, v: .22 },
  { t: AT.g3 + .7, type: 'creak', v: .4 },
  { t: T_BOIL, type: 'hiss', dur: 2.4, v: .35 }, { t: T_BOIL + .1, type: 'bubbles', dur: 2, rate: 10, v: .3 },
  { t: T_THIRD + .3, type: 'ding', m: 76, v: .3 },
  { t: AT.c7, type: 'rumble', dur: 4, v: .08 },
];
K.run(render, ev);
