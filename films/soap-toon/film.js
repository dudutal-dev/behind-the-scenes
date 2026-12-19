// סבון: "סבון אנטיבקטריאלי מנקה טוב יותר". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, dot, seg, eo, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { water: ['#d3edf8', '#c6e7f5', '#b9e0f1', '#acd9ee'], streak: 'rgba(255,255,255,.7)', skin: '#e9b996', skinS: '#d6a07c', skinD: '#c98d6a', cell: '#f0c6a6',
  grease: '#e8c25a', greaseS: '#cc9f36', greaseH: '#fbe7a6', dirt: '#7a5233', bact: '#7cb85a', bactS: '#5a9640', head: '#e8603c', headS: '#c0482a', tail: '#f2e2b2', tailS: '#cdb983',
  add: '#9a6ac0', addS: '#764c99', bottle: '#5fae7a', bottleS: '#3f8f5a', h2o: '#5d97bb', ceramic: '#f4f4f0', ceramicS: '#d9dbd6', wood: '#8a6340', woodS: '#6f4e30' };

// ───────── זמנים וגאומטריה ─────────
const skinY = x => 1380 + 10 * Math.sin(x / 70);
const DC = [720, 1380];
const WI = AT.g4 - .1;
const rub = t => env(t, AT.c5 - .1, AT.c5 + 1.6, .2, .3);
const lift = t => eio(seg(t, AT.c4 + 4.7, AT.c4 + 6.8));                      // הטיפה נעטפת ומתרוממת
const split = t => eo(seg(t, AT.c5 + 1.1, AT.c5 + 1.9));                       // מתפרקת לכדוריות
const drift = t => Math.max(0, t - (AT.c5 + 2.6));                             // הזרם סוחף
function drop(t) { const m = lift(t); return { cx: DC[0], cy: lerp(DC[1], 1060, m), rx: lerp(240, 190, m), ry: lerp(190, 190, m) }; }

// ───────── מולקולת סבון: ראש שאוהב מים, זנב שאוהב שומן ─────────
function molecule(x, y, ang, s, t, ph = 0, { glow = 0, wig = 1 } = {}) {
  // (x, y) = הראש; ang = כיוון מהראש אל הזנב
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx, pts = [];
  for (let j = 0; j <= 7; j++) { const d = (16 + j * 11) * s, w = (j % 2 ? 6 : -6) * s + Math.sin(t * 6 + ph + j) * 2 * s * wig; pts.push([x + dx * d + nx * w, y + dy * d + ny * w]); }
  stroke(pts, 11 * s + 5, { line: INK, boil: .3 }); stroke(pts, 11 * s - 2, { line: C.tail, boil: .3 });
  if (glow > 0) fillOnly(ell(x, y, 26 * s * (1 + glow * .4), 26 * s * (1 + glow * .4), 18), 'rgba(127,182,214,.55)', { boil: .3 });
  shape(ell(x, y, 15 * s, 15 * s, 16), { fill: C.head, lw: 5, shade: () => fillOnly(ell(x + 5 * s, y + 5 * s, 10 * s, 10 * s, 12), C.headS, { boil: .2 }) });
}
function bacterium(x, y, a, s = 1) {
  push(); translate(x, y); rotate(a); scale(s);
  for (let k = 0; k < 3; k++) stroke(spline([[30, -6 + k * 6], [46, -12 + k * 9], [60, -4 + k * 7], [70, -10 + k * 8]], false, 4), 3, { line: '#3f6a2a' });   // flagella
  for (let k = 0; k < 8; k++) { const px = -26 + k * 7; stroke([[px, -14], [px - 2, -21]], 2, { line: '#3f6a2a', boil: .2 }); stroke([[px, 14], [px + 2, 21]], 2, { line: '#3f6a2a', boil: .2 }); }   // pili
  shape(rr(-34, -15, 68, 30, 15), { fill: '#8ccf5e', lw: 5, shade: () => {
    fillOnly(rect(-40, 4, 80, 16), '#5f9e3e', { boil: .2 });
    fillOnly(rr(-28, -11, 56, 22, 11), '#a6df7c', { boil: 0, alpha: .6 });
    stroke(spline([[-16, -2], [-6, -6], [4, 2], [14, -3]], false, 4), 4, { line: '#4c8a30', boil: .2 });   // nucleoid
    for (const [dx, dy] of [[-18, 6], [8, 7], [20, -5]]) dot(dx, dy, 3, '#3f7a28');
    fillOnly(rr(-26, -12, 40, 5, 3), '#ffffff', { boil: 0, alpha: .6 }); } });
  pop();
}
function micelle(cx, cy, R, t, n, seed, { core = true, bug = false, sc = 1 } = {}) {
  if (core) shape(ell(cx, cy, R * .62, R * .62, 26), { fill: C.grease, lw: 5, alpha: .95, shade: () => { fillOnly(ell(cx - R * .2, cy - R * .25, R * .18, R * .1, 12), C.greaseH, { boil: .2 }); if (!bug) for (let k = 0; k < 3; k++) dot(cx + (hash(k + seed) - .5) * R * .6, cy + (hash(k * 3 + seed) - .5) * R * .6, 5, C.dirt); } });
  if (bug) bacterium(cx, cy, seed, .7 * R / 90);
  for (let k = 0; k < n; k++) { const a = k / n * TAU + seed + t * .2, hx = cx + Math.cos(a) * R, hy = cy + Math.sin(a) * R; molecule(hx, hy, a + Math.PI, sc, t, k + seed); }
}

// ───────── חדר הרחצה ─────────
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }
// antibacterial liquid soap: translucent bottle with liquid level, white pump, label with a crossed-out germ
function bottle(x, y, s) {
  push(); translate(x, y); scale(s);
  shape(rr(-42, -150, 84, 150, 20), { fill: 'rgba(190,235,205,.9)', lw: 6, shade: () => {
    fillOnly(rect(-42, -122, 84, 130), '#3fb36a', { boil: 0, alpha: .85 }); fillOnly(rect(-42, -124, 84, 6), '#8fe0a8', { boil: 0 });
    fillOnly(rect(18, -150, 26, 150), 'rgba(0,60,20,.2)', { boil: 0 });
    shape(rr(-30, -100, 60, 62, 8), { fill: '#ffffff', lw: 3, shade: () => {
      push(); translate(0, -72); shape(rr(-16, -7, 32, 14, 7), { fill: '#7cb85a', lw: 2 }); pop();
      stroke(ell(0, -72, 20, 20, 16), 4, { line: '#e33b3b', boil: 0 }); stroke([[-14, -58], [14, -86]], 4, { line: '#e33b3b', boil: 0 });
      fillOnly(rect(-24, -48, 48, 5), '#2f6fd6', { boil: 0 }); } });
    fillOnly(rr(-36, -140, 10, 120, 5), '#ffffff', { boil: 0, alpha: .6 }); } });
  shape(rr(-20, -166, 40, 18, 5), { fill: '#f4f4f4', lw: 5 });                                      // collar
  shape(rect(-7, -200, 14, 36), { fill: '#f4f4f4', lw: 4 });                                        // stem
  shape([[-24, -214], [20, -214], [56, -206], [56, -196], [20, -198], [-24, -198]], { fill: '#f4f4f4', lw: 5, shade: () => fillOnly(rect(-24, -214, 80, 5), '#ffffff', { boil: 0 }) });   // pump head + nozzle
  pop();
}
function bathroom(t, onCounter) {
  K.room({ wall: '#d9e8ec', floor: '#bdb6aa', floorS: '#a39b8d', tiles: [880, 1500, '#f2f8f8', '#c5d6d8'], base: '#eef4f3' });
  // mirror cabinet with a light bar
  shape(rr(700, 760, 290, 36, 10), { fill: '#eef0f2', lw: 6, shade: () => fillOnly(rect(712, 786, 266, 8), '#fff6cf', { boil: 0 }) });
  glowAt(845, 820, 260, 'rgba(255,246,210,1)', .5);
  shape(rr(700, 806, 290, 360, 14), { fill: '#e9edf0', lw: 7 });
  shape(rr(716, 822, 258, 328, 8), { fill: '#b6d3dd', lw: 5, shade: () => {
    fillOnly(rect(716, 1000, 258, 150), '#a3c3cf', { boil: 0 });
    for (let k = 0; k < 3; k++) stroke([[716, 1000 + k * 50], [974, 1000 + k * 50]], 2, { line: '#94b6c3', boil: 0 });
    stroke([[740, 1000], [840, 850]], 16, { line: 'rgba(255,255,255,.55)', boil: 0 }); stroke([[790, 1040], [900, 880]], 8, { line: 'rgba(255,255,255,.45)', boil: 0 }); } });
  // towel ring with a hand towel
  shape(ell(640, 980, 30, 30, 20), { closed: false, fill: null, lw: 7 }); stroke(ell(640, 980, 30, 30, 20), 4, { line: P.steel });
  shape([[606, 1000], [674, 1000], [684, 1150], [596, 1150]], { fill: '#e86a8a', lw: 6, shade: () => { fillOnly(rect(590, 1120, 100, 12), '#ffffff', { boil: 0 }); stroke([[626, 1010], [620, 1140]], 3, { line: '#c44e6e' }); } });
  // vanity: drawers, counter, basin, chrome faucet
  shape(rect(700, 1262, 300, 298), { fill: '#6c8fa8', lw: 7, shade: () => { fillOnly(rect(960, 1260, 50, 300), '#56768d', { boil: .2 }); } });
  for (const y of [1290, 1420]) { shape(rr(716, y, 268, 116, 8), { fill: '#7fa2bb', lw: 5, shade: () => fillOnly(rect(716, y, 268, 8), '#a7c4d6', { boil: 0 }) }); shape(rr(820, y + 50, 60, 12, 6), { fill: P.steel, lw: 4 }); }
  shape(rr(686, 1238, 328, 30, 8), { fill: '#f4f2ee', lw: 7, shade: () => fillOnly(rect(686, 1238, 328, 8), '#ffffff', { boil: 0 }) });
  shape(ell(850, 1246, 110, 14, 24), { fill: '#c9cfd4', lw: 5, shade: () => fillOnly(ell(850, 1250, 90, 8, 20), '#9aa5ad', { boil: 0 }) });
  K.tube([[850, 1236], [850, 1170], [826, 1150], [800, 1160]], 14, P.steel, '#ffffff');
  shape(rr(866, 1196, 34, 12, 5), { fill: P.steel, lw: 4 });
  // toothbrush cup, bar soap on a dish with a few bubbles
  shape([[930, 1238], [976, 1238], [970, 1180], [936, 1180]], { fill: '#f2c94c', lw: 5, shade: () => fillOnly(rect(936, 1184, 8, 50), '#ffffff', { boil: 0, alpha: .5 }) });
  for (const [bx, c, a] of [[944, '#2f9fe0', -.15], [962, '#e8503c', .15]]) { push(); translate(bx, 1184); rotate(a); shape(rr(-4, -60, 8, 62, 3), { fill: c, lw: 3 }); shape(rr(-5, -76, 10, 18, 3), { fill: '#ffffff', lw: 3 }); pop(); }
  shape(ell(728, 1236, 36, 8, 16), { fill: '#e7ecef', lw: 4 }); shape(rr(704, 1208, 48, 24, 11), { fill: '#f6dfae', lw: 4, shade: () => { fillOnly(rect(704, 1208, 48, 6), '#fff5d8', { boil: 0 }); stroke([[716, 1220], [740, 1220]], 2, { line: '#d8b97a' }); } });
  for (let k = 0; k < 3; k++) { const r = 5 + k * 2; shape(ell(714 + k * 14, 1204 - (k % 2) * 6, r, r, 10), { fill: 'rgba(255,255,255,.8)', lw: 2, line: '#9ad0e6' }); }
  if (onCounter) bottle(780, 1238, .55);
}

// ───────── בפנים: פני העור ─────────
function waterBg(t, strong = 0) {
  K.screenRect(C.water[0]);
  K.bands(C.water, 200, 1400);
  // light shafts from the surface and rising air bubbles: depth, not a flat backdrop
  for (let k = 0; k < 5; k++) { const x = 100 + k * 240 + Math.sin(t * .3 + k) * 30; fillOnly([[x, -200], [x + 90, -200], [x + 260, 1400], [x + 120, 1400]], '#ffffff', { boil: 0, alpha: .13 }); }
  glowAt(540, 300, 900, 'rgba(255,255,255,1)', .35);
  for (let k = 0; k < 16; k++) { const r = 5 + hash(k * 4.4) * 12, x = 40 + hash(k * 2.9) * 1000 + Math.sin(t * 2 + k) * 10, y = 1350 - ((t * (50 + hash(k) * 60) + hash(k * 6.1) * 1200) % 1200);
    shape(ell(x, y, r, r, 12), { fill: 'rgba(255,255,255,.35)', lw: 2, line: '#8fc6e4' }); fillOnly(ell(x - r * .35, y - r * .35, r * .3, r * .2, 8), '#ffffff', { boil: 0, alpha: .9 }); }
  for (let k = 0; k < 14; k++) { const sp = 120 + strong * 220, x = ((hash(k) * 1600 + t * sp) % 1600) - 300, y = 300 + hash(k * 3.1) * 1000;
    stroke(quad([x, y], [x + 60, y - 14], [x + 140, y]), 6, { line: C.streak, boil: .4 }); }
  // מולקולות מים קטנות
  for (let k = 0; k < 26; k++) { const x = ((hash(k * 7) * 1300 + t * (40 + strong * 160)) % 1300) - 110, y = 260 + hash(k * 2.3) * 1050 + Math.sin(t * 2 + k) * 10;
    dot(x, y, 9, INK); dot(x, y, 7, '#e2473a'); dot(x - 10, y - 8, 6, INK); dot(x + 10, y - 8, 6, INK); dot(x - 10, y - 8, 4.5, '#ffffff'); dot(x + 10, y - 8, 4.5, '#ffffff'); dot(x - 2, y - 3, 2, '#ffb0a8'); }
}
function skin(t) {
  const off = rub(t) * Math.sin(t * 22) * 18;
  const top = []; for (let x = -400; x <= 1500; x += 30) top.push([x, skinY(x + off)]);
  shape([...top, [1500, 2600], [-400, 2600]], { fill: C.skin, lw: 8, shade: () => {
    for (let r = 0; r < 5; r++) for (let k = 0; k < 14; k++) { const w = 150, x = -380 + k * w + (r % 2) * 75 + off, y = 1420 + r * 110;
      fillOnly(rr(x, y, w - 14, 96, 30), r % 2 ? C.cell : C.skinS, { boil: .3 }); }
    for (let r = 0; r < 5; r++) for (let k = 0; k < 14; k++) dot(-380 + k * 150 + (r % 2) * 75 + off + 68, 1420 + r * 110 + 48, 9, r % 2 ? '#e0a688' : '#c48663');
    fillOnly(rect(-400, 1390, 2000, 18), C.skinD, { boil: .3 });
    for (const px of [100, 470, 1160]) fillOnly(ell(px + off, skinY(px + off) + 14, 18, 7, 12), '#b5704e', { boil: .2 }); } });
  // flakes of the top skin layer and a hair growing out of its pore
  for (let k = 0; k < 9; k++) { const x = -100 + k * 150 + off; shape([[x, skinY(x) - 2], [x + 60, skinY(x + 60) - 10], [x + 90, skinY(x + 90) - 2]], { fill: '#f1c9aa', lw: 3, closed: true }); }
  const hx = 980 + off, hb = skinY(hx); dot(hx, hb + 6, 14, '#9a5a3a');
  stroke(spline([[hx, hb + 8], [hx + 20, hb - 200], [hx + 70, hb - 420], [hx + 150, hb - 560]], false, 6), 16, { line: INK }); stroke(spline([[hx, hb + 8], [hx + 20, hb - 200], [hx + 70, hb - 420], [hx + 150, hb - 560]], false, 6), 9, { line: '#6b4a2e' });
}
const BUGS = [[520, -.08], [900, .12], [1030, -.1]];
function grease(t) {
  const { cx, cy, rx, ry } = drop(t), sp = split(t);
  if (sp >= 1) return;
  const k = 1 - sp * .8;
  shape(ell(cx, cy, rx * k, ry * k, 40), { fill: C.grease, lw: 7, alpha: .93, shade: () => {
    fillOnly(ell(cx + rx * .35, cy + ry * .1, rx * .6, ry * .9, 24), C.greaseS, { boil: .3 });
    fillOnly(ell(cx - rx * .4, cy - ry * .55, rx * .22, ry * .1, 14), C.greaseH, { boil: .2 });
    for (let j = 0; j < 9; j++) dot(cx + (hash(j) - .5) * rx * 1.3, cy - ry * .1 - hash(j * 3) * ry * .7, 7, C.dirt); } });
  bacterium(cx - 60, cy - 80, .3, .9 * k); bacterium(cx + 80, cy - 50, -.4, .8 * k);
}
// הדבקה של כל המולקולות: נודדות במים, ואז ננעצות בטיפה
const NM = 30, HERO = 21;
function molecules(t) {
  const { cx, cy, rx, ry } = drop(t), sp = split(t);
  if (t < AT.c3 - .5 || sp >= 1) return;
  for (let k = 0; k < NM; k++) {
    const a = -Math.PI + (k + .5) / NM * TAU, up = Math.sin(a) < .25;
    const ta = up ? AT.c4 + .4 + hash(k * 1.7) * 2.6 : AT.c4 + 4.6 + hash(k) * 1.4;
    const u = eio(seg(t, ta, ta + 1.1));
    // נודדת
    let wx = 80 + hash(k * 3.3) * 1000 + Math.sin(t * .7 + k) * 40, wy = 380 + hash(k * 5.1) * 560 + Math.cos(t * .6 + k) * 30, wa = t * .5 + k;
    if (k === HERO) { const m = eio(seg(t, AT.c3 + 5.6, AT.c3 + 6.6)); wx = lerp(330, 430, m); wy = lerp(860, 1050, m); wa = lerp(1.0, .8, m); }
    const B = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry], n = Math.atan2(Math.sin(a) * rx, Math.cos(a) * ry);
    const ex = (1 - sp * .8), hx = lerp(wx, cx + (B[0] - cx) * ex + Math.cos(n) * 18, u), hy = lerp(wy, cy + (B[1] - cy) * ex + Math.sin(n) * 18, u);
    let ang = lerp(wa, n + Math.PI, u); if (u > 0 && u < 1) { const d = wrapA(n + Math.PI - wa); ang = wa + d * u; }
    const appear = k === HERO ? 1 : seg(t, AT.c3 + 6.4 + hash(k) * .8, AT.c3 + 7.4 + hash(k) * .8);
    if (appear <= 0) continue;
    const hs = k === HERO ? lerp(2.4, 1, u) : 1;
    const glow = k === HERO && t > AT.c3 + 3.8 && t < AT.c3 + 5.8 ? .5 + .5 * Math.sin(t * 10) : 0;
    push(); translate(hx, hy); scale(appear); translate(-hx, -hy);
    molecule(hx, hy, ang, hs, t, k, { glow });
    pop();
    if (glow > 0) for (let j = 0; j < 7; j++) { const aa = j / 7 * TAU + t, r = 70 + 10 * Math.sin(t * 3 + j); const x = hx + Math.cos(aa) * r, y = hy + Math.sin(aa) * r; dot(x, y, 9, C.h2o); dot(x - 10, y - 8, 5, '#ffffff'); dot(x + 10, y - 8, 5, '#ffffff'); }
  }
}
const wrapA = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
// אחרי השפשוף: כדוריות קטנות שהזרם סוחף
const SM = [[-150, -120, 80], [150, -90, 72], [-40, 120, 76], [170, 140, 66]];
function smallMicelles(t) {
  const sp = split(t); if (sp <= 0) return;
  const { cx, cy } = drop(t), d = drift(t);
  SM.forEach(([ox, oy, R], i) => { const x = cx + ox * sp + d * (140 + i * 25), y = cy + oy * sp - d * (20 + i * 8) + Math.sin(t * 2 + i) * 8;
    if (x < 1500) micelle(x, y, R * (.5 + .5 * sp), t, 12, i * 1.3, { bug: i === 1 || i === 2 }); });
}
// חיידקים על העור: גם הם נעטפים ונסחפים
function skinBugs(t) {
  BUGS.forEach(([x, a], i) => {
    const t0 = AT.c6 + .3 + i * .5, w = eo(seg(t, t0, t0 + 1.2)), off = Math.max(0, t - (t0 + 1.4)), y0 = skinY(x) - 16;
    const X = x + off * 170, Y = y0 - eo(seg(t, t0 + 1.2, t0 + 2.4)) * 220 - off * 30;
    if (X > 1500) return;
    if (w <= 0) { fillOnly(ell(x, y0 + 8, 46, 12, 14), C.grease, { boil: .3 }); bacterium(x, y0, a); return; }
    shape(ell(X, Y, 52, 40, 20), { fill: C.grease, lw: 5, alpha: .9 }); bacterium(X, Y, a, .85);
    for (let k = 0; k < 11; k++) { const aa = k / 11 * TAU + t * .3, R = lerp(240, 80, w); molecule(X + Math.cos(aa) * R, Y + Math.sin(aa) * R * .9, aa + Math.PI, .85, t, k + i); }
  });
}
// תוספים אנטיבקטריאליים: מגיעים, ואין להם מה לעשות
function additives(t) {
  if (t < AT.c6 + 4.3) return;
  for (let k = 0; k < 12; k++) { const u = eo(seg(t, AT.c6 + 4.3 + k * .08, AT.c6 + 5.6 + k * .08)), x = 380 + hash(k * 1.9) * 600 + Math.sin(t * .9 + k) * 30, y = lerp(150, 620 + hash(k * 4.1) * 520, u) + Math.cos(t * 1.1 + k) * 14;
    push(); translate(x, y); rotate(t * .4 + k);
    shape([[0, -16], [14, -8], [14, 8], [0, 16], [-14, 8], [-14, -8]], { fill: C.add, lw: 5, shade: () => fillOnly(rect(0, -20, 20, 40), C.addS, { boil: .2 }) }); pop(); }
}
// זרם מים שמחליק מעל הטיפה בלי להיאחז בה
function slide(t) {
  if (t < AT.c2 + .3 || t > AT.c3) return;
  const { cx, cy, rx, ry } = drop(t);
  for (let k = 0; k < 22; k++) { const u = (k / 22 + t * .25) % 1, x = lerp(120, 1180, u);
    const inD = Math.abs(x - cx) < rx + 40, y = inD ? cy - Math.sqrt(Math.max(0, 1 - ((x - cx) / (rx + 40)) ** 2)) * (ry + 34) : skinY(x) - 34;
    dot(x, Math.min(y, skinY(x) - 34), 14, INK); dot(x, Math.min(y, skinY(x) - 34), 10, '#8fc6e4'); dot(x - 3, Math.min(y, skinY(x) - 34) - 3, 3, '#ffffff'); }
}

// ───────── מצלמה ─────────
const WIDE = [600, 985, 1.2];
const SH = [...K.introShots([560, 1150, 1.0], [510, 1200, 1.15], [605, 1263]),
  [PT.sw, WIDE, [600, 980, 1.23]],
  [AT.c2 - .2, [600, 975, 1.2], [600, 965, 1.24]],
  [AT.g2 - .1, [400, 1135, 2.3], [400, 1135, 2.34]],
  [AT.c3, [500, 1045, 1.6], [500, 1035, 1.65]],
  [AT.c4, [600, 985, 1.2], [600, 975, 1.22]],
  [AT.g3 - .1, [400, 1135, 2.3], [400, 1135, 2.34]],
  [AT.c5, [615, 890, 1.08], [635, 880, 1.1]],
  [AT.g4 - .1, [400, 1135, 2.3], [400, 1135, 2.34]],
  [AT.c6, [600, 1000, 1.12], [610, 990, 1.14]],
  [AT.c6 + 4.3, [600, 900, 1.1], [600, 900, 1.13]],
  [AT.g5 - .05, [400, 1140, 2.4], [400, 1140, 2.44]],
  [AT.c7 - .6, [460, 1065, 1.7], [460, 1065, 1.78]]];
K.shake(AT.c5 + .1, 1.3, 16);

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    bathroom(t, t >= AT.c1 - .15);
    K.CUBE(320, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.3] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35), g1 = t < AT.c1 - .15;
    if (g1) { const q = q12(t), hx = 470 + 150 * .9, hy = 1560 + (-500 + Math.sin(q * 9) * 6) * .9; bottle(hx + 6, hy + 30, .75); }
    K.GUY(470, 1560, .9, g1 ? 1 : -1, t, { mood: sc ? 'surprised' : g1 ? 'proud' : 'neutral', look: sc ? [-.9, .2] : g1 ? [.5, -.3] : [.6, -.3], ...(g1 ? {} : { armL: [-150, -330] }) });
    if (!g1) for (let k = 0; k < 4; k++) fillOnly(ell(605 + (hash(k) - .5) * 26, 1263 + (hash(k * 3) - .5) * 22, 7, 5, 10), 'rgba(232,194,90,.9)', { boil: .2 });
    K.portalAt(605, 1263, t, 90);
  } else {
    waterBg(t, t > AT.c5 + 1.5 && t < AT.c6 + 5 ? 1 : t > AT.c2 && t < AT.c3 ? .6 : 0);
    // חיידקים על העור (מתחת לטיפה)
    if (t < AT.c6 + .3) BUGS.forEach(([x, a]) => { fillOnly(ell(x, skinY(x) - 8, 46, 12, 14), C.grease, { boil: .3 }); bacterium(x, skinY(x) - 16, a); });
    grease(t);
    molecules(t);
    smallMicelles(t);
    slide(t);
    skin(t);
    if (t >= AT.c6 + .3) skinBugs(t);
    additives(t);
    const cx = 330, gx = 440, wi = t >= WI, sur = t >= AT.g5 - .1 && t < AT.c7;
    K.CUBE(cx, skinY(cx) + 4, .42, 1, t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [.5, -.4], point: K.talking('CUBE', t) && t > AT.c3 && t < AT.c3 + 7.4 ? -.9 : null });
    if (wi && t < AT.c6) { const q = q12(t), hx = gx + 150 * .42, hy = skinY(gx) + (-500 + Math.sin(q * 9) * 6) * .42; bottle(hx + 3, hy + 14, .32); }
    K.GUY(gx, skinY(gx) + 4, .42, 1, t, { mood: sur ? 'surprised' : t >= AT.c7 ? 'calm' : wi && t < AT.c6 ? 'proud' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.5] });
  }
  pop();
}
K.run(render, [
  { t: AT.c2 + .4, type: 'hiss', dur: 4, v: .16 },
  { t: AT.c2 + 1.2, type: 'drip', v: .35 }, { t: AT.c2 + 2.4, type: 'drip', v: .3 },
  { t: AT.c3 + 3.9, type: 'pop', v: .5 }, { t: AT.c3 + 5.9, type: 'pop', v: .45 },
  { t: AT.c4 + .4, type: 'bubbles', dur: 3.5, rate: 7, v: .22 },
  { t: AT.c4 + 6.6, type: 'ding', m: 84, v: .25 },
  { t: AT.c5 + .1, type: 'rumble', dur: 1.4, v: .35 },
  { t: AT.c5 + 1.2, type: 'pop', v: .5 }, { t: AT.c5 + 1.35, type: 'pop', v: .4 },
  { t: AT.c5 + 2.6, type: 'whoosh', dur: 2, v: .4 },
  { t: AT.c6 + .4, type: 'bubbles', dur: 3, rate: 6, v: .2 },
  { t: AT.c6 + 2.2, type: 'whoosh', dur: 1.6, v: .3 },
  { t: AT.c6 + 4.4, type: 'tick', v: .3 }, { t: AT.c6 + 4.7, type: 'tick', v: .3 }, { t: AT.c6 + 5.0, type: 'tick', v: .3 },
]);
