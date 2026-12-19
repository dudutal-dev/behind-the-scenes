// דיפרנציאל: "כשגלגל אחד מסתובב בבוץ, כל כוח המנוע הולך אליו". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, quad, dot, seg, eo, eio, lerp, clamp, hash, TAU, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { car: '#2f74d0', carS: '#1f55a3', carT: '#6fa6ec', glass: '#25465e', glassH: '#9cc6e0', trim: '#2a2b30', tyre: '#1f1e21', tyreS: '#141315', tread: '#3a393e',
  light: '#e0262a', lightH: '#ff9a84', chrome: '#e8edf2', chromeS: '#a9b2bb',
  sky: ['#3f93db', '#5aa6e3', '#79b9ea', '#9fcdf0'], hill: '#5fae4e', hillS: '#478f3a', tree: '#2f8a3e', trunk: '#7a4f2c', dirt: '#b07a45', dirtS: '#8e5f33', mud: '#5b3a1e', mudH: '#8a6038',
  iron: '#5f6b78', ironS: '#46505b', ironH: '#8995a3', cav: '#2a2826', steel: '#c3ccd6', steelS: '#8f9aa6', steelH: '#f2f6fa', gear: '#d2d8de', gearS: '#9aa4ae', oil: '#3a2c1c',
  bg: '#3c5a74', floor: '#2d3138', inner: '#4f8fd6', outer: '#f08a2c', brake: '#d9342b' };
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }

// ───────── מהירויות: [התושבת, הגלגל השמאלי (הפנימי), הימני] ─────────
const TURN = t => (t >= AT.c2 + .8 && t < AT.g2 - .2) || (t >= AT.c4 + .4 && t < AT.g3 - .3) || t >= AT.c6 + .3;
const MUD = t => t >= AT.g3 + .6 && t < AT.c6 + .3;
function target(t) {
  if (t < PT.sw) return [1.6, 3.2, 0];                                  // הפתיחה: גלגל אחד בבוץ
  if (MUD(t)) return [1.3, 2.6, 0];
  if (TURN(t)) return [1, .72, 1.28];
  return [1, 1, 1];
}
const FPS = 24, NT = Math.ceil(K.DUR * FPS) + 2, PH = [[0, 0, 0]], SP = [[1.6, 3.2, 0]];
{ let s = SP[0]; for (let i = 1; i < NT; i++) { const g = target(i / FPS); s = s.map((v, k) => lerp(v, g[k], .12)); SP.push(s); PH.push(PH[i - 1].map((v, k) => v + s[k] / FPS)); } }
const at = t => { const i = clamp(Math.floor(t * FPS), 0, NT - 1); return { ph: PH[i], sp: SP[i] }; };
const force = t => MUD(t) ? .14 : .62;

// ───────── עזרים ─────────
function bolt(x, y, r = 9) { shape(ell(x, y, r, r, 10), { fill: C.steel, lw: 3, shade: () => fillOnly(ell(x + r * .3, y + r * .3, r * .7, r * .7, 8), C.steelS, { boil: .1 }) }); }
// גלגל שיניים משופע במבט מהצד: טרפז עם שיניים שזזות לפי הסיבוב
function bevelV(x0, x1, y0, y1, narrow, ph, col = C.gear) {   // narrow: 1 = הצד הצר מימין
  const k = .22 * (y1 - y0), pts = narrow > 0 ? [[x0, y0], [x1, y0 + k], [x1, y1 - k], [x0, y1]] : [[x0, y0 + k], [x1, y0], [x1, y1], [x0, y1 - k]];
  shape(pts, { fill: col, lw: 5, shade: () => {
    const n = 12, h = (y1 - y0) / n, off = ((ph * 3) % 1 + 1) % 1;
    for (let i = -1; i <= n; i++) { const y = y0 + (i + off) * h; fillOnly(rect(x0 - 5, y, x1 - x0 + 10, h * .45), C.gearS, { boil: .1 }); }
    fillOnly(rect(narrow > 0 ? x0 : x1 - 10, y0, 10, y1 - y0), C.steelH, { boil: .1 }); } });
}
function bevelH(x0, x1, y0, y1, ph) {    // הפיניון, שוכב
  const k = .2 * (x1 - x0);
  shape([[x0, y0], [x1, y0], [x1 - k, y1], [x0 + k, y1]], { fill: C.gear, lw: 5, shade: () => {
    const n = 8, w = (x1 - x0) / n, off = ((ph * 3) % 1 + 1) % 1;
    for (let i = -1; i <= n; i++) fillOnly(rect(x0 + (i + off) * w, y0 - 5, w * .45, y1 - y0 + 10), C.gearS, { boil: .1 }); } });
}
function spurFace(x, y, r, n, a, col = C.gear) {
  const p = []; for (let i = 0; i < n * 4; i++) { const u = i / (n * 4) * TAU + a, rr_ = (i % 4 < 2) ? r : r * .84; p.push([x + Math.cos(u) * rr_, y + Math.sin(u) * rr_]); }
  shape(p, { fill: col, lw: 5, shade: () => { fillOnly(ell(x + r * .25, y + r * .25, r * .8, r * .8, 30), C.gearS, { boil: .1 }); fillOnly(ell(x - r * .3, y - r * .35, r * .3, r * .16, 16), C.steelH, { boil: .1 }); } });
  shape(ell(x, y, r * .42, r * .42, 24), { fill: C.steelS, lw: 4 });
  for (let i = 0; i < 4; i++) { const u = a + i * TAU / 4; dot(x + Math.cos(u) * r * .6, y + Math.sin(u) * r * .6, 6, C.steelS); }
}
// צמיג במבט מאחור: גוש שחור עם בלוקי סוליה שזזים
function tyreBack(x, yTop, w, h, ph, mud = 0) {
  shape(rr(x - w / 2, yTop, w, h, 34), { fill: C.tyre, lw: 7, shade: () => {
    const n = 9, hh = h / n, off = ((ph * 2) % 1 + 1) % 1;
    for (let i = -1; i <= n; i++) { const y = yTop + (i + off) * hh; fillOnly([[x - w / 2 + 12, y], [x - 4, y + hh * .2], [x - 4, y + hh * .5], [x - w / 2 + 12, y + hh * .3]], C.tread, { boil: .1 }); fillOnly([[x + 4, y + hh * .2], [x + w / 2 - 12, y], [x + w / 2 - 12, y + hh * .3], [x + 4, y + hh * .5]], C.tread, { boil: .1 }); }
    fillOnly(rect(x + w * .28, yTop, w * .25, h), C.tyreS, { boil: .1 });
    if (mud) fillOnly(rect(x - w / 2, yTop + h * .55, w, h * .5), C.mud, { boil: .3 }); } });
}
function mudSpray(t, x, y, k, dir = -1, s = 1) {
  if (k <= 0) return;
  for (let i = 0; i < 14; i++) { const ph = (t * 1.8 + hash(i * 3.3)) % 1, a = -Math.PI / 2 + dir * (.4 + hash(i * 5.1) * .9), v = (260 + hash(i) * 200) * s;
    const px = x + Math.cos(a) * v * ph, py = y + Math.sin(a) * v * ph + 420 * s * ph * ph;
    shape(ell(px, py, (9 + hash(i * 7) * 8) * s, (7 + hash(i * 9) * 6) * s, 10), { fill: C.mud, lw: 3, alpha: k * (1 - ph * .5) }); }
}

// ───────── פתיחה: רכב תקוע בבוץ, מבט מאחור ─────────
function country(t) {
  K.bands(C.sky, -900, 900);
  fillOnly(ell(-60, 300, 140, 50, 24), '#ffffff', { boil: .3 }); fillOnly(ell(40, 270, 100, 56, 24), '#ffffff', { boil: .3 }); fillOnly(ell(820, 420, 120, 40, 24), '#ffffff', { boil: .3 });
  shape(K.spline([[-900, 1100], [-500, 860], [-100, 980], [300, 830], [800, 960], [1300, 840], [1800, 1000], [1800, 1300], [-900, 1300]], true, 8), { fill: C.hill, lw: 6, shade: () => fillOnly(rect(-900, 1040, 2800, 300), C.hillS, { boil: .2 }) });
  for (const [x, s] of [[-180, 1], [60, .8], [980, 1.1], [1200, .85]]) { shape(rect(x - 14 * s, 1110 - 120 * s, 28 * s, 140 * s), { fill: C.trunk, lw: 5 });
    shape(K.curls(x, 1110 - 190 * s, 90 * s, 7, 12 * s), { fill: C.tree, lw: 6, shade: () => fillOnly(ell(x + 40 * s, 1110 - 160 * s, 70 * s, 90 * s, 20), '#246d31', { boil: .2 }) }); }
  for (let x = -400; x < 1600; x += 140) shape(rect(x, 1060, 22, 110), { fill: '#a8794a', lw: 4 });
  for (const y of [1080, 1130]) shape(rect(-420, y, 2040, 16), { fill: '#c08d5a', lw: 4 });
  fillOnly(rect(-900, 1170, 2800, 1800), C.dirt, { boil: 0 }); stroke([[-900, 1170], [1900, 1170]], 6);
  for (let k = 0; k < 80; k++) dot(-400 + hash(k * 3.1) * 2200, 1190 + hash(k * 7.7) * 900, 3 + hash(k) * 4, C.dirtS);
  for (let k = 0; k < 14; k++) { const x = -300 + hash(k * 2.2) * 1700, y = 1220 + hash(k * 4.4) * 500; shape(ell(x, y, 10 + hash(k) * 10, 6 + hash(k) * 5, 10), { fill: '#c9c1b2', lw: 3 }); }
}
const CX = 380, GY = 1560;
function carBack(t) {
  const { ph } = at(t), jig = Math.sin(q12(t) * 50) * 2.2;
  push(); translate(CX, GY);
  shape(ell(-290, -6, 190, 40, 36), { fill: C.mud, lw: 6, shade: () => fillOnly(ell(-330, -18, 90, 10, 20), C.mudH, { boil: .2 }) });
  // ציר אחורי ודיפרנציאל
  K.tube([[-260, -112], [260, -112]], 30, C.ironS, C.ironH);
  shape(ell(0, -112, 66, 60, 30), { fill: C.iron, lw: 7, shade: () => { fillOnly(ell(18, -96, 54, 50, 24), C.ironS, { boil: .2 }); fillOnly(ell(-22, -134, 18, 10, 12), C.ironH, { boil: .1 }); } });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; dot(Math.cos(a) * 50, -112 + Math.sin(a) * 45, 5, C.steelS); }
  tyreBack(-290, -236, 124, 262, ph[1], 1); tyreBack(290, -262, 124, 262, ph[2]);
  translate(0, jig);
  // מרכב אחורי: כנפיים, דלת תא מטען, פגוש, לוחית, פנסים, חלון עם חוטי הפשרה, ספוילר
  shape([...K.spline([[-345, -170], [-352, -330], [-330, -450], [-250, -470], [250, -470], [330, -450], [352, -330], [345, -170]], false, 6), [345, -150], [-345, -150]], { fill: C.car, lw: 7, shade: () => {
    fillOnly(rect(-400, -250, 800, 110), C.carS, { boil: .2 }); fillOnly(rect(-330, -455, 660, 14), C.carT, { boil: .2 }); fillOnly(rect(250, -470, 110, 320), C.carS, { boil: .2 }); } });
  stroke([[-300, -420], [-290, -300], [290, -300], [300, -420]], 4, { line: C.carS });
  shape(rr(-360, -240, 720, 90, 26), { fill: C.trim, lw: 6, shade: () => { fillOnly(rect(-360, -175, 720, 25), '#1a1b1f', { boil: .2 }); for (const s of [-1, 1]) fillOnly(rr(s * 300 - 22, -214, 44, 16, 6), '#c9302c', { boil: .1 }); } });
  shape(rr(-110, -372, 220, 56, 8), { fill: '#fbfbf6', lw: 5, shade: () => fillOnly(rect(-110, -372, 30, 56), '#2a5bc8', { boil: .1 }) });
  for (let i = 0; i < 6; i++) shape(rect(-58 + i * 26, -356, 14, 26), { fill: '#2b2b33', lw: 0, line: null });
  for (const s of [-1, 1]) { const x = s * 262;
    shape(rr(x - 72, -432, 144, 54, 14), { fill: C.light, lw: 6, shade: () => { fillOnly(rect(x - 72, -432, 144, 16), C.lightH, { boil: .1 }); fillOnly(rect(x - s * 40 - 18, -404, 36, 14), '#ffffff', { boil: .1 }); } });
    glowAt(x, -405, 90, 'rgba(255,90,70,1)', .3); }
  shape(ell(0, -440, 34, 14, 16), { fill: C.chrome, lw: 4, shade: () => fillOnly(ell(-8, -445, 16, 5, 10), '#ffffff', { boil: .1 }) });
  shape([[-258, -468], [-205, -640], [205, -640], [258, -468]], { fill: C.car, lw: 7, shade: () => fillOnly(rect(150, -660, 120, 200), C.carS, { boil: .2 }) });
  shape([[-220, -490], [-180, -615], [180, -615], [220, -490]], { fill: C.glass, lw: 6, shade: () => {
    for (let i = 1; i < 6; i++) stroke([[-200 + i * 4, -490 - i * 20], [200 - i * 4, -490 - i * 20]], 2, { line: '#5c7f97' });
    fillOnly([[-120, -615], [-70, -615], [-140, -490], [-190, -490]], C.glassH, { boil: .1 }); fillOnly([[60, -615], [80, -615], [20, -490], [0, -490]], C.glassH, { boil: .1 }); } });
  shape(rr(-150, -660, 300, 24, 10), { fill: C.trim, lw: 5, shade: () => fillOnly(rect(-60, -654, 120, 10), C.light, { boil: .1 }) });
  for (const s of [-1, 1]) shape([[s * 258, -470], [s * 318, -486], [s * 318, -440], [s * 262, -444]], { fill: C.car, lw: 5, shade: () => fillOnly(rect(s * 258 - 10, -458, 80, 16), C.carS, { boil: .1 }) });
  shape(rr(170, -186, 70, 34, 16), { fill: C.chrome, lw: 5, shade: () => fillOnly(ell(205, -169, 22, 10, 12), '#3a3a3a', { boil: .1 }) });
  pop();
  mudSpray(t, CX - 290, GY - 30, t < PT.sw ? 1 : 0);
  // עשן מהמפלט
  for (let i = 0; i < 4; i++) { const p2 = (t * .5 + i / 4) % 1; shape(ell(CX + 210 + p2 * 120, GY - 170 - p2 * 160, 18 + p2 * 40, 14 + p2 * 30, 16), { fill: '#d5d8dc', lw: 4, alpha: (1 - p2) * .7 }); }
}

// ───────── בפנים: הציר האחורי בחתך ─────────
const AY = 900, XL = -100, XR = 1300, TW = 150;
function wheelInside(x, ph, mud, side) {
  const xi = x - side * (TW / 2 + 26);
  shape(rr(xi - 16, AY - 150, 32, 300, 10), { fill: '#a7aeb6', lw: 5, shade: () => { for (let k = -1; k < 9; k++) fillOnly(rect(xi - 16, AY - 140 + k * 33 + ((ph * 40) % 33 + 33) % 33, 32, 6), '#7c848c', { boil: .1 }); } });
  shape(rr(xi - 26, AY - 160, 52, 90, 14), { fill: C.brake, lw: 5, shade: () => fillOnly(rect(xi - 26, AY - 100, 52, 30), '#a8231c', { boil: .1 }) });
  for (const by of [AY - 40, AY + 40]) bolt(xi + side * 22, by, 8);
  tyreBack(x, AY - 175, TW, 350, ph, mud);
  if (mud) shape(ell(x, AY + 175, 170, 42, 30), { fill: C.mud, lw: 6, shade: () => fillOnly(ell(x - 40, AY + 162, 70, 9, 16), C.mudH, { boil: .2 }) });
  else shape(rect(x - 110, AY + 172, 220, 30), { fill: '#565a61', lw: 5 });
}
function gauges(x, t, sp, side) {
  const y = 1330, col = side < 0 ? C.inner : C.outer;
  shape(rr(x - 150, y - 100, 300, 200, 24), { fill: '#20262e', lw: 6, shade: () => fillOnly(rect(x - 150, y - 100, 300, 12), '#3a4350', { boil: .1 }) });
  const gx = x - 62, gy = y + 50;
  stroke(K.arc(gx, gy, 62, 62, Math.PI * 1.05, Math.PI * 1.95, 18), 7, { line: '#cfd8e2' });
  for (let i = 0; i <= 4; i++) { const a = Math.PI * (1.05 + .225 * i); stroke([[gx + Math.cos(a) * 50, gy + Math.sin(a) * 50], [gx + Math.cos(a) * 62, gy + Math.sin(a) * 62]], 4, { line: '#cfd8e2' }); }
  const na = Math.PI * (1.05 + .9 * clamp(sp / 2.8, 0, 1));
  stroke([[gx, gy], [gx + Math.cos(na) * 54, gy + Math.sin(na) * 54]], 7, { line: col }); dot(gx, gy, 9, col);
  K.text('מהירות', gx, y - 64, { font: '800 36px Heebo', fill: '#ffffff' });
  const bx = x + 70, f = force(t), bh = 130;
  shape(rr(bx - 26, y - 38, 52, bh, 10), { fill: '#3a434e', lw: 5 });
  fillOnly(rect(bx - 20, y - 38 + bh * (1 - f), 40, bh * f - 6), '#f4c542', { boil: .1 });
  K.text('כוח', bx, y - 64, { font: '800 36px Heebo', fill: '#ffffff' });
}
function insetTurn(t, k) {
  if (k <= 0) return;
  push(); translate(600, 1640); scale(k * .9);
  shape(rr(-300, -170, 600, 330, 30), { fill: '#4e9b46', lw: 7, shade: () => fillOnly(rect(-300, 90, 600, 80), '#3f8238', { boil: .2 }) });
  const cx = -220, cy = 120, R0 = 130, R1 = 250;
  shape([...K.arc(cx, cy, R1 + 30, R1 + 30, -Math.PI / 2, 0, 20), ...K.arc(cx, cy, R0 - 30, R0 - 30, 0, -Math.PI / 2, 20)], { fill: '#5d6168', lw: 5 });
  const u = ((t - AT.c2) * .22) % 1, a = -Math.PI / 2 + u * Math.PI / 2;
  stroke(K.arc(cx, cy, R0, R0, -Math.PI / 2, a, 16), 10, { line: C.inner }); stroke(K.arc(cx, cy, R1, R1, -Math.PI / 2, a, 16), 10, { line: C.outer });
  const mx = cx + Math.cos(a) * (R0 + R1) / 2, my = cy + Math.sin(a) * (R0 + R1) / 2;
  push(); translate(mx, my); rotate(a + Math.PI);
  for (const [wx, wy] of [[-44, -46], [44, -46], [-44, 46], [44, 46]]) shape(rr(wx - 16, wy - 8, 32, 16, 6), { fill: C.tyre, lw: 3 });
  shape(rr(-70, -40, 140, 80, 18), { fill: C.car, lw: 5, shade: () => fillOnly(rr(-20, -32, 50, 64, 10), C.glass, { boil: .1 }) });
  pop(); pop();
}
function axle(t) {
  const { ph } = at(t), [pc, pl, pr] = ph;
  K.screenRect(C.bg);
  fillOnly(rect(-1400, -900, 4400, 1230), '#1f2329', { boil: 0 }); stroke([[-1400, 330], [3000, 330]], 7);
  for (let x = -1300; x < 3000; x += 260) shape(rr(x, 230, 180, 60, 20), { fill: '#2b3038', lw: 5 });
  fillOnly(rect(-1400, AY + 200, 4400, 1600), C.floor, { boil: 0 }); stroke([[-1400, AY + 200], [3000, AY + 200]], 7);
  for (let k = 0; k < 80; k++) dot(-1200 + hash(k * 3.1) * 3800, AY + 230 + hash(k * 7.7) * 800, 3 + hash(k) * 3, '#24272d');
  // גל ההינע מגיע מלמעלה
  shape(rect(828, -300, 44, 760), { fill: C.steel, lw: 6, shade: () => { fillOnly(rect(858, -300, 14, 760), C.steelS, { boil: .1 }); for (let k = -1; k < 14; k++) fillOnly(rect(828, -300 + k * 56 + ((pc * 200) % 56), 44, 8), C.steelS, { boil: .1 }); } });
  shape(rr(810, 330, 80, 50, 12), { fill: C.steelS, lw: 5 });
  // צינורות הציר ובתוכם הצירים
  for (const [x0, x1, p] of [[XL + TW / 2, 330, pl], [870, XR - TW / 2, pr]]) {
    shape(rect(x0, AY - 46, x1 - x0, 92), { fill: C.iron, lw: 7, shade: () => { fillOnly(rect(x0, AY + 20, x1 - x0, 26), C.ironS, { boil: .1 }); fillOnly(rect(x0, AY - 40, x1 - x0, 10), C.ironH, { boil: .1 }); } });
    shape(rect(x0, AY - 18, x1 - x0, 36), { fill: C.steel, lw: 4, shade: () => { for (let x = x0 - 60; x < x1; x += 60) fillOnly(rect(x + ((p * 160) % 60), AY - 18, 14, 36), C.steelS, { boil: .1 }); } });
  }
  // בית הדיפרנציאל בחתך
  shape(ell(600, AY, 300, 380, 48), { fill: C.iron, lw: 8, shade: () => fillOnly(ell(680, AY + 60, 260, 360, 40), C.ironS, { boil: .2 }) });
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; bolt(600 + Math.cos(a) * 275, AY + Math.sin(a) * 350, 10); }
  shape(ell(600, AY, 240, 320, 40), { fill: C.cav, lw: 6, shade: () => { fillOnly(rect(300, AY + 230, 600, 200), C.oil, { boil: .3 }); fillOnly(ell(520, AY + 236, 120, 8, 16), '#6b5434', { boil: .2 }); } });
  // התושבת
  shape(rr(395, AY - 200, 410, 400, 44), { fill: C.steel, lw: 7, shade: () => { fillOnly(rect(730, AY - 210, 90, 420), C.steelS, { boil: .1 }); fillOnly(rect(420, AY - 190, 260, 14), C.steelH, { boil: .1 }); } });
  for (const [bx, by] of [[420, AY - 175], [420, AY + 175], [780, AY - 175], [780, AY + 175]]) bolt(bx, by, 9);
  shape(rr(430, AY - 165, 340, 330, 34), { fill: '#2c2826', lw: 5, shade: () => glowAt(600, AY, 200, 'rgba(255,230,180,1)', .18) });
  for (const x of [330, 870]) { shape(rr(x - 40, AY - 70, 80, 140, 16), { fill: '#9aa3ad', lw: 5 }); for (let k = 0; k < 4; k++) dot(x, AY - 50 + k * 33, 9, C.steelH); }
  // גלגל השיניים הגדול מוברג לתושבת, והפיניון שמסובב אותו
  bevelV(805, 860, AY - 340, AY + 340, -1, pc * .8, '#e0b84e');
  for (let k = 0; k < 6; k++) bolt(817, AY - 250 + k * 100, 9);
  bevelH(800, 900, AY - 440, AY - 360, pc * 2.4);
  // גלגלי הצד על הצירים, והלוויין שביניהם
  bevelV(445, 505, AY - 145, AY + 145, 1, pl, '#8fc0f2');
  bevelV(695, 755, AY - 145, AY + 145, -1, pr, '#f7b46a');
  shape(rect(588, AY - 160, 24, 320), { fill: C.steelS, lw: 4 });
  spurFace(600, AY, 92, 12, (pr - pl) * 2.2, '#e8a060');
  dot(600, AY, 12, C.steelH);
}

// ───────── מצלמה ─────────
const SH = [...K.introShots([540, 1300, .82], [637, 1195, 1.1], [CX, GY - 112]),
  [PT.sw, [600, 960, .55], [600, 970, .6]],
  [AT.c2 + 2.0, [600, 1010, .8], [600, 1010, .82]],
  [AT.g2 - .1, [260, 690, 2.2], [260, 690, 2.22]],
  [AT.c3, [720, 870, 1.0], [730, 870, 1.03]],
  [AT.c4 + 2.6, [600, 1010, .8], [600, 1010, .82]],
  [AT.g3 - .3, [360, 980, .8], [360, 980, .82]],
  [AT.c5 + 3.6, [450, 880, 1.05], [450, 880, 1.08]],
  [AT.g4 - .05, [260, 690, 2.2], [260, 690, 2.22]],
  [AT.c6 - .5, [600, 925, .8], [600, 930, .83]]];
K.shake(AT.g3 + .6, .6, 10);

function cast(t) {
  if (t >= AT.c3 && t < AT.g3 - .3) return { c: [1060, -1], g: [920, -1] };
  return { c: [150, 1], g: [262, -1] };
}

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    country(t);
    carBack(t);
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(640, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, .3] : [-.6, .2] });
    K.CUBE(840, 1560, 1.0, -1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, .1] : [.6, .2] });
    K.portalAt(CX, GY - 112, t, 95);
  } else {
    axle(t);
    const { ph, sp } = at(t);
    wheelInside(XL, ph[1], MUD(t) ? 1 : 0, -1); wheelInside(XR, ph[2], 0, 1);
    if (MUD(t)) mudSpray(t, XL, AY + 150, 1, -1);
    gauges(440, t, sp[1], -1); gauges(760, t, sp[2], 1);
    insetTurn(t, t >= AT.c2 + 1.0 && t < AT.g2 - .1 ? eo(seg(t, AT.c2 + 1.0, AT.c2 + 1.4)) : 0);
    if (t >= AT.c3 + .3 && t < AT.c4) { K.tag('תושבת', 600, AY - 250, { size: 40, bg: '#ffffff', fill: INK }); K.tag('לוויין', 600, AY + 128, { size: 40, bg: '#ffe7a8', fill: INK }); }
    const { c, g } = cast(t), panic = t >= AT.c5 + 4 && t < AT.c6;
    K.CUBE(c[0], AY - 46, .4, c[1], t, { mood: t >= AT.c6 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [.5, -.4] });
    K.GUY(g[0], AY - 46, .4, g[1], t, { mood: panic ? 'panic' : t >= AT.c6 ? 'calm' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.5, -.4] });
  }
  pop();
}
K.run(render, [
  { t: .2, type: 'rumble', dur: 9, v: .4 }, { t: .3, type: 'hiss', dur: 8.5, v: .2 },
  { t: 1.2, type: 'splash', v: .3 }, { t: 3.8, type: 'splash', v: .3 }, { t: 6.4, type: 'splash', v: .25 },
  { t: PT.sw + .2, type: 'hum', dur: 8, f: 90, v: .18 },
  { t: AT.c2 + .8, type: 'sweep', dur: 1.2, f0: 200, f1: 320, v: .1 },
  { t: AT.c3 + .3, type: 'clack', v: .5 }, { t: AT.c3 + .5, type: 'hum', dur: 7, f: 110, v: .2 },
  { t: AT.c4 + .4, type: 'sweep', dur: 1.4, f0: 220, f1: 360, v: .12 }, { t: AT.c4 + .6, type: 'tick', v: .4 }, { t: AT.c4 + 1.0, type: 'tick', v: .4 },
  { t: AT.g3 + .6, type: 'rumble', dur: 8.5, v: .45 }, { t: AT.g3 + .8, type: 'splash', v: .4 }, { t: AT.c5 + 2.5, type: 'splash', v: .4 },
  { t: AT.g4, type: 'thump', v: .4 },
]);
