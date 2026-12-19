// אזורי קריסה: "מכונית ישנה מפלדה עבה, שלא מתמעכת, הכי בטוחה". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, arc, dot, seg, eo, ei, eio, back, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { wall: '#6f7f95', wallS: '#5d6c80', conc: '#b9b4aa', concS: '#9d978c', floor: '#8c8f96', floorS: '#767a82', yellow: '#ffc21a', black: '#1d1d22',
  old: '#2f9a5e', oldS: '#227547', oldH: '#5cc888', chrome: '#e3e8ee', chromeS: '#a9b1bb', paint: '#3a78d8', ghost: 'rgba(120,170,235,.28)', steel: '#b8bec7', steelS: '#8a919b',
  hss: '#2b62d9', hssH: '#7fb0ff', rail: '#c7ccd3', railS: '#949ba5', engine: '#4a4f58', engineS: '#373b42', tyre: '#252429', rim: '#cfd5dc', rimS: '#98a0ab',
  dummy: '#ffcc1f', dummyS: '#e0a800', belt: '#3c3f46', red: '#e0302a', glow: '#ff7a2a', screen: '#122032' };

const pol = (cx, cy, r, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }
function arrow(x0, y0, x1, y1, w, col) {
  const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), h = Math.min(L * .45, w * 2.2);
  push(); translate(x0, y0); rotate(a); shape([[0, -w / 2], [L - h, -w / 2], [L - h, -w], [L, 0], [L - h, w], [L - h, w / 2], [0, w / 2]], { fill: col, lw: 5 }); pop();
}

// ───────── זמנים ─────────
const B = 150, S = 1.3;                                     // פני המחסום
const ARR = AT.c2 + 4.5, CR0 = AT.c3 + 1.0, CR1 = AT.c3 + 7.6;
const crush = t => eio(seg(t, CR0, CR1));
const OLD = AT.g3 - .2, HIT = AT.c5 + 3.0;
const isOld = t => t >= OLD;
// מיקום תחילת תא הנוסעים (x מקומי 0 = חזית המכונית) בעולם
function carX(t) {
  if (!isOld(t)) {
    if (t < ARR) return B + lerp(1500, 40, eo(seg(t, PT.sw, ARR)));
    if (t < CR0) return B + lerp(40, 0, seg(t, ARR + 2.2, CR0));
    return B - 186 * S * crush(t);
  }
  if (t < AT.c5 + 1.2) return B + 700;
  return B + 700 * (1 - ei(seg(t, AT.c5 + 1.2, HIT)));
}
const lean = t => !isOld(t) ? .34 * eio(seg(t, CR0 + .8, CR0 + 4.6)) - .1 * eio(seg(t, CR1 - .6, CR1 + .8))
  : t < HIT ? 0 : Math.min(1.05 * eo(seg(t, HIT, HIT + .22)), 1.05) - .45 * eio(seg(t, HIT + 1.1, HIT + 2.2));

// ───────── פרטי גלגל ─────────
function wheel(cx, cy, R, rot, { white = false } = {}) {
  shape(ell(cx, cy, R, R, 40), { fill: C.tyre, lw: 6, shade: () => { fillOnly(ell(cx + R * .3, cy + R * .25, R * .8, R * .9, 24), '#18171b', { boil: .2 });
    for (let k = 0; k < 24; k++) { const a = rot + k / 24 * TAU; stroke([pol(cx, cy, R * .88, a), pol(cx, cy, R, a + .03)], 3, { line: '#47464d', boil: .1 }); } } });
  if (white) shape(ell(cx, cy, R * .78, R * .78, 36), { fill: '#f4f1ea', lw: 4 });
  shape(ell(cx, cy, R * .62, R * .62, 32), { fill: C.rim, lw: 5, shade: () => fillOnly(ell(cx + R * .2, cy + R * .2, R * .5, R * .5, 20), C.rimS, { boil: .2 }) });
  if (white) { shape(ell(cx, cy, R * .5, R * .5, 30), { fill: C.chrome, lw: 4, shade: () => fillOnly(ell(cx - R * .15, cy - R * .18, R * .18, R * .1, 12), '#ffffff', { boil: 0 }) }); dot(cx, cy, R * .1, C.chromeS); return; }
  shape(ell(cx, cy, R * .52, R * .52, 30), { fill: '#3d424a', lw: 3 });
  for (let k = 0; k < 5; k++) { const a = rot + k / 5 * TAU; shape([pol(cx, cy, R * .12, a - .3), pol(cx, cy, R * .56, a - .12), pol(cx, cy, R * .56, a + .12), pol(cx, cy, R * .12, a + .3)], { fill: '#e8ecf0', lw: 3 }); }
  shape(ell(cx, cy, R * .14, R * .14, 14), { fill: C.rimS, lw: 3 });
}

// ───────── פתיחה: המוסך והמכונית הישנה ─────────
function oldCar(x, yG, s) {
  push(); translate(x, yG); scale(s);
  fillOnly(ell(500, -4, 560, 24, 40), 'rgba(10,8,20,.35)', { boil: 0 });
  const body = [[0, -95], [0, -190], [14, -214], [250, -226], [330, -232], [400, -330], [440, -346], [720, -346], [790, -330], [850, -240], [1000, -232], [1010, -200], [1006, -95]];
  shape(body, { fill: C.old, lw: 7, shade: () => {
    fillOnly(rect(-20, -150, 1050, 60), C.oldS, { boil: .2 });
    fillOnly([[20, -212], [330, -228], [330, -218], [20, -202]], C.oldH, { boil: .1 });
    for (const x0 of [120, 560, 900]) fillOnly([[x0, -226], [x0 + 40, -226], [x0 - 20, -100], [x0 - 60, -100]], 'rgba(255,255,255,.2)', { boil: 0 }); } });
  // פס כרום לאורך הצד, ופסי צבע בהיר
  shape(rr(30, -178, 960, 12, 6), { fill: C.chrome, lw: 3.5, shade: () => fillOnly(rect(30, -178, 960, 4), '#ffffff', { boil: 0 }) });
  for (const wx of [175, 815]) shape(arc(wx, -82, 112, 112, Math.PI, TAU, 24), { fill: '#141417', lw: 6 });
  const W1 = [[340, -238], [404, -322], [440, -336], [570, -336], [570, -238]], W2 = [[590, -336], [712, -336], [770, -318], [812, -238], [590, -238]];
  for (const w of W1 === W1 ? [W1, W2] : []) shape(w, { fill: '#4d6f86', lw: 5, shade: () => { shape(rr(w[0][0] + 90, -320, 60, 80, 20), { fill: '#6b3a2a', lw: 3 });
    fillOnly(w, 'rgba(160,210,240,.45)', { boil: 0 }); const x0 = w[0][0]; fillOnly([[x0 + 50, -340], [x0 + 92, -340], [x0 + 40, -230], [x0 - 2, -230]], 'rgba(255,255,255,.7)', { boil: 0 }); } });
  shape(rect(570, -336, 20, 98), { fill: C.chromeS, lw: 4 });
  for (const lx of [334, 580, 830]) stroke([[lx, -232], [lx - 4, -100]], 3.5);
  for (const hx of [480, 720]) shape(rr(hx, -214, 52, 12, 6), { fill: C.chrome, lw: 3 });
  // סנפיר אחורי, פנסים עגולים, גריל וכרום עבה
  shape([[850, -240], [1000, -232], [1016, -262], [960, -250]], { fill: C.old, lw: 5 });
  shape(ell(1004, -212, 12, 20, 14), { fill: '#e0261e', lw: 4 });
  shape(ell(28, -168, 26, 26, 20), { fill: C.chrome, lw: 5 }); shape(ell(28, -168, 18, 18, 18), { fill: '#fff6cf', lw: 3, shade: () => fillOnly(ell(22, -174, 6, 4, 10), '#ffffff', { boil: 0 }) });
  glowAt(28, -168, 50, 'rgba(255,248,210,1)', .3);
  shape(rr(-6, -142, 60, 40, 8), { fill: '#2a2c31', lw: 4, shade: () => { for (let k = 0; k < 4; k++) stroke([[-2, -136 + k * 9], [50, -136 + k * 9]], 3, { line: C.chrome, boil: 0 }); } });
  shape(rr(-30, -112, 120, 34, 16), { fill: C.chrome, lw: 6, shade: () => { fillOnly(rect(-30, -112, 120, 9), '#ffffff', { boil: 0 }); fillOnly(rect(-30, -88, 120, 10), C.chromeS, { boil: 0 }); } });
  shape(rr(950, -112, 90, 34, 16), { fill: C.chrome, lw: 6, shade: () => fillOnly(rect(950, -112, 90, 9), '#ffffff', { boil: 0 }) });
  shape(rr(306, -258, 26, 20, 6), { fill: C.chrome, lw: 4 });   // מראה
  wheel(175, -84, 92, .3, { white: true }); wheel(815, -84, 92, 1.1, { white: true });
  pop();
}
function garage(t) {
  K.screenRect(C.wall);
  // קיר בטון בלוקים
  for (let y = 0; y < 1560; y += 90) { stroke([[-600, y], [1800, y]], 3, { line: C.wallS, boil: .2 }); for (let x = (y / 90) % 2 ? -600 : -510; x < 1800; x += 180) stroke([[x, y], [x, y + 90]], 3, { line: C.wallS, boil: .2 }); }
  // דלת גלילה
  shape(rect(560, 560, 620, 1000), { fill: '#cfd3d8', lw: 7, shade: () => { for (let y = 580; y < 1560; y += 46) { stroke([[560, y], [1180, y]], 4, { line: '#a9afb7', boil: .1 }); fillOnly(rect(560, y + 4, 620, 8), '#e6e9ec', { boil: 0 }); } } });
  shape(rect(540, 530, 660, 40), { fill: '#5b636e', lw: 6 });
  // לוח כלים
  shape(rect(-120, 640, 420, 300), { fill: '#c49a62', lw: 6, shade: () => { for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) dot(-100 + i * 54, 660 + j * 56, 4, '#8a6a40'); } });
  shape([[-60, 700], [-44, 700], [-44, 840], [-60, 840]], { fill: '#6d7580', lw: 4 }); shape(rr(-80, 672, 56, 36, 8), { fill: '#c0322a', lw: 4 });   // פטיש
  push(); translate(60, 770); rotate(.2); shape(rr(-10, -70, 20, 140, 8), { fill: C.steel, lw: 4 }); shape(ell(0, -76, 24, 20, 14), { fill: C.steel, lw: 4 }); shape(ell(0, -80, 10, 9, 10), { fill: '#c49a62', lw: 3 }); pop();   // מפתח ברגים
  push(); translate(160, 780); rotate(-.15); shape(rr(-8, -40, 16, 90, 6), { fill: '#3a62c8', lw: 4 }); shape(rect(-3, 50, 6, 60), { fill: C.steel, lw: 3 }); pop();   // מברג
  // מדף עם פחיות שמן
  shape(rect(-140, 1010, 460, 18), { fill: '#6b4a32', lw: 5 });
  for (const [x, c] of [[-110, '#e7b21f'], [-20, '#d8402e'], [70, '#2a7bd0'], [160, '#e7b21f']]) shape(rr(x, 900, 70, 110, 10), { fill: c, lw: 5, shade: () => { fillOnly(rect(x, 930, 70, 44), '#ffffff', { boil: 0, alpha: .85 }); fillOnly(rect(x + 8, 944, 54, 6), c, { boil: 0 }); fillOnly(rect(x + 52, 900, 12, 110), 'rgba(0,0,0,.18)', { boil: 0 }); } });
  for (const x of [-110, -20, 70, 160]) shape(rr(x + 24, 884, 22, 18, 4), { fill: '#2b2b30', lw: 3 });
  // מנורה תלויה
  stroke([[300, 0], [300, 240]], 4); shape([[240, 290], [360, 290], [330, 240], [270, 240]], { fill: '#3b6e4a', lw: 5 }); shape(ell(300, 292, 28, 10, 12), { fill: '#fff4c6', lw: 3 });
  K.lightPool(300, 700, 700, 'rgba(255,240,200,1)', .3);
  // רצפת בטון עם כתם שמן ותפרים
  fillOnly(rect(-600, 1560, 2400, 900), '#a4a39e', { boil: 0 }); stroke([[-600, 1560], [1800, 1560]], 6);
  for (let k = 0; k < 4; k++) stroke([[-600, 1620 + k * k * 30 + k * 50], [1800, 1620 + k * k * 30 + k * 50]], 3, { line: '#8e8d88', boil: .3 });
  shape(ell(980, 1640, 190, 26, 30), { fill: '#4a4a52', lw: 0, line: null, alpha: .55 });
  // ערימת צמיגים
  for (let k = 0; k < 3; k++) shape(rr(-200, 1400 - k * 56, 230, 60, 26), { fill: C.tyre, lw: 5, shade: () => { for (let i = 0; i < 9; i++) stroke([[-190 + i * 26, 1406 - k * 56], [-180 + i * 26, 1454 - k * 56]], 3, { line: '#45444b', boil: .1 }); } });
  oldCar(700, 1560, 1.55);
}

// ───────── בתוך המעבדה: אולם ריסוק ─────────
function hall(t) {
  K.screenRect('#55657d');
  for (let x = -600; x < 2200; x += 220) shape(rect(x, -200, 210, 1300), { fill: '#5f708a', lw: 3, line: '#4d5b70' });
  fillOnly(rect(-600, 1080, 2800, 60), C.yellow, { boil: 0 });
  for (let x = -600; x < 2200; x += 80) fillOnly([[x, 1080], [x + 40, 1080], [x + 10, 1140], [x - 30, 1140]], C.black, { boil: 0 });
  stroke([[-600, 1080], [2200, 1080]], 5); stroke([[-600, 1140], [2200, 1140]], 5);
  // תאורה עילית
  for (const x of [200, 700, 1200]) { shape(rr(x - 110, 40, 220, 30, 10), { fill: '#e9edf2', lw: 5 }); K.lightPool(x, 300, 460, 'rgba(255,252,235,1)', .28); }
  // רצפה עם מסילה ופסי סימון
  fillOnly(rect(-600, 1380, 2800, 900), C.floor, { boil: 0 }); stroke([[-600, 1380], [2200, 1380]], 6);
  for (let x = -600; x < 2200; x += 160) stroke([[x, 1380], [x - 90, 1900]], 3, { line: C.floorS, boil: .2 });
  for (let x = 200; x < 1600; x += 120) { fillOnly(rect(x, 1392, 50, 50), '#f4f4f4', { boil: 0 }); fillOnly(rect(x, 1392, 25, 25), C.black, { boil: 0 }); fillOnly(rect(x + 25, 1417, 25, 25), C.black, { boil: 0 }); }
  // מסך גרף על הקיר
  monitor(t);
  // מחסום בטון עם פסי אזהרה
  shape(rect(-400, 860, B + 400, 520), { fill: C.conc, lw: 8, shade: () => { fillOnly(rect(B - 60, 860, 60, 520), C.concS, { boil: .2 }); for (let i = 0; i < 12; i++) dot(-380 + hash(i) * 500, 880 + hash(i * 2) * 480, 5, C.concS); } });
  shape(rect(B - 34, 900, 34, 440), { fill: C.yellow, lw: 5, shade: () => { for (let y = 880; y < 1360; y += 60) fillOnly([[B - 34, y], [B, y + 30], [B, y + 50], [B - 34, y + 20]], C.black, { boil: 0 }); } });
  // מצלמה מהירה על חצובה
  push(); translate(1500, 1380); for (const a of [-.25, .25]) stroke([[0, -300], [Math.sin(a) * 340, 0]], 8, { line: '#2d3036' }); shape(rr(-60, -380, 120, 80, 12), { fill: '#2d3036', lw: 5 }); shape(ell(-70, -340, 26, 30, 18), { fill: '#1a1c20', lw: 5, shade: () => fillOnly(ell(-74, -348, 8, 6, 10), '#9cc3e6', { boil: 0 }) }); dot(40, -360, 7, C.red); pop();
}
function monitor(t) {
  const x0 = 190, y0 = 730, w = 380, h = 200;
  shape(rr(x0 - 14, y0 - 14, w + 28, h + 28, 14), { fill: '#2a2d33', lw: 6 });
  shape(rect(x0, y0, w, h), { fill: C.screen, lw: 4, shade: () => {
    for (let k = 1; k < 4; k++) stroke([[x0, y0 + k * h / 4], [x0 + w, y0 + k * h / 4]], 2, { line: '#22364d', boil: 0 });
    for (let k = 1; k < 6; k++) stroke([[x0 + k * w / 6, y0], [x0 + k * w / 6, y0 + h]], 2, { line: '#22364d', boil: 0 });
    const ax = x0 + 30, ay = y0 + h - 22, gw = w - 60, gh = h - 44;
    stroke([[ax, y0 + 14], [ax, ay], [x0 + w - 16, ay]], 4, { line: '#dce6f0', boil: 0 });
    K.text('\u200EF', ax - 14, y0 + 24, { font: '800 22px Heebo', fill: '#dce6f0' }); K.text('\u200Et', x0 + w - 22, ay + 12, { font: '800 22px Heebo', fill: '#dce6f0' });
    // חדש: עצירה ארוכה, כוח נמוך
    const pm = seg(t, CR0, CR1); if (pm > 0) { const pts = []; for (let i = 0; i <= 40 * pm; i++) { const u = i / 40; pts.push([ax + u * gw * .92, ay - gh * .34 * Math.sin(Math.PI * u) ** .8]); } if (pts.length > 1) stroke(pts, 6, { line: '#5fb0ff', boil: 0 }); }
    // ישן: עצירה מיידית, קוץ גבוה
    const po = seg(t, HIT, HIT + .5); if (po > 0) { const pts = []; for (let i = 0; i <= 30 * po; i++) { const u = i / 30; pts.push([ax + u * gw * .2, ay - gh * .96 * Math.sin(Math.PI * u) ** 1.5]); } if (pts.length > 1) stroke(pts, 6, { line: '#ff5a4a', boil: 0 }); }
  } });
  dot(x0 + w - 14, y0 + h + 6, 4, '#62e07a');
}

// ───────── מכונית בחתך (קואורדינטות מקומיות: חזית ב-0, קרקע ב-0) ─────────
const FW = 300;                                                     // דופן האש
const fx = (x, c) => x >= FW ? x : FW - (FW - x) * (1 - .62 * c);    // אזור הקריסה מתקצר
function railPts(c, y, n = 9) {   // קורה אורכית: אקורדיון שמתקפל לפי c
  const p = []; for (let i = 0; i <= n; i++) { const x = lerp(40, FW, i / n), amp = i % 2 ? 1 : -1; p.push([fx(x, c), y + amp * 20 * c * (i > 0 && i < n ? 1 : 0)]); } return p;
}
function cutCar(t, old) {
  const c = old ? 0 : crush(t), L = lean(t), hl = !old && t >= AT.c4 && t < AT.c4 + 4.2 ? .5 + .5 * Math.sin(q12(t) * 8) : 0, belt = !old && t >= AT.c4 + 4.0 && t < AT.g3;
  const paint = old ? C.old : C.paint, paintS = old ? C.oldS : '#2552a8', paintH = old ? C.oldH : '#8fbaf5';
  const body = [[0, -90], [0, -175], [20, -200], [260, -235], [300, -245], [430, -370], [480, -380], [760, -380], [880, -300], [985, -270], [1000, -200], [1000, -90]].map(([x, y]) => [fx(x, c), y]);
  // רקע פנים התא (בד ריפוד כהה) וחלק אחורי סגור
  fillOnly(body, old ? 'rgba(40,90,60,.30)' : 'rgba(40,70,120,.30)', { boil: 0 });
  shape([[880, -300], [985, -270], [1000, -200], [1000, -90], [880, -90]], { fill: paint, lw: 6, shade: () => { fillOnly(rect(880, -150, 130, 60), paintS, { boil: .1 }); fillOnly(rect(880, -290, 130, 10), paintH, { boil: .1 }); } });
  shape([[972, -262], [996, -258], [998, -214], [976, -214]], { fill: '#e0261e', lw: 4, shade: () => fillOnly(rect(972, -244, 30, 8), '#ffb0a0', { boil: 0 }) });
  // לוח מחוונים ושמשה
  shape([[300, -245], [430, -250], [470, -220], [440, -190], [330, -190]], { fill: '#2d3038', lw: 5, shade: () => dot(410, -232, 6, '#7fd6ff') });
  stroke([[310, -248], [440, -372]], 5, { line: 'rgba(190,230,255,.9)' });
  // מושב אחורי
  shape([[700, -150], [860, -150], [856, -126], [704, -126]], { fill: '#35383f', lw: 4 }); shape([[820, -150], [846, -150], [866, -300], [838, -304]], { fill: '#35383f', lw: 4 });
  // הגה ומושב נהג
  stroke([[470, -228], [400, -176]], 10, { line: '#2d2f35' });
  push(); translate(470, -232); rotate(-.45); shape(ell(0, 0, 14, 46, 18), { fill: null, lw: 9, line: '#1f2126' }); pop();
  shape([[560, -150], [655, -150], [650, -125], [565, -125]], { fill: '#35383f', lw: 5 });
  shape([[630, -150], [656, -150], [676, -312], [648, -318]], { fill: '#35383f', lw: 5 }); shape(rr(640, -360, 40, 46, 12), { fill: '#35383f', lw: 5 });
  dummy(600, -150, L);
  if (!old) { const sh = [600 - Math.sin(L) * 110, -150 - Math.cos(L) * 110], bc = belt && Math.sin(q12(t) * 10) > 0 ? '#ffd23a' : C.belt;
    stroke([[650, -330], [sh[0] + 6, sh[1] + 6], [612, -132]], 12, { line: INK }); stroke([[650, -330], [sh[0] + 6, sh[1] + 6], [612, -132]], 7, { line: bc });
    shape(rr(606, -140, 18, 22, 4), { fill: C.steel, lw: 3 }); shape(rr(640, -342, 22, 26, 5), { fill: '#55585f', lw: 3 }); }
  stroke([[556, -142], [632, -142]], 10, { line: C.belt });
  // כלוב הבטיחות: פלדה חזקה במיוחד
  const cage = [[[FW, -100], [FW, -250]], [[315, -248], [440, -372]], [[440, -374], [770, -374]], [[600, -374], [600, -104]], [[770, -374], [880, -302]], [[300, -104], [900, -104]]];
  for (const sg of cage) { stroke(sg, 22, { line: INK }); stroke(sg, 15, { line: hl ? C.hssH : old ? '#3c6b4c' : C.hss }); stroke(sg.map(([x, y]) => [x - 2, y - 3]), 4, { line: hl ? '#ffffff' : old ? '#5c8f6c' : '#6f9cf0' }); }
  if (hl) for (const sg of cage) glowAt((sg[0][0] + sg[1][0]) / 2, (sg[0][1] + sg[1][1]) / 2, 140, 'rgba(120,180,255,1)', .3 * hl);
  // תא המנוע: רדיאטור, מנוע עם רצועה וגלגלות
  const ex = fx(160, c) + (old ? 0 : 16 * c);
  shape(rr(fx(40, c) - 4, -215, 22, 110, 4), { fill: '#5a6068', lw: 4, shade: () => { for (let y = -210; y < -108; y += 8) stroke([[fx(40, c) - 4, y], [fx(40, c) + 18, y]], 2, { line: '#8a919b', boil: 0 }); } });
  shape(rr(ex - 78, -250, 156, 128, 10), { fill: C.engine, lw: 6, shade: () => { fillOnly(rect(ex + 40, -250, 40, 130), C.engineS, { boil: .2 }); for (let k = 0; k < 6; k++) stroke([[ex - 70, -205 + k * 13], [ex + 30, -205 + k * 13]], 3, { line: '#5c626c', boil: 0 }); } });
  shape(rr(ex - 84, -274, 168, 30, 8), { fill: '#8a929d', lw: 5, shade: () => fillOnly(rect(ex - 84, -274, 168, 8), '#c9ced5', { boil: 0 }) }); for (let k = 0; k < 5; k++) dot(ex - 64 + k * 32, -259, 4.5, '#2b2e34');
  shape(ell(ex - 64, -150, 22, 22, 16), { fill: '#9aa1aa', lw: 4 }); shape(ell(ex - 64, -212, 14, 14, 14), { fill: '#9aa1aa', lw: 4 }); stroke([[ex - 86, -150], [ex - 78, -212], [ex - 50, -212], [ex - 42, -150]], 4, { line: '#1d1d22' });
  K.tube([[ex + 78, -236], [fx(290, c), -236], [fx(290, c), -186]], 8, '#2d2f35', null, { boil: .1 });
  // הקורות האורכיות: אקורדיון עם קפלים, וחום בקיפולים
  if (old) shape(rect(-10, -150, 1000, 36), { fill: '#2a2c31', lw: 6, shade: () => { fillOnly(rect(-10, -150, 1000, 8), '#55585f', { boil: 0 }); for (let x = 20; x < 990; x += 60) dot(x, -132, 5, '#77797f'); } });
  else { for (const [y, w] of [[-128, 26], [-196, 16]]) { const rp = railPts(c, y); K.tube(rp, w, C.rail, '#f4f6f8', { boil: .1 }); for (let i = 1; i < rp.length - 1; i++) dot(rp[i][0], rp[i][1], 4, C.railS); }
    const heat = c * env(t, CR0 + .5, CR1 + 1.5, .5, 1); if (heat > 0) for (let i = 1; i < 9; i++) { const [x, y] = railPts(c, -128)[i]; glowAt(x, y, 46, 'rgba(255,130,40,1)', .55 * heat); } }
  // קורת פגוש, פנס, כנף ומכסה מנוע מתקמט
  shape(rr(fx(0, c) - 8, -172, 36, 100, 8), { fill: old ? C.chrome : '#c9ced5', lw: 5, shade: () => fillOnly(rect(fx(0, c) - 8, -172, 36, 12), '#ffffff', { boil: 0 }) });
  shape(ell(fx(24, c), -190, 18, 12, 12), { fill: '#fff4c6', lw: 4, shade: () => fillOnly(ell(fx(20, c), -193, 6, 4, 8), '#ffffff', { boil: 0 }) });
  const hood = []; for (let i = 0; i <= 12; i++) { const x = lerp(20, 300, i / 12), y = lerp(-200, -245, i / 12) - (i % 2 ? 1 : 0) * 30 * c * Math.sin(Math.PI * i / 12); hood.push([fx(x, c), y]); }
  stroke(hood, 16, { line: INK }); stroke(hood, 10, { line: paint }); stroke(hood.map(([x, y]) => [x, y - 3]), 3, { line: paintH });
  // עור המכונית החתוך: קו עבה בצבע
  const skin = [[300, -245], [430, -370], [480, -380], [760, -380], [880, -300]].map(([x, y]) => [x, y]);
  stroke(skin, 16, { line: INK }); stroke(skin, 10, { line: paint }); stroke(skin.map(([x, y]) => [x, y - 3]), 3, { line: paintH });
  const sill = [[fx(0, c), -92], [1000, -92]]; stroke(sill, 16, { line: INK }); stroke(sill, 10, { line: paintS });
  // גלגלים, בולם קדמי
  stroke([[fx(165, c), -70], [fx(175, c), -200]], 10, { line: '#9aa1aa' });
  wheel(fx(165, c), -70, 72, .4, { white: old }); wheel(810, -70, 72, 1.3, { white: old });
  for (const wx of [fx(165, c), 810]) stroke(arc(wx, -70, 86, 86, Math.PI * 1.05, Math.PI * 1.95, 16), 12, { line: paint });
}
function dummy(hx, hy, L) {
  const sh = [hx - Math.sin(L) * 110, hy - Math.cos(L) * 110], hd = [sh[0] - Math.sin(L) * 60, sh[1] - Math.cos(L) * 60];
  // רגליים
  shape(K.noodle([hx, hy + 4], [500, -150], 0, 30, 26), { fill: C.dummy, lw: 5 }); shape(K.noodle([500, -150], [470, -78], 0, 24, 22), { fill: C.dummy, lw: 5 }); shape(rr(446, -84, 46, 18, 6), { fill: '#2d2f35', lw: 4 });
  dot(500, -150, 8, C.black);
  // גו
  push(); translate(hx, hy); rotate(-L); shape(rr(-26, -118, 52, 122, 14), { fill: C.dummy, lw: 6, shade: () => { fillOnly(rect(8, -118, 20, 122), C.dummyS, { boil: .2 }); stroke([[-26, -60], [26, -60]], 3, { line: C.black, boil: 0 }); } }); pop();
  // יד אל ההגה
  shape(K.noodle(sh, [478 - L * 40, -228 + L * 10], 10, 20, 18), { fill: C.dummy, lw: 5 }); dot(sh[0], sh[1], 7, C.black);
  // ראש עם סמן מטרה
  shape(K.noodle(sh, hd, 0, 16, 16), { fill: '#2d2f35', lw: 4 });
  shape(ell(hd[0], hd[1] - 6, 32, 36, 24), { fill: C.dummy, lw: 6, shade: () => fillOnly(ell(hd[0] + 14, hd[1], 18, 34, 14), C.dummyS, { boil: .2 }) });
  push(); translate(hd[0] - 2, hd[1] - 8); shape(ell(0, 0, 13, 13, 16), { fill: '#ffffff', lw: 3 }); fillOnly([[0, 0], [13, 0], ...arc(0, 0, 13, 13, 0, Math.PI / 2, 6), [0, 13]], C.black, { boil: 0 }); fillOnly([[0, 0], [-13, 0], ...arc(0, 0, 13, 13, Math.PI, Math.PI * 1.5, 6), [0, -13]], C.black, { boil: 0 }); pop();
}

// ───────── מצלמה ─────────
const WIDE = [580, 1150, .95], GC = [790, 1480, 1.4];
const SH = [...K.introShots([650, 1150, .85], [660, 1170, .88], [790, 1330]),
  [PT.sw, WIDE, [580, 1140, .97]],
  [AT.g2 - .1, GC, [790, 1500, 1.54]],
  [AT.c3, WIDE, [580, 1150, .98]],
  [AT.c3 + 4.1, [400, 1170, 1.6], [390, 1170, 1.66]],
  [AT.c4, WIDE, [580, 1140, .97]],
  [AT.c4 + 4.0, [690, 1110, 2.0], [690, 1110, 2.06]],
  [AT.g3 - .1, GC, [790, 1500, 1.54]],
  [AT.c5, WIDE, [580, 1150, .97]],
  [HIT - .05, [930, 1110, 1.9], [930, 1110, 2.0]],
  [AT.g4 - .1, GC, [790, 1500, 1.54]],
  [AT.c6 - .3, WIDE, [580, 1140, 1.0]]];
// הדמויות בקדמת האולם; בתקריבים על המכונית הן יוצאות מהפריים (חיתוך סיטקום)
const offShot = t => (t >= AT.c3 + 4.1 && t < AT.c4) || (t >= AT.c4 + 4.0 && t < AT.g3 - .1) || (t >= HIT - .05 && t < AT.g4 - .1);
K.shake(HIT, .6, 26); K.shake(CR0 + .1, .4, 8);

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    garage(t);
    K.CUBE(400, 1560, .9, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(620, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, .3] });
    K.portalAt(790, 1330, t, 130);
  } else {
    hall(t);
    const old = isOld(t), x = carX(t);
    // פסי מהירות כשהמכונית נוסעת
    const moving = (!old && t < ARR) || (old && t > AT.c5 + 1.2 && t < HIT);
    if (moving) for (let k = 0; k < 7; k++) stroke([[x + 1340 + k * 30, 980 + k * 50], [x + 1500 + k * 50, 980 + k * 50]], 6, { line: '#e9eef5' });
    push(); translate(x, 1380); scale(S); cutCar(t, old); pop();
    if (!old && t > ARR - 3 && t < AT.c3 + 4) { const k = env(t, ARR - 3, AT.c3 + 3.8, .3, .3); if (k > 0 && t < CR0) arrow(x + 820, 820, x + 580, 820, 24 * k, '#ff8a2a'); }
    // שברי זכוכית וניצוצות בפגיעה של הישנה
    if (old && t > HIT && t < HIT + 1.2) for (let k = 0; k < 16; k++) { const ph = (t - HIT) / 1.2, a = -Math.PI / 2 + (hash(k) - .5) * 2.4; dot(B + 10 + Math.cos(a) * 300 * ph, 1260 + Math.sin(a) * 260 * ph + 300 * ph * ph, 6 * (1 - ph), k % 2 ? '#ffd23a' : '#e9eef5'); }
    const talkC = K.talking('CUBE', t), talkG = K.talking('GUY', t), panic = t >= AT.g4 - .2 && t < AT.c6 - .3;
    const ox = offShot(t) ? 3000 : 0;
    K.CUBE(690 + ox, 1700, .58, -1, t, { mood: t >= AT.c6 - .3 ? 'happy' : talkC ? 'explain' : 'deadpan', device: 1, look: [.6, -.3] });
    K.GUY(860 + ox, 1700, .58, 1, t, { mood: panic ? 'panic' : t >= AT.c6 - .3 ? 'calm' : t >= AT.g3 - .1 && t < AT.c5 ? 'proud' : talkG ? 'curious' : 'neutral', look: [.6, -.3], ...(panic ? { armR: [60, -470], armL: [-30, -470] } : {}) });
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'hum', dur: 9, f: 50, v: .1 },
  { t: PT.sw + .3, type: 'rumble', dur: 4.6, v: .35 }, { t: PT.sw + .2, type: 'whoosh', dur: 2, v: .3 },
  { t: CR0, type: 'thump', v: .7, f: 50 }, { t: CR0 + .1, type: 'creak', v: .6 }, { t: CR0 + 1.8, type: 'creak', v: .5 }, { t: CR0 + 3.6, type: 'creak', v: .55 }, { t: CR0 + 5.2, type: 'creak', v: .45 },
  { t: AT.c4 + .2, type: 'ding', m: 81, v: .25 }, { t: AT.c4 + 4.1, type: 'clack', v: .7 },
  { t: OLD + .1, type: 'pop', v: .5 },
  { t: AT.c5 + 1.2, type: 'rumble', dur: 1.8, v: .4 }, { t: AT.c5 + 1.3, type: 'whoosh', dur: 1.7, v: .45 },
  { t: HIT, type: 'crash', v: .9 }, { t: HIT, type: 'slam' }, { t: HIT + .25, type: 'thump', v: .8, f: 90 },
  { t: AT.g4, type: 'sweep', dur: .5, f0: 900, f1: 500, v: .15 },
]);
