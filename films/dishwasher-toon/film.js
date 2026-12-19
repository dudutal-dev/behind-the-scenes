// מדיח כלים: "צריך לשטוף את הכלים היטב לפני המדיח". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, dot, seg, eo, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { steel: '#c9cfd5', steelS: '#aab2ba', steelD: '#8b939c', rack: '#6f7a86', plate: '#f6f4ee', plateS: '#dcd8cc', plateR: '#bcd3e6', cup: '#e9e3d4', cupS: '#cfc7b3',
  water: '#7fb6d6', cloudy: '#b3a785', jet: '#bfe6f7', heater: '#7a7f86', hot: '#e8603a', egg: '#f0c44c', sauce: '#c8463a', rice: '#fbf8ee', fat: '#e8d27a', enz: '#58b368', enzS: '#3f8f50',
  tab: '#4f8fd6', tabW: '#ffffff', frame: '#eef0f1', frameS: '#d2d6d9', crumb: '#7a5233', wood: '#7b5539', woodS: '#644329' };

// ───────── זמנים ─────────
const WI = AT.g4 - .1;                                  // תחילת "ואם"
const pumping = t => (t > AT.c2 + 4.5 && t < WI) || (t > AT.c6 && t < AT.c6 + 5.0);
const armSpeed = t => pumping(t) ? Math.min(1, seg(t, AT.c2 + 4.5, AT.c2 + 5.5) + (t > AT.c6 ? 1 : 0)) : 0;
let ARMA = []; { const dt = 1 / 96; let a = 0; for (let t = 0; t < K.DUR + 1; t += dt) { a += armSpeed(t) * 3.4 * dt; ARMA.push(a); } }
const armAng = (t, k = 1) => ARMA[clamp(Math.round(t * 96), 0, ARMA.length - 1)] * k;
const food = t => t < WI ? 1 - eio(seg(t, AT.c5 + .4, AT.c5 + 5.2)) : 0;             // כמה אוכל על הכלים
const cloudy = t => t < WI ? seg(t, AT.c3, AT.c4) * (1 - .6 * seg(t, AT.c5 + 4, AT.c5 + 6)) : 0;
const heatOn = t => t > AT.c2 + 1.5 && t < AT.c3 ? 1 : 0;
const tabOpen = t => t >= AT.c5 - .2 && t < WI;
const progress = t => t < WI ? .1 + .35 * seg(t, PT.sw, WI) : lerp(.15, 1, eio(seg(t, AT.c6 + 3.9, AT.c6 + 5.0)));
const leftover = t => t >= WI ? seg(t, AT.c6 + 5.2, AT.c6 + 6.0) : 0;           // כתם שנשאר בסוף התוכנית הקצרה

// ───────── המטבח ─────────
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }
// food remains that read as real food (local coords around 0,0, scale k)
function remains(i, k, R) {
  if (k <= .02) return;
  const kind = i % 4;
  if (kind === 0) {   // fried egg: white with a glossy yolk
    shape(spline([[-R * .5, -R * .1], [-R * .3, -R * .45], [R * .05, -R * .4], [R * .2, -R * .15], [R * .05, R * .1], [-R * .35, R * .12]]), { fill: '#fbfaf2', lw: 3, alpha: k });
    shape(ell(-R * .17, -R * .17, R * .14, R * .12, 14), { fill: '#f5b81c', lw: 3, alpha: k, shade: () => fillOnly(ell(-R * .2, -R * .21, R * .05, R * .03, 8), '#ffffff', { boil: 0, alpha: .8 }) });
  }
  if (kind === 1 || kind === 3) {   // tomato sauce smear with a shine and basil
    shape(spline([[R * .05, R * .05], [R * .4, -R * .1], [R * .55, R * .15], [R * .35, R * .45], [R * .05, R * .35]]), { fill: '#c9321f', lw: 3, alpha: k, shade: () => { fillOnly(ell(R * .28, R * .08, R * .1, R * .04, 8), '#ff8a70', { boil: 0, alpha: .8 }); fillOnly(ell(R * .36, R * .3, R * .07, R * .04, 8), '#3f9a3a', { boil: 0 }); } });
  }
  if (kind !== 1) {   // rice grains
    for (let j = 0; j < 9; j++) { push(); translate(-R * .25 + hash(i * 9 + j) * R * .5, R * .2 + hash(i * 3 + j * 7) * R * .3); rotate(hash(j * 5 + i) * 3); shape(ell(0, 0, R * .045 + 1, R * .02 + 1, 8), { fill: '#fffdf4', lw: 2, alpha: k }); pop(); }
  }
  if (kind === 2) for (let j = 0; j < 4; j++) shape(ell(R * .3 + j * R * .07, -R * .25 + (j % 2) * R * .06, R * .05, R * .05, 10), { fill: '#6dbb3a', lw: 2, alpha: k });   // peas
  if (kind === 3) shape(ell(-R * .3, -R * .3, R * .16, R * .1, 14), { fill: '#e9c04a', lw: 0, stroke: false, alpha: .45 * k });   // grease film
}
// a ceramic dinner plate: rim, well, blue band, highlight
function dish(x, y, rx, ry, i, k, shine = 0, t = 0) {
  shape(ell(x, y, rx, ry, 40), { fill: '#fbfaf6', lw: 5, shade: () => {
    fillOnly(ell(x + rx * .15, y + ry * .12, rx * .9, ry * .9, 30), '#e7e3d8', { boil: 0 });
    stroke(ell(x, y, rx * .82, ry * .82, 32), 4, { line: '#3f6fb5', boil: .2 });
    shape(ell(x, y, rx * .64, ry * .64, 30), { fill: '#f6f3ea', lw: 2, line: '#d8d3c4' });
    stroke(K.arc(x, y, rx * .92, ry * .92, Math.PI * 1.1, Math.PI * 1.45, 10), 5, { line: '#ffffff', boil: 0 });
    push(); translate(x, y); remains(i, k, Math.min(rx, ry)); pop(); } });
  if (shine) for (let j = 0; j < 2; j++) { const r = (rx * .2 + 6 * Math.sin(t * 8 + j * 2)) * shine, cx = x - rx * .4 + j * rx * .7, cy = y - ry * .5 + j * ry * .3; stroke([[cx - r, cy], [cx + r, cy]], 5, { line: '#ffffff', boil: .2 }); stroke([[cx, cy - r], [cx, cy + r]], 5, { line: '#ffffff', boil: .2 }); }
}
function plateProp(x, y, s, a = 0, shine = 0, t = 0) { push(); translate(x, y); rotate(a); scale(s); dish(0, 0, 70, 70, 0, 0, shine, t); pop(); }
// upside-down mug with handle, and a stemmed glass
function mug(x, y, w, h, col) {
  shape([[x - w / 2, y], [x + w / 2, y], [x + w / 2 - 4, y - h], [x - w / 2 + 4, y - h]], { fill: col, lw: 5, shade: () => { fillOnly(rect(x + w / 2 - 12, y - h, 12, h), 'rgba(0,0,0,.18)', { boil: 0 }); fillOnly(rect(x - w / 2 + 6, y - h + 6, 6, h - 12), '#ffffff', { boil: 0, alpha: .55 }); fillOnly(rect(x - w / 2, y - 8, w, 8), 'rgba(0,0,0,.15)', { boil: 0 }); } });
  stroke(spline([[x + w / 2 - 2, y - h * .75], [x + w / 2 + h * .35, y - h * .65], [x + w / 2 + h * .35, y - h * .3], [x + w / 2 - 2, y - h * .25]], false), 7, { line: INK }); stroke(spline([[x + w / 2 - 2, y - h * .75], [x + w / 2 + h * .35, y - h * .65], [x + w / 2 + h * .35, y - h * .3], [x + w / 2 - 2, y - h * .25]], false), 3, { line: col });
}
function glass(x, y, h) {   // upside down: rim at the bottom, stem up
  shape([[x - h * .3, y], [x + h * .3, y], [x + h * .2, y - h * .6], [x - h * .2, y - h * .6]], { fill: 'rgba(205,232,245,.55)', lw: 4, shade: () => fillOnly(rect(x - h * .2, y - h * .55, h * .06, h * .5), '#ffffff', { boil: 0, alpha: .8 }) });
  stroke([[x, y - h * .6], [x, y - h * .9]], 5, { line: '#9fc6da' }); shape(ell(x, y - h * .92, h * .18, h * .05, 10), { fill: 'rgba(205,232,245,.8)', lw: 3 });
}
const DW = { x0: 620, x1: 880, top: 1216, hinge: 1510 };
function dishwasherFront(t) {
  const { x0, x1, top, hinge } = DW;
  // the cabinet opening: stainless tub in perspective (back wall smaller, side walls angled)
  shape(rect(x0, top, x1 - x0, hinge - top), { fill: '#6f7882', lw: 7, flat: true });
  shape([[x0 + 4, top + 4], [x1 - 4, top + 4], [x1 - 30, top + 26], [x0 + 30, top + 26]], { fill: '#8d969f', lw: 3 });
  shape([[x0 + 4, top + 4], [x0 + 30, top + 26], [x0 + 30, hinge - 30], [x0 + 4, hinge]], { fill: '#a9b1b9', lw: 3, shade: () => { for (let k = 0; k < 6; k++) stroke([[x0 + 10, top + 40 + k * 44], [x0 + 26, top + 44 + k * 44]], 2, { line: '#8d969f' }); } });
  shape([[x1 - 4, top + 4], [x1 - 30, top + 26], [x1 - 30, hinge - 30], [x1 - 4, hinge]], { fill: '#97a0a9', lw: 3 });
  shape(rect(x0 + 30, top + 26, x1 - x0 - 60, hinge - top - 56), { fill: '#b9c1c8', lw: 3, shade: () => { for (let k = 0; k < 8; k++) stroke([[x0 + 46 + k * 26, top + 30], [x0 + 46 + k * 26, hinge - 34]], 2, { line: '#a3acb5', boil: .2 }); glowAt(750, top + 40, 140, 'rgba(255,255,240,1)', .4); } });
  // upper rack (on its rail): mugs and glasses upside down
  for (const [k, c] of [[0, '#e8503c'], [1, '#2f6fd6'], [2, '#f5c242']]) mug(x0 + 60 + k * 44, top + 112, 34, 40, c);
  glass(x0 + 196, top + 112, 54);
  stroke([[x0 + 30, top + 116], [x1 - 30, top + 116]], 6, { line: C.rack }); for (let k = 0; k < 9; k++) stroke([[x0 + 40 + k * 22, top + 116], [x0 + 40 + k * 22, top + 98]], 3, { line: C.rack });
  // middle spray arm and the rail ends
  shape(rr(x0 + 46, top + 150, x1 - x0 - 92, 12, 6), { fill: '#d9dde1', lw: 4 }); shape(ell(750, top + 156, 14, 8, 12), { fill: '#9aa2ab', lw: 3 });
  for (const xr of [x0 + 20, x1 - 30]) shape(rr(xr, top + 120, 10, 160, 4), { fill: '#7b848d', lw: 3 });
  // the door, dropped open toward us: hinge edge far, free edge near (wider, lower); we see its inner face and thickness
  const D = (u, v) => [lerp(lerp(x0, x1, u), lerp(x0 - 24, x1 + 24, u), v), lerp(hinge, hinge + 96, v)];
  const Q = (u0, u1, v0, v1) => [D(u0, v0), D(u1, v0), D(u1, v1), D(u0, v1)];
  shape([D(0, 1), D(1, 1), [D(1, 1)[0], D(1, 1)[1] + 26], [D(0, 1)[0], D(0, 1)[1] + 26]], { fill: '#2b2f34', lw: 6, shade: () => {   // door top edge: control strip
    for (let k = 0; k < 5; k++) { const [bx, by] = D(.12 + k * .1, 1); shape(rr(bx - 9, by + 8, 18, 10, 4), { fill: k === 1 ? '#5ad1ff' : '#5c646d', lw: 2 }); }
    const [dx, dy] = D(.78, 1); fillOnly(rr(dx - 30, dy + 6, 60, 14, 3), '#0f1a12', { boil: 0 }); K.text('1:45', dx, dy + 13, { font: '800 13px Heebo', fill: '#7cf0a0' }); } });
  shape(Q(0, 1, 0, 1), { fill: '#c3cad1', lw: 6, shade: () => {
    for (let k = 1; k < 8; k++) stroke([D(k / 8, .05), D(k / 8, .95)], 2, { line: '#a9b1b9', boil: .2 });
    fillOnly(Q(.05, .2, .05, .95), '#ffffff', { boil: 0, alpha: .35 }); } });
  // detergent dispenser with its lid flipped open and a tablet inside
  shape(Q(.38, .62, .28, .62), { fill: '#e7eaed', lw: 4 });
  shape(Q(.41, .59, .33, .57), { fill: '#9aa3ac', lw: 3, shade: () => { const [tx_, ty_] = D(.5, .45); shape(rr(tx_ - 14, ty_ - 8, 28, 16, 4), { fill: '#ffffff', lw: 3, shade: () => { fillOnly(rect(tx_ - 14, ty_, 28, 8), '#2f7bd6', { boil: 0 }); dot(tx_, ty_, 4, '#e33b3b'); } }); } });
  shape(Q(.66, .74, .3, .5), { fill: '#e7eaed', lw: 3 }); const [rx_, ry_] = D(.7, .4); dot(rx_, ry_, 5, '#2f7bd6');                    // rinse-aid cap
  // lower rack rolled out onto the door: plates with remains standing in the tines, cutlery basket
  const R0 = D(.03, .0), R1 = D(.97, .0);
  for (let k = 0; k < 5; k++) dish(658 + k * 44, hinge - 34, 40, 44, k + 1, 1);
  const [cbx, cby] = D(.84, .1);
  for (let k = 0; k < 4; k++) { const hx = cbx - 18 + k * 12; shape(rr(hx - 3, cby - 72 - (k % 2) * 10, 7, 50, 3), { fill: k % 2 ? '#d8dbe0' : '#3a3f45', lw: 3 }); }
  shape(rr(cbx - 26, cby - 34, 52, 40, 6), { fill: '#5c646d', lw: 4, shade: () => { for (let k = 0; k < 4; k++) stroke([[cbx - 22 + k * 14, cby - 30], [cbx - 22 + k * 14, cby + 4]], 2, { line: '#9aa2ab' }); } });
  stroke([[R0[0], hinge - 14], [R1[0], hinge - 14]], 7, { line: C.rack }); stroke([[R0[0] - 6, hinge + 4], [R1[0] + 6, hinge + 4]], 7, { line: C.rack });
  for (let k = 0; k < 12; k++) { const x = R0[0] + 8 + k * 21; stroke([[x, hinge + 4], [x + 2, hinge - 30]], 4, { line: C.rack }); }
  for (const wx of [R0[0] + 10, R1[0] - 10]) { dot(wx, hinge + 8, 9, INK); dot(wx, hinge + 8, 6, '#3a3f45'); }
}
function kitchen(t) {
  K.room({ wall: '#efe6d6', floor: '#a9825a', floorS: '#8d6a45', tiles: [1010, 1190, '#f6f2ea', '#d9d3c6'] });
  // wall cabinets (shaker doors, handles) with a warm light strip underneath
  for (const x of [-250, 120, 490, 860]) shape(rr(x, 700, 360, 310, 10), { fill: '#e1d4bd', lw: 7, shade: () => {
    fillOnly(rect(x + 330, 690, 40, 330), '#cbbb9f', { boil: .2 });
    for (const dx of [14, 182]) { shape(rr(x + dx, 716, 164, 278, 8), { fill: '#e9dec9', lw: 4, shade: () => fillOnly(rr(x + dx + 18, 734, 128, 242, 6), '#ddd0b8', { boil: .2 }) }); }
    shape(rr(x + 160, 930, 12, 44, 5), { fill: P.steel, lw: 3 }); shape(rr(x + 188, 930, 12, 44, 5), { fill: P.steel, lw: 3 }); } });
  glowAt(560, 1040, 700, 'rgba(255,236,190,1)', .3);
  K.counter(-300, 1200, 1190, { col: '#4f6f8f', colS: '#3f5c78', slab: '#e8e2d6' });
  // sink with a chrome gooseneck faucet and running water, a stack of rinsed plates on the side
  shape(rr(120, 1186, 280, 18, 6), { fill: '#9aa3ac', lw: 5, shade: () => fillOnly(rect(130, 1186, 260, 8), '#5c646d', { boil: 0 }) });
  K.tube([[350, 1188], [350, 1010], [318, 984], [280, 990], [268, 1030]], 16, P.steel, '#ffffff');
  shape(rr(330, 1160, 40, 30, 6), { fill: P.steel, lw: 4 }); shape(rr(372, 1120, 34, 12, 5), { fill: P.steel, lw: 4 });
  if (t < AT.c1) { for (let k = 0; k < 3; k++) stroke([[264 + k * 4, 1034], [266 + k * 4, 1186]], 4, { line: 'rgba(160,215,245,.9)', boil: .6 }); glowAt(268, 1180, 40, 'rgba(200,235,255,1)', .6); }
  for (let k = 0; k < 4; k++) shape(ell(470, 1180 - k * 10, 60, 12, 20), { fill: '#fbfaf6', lw: 4, shade: () => stroke(ell(470, 1180 - k * 10, 46, 8, 16), 2, { line: '#3f6fb5' }) });
  dishwasherFront(t);
}

// ───────── בתוך המדיח ─────────
const SUMP = [630, 910], FLOOR = 1500, ARM_LO = [540, 1310], ARM_UP = [540, 770];
const SUMP_OUT = [[770, 1545], [770, 1650], [440, 1650]], LO_FEED = [[380, 1590], [380, 1570], [540, 1570], [540, 1320]], UP_FEED = [[325, 1650], [110, 1650], [110, 790], [520, 790]];
const PS = K.path(SUMP_OUT), PL = K.path(LO_FEED), PU = K.path(UP_FEED);
function mix(a, b, k) { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); }
function backdrop(t) {
  K.screenRect('#eae3d6');
  shape(rect(40, 90, 1000, 1640), { fill: C.frameS, lw: 8 });
  // תא הנירוסטה
  shape(rect(80, 220, 920, 1280), { fill: C.steel, lw: 7, shade: () => { for (let k = 0; k < 22; k++) stroke([[100 + k * 42, 230], [100 + k * 42, 1490]], 3, { line: C.steelS, boil: .2 }); fillOnly(rect(900, 220, 100, 1280), C.steelS, { boil: .3 }); } });
  // מסגרת עליונה עם שעון התוכנית
  shape(rect(40, 90, 1000, 130), { fill: C.frame, lw: 7 });
  const p = progress(t), pc = [880, 155];
  shape(ell(pc[0], pc[1], 50, 50, 30), { fill: '#2f3a3f', lw: 6, shade: () => fillOnly([[pc[0], pc[1]], ...K.arc(pc[0], pc[1], 46, 46, -Math.PI / 2, -Math.PI / 2 + p * TAU, 30)], '#7fd18a', { boil: .2 }) });
  stroke([[pc[0], pc[1]], [pc[0] + Math.cos(-Math.PI / 2 + p * TAU) * 40, pc[1] + Math.sin(-Math.PI / 2 + p * TAU) * 40]], 6, { line: '#ffffff' });
  for (let k = 0; k < 3; k++) dot(200 + k * 50, 155, 10, k === 0 && pumping(t) ? '#7fd18a' : '#9aa2ab');
  // תא המכונות מתחת לרצפה
  shape(rect(40, FLOOR, 1000, 230), { fill: '#5b6068', lw: 7 });
}
function plumbing(t) {
  K.tube(SUMP_OUT, 26, '#5d656d', '#7b838b'); K.tube(LO_FEED, 26, '#5d656d', '#7b838b'); K.tube(UP_FEED, 24, C.steelD, '#b7bec5');
  // משאבה
  shape(ell(380, 1640, 62, 58, 26), { fill: '#3b4248', lw: 7 });
  push(); translate(380, 1640); rotate(pumping(t) ? q12(t) * 16 : .2); for (let k = 0; k < 5; k++) { const a = k * TAU / 5; stroke([[0, 0], [Math.cos(a) * 40, Math.sin(a) * 40]], 7, { line: '#9aa2ab' }); } pop(); dot(380, 1640, 9, '#9aa2ab');
  if (pumping(t)) { const col = mix(C.water, C.cloudy, cloudy(t));
    for (const [pp, n, sp] of [[PS, 8, 1.1], [PL, 8, 1.4], [PU, 22, .7]]) for (let k = 0; k < n; k++) { const [x, y] = pp.at(k / n + t * sp); dot(x, y, 11, INK); dot(x, y, 7, col); } }
}
function sump(t) {
  const col = mix(C.water, C.cloudy, cloudy(t));
  // רצפה משופעת, שקע עם מים
  shape([[80, FLOOR - 30], [SUMP[0], FLOOR - 10], [SUMP[0] + 10, FLOOR + 50], [SUMP[1] - 10, FLOOR + 50], [SUMP[1], FLOOR - 10], [1000, FLOOR - 30], [1000, FLOOR], [80, FLOOR]], { fill: C.steelS, lw: 6 });
  shape([[SUMP[0] + 4, FLOOR - 18 + Math.sin(t * 3) * 3], [SUMP[1] - 4, FLOOR - 18 - Math.sin(t * 3) * 3], [SUMP[1] - 12, FLOOR + 46], [SUMP[0] + 12, FLOOR + 46]], { fill: col, lw: 5, alpha: .9 });
  // גוף חימום בשקע
  const hk = heatOn(t), hc = hk ? (q12(t) * 12 % 2 < 1 ? '#f0703c' : '#e85a30') : C.heater;
  const coil = []; for (let k = 0; k <= 7; k++) coil.push([SUMP[0] + 22 + k * 19, FLOOR + 22 + (k % 2 ? -10 : 10)]);
  if (hk) fillOnly(ell(770, FLOOR + 22, 100, 30, 20), 'rgba(255,140,60,.35)', { boil: .4 });
  stroke(coil.slice(0, 3), 20, { line: INK }); stroke(coil.slice(0, 3), 11, { line: hc }); stroke(coil.slice(5), 20, { line: INK }); stroke(coil.slice(5), 11, { line: hc });
  if (hk) for (let k = 0; k < 4; k++) K.heatWave(SUMP[0] + 30 + k * 40, FLOOR - 20, 140, t + k, { lw: 5, amp: 7 });
  // מסנן: גליל רשת עם שאריות שנתפסות
  const fx = 770;
  shape(rr(fx - 32, FLOOR - 70, 64, 120, 10), { fill: 'rgba(230,235,240,.55)', lw: 6, shade: () => { for (let k = 0; k < 6; k++) stroke([[fx - 32, FLOOR - 60 + k * 20], [fx + 32, FLOOR - 60 + k * 20]], 3, { line: C.steelD, boil: .2 });
    for (let k = 0; k < 4; k++) stroke([[fx - 24 + k * 16, FLOOR - 70], [fx - 24 + k * 16, FLOOR + 50]], 3, { line: C.steelD, boil: .2 });
    const n = Math.floor(16 * seg(t, AT.c3, AT.c4 + 3)) * (t < WI ? 1 : 0); for (let k = 0; k < n; k++) dot(fx - 22 + hash(k) * 44, FLOOR + 40 - hash(k * 3) * 50, 6, C.crumb); } });
  // חיישן עכירות: קרן אור שעוברת במים
  shape(rr(SUMP[1] - 8, FLOOR - 4, 30, 34, 6), { fill: '#2f3a3f', lw: 5 }); shape(rr(SUMP[0] - 22, FLOOR - 4, 30, 34, 6), { fill: '#2f3a3f', lw: 5 });
  const cl = cloudy(t), bc = t >= WI ? '#b8ff6a' : mix('#b8ff6a', '#6f6a55', cl);
  stroke([[SUMP[0] + 8, FLOOR + 12], [SUMP[1] - 8, FLOOR + 12]], cl > .5 && t < WI ? 4 : 8, { line: bc, boil: .3 });
  // שאריות שזורמות אל המסנן
  if (pumping(t) && t < WI) for (let k = 0; k < 8; k++) { const ph = (t * .5 + hash(k)) % 1, x = lerp(200 + hash(k * 2) * 400, fx - 30, ph), y = FLOOR - 32 + ph * 30; dot(x, y, 6, C.crumb); }
}
function jet(x, y, dx, len, t, k) {
  const pts = []; for (let j = 0; j <= 6; j++) { const u = j / 6; pts.push([x + dx * u * len + Math.sin(t * 20 + k + u * 4) * 3, y - u * len + u * u * 40]); }
  stroke(pts, 15, { line: INK, boil: .4 }); stroke(pts, 9, { line: C.jet, boil: .4 }); dot(pts[6][0], pts[6][1], 8, C.jet);
}
function arm([cx, cy], L, a, t, on, tall) {
  // זרוע מסתובבת במבט מלמעלה-קדימה; הנחירים מתיזים בזווית
  const pt = s => [cx + Math.cos(a) * L * s, cy + Math.sin(a) * L * .28 * s];
  if (on > 0) for (const sd of [-1, 1]) for (const s of [.4, .7, .97]) { const [x, y] = pt(sd * s); jet(x, y, -Math.sin(a) * sd * .35, tall * (.8 + .2 * s), t, s * 5 + sd); }
  const p0 = pt(-1), p1 = pt(1);
  K.tube([p0, p1], 26, '#d9dde1', '#ffffff', { boil: .4 });
  for (const sd of [-1, 1]) for (const s of [.4, .7, .97]) { const [x, y] = pt(sd * s); dot(x, y, 5, '#4b5259'); }
  shape(ell(cx, cy, 30, 16, 18), { fill: '#b9c0c7', lw: 6 });
}
const PLATES = [[250, '#f6f4ee'], [370, '#f6f4ee'], [490, '#f6f4ee'], [610, '#f6f4ee'], [730, '#f6f4ee'], [850, '#f6f4ee']];
function plate(x, y, i, t) {
  dish(x, y, 92, 100, i, food(t));
  const lo = leftover(t); if (lo > 0 && (i === 1 || i === 4)) shape(spline([[x + 4, y - 26], [x + 30, y - 34], [x + 44, y - 14], [x + 24, y - 2]]), { fill: '#b07a3a', lw: 4, alpha: lo, shade: () => fillOnly(ell(x + 22, y - 24, 8, 4, 8), '#e2b070', { boil: 0 }) });
}
function racks(t) {
  // סל עליון עם כוסות הפוכות
  for (let k = 0; k < 7; k++) { const x = 160 + k * 120; if (k % 3 === 2) glass(x, 690, 130); else mug(x, 690, 84, 96, ['#e8503c', '#2f6fd6', '#f5c242', '#4fae6a', '#f2efe6'][k % 5]); }
  stroke([[100, 700], [980, 700]], 9, { line: C.rack }); for (let k = 0; k < 16; k++) stroke([[110 + k * 57, 700], [110 + k * 57, 670]], 5, { line: C.rack });
  // סל תחתון עם צלחות
  PLATES.forEach(([x], i) => plate(x, 1080, i, t));
  stroke([[100, 1190], [980, 1190]], 9, { line: C.rack }); for (let k = 0; k < 16; k++) stroke([[110 + k * 57, 1190], [110 + k * 57, 1150]], 5, { line: C.rack });
  // מגש הטבלית
  shape(rr(140, 860, 100, 60, 8), { fill: '#e5e7e9', lw: 6, shade: () => { if (!tabOpen(t) || t < AT.c5 + 1) { const a = 1 - seg(t, AT.c5 + .2, AT.c5 + 1) * (t < WI ? 1 : 0); shape(rr(160, 868, 60, 44, 8), { fill: C.tabW, lw: 4, alpha: a, shade: () => { fillOnly(rect(150, 892, 80, 30), C.tab, { boil: .2 }); dot(190, 892, 8, '#e8503c'); } }); } } });
  if (tabOpen(t)) { shape([[140, 920], [240, 920], [250, 960], [150, 960]], { fill: '#d5d8db', lw: 5 });
    for (let k = 0; k < 14; k++) { const ph = (t * .6 + hash(k)) % 1, x = 190 + Math.sin(k + ph * 5) * 30 + ph * 60, y = 930 + ph * 520; dot(x, y, 6, C.tab); } }
}
function enzymes(t) {
  if (t < AT.c5 || (t >= WI && t < AT.c6) || t > AT.c6 + 2.2) return;
  const wi = t >= WI;
  for (let k = 0; k < 10; k++) { const i = k % 6, [px] = PLATES[i], tgt = [px - 22 + (k > 5 ? 46 : 0), 1060 + (k > 5 ? 38 : -20)];
    const start = [px + (hash(k) - .5) * 300, 1250 + hash(k * 3) * 100];
    const u = eo(seg(t, AT.c5 + .3 + k * .1, AT.c5 + 1.6 + k * .1));
    let x = lerp(start[0], tgt[0], u), y = lerp(start[1], tgt[1], u);
    if (wi) { const qx = PLATES[2 + k % 4][0]; x = qx + Math.sin(t * 1.3 + k * 2) * 60; y = 1060 + Math.cos(t * 1.1 + k) * 50; }
    const mo = .5 + .5 * Math.sin(q12(t) * 18 + k), sc = 1, a = wi ? Math.sin(t * 2 + k) : 0;
    push(); translate(x, y); rotate(a); scale(sc);
    shape([[0, 0], ...K.arc(0, 0, 22, 22, .5 * mo + .1, TAU - .5 * mo - .1, 18)], { fill: C.enz, lw: 5, shade: () => fillOnly(ell(6, 8, 16, 14, 12), C.enzS, { boil: .3 }) });
    dot(-4, -10, 4); pop();
  }
}
function droplets(t) {
  if (!pumping(t)) return;
  for (let k = 0; k < 24; k++) { const ph = (t * .9 + hash(k)) % 1, x = 140 + hash(k * 7) * 820, y = lerp(1200, FLOOR - 30, ph); dot(x, y, 8, INK); dot(x, y, 5, C.jet); }
  for (let k = 0; k < 14; k++) { const ph = (t * .9 + hash(k + 50)) % 1, x = 140 + hash(k * 5.1) * 820, y = lerp(710, 1000, ph); dot(x, y, 8, INK); dot(x, y, 5, C.jet); }
}
function inside(t) {
  backdrop(t); plumbing(t);
  const on = armSpeed(t);
  arm(ARM_UP, 330, armAng(t, 1.15) + 1, t, on, 120);
  racks(t);
  sump(t);
  arm(ARM_LO, 400, armAng(t), t, on, 230);
  droplets(t);
  enzymes(t);
  if (t >= AT.c2 + 1.5 && t < AT.c3) K.tag('‎50–70°', 770, 1330, { size: 46, bg: '#ffd9c8', fill: INK });
}

// ───────── מצלמה ─────────
const WIDE = [540, 930, .93];
const SH = [...K.introShots([560, 1150, 1.0], [510, 1200, 1.15], [750, 1330]),
  [PT.sw, WIDE, [540, 920, .96]],
  [AT.c2 - .2, [565, 1250, 1.25], [565, 1245, 1.3]],
  [AT.g2 - .1, [320, 1340, 2.3], [320, 1340, 2.34]],
  [AT.c3, [540, 1150, 1.15], [540, 1140, 1.2]],
  [AT.c3 + 2.9, [730, 1250, 2.2], [730, 1240, 2.25]],
  [AT.c4, WIDE, [540, 940, .97]],
  [AT.c4 + 1.5, [760, 1440, 2.2], [760, 1440, 2.25]],
  [AT.c4 + 3.6, WIDE, [540, 940, .96]],
  [AT.g3 - .1, [320, 1340, 2.3], [320, 1340, 2.34]],
  [AT.c5 - .1, [370, 1010, 1.7], [380, 1010, 1.75]],
  [AT.g4 - .1, [240, 1040, 2.3], [240, 1040, 2.34]],
  [AT.c6, WIDE, [540, 930, .98]],
  [AT.c6 + 2.1, [770, 1420, 2.0], [770, 1420, 2.05]],
  [AT.c6 + 3.8, [820, 190, 2.2], [820, 190, 2.25]],
  [AT.c6 + 5.4, [420, 1060, 1.6], [420, 1060, 1.64]],
  [AT.g5 - .05, [240, 1040, 2.4], [240, 1040, 2.44]],
  [AT.c7 - .6, [250, 1060, 1.9], [250, 1060, 2.0]]];
K.shake(AT.g5, .35, 12);

function cast(t) {
  if (t < AT.c5 - .1) return { c: [290, FLOOR - 25, .4, 1], g: [400, FLOOR - 22, .4, 1] };
  return { c: [210, 1190, .36, 1], g: [310, 1190, .36, -1] };
}

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    kitchen(t);
    K.CUBE(320, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.3] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35), g1 = t < AT.c1 - .15;
    if (g1) { const q = q12(t), hx = 470 + 150 * .9, hy = 1560 + (-500 + Math.sin(q * 9) * 6) * .9; plateProp(hx + 10, hy - 40, .8, .2, 1, t); }
    K.GUY(470, 1560, .9, g1 ? 1 : -1, t, { mood: sc ? 'surprised' : g1 ? 'proud' : 'neutral', look: sc ? [.9, -.2] : g1 ? [.5, -.3] : [.6, -.3] });
    K.portalAt(750, 1330, t, 80);
  } else {
    inside(t);
    const { c, g } = cast(t), wi = t >= WI, sur = t >= AT.g5 - .1 && t < AT.c7;
    K.CUBE(c[0], c[1], c[2], c[3], t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [.5, -.4] });
    if (wi && t < AT.c6) { const q = q12(t), hx = g[0] + 150 * g[2] * g[3], hy = g[1] + (-500 + Math.sin(q * 9) * 6) * g[2]; plateProp(hx + 4 * g[3], hy - 26, .45, .2, 1, t); }
    K.GUY(g[0], g[1], g[2], g[3], t, { mood: sur ? 'surprised' : t >= AT.c7 ? 'calm' : wi && t < AT.c6 ? 'proud' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.5] });
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'hiss', dur: 3.4, v: .14 },
  { t: AT.c2 + .3, type: 'bubbles', dur: 2.5, rate: 4, v: .2 },
  { t: AT.c2 + 1.5, type: 'hum', dur: 3, f: 60, v: .22 },
  { t: AT.c2 + 4.5, type: 'hum', dur: WI - AT.c2 - 4.6, f: 90, v: .22 },
  { t: AT.c3 + .3, type: 'hiss', dur: 6, v: .22 },
  { t: AT.c4 + 1.6, type: 'drip', v: .4 },
  { t: AT.c5 + .3, type: 'pop', v: .5 },
  { t: AT.c5 + 1.5, type: 'tick', v: .35 }, { t: AT.c5 + 2.1, type: 'tick', v: .35 }, { t: AT.c5 + 2.7, type: 'tick', v: .35 },
  { t: AT.c6, type: 'hiss', dur: 3.8, v: .2 },
  { t: AT.c6 + 2.6, type: 'sweep', dur: 1.4, f0: 300, f1: 1400, v: .25 },
  { t: AT.c6 + 4.1, type: 'beep', v: .3 }, { t: AT.c6 + 4.35, type: 'beep', v: .3 },
]);
