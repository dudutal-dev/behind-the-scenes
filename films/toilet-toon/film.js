// אסלה: "המים שעומדים באסלה נמצאים שם בשביל הניקיון". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, dot, seg, eo, ei, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { cer: '#f6f4ef', cerS: '#dcd8cf', cav: '#d3cec4', cavS: '#bfb8ac', tile: '#e6dccb', tileS: '#d3c7b2', wallCut: '#cfc4b2', conc: '#a99f92', concS: '#91877a',
  floorT: '#b8bfc4', water: '#7fb6d6', waterS: '#5d97bb', foam: '#e8f6ff', rubber: '#3b3b3e', plast: '#8f979e', plastS: '#757d85', float: '#e3dccb',
  pvc: '#8e969c', pvcS: '#737b81', sewer: '#4d4034', gas: '#a9b84c', gasS: '#8a9a36', chrome: '#c5ccd3', chromeS: '#9aa3ad' };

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
function toiletBody(cut, t) {
  shape(BODY, { fill: C.cer, lw: 8, shade: () => { fillOnly(rect(780, 860, 200, 700), C.cerS, { boil: .3 }); fillOnly(ell(200, 960, 40, 16, 14), '#ffffff', { boil: .2 }); } });
  shape(rr(560, 230, 420, 640, 24), { fill: C.cer, lw: 8, shade: () => { fillOnly(rect(900, 220, 100, 700), C.cerS, { boil: .3 }); if (!cut) fillOnly(rr(600, 280, 40, 120, 14), '#ffffff', { boil: .2 }); } });
}
function lid(t, press) {
  shape(rr(540, 200, 460, 42, 14), { fill: C.cer, lw: 7, shade: () => fillOnly(rect(920, 190, 100, 60), C.cerS, { boil: .3 }) });
  shape(rr(728, 186 + press * 10, 64, 20 - press * 8, 8), { fill: C.chrome, lw: 6 });
}
function seat() { shape(rr(92, 840, 500, 26, 12), { fill: '#fbfaf6', lw: 7, shade: () => fillOnly(rect(92, 856, 500, 14), C.cerS, { boil: .3 }) }); }
function bathroom(t) {
  K.room({ wall: '#e8e2d6', floor: '#b9b2a8', floorS: '#9f978c', tiles: [880, 1500, '#dfe8ea', '#c3cfd3'], base: '#dfe8ea' });
  // חלון ומגבת
  shape(rr(110, 360, 260, 300, 14), { fill: '#f7f4ec', lw: 8, shade: () => { fillOnly(rect(130, 380, 220, 260), '#bfe3f2', { boil: .2 }); fillOnly(ell(300, 430, 40, 30, 16), '#ffffff', { boil: .3 }); } });
  stroke([[240, 372], [240, 650]], 7); stroke([[122, 510], [358, 510]], 7);
  stroke([[90, 790], [370, 790]], 8, { line: C.chromeS });
  shape([[130, 790], [330, 790], [320, 1010], [140, 1010]], { fill: '#4f9a94', lw: 7, shade: () => { for (let k = 0; k < 3; k++) stroke([[150, 960 - k * 14], [310, 960 - k * 14]], 4, { line: '#3d7d78' }); } });
  // האסלה עצמה, מבחוץ
  push(); translate(459.5, 735); scale(.55);
  toiletBody(false, t); seat(); lid(t, 0);
  // מכסה מורם, נשען על המיכל
  shape([[540, 860], [574, 860], [548, 420], [516, 430]], { fill: '#fbfaf6', lw: 7 });
  pop();
  // שטיחון
  shape(rr(560, 1572, 300, 40, 18), { fill: '#7fa3b5', lw: 6 });
}

// ───────── בתוך האסלה ─────────
function backdrop() {
  K.screenRect(C.tile);
  for (let y = -400; y < FY; y += 120) stroke([[-800, y], [2000, y]], 3, { line: C.tileS, boil: .3 });
  for (let x = -760; x < 2000; x += 120) stroke([[x, -400], [x, FY]], 3, { line: C.tileS, boil: .3 });
  // הקיר שמאחורי האסלה, בחתך
  shape(rect(1000, -400, 900, FY + 400), { fill: C.wallCut, lw: 8, shade: () => { for (let k = -10; k < 30; k++) stroke([[1000 + k * 60, -400], [1000 + k * 60 - 300, 1600]], 3, { line: '#bdb19c' }); } });
  // רצפה ומתחתיה בטון
  fillOnly(rect(-800, FY, 2800, 1200), C.conc, { boil: 0 });
  for (let k = 0; k < 60; k++) dot(-700 + hash(k) * 2500, FY + 60 + hash(k * 3.7) * 700, 4 + hash(k * 1.3) * 5, C.concS);
  shape(rect(-800, FY - 4, 2800, 26), { fill: C.floorT, lw: 7 });
  shape(SEWO, { fill: C.pvc, lw: 8, shade: () => fillOnly(band(SEWC.map(([x, y]) => [x + 10, y + 10]), 40), C.pvcS, { boil: .3 }) });
}
function supply() {
  K.tube(spline([[912, 870], [912, 990], [950, 1120], [1000, 1150]], false, 8), 16, C.chrome, '#eef2f5');
  shape(rr(990, 1120, 50, 60, 10), { fill: C.chrome, lw: 6 }); shape(rr(1006, 1092, 18, 30, 4), { fill: C.chromeS, lw: 5 });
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
  // שסתום המילוי וזרוע המצוף
  shape(rect(894, 345, 24, 460), { fill: C.plast, lw: 6, shade: () => fillOnly(rect(910, 345, 10, 460), C.plastS, { boil: .3 }) });
  shape(rr(878, 308, 56, 54, 12), { fill: C.plast, lw: 7 });
  const by = Math.min(tankY - 10, 330 + 170 * Math.sin(1.15)), bx = 895 - Math.sqrt(Math.max(0, 190 * 190 - (by - 330) ** 2));
  stroke([[895, 330], [bx, by]], 9, { line: C.plastS }); stroke([[895, 330], [bx, by]], 4, { line: '#aab2b9', boil: .2 });
  shape(ell(bx, by, 38, 34, 22), { fill: C.float, lw: 7, shade: () => fillOnly(ell(bx + 14, by + 8, 26, 30, 16), '#cfc6b2', { boil: .3 }) });
  dot(895, 330, 7);
  // כשהמצוף למטה: הברז פתוח ומים נכנסים
  const open = s.tank < .985 && ((t > AT.c2 && t < AT.c3 + .1) || t > REF0);
  if (open) { const sp = [[878, 350], [866, 372], [862, (350 + tankY) / 2], [866, tankY]];
    K.tube(spline(sp, false, 6), 12, C.water); for (let k = 0; k < 4; k++) { const ph = (q12(t) * 2 + k / 4) % 1; dot(lerp(866, 862, ph), lerp(360, tankY, ph), 4, C.foam); }
    for (let k = 0; k < 3; k++) dot(850 + k * 14 + hash(k + Math.floor(t * 12)) * 8, tankY - 6 - hash(k * 2 + Math.floor(t * 12)) * 14, 5, C.foam); }
  // ידית: כפתור → מנוף → שרשרת → פקק
  const la = .28 * (s.flap / 1.1);
  push(); translate(722, 300); rotate(la); shape(rr(-96, -8, 160, 16, 6), { fill: C.chromeS, lw: 6 }); pop(); dot(722, 300, 7);
  stroke([[760, 242], [760, 292 + la * 60]], 8, { line: C.chromeS });
  const le = [722 - 92 * Math.cos(la), 300 - 92 * Math.sin(la)];
  const hx = 728, hy = 798, fa = s.flap, fe = [hx - 86 * Math.cos(fa), hy - 86 * Math.sin(fa)];
  const ch = []; for (let k = 0; k <= 12; k++) { const u = k / 12; ch.push([lerp(le[0], fe[0], u) + Math.sin(u * Math.PI) * (1 - s.flap / 1.1) * 16, lerp(le[1], fe[1], u)]); }
  stroke(ch, 4, { line: '#6b7178', boil: .3 });
  push(); translate(hx, hy); rotate(fa); shape(rr(-92, -14, 96, 22, 8), { fill: C.rubber, lw: 6 }); pop();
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
    shape(spline(pts, true, 4), { fill: C.gas, lw: 5, alpha: .9, shade: () => fillOnly(ell(x + ox + r * .3, y + r * .2, r * .6, r * .5, 12), C.gasS, { boil: .3 }) }); }
  // אדים ירוקים מסביב לדמויות
  if (s.gasT > 2.8) for (let k = 0; k < 5; k++) K.heatWave(40 + k * 50, 1460 - (k % 2) * 60, 180, t + k, { col: C.gasS, amp: 8 });
}
function inside(t) {
  const s = state(t);
  backdrop(); supply();
  toiletBody(true, t);
  cavities(s, t);
  mechanism(s, t);
  lid(t, s.press);
  seat();
  gasCloud(s, t);
  return s;
}

// ───────── מצלמה ─────────
const WIDE = [560, 900, .88];
const SH = [...K.introShots([560, 1120, 1.02], [480, 1190, 1.38], [767, 1367]),
  [PT.sw, WIDE, [540, 950, .96]],
  [AT.c2 + .1, [770, 470, 1.5], [770, 465, 1.56]],
  [AT.g2 - .1, [740, 260, 2.1], [740, 255, 2.16]],
  [AT.c3 - .02, [470, 900, 1.22], [470, 905, 1.28]],
  [AT.c4, [440, 1200, 1.18], [440, 1195, 1.24]],
  [AT.c5 + 3.2, WIDE, [540, 980, .96]],
  [AT.g4 - .3, [300, 1250, 1.6], [300, 1250, 1.64]],
  [AT.c6, [440, 1200, 1.18], [430, 1210, 1.22]],
  [AT.g5 - .05, [180, 1350, 2.3], [180, 1350, 2.34]],
  [AT.c7 - .8, [420, 1160, 1.12], [420, 1170, 1.18]]];
K.shake(AT.g5 + .05, .45, 16);

// דמויות: על המכסה, על המושב, על הרצפה
function cast(t) {
  if (t < AT.c3 - .02) return { c: [612, 200, .36, 1], g: [806, 200, .36, -1] };
  if (t < AT.c4) return { c: [160, 840, .36, 1], g: [282, 840, .38, 1] };
  return { c: [62, 1500, .42, 1], g: [176, 1500, .42, 1] };
}

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    bathroom(t);
    K.CUBE(190, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(410, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    K.portalAt(767, 1367, t, 115);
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
