// סיר לחץ: "ככל שהאש חזקה יותר, המים הרותחים חמים יותר". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, quad, dot, seg, eo, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { steel: '#c3c9cf', steelS: '#9aa2ab', steelD: '#7d858e', black: '#2b2a2a', blackS: '#1c1b1b', rubber: '#26221f', water: '#7fb6d6', waterS: '#5d97bb', waterL: '#a9d3ea',
  steam: '#f4f8fb', potato: '#e3c27a', potatoS: '#c9a35a', carrot: '#e57a2e', carrotS: '#c45f1c', flameB: '#4a8fe8', flameY: '#ffd04a', flameO: '#f08a2c',
  glass: '#2a2a2e', glassS: '#1c1c20', tiles: '#eef0ea', tilesS: '#d5d8cf', wall: '#e9e1d2', grate: '#3a3634' };

// ───────── זמנים ─────────
const LIDDOWN = AT.c3 + .3, LOCK = AT.c3 + 1.15;
const pres = t => eio(seg(t, LOCK + .3, AT.c3 + 5.4));                 // 0 = לחץ האוויר בחוץ, 1 = פי שניים
const temp = t => t < AT.c4 + 2.2 ? 100 : Math.round(lerp(100, 120, eio(seg(t, AT.c4 + 2.2, AT.c4 + 4.4))));
const flame = t => t < PT.sw ? (t < AT.g1 + 1.2 ? .5 : 1) : t < AT.c3 ? 1 : t < AT.g3 + .6 ? .55 : t < AT.c6 - .5 ? 1.25 : .45;
const venting = t => t > AT.c5 + 1.4 && t < AT.c6 - .3;               // השסתום משחרר אדים בשריקה
const timer = t => 1 - .667 * eio(seg(t, AT.c4 + 5.2, AT.c4 + 6.8));   // זמן הבישול: לשליש

// ───────── להבות ─────────
function flames(cx, y, w, k, t, s = 1) {
  if (k <= 0) return;
  const n = Math.round(w / 34);
  for (let i = 0; i < n; i++) { const x = cx - w / 2 + (i + .5) * w / n, h = (34 + 26 * k) * s * (1 + .25 * Math.sin(q12(t) * 17 + i * 2.1)), lean = Math.sin(q12(t) * 9 + i) * 5 * s;
    shape([[x - 13 * s, y], [x + lean, y - h], [x + 13 * s, y]], { fill: C.flameB, lw: 4, shade: () => fillOnly([[x - 6 * s, y], [x + lean * .6, y - h * .55], [x + 6 * s, y]], k > 1 ? C.flameO : '#9cc8ff', { boil: .3 }) }); }
}

// ───────── המטבח (פתיחה) ─────────
const gl = (pts, a = .8, w = 5) => stroke(pts, w, { line: '#ffffff', boil: .1, alpha: a });
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }
// a real stovetop pressure cooker: polished steel pot with a capsule base, two long handles that line up when the lid is locked,
// the lid with its locking handle, a weighted pressure regulator, a pressure gauge and a red safety pin
function cooker(x, y, t, s = 1) {   // x = centre, y = bottom of the pot
  push(); translate(x, y); scale(s);
  // pot handles: the long one (pot) under the lid's long one, and a short helper handle on the other side
  shape(rr(140, -168, 250, 34, 16), { fill: C.black, lw: 6, shade: () => { gl([[160, -160], [370, -160]], .35, 4); for (const xx of [220, 300]) stroke([[xx, -166], [xx, -138]], 2, { line: '#454343', boil: 0 }); } });
  shape(rr(-212, -150, 70, 28, 12), { fill: C.black, lw: 6 });
  // pot body with reflections of the room and a heavy base
  shape(rr(-150, -200, 300, 200, 22), { fill: C.steel, lw: 8, shade: () => { fillOnly(rect(70, -210, 90, 220), C.steelS, { boil: .2 }); fillOnly(rect(-104, -200, 34, 200), '#f4f7f9', { boil: 0, alpha: .9 }); fillOnly(rect(-56, -200, 12, 200), '#f4f7f9', { boil: 0, alpha: .6 });
    fillOnly(rect(-150, -120, 300, 26), C.steelD, { boil: 0, alpha: .25 }); } });
  shape(rr(-156, -26, 312, 26, 8), { fill: C.steelD, lw: 6, shade: () => gl([[-140, -20], [130, -20]], .5, 3) });
  // the lid rim (gasket line) and lid dome
  shape(rect(-160, -214, 320, 20), { fill: C.steelS, lw: 7, shade: () => fillOnly(rect(-160, -198, 320, 4), C.rubber, { boil: 0 }) });
  shape(K.spline([[-152, -214], [-100, -258], [100, -258], [152, -214]], true, 6), { fill: C.steel, lw: 7, shade: () => { fillOnly(ell(60, -228, 80, 26, 16), C.steelS, { boil: .2 }); gl([[-110, -236], [-30, -250]], .9, 5); } });
  // lid handle: rides on top of the pot handle (locked)
  shape(rr(120, -206, 270, 34, 16), { fill: '#3a3838', lw: 6, shade: () => gl([[140, -198], [370, -198]], .4, 4) });
  shape(rr(150, -214, 40, 14, 5), { fill: C.steelD, lw: 4 });
  // pressure gauge on the lid
  shape(rect(-82, -270, 12, 22), { fill: C.steelD, lw: 4 });
  shape(ell(-76, -296, 30, 30, 24), { fill: '#fbfaf6', lw: 5, shade: () => { fillOnly(K.arc(-76, -296, 24, 24, Math.PI * .8, Math.PI * 1.4, 8).concat([[-76, -296]]), '#57b65a', { boil: 0 }); fillOnly(K.arc(-76, -296, 24, 24, Math.PI * 1.4, Math.PI * 2.2, 8).concat([[-76, -296]]), '#f0b24a', { boil: 0, alpha: .8 }); } });
  stroke([[-76, -296], [-76 + Math.cos(Math.PI * 1.25) * 20, -296 + Math.sin(Math.PI * 1.25) * 20]], 4, { line: '#c8402e' }); dot(-76, -296, 4);
  stroke(K.arc(-76, -296, 30, 30, 3.6, 4.6, 8), 3, { line: '#ffffff', boil: 0 });
  // weighted regulator on its vent pipe, and the red safety pin
  shape(rect(-7, -292, 14, 36), { fill: C.steelD, lw: 5 });
  push(); translate(0, -292); rotate(venting(t) ? Math.sin(q12(t) * 30) * .25 : 0); shape(rr(-22, -38, 44, 40, 12), { fill: C.black, lw: 6, shade: () => gl([[-14, -30], [-14, -6]], .5, 3) }); pop();
  shape(rr(52, -272, 16, 18, 4), { fill: '#d64a3a', lw: 4 });
  pop();
}
function kitchen(t) {
  K.room({ wall: C.wall, floor: '#a9825a', floorS: '#8d6a45', tiles: [800, 1180, C.tiles, C.tilesS] });
  K.counter(-300, 1200, 1180, { col: '#6f8a7a', colS: '#5b7465', slab: '#d8d2c6' });
  // a shelf with real jars: pasta, red lentils, rice; glass with highlights and metal lids
  shape(rect(-60, 720, 420, 18), { fill: '#8a6444', lw: 6, shade: () => fillOnly(rect(-60, 720, 420, 5), '#b08460', { boil: 0 }) });
  for (const [x, kind] of [[10, 'pasta'], [120, 'lentil'], [230, 'rice']]) {
    shape(rr(x, 604, 80, 116, 14), { fill: '#e6f1f4', lw: 6, alpha: .95, shade: () => {
      const top = 640;
      if (kind === 'pasta') { fillOnly(rect(x + 6, top, 68, 76), '#f6d58a', { boil: 0 }); for (let k = 0; k < 14; k++) { const px = x + 12 + (k % 4) * 16, py = top + 8 + Math.floor(k / 4) * 18; push(); translate(px, py); rotate(hash(k) * 3); shape(rr(-8, -4, 16, 8, 3), { fill: '#f2c160', lw: 2 }); pop(); } }
      if (kind === 'lentil') { fillOnly(rect(x + 6, top + 10, 68, 66), '#e0662e', { boil: 0 }); for (let k = 0; k < 30; k++) dot(x + 10 + hash(k * 3.1) * 60, top + 14 + hash(k * 7.7) * 58, 4, hash(k) > .5 ? '#f08a4a' : '#c4501e'); }
      if (kind === 'rice') { fillOnly(rect(x + 6, top + 4, 68, 72), '#f7f3e6', { boil: 0 }); for (let k = 0; k < 34; k++) { const px = x + 10 + hash(k * 2.3) * 60, py = top + 8 + hash(k * 5.9) * 64; stroke([[px - 3, py - 1], [px + 3, py + 1]], 2, { line: '#d8d0b8', boil: 0 }); } }
      fillOnly(rect(x + 10, 610, 10, 104), '#ffffff', { boil: 0, alpha: .6 }); } });
    shape(rr(x - 4, 592, 88, 20, 6), { fill: '#b9c0c8', lw: 5, shade: () => gl([[x + 4, 598], [x + 76, 598]], .8, 3) });
    shape(rr(x + 14, 660, 52, 26, 4), { fill: '#fffaf0', lw: 3 }); }
  // the hob: black glass with a gas burner, cast-iron pan supports and two knobs
  shape(rect(520, 1168, 380, 16), { fill: C.glass, lw: 6, shade: () => gl([[530, 1172], [880, 1172]], .3, 3) });
  for (const [x, on] of [[620, 1], [800, 0]]) shape(ell(x, 1238, 26, 26, 20), { fill: '#e6e2da', lw: 6, shade: () => gl(K.arc(x, 1238, 20, 20, 3.6, 4.6, 8), .9, 3) });
  push(); translate(620, 1238); rotate(t < AT.g1 + 1.2 ? -.4 : 1.9); shape(rect(-5, -22, 10, 24), { fill: INK, lw: 2 }); pop();
  push(); translate(800, 1238); rotate(-.4); shape(rect(-5, -22, 10, 24), { fill: INK, lw: 2 }); pop();
  shape(rr(660, 1150, 100, 18, 6), { fill: '#3a3634', lw: 5 });
  for (const sx of [-1, 1]) shape([[710 + sx * 60, 1168], [710 + sx * 110, 1168], [710 + sx * 110, 1150], [710 + sx * 70, 1150]], { fill: C.grate, lw: 5 });
  flames(710, 1150, 110, flame(t), t, .7);
  cooker(710, 1146, t, .45);
  // gentle steam from the regulator
  for (let k = 0; k < 3; k++) { const ph = (t * .4 + k / 3) % 1; stroke(quad([710 + k * 6, 1000 - ph * 160], [730 + Math.sin(t * 2 + k) * 24, 950 - ph * 160], [704, 900 - ph * 160]), 5, { line: '#ffffff', alpha: (1 - ph) * .8 }); }
  // a cutting board with the dinner: potato, carrot, onion
  shape(rr(930, 1150, 230, 26, 10), { fill: '#c99a63', lw: 6, shade: () => { fillOnly(rect(930, 1150, 230, 6), '#e3b882', { boil: 0 }); for (let k = 0; k < 3; k++) stroke([[946, 1158 + k * 6], [1140, 1160 + k * 6]], 1.5, { line: '#a97f48', boil: 0 }); } });
  potato(980, 1126, 34, 0); carrot(1020, 1140, .1, 1.1); onion(1110, 1116, 30);
}
// ───────── real food ─────────
function potato(x, y, r, a) {
  shape(K.spline([[x - r, y], [x - r * .6, y - r * .7], [x + r * .3, y - r * .8], [x + r, y - r * .2], [x + r * .7, y + r * .6], [x - r * .5, y + r * .6]], true, 6), { fill: '#d9b26a', lw: 5, shade: () => {
    fillOnly(ell(x + r * .3, y + r * .25, r * .7, r * .4, 14), '#b88d4a', { boil: 0 }); for (let k = 0; k < 5; k++) dot(x - r * .6 + hash(k * 3 + x) * r * 1.2, y - r * .5 + hash(k * 7 + x) * r, 2.5, '#8c6630');
    fillOnly(ell(x - r * .35, y - r * .4, r * .25, r * .12, 10), '#f6deb0', { boil: 0 }); } });
}
function carrot(x, y, a, s = 1) {
  push(); translate(x, y); rotate(a); scale(s);
  shape([[-60, -10], [40, -14], [62, 0], [40, 14], [-60, 10]], { fill: '#f08a24', lw: 5, shade: () => { for (const xx of [-34, -8, 18]) stroke([[xx, -10], [xx + 4, -4]], 2, { line: '#c4611a', boil: 0 }); fillOnly(rect(-60, 2, 110, 8), '#d06f18', { boil: 0 }); gl([[-50, -6], [30, -8]], .6, 3); } });
  for (const k of [-1, 0, 1]) shape([[-60, 0], [-92, k * 16 - 4], [-90, k * 16 + 4]], { fill: '#4fae4a', lw: 3 });
  pop();
}
function onion(x, y, r) {
  shape(K.spline([[x, y - r * 1.4], [x + r * .9, y - r * .3], [x + r * .8, y + r * .7], [x, y + r * .9], [x - r * .8, y + r * .7], [x - r * .9, y - r * .3]], true, 6), { fill: '#c9733a', lw: 5, shade: () => {
    for (const k of [-.5, 0, .5]) stroke(quad([x, y - r * 1.3], [x + k * r * 1.6, y], [x + k * r * .4, y + r * .85]), 2, { line: '#9c5224', boil: 0 }); gl([[x - r * .5, y - r * .5], [x - r * .6, y + r * .2]], .5, 4); } });
  stroke([[x, y - r * 1.4], [x + 4, y - r * 1.8]], 3, { line: '#7a4a24' });
}
// a cut potato chunk, a carrot coin and a chicken drumstick, for inside the pot (big)
function chunkPotato(x, y, r, a) {
  push(); translate(x, y); rotate(a);
  shape(K.spline([[-r, -r * .5], [-r * .3, -r * .9], [r * .8, -r * .6], [r, r * .3], [r * .2, r * .8], [-r * .8, r * .6]], true, 5), { fill: '#f3dc9a', lw: 6, shade: () => {
    fillOnly([[r * .8, -r * .6], [r, r * .3], [r * .2, r * .8], [r * .3, r * .1]], '#d9bd74', { boil: 0 });
    stroke(K.spline([[-r * 1.05, -r * .45], [-r * .3, -r * .92], [r * .82, -r * .58]], false, 6), 10, { line: '#a8783a', boil: 0 }); stroke(K.spline([[-r * 1.05, -r * .45], [-r * .3, -r * .92], [r * .82, -r * .58]], false, 6), 3, { line: '#c99a58', boil: 0 }); gl([[-r * .4, -r * .3], [r * .2, -r * .35]], .6, 4); for (let k = 0; k < 6; k++) dot(-r * .5 + hash(k * 5 + r) * r, -r * .2 + hash(k * 3 + r) * r * .7, 3, '#e7cd85'); } });
  pop();
}
function carrotCoin(x, y, r, a) {
  push(); translate(x, y); rotate(a);
  shape(ell(0, r * .25, r, r * .45, 20), { fill: '#d06f18', lw: 5 });
  shape(ell(0, 0, r, r * .45, 20), { fill: '#f59a32', lw: 5, shade: () => { shape(ell(0, 0, r * .5, r * .22, 14), { fill: '#ffb347', lw: 2 }); for (let k = 0; k < 8; k++) { const b = k / 8 * TAU; stroke([[Math.cos(b) * r * .52, Math.sin(b) * r * .23], [Math.cos(b) * r * .85, Math.sin(b) * r * .38]], 1.5, { line: '#e07f22', boil: 0 }); } } });
  pop();
}
function drumstick(x, y, a, s = 1) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(40, -10, 60, 20, 10), { fill: '#f6efe2', lw: 5 }); shape(ell(104, -10, 14, 12, 10), { fill: '#f6efe2', lw: 4 }); shape(ell(104, 10, 14, 12, 10), { fill: '#f6efe2', lw: 4 });
  shape(K.spline([[-80, 0], [-60, -46], [0, -44], [50, -14], [50, 14], [0, 44], [-60, 46]], true, 6), { fill: '#c8763a', lw: 6, shade: () => { fillOnly(ell(-10, 18, 60, 22, 16), '#9c5224', { boil: 0 }); gl([[-50, -28], [10, -30]], .6, 5); for (let k = 0; k < 6; k++) dot(-50 + hash(k * 3) * 80, -20 + hash(k * 7) * 40, 2.5, '#8a4a1e'); } });
  pop();
}

// ───────── בתוך הסיר ─────────
const X0 = 80, X1 = 1000, TOP = 720, BOT = 1520, WY = 1060;     // דפנות, פני המים
function potInside(t) {
  // רקע: קיר המטבח והכיריים
  K.screenRect(C.wall);
  const tl = [];
  fillOnly(rect(-600, 300, 2400, 1300), C.tiles, { boil: 0 });
  for (let y = 300; y < 1600; y += 120) stroke([[-600, y], [2000, y]], 3, { line: C.tilesS, boil: .3 });
  for (let x = -600; x < 2000; x += 120) stroke([[x, 300], [x, 1560]], 3, { line: C.tilesS, boil: .3 });
  fillOnly(rect(-600, 1600, 2400, 800), C.glass, { boil: 0 }); fillOnly(rect(-600, 1660, 2400, 800), '#5b7465', { boil: 0 }); stroke([[-600, 1600], [2000, 1600]], 7); stroke([[-600, 1660], [2000, 1660]], 6);
  // מבער ולהבות מתחת לסיר
  shape(rect(140, 1588, 800, 22), { fill: C.grate, lw: 6 });
  flames(540, 1590, 740, flame(t), t, 1.3);
  // דופן הסיר בחתך: פלדה, תחתית עבה
  shape(rect(X0, TOP - 10, X1 - X0, BOT - TOP + 50), { fill: '#d6dde2', lw: 8 });
  fillOnly(rect(X0 + 30, TOP - 10, X1 - X0 - 60, BOT - TOP + 10), '#e7ecef', { boil: 0 });
  for (const x of [X0, X1 - 30]) shape(rect(x, TOP - 10, 30, BOT - TOP + 20), { fill: C.steel, lw: 7, shade: () => fillOnly(rect(x + 18, TOP - 10, 14, BOT - TOP + 20), C.steelS, { boil: .3 }) });
  shape(rect(X0, BOT, X1 - X0, 44), { fill: C.steelS, lw: 7, shade: () => fillOnly(rect(X0, BOT + 26, X1 - X0, 18), C.steelD, { boil: .3 }) });
  // ידיות
  shape(rr(X0 - 150, TOP + 60, 152, 46, 20), { fill: C.black, lw: 7 }); shape(rr(X1 - 2, TOP + 90, 120, 46, 20), { fill: C.black, lw: 7 });
  // מים
  const wv = k => WY + Math.sin(k * .03 + t * 5) * 6 * (1 + flame(t) * .5);
  const surf = []; for (let x = X0 + 30; x <= X1 - 30; x += 20) surf.push([x, wv(x)]);
  shape([...surf, [X1 - 30, BOT], [X0 + 30, BOT]], { fill: C.water, lw: 0, line: null, shade: () => fillOnly(rect(X0, BOT - 120, X1 - X0, 120), C.waterS, { boil: .3 }) });
  stroke(surf, 6, { line: C.waterS });
  // the food at the bottom: potato chunks, carrot coins, a chicken drumstick
  drumstick(560, 1440, -.15, 1.4);
  for (const [x, y, r, a] of [[200, 1450, 64, .3], [860, 1445, 60, -.4], [380, 1330, 52, 1.2], [720, 1340, 50, 2.1]]) chunkPotato(x, y, r, a);
  for (const [x, y, r, a] of [[330, 1470, 44, .2], [440, 1430, 40, -.3], [760, 1470, 42, .1], [640, 1290, 38, .5], [240, 1350, 38, -.2]]) carrotCoin(x, y, r, a);
  // בועות אדים שנולדות בתחתית ועולות
  const nb = Math.round(10 + 14 * flame(t));
  for (let k = 0; k < nb; k++) { const sp = .45 + .25 * flame(t), ph = (t * sp + hash(k * 4.7)) % 1, x = X0 + 70 + hash(k * 9.1) * (X1 - X0 - 140) + Math.sin(ph * 9 + k) * 12, y = lerp(BOT - 20, WY + 10, ph);
    shape(ell(x, y, 6 + ph * 18, 6 + ph * 16, 16), { fill: C.waterL, lw: 4 }); }
}
// מולקולות שקופצות מפני המים: בסיר פתוח בורחות, בלחץ נדחפות בחזרה
function escapers(t, p) {
  for (let k = 0; k < 14; k++) { const per = 1.3 + hash(k) * .6, ph = ((t + hash(k * 3.3) * per) % per) / per, x = 140 + k * 58 + Math.sin(k) * 10;
    const H = lerp(420, 90, p);
    let y; if (p < .5) y = WY - ph * H * 1.6; else y = WY - 4 * H * ph * (1 - ph);
    const fade = p < .5 ? 1 - seg(ph, .7, 1) : 1;
    if (fade > 0) { dot(x, y, 10 * fade, INK); dot(x, y, 7 * fade, p < .5 && ph > .3 ? C.steam : C.waterL); } }
}
// אדים בחלל שמעל המים
function steam(t, p, open) {
  const n = Math.round(10 + 46 * p);
  for (let k = 0; k < n; k++) { let x, y;
    if (open) { const ph = (t * .25 + hash(k * 2.1)) % 1; x = X0 + 60 + hash(k * 5.3) * (X1 - X0 - 120) + Math.sin(t * 2 + k) * 20; y = lerp(WY - 30, 260, ph); }
    else { x = X0 + 50 + (hash(k * 5.3) * (X1 - X0 - 100) + t * (60 + hash(k) * 120) * (hash(k * 7) > .5 ? 1 : -1)); const wd = X1 - X0 - 100; x = X0 + 50 + Math.abs(((x - X0 - 50) % (2 * wd) + 2 * wd) % (2 * wd) - wd);
      y = TOP + 40 + hash(k * 8.7) * (WY - TOP - 80) + Math.sin(t * 3 + k * 2) * 26; }
    dot(x, y, 10, INK); dot(x, y, 7.5, C.steam); }
}
function lid(t) {
  const d = eo(seg(t, LIDDOWN, LOCK - .1)), y = lerp(-330, 0, d), a = lerp(-.12, 0, d);
  push(); translate(540, TOP + y); rotate(a);
  // אטם גומי בשפה
  shape(rr(-468, -20, 936, 26, 12), { fill: C.rubber, lw: 6 });
  shape(K.spline([[-470, -18], [-380, -92], [380, -92], [470, -18]], true, 8), { fill: C.steel, lw: 8, shade: () => { fillOnly(ell(180, -60, 200, 40, 20), C.steelS, { boil: .3 }); fillOnly(ell(-260, -70, 90, 12, 14), '#eef2f5', { boil: .2 }); } });
  // זיזי נעילה
  for (const sx of [-1, 1]) { const lx = sx * (472 + (1 - eo(seg(t, LOCK - .05, LOCK + .15))) * 0); shape(rr(sx > 0 ? lx - 4 : lx - 34, -26, 38, 40, 8), { fill: C.steelD, lw: 6 }); }
  // ידית המכסה
  shape(rr(-200, -132, 400, 34, 16), { fill: C.black, lw: 7 });
  // מד לחץ
  const p = pres(t), gx = -300, gy = -150;
  shape(rect(gx - 8, gy + 30, 16, 40), { fill: C.steelD, lw: 5 });
  shape(ell(gx, gy, 64, 64, 36), { fill: '#fbfaf6', lw: 7, shade: () => fillOnly(ell(gx, gy + 40, 64, 30, 20), '#ece8de', { boil: .2 }) });
  for (let i = 0; i <= 4; i++) { const an = Math.PI * (.8 + i * .35); stroke([[gx + Math.cos(an) * 44, gy + Math.sin(an) * 44], [gx + Math.cos(an) * 56, gy + Math.sin(an) * 56]], 4); }
  K.text('1', gx + Math.cos(Math.PI * .8) * 30, gy + Math.sin(Math.PI * .8) * 30 - 2, { font: '800 24px Heebo' });
  K.text('2', gx + Math.cos(Math.PI * 2.2) * 30, gy + Math.sin(Math.PI * 2.2) * 30 - 2, { font: '800 24px Heebo' });
  const na = Math.PI * (.8 + 1.4 * p) + (venting(t) ? Math.sin(q12(t) * 25) * .04 : 0);
  stroke([[gx, gy], [gx + Math.cos(na) * 48, gy + Math.sin(na) * 48]], 7, { line: '#c8402e' }); dot(gx, gy, 8);
  // שסתום משקולת ושסתום ביטחון
  shape(rect(-10, -150, 20, 64), { fill: C.steelD, lw: 5 });
  push(); translate(0, -150); rotate(venting(t) ? Math.sin(q12(t) * 30) * .3 : 0); translate(0, venting(t) ? -6 - Math.abs(Math.sin(q12(t) * 30)) * 8 : 0);
  shape(rr(-30, -54, 60, 56, 14), { fill: C.black, lw: 7, shade: () => fillOnly(rect(10, -60, 24, 70), C.blackS, { boil: .3 }) }); pop();
  shape(rr(250, -112, 40, 30, 8), { fill: P.brass, lw: 5 }); shape(rr(258, -132, 24, 24, 6), { fill: '#d64a3a', lw: 5 });
  pop();
  return y;
}
function steamJet(t, k) {
  if (k <= 0) return;
  for (let i = 0; i < 9; i++) { const ph = (t * 1.6 + i / 9) % 1, x = 540 + (i % 2 ? 1 : -1) * (30 + ph * 220), y = TOP - 240 - ph * 260 + Math.sin(i + t * 6) * 10;
    shape(ell(x, y, 20 + ph * 50, 16 + ph * 36, 18), { fill: C.steam, lw: 5, alpha: (1 - ph) * k }); }
}
function thermoIn(t) {
  const T = temp(t);
  K.thermo(800, 1400, `‎${T}°`, (T - 20) / 110, { s: .9, hot: T > 100 ? '#d8402a' : P.heat });
}
function clockDial(t, on) {
  if (on <= 0) return;
  const x = 860, y = 890, r = 66 * on, f = timer(t);
  shape(ell(x, y, r + 8, r + 8, 30), { fill: '#fbfaf6', lw: 7 });
  const pts = [[x, y]]; for (let i = 0; i <= 30; i++) { const a = -Math.PI / 2 + i / 30 * TAU * f; pts.push([x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .86]); }
  shape(pts, { fill: '#f0b24a', lw: 5 });
  shape(rr(x - 12, y - r - 26, 24, 18, 5), { fill: C.steelD, lw: 5 });
}

// ───────── מצלמה ─────────
const WIDE = [540, 780, .95];
const SH = [...K.introShots([590, 1010, .92], [512, 1060, 1.1], [710, 1050]),
  [PT.sw, [540, 1100, .95], [540, 1090, .98]],
  [AT.c2 + 1.4, [480, 1050, 1.3], [485, 1040, 1.33]],
  [AT.g2 - .1, [390, 880, 1.9], [390, 880, 1.94]],
  [AT.c3, [540, 780, .95], [540, 785, .98]],
  [AT.c4, [580, 783, 1.0], [590, 775, 1.03]],
  [AT.c4 + 4.9, [600, 800, .95], [600, 800, .98]],
  [AT.g3 - .3, WIDE, [540, 775, .97]],
  [AT.g4 - .1, [400, 870, 1.9], [400, 870, 1.95]],
  [AT.c6 - .6, [520, 800, .95], [520, 795, 1.0]]];
K.shake(LOCK, .3, 14); K.shake(AT.g4, .5, 12);

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    kitchen(t);
    K.CUBE(300, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(460, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    K.portalAt(710, 1050, t, 90);
  } else {
    potInside(t);
    const p = pres(t), open = t < LOCK;
    escapers(t, open ? 0 : p);
    steam(t, open ? .35 : .2 + .8 * p, open);
    thermoIn(t);
    // מתקן אידוי: עליו עומדים
    for (const x of [190, 590]) shape(rect(x, 1040, 14, BOT - 1040), { fill: C.steelS, lw: 5 });
    shape(rr(150, 1026, 480, 18, 8), { fill: C.steel, lw: 6, shade: () => { for (let k = 0; k < 14; k++) dot(170 + k * 33, 1035, 4, C.steelD); } });
    const cold = t >= AT.c6;
    const scared = t >= AT.g4 - .4 && t < AT.c6;
    K.CUBE(270, 1026, .4, 1, t, { mood: cold ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: t >= AT.c6 ? [.9, -.1] : [.5, -.5] });
    K.GUY(450, 1026, .38, -1, t, { mood: scared ? 'panic' : cold ? 'calm' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.6], ...(scared ? { armR: [100, -560], armL: [-100, -560] } : {}) });
    lid(t);
    steamJet(t, venting(t) ? 1 : 0);
    if (open && t > AT.c2) for (let k = 0; k < 4; k++) { const ph = (t * .5 + k / 4) % 1; stroke(quad([200 + k * 200, 600 - ph * 300], [240 + k * 200 + Math.sin(t * 2 + k) * 40, 520 - ph * 300], [190 + k * 200, 440 - ph * 300]), 7, { line: '#ffffff', alpha: (1 - ph) * .9 }); }
    clockDial(t, t > AT.c4 + 4.9 && t < AT.g3 - .3 ? eo(seg(t, AT.c4 + 4.9, AT.c4 + 5.2)) : 0);
  }
  pop();
}
const ev = [
  { t: .4, type: 'whoosh', dur: .8, v: .3 }, { t: AT.g1 + 1.2, type: 'clack', v: .6 }, { t: AT.g1 + 1.25, type: 'whoosh', dur: 1.2, v: .45 },
  { t: .6, type: 'bubbles', dur: 4.5, rate: 6, v: .15 },
  { t: PT.sw + .3, type: 'bubbles', dur: 9, rate: 9, v: .25 },
  { t: AT.c2 + 4.5, type: 'hiss', dur: 3, v: .12 },
  { t: LIDDOWN, type: 'whoosh', dur: .8, v: .3 }, { t: LOCK, type: 'slam' }, { t: LOCK + .25, type: 'clack', v: .7 },
  { t: LOCK + .6, type: 'sweep', dur: 3.6, f0: 140, f1: 420, v: .12 },
  { t: AT.c4 + 2.2, type: 'sweep', dur: 2.2, f0: 300, f1: 800, v: .12 }, { t: AT.c4 + 4.4, type: 'ding', m: 84, v: .3 },
  { t: AT.c4 + 5.2, type: 'tick', v: .5 }, { t: AT.c4 + 6.8, type: 'ding', m: 88, v: .3 },
  { t: AT.g3 + .4, type: 'whoosh', dur: 1.2, v: .45 }, { t: AT.g3 + .5, type: 'bubbles', dur: 7, rate: 14, v: .3 },
  { t: AT.c5 + 1.4, type: 'hiss', dur: 6, v: .35 }, { t: AT.c5 + 1.5, type: 'sweep', dur: 5.6, f0: 2050, f1: 2150, v: .14 },
];
K.run(render, ev);
