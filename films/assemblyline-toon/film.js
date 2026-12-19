// פס הייצור: "הנרי פורד המציא את פס הייצור מאפס". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, arc, dot, seg, eo, ei, eio, back, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { tyre: '#252429', tyreS: '#18171b', side: '#36353b', rim: '#cfd5dc', rimS: '#98a0ab',
  blk: '#1c1e25', blkS: '#0f1015', blkH: '#5a6a8a', brass: '#e2ac34', brassS: '#a8781c', brassH: '#ffe08a', wood: '#c98b4e', woodS: '#9c6634',
  robot: '#f5821f', robotS: '#c4600c', robotH: '#ffb766', steel: '#9aa3ad', steelS: '#6f7883', steelH: '#d6dce3', ecoat: '#bfc6cf', ecoatS: '#8f98a3',
  hss: '#2b62d9', red: '#e0302a', green: '#22c55e', amber: '#ffb21a', yellow: '#ffc21a', skin: '#f2c3a0', skinS: '#d79f7c' };
const PAINT = [['#e3262b', '#a8151a', '#ff7a6e'], ['#1f6fe0', '#1450a8', '#7fb3ff'], ['#ffc21a', '#d99a00', '#ffe68a'], ['#12a89a', '#0b7a70', '#6fe3d6'], ['#f5f7fa', '#c3cad3', '#ffffff']];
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

// ───────── זמנים וקצב הפס ─────────
const LY = 1250, U = .86, V = 64, D = 420, ST = [120, 540, 960];
const E1 = AT.c2 + 5.3;                          // מבית המטבחיים לפורד
const E2 = AT.c4;                                // מפורד להיום
const S0 = AT.c5 + 3.0, S1 = AT.c6 + 1.2;        // הפס עוצר בגלל החלק העקום
const stopped = t => t >= S0 && t < S1;
const tt = t => t - clamp(t - S0, 0, S1 - S0);   // זמן "פס" נטו
const base = t => 480 + V * (tt(t) - (AT.c3 + 1.8));
const cars = (t, x0 = -420, x1 = 1520) => { const b = base(t), out = []; const j0 = Math.ceil((x0 - b) / D), j1 = Math.floor((x1 - b) / D);
  for (let j = j0; j <= j1; j++) out.push({ x: b + j * D, id: ((j % 5) + 5) % 5 }); return out; };
const ago = (x, sx) => (x - sx) / V;              // כמה שניות עברו מאז שהמרכב עבר בעמדה
const era = t => t < E1 ? 0 : t < E2 ? 1 : 2;
const atStation = (x, sx) => Math.max(0, 1 - Math.abs(x - sx) / 150);
function nearest(t, sx) { let best = null; for (const c of cars(t)) if (!best || Math.abs(c.x - sx) < Math.abs(best.x - sx)) best = c; return best; }

function bolt(x, y, s, rot = 0) { push(); translate(x, y); rotate(rot); scale(s);
  shape([[-14, -30], [14, -30], [16, -18], [-16, -18]], { fill: C.steel, lw: 4, shade: () => { fillOnly(rect(4, -30, 12, 12), C.steelS, { boil: 0 }); fillOnly(rect(-12, -29, 6, 10), C.steelH, { boil: 0 }); } });
  stroke([[0, -30], [0, -18]], 2, { line: C.steelS });
  shape(rect(-8, -18, 16, 52), { fill: C.steelH, lw: 4, shade: () => { for (let k = 0; k < 9; k++) stroke([[-8, -12 + k * 5.6], [8, -9 + k * 5.6]], 2.4, { line: C.steelS, boil: 0 }); fillOnly(rect(3, -18, 5, 52), 'rgba(90,100,115,.35)', { boil: 0 }); } });
  pop(); }

// ───────── עובדים ─────────
function worker(x, y, s, face, t, { kind = 'ford', act = 0, look = 0, tool = 'wrench', reach = [40, -120] } = {}) {
  push(); translate(x, y); scale(s * face, s);
  fillOnly(ell(0, 2, 34, 7, 20), 'rgba(20,15,10,.28)', { boil: 0 });
  const pants = kind === 'butcher' ? '#4a3a2c' : kind === 'ford' ? '#3b4252' : '#26324a';
  const shirt = kind === 'butcher' ? '#efe6d6' : kind === 'ford' ? '#5f7fa8' : '#1f6fe0';
  for (const lx of [-15, 3]) { shape(rr(lx, -92, 13, 88, 5), { fill: pants, lw: 4 }); shape(ell(lx + 9, -3, 13, 6, 12), { fill: '#1a1a1e', lw: 3 }); }
  shape(rr(-23, -152, 46, 66, 12), { fill: shirt, lw: 4.5, shade: () => { fillOnly(rect(8, -152, 15, 66), 'rgba(0,0,0,.16)', { boil: 0 });
    if (kind === 'butcher') { fillOnly(rr(-17, -140, 34, 60, 6), '#ffffff', { boil: 0 }); fillOnly(ell(4, -108, 5, 4, 8), 'rgba(170,40,40,.5)', { boil: 0 }); }
    if (kind === 'ford') { fillOnly(rr(-18, -132, 36, 48, 5), '#2c4a78', { boil: 0 }); stroke([[-12, -132], [-14, -152]], 3, { line: '#2c4a78' }); stroke([[12, -132], [14, -152]], 3, { line: '#2c4a78' }); }
    if (kind === 'modern') { fillOnly(rect(-23, -118, 46, 6), '#d7ff3a', { boil: 0 }); fillOnly(rect(-23, -98, 46, 5), '#d7ff3a', { boil: 0 }); } } });
  // זרוע אחורית
  stroke([[-14, -142], [-20, -112], [-14, -92]], 10, { line: shirt }); dot(-14, -90, 6.5, C.skin);
  // ראש
  shape(rr(-5, -162, 10, 12, 3), { fill: C.skinS, lw: 3 });
  shape(ell(0, -176, 14, 16, 20), { fill: C.skin, lw: 4, shade: () => fillOnly(ell(7, -172, 9, 14, 12), C.skinS, { boil: 0 }) });
  dot(6 + look * 3, -179, 2.6, INK); stroke([[3, -186], [10, -187]], 2, { line: '#5a3a24' });
  if (kind === 'butcher') { shape([[-15, -186], [-12, -204], [12, -204], [15, -186]], { fill: '#ffffff', lw: 4 }); }
  else if (kind === 'ford') { shape([[-15, -184], [-10, -196], [12, -196], [24, -186], [16, -182]], { fill: '#4b4f5a', lw: 4, shade: () => fillOnly(rect(-15, -188, 40, 4), '#3a3d46', { boil: 0 }) }); }
  else { shape([...arc(0, -184, 16, 14, Math.PI, TAU, 12), [22, -183], [16, -181]], { fill: '#1f6fe0', lw: 4 }); stroke([[4, -177], [14, -177]], 3, { line: '#4fc3ff' }); }
  // זרוע עבודה
  const hx = reach[0], hy = reach[1];
  shape(K.noodle([10, -142], [hx, hy], -10, 10, 9), { fill: shirt, lw: 4 }); dot(hx, hy, 7, C.skin);
  push(); translate(hx, hy); rotate(-.6 + act * .9);
  if (tool === 'wrench') { shape([[-3, -4], [30, -6], [30, 4], [-3, 4]], { fill: C.steel, lw: 3 }); shape(ell(34, -1, 8, 8, 10), { fill: C.steel, lw: 3 }); dot(38, -1, 3.5, '#2a2a2e'); }
  else if (tool === 'hammer') { shape(rr(-3, -3, 34, 6, 2), { fill: C.wood, lw: 3 }); shape(rr(26, -12, 14, 24, 3), { fill: '#5d636c', lw: 3 }); }
  else if (tool === 'knife') { shape(rr(-3, -3, 14, 6, 2), { fill: '#5a3a24', lw: 3 }); shape([[11, -4], [40, -2], [11, 3]], { fill: '#e8ecf0', lw: 3 }); }
  else if (tool === 'gun') { shape(rr(-4, -6, 24, 12, 3), { fill: '#2b2f37', lw: 3 }); shape(rr(18, -3, 16, 6, 2), { fill: C.steel, lw: 2.5 }); dot(4, 8, 4, '#ffcc1a'); }
  pop();
  pop();
}

// ───────── פורד מודל T (ס״מ, מרכז על הקרקע, פונה ימינה) ─────────
function wheelT(cx, cy, r, rot) {
  shape(ell(cx, cy, r, r, 36), { fill: '#2a2a2f', lw: 4, shade: () => fillOnly(ell(cx + r * .3, cy + r * .2, r * .8, r * .9, 20), '#1a1a1e', { boil: 0 }) });
  shape(ell(cx, cy, r * .8, r * .8, 36), { fill: C.wood, lw: 3 });
  shape(ell(cx, cy, r * .68, r * .68, 36), { fill: '#3a3027', lw: 2.5 });
  for (let k = 0; k < 12; k++) { const a = rot + k / 12 * TAU; shape([pol(cx, cy, r * .12, a - .16), pol(cx, cy, r * .7, a - .05), pol(cx, cy, r * .7, a + .05), pol(cx, cy, r * .12, a + .16)], { fill: '#d9a062', lw: 2 }); }
  shape(ell(cx, cy, r * .2, r * .2, 16), { fill: C.brass, lw: 2.5 }); dot(cx - r * .05, cy - r * .06, r * .06, C.brassH);
}
function modelT(t, stage, drops = [1, 1, 1], rot = 0) {
  const ya = k => -(1 - eo(drops[k])) * 140;
  // מסגרת השלדה, צירים ומעמד העגלה
  shape(rect(-120, -24, 14, 24), { fill: C.woodS, lw: 3 }); shape(rect(100, -24, 14, 24), { fill: C.woodS, lw: 3 });
  shape(rect(-165, -66, 330, 11), { fill: '#2b2d33', lw: 4, shade: () => { for (let k = 0; k < 11; k++) dot(-150 + k * 30, -60, 2.2, '#5a5e66'); } });
  stroke([[-115, -38], [-115, -60]], 6, { line: '#2b2d33' }); stroke([[125, -38], [125, -60]], 6, { line: '#2b2d33' });
  shape(ell(40, -60, 9, 9, 14), { fill: '#3b3e45', lw: 3 }); dot(40, -60, 3.5, '#101014');          // חור לבורג בתושבת
  if (stage < 1) { stroke([[-140, -38], [-90, -38]], 7, { line: '#3b3e45' }); stroke([[100, -38], [150, -38]], 7, { line: '#3b3e45' }); }
  if (stage >= 1) { push(); translate(0, ya(0) * .4); wheelT(-115, -38, 38, rot); wheelT(125, -38, 38, rot); pop(); }
  if (stage >= 2) { push(); translate(0, ya(1));
    // כנפיים ומדרך
    shape([[-178, -56], [-170, -80], [-145, -92], [-100, -94], [-70, -80], [-60, -58], [-72, -60], [-85, -82], [-115, -86], [-148, -82], [-165, -60]], { fill: C.blk, lw: 4 });
    shape([[80, -56], [92, -82], [120, -92], [160, -86], [182, -60], [174, -56], [158, -78], [125, -84], [98, -78], [90, -56]], { fill: C.blk, lw: 4 });
    shape(rect(-62, -60, 146, 7), { fill: C.blk, lw: 3, shade: () => fillOnly(rect(-62, -60, 146, 2), C.blkH, { boil: 0 }) });
    // מנוע מכוסה, מכסה מנוע עם חריצים, רדיאטור פליז ופנס
    shape([[80, -128], [158, -118], [158, -66], [80, -64]], { fill: C.blk, lw: 4, shade: () => { fillOnly([[80, -128], [158, -118], [158, -112], [80, -121]], C.blkH, { boil: 0 }); for (let k = 0; k < 6; k++) stroke([[96 + k * 9, -100], [96 + k * 9, -82]], 2.5, { line: '#3b4255' }); } });
    shape(rr(156, -140, 18, 82, 4), { fill: C.brass, lw: 4, shade: () => { fillOnly(rect(160, -132, 10, 66), '#24262c', { boil: 0 }); for (let k = 0; k < 8; k++) stroke([[160, -128 + k * 8], [170, -128 + k * 8]], 1.4, { line: '#40434b' }); fillOnly(rect(157, -140, 4, 82), C.brassH, { boil: 0 }); } });
    shape(rr(160, -150, 10, 10, 3), { fill: C.brass, lw: 3 });
    shape(ell(184, -96, 12, 12, 16), { fill: C.brass, lw: 3.5 }); shape(ell(190, -96, 6, 10, 12), { fill: '#fff7d8', lw: 2.5 }); stroke([[172, -90], [162, -84]], 3, { line: C.brassS });
    // גוף הטורינג
    shape([[-172, -62], [-176, -126], [-160, -134], [60, -134], [80, -128], [80, -62]], { fill: C.blk, lw: 4.5, shade: () => {
      fillOnly([[-170, -126], [70, -128], [70, -122], [-170, -120]], C.blkH, { boil: 0 }); fillOnly([[-120, -118], [-104, -118], [-130, -70], [-146, -70]], 'rgba(160,190,255,.25)', { boil: 0 });
      fillOnly([[10, -118], [22, -118], [0, -70], [-12, -70]], 'rgba(160,190,255,.2)', { boil: 0 }); } });
    stroke(rr(-60, -126, 62, 58, 6), 2.5, { line: '#3b4255', closed: true }); dot(-6, -104, 3, C.brass);
    shape(rr(-150, -162, 48, 32, 8), { fill: '#4a2d20', lw: 3.5 }); shape(rr(-20, -158, 46, 28, 8), { fill: '#4a2d20', lw: 3.5 });
    stroke([[40, -132], [58, -150]], 4, { line: '#2b2d33' }); shape(ell(60, -152, 14, 5, 14), { fill: null, line: '#2b2d33', lw: 4 });
    pop(); }
  if (stage >= 3) { push(); translate(0, ya(2));
    shape(rect(66, -192, 6, 60), { fill: C.brass, lw: 3 }); shape(rect(72, -190, 4, 56), { fill: 'rgba(200,230,255,.45)', lw: 2 });
    shape([[70, -196], [-150, -198], [-178, -150], [-170, -144], [-146, -188], [70, -188]], { fill: '#26272c', lw: 4, shade: () => fillOnly([[60, -196], [-140, -198], [-140, -194], [60, -192]], '#4a4f5c', { boil: 0 }) });
    for (const bx of [-100, -30]) stroke([[bx, -192], [bx - 18, -134]], 3, { line: '#3a3c44' });
    pop(); }
}

// ───────── מרכב מודרני (ס״מ, מרכז על הקרקע, פונה ימינה) ─────────
const LOWER = [[-232, -30], [-237, -58], [-230, -94], [-170, -100], [95, -104], [190, -84], [228, -70], [236, -50], [232, -30], [205, -26], ...arc(145, -33, 44, 44, -.12, -Math.PI + .12, 12), [-100, -26], ...arc(-145, -33, 44, 44, -.12, -Math.PI + .12, 12), [-205, -26]];
const UPPER = [[-172, -98], [-110, -138], [-60, -147], [40, -146], [97, -102]];
const WIN = [[-152, -104], [-106, -133], [-60, -140], [34, -139], [82, -106]];
function body(t, id, { roof = 1, paint = 0, trim = 0, rot = 0, bad = 0 } = {}) {
  const [pc, ps, ph] = PAINT[id], mix = (a, b) => paint >= 1 ? b : paint <= 0 ? a : b;
  // עגלת הנשיאה
  shape(rect(-205, -20, 410, 8), { fill: '#3a3f48', lw: 3.5 }); for (const fx of [-180, -60, 60, 180]) shape(rect(fx - 5, -14, 10, 14), { fill: '#3a3f48', lw: 3 });
  // גלגלים / קשתות ריקות
  for (const wx of [-145, 145]) { shape(ell(wx, -36, 40, 40, 24), { fill: '#1a1b20', lw: 3 }); if (trim > 0) { push(); translate(wx, -36); scale(eo(trim)); translate(-wx, 36); tyre(wx, -34, 34, rot, { blocks: 24 }); rimDetail(wx, -34, 23, rot, 2); pop(); } }
  const col = paint > 0 ? pc : C.ecoat, colS = paint > 0 ? ps : C.ecoatS;
  const layer = (c, cs, ch, a) => {
    shape(LOWER, { fill: c, lw: 4.5, alpha: a, shade: () => { fillOnly([[-235, -44], [236, -44], [236, -24], [-235, -24]], cs, { boil: 0 });
      fillOnly([[-226, -78], [226, -72], [226, -68], [-226, -74]], ch, { boil: 0 });
      for (const x0 of [-120, 40]) fillOnly([[x0, -100], [x0 + 30, -100], [x0 + 6, -40], [x0 - 24, -40]], 'rgba(255,255,255,.22)', { boil: 0 }); } });
  };
  layer(C.ecoat, C.ecoatS, '#e6eaef', 1); if (paint > 0) layer(pc, ps, ph, clamp(paint, 0, 1));
  // גג (נוחת ומרותך בעמדה הראשונה)
  if (roof > 0) { push(); translate(0, -(1 - eo(roof)) * 120);
    const rc = paint > 0 ? pc : C.ecoat;
    shape([...UPPER, [97, -100], [-172, -96]], { fill: C.ecoat, lw: 4.5, shade: () => fillOnly([[-100, -140], [36, -142], [36, -136], [-100, -134]], '#eef1f4', { boil: 0 }) });
    if (paint > 0) shape([...UPPER, [97, -100], [-172, -96]], { fill: pc, lw: 4.5, alpha: clamp(paint, 0, 1), shade: () => fillOnly([[-100, -140], [36, -142], [36, -136], [-100, -134]], ph, { boil: 0 }) });
    shape(WIN, { fill: trim > 0 ? '#2b3f5c' : '#23252c', lw: 3.5, shade: () => { if (trim > 0) { fillOnly([[-60, -140], [-30, -140], [-80, -104], [-110, -104]], 'rgba(220,240,255,.45)', { boil: 0 }); fillOnly([[10, -139], [22, -139], [-6, -104], [-18, -104]], 'rgba(220,240,255,.35)', { boil: 0 }); fillOnly(rr(-40, -132, 30, 26, 8), '#1a1c22', { boil: 0 }); } } });
    shape(rect(-34, -140, 10, 38), { fill: '#1d1f25', lw: 2.5 });
    pop(); }
  // תפרים, ידיות, פנסים, מראה
  stroke([[-30, -100], [-30, -28]], 2.4, { line: 'rgba(30,30,40,.55)' }); stroke([[88, -102], [92, -30]], 2.4, { line: 'rgba(30,30,40,.55)' }); stroke([[-150, -98], [-160, -30]], 2.4, { line: 'rgba(30,30,40,.55)' });
  shape(rr(52, -86, 20, 5, 2), { fill: paint > 0 ? ps : C.ecoatS, lw: 2 }); shape(rr(-70, -86, 20, 5, 2), { fill: paint > 0 ? ps : C.ecoatS, lw: 2 });
  if (trim > 0) {
    shape([[196, -80], [230, -70], [233, -61], [200, -66]], { fill: '#eaf6ff', lw: 3, alpha: trim, shade: () => stroke([[200, -74], [228, -66]], 2.5, { line: '#7fd4ff' }) });
    shape([[-237, -62], [-229, -88], [-204, -92], [-210, -78]], { fill: '#e0261e', lw: 3, alpha: trim });
    shape([[84, -104], [100, -112], [106, -100], [92, -94]], { fill: paint > 0 ? pc : C.ecoat, lw: 3, alpha: trim });
    shape(rr(220, -46, 16, 12, 3), { fill: '#1d1f25', lw: 2.5, alpha: trim });
  }
  if (bad > 0) { // דלת שלא נסגרת: בולטת החוצה עם רווח אדום
    stroke([[-30, -100], [-26, -28]], 6, { line: '#ff3b30' }); stroke([[88, -102], [96, -30]], 6, { line: '#ff3b30' }); }
}

// ───────── זרוע רובוט תעשייתית ─────────
function ik(S, T, a, b) { const dx = T[0] - S[0], dy = T[1] - S[1]; let d = Math.hypot(dx, dy); d = clamp(d, Math.abs(a - b) + 1, a + b - 1);
  const ang = Math.atan2(dy, dx), k = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const e1 = [S[0] + Math.cos(ang - k) * a, S[1] + Math.sin(ang - k) * a], e2 = [S[0] + Math.cos(ang + k) * a, S[1] + Math.sin(ang + k) * a];
  return e1[1] < e2[1] ? e1 : e2; }
function robot(x, y, s, target, { tool = 'weld', dir = [0, 1], flip = 1, spark = 0 } = {}) {
  push(); translate(x, y); scale(s * flip, s);
  const T = [(target[0] - x) / s * flip, (target[1] - y) / s];
  const S = [0, -128], A = 170, B = 150, TL = tool === 'paint' ? 70 : 78;
  const dl = Math.hypot(dir[0], dir[1]) || 1, dx = dir[0] / dl * flip, dy = dir[1] / dl;
  const Wr = [T[0] - dx * TL, T[1] - dy * TL], E = ik(S, Wr, A, B);
  fillOnly(ell(0, 4, 90, 12, 20), 'rgba(10,10,20,.3)', { boil: 0 });
  // בסיס מוברג ופטיפון
  shape(rr(-74, -26, 148, 26, 5), { fill: '#3b3f47', lw: 4.5, shade: () => { for (const bx of [-60, -30, 30, 60]) dot(bx, -13, 4, '#7c838e'); fillOnly(rect(-74, -26, 148, 5), '#5a606b', { boil: 0 }); } });
  shape([[-58, -26], [-50, -96], [50, -96], [58, -26]], { fill: C.robot, lw: 4.5, shade: () => { fillOnly([[22, -96], [50, -96], [58, -26], [28, -26]], C.robotS, { boil: 0 }); fillOnly([[-46, -92], [-36, -92], [-40, -30], [-50, -30]], C.robotH, { boil: 0 }); } });
  shape(rr(-36, -76, 30, 22, 4), { fill: '#ffffff', lw: 2.5, shade: () => { fillOnly(rect(-32, -70, 22, 3), INK, { boil: 0 }); fillOnly(rect(-32, -63, 14, 3), INK, { boil: 0 }); } });
  shape(ell(-56, -70, 16, 22, 16), { fill: '#5c636e', lw: 3.5 });                         // מנוע ציר
  // זרוע תחתונה
  const n1 = [-(E[1] - S[1]), E[0] - S[0]], l1 = Math.hypot(...n1), u1 = [n1[0] / l1, n1[1] / l1];
  shape([[S[0] + u1[0] * 34, S[1] + u1[1] * 34], [E[0] + u1[0] * 24, E[1] + u1[1] * 24], [E[0] - u1[0] * 24, E[1] - u1[1] * 24], [S[0] - u1[0] * 34, S[1] - u1[1] * 34]], { fill: C.robot, lw: 4.5,
    shade: () => fillOnly([[S[0] - u1[0] * 34, S[1] - u1[1] * 34], [E[0] - u1[0] * 24, E[1] - u1[1] * 24], [E[0] - u1[0] * 8, E[1] - u1[1] * 8], [S[0] - u1[0] * 14, S[1] - u1[1] * 14]], C.robotS, { boil: 0 }) });
  shape(ell(S[0], S[1], 40, 40, 26), { fill: C.robot, lw: 4.5, shade: () => fillOnly(ell(S[0] + 10, S[1] + 8, 30, 30, 20), C.robotS, { boil: 0 }) });
  shape(ell(S[0], S[1], 20, 20, 18), { fill: '#5c636e', lw: 3.5 }); dot(S[0] - 5, S[1] - 5, 5, '#a3aab5');
  // משקל נגד מאחורי המרפק, זרוע עליונה, מנועים
  const n2 = [-(Wr[1] - E[1]), Wr[0] - E[0]], l2 = Math.hypot(...n2), u2 = [n2[0] / l2, n2[1] / l2], bk = [(E[0] - Wr[0]) / l2, (E[1] - Wr[1]) / l2];
  shape(rr(E[0] + bk[0] * 46 - 18, E[1] + bk[1] * 46 - 18, 36, 36, 6), { fill: '#5c636e', lw: 4 });
  shape([[E[0] + bk[0] * 40 + u2[0] * 22, E[1] + bk[1] * 40 + u2[1] * 22], [Wr[0] + u2[0] * 14, Wr[1] + u2[1] * 14], [Wr[0] - u2[0] * 14, Wr[1] - u2[1] * 14], [E[0] + bk[0] * 40 - u2[0] * 22, E[1] + bk[1] * 40 - u2[1] * 22]], { fill: C.robot, lw: 4.5,
    shade: () => fillOnly([[E[0] - u2[0] * 22, E[1] - u2[1] * 22], [Wr[0] - u2[0] * 14, Wr[1] - u2[1] * 14], [Wr[0] - u2[0] * 4, Wr[1] - u2[1] * 4], [E[0] - u2[0] * 8, E[1] - u2[1] * 8]], C.robotS, { boil: 0 }) });
  shape(ell(E[0], E[1], 28, 28, 22), { fill: C.robot, lw: 4.5 }); shape(ell(E[0], E[1], 13, 13, 14), { fill: '#5c636e', lw: 3 });
  // צינור כבלים שחור לאורך הזרוע
  stroke(spline([[S[0] - 30, S[1] + 30], [S[0] - 50, S[1] - 30], [E[0] - u1[0] * 40, E[1] - u1[1] * 40 - 10], [E[0] + bk[0] * 20, E[1] + bk[1] * 20 - 34], [(E[0] + Wr[0]) / 2 + u2[0] * 22, (E[1] + Wr[1]) / 2 + u2[1] * 22]], false, 6), 7, { line: '#22242a' });
  // שורש כף היד והכלי
  shape(ell(Wr[0], Wr[1], 16, 16, 14), { fill: '#5c636e', lw: 3.5 });
  push(); translate(Wr[0], Wr[1]); rotate(Math.atan2(dy, dx) - Math.PI / 2);
  if (tool === 'weld') { // אקדח ריתוך נקודתי בצורת C עם אלקטרודות נחושת
    shape([[-12, 0], [12, 0], [12, 30], [-12, 30]], { fill: '#4a505a', lw: 3.5 });
    shape([[-8, 26], [44, 26], [52, 34], [52, 82], [40, 82], [40, 38], [-8, 38]], { fill: '#3a3f48', lw: 4 });
    shape(rr(-6, 30, 12, 42, 3), { fill: '#7c838e', lw: 3 }); shape(rect(-3, 70, 6, 10), { fill: '#d9822b', lw: 2.5 });
    shape(rect(43, 82, 6, -8), { fill: '#d9822b', lw: 2.5 });
    stroke([[12, 12], [30, 8], [36, -10]], 5, { line: '#c0392b' });
  } else if (tool === 'paint') { // ראש ריסוס פעמון
    shape(rr(-12, 0, 24, 44, 6), { fill: '#e9edf2', lw: 3.5 }); shape([[-14, 44], [14, 44], [20, 62], [-20, 62]], { fill: '#c7ccd3', lw: 3.5 }); shape(ell(0, 64, 22, 6, 14), { fill: '#9aa3ad', lw: 3 });
  } else { shape(rr(-14, 0, 28, 30, 5), { fill: '#4a505a', lw: 3.5 }); shape(rect(-16, 30, 8, 40), { fill: '#7c838e', lw: 3 }); shape(rect(8, 30, 8, 40), { fill: '#7c838e', lw: 3 }); }
  pop();
  pop();
  if (spark > 0) { for (let k = 0; k < 14; k++) { const ph = ((NOW * 2.7 + hash(k * 1.7)) % 1), a = -Math.PI / 2 + (hash(k * 3.3) - .5) * 3.2, L = 30 + 70 * ph;
    stroke([[target[0] + Math.cos(a) * L * .6, target[1] + Math.sin(a) * L * .6 + 40 * ph * ph], [target[0] + Math.cos(a) * L, target[1] + Math.sin(a) * L + 60 * ph * ph]], 3.2 * (1 - ph) + .5, { line: k % 3 ? '#ffd23a' : '#fff6c8' }); }
    glowAt(target[0], target[1], 70, 'rgba(255,230,140,1)', .8 * spark); dot(target[0], target[1], 7, '#ffffff'); }
}

// ───────── רובוט עגלה (AGV) ─────────
function agv(x, y, s, t, load = 1) { push(); translate(x, y); scale(s);
  fillOnly(ell(0, 4, 110, 10, 20), 'rgba(10,10,20,.3)', { boil: 0 });
  for (const wx of [-70, 70]) shape(ell(wx, -8, 11, 11, 14), { fill: '#1d1f25', lw: 3 });
  shape(rr(-100, -40, 200, 32, 8), { fill: '#e9edf2', lw: 4.5, shade: () => { fillOnly(rect(-100, -20, 200, 12), '#c3cad3', { boil: 0 }); for (let k = 0; k < 8; k++) fillOnly(rect(-96 + k * 25, -40, 12, 6), k % 2 ? '#1d1f25' : C.yellow, { boil: 0 }); } });
  shape(rr(-60, -30, 120, 6, 3), { fill: (q12(t) * 2 % 1) < .5 ? '#3fd0ff' : '#1d7fb0', lw: 2 });
  shape(rr(70, -54, 22, 14, 4), { fill: '#2b2f37', lw: 3 }); dot(81, -47, 4, '#ff3b30');
  if (load > 0) { // מדף עם צמיגים
    shape(rect(-86, -126, 8, 86), { fill: C.steelS, lw: 3 }); shape(rect(40, -126, 8, 86), { fill: C.steelS, lw: 3 });
    for (let k = 0; k < 2; k++) { tyre(-20, -70 - k * 0, 30, 0, { blocks: 20 }); }
    shape(rect(-90, -130, 142, 8), { fill: C.steel, lw: 3 }); }
  pop(); }

let NOW = 0;
// ───────── פתיחה: מוזיאון רכב ─────────
function museum(t) {
  K.bands(['#1f3354', '#23395d'], 300, 1180);
  for (let k = 0; k < 9; k++) fillOnly(rect(-200 + k * 190, 300, 6, 880), 'rgba(255,255,255,.05)', { boil: 0 });
  shape(rect(-400, 1180, 2000, 22), { fill: '#d4a640', lw: 4 });
  K.bands(['#5a341c', '#4a2b17'], 1202, 1420);
  for (let k = 0; k < 9; k++) stroke(rr(-180 + k * 190, 1230, 160, 160, 6), 3, { line: '#3a2210', closed: true });
  K.bands(['#9a6236', '#8b5730', '#7d4e2b'], 1420, 2700);
  for (let k = 0; k < 14; k++) stroke([[-400, 1450 + k * 62], [1600, 1450 + k * 62]], 2.5, { line: 'rgba(60,30,10,.35)' });
  // תמונה ממוסגרת של פס ייצור ישן
  shape(rr(60, 860, 300, 220, 8), { fill: '#c99a3a', lw: 5 });
  shape(rect(80, 880, 260, 180), { fill: '#b89a72', lw: 3, shade: () => { fillOnly(rect(80, 1000, 260, 60), '#8a7050', { boil: 0 });
    for (let k = 0; k < 3; k++) { fillOnly(rr(96 + k * 84, 968, 66, 30, 6), '#3a2e22', { boil: 0 }); dot(108 + k * 84, 1000, 9, '#2a2018'); dot(150 + k * 84, 1000, 9, '#2a2018'); fillOnly(rr(102 + k * 84, 922, 14, 44, 5), '#5a4632', { boil: 0 }); }
    fillOnly(ell(210, 900, 200, 60, 20), 'rgba(255,240,200,.18)', { boil: 0 }); } });
  shape(rr(140, 1100, 140, 34, 5), { fill: '#d4a640', lw: 3 }); K.text('\u200E1913', 210, 1118, { font: '800 24px Heebo', fill: '#3a2210' });
  // שלט
  shape(rr(520, 780, 400, 80, 10), { fill: '#d4a640', lw: 4.5 }); K.text('פורד מודל \u200ET', 720, 822, { font: '800 46px Heebo', fill: '#2a1a0c' });
  // במה ומכונית
  K.lightPool(720, 1200, 520, 'rgba(255,240,200,1)', .32);
  shape([[200, 1400], [1240, 1400], [1270, 1450], [170, 1450]], { fill: '#2b2f37', lw: 5, shade: () => fillOnly(rect(150, 1400, 1150, 8), '#d4a640', { boil: 0 }) });
  push(); translate(720, 1404); scale(2.5); fillOnly(ell(0, 0, 190, 10, 30), 'rgba(0,0,0,.4)', { boil: 0 }); modelT(t, 3, [1, 1, 1], 0); pop();
  for (const sx of [130, 1290]) { shape(rect(sx - 8, 1380, 16, 150), { fill: '#d4a640', lw: 4 }); shape(ell(sx, 1378, 16, 16, 14), { fill: '#e8be55', lw: 4 }); shape(ell(sx, 1534, 34, 10, 16), { fill: '#b8902f', lw: 4 }); }
  K.lightPool(720, 1404, 600, 'rgba(255,245,215,1)', .18);
}

// ───────── בית מטבחיים בשיקגו (זיכרון בגווני ספיה) ─────────
function carcass(x, y, k) { push(); translate(x, y);
  stroke([[0, 0], [0, 18]], 4, { line: '#4a4038' }); stroke(arc(0, 26, 10, 10, -Math.PI / 2, Math.PI * .9, 10), 4, { line: '#4a4038' });
  push(); translate(0, 36); scale(k, k);
  shape(spline([[-16, 0], [16, 0], [34, 40], [36, 90], [22, 140], [0, 152], [-22, 140], [-36, 90], [-34, 40]], true, 6), { fill: '#c8645a', lw: 4.5, shade: () => {
    fillOnly(spline([[-10, 4], [10, 4], [26, 44], [24, 96], [0, 136], [-24, 96], [-26, 44]], true, 6), '#a84a42', { boil: 0 });
    for (let j = 0; j < 4; j++) stroke(arc(0, 60 + j * 18, 22, 8, .2, Math.PI - .2, 8), 2.6, { line: '#f2ddc8' }); } });
  stroke(spline([[-16, 0], [-34, 40], [-36, 90], [-22, 140]], false, 6), 5, { line: '#f2ddc8' });
  pop(); pop(); }
function slaughter(t) {
  K.bands(['#7a5a40', '#84634a'], 300, 1180);
  for (let r = 0; r < 26; r++) for (let c = 0; c < 18; c++) { const y = 320 + r * 34, x = -300 + c * 100 + (r % 2) * 50; stroke([[x, y], [x + 92, y]], 2, { line: 'rgba(50,34,22,.35)' }); stroke([[x + 92, y], [x + 92, y + 34]], 2, { line: 'rgba(50,34,22,.25)' }); }
  for (const wx of [60, 460, 860]) { shape([[wx, 1080], [wx, 880], ...arc(wx + 90, 880, 90, 70, Math.PI, TAU, 14), [wx + 180, 1080]], { fill: '#e8d2a6', lw: 5, shade: () => { stroke([[wx + 90, 820], [wx + 90, 1080]], 4, { line: '#5a4030' }); stroke([[wx, 960], [wx + 180, 960]], 4, { line: '#5a4030' }); } }); }
  K.bands(['#5e4a38', '#544232'], 1180, 2700);
  for (let k = 0; k < 10; k++) stroke([[-400, 1210 + k * 60], [1600, 1210 + k * 60]], 2, { line: 'rgba(30,20,10,.3)' });
  // מסילה עילית עם קורות תלייה
  for (let k = 0; k < 6; k++) stroke([[-140 + k * 300, 300], [-140 + k * 300, 980]], 8, { line: '#3e3228' });
  shape(rect(-400, 976, 2000, 18), { fill: '#3e3228', lw: 4, shade: () => fillOnly(rect(-400, 976, 2000, 4), '#6a5848', { boil: 0 }) });
  shape(rr(300, 892, 480, 70, 10), { fill: '#d9c39a', lw: 4.5 }); K.text('בית מטבחיים · שיקגו', 540, 928, { font: '800 40px Heebo', fill: '#3a2818' });
  const b = 300 + (t - PT.sw) * 70;
  for (let j = -6; j < 6; j++) { const x = b + j * D; if (x < -300 || x > 1400) continue;
    const k = 1 - .16 * ST.filter(s => x > s).length;
    shape(rr(x - 14, 970, 28, 12, 4), { fill: '#5a4a3c', lw: 3 }); dot(x - 7, 976, 5, '#2a2018'); dot(x + 7, 976, 5, '#2a2018');
    carcass(x, 982, k); }
  for (let i = 0; i < 3; i++) { const sx = ST[i], near = nearX(b, sx), act = near < 140 ? Math.abs(Math.sin(t * 7 + i)) : 0;
    worker(sx - 70, 1262, .95, 1, t, { kind: 'butcher', tool: 'knife', act, reach: [44 + act * 10, -150 - act * 20] }); }
}
const nearX = (b, sx) => { let m = 1e9; for (let j = -6; j < 6; j++) m = Math.min(m, Math.abs(b + j * D - sx)); return m; };
function sepia() { const g = K.g; g.setTransform(1, 0, 0, 1, 0, 0); const gr = g.createRadialGradient(540, 980, 300, 540, 980, 1150);
  gr.addColorStop(0, 'rgba(90,60,30,0)'); gr.addColorStop(1, 'rgba(60,38,18,.55)'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); }

// ───────── פורד, היילנד פארק ─────────
function ford(t) {
  K.bands(['#a9503a', '#b4573e'], 300, 1180);
  for (let r = 0; r < 26; r++) for (let c = 0; c < 18; c++) { const y = 320 + r * 34, x = -300 + c * 100 + (r % 2) * 50; stroke([[x, y], [x + 92, y]], 2, { line: 'rgba(240,210,190,.35)' }); }
  for (const wx of [-80, 300, 680, 1060]) shape(rect(wx, 860, 240, 220), { fill: '#e9f3ff', lw: 5, shade: () => { fillOnly(rect(wx, 860, 240, 220), 'rgba(160,200,240,.4)', { boil: 0 });
    for (let k = 1; k < 4; k++) stroke([[wx + k * 60, 860], [wx + k * 60, 1080]], 4, { line: '#3a3f48' }); for (let k = 1; k < 3; k++) stroke([[wx, 860 + k * 73], [wx + 240, 860 + k * 73]], 4, { line: '#3a3f48' }); } });
  // צירי הנעה עם רצועות עור מהתקרה
  shape(rect(-400, 812, 2000, 12), { fill: '#3a3f48', lw: 3 });
  for (const px of [100, 520, 940]) { shape(ell(px, 818, 34, 34, 20), { fill: '#5c636e', lw: 4 }); dot(px, 818, 8, '#2a2d33'); stroke([[px - 30, 826], [px - 24, 1010]], 6, { line: '#6a3a1c' }); stroke([[px + 30, 826], [px + 24, 1010]], 6, { line: '#6a3a1c' }); }
  // שעון קיר: הקצב
  { const cx = 610, cy = 950; shape(ell(cx, cy, 58, 58, 30), { fill: '#f6efe0', lw: 6, shade: () => fillOnly(ell(cx + 10, cy + 10, 50, 50, 24), '#e2d6bf', { boil: 0 }) }); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; stroke([pol(cx, cy, 46, a), pol(cx, cy, 52, a)], 3, { line: INK }); }
    const a = -Math.PI / 2 + tt(t) * TAU / 6; stroke([[cx, cy], pol(cx, cy, 44, a)], 4, { line: '#c0392b' }); stroke([[cx, cy], pol(cx, cy, 28, -Math.PI / 2 + tt(t) * TAU / 72)], 6, { line: INK }); dot(cx, cy, 5, INK); }
  K.bands(['#8b6a4a', '#7d5e40'], 1180, 2700);
  for (let k = 0; k < 10; k++) stroke([[-400, 1210 + k * 60], [1600, 1210 + k * 60]], 2.5, { line: 'rgba(50,30,15,.35)' });
  for (let k = 0; k < 30; k++) stroke([[-400 + k * 70 + (k % 2) * 30, 1180], [-400 + k * 70 + (k % 2) * 30, 1260]], 2, { line: 'rgba(50,30,15,.25)' });
  // מסילות ושרשרת הגרירה
  shape(rect(-400, LY - 6, 2000, 12), { fill: '#5c636e', lw: 3.5 }); 
  const ph = (base(t) % 30 + 30) % 30; for (let k = 0; k < 70; k++) dot(-400 + k * 30 + ph, LY, 3.2, '#2a2d33');
}
function fordLine(t) {
  for (const c of cars(t)) { const dr = ST.map(s => clamp((c.x - (s - 110)) / 110, 0, 1)), st = ST.filter(s => c.x >= s - 110).length;
    if (dr[1] > 0 && dr[1] < 1) for (const ox of [-120, 60]) stroke([[c.x + ox * U, 824], [c.x + ox * U, LY - 128 * U - (1 - eo(dr[1])) * 140 * U]], 3, { line: '#2a2d33' });
    if (dr[2] > 0 && dr[2] < 1) for (const ox of [-100, 40]) stroke([[c.x + ox * U, 824], [c.x + ox * U, LY - 196 * U - (1 - eo(dr[2])) * 140 * U]], 3, { line: '#2a2d33' });
    push(); translate(c.x, LY); scale(U); modelT(t, st, dr, c.x / (38 * U)); pop(); }
  const acts = ['wrench', 'hammer', 'wrench'];
  for (let i = 0; i < 3; i++) { const sx = ST[i], n2 = nearest(t, sx), near = n2 ? Math.abs(n2.x - sx) : 999, act = near < 150 && !stopped(t) ? Math.abs(Math.sin(t * 6 + i * 2)) : 0;
    const f = i === 1 ? -1 : 1; worker(sx - 150 * f, 1300, .95, f, t, { kind: 'ford', tool: acts[i], act, reach: [58 + act * 8, -120 - act * 14] }); }
  // ארגז ברגים זהים מול העמדה, ובורג אחד שעף לחור בשלדה
  shape(rr(230, 1318, 190, 54, 6), { fill: C.wood, lw: 4.5, shade: () => { fillOnly(rect(230, 1350, 190, 22), C.woodS, { boil: 0 }); stroke([[230, 1345], [420, 1345]], 2.5, { line: C.woodS }); } });
  for (let k = 0; k < 5; k++) bolt(256 + k * 34, 1300, .7);
  const fly = seg(t, AT.c3 + .9, AT.c3 + 1.9), hole = [base(t) + 40 * U, LY - 60 * U];
  if (t > AT.c3 - 1 && t < E2) {
    if (fly <= 0) bolt(392, 1300, .7);
    else { const s0 = [392, 1300], p = eio(fly), x = lerp(s0[0], hole[0], p), y = lerp(s0[1], hole[1] - 30, p) - Math.sin(Math.PI * p) * 50;
      bolt(x, y, lerp(.7, .5, p), fly < 1 ? p * TAU : 0); if (fly >= 1) dot(hole[0], hole[1], 4, '#c0c6ce'); }
    const k = env(t, AT.c3 + .1, AT.c3 + 2.6, .3, .3); if (k > 0) for (let j = 0; j < 4; j++) K.text('=', 273 + j * 34, 1262, { font: '900 30px Heebo', fill: '#ffffff', outlineW: 6 });
  }
}
// ───────── מפעל היום ─────────
function modern(t) {
  K.bands(['#c3ccd7', '#ccd5df'], 300, 1180);
  for (let k = 0; k < 24; k++) stroke([[-400 + k * 90, 300], [-400 + k * 90, 1180]], 3, { line: 'rgba(120,135,155,.35)' });
  shape(rect(-400, 660, 2000, 90), { fill: '#e6f2ff', lw: 4, shade: () => { for (let k = 0; k < 20; k++) stroke([[-400 + k * 120, 660], [-400 + k * 120, 750]], 4, { line: '#8a96a6' }); } });
  for (const lx of [80, 540, 1000]) { stroke([[lx, 300], [lx, 780]], 3, { line: '#59606b' }); shape([[lx - 60, 780], [lx + 60, 780], [lx + 40, 800], [lx - 40, 800]], { fill: '#59606b', lw: 3.5 }); fillOnly(rect(lx - 40, 800, 80, 5), '#fffbe6', { boil: 0 }); }
  shape(rect(-400, 1100, 2000, 80), { fill: '#9aa6b4', lw: 3 });
  K.bands(['#8d97a3', '#838d99'], 1180, 2700);
  shape(rect(-400, 1286, 2000, 16), { fill: '#2fb15a', lw: 0 }); shape(rect(-400, 1196, 2000, 6), { fill: C.yellow, lw: 0 }); shape(rect(-400, 1318, 2000, 6), { fill: C.yellow, lw: 0 });
  for (let k = 0; k < 20; k++) fillOnly([[-400 + k * 100, 1302], [-360 + k * 100, 1302], [-380 + k * 100, 1318], [-420 + k * 100, 1318]], k % 2 ? C.yellow : '#1d1f25', { boil: 0 });
  // תא צביעה סגור עם זכוכית
  shape(rect(400, 930, 330, 330), { fill: 'rgba(210,235,255,.22)', lw: 5, line: '#59606b' }); shape(rect(400, 912, 330, 22), { fill: '#59606b', lw: 4, shade: () => { for (let k = 0; k < 10; k++) stroke([[410 + k * 32, 916], [410 + k * 32, 930]], 2, { line: '#8a96a6' }); } });
  // מסוע גלילים
  shape(rect(-400, LY - 10, 2000, 22), { fill: '#59606b', lw: 3.5 });
  const ph = (base(t) % 40 + 40) % 40; for (let k = 0; k < 52; k++) { shape(ell(-400 + k * 40 + ph * 0, LY + 1, 8, 8, 10), { fill: '#9aa3ad', lw: 2 }); }
  for (let k = 0; k < 20; k++) stroke([[-380 + k * 100, LY + 12], [-380 + k * 100, LY + 40]], 6, { line: '#59606b' });
}
function andon(t) { // לוח אנדון תלוי
  for (const cx of [280, 800]) stroke([[cx, 300], [cx, 912]], 3, { line: '#59606b' });
  shape(rr(220, 912, 640, 86, 8), { fill: '#1b1e25', lw: 5 });
  const names = ['ריתוך', 'צבע', 'הרכבה'];
  for (let i = 0; i < 3; i++) { const red = stopped(t) && i === 2, fl = red && (q12(t) * 3 % 1) < .55;
    shape(rr(236 + i * 160, 924, 144, 46, 6), { fill: red ? (fl ? '#ff3b30' : '#7a1a14') : '#1f9d4c', lw: 3 }); K.text(names[i], 308 + i * 160, 948, { font: '800 28px Heebo', fill: '#ffffff' }); }
  const p = stopped(t) ? .62 : ((tt(t) * V / D) % 1 + 1) % 1;
  shape(rr(716, 928, 130, 16, 6), { fill: '#2b2f37', lw: 2.5 }); shape(rr(716, 928, 130 * p, 16, 6), { fill: stopped(t) ? '#ff3b30' : '#3fd0ff', lw: 0 });
  K.text('\u200ETAKT', 781, 966, { font: '800 22px Heebo', fill: '#9fe6ff' });
}

// ───────── הפס המודרני ─────────
const GX = 470, GY = 1680, CX = 300;                      // מקום הדמויות בקדמת האולם
const lookG = t => t >= AT.g4 - .2 && t < AT.c6 - .3;       // כולם מסתכלים על הבחור
const aimAt = (bx, by, L) => { const dx = GX - bx, dy = (GY - 380) - by, l = Math.hypot(dx, dy); return [bx + dx / l * L, by + dy / l * L]; };
function weldTarget(t, sx, yOff, pts) { const n = nearest(t, sx);
  if (n && n.x > sx - 20 && n.x < sx + 170) { const tq = stopped(t) ? S0 : t, i = Math.floor(tq * 1.7) % pts.length, fr = (tq * 1.7) % 1;
    return { p: [n.x + pts[i] * U, LY - yOff * U], spark: !stopped(t) && fr > .25 && fr < .85 ? 1 : 0 }; }
  return { p: [sx - 30, LY - 230 * U], spark: 0 }; }
function modernBack(t) {
  // רובוט ריתוך מאחורי הפס
  const w = weldTarget(t, ST[0], 140, [-110, -40, 30, 80]);
  robot(ST[0] + 70, 1214, .62, lookG(t) ? aimAt(ST[0] + 70, 1110, 200) : w.p, { tool: 'weld', dir: lookG(t) ? [1, .3] : [0, 1], flip: -1, spark: lookG(t) ? 0 : w.spark });
  // רובוט צבע בתוך התא
  const n = nearest(t, ST[1]); let pt = [ST[1] + 40, LY - 240 * U], spray = 0;
  if (n && n.x > ST[1] - 130 && n.x < ST[1] + 130 && !stopped(t)) { pt = [n.x + Math.sin(t * 2.4) * 150 * U, LY - 165 * U]; spray = 1; }
  robot(ST[1] + 120, 1214, .62, lookG(t) ? aimAt(ST[1] + 120, 1110, 200) : pt, { tool: 'paint', dir: lookG(t) ? [1, .2] : [0, 1], flip: -1 });
  return { spray, pt, n };
}
function modernLine(t) {
  const b = modernBack(t);
  for (const c of cars(t)) {
    const roof = clamp((c.x - (ST[0] - 110)) / 110, 0, 1), paint = clamp((c.x - (ST[1] - 130)) / 260, 0, 1), trim = clamp((c.x - (ST[2] - 60)) / 100, 0, 1);
    const bad = stopped(t) && Math.abs(c.x - ST[2]) < 120 ? 1 : 0;
    if (roof > 0 && roof < 1) for (const ox of [-120, 40]) stroke([[c.x + ox * U, 810], [c.x + ox * U, LY - 140 * U - (1 - eo(roof)) * 120 * U]], 3, { line: '#3a3f48' });
    push(); translate(c.x, LY); scale(U); body(t, c.id, { roof, paint, trim, rot: c.x / (34 * U), bad }); pop();
    if (bad) { K.text('!', c.x - 10, LY - 190, { font: '900 64px Heebo', fill: '#ff3b30', outlineW: 8, outlineCol: '#ffffff' }); }
  }
  if (b.spray && b.n) { const [x, y] = b.pt, col = PAINT[b.n.id][0];
    fillOnly([[x - 8, y + 4], [x + 8, y + 4], [x + 46, y + 60], [x - 46, y + 60]], col, { boil: .6 }); glowAt(x, y + 50, 70, col, .5); }
  // רובוט ריתוך קדמי
  const w2 = weldTarget(t, ST[0], 55, [-150, -60, 60, 150]);
  robot(ST[0] - 200, 1336, .66, lookG(t) ? aimAt(ST[0] - 200, 1230, 210) : w2.p, { tool: 'weld', dir: lookG(t) ? [1, .2] : [.9, -.2], flip: 1, spark: lookG(t) ? 0 : w2.spark });
  // עובדת בהרכבה, ורובוט עגלה שמביא צמיגים בדיוק בזמן
  const n3 = nearest(t, ST[2]), near = n3 ? Math.abs(n3.x - ST[2]) : 999, act = near < 150 && !stopped(t) ? Math.abs(Math.sin(t * 6)) : 0;
  worker(ST[2] - 150, 1300, .95, lookG(t) ? -1 : 1, t, { kind: 'modern', tool: 'gun', act, look: lookG(t) ? 1 : 0, reach: [62 + act * 6, -110 - act * 10] });
  const ax = lerp(1500, ST[2] + 10, eo(seg(t, AT.c4 + 2.6, AT.c4 + 4.6)));
  agv(ax, 1352, .8, t, 1);
  if (t > AT.c4 + 4.4 && t < AT.c4 + 6.4) K.text('בדיוק בזמן', ax - 50, 1215, { font: '800 30px Heebo', fill: '#ffffff', outlineW: 8, outlineCol: '#1d6fd0' });
  andon(t);
  if (stopped(t)) { const fl = (q12(t) * 3 % 1) < .55; shape(rect(ST[2] + 214, 1000, 12, 260), { fill: '#59606b', lw: 3 }); shape(rr(ST[2] + 200, 960, 40, 44, 8), { fill: fl ? '#ff3b30' : '#8a1d16', lw: 4 }); if (fl) glowAt(ST[2] + 220, 982, 160, 'rgba(255,60,40,1)', .55); }
}

// ───────── הדלת של הבחור ─────────
function door(x, y, s, rot, bent = 1) { push(); translate(x, y); rotate(rot); scale(s);
  shape([[-115, -10], [-60, -78], [70, -80], [112, -10], [115, 80], [-112, 86]], { fill: '#e3262b', lw: 5, shade: () => {
    fillOnly([[-112, 40], [115, 36], [115, 86], [-112, 86]], '#a8151a', { boil: 0 }); fillOnly([[-108, 4], [112, 2], [112, 8], [-108, 10]], '#ff7a6e', { boil: 0 }); } });
  shape([[-100, -14], [-56, -66], [62, -68], [98, -14]], { fill: '#2b3f5c', lw: 4, shade: () => fillOnly([[-20, -66], [4, -66], [-30, -14], [-54, -14]], 'rgba(220,240,255,.45)', { boil: 0 }) });
  shape(rr(40, 20, 34, 9, 3), { fill: '#a8151a', lw: 3 });
  if (bent) { shape([[115, 60], [140, 96], [104, 86]], { fill: '#e3262b', lw: 4 }); stroke([[96, 70], [118, 62]], 3, { line: '#7a0e12' }); }
  pop(); }

// ───────── מצלמה ─────────
const WIDE = [540, 1150, 1.1], GC = [400, 1360, 1.35];
const SH = [...K.introShots([650, 1150, .85], [660, 1170, .88], [790, 1330]),
  [PT.sw, WIDE, [540, 1145, 1.12]],
  [E1, WIDE, [540, 1145, 1.12]],
  [AT.g2 - .1, GC, [400, 1360, 1.4]],
  [AT.c3, [440, 1260, 2.3], [470, 1250, 2.4]],
  [AT.c3 + 3.4, WIDE, [540, 1145, 1.12]],
  [E2, [130, 1078, 1.9], [540, 1075, 1.9], 'io'],
  [AT.c4 + 3.4, WIDE, [545, 1145, 1.12]],
  [AT.g3 - .1, GC, [400, 1360, 1.4]],
  [AT.c5, WIDE, [545, 1145, 1.12]],
  [AT.g4 - .1, [520, 1330, 1.1], [520, 1330, 1.14]],
  [AT.c6 - .3, WIDE, [540, 1145, 1.14]]];
const offShot = t => (t >= AT.c3 && t < AT.c3 + 3.4) || (t >= E2 && t < AT.c4 + 3.4);
K.shake(S0, .4, 8);

function render(t) {
  NOW = t;
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    museum(t);
    K.CUBE(400, 1560, .9, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(620, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, .3] });
    K.portalAt(790, 1330, t, 130);
  } else {
    const e = era(t);
    if (e === 0) { slaughter(t); sepia(); }
    else if (e === 1) { ford(t); fordLine(t); }
    else { modern(t); modernLine(t); }
    const talkC = K.talking('CUBE', t), talkG = K.talking('GUY', t), panic = t >= AT.g4 - .2 && t < AT.c6 - .3;
    const ox = offShot(t) ? 3000 : 0, hold = t >= AT.g3 - .1 && t < AT.g4 - .2;
    K.CUBE(CX + ox, GY, .6, -1, t, { mood: t >= AT.c6 - .3 ? 'happy' : talkC ? 'explain' : 'deadpan', device: 1, look: [.6, -.3] });
    K.GUY(GX + ox, GY, .6, 1, t, { mood: panic ? 'panic' : t >= AT.c6 - .3 ? 'calm' : hold ? 'proud' : talkG ? 'curious' : 'neutral', look: panic ? [-.8, -.4] : [.6, -.3],
      ...(hold ? { armR: [110, -400], armL: [-110, -400] } : {}) });
    if (hold) door(GX + ox, GY - 186, 1.0, -.05 + Math.sin(t * 3) * .02);
    else if (t >= AT.g4 - .2 && t < AT.c6 - .3) { const f = eo(seg(t, AT.g4 - .2, AT.g4 + .2)); door(GX + ox + 170 * f, lerp(GY - 186, GY - 80, f), .85, lerp(-.05, 1.2, f) * (f < 1 ? 1 : 1), 1); }
    if (panic) for (let k = 0; k < 3; k++) K.text('!', GX - 60 + k * 60 + ox, GY - 600 - Math.abs(Math.sin(t * 8 + k)) * 16, { font: '900 52px Heebo', fill: '#ff3b30', outlineW: 7, outlineCol: '#ffffff' });
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'hum', dur: 9, f: 55, v: .08 },
  { t: PT.sw + .2, type: 'creak', v: .35 }, { t: PT.sw + 2.2, type: 'creak', v: .3 }, { t: PT.sw + 4.2, type: 'creak', v: .3 },
  { t: E1, type: 'whoosh', dur: .8, v: .3 }, { t: E1 + .1, type: 'rumble', dur: 4, v: .2 },
  { t: AT.c3 + .9, type: 'whoosh', dur: .9, v: .25 }, { t: AT.c3 + 1.9, type: 'clack', v: .6 }, { t: AT.c3 + 2.0, type: 'ding', m: 84, v: .25 },
  { t: AT.c3 + 3.1, type: 'thump', v: .5, f: 70 },
  { t: AT.c3 + 4, type: 'tick', v: .3 }, { t: AT.c3 + 5, type: 'tick', v: .3 }, { t: AT.c3 + 6, type: 'tick', v: .3 }, { t: AT.c3 + 7, type: 'tick', v: .3 }, { t: AT.c3 + 8, type: 'tick', v: .3 },
  { t: E2, type: 'whoosh', dur: .8, v: .3 }, { t: E2 + .2, type: 'hum', dur: 12, f: 80, v: .1 },
  { t: E2 + .4, type: 'hiss', dur: .5, v: .3 }, { t: E2 + 1.0, type: 'hiss', dur: .5, v: .3 }, { t: E2 + 1.6, type: 'hiss', dur: .5, v: .3 }, { t: E2 + 2.4, type: 'hiss', dur: 1.2, v: .25 },
  { t: AT.c4 + 4.4, type: 'beep', f: 880, d: .12, v: .3 }, { t: AT.c4 + 4.6, type: 'beep', f: 1175, d: .12, v: .3 },
  { t: S0, type: 'alarm', dur: 1.6, v: .35 }, { t: S0, type: 'thump', v: .5, f: 60 },
  { t: AT.g4 - .2, type: 'clack', v: .7 },
  { t: S1, type: 'beep', f: 660, d: .15, v: .3 }, { t: S1 + .1, type: 'rumble', dur: 2.5, v: .25 },
]);
