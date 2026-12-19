// אסלה, מראה 3 (2D מודרני): ציור וקטורי נקי, הצללה רכה מאור אחד, חומרים מבריקים, צללים רכים.
import * as K from './kit/kit.js';
import * as L from './kit/look3.js';
const { push, pop, translate, rotate, scale, seg, eo, ei, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
const { P2, poly, smooth, rrect, ellipse, form, flat, line, clip, castShadow, contact, glow, lin, rad, shade, tint, mix, rgba } = L;
K.init(); await K.load();

// ═════════ characters (look3) with the kit's automatic acting ═════════
const GMOOD = { proud: { lid: .22, brow: .8, sm: .9 }, neutral: { lid: .12, brow: .2, sm: .3 }, curious: { lid: .05, brow: .7, sm: .1, look: [.5, -.7] },
  surprised: { lid: 0, brow: 1, sm: -.3, panic: .3 }, panic: { lid: 0, brow: 1, sm: -.8, panic: 1, w: 1.15 }, calm: { lid: .3, brow: -.1, sm: -.3 }, happy: { lid: .15, brow: .6, sm: 1 } };
const CMOOD = { deadpan: { lid: .4, sm: -.1 }, explain: { lid: .26, sm: .1 }, smug: { lid: .45, sm: .35 }, surprised: { lid: 0, sm: -.4 }, happy: { lid: .15, sm: .6 } };
function track(who, fn) { const g = K.g, b = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; fn(b); (window.__chars ||= []).push({ who, ...b }); }
function GUY(x, y, s, face, t, o = {}) {
  L.contact(x, y, 150 * s * 1.05, .34);
  const q = q12(t), m = { ...GMOOD[o.mood || 'neutral'] }, tk = K.talking('GUY', t);
  let armR = [96, -250 + Math.sin(q * 3) * 3], armL = [-92, -250];
  if (tk) armR = [118 + Math.sin(q * 7) * 14, -330 + Math.sin(q * 9) * 22];
  if (o.mood === 'panic') { armR = [120, -470 + Math.sin(q * 30) * 8]; armL = [-120, -470]; }
  if (o.mood === 'curious' && !tk) armR = [60, -420];
  if (o.mood === 'proud') armR = [150, -500 + Math.sin(q * 9) * 6];
  const breath = Math.sin(t * 2.2) * .006;
  track('GUY', b => { const [ax, ay] = K.tx(x - 95 * s, y - 775 * s), [bx, by] = K.tx(x + 95 * s, y + 4); Object.assign(b, { x0: Math.min(ax, bx), x1: Math.max(ax, bx), y0: ay, y1: by }); });
  L.guy(x, y, s, face, { armR, armL, look: [.4, -.2], blink: K.blinkAt(t, 1.3 + x * .001) && (m.panic || 0) < .5, t, sq: breath, ...m, o: K.mouthOf('GUY', t), ...o });
}
function CUBE(x, y, s, face, t, o = {}) {
  L.contact(x + 14 * s, y, 150 * s, .34);
  const q = q12(t), m = { ...CMOOD[o.mood || 'deadpan'] }, tk = K.talking('CUBE', t);
  let armR = [128, -96 + Math.sin(q * 3) * 3];
  if (o.point != null) { const a = o.point; armR = [100 + Math.cos(a) * 110, -140 + Math.sin(a) * 110]; }
  else if (tk) armR = [150 + Math.sin(q * 6) * 10, -150 + Math.sin(q * 8) * 18];
  const hop = tk ? Math.abs(Math.sin(t * 5.2)) * 6 : 0;
  track('CUBE', b => { const [ax, ay] = K.tx(x - 130 * s, y - 300 * s), [bx, by] = K.tx(x + 150 * s, y + 4); Object.assign(b, { x0: Math.min(ax, bx), x1: Math.max(ax, bx), y0: ay, y1: by }); });
  L.cube(x, y - hop, s, face, { armR, look: [.5, -.2], blink: K.blinkAt(t, .4 + x * .001), sq: .012 * Math.sin(q * 4), ...m, o: K.mouthOf('CUBE', t), ...o });
}

// ═════════ the bathroom (opening) ═════════
// scale: 4.3 units per cm. floor at FL. The toilet stands in profile against the right-hand wall, facing left.
const FL = 1560, U = 4.3;
const CER = '#f6f7f8', CHROME = '#dfe5ea';
function chrome(path, bb) { L.form(path, CHROME, bb, { lit: .35, dark: .45, gloss: .6 }); }
function bathroom(t) {
  const g = K.g; L.apply();
  // back wall: painted plaster above, large matte tiles below; daylight from a window on the left
  g.fillStyle = lin(0, -600, 0, FL, [[0, '#d9d2c8'], [.6, '#e8e2d8'], [1, '#ded7cc']]); g.fillRect(-900, -600, 2900, FL + 600);
  const TY = FL - 120 * U;
  g.fillStyle = lin(0, TY, 0, FL, [[0, '#e9eeec'], [1, '#d6dcda']]); g.fillRect(-900, TY, 2900, FL - TY);
  for (let r = 0, y = TY; y < FL; y += 30 * U, r++) for (let x = -900 + (r % 2) * 30 * U; x < 2000; x += 60 * U) {
    const v = hash(r * 31 + x * .07) * .05; g.fillStyle = `rgba(255,255,255,${.05 + v})`; g.fillRect(x + 3, y + 3, 60 * U - 6, 30 * U - 6);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 3, y + 3, 60 * U - 6, 3); }
  g.strokeStyle = '#b9c2c0'; g.lineWidth = 3; for (let r = 0, y = TY; y <= FL; y += 30 * U, r++) { g.beginPath(); g.moveTo(-900, y); g.lineTo(2000, y); g.stroke();
    for (let x = -900 + (r % 2) * 30 * U; x < 2000; x += 60 * U) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, Math.min(FL, y + 30 * U)); g.stroke(); } }
  // tile trim
  L.form(rrect(-900, TY - 14, 2900, 16, 3), '#cfd6d8', [-900, TY - 14, 2000, TY + 2], { lit: .4, dark: .2, edge: false });
  // window
  const WX = -260, WY = 180, WW = 360, WH = 520;
  L.form(rrect(WX - 26, WY - 26, WW + 52, WH + 52, 8), '#f4f1ea', [WX - 26, WY - 26, WX + WW + 26, WY + WH + 26], { lit: .2, dark: .12 });
  g.fillStyle = lin(0, WY, 0, WY + WH, [[0, '#8ec9f0'], [.7, '#cbe7f7'], [1, '#e9f4ea']]); g.fillRect(WX, WY, WW, WH);
  flat(ellipse(WX + 250, WY + 120, 80, 26), 'rgba(255,255,255,.8)'); flat(ellipse(WX + 200, WY + 140, 60, 20), 'rgba(255,255,255,.7)');
  flat(smooth([[WX, WY + WH], [WX, WY + WH - 120], [WX + 80, WY + WH - 170], [WX + 180, WY + WH - 140], [WX + 260, WY + WH - 190], [WX + WW, WY + WH - 150], [WX + WW, WY + WH]], true, .8), '#9cc58f');
  g.fillStyle = '#f4f1ea'; g.fillRect(WX + WW / 2 - 9, WY, 18, WH); g.fillRect(WX, WY + WH * .42 - 9, WW, 18);
  L.form(rrect(WX - 50, WY + WH + 18, WW + 100, 28, 5), '#ffffff', [WX - 50, WY + WH + 18, WX + WW + 50, WY + WH + 46], { lit: .1, dark: .2 });
  plant(WX + WW - 40, WY + WH + 18);
  // sunlight: a soft shaft from the window falling across the wall and the floor
  g.save(); g.globalCompositeOperation = 'soft-light';
  g.fillStyle = lin(WX, WY, WX + 1100, FL + 300, [[0, 'rgba(255,236,190,.85)'], [1, 'rgba(255,236,190,0)']]);
  g.beginPath(); g.moveTo(WX, WY); g.lineTo(WX + WW, WY); g.lineTo(WX + WW + 900, FL + 400); g.lineTo(WX + 500, FL + 400); g.closePath(); g.fill(); g.restore();
  L.glow(WX + WW / 2, WY + WH / 2, 700, '#fff3d6', .25);
  // the right-hand wall, in perspective
  const RW = 1010;
  g.fillStyle = lin(RW, 0, RW + 300, 0, [[0, '#cfc8bd'], [1, '#bdb6aa']]);
  g.beginPath(); g.moveTo(RW, -600); g.lineTo(RW + 600, -900); g.lineTo(RW + 600, FL + 500); g.lineTo(RW, FL); g.closePath(); g.fill();
  g.fillStyle = lin(RW, 0, RW + 300, 0, [[0, '#d4dbd9'], [1, '#c3cac8']]);
  g.beginPath(); g.moveTo(RW, TY); g.lineTo(RW + 600, TY - 160); g.lineTo(RW + 600, FL + 500); g.lineTo(RW, FL); g.closePath(); g.fill();
  line(poly([[RW, -600], [RW, FL]], false), 'rgba(60,50,40,.25)', 3);
  // floor: large stone tiles in perspective with a soft sheen and reflections
  g.fillStyle = lin(0, FL, 0, FL + 700, [[0, '#bdb8b0'], [1, '#d3cec6']]); g.fillRect(-900, FL, 2900, 900);
  const VX = 420, VY = 700; g.strokeStyle = 'rgba(120,112,100,.5)'; g.lineWidth = 3;
  for (let k = -8; k <= 10; k++) { const x = VX + k * 260; const dx = x - VX, dy = FL - VY; g.beginPath(); g.moveTo(x, FL); g.lineTo(x + dx / dy * 700, FL + 700); g.stroke(); }
  for (const y of [FL + 70, FL + 190, FL + 380]) { g.beginPath(); g.moveTo(-900, y); g.lineTo(2000, y); g.stroke(); }
  g.fillStyle = lin(0, FL, 0, FL + 60, [[0, 'rgba(40,30,20,.28)'], [1, 'rgba(40,30,20,0)']]); g.fillRect(-900, FL, 2900, 60);
  // skirting
  L.form(rrect(-900, FL - 34, RW + 900, 34, 2), '#eef0ee', [-900, FL - 34, RW, FL], { lit: .3, dark: .15 });
  // towel rail with a towel, a framed print
  towel(-330, 1010);
  L.castShadow(rrect(470, 420, 220, 280, 6), { dx: 12, dy: 14, blur: 14, a: .18 });
  L.form(rrect(470, 420, 220, 280, 6), '#2f2a28', [470, 420, 690, 700], { lit: .2, dark: .2 });
  flat(rrect(490, 440, 180, 240, 2), '#f5efe3');
  flat(ellipse(580, 540, 56, 56), '#e9a15a'); flat(smooth([[490, 680], [530, 600], [580, 640], [630, 580], [670, 640], [670, 680]], true, .8), '#5f8f86');
  toiletIntro(t);
  // bath mat
  L.form(rrect(520, FL + 60, 360, 70, 30), '#6f9fb2', [520, FL + 60, 880, FL + 130], { lit: .25, dark: .2, gloss: .15 });
  for (let x = 540; x < 860; x += 12) line(poly([[x, FL + 70], [x + 2, FL + 120]], false), 'rgba(40,80,100,.25)', 3);
}
function plant(x, y) {
  L.form(smooth([[x - 34, y], [x - 40, y - 70], [x + 40, y - 70], [x + 34, y]], true, .5), '#d8825a', [x - 40, y - 70, x + 40, y], { gloss: .2 });
  for (const [a, l, c] of [[-.6, 110, '#4d8f52'], [-.25, 140, '#5aa05c'], [.1, 150, '#4d8f52'], [.45, 120, '#62ab62'], [.8, 90, '#4d8f52'], [-.9, 80, '#62ab62']]) {
    push(); translate(x, y - 66); rotate(a); const leaf = smooth([[0, 0], [-16, -l * .5], [0, -l], [16, -l * .5]]); L.form(leaf, c, [-16, -l, 16, 0], { lit: .25, dark: .25 }); L.line(poly([[0, -6], [0, -l + 12]], false), shade(c, .3), 2); pop(); }
}
function towel(x, y) {
  chrome(rrect(x - 10, y - 14, 220, 14, 7), [x - 10, y - 14, x + 210, y]);
  for (const xx of [x, x + 196]) chrome(rrect(xx - 6, y - 24, 16, 34, 5), [xx - 6, y - 24, xx + 10, y + 10]);
  const tw = smooth([[x + 20, y - 8], [x + 190, y - 8], [x + 196, y + 300], [x + 170, y + 320], [x + 40, y + 322], [x + 14, y + 300]], true, .6);
  L.castShadow(tw, { dx: 16, dy: 12, blur: 16, a: .2 });
  L.form(tw, '#3f8f87', [x + 14, y - 8, x + 196, y + 322], { lit: .25, dark: .3 });
  L.clip(tw, () => { for (const yy of [y + 250, y + 270]) flat(rrect(x, yy, 220, 8, 2), '#f0e4c6'); for (let k = 0; k < 9; k++) L.line(poly([[x + 30 + k * 18, y + 10], [x + 32 + k * 18, y + 236]], false), 'rgba(20,60,55,.18)', 3); });
  L.form(rrect(x + 16, y - 14, 178, 30, 14), '#4aa097', [x + 16, y - 14, x + 194, y + 16], { lit: .3, dark: .2 });
}
// a modern close-coupled toilet in profile, facing left; front of the rim at TX
const TX = 560;
function toiletIntro(t) {
  const X = x => TX + x * U, Y = y => FL - y * U;     // local cm: x to the back, y up from the floor
  L.contact(X(34), FL, 230, .4);
  // supply: angle valve and braided hose
  chrome(ellipse(X(78), Y(18), 18, 18), [X(78) - 18, Y(18) - 18, X(78) + 18, Y(18) + 18]);
  L.line(smooth([[X(76), Y(18)], [X(70), Y(26)], [X(68), Y(38)], [X(68), Y(44)]], false), '#8f9aa4', 16); L.line(smooth([[X(76), Y(18)], [X(70), Y(26)], [X(68), Y(38)], [X(68), Y(44)]], false), '#d3d9de', 10);
  // pedestal + bowl in one glazed piece
  const body = smooth([[X(0), Y(40)], [X(2), Y(33)], [X(8), Y(24)], [X(16), Y(16)], [X(18), Y(6)], [X(16), Y(0)], [X(52), Y(0)], [X(54), Y(10)], [X(50), Y(22)], [X(56), Y(34)], [X(56), Y(41)], [X(30), Y(42)]], true, .9);
  L.castShadow(body, { dx: 18, dy: 6, blur: 20, a: .16 });
  L.form(body, CER, [X(0), Y(42), X(56), Y(0)], { lit: .3, dark: .3, gloss: .5 });
  L.clip(body, () => {
    L.line(smooth([[X(20), Y(30)], [X(30), Y(24)], [X(40), Y(26)], [X(46), Y(16)], [X(48), Y(4)]], false), 'rgba(120,135,150,.35)', 6);   // trapway bulge
    L.line(smooth([[X(3), Y(36)], [X(6), Y(28)], [X(12), Y(22)]], false), 'rgba(255,255,255,.95)', 9);
    L.glow(X(10), Y(30), 90, '#ffffff', .4);
    L.flat(rrect(X(14), Y(3), 160, 14, 4), 'rgba(110,120,135,.25)');
  });
  // cistern
  const cis = rrect(X(52), Y(80), 20 * U, 38 * U, 14);
  L.castShadow(cis, { dx: 14, dy: 8, blur: 16, a: .16 });
  L.form(cis, CER, [X(52), Y(80), X(72), Y(42)], { lit: .3, dark: .28, gloss: .45 });
  L.clip(cis, () => L.line(poly([[X(54.5), Y(78)], [X(54.5), Y(46)]], false), 'rgba(255,255,255,.95)', 8));
  L.form(rrect(X(50.5), Y(83), 23 * U, 4 * U, 8), CER, [X(50), Y(83), X(73), Y(79)], { lit: .35, dark: .25 });
  chrome(rrect(X(58), Y(85), 9 * U, 2.4 * U, 4), [X(58), Y(85), X(67), Y(82.6)]);
  // seat, lid raised against the cistern
  L.form(rrect(X(-1), Y(44), 50 * U, 4 * U, 8), '#ffffff', [X(-1), Y(44), X(49), Y(40)], { lit: .2, dark: .25 });
  chrome(rrect(X(46), Y(46), 6 * U, 3 * U, 5), [X(46), Y(46), X(52), Y(43)]);
  const lid = smooth([[X(48), Y(45)], [X(52), Y(46)], [X(53), Y(70)], [X(52.5), Y(86)], [X(50), Y(90)], [X(47.5), Y(86)], [X(47), Y(60)]], true, .7);
  L.form(lid, '#ffffff', [X(47), Y(90), X(53), Y(45)], { lit: .3, dark: .3, gloss: .4 });
}

// ═════════ inside: the toilet cut open (same geometry as the 2D film, new materials) ═════════
const C = { cer: '#f7f8f9', cut: '#f2c6a8', cav: '#dfe6ec', water: '#3ea3f0', waterD: '#1769c2', foam: '#e9f7ff', rubber: '#d1373d', plast: '#a7b2bc', float: '#f4f4f0',
  pvc: '#ece9e2', sewer: '#3f362e', gas: '#b4c454', chrome: '#dfe5ea', brass: '#d7a842', wall: '#d27a62' };
const FY = 1500, WL = 1095, CREST_X = 690;
const BODY = [[100, 868], [905, 868], [908, 905], [872, 1000], [862, 1500], [300, 1500], [318, 1385], [262, 1295], [170, 1140], [108, 990]];
const BOWLP = [[150, 852], [555, 852], [612, 880], [640, 930], [600, 1030], [520, 1140], [470, 1230], [420, 1290], [350, 1292], [300, 1228], [232, 1112], [170, 990]];
const PASS = [[640, 790], [722, 790], [716, 880], [668, 960], [604, 940], [638, 880]];
const TRAPC = K.spline([[372, 1236], [420, 1262], [480, 1278], [560, 1252], [612, 1172], [650, 1088], [690, 1058], [732, 1078], [764, 1160], [776, 1300], [776, 1520]], false, 6);
const SEWC = K.spline([[776, 1490], [776, 1600], [800, 1676], [880, 1710], [1100, 1712], [1700, 1712]], false, 6);
function band(c, w) { const A = [], B = []; for (let i = 0; i < c.length; i++) { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; A.push([c[i][0] + nx * w / 2, c[i][1] + ny * w / 2]); B.push([c[i][0] - nx * w / 2, c[i][1] - ny * w / 2]); } return [...A, ...B.reverse()]; }
const TRAP = band(TRAPC, 78), SEW = band(SEWC, 96), SEWO = band(SEWC, 130);
const TP = K.path(TRAPC), SP = K.path(SEWC);
const PRESS = AT.c3 - .3, SP0 = END.c3 - .5, SP1 = SP0 + 1.0, BRK = AT.c5 + .35, REF0 = AT.c5 + 1.6, DRY0 = END.g4 + .15, GAS0 = AT.c6 + .3, BACK = AT.c7 - .6;
function state(t) {
  let tank;
  if (t < AT.c3 + .05) tank = .55 + .45 * eio(seg(t, AT.c2 + .3, AT.c2 + 3.8));
  else if (t < REF0) tank = 1 - Math.pow(seg(t, AT.c3 + .05, AT.c3 + 3.2), .85);
  else tank = .97 * eo(seg(t, REF0, REF0 + 9)) + .03 * seg(t, REF0 + 8, REF0 + 9);
  const flap = 1.1 * env(t, AT.c3 - .05, AT.c3 + 3.5, .15, .35), out = env(t, AT.c3, AT.c3 + 3.3, .15, .5);
  let bowl = WL;
  if (t >= AT.c3 + .2) bowl = lerp(WL, 985, eo(seg(t, AT.c3 + .2, END.c3 - .2)));
  if (t >= AT.c4 + .4) bowl = lerp(985, 1250, seg(t, AT.c4 + .4, BRK));
  if (t >= BRK) bowl = lerp(1210, WL, eio(seg(t, BRK + .6, BRK + 6.5)));
  if (t >= DRY0) bowl = lerp(WL, 1335, eo(seg(t, DRY0, DRY0 + .7)));
  if (t >= BACK) bowl = lerp(1335, WL, eio(seg(t, BACK, BACK + .9)));
  const prime = seg(t, SP0, SP1), full = t >= SP1 && t < BRK, down = seg(t, BRK, BRK + .7), siphon = t >= SP0 && t < BRK + .7;
  const trickle = env(t, BRK + .5, BRK + 6.5, .3, .6), gas = t >= GAS0 && t < BACK + .9 ? 1 - seg(t, BACK, BACK + .9) : 0;
  return { tank, flap, out, bowl, prime, full, down, siphon, trickle, gas, gasT: t - GAS0, press: t >= PRESS + .15 && t < PRESS + .7 ? 1 : 0 };
}
function water(path, top, bot, t, { surf = true } = {}) {
  L.clip(path, () => { const g = K.g; g.fillStyle = lin(0, top, 0, bot, [[0, '#56b6ff'], [.35, C.water], [1, C.waterD]]); g.globalAlpha = .92; g.fill(path); g.globalAlpha = 1;
    for (let k = 0; k < 7; k++) { const x = 100 + hash(k * 3.3) * 900, y = top + 30 + hash(k * 7.1) * 200; L.flat(ellipse(x + Math.sin(t * 2 + k) * 10, y, 26, 5), 'rgba(255,255,255,.18)'); } });
}
function wave(x0, x1, y, a, t) { const p = []; for (let x = x0; x <= x1; x += 20) p.push([x, y + Math.sin(x * .05 + t * 6) * a]); return p; }
function studio() {
  const g = K.g; L.apply();
  g.fillStyle = lin(0, -600, 0, FY, [[0, '#c9d6de'], [1, '#e8edf0']]); g.fillRect(-3000, -3000, 7000, FY + 3000);
  L.glow(300, 500, 1100, '#ffffff', .55);
  // the cut wall behind the cistern: plaster skin, brick, the copper supply in a chase
  const wallP = rrect(1000, -3000, 2000, FY + 3000, 0);
  L.form(wallP, C.wall, [1000, -600, 1900, FY], { lit: .1, dark: .15, edge: false });
  L.clip(wallP, () => { g.strokeStyle = shade(C.wall, .25); g.lineWidth = 4; for (let y = -2900, r = 0; y < FY; y += 70, r++) { g.beginPath(); g.moveTo(1000, y); g.lineTo(3000, y); g.stroke(); for (let x = 1040 + (r % 2) * 70; x < 3000; x += 140) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 70); g.stroke(); } } });
  L.form(rrect(1000, -3000, 28, FY + 3000, 0), '#f1ebdf', [1000, -600, 1028, FY], { edge: false });
  // floor: tile, screed, concrete (cut)
  g.fillStyle = lin(0, FY, 0, FY + 600, [[0, '#b2a899'], [1, '#8f8576']]); g.fillRect(-3000, FY, 7000, 3000);
  for (let k = 0; k < 90; k++) L.flat(ellipse(-800 + hash(k) * 2700, FY + 60 + hash(k * 3.7) * 600, 4 + hash(k * 1.3) * 7, 3 + hash(k * 2.1) * 5), hash(k * 9) > .5 ? '#7e7466' : '#c7bdae');
  L.form(rrect(-900, FY - 6, 2900, 30, 0), '#c4cacd', [-900, FY - 6, 2000, FY + 24], { lit: .4, dark: .2 });
  // soil pipe
  L.form(poly(SEWO), C.pvc, [700, 1450, 1700, 1780], { lit: .3, dark: .25 });
}
function inside(t) {
  const s = state(t), g = K.g;
  studio();
  // supply pipe and valve
  L.line(poly([[1040, 1150], [1200, 1150], [1200, 1900]], false), '#9b5528', 30); L.line(poly([[1040, 1150], [1200, 1150], [1200, 1900]], false), '#cf7d45', 22); L.line(poly([[1036, 1144], [1194, 1144], [1194, 1900]], false), '#f2ad7e', 6);
  L.line(smooth([[912, 890], [912, 990], [950, 1120], [990, 1150]], false), '#8f9aa4', 22); L.line(smooth([[912, 890], [912, 990], [950, 1120], [990, 1150]], false), '#d3d9de', 15);
  chrome(rrect(980, 1124, 70, 52, 12), [980, 1124, 1050, 1176]); chrome(ellipse(1014, 1076, 34, 14), [980, 1062, 1048, 1090]);
  // ceramic body, cistern
  const body = smooth(BODY, true, .6);
  L.castShadow(body, { dx: 26, dy: 10, blur: 26, a: .18 });
  L.form(body, C.cer, [100, 868, 908, 1500], { lit: .3, dark: .3, gloss: .35 });
  L.clip(body, () => L.line(smooth([[116, 990], [176, 1136], [266, 1290], [320, 1380]], false), 'rgba(255,255,255,.95)', 10));
  const tank = rrect(560, 230, 420, 640, 26);
  L.castShadow(tank, { dx: 22, dy: 10, blur: 24, a: .18 });
  L.form(tank, C.cer, [560, 230, 980, 870], { lit: .3, dark: .28, gloss: .3 });
  L.form(rrect(586, 858, 368, 18, 6), '#3a3f45', [586, 858, 954, 876]);
  // cavities: a cut band (cross-section colour) around each, then the glazed inside, then the water
  const tankC = rrect(590, 255, 360, 545, 8), bowl = smooth(BOWLP, true, .8), pass = smooth(PASS, true, .6), trap = poly(TRAP), sew = poly(SEW);
  for (const p of [tankC, pass, bowl, trap]) L.line(p, C.cut, 26);
  for (const p of [tankC, pass, bowl, trap]) L.line(p, shade(C.cut, .35), L.px(2.4));
  for (const p of [tankC, pass, bowl, trap]) { g.fillStyle = lin(0, 250, 0, 1300, [[0, '#eef2f5'], [1, '#c9d3dc']]); g.fill(p); }
  L.form(sew, C.sewer, [700, 1450, 1700, 1760], { lit: .1, dark: .2, edge: false });
  // tank water
  const tankY = lerp(800, 385, s.tank);
  if (s.tank > .005) { const wp = poly([...wave(590, 950, tankY, 4, t), [950, 800], [590, 800]]); L.clip(tankC, () => water(wp, tankY, 800, t)); L.clip(tankC, () => L.line(smooth(wave(590, 950, tankY, 4, t), false), C.foam, 5)); }
  // bowl water + trap
  L.clip(bowl, () => { if (s.bowl < 1320) { const wp = poly([...wave(100, 700, s.bowl, s.siphon ? 5 : 3, t), [700, 1400], [100, 1400]]); water(wp, s.bowl, 1300, t); L.line(smooth(wave(100, 700, s.bowl, 3, t), false), C.foam, 5); } });
  L.clip(trap, () => {
    const top = s.full || (s.siphon && s.down === 0 && s.prime >= 1) ? 900 : s.bowl;
    if (top < 1340) water(rrect(300, top, CREST_X - 300, 600, 0), top, top + 300, t);
    if (s.prime > 0 && s.down < 1) { const y0 = s.full ? 980 : lerp(980, 1540, s.down), y1 = lerp(1000, 1540, s.prime);
      water(rrect(CREST_X, s.full || s.down > 0 ? y0 : 980, 200, (s.full || s.down > 0 ? 1540 - y0 : y1 - 980), 0), 980, 1540, t); }
  });
  if (s.out > 0) L.line(smooth([[681, 790], [680, 870], [650, 930], [600, Math.max(980, s.bowl)]], false), rgba(C.water, .9), 60 * s.out);
  // rim
  L.form(rrect(92, 836, 500, 30, 14), '#ffffff', [92, 836, 592, 866], { lit: .2, dark: .25 });
  L.form(rrect(540, 196, 460, 46, 14), C.cer, [540, 196, 1000, 242], { lit: .3, dark: .25 });
  chrome(rrect(712, 182, 104, 18, 8), [712, 182, 816, 200]);
  L.form(rrect(720, 168 + s.press * 10, 50, 18 - s.press * 8, 6), '#eef2f5', [720, 168, 770, 186]);
  // mechanism: overflow tube, fill valve, float, flapper
  L.form(rrect(598, 352, 30, 436, 8), '#eef0e8', [598, 352, 628, 788], { lit: .25, dark: .2 });
  L.form(rrect(886, 360, 40, 400, 10), C.plast, [886, 360, 926, 760], { lit: .3, dark: .25 });
  L.form(rrect(876, 306, 60, 56, 14), '#7d8a96', [876, 306, 936, 362], { gloss: .3 });
  const by = Math.min(tankY - 10, 330 + 170 * Math.sin(1.15)), bx = 895 - Math.sqrt(Math.max(0, 190 * 190 - (by - 330) ** 2));
  L.line(poly([[895, 330], [bx, by]], false), '#9a7420', 10); L.line(poly([[895, 330], [bx, by]], false), C.brass, 5);
  L.form(ellipse(bx, by, 38, 34), C.float, [bx - 38, by - 34, bx + 38, by + 34], { lit: .3, dark: .3, gloss: .6 });
  const hx = 728, hy = 798, fa = s.flap;
  push(); translate(hx, hy); rotate(fa); L.form(rrect(-96, -16, 102, 26, 10), C.rubber, [-96, -16, 6, 10], { lit: .3, dark: .3, gloss: .4 }); pop();
  const la = .28 * (s.flap / 1.1), le = [722 - 92 * Math.cos(la), 300 - 92 * Math.sin(la)], fe = [hx - 86 * Math.cos(fa), hy - 86 * Math.sin(fa)];
  L.line(poly([le, fe], false), '#5d6772', 4);
  push(); translate(722, 300); rotate(la); L.form(rrect(-96, -8, 160, 16, 6), '#8b96a2', [-96, -8, 64, 8], { gloss: .4 }); pop();
  // flow particles through the siphon
  if (s.full || (s.prime > 0 && s.down === 0)) { const lim = s.full ? 1 : s.prime;
    for (let k = 0; k < 26; k++) { const u = (k / 26 + t * .55) % 1; if (u > .5 + lim * .5) continue; const [x, y] = TP.at(u); L.flat(ellipse(x, y, 11, 4, .4), 'rgba(233,247,255,.85)'); } }
  return s;
}

// ═════════ shots ═════════
function render(t) {
  window.__chars = [];
  const inS = t >= PT.sw && t < AT.c7 - .6;
  if (!inS) {
    K.camera(t, [[0, [440, 1080, 1.08], [450, 1072, 1.1]]]);
    bathroom(t);
    CUBE(90, FL + 40, .9, 1, t, { mood: K.talking('CUBE', t) ? 'explain' : 'deadpan', look: [.6, -.5] });
    GUY(370, FL + 30, 1, 1, t, { mood: t < AT.c1 ? 'curious' : 'neutral', look: [.6, -.2] });
  } else {
    K.camera(t, [[0, [290, 840, .76]]]);
    push(); translate(300, FY); scale(.7); translate(-300, -FY); inside(t); pop();
    CUBE(-160, FY, .86, 1, t, { mood: K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [.7, -.4] });
    GUY(50, FY, .9, 1, t, { mood: 'curious', look: [.8, -.4] });
  }
}
K.run(render, []);
