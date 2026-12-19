// אסלה: "המים שעומדים באסלה נמצאים שם בשביל הניקיון". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, dot, seg, eo, ei, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { cer: '#fbfbf9', cerS: '#d5dbe2', cerD: '#aeb7c2', cav: '#aeb8c3', cavS: '#96a2af', tile: '#cfe9f1', tileS: '#9cc6d5', wallCut: '#c9765f', conc: '#a99f92', concS: '#857a6d',
  floorT: '#b8bfc4', water: '#3d9be0', waterS: '#2a7cc0', foam: '#e8f6ff', rubber: '#c8383a', plast: '#9aa6b0', plastS: '#6f7c88', float: '#f2f2ee',
  pvc: '#e9e6df', pvcS: '#c3bfb5', sewer: '#4d4034', gas: '#a9b84c', gasS: '#8a9a36', chrome: '#d6dde4', chromeS: '#8b96a2', brass: '#d3a43c' };

// ───────── גאומטריה של האסלה (חתך צד: הקערה משמאל, המיכל מימין צמוד לקיר) ─────────
const FY = 1500, WL = 1095, CREST_X = 690;
const BODY = [[100, 868], [905, 868], [908, 905], [872, 1000], [862, 1500], [300, 1500], [318, 1385], [262, 1295], [170, 1140], [108, 990]];
const BOWL = spline([[150, 852], [555, 852], [612, 880], [640, 930], [600, 1030], [520, 1140], [470, 1230], [420, 1290], [350, 1292], [300, 1228], [232, 1112], [170, 990]], true, 6);
const PASS = [[640, 790], [722, 790], [716, 880], [668, 960], [604, 940], [638, 880]];
const TRAPC = spline([[372, 1236], [420, 1262], [480, 1278], [560, 1252], [612, 1172], [650, 1088], [690, 1058], [732, 1078], [764, 1160], [776, 1300], [776, 1520]], false, 6);
const SEWC = spline([[776, 1490], [776, 1600], [800, 1676], [880, 1710], [1100, 1712], [1700, 1712]], false, 6);
function band(c, w) {
  const L = [], R = [];
  for (let i = 0; i < c.length; i++) { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    L.push([c[i][0] + nx * w / 2, c[i][1] + ny * w / 2]); R.push([c[i][0] - nx * w / 2, c[i][1] - ny * w / 2]); }
  return [...L, ...R.reverse()];
}
const TRAP = band(TRAPC, 78), SEW = band(SEWC, 96), SEWO = band(SEWC, 124);
const TP = K.path(TRAPC), SP = K.path(SEWC);
const GASP = K.path([[1120, 1712], [880, 1712], [796, 1660], [776, 1500], [770, 1200], [728, 1080], [690, 1062], [640, 1100], [580, 1230], [480, 1270], [400, 1250], [380, 1120], [340, 960], [280, 830], [190, 880], [100, 960], [20, 1080]]);

// ───────── מה קורה מתי ─────────
const PRESS = AT.c3 - .3, SP0 = END.c3 - .5, SP1 = SP0 + 1.0, BRK = AT.c5 + .35, REF0 = AT.c5 + 1.6, DRY0 = END.g4 + .15, GAS0 = AT.c6 + .3, BACK = AT.c7 - .6;
function state(t) {
  let tank;
  if (t < AT.c3 + .05) tank = .55 + .45 * eio(seg(t, AT.c2 + .3, AT.c2 + 3.8));
  else if (t < REF0) tank = 1 - Math.pow(seg(t, AT.c3 + .05, AT.c3 + 3.2), .85);
  else tank = .97 * eo(seg(t, REF0, REF0 + 9)) + .03 * seg(t, REF0 + 8, REF0 + 9);
  const flap = 1.1 * env(t, AT.c3 - .05, AT.c3 + 3.5, .15, .35);
  const out = env(t, AT.c3, AT.c3 + 3.3, .15, .5);
  let bowl = WL;
  if (t >= AT.c3 + .2) bowl = lerp(WL, 985, eo(seg(t, AT.c3 + .2, END.c3 - .2)));
  if (t >= AT.c4 + .4) bowl = lerp(985, 1250, seg(t, AT.c4 + .4, BRK));
  if (t >= BRK) bowl = lerp(1210, WL, eio(seg(t, BRK + .6, BRK + 6.5)));
  if (t >= DRY0) bowl = lerp(WL, 1335, eo(seg(t, DRY0, DRY0 + .7)));
  if (t >= BACK) bowl = lerp(1335, WL, eio(seg(t, BACK, BACK + .9)));
  const prime = seg(t, SP0, SP1), full = t >= SP1 && t < BRK, down = seg(t, BRK, BRK + .7);
  const siphon = t >= SP0 && t < BRK + .7;
  const trickle = env(t, BRK + .5, BRK + 6.5, .3, .6);
  const gas = t >= GAS0 && t < BACK + .9 ? 1 - seg(t, BACK, BACK + .9) : 0;
  return { tank, flap, out, bowl, prime, full, down, siphon, trickle, gas, gasT: t - GAS0, press: t >= PRESS + .15 && t < PRESS + .7 ? 1 : 0 };
}

// ───────── חדר האמבטיה (פתיחה) ─────────
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }
const gl = (pts, a = .8, w = 5) => stroke(pts, w, { line: '#ffffff', boil: .1, alpha: a });     // glaze / chrome highlight streak
const CER = { w: '#fbfbf9', s: '#d5dbe2', d: '#aeb7c2', in: '#e6ebf0', chrome: '#d6dde4', chromeS: '#8b96a2', chromeD: '#5d6772' };
// a real close-coupled toilet in profile, facing left; floor at FL, ~ 78 cm high (guy ~ 175 cm)
const FL = 1560, TX = 640;   // TX: front of the bowl rim
function toiletIntro(t) {
  const X = x => TX + x, Y = y => FL - y;           // local: x to the back, y up from the floor
  K.groundShadow(X(160), FL, 200);
  // water supply: chrome angle stop valve on the wall with an oval handle, braided hose up to the cistern
  shape(ell(X(318), Y(118), 22, 22, 16), { fill: CER.chrome, lw: 5 });
  shape(rr(X(296), Y(130), 30, 24, 6), { fill: CER.chrome, lw: 5, shade: () => gl([[X(300), Y(124)], [X(322), Y(124)]], .9, 3) });
  shape(ell(X(286), Y(118), 9, 20, 12), { fill: '#e8edf1', lw: 4 });
  const hose = spline([[X(298), Y(116)], [X(272), Y(140)], [X(262), Y(180)], [X(262), Y(208)]], false, 8);
  stroke(hose, 16); stroke(hose, 10, { line: '#c4ccd4', boil: .1 });
  for (let k = 1; k < 8; k++) { const p = K.path(hose).at(k / 8); stroke([[p[0] - 5, p[1] - 3], [p[0] + 5, p[1] + 3]], 2, { line: '#7d8893', boil: 0 }); }
  // the pedestal and bowl: one glazed ceramic piece
  const front = spline([[X(0), Y(186)], [X(4), Y(150)], [X(26), Y(104)], [X(64), Y(70)], [X(70), Y(30)], [X(62), Y(0)]], false, 8);
  const body = [[X(0), Y(192)], [X(232), Y(192)], [X(236), Y(150)], [X(222), Y(110)], [X(228), Y(50)], [X(240), Y(0)], ...front.slice().reverse()];
  shape(body, { fill: CER.w, lw: 8, shade: () => {
    fillOnly(spline([[X(30), Y(110)], [X(80), Y(140)], [X(200), Y(130)], [X(220), Y(60)], [X(236), Y(0)], [X(70), Y(0)], [X(66), Y(66)]], true, 6), CER.s, { boil: .2, alpha: .8 });
    stroke(spline([[X(84), Y(120)], [X(130), Y(96)], [X(176), Y(104)], [X(200), Y(70)], [X(206), Y(20)]], false, 8), 4, { line: CER.d, boil: .2 });   // the trapway bulge
    gl(spline([[X(10), Y(176)], [X(14), Y(146)], [X(34), Y(112)]], false, 6), .95, 7);
    gl([[X(84), Y(180)], [X(190), Y(180)]], .7, 4);
    fillOnly(rect(X(40), Y(16), 200, 16), CER.d, { boil: 0, alpha: .35 }); } });
  shape(ell(X(96), Y(14), 13, 10, 12), { fill: CER.w, lw: 4, shade: () => fillOnly(ell(X(92), Y(18), 4, 3, 8), '#ffffff', { boil: 0 }) });   // bolt cap
  // the cistern: close-coupled on the back of the bowl, lid with thickness, dual flush button
  shape(rr(X(232) - 6, Y(206), 112, 18, 6), { fill: CER.s, lw: 6 });                 // rubber-sealed neck
  shape(rr(X(226), Y(386), 104, 186, 12), { fill: CER.w, lw: 8, shade: () => {
    fillOnly(rect(X(300), Y(386), 40, 190), CER.s, { boil: .2 });
    gl([[X(238), Y(372)], [X(238), Y(216)]], .95, 7); gl([[X(250), Y(372)], [X(250), Y(300)]], .5, 3);
    fillOnly(rect(X(226), Y(214), 104, 10), CER.d, { boil: 0, alpha: .3 }); } });
  shape(rr(X(218), Y(404), 120, 22, 8), { fill: CER.w, lw: 7, shade: () => { fillOnly(rect(X(218), Y(390), 120, 8), CER.s, { boil: 0 }); gl([[X(226), Y(400)], [X(320), Y(400)]], .9, 3); } });
  shape(rr(X(254), Y(414), 54, 12, 5), { fill: CER.chrome, lw: 5 });              // chrome button plate
  shape(rr(X(258), Y(420), 22, 8, 3), { fill: '#eef2f5', lw: 4 }); shape(rr(X(282), Y(420), 22, 8, 3), { fill: '#eef2f5', lw: 4 });
  // the seat and its hinge, seen slightly from above: a ring with thickness, the bowl and its water inside
  const sc = [X(116), Y(200)];
  shape(ell(sc[0], sc[1] + 12, 124, 26, 40), { fill: CER.s, lw: 6 });
  shape(ell(sc[0], sc[1], 124, 26, 40), { fill: '#ffffff', lw: 6, shade: () => gl(K.arc(sc[0], sc[1], 110, 20, 3.5, 5.3, 14), .9, 4) });
  shape(ell(sc[0] + 4, sc[1] + 2, 90, 16, 36), { fill: CER.in, lw: 5, shade: () => {
    fillOnly(ell(sc[0] + 4, sc[1] + 8, 76, 10, 30), '#5aa9dc', { boil: 0 }); fillOnly(ell(sc[0] - 16, sc[1] + 7, 26, 3, 12), '#d8f1ff', { boil: 0 });
    fillOnly(ell(sc[0] + 4, sc[1] - 6, 90, 8, 30), CER.s, { boil: 0, alpha: .6 }); } });
  shape(rr(X(214), Y(216), 30, 20, 6), { fill: CER.chrome, lw: 5 });             // hinge block
  // the lid, raised: an edge-on slab leaning on the cistern, its inner face just visible
  const lidP = spline([[X(204), Y(212)], [X(238), Y(212)], [X(240), Y(330)], [X(236), Y(430)], [X(224), Y(452)], [X(206), Y(446)], [X(198), Y(420)], [X(196), Y(300)]], true, 6);
  shape(lidP, { fill: '#ffffff', lw: 6, shade: () => { fillOnly(spline([[X(196), Y(212)], [X(212), Y(212)], [X(208), Y(446)], [X(196), Y(430)]], true, 4), CER.s, { boil: 0 });
    gl([[X(226), Y(226)], [X(228), Y(420)]], .95, 4); fillOnly(rect(X(214), Y(240), 6, 160), CER.in, { boil: 0, alpha: .8 }); } });
}
function bathroom(t) {
  K.room({ wall: '#eee6d8', floor: '#b9bcc0', floorS: '#8d9298', tiles: [960, 1500, '#cfe9f1', '#9cc6d5'], base: '#e8f2f5' });
  K.lightPool(260, 600, 520, 'rgba(255,248,225,1)', .5);
  // window with frame, sill and a plant
  shape(rr(100, 380, 280, 320, 14), { fill: '#f9f6ef', lw: 8, shade: () => {
    fillOnly(rect(122, 400, 236, 280), '#8fd0ef', { boil: 0 }); fillOnly(rect(122, 560, 236, 120), '#a8dcf3', { boil: 0 });
    fillOnly(ell(300, 450, 44, 22, 16), '#ffffff', { boil: .3 }); fillOnly(ell(270, 462, 30, 16, 14), '#ffffff', { boil: .3 });
    for (const x of [140, 260]) fillOnly([[x, 400], [x + 30, 400], [x - 40, 680], [x - 70, 680]], '#ffffff', { boil: 0, alpha: .3 }); } });
  stroke([[240, 392], [240, 690]], 7); stroke([[112, 540], [368, 540]], 7);
  shape(rr(84, 696, 312, 22, 6), { fill: '#ffffff', lw: 6 });
  shape([[300, 696], [348, 696], [342, 650], [306, 650]], { fill: '#d9744a', lw: 5, shade: () => fillOnly(rect(300, 650, 48, 10), '#b85a35', { boil: 0 }) });
  for (const [a, l] of [[-.5, 60], [-.15, 76], [.25, 66], [.6, 50]]) { push(); translate(324, 652); rotate(a); shape(spline([[0, 0], [-10, -l * .5], [0, -l], [10, -l * .5]]), { fill: '#4fae4a', lw: 4, shade: () => stroke([[0, -4], [0, -l + 8]], 2, { line: '#2f7d33', boil: 0 }) }); pop(); }
  // towel ring and towel (behind the cube)
  shape(ell(220, 850, 16, 16, 12), { fill: CER.chrome, lw: 5 });
  stroke(K.arc(220, 900, 46, 46, 0, TAU, 30), 9, { line: CER.chromeS }); stroke(K.arc(220, 900, 46, 46, 3.6, 5.2, 10), 3, { line: '#ffffff', boil: 0 });
  shape(spline([[180, 880], [260, 880], [272, 1090], [240, 1110], [200, 1110], [168, 1090]]), { fill: '#2f9c94', lw: 7, shade: () => {
    fillOnly(rect(236, 870, 50, 260), '#23807a', { boil: .2 }); for (const y of [1050, 1070]) stroke([[176, y], [270, y]], 5, { line: '#f2e7c9', boil: .1 });
    for (let x = 190; x < 262; x += 14) stroke([[x, 900], [x + 2, 1040]], 2, { line: '#25867f', boil: .2, alpha: .7 }); } });
  // shelf above the toilet: spare rolls, a soap bottle, a candle
  for (const x of [700, 940]) shape([[x, 960], [x + 14, 960], [x + 14, 1010], [x, 980]], { fill: '#8a6a4a', lw: 4 });
  shape(rr(670, 944, 320, 20, 5), { fill: '#c99a63', lw: 6, shade: () => { fillOnly(rect(670, 944, 320, 5), '#e8c08c', { boil: 0 }); for (let x = 690; x < 980; x += 70) stroke([[x, 952], [x + 40, 954]], 2, { line: '#9b7346', boil: .2 }); } });
  for (const [x, y] of [[700, 944], [760, 944], [730, 890]]) { shape(rr(x, y - 54, 56, 54, 6), { fill: '#fdfdfb', lw: 5, shade: () => { fillOnly(rect(x + 40, y - 54, 16, 54), '#dfe3e6', { boil: 0 }); for (let k = 1; k < 4; k++) stroke([[x + 4, y - k * 13], [x + 52, y - k * 13]], 1.5, { line: '#d2d6da', boil: 0 }); } }); }
  shape([[836, 944], [836, 880], [846, 866], [866, 866], [876, 880], [876, 944]], { fill: '#e85a8f', lw: 5, shade: () => { fillOnly(rect(842, 898, 28, 26), '#fff2f6', { boil: 0 }); stroke([[846, 880], [846, 936]], 3, { line: '#ffffff', boil: 0, alpha: .7 }); } });
  shape(rr(848, 840, 16, 28, 4), { fill: '#f6f6f6', lw: 4 }); shape(rr(844, 834, 34, 10, 3), { fill: '#f6f6f6', lw: 4 });
  shape(rr(900, 904, 52, 40, 8), { fill: '#f4e7c8', lw: 5, shade: () => fillOnly(rect(900, 904, 52, 8), '#e2cfa2', { boil: 0 }) }); stroke([[926, 904], [926, 892]], 3);
  shape(spline([[926, 892], [918, 876], [926, 858], [934, 876]]), { fill: '#ffb330', lw: 3, alpha: .9 }); glowAt(926, 876, 60, 'rgba(255,200,90,1)', .45);
  // toilet roll holder beside the toilet
  push(); translate(96, -10);
  shape(rr(574, 1206, 24, 40, 6), { fill: CER.chrome, lw: 5 }); stroke([[586, 1226], [628, 1226]], 7, { line: CER.chromeS });
  shape(ell(606, 1228, 30, 30, 20), { fill: '#fdfdfb', lw: 5, shade: () => { fillOnly(ell(612, 1232, 20, 24, 16), '#e5e7ea', { boil: 0 }); shape(ell(606, 1228, 10, 10, 12), { fill: '#c9a77c', lw: 3 }); } });
  shape([[578, 1240], [604, 1258], [602, 1316], [576, 1306]], { fill: '#fdfdfb', lw: 4, shade: () => stroke([[580, 1290], [602, 1296]], 2, { line: '#d2d6da', boil: 0 }) }); pop();
  // toilet brush in its holder, behind the cistern
  shape(rr(980, 1440, 6, 60, 3), { fill: '#e0e5ea', lw: 3 });
  shape(rr(962, 1488, 44, 72, 10), { fill: '#4a5560', lw: 5, shade: () => { fillOnly(rect(964, 1490, 10, 66), '#7d8a96', { boil: 0 }); fillOnly(rect(962, 1488, 44, 8), CER.chrome, { boil: 0 }); } });
  toiletIntro(t);
  // bath mat
  shape(rr(570, 1580, 320, 44, 20), { fill: '#3f8fb0', lw: 6, shade: () => { for (let x = 590; x < 880; x += 16) stroke([[x, 1586], [x, 1616]], 2, { line: '#2f7896', boil: .3 }); fillOnly(rect(570, 1580, 320, 8), '#7cc3df', { boil: 0 }); } });
}

// ───────── בתוך האסלה ─────────
// the ceramic, cut open: glazed white outside, thick cut walls, gloss streaks
function toiletBody(t) {
  shape(BODY, { fill: C.cer, lw: 8, shade: () => {
    fillOnly(rect(800, 860, 200, 700), C.cerS, { boil: .3 });
    fillOnly(spline([[300, 1500], [318, 1385], [262, 1295], [300, 1330], [380, 1420], [420, 1500]], true, 4), C.cerS, { boil: .2, alpha: .7 });
    gl(spline([[116, 990], [176, 1136], [266, 1290], [320, 1380]], false, 8), .95, 9);
    gl([[140, 884], [520, 884]], .7, 5);
    fillOnly(rect(300, 1480, 562, 20), C.cerD, { boil: 0, alpha: .4 }); } });
  // closet-bolt caps on the foot
  for (const x of [330, 836]) shape(ell(x, 1490, 13, 9, 14), { fill: C.cerS, lw: 5, shade: () => fillOnly(ell(x - 5, 1481, 6, 4, 8), '#ffffff', { boil: 0 }) });
  // the cistern
  shape(rr(560, 230, 420, 640, 24), { fill: C.cer, lw: 8, shade: () => { fillOnly(rect(930, 220, 70, 700), C.cerS, { boil: .3 }); gl([[572, 260], [572, 840]], .95, 8); } });
  shape(rr(586, 858, 368, 18, 6), { fill: '#3a3f45', lw: 5 });        // rubber tank-to-bowl gasket
}
function lid(t, press) {
  shape(rr(540, 196, 460, 46, 14), { fill: C.cer, lw: 7, shade: () => { fillOnly(rect(540, 226, 460, 16), C.cerS, { boil: .2 }); fillOnly(rect(940, 190, 70, 60), C.cerS, { boil: .3 }); gl([[556, 206], [700, 206]], .9, 4); gl([[830, 206], [920, 206]], .9, 4); } });
  // dual flush button set in a chrome plate: the big half goes down when pressed
  shape(rr(712, 182, 104, 18, 8), { fill: C.chrome, lw: 6, shade: () => gl([[720, 186], [806, 186]], .9, 3) });
  shape(rr(720, 168 + press * 10, 50, 18 - press * 8, 6), { fill: '#eef2f5', lw: 5, shade: () => gl([[726, 172 + press * 10], [760, 172 + press * 10]], .9, 3) });
  shape(rr(774, 172, 34, 14, 6), { fill: '#eef2f5', lw: 5 });
}
function seat() {
  shape(rr(92, 836, 500, 30, 14), { fill: '#ffffff', lw: 7, shade: () => { fillOnly(rect(92, 854, 500, 14), C.cerS, { boil: .3 }); gl([[110, 842], [560, 842]], .9, 4); } });
  shape(rr(70, 846, 30, 16, 6), { fill: '#e3e7ea', lw: 5 });          // seat bumper
  shape(rr(560, 816, 60, 30, 8), { fill: C.chrome, lw: 6, shade: () => gl([[568, 822], [608, 822]], .9, 3) });   // hinge
}
function backdrop() {
  K.screenRect(C.tileS);
  for (let y = -400; y < FY; y += 120) for (let x = -760; x < 2000; x += 120) {
    fillOnly(rr(x + 5, y + 5, 110, 110, 8), C.tile, { boil: 0, flat: true });
    fillOnly([[x + 12, y + 12], [x + 60, y + 12], [x + 12, y + 60]], '#ffffff', { boil: 0, alpha: .45, flat: true }); }
  K.lightPool(300, 300, 900, 'rgba(255,250,232,1)', .4);
  // the wall behind the toilet, cut: plaster, brick, the supply pipe inside it
  shape(rect(1000, -400, 900, FY + 400), { fill: C.wallCut, lw: 8, shade: () => {
    for (let y = -400, r = 0; y < FY; y += 70, r++) { stroke([[1000, y], [1900, y]], 4, { line: '#9c5544', boil: .1 }); for (let x = 1040 + (r % 2) * 70; x < 1900; x += 140) stroke([[x, y], [x, y + 70]], 4, { line: '#9c5544', boil: .1 }); }
    fillOnly(rect(1000, -400, 26, FY + 400), '#efe8da', { boil: 0 }); } });
  // floor: tile, screed, concrete
  fillOnly(rect(-800, FY, 2800, 1200), C.conc, { boil: 0 });
  for (let k = 0; k < 70; k++) dot(-700 + hash(k) * 2500, FY + 60 + hash(k * 3.7) * 700, 4 + hash(k * 1.3) * 6, hash(k * 9) > .5 ? C.concS : '#c2b9ab');
  shape(rect(-800, FY - 4, 2800, 26), { fill: C.floorT, lw: 7, shade: () => { for (let x = -800; x < 2000; x += 180) stroke([[x, FY - 4], [x, FY + 22]], 3, { line: '#8a929a', boil: 0 }); fillOnly(rect(-800, FY - 4, 2800, 6), '#ffffff', { boil: 0, alpha: .5 }); } });
  // the soil pipe: PVC with a socket joint
  shape(SEWO, { fill: C.pvc, lw: 8, shade: () => { fillOnly(band(SEWC.map(([x, y]) => [x + 10, y + 10]), 40), C.pvcS, { boil: .3 }); gl(band(SEWC.map(([x, y]) => [x - 18, y - 18]), 1).slice(0, 40), .5, 4); } });
  shape(rr(1110, 1636, 50, 152, 10), { fill: C.pvcS, lw: 6, shade: () => gl([[1120, 1650], [1120, 1774]], .5, 3) });
}
function supply() {
  const hp = spline([[912, 890], [912, 990], [950, 1120], [990, 1150]], false, 8);
  K.tube(hp, 18, '#c4ccd4', '#eef2f5');
  for (let k = 1; k < 14; k++) { const p = K.path(hp).at(k / 14); stroke([[p[0] - 7, p[1] - 4], [p[0] + 7, p[1] + 4]], 2, { line: '#7d8893', boil: 0 }); }
  // angle stop valve with an oval handle, and the copper pipe in the wall
  K.tube([[1040, 1150], [1200, 1150], [1200, 1900]], 26, '#c8733a', '#f0a774');
  shape(rr(980, 1124, 70, 52, 12), { fill: C.chrome, lw: 6, shade: () => gl([[988, 1132], [1040, 1132]], .9, 3) });
  shape(rr(1004, 1084, 20, 42, 5), { fill: C.chromeS, lw: 5 });
  shape(ell(1014, 1076, 34, 14, 18), { fill: C.chrome, lw: 6, shade: () => gl([[992, 1072], [1030, 1072]], .9, 3) });
  shape(rr(880, 868, 64, 26, 6), { fill: '#e7e3d8', lw: 5 });   // fill-valve locknut under the tank
}
// חללים: קו עבה לכולם קודם, ואז מילוי (כך החיבורים בין החללים לא נראים)
function cavities(s, t) {
  const tankY = lerp(800, 385, s.tank);
  const wave = (x0, x1, y, a) => { const p = []; for (let x = x0; x <= x1; x += 20) p.push([x, y + Math.sin(x * .05 + q12(t) * 8) * a]); return p; };
  const list = [rect(590, 255, 360, 545), PASS, BOWL, TRAP, SEW];
  for (const pts of list) shape(pts, { fill: null, lw: 13, boil: 0 });
  // מיכל
  fillOnly(rect(590, 255, 360, 545), C.cav, { boil: 0, shade: () => {
    fillOnly(rect(590, 255, 360, 40), C.cavS, { boil: 0 });
    if (s.tank > .005) { fillOnly([...wave(580, 960, tankY, 4), [960, 820], [580, 820]], C.water, { boil: 0 }); fillOnly(rect(880, tankY, 80, 600), C.waterS, { boil: .2 }); stroke(wave(590, 950, tankY, 4), 6, { line: C.foam, boil: .3 }); } } });
  // מעבר מהמיכל לקערה
  fillOnly(PASS, C.cav, { boil: 0, shade: () => streams(s, t) });
  // קערה
  fillOnly(BOWL, C.cav, { boil: 0, shade: () => {
    fillOnly(rect(100, 840, 600, 40), C.cavS, { boil: 0 });
    if (s.bowl < 1320) { const a = s.siphon ? 5 : 3; fillOnly([...wave(100, 700, s.bowl, a), [700, 1400], [100, 1400]], C.water, { boil: 0 });
      fillOnly(rect(100, s.bowl + 60, 600, 400), C.waterS, { boil: .2 }); stroke(wave(100, 700, s.bowl, a), 6, { line: C.foam, boil: .3 }); }
    streams(s, t); } });
  // עיקול (סיפון)
  fillOnly(TRAP, C.cav, { boil: 0, shade: () => {
    const top = s.full || (s.siphon && s.down === 0 && s.prime >= 1) ? 900 : s.bowl;
    if (top < 1340) { fillOnly(rect(300, top, CREST_X - 300, 600), C.water, { boil: 0 }); if (!s.full) stroke(wave(300, CREST_X, top, 3), 6, { line: C.foam, boil: .3 }); }
    if (s.prime > 0 && s.down < 1) { const y0 = s.full ? 980 : lerp(980, 1540, s.down), y1 = lerp(1000, 1540, s.prime);
      if (s.full || s.down > 0) fillOnly(rect(CREST_X, y0, 200, 1540 - y0), C.water, { boil: 0 });
      else fillOnly(rect(CREST_X, 980, 200, y1 - 980), C.water, { boil: 0 }); }
    if (s.down > 0 && s.down < 1) for (let k = 0; k < 6; k++) { const ph = (k / 6 + q12(t) * 1.4) % 1, [x, y] = TP.at(.42 + ph * .12); shape(ell(x + Math.sin(k * 3) * 14, y, 12, 12, 12), { fill: C.foam, lw: 4 }); }
  } });
  // ביוב
  fillOnly(SEW, C.sewer, { boil: 0, shade: () => {
    fillOnly(band(SEWC.map(([x, y]) => [x + 8, y + 20]), 34), '#3a3027', { boil: .2 });
    if (s.siphon) { const k = s.full ? 1 : Math.max(s.prime, 1 - s.down); fillOnly(band(SEWC.map(([x, y]) => [x + 10 * k, y + 28 * k]), 50 * k), C.water, { boil: .2 }); }
  } });
}
function streams(s, t) {
  // מים נופלים מהמיכל לקערה
  if (s.out > 0) { const w = 64 * s.out; K.tube(spline([[681, 790], [680, 870], [650, 930], [600, Math.max(980, s.bowl)]], false, 8), w, C.water);
    for (let k = 0; k < 8; k++) { const ph = (k / 8 + q12(t) * 1.8) % 1, p = [lerp(681, 600, ph * ph), lerp(800, Math.max(980, s.bowl), ph)]; stroke([[p[0] - 8, p[1] - 22], [p[0] - 4, p[1] + 10]], 5, { line: C.foam, boil: .2 }); }
    for (let k = 0; k < 5; k++) dot(560 + hash(k + Math.floor(t * 12)) * 90, Math.max(980, s.bowl) - hash(k * 3 + Math.floor(t * 12)) * 40, 7, C.foam); }
  // מילוי עדין של הקערה מהשפה אחרי השאיבה
  if (s.trickle > 0) { K.tube([[664, 900], [640, 960], [620, s.bowl]], 14 * s.trickle, C.water); }
}
function mechanism(s, t) {
  const tankY = lerp(800, 385, s.tank);
  // overflow tube (left) and flush-valve seat, with the refill tube clipped on top
  shape(rr(598, 352, 30, 436, 6), { fill: '#eef0e8', lw: 6, shade: () => { fillOnly(rect(616, 352, 12, 436), '#cfd3c8', { boil: .2 }); gl([[604, 366], [604, 770]], .8, 3); } });
  shape(rr(592, 344, 42, 14, 5), { fill: '#e2e5db', lw: 5 });
  stroke(spline([[884, 316], [870, 270], [760, 262], [660, 266], [622, 300], [618, 346]], false, 8), 7, { line: '#2c3136' });
  shape(rr(612, 780, 128, 16, 6), { fill: '#e2e5db', lw: 5 });
  for (const x of [610, 720]) shape(rr(x, 868, 32, 26, 5), { fill: '#e2e5db', lw: 5 });        // spud nut lugs under the tank
  // tank bolts: head and washer inside, shank through the ceramic, nut underneath
  for (const x of [770, 850]) { stroke([[x, 790], [x, 904]], 9, { line: C.chromeS }); shape(rr(x - 15, 776, 30, 14, 5), { fill: C.chrome, lw: 5 }); shape(rr(x - 19, 789, 38, 7, 3), { fill: '#2c3136', lw: 3 });
    shape(rr(x - 15, 892, 30, 16, 4), { fill: C.chrome, lw: 5 }); }
  // fill valve: ribbed tower on a threaded shank, cap on top
  shape(rr(886, 360, 40, 400, 10), { fill: C.plast, lw: 6, shade: () => { fillOnly(rect(912, 360, 14, 400), C.plastS, { boil: .2 }); for (let y = 400; y < 740; y += 34) stroke([[888, y], [924, y]], 3, { line: C.plastS, boil: 0 }); gl([[894, 372], [894, 740]], .6, 3); } });
  shape(rr(874, 740, 64, 62, 10), { fill: C.plast, lw: 6, shade: () => fillOnly(rect(918, 740, 20, 62), C.plastS, { boil: 0 }) });
  shape(rr(896, 800, 20, 72, 4), { fill: '#c6ccd2', lw: 5, shade: () => { for (let y = 808; y < 868; y += 9) stroke([[898, y], [914, y + 4]], 2, { line: '#8b96a2', boil: 0 }); } });
  shape(rr(876, 306, 60, 56, 14), { fill: '#7d8a96', lw: 7, shade: () => { fillOnly(rect(876, 340, 60, 22), '#5d6974', { boil: 0 }); gl([[884, 314], [926, 314]], .7, 3); } });
  const by = Math.min(tankY - 10, 330 + 170 * Math.sin(1.15)), bx = 895 - Math.sqrt(Math.max(0, 190 * 190 - (by - 330) ** 2));
  stroke([[895, 330], [bx, by]], 10, { line: '#9a7420' }); stroke([[895, 330], [bx, by]], 4, { line: C.brass, boil: .1 });
  shape(ell(bx, by, 38, 34, 24), { fill: C.float, lw: 7, shade: () => { fillOnly(ell(bx + 12, by + 8, 26, 26, 16), '#cfd6dd', { boil: .2 }); stroke(K.arc(bx, by, 38, 8, 0, Math.PI, 14), 3, { line: '#a9b3bc', boil: 0 }); fillOnly(ell(bx - 14, by - 14, 9, 6, 10), '#ffffff', { boil: 0 }); } });
  shape(ell(895, 330, 9, 9, 10), { fill: C.brass, lw: 4 });
  // כשהמצוף למטה: הברז פתוח ומים נכנסים
  const open = s.tank < .985 && ((t > AT.c2 && t < AT.c3 + .1) || t > REF0);
  if (open) { const sp = [[878, 350], [866, 372], [862, (350 + tankY) / 2], [866, tankY]];
    K.tube(spline(sp, false, 6), 12, C.water); for (let k = 0; k < 4; k++) { const ph = (q12(t) * 2 + k / 4) % 1; dot(lerp(866, 862, ph), lerp(360, tankY, ph), 4, C.foam); }
    for (let k = 0; k < 3; k++) dot(850 + k * 14 + hash(k + Math.floor(t * 12)) * 8, tankY - 6 - hash(k * 2 + Math.floor(t * 12)) * 14, 5, C.foam); }
  // ידית: כפתור → מנוף → שרשרת → פקק
  const la = .28 * (s.flap / 1.1);
  push(); translate(722, 300); rotate(la); shape(rr(-96, -8, 160, 16, 6), { fill: C.chromeS, lw: 6 }); pop(); dot(722, 300, 7);
  stroke([[745, 242], [745, 292 + la * 60]], 8, { line: C.chromeS });
  const le = [722 - 92 * Math.cos(la), 300 - 92 * Math.sin(la)];
  const hx = 728, hy = 798, fa = s.flap, fe = [hx - 86 * Math.cos(fa), hy - 86 * Math.sin(fa)];
  const ch = []; for (let k = 0; k <= 12; k++) { const u = k / 12; ch.push([lerp(le[0], fe[0], u) + Math.sin(u * Math.PI) * (1 - s.flap / 1.1) * 16, lerp(le[1], fe[1], u)]); }
  stroke(ch, 3, { line: '#5d6772', boil: .2 }); ch.forEach(([x, y], k) => shape(ell(x, y, k % 2 ? 4 : 7, k % 2 ? 7 : 4, 8), { fill: null, lw: 3, boil: 0 }));
  push(); translate(hx, hy); rotate(fa); shape(rr(-96, -16, 102, 24, 10), { fill: C.rubber, lw: 6, shade: () => { fillOnly(rect(-96, 0, 102, 8), '#94262a', { boil: 0 }); gl([[-86, -10], [-20, -10]], .6, 3); } });
  shape(ell(-48, 8, 30, 10, 14), { fill: '#a92c30', lw: 4 }); pop();
  shape(rr(hx - 6, hy - 22, 22, 26, 5), { fill: '#e2e5db', lw: 4 }); dot(hx + 4, hy - 8, 5);
  // rim jets: the row of holes under the rim that rinse the bowl
  for (let x = 180; x < 560; x += 46) shape(ell(x, 870, 9, 5, 10), { fill: '#5d6772', lw: 3 });
  // זרימה בסיפון: חלקיקים שרצים מהקערה אל הביוב
  if (s.full || (s.prime > 0 && s.down === 0)) { const lim = s.full ? 1 : s.prime;
    for (let k = 0; k < 26; k++) { const u = (k / 26 + t * .55) % 1; if (u > .5 + lim * .5) continue; const [x, y] = TP.at(u); stroke([[x - 9, y - 4], [x + 9, y + 4]], 6, { line: C.foam, boil: .2 }); }
    for (let k = 0; k < 14; k++) { const u = (k / 14 + t * .4) % 1, [x, y] = SP.at(u); dot(x + 6, y + 26, 6, C.foam); }
    // מערבולת בקערה
    if (s.bowl < 1240) for (let k = 0; k < 6; k++) { const a = t * 5 + k * TAU / 6, r = 60 + k * 18; stroke(K.arc(380, s.bowl + 60, r, r * .25, a, a + 1.2, 10), 5, { line: C.foam, boil: .3 }); } }
}
function gasCloud(s, t) {
  if (s.gas <= 0) return;
  for (let k = 0; k < 18; k++) { const u = s.gasT * .3 - k * .055; if (u < 0) continue;
    const [x0, y0] = GASP.at(Math.min(u, .999)), over = Math.max(0, u - 1), x = x0 + (hash(k * 5.1) - .3) * 120 * Math.min(1, over * 3), y = y0 - (hash(k * 2.3) * 260) * Math.min(1, over * 3), r = (22 + 26 * Math.min(u, 1.2) + hash(k) * 10) * s.gas, ox = Math.sin(t * 2 + k) * 14;
    const pts = []; for (let j = 0; j < 10; j++) { const a = j / 10 * TAU, rr_ = r * (1 + .22 * Math.sin(j * 2.7 + k)); pts.push([x + ox + Math.cos(a) * rr_, y + Math.sin(a) * rr_ * .85]); }
    const pts2 = []; for (let j = 0; j < 16; j++) { const a = j / 16 * TAU, rr_ = r * (1 + .16 * Math.abs(Math.sin(j * 1.57 + k))); pts2.push([x + ox + Math.cos(a) * rr_, y + Math.sin(a) * rr_ * .8]); }
    shape(spline(pts2, true, 4), { fill: C.gas, lw: 4, alpha: .72, shade: () => { fillOnly(ell(x + ox + r * .25, y + r * .25, r * .7, r * .45, 14), C.gasS, { boil: .2, alpha: .8 }); fillOnly(ell(x + ox - r * .35, y - r * .35, r * .28, r * .16, 10), '#f4ffc8', { boil: 0, alpha: .8 }); } }); }
  // אדים ירוקים מסביב לדמויות
  if (s.gasT > 2.8) for (let k = 0; k < 5; k++) K.heatWave(40 + k * 50, 1460 - (k % 2) * 60, 180, t + k, { col: C.gasS, amp: 8 });
}
function inside(t) {
  const s = state(t);
  backdrop(); supply();
  toiletBody(t);
  cavities(s, t);
  mechanism(s, t);
  lid(t, s.press);
  seat();
  gasCloud(s, t);
  return s;
}

// ───────── מצלמה ─────────
const WIDE = [560, 900, .88];
const SH = [...K.introShots([610, 975, .95], [500, 1010, 1.12], [760, 1330]),
  [PT.sw, WIDE, [540, 950, .96]],
  [AT.c2 + .1, [700, 494, 1.35], [700, 490, 1.4]],
  [AT.g2 - .1, [740, 64, 1.4], [740, 60, 1.45]],
  [AT.c3 - .02, [500, 700, 1.2], [500, 705, 1.25]],
  [AT.c4, [480, 1080, 1.05], [480, 1075, 1.1]],
  [AT.c5 + 3.2, WIDE, [540, 980, .96]],
  [AT.g4 - .3, [300, 1250, 1.6], [300, 1250, 1.64]],
  [AT.c6, [480, 1080, 1.05], [470, 1090, 1.09]],
  [AT.g5 - .05, [230, 1260, 1.9], [230, 1260, 1.94]],
  [AT.c7 - .8, [460, 1080, 1.05], [460, 1090, 1.1]]];
K.shake(AT.g5 + .05, .45, 16);

// דמויות: על המכסה, על המושב, על הרצפה
function cast(t) {
  if (t < AT.g2 - .1) return { c: [450, 836, .36, 1], g: [540, 836, .36, -1] };
  if (t < AT.c3 - .02) return { c: [612, 196, .36, 1], g: [806, 196, .36, -1] };
  if (t < AT.c4) return { c: [220, 836, .36, 1], g: [340, 836, .38, 1] };
  return { c: [170, 1500, .42, 1], g: [280, 1500, .42, 1] };
}

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    bathroom(t);
    K.CUBE(325, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(495, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    K.portalAt(TX + 120, FL - 230, t, 105);
  } else {
    const s = inside(t), { c, g } = cast(t);
    const jump = t >= PRESS - .25 && t < PRESS + .15 ? Math.sin(seg(t, PRESS - .25, PRESS + .15) * Math.PI) * 40 : 0;
    const gasHit = s.gas > 0 && s.gasT > 2.9;
    let gm = K.talking('GUY', t) ? 'curious' : 'neutral';
    if (t >= AT.c3 && t < AT.c3 + 1.6) gm = 'surprised';
    if (t >= AT.g4 && t < AT.c6) gm = 'proud';
    if (gasHit || (t >= AT.g5 - .1 && t < AT.c7)) gm = 'panic';
    if (t >= AT.c7) gm = 'calm';
    const look = t < AT.c3 ? [-.6, .7] : t < AT.c4 ? [.8, .5] : [.8, -.3];
    K.CUBE(c[0], c[1], c[2], c[3], t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, press: t >= DRY0 - .2 && t < DRY0 + .15 ? 1 : 0, look: t >= AT.c7 ? [.9, -.1] : [.6, -.4] });
    K.GUY(g[0], g[1] - jump, g[2], g[3], t, { mood: gm, look: gm === 'panic' ? [.3, -.2] : look, sq: jump ? -.03 : t >= PRESS - .3 && t < PRESS - .2 ? .06 : undefined });
  }
  pop();
}
K.run(render, [
  { t: .4, type: 'drip', v: .3 }, { t: 2.6, type: 'drip', v: .25 },
  { t: AT.c2 + .3, type: 'bubbles', dur: 3.4, rate: 7, v: .22 },
  { t: AT.c2 + 3.8, type: 'tick', v: .6 },
  { t: PRESS + .15, type: 'clack', v: .9 },
  { t: AT.c3 + .1, type: 'splash', v: .6 },
  { t: AT.c3 + .2, type: 'rumble', dur: 3.2, v: .45 },
  { t: SP0 + .3, type: 'whoosh', dur: 1.3, v: .55 },
  { t: SP1, type: 'rumble', dur: BRK - SP1, v: .35 },
  { t: BRK, type: 'bubbles', dur: 1.5, rate: 12, v: .5 },
  { t: REF0, type: 'hiss', dur: 5, v: .1 },
  { t: DRY0, type: 'pop', v: .7 }, { t: DRY0 + .05, type: 'sweep', dur: .5, f0: 900, f1: 200, v: .22 },
  { t: GAS0 + .3, type: 'rumble', dur: 2.6, v: .25 },
  { t: AT.g5, type: 'thump', v: .7 },
  { t: BACK + .2, type: 'drip', v: .4 },
]);
