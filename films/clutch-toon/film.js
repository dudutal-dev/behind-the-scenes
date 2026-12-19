// מצמד: "לעמוד בעלייה על המצמד זה בסדר כל עוד הרכב לא זז". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, quad, dot, seg, eo, eio, lerp, clamp, hash, TAU, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { car: '#f2b21b', carS: '#c98c0c', carT: '#ffd766', glass: '#25465e', glassH: '#9cc6e0', tyre: '#1f1e21', tyreS: '#141315', rim: '#c5cad0', rimS: '#959ca4',
  trim: '#2c2c2f', pipe: '#a7b0ba', pipeS: '#76808b', pipeH: '#eef2f6', can: '#b8c1cb', canS: '#86909b', asphalt: '#34363d', asphaltS: '#27292f', line: '#e9e6dc',
  sky: ['#3f93db', '#5aa6e3', '#79b9ea', '#9fcdf0'], walk: '#c9c2b4', walkS: '#a59d8e',
  iron: '#5f6b78', ironS: '#46505b', ironH: '#8995a3', steel: '#c3ccd6', steelS: '#8f9aa6', steelH: '#f2f6fa', fly: '#7d8792', flyS: '#5c656f', ring: '#d9b24a',
  lining: '#8a4b2a', liningS: '#6a3519', disc: '#b9c2cb', plate: '#9aa5b1', spring: '#3d7fd0', springS: '#2a5ea3', bell: '#8c96a1', bg: '#41566b', floor: '#2d3138' };
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }

function wheel(x, y, r) {
  shape(ell(x, y, r, r, 48), { fill: C.tyre, lw: 7, shade: () => fillOnly(ell(x + r * .2, y + r * .2, r * .85, r * .85, 30), C.tyreS, { boil: .3 }) });
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; stroke([[x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9], [x + Math.cos(a) * r * .99, y + Math.sin(a) * r * .99]], 3, { line: '#3a393d', boil: .2 }); }
  shape(ell(x, y, r * .66, r * .66, 36), { fill: '#3b3c40', lw: 5 });
  shape(ell(x, y, r * .6, r * .6, 36), { fill: C.rim, lw: 5, shade: () => fillOnly(ell(x + r * .22, y + r * .2, r * .5, r * .5, 24), C.rimS, { boil: .3 }) });
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2, b = a + .62; shape([[x + Math.cos(a) * r * .2, y + Math.sin(a) * r * .2], [x + Math.cos(a) * r * .56, y + Math.sin(a) * r * .56], [x + Math.cos(b) * r * .56, y + Math.sin(b) * r * .56], [x + Math.cos(b) * r * .2, y + Math.sin(b) * r * .2]], { fill: '#2a2b2f', lw: 4 }); }
  shape(ell(x, y, r * .18, r * .18, 18), { fill: C.rimS, lw: 5 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; dot(x + Math.cos(a) * r * .1, y + Math.sin(a) * r * .1, 3.5, INK); }
  stroke(K.arc(x, y, r * .54, r * .54, -2.4, -1.6, 8), 5, { line: '#ffffff', boil: .2 });
}
// רכב בקנה מידה אמיתי ביחס לבחור: כ-1750 אורך, כ-625 גובה. מצויר פונה ימינה, dir=-1 הופך אותו
const CAR = { len: 880, wf: 560, wr: -560, wy: -128, wR: 128, can: [220, 400] };
function car(cx, gy, t, dir = -1) {
  const jig = Math.sin(q12(t) * 40) * 1.6;
  push(); translate(cx, gy); scale(dir, 1);
  // מתחת לרכב: צינור פליטה, ממיר ליד המנוע, משתיק
  K.tube([[760, -72], [560, -66], [-920, -60]], 18, C.pipe, C.pipeH);
  shape(rr(CAR.can[0], -102, CAR.can[1] - CAR.can[0], 64, 26), { fill: C.can, lw: 7, shade: () => { fillOnly(rect(CAR.can[0], -62, 200, 30), C.canS, { boil: .3 }); for (let k = 1; k < 6; k++) stroke([[CAR.can[0] + k * 30, -98], [CAR.can[0] + k * 30, -42]], 3, { line: C.canS }); } });
  shape(rr(-520, -108, 260, 74, 30), { fill: C.can, lw: 7, shade: () => fillOnly(rect(-520, -64, 260, 30), C.canS, { boil: .3 }) });
  translate(0, jig);
  const top = K.spline([[-880, -112], [-892, -250], [-874, -360], [-824, -404], [-480, -424], [-336, -436], [-200, -592], [-20, -626], [262, -620], [424, -560], [566, -424], [800, -398], [872, -352], [892, -240], [884, -112]], false, 6);
  const arch = x => { const p = []; for (let i = 0; i <= 18; i++) { const a = lerp(0, -Math.PI, i / 18); p.push([x + Math.cos(a) * 152, -112 + Math.sin(a) * 150]); } return p; };
  shape([...top, [712, -112], ...arch(CAR.wf), [-408, -112], ...arch(CAR.wr), [-880, -112]], { fill: C.car, lw: 7, shade: () => {
    fillOnly(rect(-950, -250, 1900, 160), C.carS, { boil: .2 });
    fillOnly(K.spline([[-860, -392], [-480, -408], [566, -410], [800, -388], [566, -398], [-480, -396]], true, 4), C.carT, { boil: .2 });
    stroke([[-860, -300], [870, -300]], 4, { line: C.carS });
    fillOnly(rect(-408, -150, 816, 40), C.trim, { boil: .2 });
    fillOnly(rect(-950, -200, 120, 100), C.trim, { boil: .2 }); fillOnly(rect(800, -205, 120, 100), C.trim, { boil: .2 });
  } });
  shape([[-366, -438], [-218, -578], [-20, -610], [250, -606], [404, -552], [524, -440]], { fill: C.glass, lw: 7, shade: () => {
    fillOnly([[-100, -620], [-40, -620], [-200, -430], [-260, -430]], C.glassH, { boil: .2 }); fillOnly([[300, -620], [330, -620], [190, -430], [160, -430]], C.glassH, { boil: .2 });
    fillOnly(rect(70, -640, 36, 220), C.trim, { boil: .2 }); fillOnly([[-366, -438], [-330, -438], [-196, -578], [-218, -578]], C.trim, { boil: .2 }); } });
  stroke([[-366, -438], [-20, -440], [524, -440]], 5, { line: '#c9ced4' });
  for (const [x, x2] of [[-370, -370], [88, 88], [530, 540]]) stroke([[x, -440], [x2, -132]], 4, { line: C.carS });
  for (const x of [-260, 200]) shape(rr(x, -386, 80, 20, 9), { fill: '#d9dde2', lw: 4 });
  shape(rr(-900, -372, 40, 90, 12), { fill: '#d8262a', lw: 6, shade: () => fillOnly(rect(-900, -372, 40, 26), '#ff8a70', { boil: .2 }) });
  shape([[800, -386], [878, -352], [888, -310], [796, -326]], { fill: '#fff6d8', lw: 6, shade: () => fillOnly(ell(850, -336, 18, 12, 12), '#ffffff', { boil: .2 }) });
  shape(rr(844, -250, 44, 70, 10), { fill: '#202124', lw: 5 });
  shape([[528, -470], [592, -484], [598, -430], [540, -430]], { fill: C.car, lw: 6, shade: () => fillOnly(rect(528, -446, 80, 20), C.carS, { boil: .2 }) });
  for (const x of [CAR.wf, CAR.wr]) stroke(K.arc(x, -112, 152, 150, -.05, -Math.PI + .05, 18), 10, { line: '#22232a', boil: .2 });
  pop();
  wheel(cx + dir * CAR.wr, gy + CAR.wy, CAR.wR); wheel(cx + dir * CAR.wf, gy + CAR.wy, CAR.wR);
}


// ───────── מצב המצמד לאורך הזמן ─────────
// דוושה: 0 = רגל למעלה (מהודק), 1 = לחוצה עד הסוף
function pedalT(t) {
  if (t < AT.c4 + 1.0) return 0;
  if (t < AT.c5 + .4) return 1;
  if (t < AT.c5 + 4.6) return 1 - eio(seg(t, AT.c5 + .4, AT.c5 + 4.6));
  if (t < AT.g3 + .4) return 0;
  if (t < AT.c7 - .2) return .55;                                    // "על המצמד" באמצע
  return 0;
}
const grip = p => clamp((.78 - p) / .5, 0, 1);                       // כמה הדיסקית לחוצה
function wdT(t) {                                                    // מהירות הגלגלים (הדיסקית)
  if (t < PT.sw) return 0;                                           // הפתיחה: עומדים ברמזור
  if (t >= AT.g3 + .4 && t < AT.c7 - .2) return 0;                   // בעלייה, הרכב לא זז
  return null;
}
const FPS = 24, NT = Math.ceil(K.DUR * FPS) + 2, S = [];
{ let p = 0, wd = 0, H = 0, wear = 0, pe = 0, pd = 0;
  for (let i = 0; i < NT; i++) { const t = i / FPS, we = 1;
    p = lerp(p, pedalT(t), .25); const gr = grip(p), wt = wdT(t);
    if (wt !== null) wd = lerp(wd, wt, t < PT.sw ? 1 : .08);
    else if (gr > .98) wd = lerp(wd, we, .3);
    else wd = Math.max(0, wd + (gr * 1.1 * (we - wd) - .12 * (1 - gr) * wd) / FPS * 2.2);
    const slip = Math.abs(we - wd) * (gr > .02 && gr < .98 ? gr : 0);
    H = clamp(H + (slip * .55 - H * .22) / FPS, 0, 1); if (slip > .05) wear += slip * .004 / FPS * 24;
    pe += we / FPS; pd += wd / FPS;
    S.push({ p, gr, wd, H, wear: Math.min(wear, 1), pe, pd, slip }); } }
const st = t => S[clamp(Math.floor(t * FPS), 0, NT - 1)];

// ───────── עזרים ─────────
function bolt(x, y, r = 9) { shape(ell(x, y, r, r, 10), { fill: C.steel, lw: 3, shade: () => fillOnly(ell(x + r * .3, y + r * .3, r * .7, r * .7, 8), C.steelS, { boil: .1 }) }); }
// חלק מסתובב במבט מהצד: פסים שזזים לאורכו לפי הסיבוב
function spinBand(x0, x1, y0, y1, ph, col, colS, n = 10) {
  shape(rect(x0, y0, x1 - x0, y1 - y0), { fill: col, lw: 5, shade: () => {
    const h = (y1 - y0) / n, off = ((ph * 2.5) % 1 + 1) % 1;
    for (let i = -1; i <= n; i++) fillOnly(rect(x0, y0 + (i + off) * h, x1 - x0, h * .35), colS, { boil: .1 }); } });
}

// ───────── בפנים: המצמד בחתך, הציר אופקי ─────────
const AY = 900, FX0 = 300, FX1 = 390, FR = 330;
function clutch(t) {
  const s = st(t), gap = clamp((s.p - .22) / .6, 0, 1) * 30, wearT = 12 * (1 - s.wear * .5), hot = s.H;
  K.screenRect(C.bg);
  fillOnly(rect(-1400, AY + 420, 4400, 1600), C.floor, { boil: 0 }); stroke([[-1400, AY + 420], [3000, AY + 420]], 7);
  // בית המצמד (פעמון) בחתך, ובצד שמאל המנוע
  shape([[120, 420], [FX1 + 230, 470], [FX1 + 300, 640], [FX1 + 300, 1160], [FX1 + 230, 1330], [120, 1380]], { fill: '#c7ccd2', lw: 7, shade: () => fillOnly(rect(120, 1250, 700, 140), '#a9b0b8', { boil: .2 }) });
  shape([[150, 450], [FX1 + 210, 500], [FX1 + 270, 650], [FX1 + 270, 1150], [FX1 + 210, 1300], [150, 1350]], { fill: '#2b2e33', lw: 5 });
  shape(rect(-600, 380, 720, 1040), { fill: C.iron, lw: 7, shade: () => { for (let y = 420; y < 1400; y += 70) fillOnly(rect(-600, y, 720, 22), C.ironS, { boil: .1 }); fillOnly(rect(60, 380, 60, 1040), C.ironS, { boil: .1 }); } });
  for (let y = 460; y < 1380; y += 120) bolt(100, y, 11);
  // גל הארכובה
  spinBand(120, FX0, AY - 60, AY + 60, s.pe * 2, C.steel, C.steelS, 4);
  // גלגל התנופה: דיסק כבד עם שיני מתנע בהיקף
  spinBand(FX0, FX1, AY - FR, AY + FR, s.pe, C.fly, C.flyS, 14);
  for (const sy of [-1, 1]) spinBand(FX0 + 6, FX1 - 6, sy < 0 ? AY - FR - 26 : AY + FR, sy < 0 ? AY - FR : AY + FR + 26, s.pe * 3, C.ring, '#a8842a', 2);
  fillOnly(rect(FX1 - 10, AY - FR, 10, 2 * FR), hot > .05 ? `rgba(255,${Math.round(180 - 120 * hot)},60,${.3 + .7 * hot})` : C.flyS, { boil: .1 });
  // הדיסקית: לוח דק עם רפידות חיכוך משני הצדדים, וטבור עם שיניים על גל התיבה
  const dx = FX1 + 4 + gap * .4;
  spinBand(dx + wearT, dx + wearT + 14, AY - 300, AY + 300, s.pd, C.disc, '#8f99a3', 12);
  for (const sy of [-1, 1]) for (const [a, b] of [[dx, dx + wearT], [dx + wearT + 14, dx + 2 * wearT + 14]]) {
    const y0 = sy < 0 ? AY - 292 : AY + 150, y1 = sy < 0 ? AY - 150 : AY + 292;
    shape(rect(a, y0, b - a, y1 - y0), { fill: C.lining, lw: 4, shade: () => { fillOnly(rect(a, y0, (b - a) * .4, y1 - y0), C.liningS, { boil: .1 }); if (hot > .05) fillOnly(rect(a, y0, b - a, y1 - y0), `rgba(255,${Math.round(150 - 90 * hot)},40,${hot * .85})`, { boil: .1 }); } }); }
  shape(rr(dx + wearT - 20, AY - 110, 54, 220, 10), { fill: C.steelS, lw: 5, shade: () => { for (let k = 0; k < 4; k++) fillOnly(rect(dx + wearT - 20, AY - 90 + k * 50, 54, 18), C.spring, { boil: .1 }); } });
  // לוחית הלחץ
  const px = dx + 2 * wearT + 22 + gap;
  spinBand(px, px + 58, AY - 300, AY + 300, s.pe, C.plate, '#7b8795', 12);
  if (hot > .05) fillOnly(rect(px, AY - 300, 10, 600), `rgba(255,${Math.round(170 - 110 * hot)},50,${.3 + .7 * hot})`, { boil: .1 });
  // קפיץ הצלחת: אצבעות משופעות; המיסב דוחף את קצותיהן פנימה
  const tipX = 700 - s.p * 50, rimX = px + 70;
  for (const sy of [-1, 1]) {
    shape([[rimX, AY + sy * 300], [rimX + 26, AY + sy * 300], [tipX + 16, AY + sy * 70], [tipX - 8, AY + sy * 70]], { fill: C.spring, lw: 5, shade: () => fillOnly([[rimX + 14, AY + sy * 300], [rimX + 26, AY + sy * 300], [tipX + 16, AY + sy * 70], [tipX + 6, AY + sy * 70]], C.springS, { boil: .1 }) });
    for (let k = 1; k < 5; k++) { const u = k / 5; stroke([[lerp(rimX + 13, tipX + 4, u) - 8, lerp(AY + sy * 300, AY + sy * 70, u)], [lerp(rimX + 13, tipX + 4, u) + 8, lerp(AY + sy * 300, AY + sy * 70, u)]], 3, { line: '#a9c8ee' }); }
  }
  // מכסה המצמד, מוברג לגלגל התנופה
  for (const sy of [-1, 1]) { const yo = AY + sy * FR, yi = AY + sy * 320;
    shape([[FX1, yo], [FX1, yo + sy * 16], [rimX + 60, yi + sy * 16], [rimX + 60, AY + sy * 230], [rimX + 44, AY + sy * 230], [rimX + 44, yi], [FX1 + 10, yo]], { fill: C.steelS, lw: 5 });
    bolt(FX1 + 14, yo + sy * 8, 8); bolt(rimX + 36, AY + sy * 312, 7); }
  if (hot > .05) for (const sy of [-1, 1]) glowAt(FX1 + 30, AY + sy * 220, 230, 'rgba(255,120,40,1)', hot * .75);
  // גל הכניסה של תיבת ההילוכים
  spinBand(dx + wearT - 6, 1340, AY - 34, AY + 34, s.pd * 2, C.steel, C.steelS, 3);
  // מיסב השחרור והמזלג
  const bx = tipX - 10;
  shape(rr(bx, AY - 92, 60, 184, 14), { fill: '#e1e5ea', lw: 6, shade: () => { fillOnly(rect(bx + 34, AY - 92, 26, 184), C.steelS, { boil: .1 }); for (let k = 0; k < 4; k++) dot(bx + 18, AY - 66 + k * 44, 8, '#9aa3ad'); } });
  // מזלג השחרור (ציר מעל המיסב) ומוט לדוושה
  const fa = .28 - s.p * .3, fpx = bx + 40, fpy = AY - 200;
  push(); translate(fpx, fpy); rotate(fa);
  shape([[-14, 120], [14, 120], [12, -260], [-12, -260]], { fill: C.iron, lw: 6, shade: () => fillOnly(rect(2, -260, 12, 380), C.ironS, { boil: .1 }) }); pop();
  dot(fpx, fpy, 12, C.steelH);
  const fx = fpx + Math.sin(fa) * 260, fy = fpy - Math.cos(fa) * 260;
  K.tube([[fx, fy], [1150 + Math.sin(-.2 + s.p * .45) * 130, 600 + Math.cos(-.2 + s.p * .45) * 130]], 10, '#9aa3ad', '#e1e5ea');
}
// הדוושה (בצד ימין), נלחצת כלפי מטה
function pedal(t) {
  const s = st(t), a = -.2 + s.p * .45, px = 1150, py = 600;
  push(); translate(px, py); rotate(a);
  shape([[-14, 0], [14, 0], [18, 330], [-10, 330]], { fill: C.iron, lw: 6 });
  shape(rr(-56, 320, 120, 46, 12), { fill: '#3a3a3e', lw: 6, shade: () => { for (let k = 0; k < 5; k++) fillOnly(rect(-44 + k * 22, 326, 9, 34), '#26262a', { boil: .1 }); } });
  pop(); shape(rr(px - 30, py - 30, 60, 60, 14), { fill: C.iron, lw: 5 }); dot(px, py, 12, C.steelH);
  K.tag('דוושה', px - 10, py - 80, { size: 38, bg: '#ffffff', fill: INK });
}
// מדי מהירות: מנוע ודיסקית
function gauges(t) {
  const s = st(t), y = 1440;
  for (const [x, v, lab, col] of [[330, 1, 'מנוע', '#f08a2c'], [620, s.wd, 'גלגלים', '#4f8fd6']]) {
    shape(rr(x - 130, y - 95, 260, 190, 24), { fill: '#20262e', lw: 6 });
    const gx = x, gy = y + 55;
    stroke(K.arc(gx, gy, 80, 80, Math.PI * 1.05, Math.PI * 1.95, 18), 7, { line: '#cfd8e2' });
    for (let i = 0; i <= 4; i++) { const a = Math.PI * (1.05 + .225 * i); stroke([[gx + Math.cos(a) * 66, gy + Math.sin(a) * 66], [gx + Math.cos(a) * 80, gy + Math.sin(a) * 80]], 4, { line: '#cfd8e2' }); }
    const na = Math.PI * (1.05 + .85 * clamp(v, 0, 1.1)) + (v > .05 ? Math.sin(t * 40) * .01 : 0);
    stroke([[gx, gy], [gx + Math.cos(na) * 70, gy + Math.sin(na) * 70]], 7, { line: col }); dot(gx, gy, 10, col);
    K.text(lab, gx, y - 62, { font: '800 36px Heebo', fill: '#ffffff' });
  }
}
// הדיסקית במבט מלפנים: רפידות, מסמרות, קפיצי בולם וטבור משונן
function discFace(x, y, R, a, k) {
  if (k <= 0) return;
  push(); translate(x, y); scale(k); rotate(a);
  shape(ell(0, 0, R, R, 60), { fill: C.disc, lw: 6 });
  for (let i = 0; i < 8; i++) { const a0 = i / 8 * TAU + .04, a1 = (i + 1) / 8 * TAU - .04;
    shape([...K.arc(0, 0, R - 4, R - 4, a0, a1, 8), ...K.arc(0, 0, R * .62, R * .62, a1, a0, 8)], { fill: C.lining, lw: 4, shade: () => fillOnly(K.arc(0, 0, R * .8, R * .8, a0, a1, 6).concat([[0, 0]]), C.liningS, { boil: .1 }) });
    for (const rr_ of [R * .7, R * .88]) dot(Math.cos((a0 + a1) / 2) * rr_, Math.sin((a0 + a1) / 2) * rr_, 5, '#d7dde3'); }
  shape(ell(0, 0, R * .58, R * .58, 40), { fill: C.disc, lw: 5 });
  for (let i = 0; i < 4; i++) { push(); rotate(i * TAU / 4 + .4); shape(rr(R * .3, -14, R * .22, 28, 8), { fill: C.spring, lw: 4, shade: () => { for (let k2 = 0; k2 < 4; k2++) stroke([[R * .32 + k2 * R * .05, -12], [R * .34 + k2 * R * .05, 12]], 3, { line: '#a9c8ee' }); } }); pop(); }
  const sp = []; for (let i = 0; i < 40; i++) { const u = i / 40 * TAU, r_ = i % 2 ? R * .2 : R * .16; sp.push([Math.cos(u) * r_, Math.sin(u) * r_]); }
  shape(sp, { fill: C.steelS, lw: 4 }); shape(ell(0, 0, R * .1, R * .1, 20), { fill: '#2b2e33', lw: 3 });
  pop();
}
function smoke(t, k) {
  if (k <= .15) return;
  for (let i = 0; i < 8; i++) { const ph = (t * .5 + i / 8) % 1, x = 420 + Math.sin(i * 2.1 + t) * 40 + ph * 60, y = AY - 340 - ph * 300;
    shape(ell(x, y, 20 + ph * 50, 16 + ph * 40, 18), { fill: '#b9bcc0', lw: 4, alpha: (1 - ph) * .8 * k }); }
}

// ───────── פתיחה: רמזור בעלייה ─────────
const SLOPE = -.07, CX = 400, GY = 1500;
function hillStreet(t) {
  K.bands(C.sky, -900, 800);
  for (const [x, w, h, col, colS] of [[-520, 380, 640, '#e0a774', '#c4895a'], [-120, 320, 800, '#e9dcc2', '#cdbd9e'], [220, 440, 620, '#7da4c4', '#5f86a6'], [680, 360, 760, '#d97a5f', '#b85e45'], [1060, 400, 700, '#e8c36a', '#c9a24c']]) {
    const base = 1250 - (x - 300) * Math.tan(-SLOPE);
    shape(rect(x, base - h, w, h + 200), { fill: col, lw: 6, shade: () => fillOnly(rect(x + w - 60, base - h, 60, h + 200), colS, { boil: .3 }) });
    for (let yy = base - h + 50; yy < base - 40; yy += 110) for (let xx = x + 40; xx < x + w - 80; xx += 90) shape(rect(xx, yy, 46, 64), { fill: '#4f87b8', lw: 4, shade: () => fillOnly([[xx, yy], [xx + 20, yy], [xx, yy + 30]], '#bfe0f7', { boil: .2 }) });
  }
  push(); translate(CX, GY); rotate(SLOPE);
  fillOnly(rect(-1800, -40, 3800, 1400), C.asphalt, { boil: 0 }); stroke([[-1800, -40], [2000, -40]], 6);
  for (let x = -1600; x < 2000; x += 300) shape(rect(x, 60, 160, 16), { fill: C.line, lw: 0, line: null });
  pop();
}
function trafficLight(x, y) {
  shape(rect(x - 12, y, 24, 900), { fill: '#3d4a57', lw: 5 });
  shape(rr(x - 46, y - 250, 92, 250, 18), { fill: '#24282e', lw: 6, shade: () => fillOnly(rect(x + 20, y - 250, 26, 250), '#1a1d21', { boil: .1 }) });
  for (const [k, col] of [[0, '#ff3b30'], [1, '#5a4a20'], [2, '#1f4a2a']]) shape(ell(x, y - 205 + k * 78, 30, 30, 20), { fill: col, lw: 4 });
  glowAt(x, y - 205, 110, 'rgba(255,60,40,1)', .45);
}
function sidewalk() {
  shape(rect(-900, 1530, 2800, 900), { fill: C.walk, lw: 6, shade: () => { fillOnly(rect(-900, 1530, 2800, 30), '#ddd6c8', { boil: .1 }); for (let x = -900; x < 1900; x += 180) stroke([[x, 1560], [x - 60, 2400]], 3, { line: C.walkS }); } });
}

// ───────── מצלמה ─────────
const MAIN = [700, 930, .85], CLOSE = [470, 900, 1.3], GC = [930, 1190, 1.7];
const SH = [...K.introShots([500, 1300, 1.0], [480, 1270, 1.05], [730, 1330]),
  [PT.sw, [700, 950, .7], [700, 950, .74]],
  [AT.c2 + 2.0, MAIN, [700, 925, .88]],
  [AT.g2 - .1, GC, [930, 1190, 1.72]],
  [AT.c3, CLOSE, [480, 900, 1.34]],
  [AT.c4, MAIN, [700, 925, .88]],
  [AT.c5, CLOSE, [480, 900, 1.34]],
  [AT.g3 - .3, MAIN, [700, 925, .88]],
  [AT.c6 + 1.5, [470, 880, 1.3], [480, 870, 1.36]],
  [AT.g4 - .05, GC, [930, 1190, 1.72]],
  [AT.c7 - .5, [700, 950, .82], [700, 945, .86]]];
K.shake(AT.g4, .4, 10);

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    hillStreet(t);
    trafficLight(1150, 800);
    push(); translate(CX, GY); rotate(SLOPE); translate(-CX, -GY); car(CX, GY, t, 1); pop();
    // ריח של מצמד שרוף מתחת לרכב
    for (let i = 0; i < 3; i++) { const ph = (t * .4 + i / 3) % 1; shape(ell(760 + ph * 60, 1420 - ph * 200, 16 + ph * 40, 12 + ph * 30, 16), { fill: '#c9ccd0', lw: 4, alpha: (1 - ph) * .7 }); }
    sidewalk();
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(300, 1640, .9, 1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [.9, .2] : [.6, -.2] });
    K.CUBE(510, 1640, 1.0, -1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.4] : [.6, -.2] });
    K.portalAt(730, 1330, t, 95);
  } else {
    clutch(t);
    pedal(t);
    gauges(t);
    const s = st(t);
    smoke(t, s.H);
    if (s.H > .25) for (let k = 0; k < 4; k++) K.heatWave(FX1 + 20 + k * 24, AY - 330, 160, t + k, { col: '#ff7a3a', lw: 5 });
    discFace(1110, 760, 110, s.pd * 4, t >= PT.sw && t < AT.g2 - .1 ? eo(seg(t, AT.c2 + 2.2, AT.c2 + 2.6)) : t >= AT.c7 ? eo(seg(t, AT.c7 + .5, AT.c7 + .9)) : 0);
    if (t >= AT.c2 && t < AT.g2) {
      if (t > AT.c2 + .2) K.tag('גלגל תנופה', FX0 - 20, AY - FR - 90, { size: 40, bg: '#ffffff', fill: INK });
      if (t > AT.c2 + 2.2) K.tag('דיסקית', 470, AY + 380, { size: 40, bg: '#f3c49a', fill: INK });
      if (t > AT.c2 + 4.0) K.tag('לוחית לחץ', 560, AY - 380, { size: 40, bg: '#dfe6ee', fill: INK });
    }
    if (t >= AT.c3 + .5 && t < AT.c4) K.tag('קפיץ', 640, AY + 330, { size: 40, bg: '#cfe1fb', fill: INK });
    const panic = t >= AT.g4 - .1 && t < AT.c7;
    K.CUBE(1110, AY + 420, .38, -1, t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [.6, -.4] });
    K.GUY(960, AY + 420, .38, -1, t, { mood: panic ? 'panic' : t >= AT.c7 ? 'calm' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.4] });
  }
  pop();
}
K.run(render, [
  { t: .2, type: 'rumble', dur: 9.5, v: .3 },
  { t: PT.sw + .2, type: 'hum', dur: 9, f: 80, v: .2 },
  { t: AT.c3 + .4, type: 'clack', v: .5 },
  { t: AT.c4 + 1.0, type: 'thump', v: .5 }, { t: AT.c4 + 1.1, type: 'creak', v: .4 },
  { t: AT.c5 + .6, type: 'hiss', dur: 4, v: .2 }, { t: AT.c5 + 1, type: 'sweep', dur: 3.6, f0: 150, f1: 400, v: .1 },
  { t: AT.g3 + .4, type: 'creak', v: .4 }, { t: AT.c6, type: 'hiss', dur: 7, v: .3 }, { t: AT.c6 + 2, type: 'rumble', dur: 5, v: .3 },
  { t: AT.g4, type: 'pop', v: .4 },
  { t: AT.c7 - .2, type: 'clack', v: .4 },
]);
