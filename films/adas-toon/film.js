// מערכות סיוע לנהג: "רכב ששומר מרחק ונתיב לבד הוא רכב אוטונומי". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, arc, dot, seg, eo, ei, eio, back, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { body: '#eef1f4', bodyS: '#b9c2cc', bodyH: '#ffffff', chrome: '#dfe4ea', well: '#141417', tyre: '#252429', tyreS: '#18171b', side: '#36353b',
  rim: '#cfd5dc', rimS: '#98a0ab', bump: '#26262a', head: '#fff3c4', tail: '#e0261e',
  sky: ['#4ea6e6', '#6cb8ec', '#8fcaf0', '#b5dcf4'], asph: '#3d3f47', asphS: '#30323a', grass: '#4fa64a', grassS: '#3d8a3a', line: '#f4f1e6',
  dash: '#26282e', dashS: '#1c1d22', pillar: '#2e3036', roof: '#c9c3b8', roofS: '#b3ac9f', hud: '#7dff9a', radar: '#ff8a3d', echo: '#ffd23a', warn: '#ff3b30',
  lead: '#2f6fd6', leadS: '#2152a8', cone: '#ff7a1a' };
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }
const pol = (cx, cy, r, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
function rimDetail(cx, cy, Rr, rot, lw = 6) {
  // שפת החישוק והחבית הפנימית הכהה
  shape(ell(cx, cy, Rr, Rr, 56), { fill: C.rim, lw, shade: () => fillOnly(ell(cx + Rr * .35, cy + Rr * .3, Rr * .8, Rr * .8, 30), C.rimS, { boil: .2 }) });
  stroke(arc(cx, cy, Rr * .955, Rr * .955, -2.7, -1.5, 20), Math.max(3, Rr * .03), { line: '#ffffff', boil: .2 });
  shape(ell(cx, cy, Rr * .9, Rr * .9, 56), { fill: '#3d424a', lw: lw * .7 });
  // דיסק הבלם עם חורי קירור, והכובע שלו
  shape(ell(cx, cy, Rr * .76, Rr * .76, 50), { fill: '#9aa0a8', lw: lw * .7, shade: () => {
    fillOnly(ell(cx + Rr * .2, cy + Rr * .2, Rr * .7, Rr * .7, 30), '#80868f', { boil: .2 });
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + rot * .0, r = Rr * (i % 2 ? .62 : .54); const [x, y] = pol(cx, cy, r, a + rot); dot(x, y, Rr * .022, '#454a52'); }
    stroke(ell(cx, cy, Rr * .7, Rr * .7, 40).concat([[cx + Rr * .7, cy]]), 2, { line: '#b8bdc4', boil: .2 }); } });
  shape(ell(cx, cy, Rr * .4, Rr * .4, 30), { fill: '#7c828b', lw: lw * .6 });
  // קליפר אדום (לא מסתובב)
  const ca0 = -2.75, ca1 = -1.95, band = [...arc(cx, cy, Rr * .84, Rr * .84, ca0, ca1, 14), ...arc(cx, cy, Rr * .5, Rr * .5, ca1, ca0, 14)];
  shape(band, { fill: '#d8262a', lw: lw * .8, shade: () => { fillOnly(arc(cx, cy, Rr * .82, Rr * .82, ca0, ca1, 14).concat(arc(cx, cy, Rr * .74, Rr * .74, ca1, ca0, 14)), '#ff6a5a', { boil: .2 }); } });
  for (const a of [ca0 + .15, ca1 - .15]) { const [x, y] = pol(cx, cy, Rr * .67, a); shape(ell(x, y, Rr * .045, Rr * .045, 10), { fill: '#c9ced5', lw: 3 }); }
  // חמישה חישורים כפולים
  for (let k = 0; k < 5; k++) { const a = rot + k / 5 * TAU;
    for (const d of [-.17, .17]) { const b = a + d * .55;
      shape([pol(cx, cy, Rr * .2, b - .07), pol(cx, cy, Rr * .88, b - .05), pol(cx, cy, Rr * .88, b + .05), pol(cx, cy, Rr * .2, b + .07)], { fill: '#e8ecf0', lw: lw * .7, shade: () => fillOnly([pol(cx, cy, Rr * .2, b + .01), pol(cx, cy, Rr * .88, b + .01), pol(cx, cy, Rr * .88, b + .05), pol(cx, cy, Rr * .2, b + .07)], '#b4bbc4', { boil: .2 }) }); } }
  // טבור, לוגו ואומים
  shape(ell(cx, cy, Rr * .22, Rr * .22, 30), { fill: '#d7dce2', lw: lw * .7 });
  for (let k = 0; k < 5; k++) { const [x, y] = pol(cx, cy, Rr * .15, rot + k / 5 * TAU + .6); shape(ell(x, y, Rr * .035, Rr * .035, 6), { fill: '#8d949e', lw: 2.5 }); }
  shape(ell(cx, cy, Rr * .08, Rr * .08, 16), { fill: '#2f3a4a', lw: 3 }); dot(cx - Rr * .02, cy - Rr * .02, Rr * .02, '#9cc3e6');
  // שסתום אוויר
  const [vx, vy] = pol(cx, cy, Rr * .93, rot + .63); push(); translate(vx, vy); rotate(rot + .63); shape(rr(-Rr * .02, -Rr * .03, Rr * .09, Rr * .06, 3), { fill: '#3a3a40', lw: 3 }); pop();
}
// צמיג: סוליה עם בלוקים וחריצים, דופן עם כיתוב מובלט. flatY חותך את התחתית לכתם מגע
function tyre(cx, cy, R, rot, { flatY = 1e9, depth = 1, blocks = 30, sidewall = .8 } = {}) {
  const out = []; for (let i = 0; i < 360; i++) { const a = i / 360 * TAU, u = (((a - rot) / TAU * blocks) % 1 + 1) % 1, r = R - (u < .24 ? R * .065 * depth : 0);
    out.push([cx + Math.cos(a) * r, Math.min(cy + Math.sin(a) * r, flatY)]); }
  shape(out, { fill: C.tyre, lw: 7, shade: () => { fillOnly(ell(cx + R * .35, cy + R * .25, R * .85, R * .95, 30), C.tyreS, { boil: .2 });
    for (let k = 0; k < blocks; k++) { const a = rot + (k + .62) / blocks * TAU; if (depth > .3) stroke([pol(cx, cy, R * .87, a), pol(cx, cy, Math.min(R * .97, R), a + .02)], 2.5, { line: '#46454c', boil: .1 }); } } });
  shape(ell(cx, cy, R * sidewall, R * sidewall, 50), { fill: C.side, lw: 5, shade: () => {
    fillOnly(ell(cx + R * .25, cy + R * .2, R * .7, R * .7, 30), '#2c2b31', { boil: .2 });
    for (let k = 0; k < 14; k++) { const a = rot + 3.6 + k * .07; stroke([pol(cx, cy, R * (sidewall - .07), a), pol(cx, cy, R * (sidewall - .02), a)], 3, { line: '#55545c', boil: .1 }); }
    for (let k = 0; k < 10; k++) { const a = rot + .6 + k * .08; stroke([pol(cx, cy, R * (sidewall - .07), a), pol(cx, cy, R * (sidewall - .02), a)], 3, { line: '#55545c', boil: .1 }); }
    stroke(arc(cx, cy, R * (sidewall - .01), R * (sidewall - .01), -2.6, -1.7, 16), 3, { line: '#5c5b63', boil: .2 }); } });
}

// ───────── פתיחה: רחוב ומכונית ─────────
function wheel(cx, cy, R, rot) { tyre(cx, cy, R, rot); rimDetail(cx, cy, R * .62, rot, 4); }
function car(x, yG, s) {
  push(); translate(x, yG); scale(s);
  // צל מגע מתחת למכונית
  fillOnly(ell(510, -4, 560, 26, 40), 'rgba(10,8,20,.35)', { boil: 0 });
  const body = [[0, -110], [4, -225], [30, -262], [200, -296], [330, -316], [430, -420], [520, -452], [770, -452], [880, -410], [960, -330], [1010, -300], [1016, -160], [1000, -110]];
  shape(body, { fill: C.body, lw: 7, shade: () => {
    fillOnly(rect(-20, -170, 1060, 70), C.bodyS, { boil: .2 });
    fillOnly([[60, -272], [330, -302], [330, -292], [60, -260]], C.bodyH, { boil: .1 });
    fillOnly([[520, -446], [770, -446], [760, -436], [530, -436]], C.bodyH, { boil: .1 });
    for (const x0 of [140, 560]) fillOnly([[x0, -290], [x0 + 40, -290], [x0 - 30, -130], [x0 - 70, -130]], 'rgba(255,255,255,.22)', { boil: 0 });   // השתקפויות
    fillOnly(rect(-20, -250, 1060, 6), C.bodyS, { boil: .1 }); } });
  stroke([[20, -238], [1010, -246]], 3, { line: '#ff8f7f' });
  // קשתות גלגלים עם ריפוד פלסטיק שחור
  for (const wx of [180, 820]) { shape(arc(wx, -100, 132, 132, Math.PI, TAU, 26), { fill: '#202024', lw: 6 }); shape(arc(wx, -100, 122, 122, Math.PI, TAU, 26), { fill: C.well, lw: 4 }); }
  // חלונות עם פנים הרכב: משענות ראש והגה
  shape([[400, -318], [905, -318], [905, -310], [400, -310]], { fill: C.chrome, lw: 3 });
  const W1 = [[404, -322], [470, -414], [528, -436], [640, -436], [640, -322]], W2 = [[660, -436], [765, -436], [850, -404], [900, -322], [660, -322]];
  for (const w of [W1, W2]) shape(w, { fill: '#4d6f86', lw: 6, shade: () => {
    shape(rr(w[0][0] + (w === W1 ? 150 : 40), -400, 56, 80, 18), { fill: '#2b2f36', lw: 3 });
    if (w === W1) { stroke(arc(480, -350, 44, 44, -2.6, -.6, 12), 8, { line: '#22252b' }); }
    fillOnly(w, 'rgba(160,210,240,.45)', { boil: 0 });
    const x0 = w[0][0]; fillOnly([[x0 + 70, -440], [x0 + 120, -440], [x0 + 60, -320], [x0 + 10, -320]], 'rgba(255,255,255,.7)', { boil: .1 }); fillOnly([[x0 + 140, -440], [x0 + 156, -440], [x0 + 96, -320], [x0 + 80, -320]], 'rgba(255,255,255,.6)', { boil: .1 }); } });
  shape(rect(640, -436, 20, 114), { fill: '#24242a', lw: 4 });
  // תפרי דלתות, ידיות, מכסה דלק, פס תחתון
  for (const lx of [398, 650, 905]) stroke([[lx, -310], [lx - 4, -118]], 3.5);
  stroke([[330, -316], [300, -226]], 3); stroke([[960, -330], [990, -226]], 3);
  for (const hx of [560, 800]) shape(rr(hx, -292, 58, 16, 7), { fill: C.chrome, lw: 4, shade: () => fillOnly(rect(hx, -292, 58, 5), '#ffffff', { boil: 0 }) });
  shape(ell(950, -272, 18, 15, 14), { fill: C.bodyS, lw: 3.5 });
  shape(rr(300, -132, 410, 22, 8), { fill: '#2b2b30', lw: 4 });
  // מראה צד
  shape([[352, -346], [420, -356], [424, -318], [358, -314]], { fill: C.body, lw: 5, shade: () => fillOnly(rect(352, -330, 80, 20), C.bodyS, { boil: .1 }) }); shape(rect(404, -320, 14, 14), { fill: '#222', lw: 3 });
  // פנס קדמי (רפלקטור ועדשה), פנס ערפל, גריל ולוחית
  shape([[6, -238], [72, -262], [86, -232], [10, -212]], { fill: '#e8edf2', lw: 5, shade: () => { fillOnly(ell(44, -238, 24, 14, 14), C.head, { boil: 0 }); fillOnly(ell(38, -242, 9, 6, 10), '#ffffff', { boil: 0 }); } });
  glowAt(30, -236, 60, 'rgba(255,248,210,1)', .35);
  shape(rr(-6, -176, 104, 56, 16), { fill: C.bump, lw: 6, shade: () => { for (let k = 0; k < 4; k++) stroke([[4, -164 + k * 11], [60, -164 + k * 11]], 3, { line: '#45454c', boil: .1 }); } });
  shape(ell(78, -146, 12, 9, 12), { fill: '#fff6d0', lw: 3 });
  shape(rr(926, -176, 100, 56, 16), { fill: C.bump, lw: 6 }); shape(rr(990, -160, 24, 10, 4), { fill: '#ff6b3a', lw: 3 });
  // פנס אחורי בשני חלקים
  shape([[986, -306], [1014, -300], [1016, -248], [990, -248]], { fill: C.tail, lw: 5, shade: () => { fillOnly(rect(986, -276, 40, 12), '#ffb0a0', { boil: 0 }); } });
  stroke([[470, -452], [800, -452]], 6, { line: '#1d1d22' });                                 // מסילות גג
  wheel(180, -100, 100, .2); wheel(820, -100, 100, .9);
  pop();
}
function lamp(x, yG) {
  shape(rect(x - 10, yG - 760, 20, 760), { fill: '#3b4a5a', lw: 5, shade: () => fillOnly(rect(x + 2, yG - 760, 8, 760), '#2b3744', { boil: .1 }) });
  shape(rr(x - 22, yG - 40, 44, 40, 6), { fill: '#3b4a5a', lw: 5 });
  shape(quad([x, yG - 760], [x + 10, yG - 840], [x + 90, yG - 830], 10), { fill: null, lw: 10, line: '#3b4a5a' });
  shape([[x + 60, yG - 834], [x + 130, yG - 834], [x + 118, yG - 808], [x + 72, yG - 808]], { fill: '#3b4a5a', lw: 5 }); shape(ell(x + 95, yG - 804, 22, 8, 12), { fill: '#fff4c6', lw: 3 });
}

// ───────── פתיחה: חניון ─────────
function parkingLot(t) {
  K.bands(C.sky, -500, 640);
  for (const [cx, cy, r] of [[200, 200, 80], [820, 330, 100]]) { shape(ell(cx, cy, r, r * .5, 20), { fill: '#ffffff', lw: 0, line: null, alpha: .9 }); shape(ell(cx + r * .6, cy + 8, r * .7, r * .42, 20), { fill: '#ffffff', lw: 0, line: null, alpha: .9 }); }
  // קניון: חזית זכוכית
  shape(rect(-400, 560, 2000, 600), { fill: '#d8d2c6', lw: 7, shade: () => fillOnly(rect(-400, 560, 2000, 60), '#e9503c', { boil: 0 }) });
  shape(rect(-360, 660, 1900, 430), { fill: '#4e7fa6', lw: 6, shade: () => { for (let x = -360; x < 1560; x += 120) stroke([[x, 660], [x, 1090]], 5, { line: '#d8d2c6', boil: 0 }); stroke([[-360, 860], [1540, 860]], 5, { line: '#d8d2c6', boil: 0 });
    for (let x = -340; x < 1560; x += 240) fillOnly([[x, 660], [x + 40, 660], [x - 60, 1090], [x - 100, 1090]], 'rgba(255,255,255,.3)', { boil: 0 }); } });
  for (const x of [-200, 140, 980]) { shape(rect(x - 10, 900, 20, 280), { fill: '#7a4e2c', lw: 5 }); shape(K.curls(x, 860, 90, 8, 16, x), { fill: '#3f9a3a', lw: 6, shade: () => fillOnly(ell(x + 30, 880, 60, 60, 16), '#2e7a2c', { boil: .2 }) }); }
  fillOnly(rect(-600, 1160, 2400, 900), C.asph, { boil: 0 }); stroke([[-600, 1160], [1800, 1160]], 6);
  for (let i = 0; i < 90; i++) dot(-500 + hash(i) * 2200, 1180 + hash(i * 1.9) * 700, 2 + hash(i * 3) * 3, i % 3 ? C.asphS : '#55575f');
  for (let x = -500; x < 1800; x += 420) { fillOnly([[x, 1170], [x + 14, 1170], [x - 60, 1560], [x - 80, 1560]], C.line, { boil: .1 }); }
  fillOnly(rect(-600, 1600, 2400, 14), C.line, { boil: .1 });
  // עגלת קניות
  push(); translate(120, 1240); shape([[0, 0], [130, 0], [120, 70], [14, 70]], { fill: null, lw: 6, line: '#9aa1aa' }); for (let k = 1; k < 5; k++) stroke([[k * 26, 0], [k * 24 + 2, 70]], 3, { line: '#9aa1aa' }); stroke([[130, 0], [150, -20]], 6, { line: '#d8262a' }); dot(26, 86, 10, INK); dot(110, 86, 10, INK); pop();
  car(660, 1470, 1.6);
  // מכ"ם מאחורי סמל הגריל, ומצלמה ליד המראה
  push(); translate(660, 1470); scale(1.6);
  shape(rr(16, -214, 44, 30, 10), { fill: '#2b2e34', lw: 4, shade: () => { fillOnly(rect(20, -208, 36, 6), '#7d8590', { boil: 0 }); dot(38, -199, 4, '#c9ced5'); } });
  shape([[520, -446], [560, -446], [556, -428], [524, -428]], { fill: '#1d1f24', lw: 3 }); dot(540, -437, 3, '#6fa8e8');
  pop();
}

// ───────── בפנים: מבט מכסא הנהג ─────────
const VX = 540, HZ = 760, HB = 1215, D0 = 14, KX = 233;               // אופק, חזית מכסה המנוע, פיקסלים למטר בעומק D0
const sy = d => HZ + (HB - HZ) * D0 / d, sx = (X, d) => VX + X * KX * D0 / d, ss = d => D0 / d;
// מצב הנסיעה לאורך הזמן
const AEB = AT.c3 + 5.0;
function leadD(t) {   // מרחק לרכב שלפנים (מטרים)
  if (t < AT.c3) return 32;
  if (t < AEB) return lerp(32, 22, eio(seg(t, AT.c3 + .5, AT.c3 + 3.4)));
  if (t < AT.c4) return lerp(22, 13.5, eo(seg(t, AEB, AEB + 1.6)));
  if (t < AT.c6 - .3) return lerp(13.5, 40, eio(seg(t, AT.c4, AT.c4 + 2)));
  return 32;
}
const leadBrake = t => (t > AT.c3 + .5 && t < AT.c3 + 3.4) || (t > AEB - .3 && t < AEB + 2.2);
const ownBrake = t => (t > AT.c3 + 1.2 && t < AT.c3 + 3.6) || (t > AEB + .2 && t < AEB + 2.4);
const warnOn = t => t > AEB - .2 && t < AEB + 1.4 && Math.floor(t * 6) % 2 === 0;
function drift(t) {   // היסט רוחבי (מטרים)
  if (t >= AT.c4 && t < AT.g3) return 1.05 * eio(seg(t, AT.c4 + .2, AT.c4 + 2.3)) * (1 - eio(seg(t, AT.c4 + 2.6, AT.c4 + 4.2)));
  if (t >= AT.c5 + 4.6 && t < AT.c6 - .3) return 1.3 * eio(seg(t, AT.c5 + 4.6, AT.g4 + .4));
  return 0;
}
const works = t => t >= AT.c5 - .3 && t < AT.c6 - .3;
const lost = t => works(t) && t > AT.c5 + 1.6;
const speedV = t => ownBrake(t) ? 6 : 24;
let ROAD_POS = 0, LASTT = 0;
const roadPos = t => { // מרחק מצטבר, מחושב לפי זמן כך שהוא דטרמיניסטי
  let p = 0; for (let u = 0; u < t; u += 1 / 24) p += speedV(u) / 24; return p; };
function road(t) {
  const ox = drift(t), P_ = roadPos(t);
  K.bands(C.sky, 0, HZ + 4);
  // גבעות ועצים רחוקים
  shape([[-200, HZ], [-200, HZ - 60], [150, HZ - 110], [420, HZ - 50], [700, HZ - 120], [1000, HZ - 70], [1300, HZ - 90], [1300, HZ]], { fill: '#6aa76a', lw: 5 });
  fillOnly(rect(-300, HZ, 1700, HB - HZ + 200), C.grass, { boil: 0 });
  // הכביש: שני נתיבים
  const L = 3.6, edgeL = -1.8 - L - ox, edgeR = 1.8 + .5 - ox;
  shape([[sx(edgeL, 200), sy(200)], [sx(edgeR, 200), sy(200)], [sx(edgeR, 5), sy(5)], [sx(edgeL, 5), sy(5)]], { fill: C.asph, lw: 5 });
  for (let i = 0; i < 40; i++) { const d = 6 + ((i * 7.3 - P_) % 120 + 120) % 120; dot(sx((hash(i) - .5) * 6 - ox, d), sy(d), 3 * ss(d) * 3, C.asphS); }
  // קווי נתיב: מקוטע משמאל, רצוף מימין; באזור עבודות הקו מחוק
  const fade = works(t) ? .25 : 1;
  for (let k = 0; k < 30; k++) { const d0 = 6 + ((k * 12 - P_) % 360 + 360) % 360, d1 = d0 + 6; if (d0 > 200) continue;
    shape([[sx(-1.8 - ox - .08, d0), sy(d0)], [sx(-1.8 - ox + .08, d0), sy(d0)], [sx(-1.8 - ox + .08, d1), sy(d1)], [sx(-1.8 - ox - .08, d1), sy(d1)]], { fill: C.line, lw: 0, line: null, alpha: works(t) && hash(k + 3) > .4 ? .15 : fade }); }
  shape([[sx(1.8 - ox - .08, 5), sy(5)], [sx(1.8 - ox + .08, 5), sy(5)], [sx(1.8 - ox + .08, 200), sy(200)], [sx(1.8 - ox - .08, 200), sy(200)]], { fill: C.line, lw: 0, line: null, alpha: fade });
  // מעקה בטיחות ועמודים
  stroke([[sx(edgeR + .6, 6), sy(6) - 60], [sx(edgeR + .6, 200), sy(200) - 2]], 8, { line: '#c9ced5' });
  for (let k = 0; k < 14; k++) { const d = 6 + ((k * 15 - P_) % 210 + 210) % 210; const x = sx(edgeR + .6, d), y = sy(d); stroke([[x, y], [x, y - 70 * ss(d) * 1.6]], 6 * Math.max(.4, ss(d)), { line: '#8a919b' }); }
  // תמרור מהירות בצד
  { const d = 6 + ((60 - P_) % 300 + 300) % 300; if (d < 160) { const x = sx(edgeR + 1.5, d), y = sy(d), s = ss(d) * 1.8; stroke([[x, y], [x, y - 160 * s]], 5 * s + 1, { line: '#8a919b' }); shape(ell(x, y - 190 * s, 40 * s, 40 * s, 24), { fill: '#ffffff', lw: 4, shade: () => fillOnly(ell(x, y - 190 * s, 40 * s, 40 * s, 24).concat([]), 'rgba(0,0,0,0)', {}) }); shape(ell(x, y - 190 * s, 40 * s, 40 * s, 24), { fill: null, lw: 8 * s + 2, line: '#e0261e' }); K.text('\u200E90', x, y - 190 * s, { font: `800 ${Math.max(8, 34 * s)}px Heebo`, fill: INK });
      if (t >= AT.c2 + 5 && !lost(t)) { const b = 52 * s; stroke([[x - b, y - 190 * s - b], [x + b, y - 190 * s - b], [x + b, y - 190 * s + b], [x - b, y - 190 * s + b], [x - b, y - 190 * s - b]], 4, { line: C.hud }); } } }
  // אזור עבודות: קונוסים ומחסום
  if (works(t)) { for (let k = 0; k < 10; k++) { const d = 9 + k * 7 - ((P_ * .0) % 7); const x = sx(.9 - ox - k * .05, d), y = sy(d), s = ss(d) * 2.2; if (d > 90) continue;
      shape([[x - 18 * s, y], [x + 18 * s, y], [x + 5 * s, y - 50 * s], [x - 5 * s, y - 50 * s]], { fill: C.cone, lw: 4, shade: () => fillOnly(rect(x - 20 * s, y - 32 * s, 40 * s, 8 * s), '#ffffff', { boil: 0 }) }); }
    const d = 46, x = sx(.4 - ox, d), y = sy(d), s = ss(d) * 2.2; shape(rect(x - 90 * s, y - 60 * s, 180 * s, 34 * s), { fill: '#ffffff', lw: 4, shade: () => { for (let i = 0; i < 6; i++) fillOnly([[x - 90 * s + i * 34 * s, y - 60 * s], [x - 74 * s + i * 34 * s, y - 60 * s], [x - 90 * s + i * 34 * s + 18 * s, y - 26 * s], [x - 106 * s + i * 34 * s + 18 * s, y - 26 * s]], '#e0261e', { boil: 0 }); } });
    for (const sx_ of [-70, 70]) stroke([[x + sx_ * s, y - 26 * s], [x + sx_ * s, y]], 4, { line: '#555' }); }
  return { ox, edgeR };
}
function leadCar(t, ox) {
  if (works(t)) return;
  const d = leadD(t), x = sx(-ox, d), y = sy(d), s = ss(d) * 1.0, w = 1.8 * KX * s, h = w * .78;
  fillOnly(ell(x, y, w * .62, 10 * s + 3, 20), 'rgba(10,8,20,.4)', { boil: 0 });
  for (const sx_ of [-1, 1]) shape(rr(x + sx_ * w * .36 - w * .09, y - h * .2, w * .18, h * .22, 6 * s), { fill: C.tyre, lw: 4 });
  shape([[x - w / 2, y - h * .14], [x - w / 2, y - h * .55], [x - w * .38, y - h], [x + w * .38, y - h], [x + w / 2, y - h * .55], [x + w / 2, y - h * .14]], { fill: C.lead, lw: 5, shade: () => { fillOnly(rect(x - w / 2, y - h * .3, w, h * .2), C.leadS, { boil: .1 }); fillOnly(rect(x - w / 2, y - h * .6, w, h * .04), '#8fbaf5', { boil: 0 }); } });
  shape([[x - w * .34, y - h * .62], [x + w * .34, y - h * .62], [x + w * .3, y - h * .92], [x - w * .3, y - h * .92]], { fill: '#4d6f86', lw: 4, shade: () => fillOnly([[x - w * .2, y - h * .92], [x - w * .1, y - h * .92], [x - w * .2, y - h * .62], [x - w * .3, y - h * .62]], 'rgba(255,255,255,.5)', { boil: 0 }) });
  const br = leadBrake(t);
  for (const sx_ of [-1, 1]) { shape(rr(x + sx_ * w * .4 - w * .09, y - h * .52, w * .18, h * .12, 4 * s), { fill: br ? '#ff3b30' : '#a8201a', lw: 4 }); if (br) glowAt(x + sx_ * w * .4, y - h * .46, 60 * s + 10, 'rgba(255,60,40,1)', .7); }
  if (br) shape(rr(x - w * .12, y - h * .97, w * .24, h * .05, 3), { fill: '#ff3b30', lw: 3 });
  shape(rr(x - w * .14, y - h * .36, w * .28, h * .12, 3), { fill: '#f2d24a', lw: 3 });
  shape(rr(x - w * .5, y - h * .2, w, h * .1, 4), { fill: '#2b2e34', lw: 4 });
  return { x, y, w, h, d };
}
function sensors(t, lc, ox) {
  // מכ"ם: גלים יוצאים מהחזית, הד חוזר מהרכב שלפנים
  const radarOn = t >= PT.sw && !(t >= AT.c2 + 5 && t < AT.g2) && !lost(t), focus = t < AT.c2 + 5 ? 1 : .55;
  if (radarOn && lc) { for (let k = 0; k < 4; k++) { const ph = (t * 1.1 + k / 4) % 1, ry = lerp(0, HB - lc.y, ph), rx = ry * 1.1 + 20;
      stroke(arc(VX, HB, rx, ry, Math.PI * 1.2, Math.PI * 1.8, 20), 6, { line: C.radar, alpha: (1 - ph) * focus }); }
    for (let k = 0; k < 3; k++) { const ph = (t * 1.1 + k / 3 + .5) % 1, ry = lerp(10, HB - lc.y, ph), rx = ry * .5 + 12;
      stroke(arc(lc.x, lc.y, rx, ry, Math.PI * .3, Math.PI * .7, 14), 5, { line: C.echo, alpha: (1 - ph) * focus }); } }
  // מצלמה: חרוט ראייה וזיהוי קווים
  if (t >= AT.c2 + 5) { const good = !lost(t), col = good ? C.hud : '#9a9a9a', drifting = t >= AT.c4 + .8 && t < AT.c4 + 2.6;
    for (const X of [-1.8, 1.8]) { const pts = []; for (let d = 7; d <= 60; d += 3) pts.push([sx(X - ox, d), sy(d)]);
      const c = drifting && X > 0 ? '#ffb02e' : col; stroke(pts, 10, { line: c, alpha: good ? .75 : .35 }); }
    if (!good) for (const d of [14, 26]) K.text('?', sx(1.8 - ox, d), sy(d) - 40 * ss(d) * 2, { font: '800 60px Heebo', fill: '#ffffff', outlineW: 8 });
    if (lc && good) { const b = [lc.x - lc.w * .6, lc.y - lc.h * 1.1, lc.x + lc.w * .6, lc.y + 6]; stroke([[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]], [b[0], b[1]]], 5, { line: C.hud }); } }
}
function cabin(t) {
  // שמשה: מסגרת, עמודים, תקרה ומגני שמש
  shape([[-100, -200], [1180, -200], [1180, 470], [980, 420], [540, 400], [100, 420], [-100, 470]], { fill: C.roof, lw: 7, shade: () => fillOnly(rect(-100, 380, 1300, 60), C.roofS, { boil: .1 }) });
  for (const sx_ of [-1, 1]) { push(); translate(540, 0); scale(sx_, 1); shape([[-560, 430], [-430, 410], [-520, 1330], [-640, 1330]], { fill: C.pillar, lw: 7, shade: () => fillOnly([[-470, 410], [-440, 410], [-530, 1330], [-560, 1330]], '#3d4047', { boil: .1 }) });
    shape([[-420, 420], [-210, 404], [-214, 500], [-410, 520]], { fill: C.roofS, lw: 5 }); pop(); }
  // מצלמה מאחורי המראה, והמראה
  const camK = t >= AT.c2 + 4.6 && t < AT.g2 ? 1 : 0;
  shape([[490, 420], [590, 420], [600, 520], [480, 520]], { fill: camK ? 'rgba(40,44,52,.55)' : '#1d1f24', lw: 5, shade: () => { fillOnly(rect(480, 500, 130, 8), '#3a3d44', { boil: 0 });
    if (camK) { shape(rr(500, 486, 80, 14, 3), { fill: '#2f8a4a', lw: 3, shade: () => { for (let k = 0; k < 7; k++) fillOnly(rect(506 + k * 10, 486, 4, 4), '#e3c25a', { boil: 0 }); } }); shape(rr(526, 478, 28, 12, 2), { fill: '#16171b', lw: 2 });
      for (const [r, c] of [[30, '#9aa1aa'], [24, '#2a2d33'], [17, '#1b2a44'], [10, '#3466a8']]) shape(ell(540, 452, r, r, 24), { fill: c, lw: 3 }); dot(533, 445, 4, '#d6ecff'); }
    else dot(540, 470, 7, '#3a3d44'); } });
  if (camK) { const g = env(t, AT.c2 + 4.6, AT.g2, .4, .3); shape([[540, 452], [sx(-3, 18), sy(18)], [sx(3, 18), sy(18)]], { fill: 'rgba(200,255,215,.16)', lw: 3, line: C.hud, alpha: g }); }
  stroke([[540, 520], [540, 560]], 10, { line: '#2b2e34' });
  shape(rr(430, 556, 220, 70, 24), { fill: '#2b2e34', lw: 6 }); shape(rr(442, 566, 196, 50, 18), { fill: '#a9c7dc', lw: 4, shade: () => { fillOnly([[480, 566], [500, 566], [470, 616], [450, 616]], 'rgba(255,255,255,.6)', { boil: 0 }); fillOnly(rect(442, 600, 196, 16), '#8fb0c4', { boil: 0 }); } });
  // מכסה המנוע
  shape([[-100, HB + 30], [200, HB], [880, HB], [1180, HB + 30], [1180, 1330], [-100, 1330]], { fill: C.body, lw: 7, shade: () => { fillOnly(rect(-100, 1240, 1300, 90), C.bodyS, { boil: .1 }); fillOnly([[300, HB + 6], [780, HB + 6], [760, HB + 18], [320, HB + 18]], '#ffffff', { boil: 0 }); fillOnly([[-100, HB + 40], [1180, HB + 40], [1180, HB + 60], [-100, HB + 60]], 'rgba(120,180,230,.35)', { boil: 0 }); stroke([[260, HB + 10], [180, 1330]], 3, { line: C.bodyS }); stroke([[820, HB + 10], [900, 1330]], 3, { line: C.bodyS }); } });
  // לוח המחוונים
  shape([[-100, 1310], [1180, 1310], [1180, 2000], [-100, 2000]], { fill: C.dash, lw: 8, shade: () => { fillOnly(rect(-100, 1310, 1300, 30), '#3a3d44', { boil: 0 }); for (const x of [600, 760]) shape(rr(x, 1380, 120, 30, 10), { fill: '#16171b', lw: 4, shade: () => { for (let k = 0; k < 6; k++) stroke([[x + 10 + k * 18, 1384], [x + 10 + k * 18, 1406]], 3, { line: '#33353b', boil: 0 }); } }); } });
  shape(rr(150, 1340, 300, 130, 30), { fill: '#101216', lw: 5, shade: () => { for (const [x, c] of [[230, '#5fb0ff'], [370, '#ff9a3a']]) { shape(ell(x, 1405, 48, 48, 24), { fill: '#0b0c0f', lw: 3 }); stroke(arc(x, 1405, 40, 40, Math.PI * .8, Math.PI * 2.2, 20), 4, { line: '#3a3d44', boil: 0 }); const a = Math.PI * (.9 + .9 * (c === '#5fb0ff' ? (ownBrake(t) ? .4 : .7) : .5)); stroke([[x, 1405], pol(x, 1405, 38, a)], 4, { line: c, boil: 0 }); } } });
  stroke([[-100, 1346], [1180, 1346]], 2, { line: '#45484f' });
  shape(rr(470, 1350, 120, 90, 10), { fill: '#101216', lw: 5, shade: () => { fillOnly(rr(478, 1358, 104, 74, 6), '#173a5c', { boil: 0 }); for (let k = 0; k < 3; k++) fillOnly(rect(490, 1372 + k * 18, 60 + k * 10, 8), '#5fb0ff', { boil: 0 }); } });
}
function wheelAndHud(t) {
  // הגה עם חישורים, לוגו וכפתורים; מסתובב בדחיפה
  const nudge = t >= AT.c4 + 2.3 && t < AT.c4 + 4.2 ? -.28 * Math.sin(Math.PI * seg(t, AT.c4 + 2.3, AT.c4 + 4.2)) : 0, cx = 300, cy = 1580;
  push(); translate(cx, cy); rotate(nudge);
  shape(ell(0, 0, 230, 230, 60), { fill: null, lw: 40, line: INK }); shape(ell(0, 0, 230, 230, 60), { fill: null, lw: 30, line: '#2b2d33' }); stroke(arc(0, 0, 232, 232, -2.6, -1.2, 20), 6, { line: '#4a4d55' });
  for (const a of [Math.PI, 0, Math.PI / 2]) shape([[Math.cos(a - .12) * 70, Math.sin(a - .12) * 70], [Math.cos(a - .1) * 215, Math.sin(a - .1) * 215], [Math.cos(a + .1) * 215, Math.sin(a + .1) * 215], [Math.cos(a + .12) * 70, Math.sin(a + .12) * 70]], { fill: '#33353c', lw: 5 });
  shape(ell(0, 0, 86, 74, 30), { fill: '#2b2d33', lw: 6, shade: () => { shape(ell(0, -4, 30, 18, 20), { fill: C.chrome, lw: 3 }); } });
  for (const sx_ of [-1, 1]) for (let k = 0; k < 2; k++) dot(sx_ * 130, -10 + k * 24, 7, '#5a5d66');
  if (nudge) { stroke(arc(0, 0, 270, 270, -2.2, -1.5, 12), 10, { line: '#ffb02e' }); }
  pop();
  // תצוגה עילית על השמשה
  const hx = 300, hy = 1110, a = .9;
  push(); translate(hx, hy);
  K.text(`\u200E${ownBrake(t) ? 63 : 90}`, -70, 0, { font: '800 52px Heebo', fill: C.hud });
  K.text('\u200Ekm/h', -70, 38, { font: '700 20px Heebo', fill: C.hud });
  // מרווח לרכב שלפנים: פסים
  for (let k = 0; k < 3; k++) fillOnly(rect(20, 14 - k * 16, 50 + k * 14, 9), C.hud, { boil: 0 });
  K.text('\u200E2.0 s', 60, -40, { font: '800 24px Heebo', fill: C.hud });
  if (t >= AT.c4 + 4.6 && t < AT.g3) { stroke(arc(130, -10, 26, 26, Math.PI, TAU, 12), 5, { line: C.hud }); for (const s_ of [-1, 1]) shape(rr(130 + s_ * 26 - 7, -20, 14, 24, 6), { fill: C.hud, lw: 2 }); }
  pop();
  if (warnOn(t) || (t >= AT.c5 + 5 && t < AT.c6 - .3 && Math.floor(t * 5) % 2 === 0)) { shape(rr(hx - 150, hy - 140, 300, 70, 16), { fill: C.warn, lw: 5 }); shape([[hx - 20, hy - 82], [hx + 20, hy - 82], [hx, hy - 128]], { fill: '#ffffff', lw: 3 }); K.text('!', hx, hy - 100, { font: '800 30px Heebo', fill: C.warn }); }
}

// ───────── מצלמה ─────────
const WIDE = [540, 930, 1.15], GC = [780, 1150, 1.7];
const SH = [...K.introShots([650, 1150, .85], [660, 1170, .88], [720, 1180]),
  [PT.sw, WIDE, [540, 925, 1.17]],
  [AT.c2 + .2, [540, 1050, 1.6], [540, 1040, 1.66]],
  [AT.c2 + 5.0, [540, 520, 2.2], [540, 520, 2.3]],
  [AT.g2 - .1, GC, [800, 1150, 1.74]],
  [AT.c3, WIDE, [540, 925, 1.18]],
  [AT.c4, WIDE, [540, 930, 1.15]],
  [AT.c4 + 2.0, [330, 1360, 1.4], [330, 1360, 1.45]],
  [AT.g3 - .1, GC, [800, 1150, 1.74]],
  [AT.c5, WIDE, [540, 925, 1.18]],
  [AT.g4 - .1, GC, [800, 1150, 1.74]],
  [AT.c6 - .3, WIDE, [540, 925, 1.17]]];
K.shake(AEB + .2, .6, 18); K.shake(AT.g4, .5, 12);
const offShot = t => (t >= AT.c2 + .2 && t < AT.g2 - .1) || (t >= AT.c4 + 2.0 && t < AT.g3 - .1);

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    parkingLot(t);
    K.CUBE(400, 1560, .9, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(620, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, .3] });
    K.portalAt(720, 1180, t, 120);
  } else {
    const { ox } = road(t), lc = leadCar(t, ox);
    sensors(t, lc, ox);
    cabin(t);
    wheelAndHud(t);
    const ox2 = offShot(t) ? 3000 : 0, talkC = K.talking('CUBE', t), talkG = K.talking('GUY', t);
    const sleep = t >= AT.g3 - .1 && t < AT.g4 - .15, panic = t >= AT.g4 - .15 && t < AT.c6 - .3, lurch = env(t, AEB + .2, AEB + 1.2, .1, .6);
    K.CUBE(660 + ox2 - 20 * lurch, 1312, .42, 1, t, { mood: t >= AT.c6 - .3 ? 'happy' : talkC ? 'explain' : 'deadpan', device: 1, look: [-.3, -.6], lean: -.15 * lurch });
    K.GUY(800 + ox2 - 30 * lurch, 1312, .42, -1, t, { mood: panic ? 'panic' : sleep ? 'calm' : t >= AT.c6 - .3 ? 'calm' : talkG ? 'curious' : 'neutral', look: [-.4, -.6], lean: sleep ? .35 : .18 * lurch, blink: sleep && t > AT.g3 + 1.2 ? true : undefined });
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'hum', dur: 9, f: 60, v: .1 },
  { t: PT.sw + .3, type: 'rumble', dur: 34, v: .18 },
  { t: AT.c2 + .4, type: 'sweep', dur: 3.5, f0: 1400, f1: 1500, v: .06 },
  { t: AT.c2 + 5.1, type: 'beep', f: 2200, v: .2 }, { t: AT.c2 + 5.4, type: 'beep', f: 2600, v: .2 },
  { t: AT.c3 + 1.2, type: 'hiss', dur: 1.6, v: .15 },
  { t: AEB - .2, type: 'alarm', dur: 1.4, v: .3 }, { t: AEB + .2, type: 'hiss', dur: 2.0, v: .3 }, { t: AEB + .3, type: 'thump', v: .6, f: 70 },
  { t: AT.c4 + 1.0, type: 'beep', f: 1800, v: .25 }, { t: AT.c4 + 1.3, type: 'beep', f: 1800, v: .25 }, { t: AT.c4 + 2.4, type: 'creak', v: .3 },
  { t: AT.c5 + 1.6, type: 'beep', f: 900, v: .2 },
  { t: AT.c5 + 5.0, type: 'alarm', dur: 2.6, v: .3 },
]);
