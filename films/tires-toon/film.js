// צמיגים ואחיזה: "יותר חריצים, יותר אחיזה, בכל כביש". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, arc, dot, seg, eo, eio, back, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { sky: ['#4ea6e6', '#6cb8ec', '#8fcaf0'], road: '#3a3c44', roadS: '#30323a', lane: '#f4f1e6', curb: '#d6d2c8', walk: '#c9b79a', walkS: '#b09d80',
  body: '#d8322a', bodyS: '#a8241e', bodyH: '#f2715f', chrome: '#dfe4ea', glass: '#7fb8dc', glassH: '#e4f4fb', well: '#141417', tyre: '#252429', tyreS: '#18171b', side: '#36353b',
  rim: '#cfd5dc', rimS: '#98a0ab', bump: '#26262a', head: '#fff3c4', tail: '#e0261e', trunk: '#7a4e2c', leaf: '#3f9a3a', leafS: '#2e7a2c',
  dark: '#252a33', air: '#d3e8f4', airS: '#b9d6e8', asph: '#3d3f47', asphS: '#2f3138', bit: '#1b1a1f', rub: '#2a292e', rubS: '#3b3a41',
  stone: ['#9a8f80', '#b3a690', '#7d756b'], water: '#3f96dc', waterS: '#2c78bd', waterL: '#a3d6f5', orange: '#f06a2a', yellow: '#ffc233' };

// ───────── זמנים ─────────
const HAND = AT.c2 + 3.6, AIR = AT.c2 + 5.3;
const SQZ = t => eio(seg(t, AT.c3 + 1.6, AT.c3 + 3.4)), SHR = t => eio(seg(t, AT.c3 + 4.7, AT.c3 + 5.5));
const SLICK = t => seg(t, END.g3 - .1, END.g3 + .25);
const DRY = t => t >= AT.c5 && t < AT.c5 + 4.9;
const RAIN = AT.c5 + 4.9, WEDGE = t => eio(seg(t, AT.c5 + 5.6, AT.c5 + 6.6)), LIFT = t => 40 * eio(seg(t, AT.c5 + 6.3, AT.c5 + 7.0));
const SLIP = AT.c5 + 6.7;
const wetOf = t => t < AT.c4 ? 0 : t < AT.c5 ? 1 : t < RAIN ? 1 - seg(t, AT.c5, AT.c5 + .6) : 1 + .6 * seg(t, RAIN, RAIN + 1.5);

function arrow(x0, y0, x1, y1, w, col) {
  const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), h = Math.min(L * .45, w * 2.2);
  push(); translate(x0, y0); rotate(a);
  shape([[0, -w / 2], [L - h, -w / 2], [L - h, -w], [L, 0], [L - h, w], [L - h, w / 2], [0, w / 2]], { fill: col, lw: 6 }); pop();
}

// ───────── פרטי גלגל משותפים: חישוק, דיסק בלם, קליפר, אומים ─────────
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
function street(t) {
  K.bands(C.sky, -500, 520);
  for (const [cx, cy, r] of [[180, 160, 70], [700, 260, 90]]) { shape(ell(cx, cy, r, r * .55, 20), { fill: '#ffffff', lw: 0, line: null, alpha: .9 }); shape(ell(cx + r * .6, cy + 8, r * .7, r * .45, 20), { fill: '#ffffff', lw: 0, line: null, alpha: .9 }); }
  for (const [x, w, h, col, win] of [[-300, 360, 760, '#e89a3c', '#4f86b8'], [60, 300, 900, '#d4523a', '#4f86b8'], [360, 420, 700, '#f2c94c', '#4f86b8'], [780, 340, 860, '#3f86c6', '#f6e2b0'], [1120, 400, 760, '#e0743a', '#4f86b8']]) {
    const y0 = 1180 - h; shape(rect(x, y0, w, h), { fill: col, lw: 6, shade: () => fillOnly(rect(x + w - 40, y0, 40, h), 'rgba(0,0,0,.16)', { boil: .1 }) });
    shape(rect(x - 10, y0 - 18, w + 20, 24), { fill: '#f1ebe0', lw: 5 });
    for (let wy = y0 + 70; wy < 960; wy += 130) for (let wx = x + 40; wx < x + w - 60; wx += 100) { shape(rect(wx, wy, 56, 76), { fill: win, lw: 4, shade: () => { fillOnly([[wx + 8, wy], [wx + 22, wy], [wx + 6, wy + 76], [wx - 8, wy + 76]], 'rgba(255,255,255,.45)', { boil: 0 }); stroke([[wx + 28, wy], [wx + 28, wy + 76]], 3, { line: '#f1ebe0', boil: 0 }); } }); shape(rect(wx - 6, wy + 76, 68, 10), { fill: '#f1ebe0', lw: 3 }); }
    // ויטרינה וסוכך בקומת הקרקע
    shape(rect(x + 20, 990, w - 40, 190), { fill: '#2f4a60', lw: 5, shade: () => { fillOnly([[x + 60, 990], [x + 100, 990], [x + 50, 1180], [x + 10, 1180]], 'rgba(255,255,255,.3)', { boil: 0 }); } });
    for (let k = 0; k < Math.floor((w - 20) / 60); k++) shape([[x + 10 + k * 60, 950], [x + 70 + k * 60, 950], [x + 70 + k * 60, 1000], [x + 10 + k * 60, 1000]], { fill: k % 2 ? '#ffffff' : (col === '#3f86c6' ? '#e8503c' : '#2f8a5a'), lw: 4 }); }
  fillOnly(rect(-600, 1180, 2400, 45), C.curb, { boil: 0 }); stroke([[-600, 1180], [1800, 1180]], 6);
  fillOnly(rect(-600, 1225, 2400, 255), C.road, { boil: 0 }); stroke([[-600, 1225], [1800, 1225]], 6);
  for (let i = 0; i < 80; i++) dot(-500 + hash(i) * 2200, 1240 + hash(i * 1.9) * 230, 2 + hash(i * 3) * 3, i % 3 ? C.roadS : '#55575f');
  for (let x = -560; x < 1800; x += 230) fillOnly(rect(x, 1296, 130, 12), C.lane, { boil: .1 });
  // שלולית עם השתקפות
  shape(ell(260, 1440, 150, 18, 30), { fill: '#5a8fbf', lw: 4, shade: () => fillOnly(ell(230, 1436, 80, 5, 16), '#cfe6f7', { boil: 0 }) });
  fillOnly(rect(-600, 1480, 2400, 34), C.curb, { boil: 0 }); stroke([[-600, 1480], [1800, 1480]], 6); stroke([[-600, 1514], [1800, 1514]], 6);
  shape(rr(-40, 1482, 120, 28, 4), { fill: '#4b4d55', lw: 4, shade: () => { for (let k = 0; k < 6; k++) stroke([[-30 + k * 20, 1486], [-30 + k * 20, 1506]], 4, { line: '#25262b', boil: 0 }); } });
  fillOnly(rect(-600, 1514, 2400, 900), C.walk, { boil: 0 });
  for (let k = 0; k < 5; k++) stroke([[-600, 1560 + k * k * 16 + k * 40], [1800, 1560 + k * k * 16 + k * 40]], 4, { line: C.walkS, boil: .3 });
  for (let x = -560; x < 1800; x += 180) stroke([[x, 1514], [x - 60, 1900]], 3, { line: C.walkS, boil: .3 });
  lamp(150, 1520);
  car(660, 1470, 1.6);
}

// ───────── כתם המגע במבט מלמטה (בבועה) ─────────
function footprint(cx, cy, s, t, { slick = 0, wet = 0, flood = 0, hand = 0 } = {}) {
  push(); translate(cx, cy); scale(s);
  const w = 150, h = 190;
  shape(rr(-w / 2, -h / 2, w, h, 34), { fill: C.rub, lw: 6, shade: () => {
    if (slick < 1) { const a = 1 - slick;
      for (const gx of [-38, 0, 38]) fillOnly(rect(gx - 9 * a, -h, 18 * a, h * 2), '#8f8a84', { boil: .2 });
      for (let k = -2; k <= 2; k++) for (const sx of [-1, 1]) stroke([[sx * 44, k * 40 - 10], [sx * 80, k * 40 + 6]], 8 * a, { line: '#8f8a84', boil: .2 });
      if (wet > 0) { for (let k = 0; k < 18; k++) { const ph = (t * .7 + k / 18) % 1; dot([-38, 0, 38][k % 3], lerp(-h / 2 - 10, h / 2 + 30, ph), 7 * wet, C.water); }
        for (let k = 0; k < 10; k++) { const ph = (t * .8 + k / 10) % 1, sx = k % 2 ? 1 : -1, yy = ((k >> 1) - 2) * 40; dot(sx * lerp(44, 104, ph), yy - 10 + ph * 22, 6 * wet, C.water); } } }
    if (flood > 0) fillOnly(rect(-w, -h / 2 - 10, w * 2, (h + 20) * flood), C.water, { boil: .4 });
  } });
  if (hand > 0) { const o = { fill: null, line: '#ffffff', lw: 6 };
    shape(rr(-44, -6, 88, 92, 30), o);
    for (const [fx, fh] of [[-33, 62], [-11, 80], [11, 76], [32, 58]]) shape(rr(fx - 10, -6 - fh, 20, fh + 12, 10), o);
    push(); translate(-44, 40); rotate(-.9); shape(rr(-10, -60, 20, 64, 10), o); pop(); }
  pop();
}
function inset(cx, cy, R, k, draw) {
  if (k <= 0) return;
  push(); translate(cx, cy); scale(back(k, 1.4));
  shape(ell(0, 0, R + 14, R + 14, 40), { fill: '#ffffff', lw: 7 });
  shape(ell(0, 0, R, R, 40), { fill: C.asph, lw: 6, shade: () => { for (let i = 0; i < 40; i++) dot((hash(i) - .5) * R * 2, (hash(i * 3.3) - .5) * R * 2, 3, C.asphS); draw(); } });
  pop();
}

// ───────── עולם A: הגלגל בחתך ─────────
const A = { cx: 600, cy: 960, R: 560, Ri: 492, Rr: 330, road: 1500 };
function fender(cx, cy, Rf, yb, x0, x1) {
  const dx = Math.sqrt(Rf * Rf - (cy - yb) ** 2), a0 = Math.atan2(yb - cy, dx);
  shape([[x0, -900], [x1, -900], [x1, yb], [cx + dx, yb], ...arc(cx, cy, Rf, Rf, a0, -Math.PI - a0, 30).slice(1, -1), [cx - dx, yb], [x0, yb]], { fill: C.body, lw: 8, shade: () => { fillOnly(rect(x0, yb - 90, x1 - x0, 90), C.bodyS, { boil: .2 }); fillOnly(rect(x0, yb - 240, x1 - x0, 18), C.bodyH, { boil: .2 }); fillOnly([[cx - 500, yb - 300], [cx - 420, yb - 300], [cx - 560, yb], [cx - 640, yb]], 'rgba(255,255,255,.22)', { boil: 0 }); } });
  stroke(arc(cx, cy, Rf - 14, Rf - 14, a0, -Math.PI - a0, 40), 22, { line: '#18181c' });
  for (let i = 0; i < 22; i++) { const a = a0 - i / 21 * (Math.PI + 2 * a0); stroke([pol(cx, cy, Rf - 24, a), pol(cx, cy, Rf - 6, a)], 3, { line: '#34343a', boil: 0 }); }
}
function tireCut(t) {
  const { cx, cy, R, Ri, Rr, road } = A;
  K.screenRect(C.dark);
  fender(cx, cy, 620, 380, -800, 2000);
  fillOnly(rect(-800, road, 2800, 1000), C.asph, { boil: 0 });
  for (let i = 0; i < 90; i++) dot(-200 + hash(i) * 1500, road + 20 + hash(i * 2.7) * 500, 4 + hash(i * 5) * 4, C.asphS);
  stroke([[-800, road], [2000, road]], 7);
  const outer = [];
  for (let i = 0; i < 300; i++) { const a = i / 300 * TAU, notch = ((a / TAU * 40) % 1) < .22, r = R - (notch ? 22 : 0);
    outer.push([cx + Math.cos(a) * r, Math.min(cy + Math.sin(a) * r, road)]); }
  shape(outer, { fill: C.tyre, lw: 8, shade: () => fillOnly(ell(cx + 260, cy + 120, 300, 520, 24), C.tyreS, { boil: .3 }) });
  const inner = []; for (let i = 0; i < 120; i++) { const a = i / 120 * TAU; inner.push([cx + Math.cos(a) * Ri, Math.min(cy + Math.sin(a) * Ri, road - 46)]); }
  const airOn = t >= AIR - .1 && t < AT.c3;
  shape(inner, { fill: C.air, lw: 7, shade: () => {
    fillOnly(ell(cx + 200, cy + 160, 240, 380, 20), C.airS, { boil: .3 });
    stroke(arc(cx, cy, Ri - 8, Ri - 8, 0, Math.PI, 60).map(([x, y]) => [x, Math.min(y, road - 54)]), 6, { line: '#8a929d' });
    for (let k = 0; k < 70; k++) { const a = hash(k * 1.7) * TAU + t * (.3 + hash(k) * .4) * (k % 2 ? 1 : -1), r = Rr + 30 + Math.abs(Math.sin(t * (2 + hash(k * 3) * 3) + k)) * (Ri - Rr - 50);
      const x = cx + Math.cos(a) * r, y = Math.min(cy + Math.sin(a) * r, road - 66); dot(x, y, 9, INK); dot(x, y, 6.5, '#ffffff'); }
  } });
  // ply (textile cords), two steel belts under the tread, bead wires at the rim
  stroke(arc(cx, cy, Ri + 6, Ri + 6, 0, TAU, 120).map(([x, y]) => [x, Math.min(y, road - 40)]), 4, { line: '#d9a05a' });
  for (const rb of [Ri + 18, Ri + 30]) for (let i = 0; i < 60; i++) { const a0 = i / 60 * TAU; stroke([pol(cx, cy, rb, a0), pol(cx, cy, rb, a0 + .07)].map(([x, y]) => [x, Math.min(y, road - (Ri + 46 - rb) - 2)]), 4, { line: '#aab1ba', boil: .1 }); }
  for (let i = 0; i < 36; i++) { const [x, y] = pol(cx, cy, Rr + 12, i / 36 * TAU); dot(x, y, 6, '#7f8791'); dot(x - 1.5, y - 1.5, 2.5, '#d7dce2'); }
  rimDetail(cx, cy, Rr, -.2, 8);
  if (airOn) { const p = .5 + .5 * Math.sin(q12(t) * 8);
    for (let k = 0; k < 7; k++) { const a = Math.PI * (.3 + k * .067), r0 = Rr + 30, r1 = Ri - 50 + p * 10; arrow(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r1, Math.min(cy + Math.sin(a) * r1, road - 70), 20, C.yellow); }
    arrow(cx, 700, cx, 880 + p * 20, 44, C.orange); }
  const half = Math.sqrt(R * R - (road - cy) ** 2), hl = (t >= HAND && t < AT.c3) || t >= AT.c6 - .3;
  if (hl) stroke([[cx - half, road + 6], [cx + half, road + 6]], 18 * (.7 + .3 * Math.sin(q12(t) * 6)), { line: C.yellow });
}

// ───────── עולם B: גומי על אספלט, בהגדלה ─────────
const STONES = []; for (let x = 1380, i = 0; x < 2900; i++) { const r = 30 + hash(i * 4.1) * 30; STONES.push([x + r, 1192 + hash(i * 2.3) * 18, r, C.stone[i % 3]]); x += r * 1.75; }
const sTop = x => { let y = 1196; for (const [sx, sy, r] of STONES) { const d = Math.abs(x - sx); if (d < r) y = Math.min(y, sy - Math.sqrt(r * r - d * d)); } return y; };
let FLAT = 2000; for (let x = 1800; x < 2900; x += 4) FLAT = Math.min(FLAT, sTop(x));
function grip(t) {
  K.screenRect('#4d5d7a');
  for (let k = 0; k < 8; k++) stroke([[1000, 200 + k * 120], [3400, 200 + k * 120]], 4, { line: '#5b6c8c', boil: .3 });
  push(); translate(1800, 1150); scale(2.6); translate(-1800, -1150);
  fillOnly(rect(1000, 1120, 2400, 1200), C.bit, { boil: 0 });
  for (const [sx, sy, r, col] of STONES) shape(spline(Array.from({ length: 9 }, (_, i) => pol(sx, sy, r * (.86 + .16 * hash(sx + i)), i / 9 * TAU)), true, 3), { fill: col, lw: 6, shade: () => { fillOnly(ell(sx + r * .4, sy + r * .35, r * .7, r * .6, 14), 'rgba(0,0,0,.2)', { boil: .3 }); fillOnly(ell(sx - r * .35, sy - r * .5, r * .3, r * .15, 10), 'rgba(255,255,255,.4)', { boil: .2 }); } });
  fillOnly(rect(1000, 1196, 2400, 1200), C.bit, { boil: 0 });
  for (let i = 0; i < 150; i++) { const x = 1300 + hash(i) * 1600, y = 1215 + hash(i * 2.1) * 260, r = 6 + hash(i * 7) * 14; shape(spline(Array.from({ length: 7 }, (_, j) => pol(x, y, r * (.8 + .3 * hash(i * 9 + j)), j / 7 * TAU)), true, 3), { fill: C.stone[i % 3], lw: 2.5, alpha: .85 }); }
  const k = SQZ(t), sh = SHR(t) * (1 + .08 * Math.sin(q12(t) * 10)), X0 = 1800, X1 = 2900, TOP = 700;
  const bot = []; for (let x = X1; x >= X0 + 30; x -= 6) bot.push([x + sh * 6, FLAT - 3 + k * .9 * (sTop(x) - (FLAT - 3))]);
  const slab = [[X0 + 60 * sh, TOP], [X1 + 60 * sh, TOP], [X1 + 6 * sh, FLAT], ...bot, [X0 + 6 * sh, FLAT - 16], [X0 + 2 + 20 * sh, FLAT - 50], [X0 + 60 * sh, TOP]];
  shape(slab, { fill: C.rub, lw: 8, shade: () => { for (let i = 0; i < 70; i++) dot(X0 + hash(i) * (X1 - X0) + sh * 20, TOP + hash(i * 3.1) * (FLAT - TOP), 2 + hash(i * 9) * 3, C.rubS);
    for (let y = TOP + 40; y < FLAT - 30; y += 50) stroke([[X0 + 40 + sh * 40, y], [X1, y + 12]], 3, { line: '#46454d', boil: .4 }); } });
  stroke(bot, 5, { line: '#6a6872' });
  if (k > .2) for (const [sx, sy, r] of STONES) if (sx > 1820 && sx < 2850) dot(sx - r * .5, sy - r * .86, 3 * k, C.yellow);
  if (sh > .05) { arrow(1880, 1060, 1880 + 110 * sh, 1060, 22, C.orange);
    for (const [sx, sy, r] of STONES) if (sx > 1850 && sx < 2800 && sy - r < FLAT + 24) arrow(sx + 18, sy - r * .55, sx + 18 - 34 * sh, sy - r * .55, 8, C.yellow); }
  pop();
  shape(rr(1540, 1150, 240, 46, 14), { fill: C.stone[1], lw: 6 });
}

// ───────── עולם C: גלגל מתגלגל על כביש רטוב ─────────
const Cc = { cx: 3480, cy: 802, R: 480, Rr: 280, road: 1270 };
const theta = t => { const w = 1.4; if (t < SLIP) return w * t; const d = t - SLIP, D = 1.1; return w * SLIP + w * (d < D ? d - d * d / (2 * D) : D / 2); };
function rolling(t) {
  const { cx, cy, R, Rr, road } = Cc, th = theta(t), v = 672, wet = wetOf(t), gk = 1 - SLICK(t), lift = LIFT(t), rain = t >= RAIN;
  K.screenRect('#2f3a4f');
  fillOnly(rect(2400, 500, 2400, 800), '#283246', { boil: 0 });
  for (let k = 0; k < 9; k++) { const x = 4400 - ((t * v * .5 + k * 260) % 2200), y = 540 + hash(k) * 600; stroke([[x, y], [x + 120 + hash(k * 3) * 120, y]], 6, { line: '#4f5d78', boil: .3 }); }
  fender(cx, cy, 540, 300, 2400, 4800);
  fillOnly(rect(2400, road, 2400, 140), wet > 0 ? '#34363e' : C.asph, { boil: 0 });
  for (let i = 0; i < 40; i++) { const x = 2400 + (((hash(i) * 2400 - t * v) % 2400) + 2400) % 2400; dot(x, road + 16 + hash(i * 2.2) * 110, 4 + hash(i * 5) * 4, C.asphS); }
  stroke([[2400, road], [4800, road]], 7);
  shape(rect(2400, 1410, 2400, 40), { fill: C.curb, lw: 7 });
  fillOnly(rect(2400, 1450, 2400, 1000), C.walk, { boil: 0 }); stroke([[2400, 1450], [4800, 1450]], 6);
  const half = Math.sqrt(Math.max(0, R * R - (road - lift - cy) ** 2));
  tyre(cx, cy, R, th, { flatY: road - lift, depth: gk, blocks: 28, sidewall: .76 });
  if (wet > 0 && gk > .5) for (let k = 0; k < 28; k++) { const a = th + .12 / 28 * TAU + k / 28 * TAU, sn = Math.sin(a), c = Math.cos(a);
    if (sn > .55 && c < .2) { const r = R - 16; shape(ell(cx + c * r, Math.min(cy + sn * r, road - 14), 13, 11, 10), { fill: C.water, lw: 3 }); } }
  rimDetail(cx, cy, Rr, th, 7);
  if (wet > 0) { const hw = 16 * wet, lead = cx + half, trail = cx - half;
    const rip = x => Math.sin((x + t * v) * .03) * 2.5;
    const ahead = []; for (let x = lead - 10; x <= 4800; x += 20) ahead.push([x, road - hw + rip(x)]);
    shape([...ahead, [4800, road], [lead - 10, road]], { fill: C.water, lw: 5 });
    const behindH = gk > .5 ? hw * .35 : hw;
    const beh = []; for (let x = 2400; x <= trail + 10; x += 20) beh.push([x, road - behindH + rip(x)]);
    shape([...beh, [trail + 10, road], [2400, road]], { fill: C.water, lw: 5 });
    const wk = WEDGE(t);
    if (wk > 0) { if (lift > 2) fillOnly(rect(trail, road - lift - 2, 2 * half, lift + 2), C.water, { boil: .3 });
      shape([[lead + 90 * wk, road - hw], [lead - 10, road - hw - 30 * wk], [lead - 10 - 2 * half * wk, road - lift], [lead - 10 - 2 * half * wk, road], [lead + 90 * wk, road]], { fill: C.water, lw: 5 }); }
    if (gk > .5) for (let k = 0; k < 16; k++) { const ph = (t * 1.6 + k / 16) % 1, sx = trail + 30, sy = road - 30, x = sx - 520 * ph - hash(k) * 60, y = sy - 300 * ph * (.6 + hash(k * 3)) + 420 * ph * ph;
      if (y < road) shape(ell(x, y, 11 * (1 - ph * .5), 9 * (1 - ph * .5), 10), { fill: C.waterL, lw: 4 }); }
    for (let k = 0; k < 6; k++) { const ph = (t * 1.3 + k / 6) % 1, x = lead + 40 + ph * 120, y = road - hw - 50 * ph + 90 * ph * ph; if (y < road) dot(x, y, 7, C.waterL); }
  }
  if (rain) for (let k = 0; k < 60; k++) { const ph = (t * 1.8 + hash(k * 1.3)) % 1, x = 2900 + hash(k) * 1500 + ph * 120, y = 200 + ph * 1300;
    stroke([[x, y], [x + 18, y + 60]], 4, { line: '#cfe3f0' }); }
}
const INC = [3700, 760, 150];
function insetC(t) {
  const k = t >= AT.c4 + 3.8 && t < RAIN ? eo(seg(t, AT.c4 + 3.8, AT.c4 + 4.1)) : 0;
  inset(...INC, k, () => {
    const dry = DRY(t);
    footprint(0, 0, .95, t, { slick: SLICK(t), wet: dry ? 0 : 1 });
    if (dry && t > AT.c5 + 2.8) { push(); translate(58, -70); stroke([[0, 0], [0, 120]], 6); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) fillOnly(rect(i * 18, j * 18, 18, 18), (i + j) % 2 ? INK : '#fff', { boil: .2 }); pop(); }
  });
}

// ───────── מצלמה ─────────
const WA = [560, 1000, .95], WC = [3480, 900, .95];
const SH = [...K.introShots([650, 1150, .85], [660, 1170, .88], [948, 1440]),
  [PT.sw, WA, [560, 980, 1.0]],
  [AT.g2 - .1, [340, 1380, 1.6], [340, 1380, 1.64]],
  [AT.c3, [1840, 800, 1.15], [1850, 790, 1.18]],
  [AT.c3 + 1.5, [2150, 960, 1.5], [2160, 960, 1.55]],
  [AT.c4, WC, [3490, 890, 1.0]],
  [AT.g3 - .1, [3300, 1260, 1.6], [3300, 1260, 1.64]],
  [AT.c5, WC, [3490, 900, .98]],
  [RAIN, [3820, 1150, 1.4], [3830, 1150, 1.44]],
  [AT.g4 - .1, [3300, 1260, 1.55], [3300, 1260, 1.58]],
  [AT.c6 - .3, WA, [560, 980, 1.0]]];
K.shake(SLIP, .6, 16); K.shake(AT.g4, .5, 12);

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    street(t);
    K.CUBE(400, 1560, .9, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(620, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, .3] });
    K.portalAt(948, 1310, t, 150);
  } else {
    const st = t < AT.c3 ? 'A' : t < AT.c4 ? 'B' : t < AT.c6 - .3 ? 'C' : 'A', talkC = K.talking('CUBE', t), talkG = K.talking('GUY', t);
    if (st === 'A') {
      tireCut(t);
      const hk = t >= AT.c6 - .3 ? 1 : t >= HAND && t < AT.c3 ? eo(seg(t, HAND, HAND + .3)) : 0;
      if (hk > 0) { stroke([[360, 900], [470, 1490]], 6, { line: '#ffffff' }); inset(300, 790, 160, hk, () => footprint(0, 0, 1.0, t, { hand: 1 })); }
      K.CUBE(260, 1600, .5, 1, t, { mood: t >= AT.c6 - .3 ? 'happy' : talkC ? 'explain' : 'deadpan', device: 1, look: [.5, -.6] });
      K.GUY(400, 1600, .5, -1, t, { mood: t >= AT.c6 - .3 ? 'calm' : talkG ? 'curious' : 'neutral', look: [.5, -.7] });
    } else if (st === 'B') {
      grip(t);
      K.CUBE(1610, 1152, .4, 1, t, { mood: talkC ? 'explain' : 'deadpan', device: 1, look: [.8, -.2] });
      K.GUY(1725, 1152, .4, -1, t, { mood: SQZ(t) > .5 ? 'surprised' : 'curious', look: [.8, -.1] });
    } else {
      rolling(t);
      const panic = t >= SLIP - .2, sl = panic ? Math.sin((t - SLIP) * 5) * 46 : 0;
      K.CUBE(3200, 1450, .5, 1, t, { mood: talkC ? 'explain' : 'deadpan', device: 1, look: [.6, -.5] });
      K.GUY(3340 + sl, 1450, .5, -1, t, { mood: panic ? 'panic' : t >= AT.g3 - .1 && t < AT.c5 ? 'proud' : talkG ? 'curious' : 'neutral', look: [.6, -.5], lean: panic ? Math.sin((t - SLIP) * 5) * .12 : 0 });
      insetC(t);
    }
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'hum', dur: 9, f: 60, v: .12 },
  { t: PT.sw + .4, type: 'hiss', dur: 2.5, v: .1 },
  { t: HAND, type: 'pop', v: .5 },
  { t: AIR, type: 'hiss', dur: 3.2, v: .18 }, { t: AIR + .1, type: 'thump', v: .5, f: 60 },
  { t: AT.c3 + 1.6, type: 'creak', v: .45 }, { t: AT.c3 + 4.7, type: 'creak', v: .5 },
  { t: AT.c4, type: 'rumble', dur: 8, v: .3 }, { t: AT.c4 + .3, type: 'splash', v: .35 }, { t: AT.c4 + 3.8, type: 'pop', v: .5 }, { t: AT.c4 + 4.2, type: 'splash', v: .4 },
  { t: END.g3 - .05, type: 'pop', v: .7 },
  { t: AT.c5, type: 'rumble', dur: 9, v: .3 }, { t: AT.c5 + 3.0, type: 'ding', m: 84, v: .25 },
  { t: RAIN, type: 'hiss', dur: 6, v: .22 }, { t: AT.c5 + 5.6, type: 'splash', v: .5 },
  { t: SLIP, type: 'sweep', dur: 1.4, f0: 900, f1: 260, v: .3 }, { t: SLIP + .1, type: 'whoosh', dur: 1.2, v: .4 },
]);
