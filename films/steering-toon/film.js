// היגוי: "ההגה מחובר ישר לגלגלים". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, dot, seg, eo, eio, lerp, clamp, TAU, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { car: '#f0772a', carS: '#c95a16', carT: '#ffa86a', glass: '#25465e', glassH: '#9cc6e0', tyre: '#1f1e21', tyreS: '#141315', tread: '#3a393e', rim: '#c5cad0', rimS: '#959ca4',
  trim: '#2c2c2f', asphalt: '#3a3d45', asphaltS: '#2d3037', line: '#f2efe6', sky: ['#3f93db', '#5aa6e3', '#79b9ea', '#9fcdf0'], walk: '#c9c2b4', walkS: '#a59d8e',
  steel: '#c3ccd6', steelS: '#8f9aa6', steelH: '#f2f6fa', alu: '#d5dbe2', aluS: '#a3adb8', iron: '#55606d', ironS: '#3f4853', boot: '#232327', bootH: '#4a4a52',
  gear: '#e2b23c', gearS: '#b8862a', rack: '#d8dee5', rackS: '#9ea8b4', arm: '#6d7884', armS: '#515a65', block: '#7c8a99', blockS: '#5e6b79', cover: '#d43a2f', coverS: '#a82a22',
  frame: '#2f3a48', frameS: '#222b36', disc: '#9aa3ad', caliper: '#e23b2e', hot: '#ff5a3c', ok: '#35c46a' };
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }
const bolt = (x, y, r = 8) => shape(ell(x, y, r, r, 10), { fill: C.steel, lw: 3, shade: () => fillOnly(ell(x + r * .3, y + r * .3, r * .7, r * .7, 8), C.steelS, { boil: .1 }) });

// ───────── גלגל במבט מהצד, ישר או מסובב (בפרספקטיבה) ─────────
function rimFace(x, y, r, cs) {      // cs = כיווץ אופקי של הפנים (cos של זווית הסיבוב)
  shape(ell(x, y, r * cs, r, 48), { fill: C.tyre, lw: 7, shade: () => fillOnly(ell(x + r * .2 * cs, y + r * .2, r * .85 * cs, r * .85, 30), C.tyreS, { boil: .3 }) });
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; stroke([[x + Math.cos(a) * r * .9 * cs, y + Math.sin(a) * r * .9], [x + Math.cos(a) * r * .99 * cs, y + Math.sin(a) * r * .99]], 3, { line: '#3a393d', boil: .2 }); }
  shape(ell(x, y, r * .66 * cs, r * .66, 36), { fill: '#3b3c40', lw: 5 });
  shape(ell(x, y, r * .6 * cs, r * .6, 36), { fill: C.rim, lw: 5, shade: () => fillOnly(ell(x + r * .22 * cs, y + r * .2, r * .5 * cs, r * .5, 24), C.rimS, { boil: .3 }) });
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2, b = a + .62; shape([[x + Math.cos(a) * r * .2 * cs, y + Math.sin(a) * r * .2], [x + Math.cos(a) * r * .56 * cs, y + Math.sin(a) * r * .56], [x + Math.cos(b) * r * .56 * cs, y + Math.sin(b) * r * .56], [x + Math.cos(b) * r * .2 * cs, y + Math.sin(b) * r * .2]], { fill: '#2a2b2f', lw: 4 }); }
  shape(ell(x, y, r * .18 * cs, r * .18, 18), { fill: C.rimS, lw: 5 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; dot(x + Math.cos(a) * r * .1 * cs, y + Math.sin(a) * r * .1, 3.5, INK); }
  stroke(K.arc(x, y, r * .54 * cs, r * .54, -2.4, -1.6, 8), 5, { line: '#ffffff', boil: .2 });
}
function wheelSide(x, y, r, phi = 0) {
  if (Math.abs(phi) < .02) return rimFace(x, y, r, 1);
  const cs = Math.cos(phi), dx = r * .62 * Math.sin(phi), sg = Math.sign(dx);
  // הצמיג כגליל: הדופן האחורית, פס הסוליה ביניהן, ואז הפנים
  shape(ell(x + dx, y, r * cs, r, 40), { fill: C.tyreS, lw: 7 });
  const band = []; for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 + i / 24 * Math.PI; band.push([x + sg * Math.cos(a) * r * cs, y + Math.sin(a) * r]); }
  for (let i = 24; i >= 0; i--) { const a = -Math.PI / 2 + i / 24 * Math.PI; band.push([x + dx + sg * Math.cos(a) * r * cs, y + Math.sin(a) * r]); }
  shape(band, { fill: C.tyre, lw: 7, shade: () => {
    for (let i = 1; i < 16; i++) { const a = -Math.PI / 2 + i / 16 * Math.PI, yy = y + Math.sin(a) * r, x0 = x + sg * Math.cos(a) * r * cs;
      fillOnly([[x0, yy - 5], [x0 + dx * .45, yy - 9], [x0 + dx, yy - 5], [x0 + dx, yy + 3], [x0 + dx * .45, yy - 1], [x0, yy + 3]], C.tread, { boil: .1 }); }
    stroke([[x + dx * .5, y - r], [x + dx * .5, y + r]], 3, { line: '#101012' }); } });
  rimFace(x, y, r, cs);
}

// ───────── הרכב בפתיחה (כ-1780 אורך, כ-630 גובה ביחס לבחור) ─────────
const CAR = { wf: 560, wr: -560, wy: -128, wR: 128 };
function car(cx, gy, steer, dir = 1) {
  push(); translate(cx, gy); scale(dir, 1);
  const top = K.spline([[-880, -112], [-892, -250], [-874, -360], [-824, -404], [-480, -424], [-336, -436], [-200, -592], [-20, -626], [262, -620], [424, -560], [566, -424], [800, -398], [872, -352], [892, -240], [884, -112]], false, 6);
  const arch = x => { const p = []; for (let i = 0; i <= 18; i++) { const a = lerp(0, -Math.PI, i / 18); p.push([x + Math.cos(a) * 152, -112 + Math.sin(a) * 150]); } return p; };
  // תוך הקשתות: חושך
  for (const x of [CAR.wf, CAR.wr]) fillOnly(ell(x, -120, 150, 146, 24), '#121216', { boil: 0 });
  shape([...top, [712, -112], ...arch(CAR.wf), [-408, -112], ...arch(CAR.wr), [-880, -112]], { fill: C.car, lw: 7, shade: () => {
    fillOnly(rect(-950, -250, 1900, 160), C.carS, { boil: .2 });
    fillOnly(K.spline([[-860, -392], [-480, -408], [566, -410], [800, -388], [566, -398], [-480, -396]], true, 4), C.carT, { boil: .2 });
    stroke([[-860, -300], [870, -300]], 4, { line: C.carS });
    fillOnly(rect(-408, -150, 816, 40), C.trim, { boil: .2 });
    fillOnly(rect(-950, -200, 120, 100), C.trim, { boil: .2 }); fillOnly(rect(800, -205, 120, 100), C.trim, { boil: .2 });
  } });
  shape([[-366, -438], [-218, -578], [-20, -610], [250, -606], [404, -552], [524, -440]], { fill: C.glass, lw: 7, shade: () => {
    // ההגה נראה דרך החלון הקדמי, מסובב כמו הגלגלים
    push(); translate(330, -470); rotate(-.35);
    shape(ell(0, 0, 26, 74, 24), { fill: null, lw: 12, line: '#121318' }); stroke([[0, -74], [0, 74]], 7, { line: '#121318' }); pop();
    stroke([[330, -470], [430, -430]], 12, { line: '#121318' });
    fillOnly([[-100, -620], [-40, -620], [-200, -430], [-260, -430]], C.glassH, { boil: .2 }); fillOnly([[300, -620], [330, -620], [190, -430], [160, -430]], C.glassH, { boil: .2 });
    fillOnly(rect(70, -640, 36, 220), C.trim, { boil: .2 }); fillOnly([[-366, -438], [-330, -438], [-196, -578], [-218, -578]], C.trim, { boil: .2 }); } });
  stroke([[-366, -438], [-20, -440], [524, -440]], 5, { line: '#c9ced4' });
  for (const [x, x2] of [[-370, -370], [88, 88], [530, 540]]) stroke([[x, -440], [x2, -132]], 4, { line: C.carS });
  for (const x of [-260, 200]) shape(rr(x, -386, 80, 20, 9), { fill: '#d9dde2', lw: 4 });
  shape(rr(-900, -372, 40, 90, 12), { fill: '#d8262a', lw: 6, shade: () => fillOnly(rect(-900, -372, 40, 26), '#ff8a70', { boil: .2 }) });
  shape([[800, -386], [878, -352], [888, -310], [796, -326]], { fill: '#fff6d8', lw: 6, shade: () => fillOnly(ell(850, -336, 18, 12, 12), '#ffffff', { boil: .2 }) });
  shape(rr(844, -250, 44, 70, 10), { fill: '#202124', lw: 5 });
  shape([[528, -470], [592, -484], [598, -430], [540, -430]], { fill: C.car, lw: 6, shade: () => fillOnly(rect(528, -446, 80, 20), C.carS, { boil: .2 }) });
  pop();
  wheelSide(cx + dir * CAR.wr, gy + CAR.wy, CAR.wR); wheelSide(cx + dir * CAR.wf, gy + CAR.wy, CAR.wR, steer);
  push(); translate(cx, gy); scale(dir, 1);
  for (const x of [CAR.wf, CAR.wr]) stroke(K.arc(x, -112, 152, 150, -.05, -Math.PI + .05, 18), 10, { line: '#22232a', boil: .2 });
  pop();
}

// ───────── פתיחה: חניון של סופרמרקט ─────────
const CX = 540, GY = 1560;
function parking(t) {
  K.bands(C.sky, -900, 900);
  for (const [x, r] of [[-300, 150], [-120, 190], [1300, 170], [1480, 140]]) { shape(K.curls(x, 860, r, 9, 16), { fill: '#3f9a4a', lw: 6, shade: () => fillOnly(ell(x + r * .3, 900, r * .8, r * .6, 20), '#2c7a37', { boil: .2 }) }); }
  // בניין הסופר ברקע
  shape(rect(-260, 640, 1600, 520), { fill: '#e9dcc2', lw: 6, shade: () => { fillOnly(rect(-260, 1080, 1600, 80), '#cdbd9e', { boil: .2 });
    for (let x = -200; x < 1300; x += 170) { fillOnly(rect(x, 820, 130, 220), '#4f87b8', { boil: .1 }); fillOnly([[x, 820], [x + 50, 820], [x, 900]], '#bfe0f7', { boil: .1 }); } } });
  shape(rect(-300, 600, 1680, 70), { fill: '#d6403a', lw: 6, shade: () => fillOnly(rect(-300, 645, 1680, 25), '#b0302b', { boil: .1 }) });
  for (let x = -260; x < 1380; x += 80) stroke([[x, 670], [x + 40, 720]], 0);
  // עמוד תאורה
  shape(rect(1250, 700, 22, 700), { fill: '#4a5562', lw: 5 }); shape(rr(1180, 680, 110, 30, 12), { fill: '#3d4752', lw: 5 }); fillOnly(rect(1196, 708, 80, 8), '#fff6c8', { boil: 0 });
  // אספלט עם קווי חניה בפרספקטיבה
  shape(rect(-900, 1160, 3000, 1400), { fill: C.asphalt, lw: 6, shade: () => { fillOnly(rect(-900, 1160, 3000, 60), C.asphaltS, { boil: .1 });
    for (let x = -800; x < 2200; x += 620) { fillOnly([[x, 1230], [x + 16, 1230], [x - 30, 1720], [x - 60, 1720]], C.line, { boil: .1 }); }
    for (let i = 0; i < 40; i++) { const x = -800 + (i * 137) % 2600, y = 1240 + (i * 59) % 420; fillOnly(ell(x, y, 10, 4, 8), C.asphaltS, { boil: .1 }); } } });
  shape(rect(-900, 1730, 3000, 600), { fill: C.walk, lw: 6, shade: () => { fillOnly(rect(-900, 1730, 3000, 28), '#ddd6c8', { boil: .1 }); for (let x = -900; x < 2100; x += 180) stroke([[x, 1758], [x - 60, 2400]], 3, { line: C.walkS }); } });
}

// ───────── מצב ההיגוי לאורך הזמן ─────────
// מבט מלמעלה: החזית למעלה. ציר הסיבוב (קינגפין) של כל גלגל, זרועות היגוי נוטות פנימה ואחורה (אקרמן)
const KP = [[150, 900], [930, 900]], ARM = 110, BETA = .30, TIE = 150, RP = 7.0, RY = 900 + ARM * Math.cos(BETA);
function armEnd(side, rho) { const sx = side ? -1 : 1, vx = sx * ARM * Math.sin(BETA), vy = ARM * Math.cos(BETA), c = Math.cos(rho), s = Math.sin(rho);
  return [KP[side][0] + vx * c - vy * s, KP[side][1] + vx * s + vy * c]; }
const RACK0 = [armEnd(0, 0)[0] + TIE, armEnd(1, 0)[0] - TIE];
function solve(side, d) {      // הזווית שבה המוט מחבר בדיוק את קצה הזרוע לקצה המסילה
  const re = [RACK0[side] + d, RY], f = r => { const a = armEnd(side, r); return Math.hypot(a[0] - re[0], a[1] - re[1]) - TIE; };
  let lo = -.9, hi = .9, flo = f(lo);
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, fm = f(m); if ((fm > 0) === (flo > 0)) { lo = m; flo = fm; } else hi = m; }
  return (lo + hi) / 2;
}
// סיבובי הגה (בסיבובים שלמים) במצב הרגיל
const KF = [[0, 0], [AT.c2 + 1, 0], [AT.c2 + 3, 1.0], [AT.c2 + 4.3, 1.0], [AT.g2 + .3, -.4], [AT.c3 + .8, -.4], [AT.c3 + 3.3, 1.15], [AT.c3 + 6.3, -1.15], [AT.c4 - .2, -.2],
  [AT.c4 + .3, 0], [AT.c4 + 2.0, 1.2], [AT.g3 - .2, 1.2], [AT.g3 + .7, 0], [AT.c6 + 3.2, 0], [AT.c6 + 5.2, 1.1], [END.c6 + .6, 1.1], [END.c6 + 2.2, 0], [999, 0]];
function swNormal(t) { let i = 0; while (KF[i + 1][0] <= t) i++; const [t0, a] = KF[i], [t1, b] = KF[i + 1]; return lerp(a, b, eio(seg(t, t0, t1))); }
const DIR0 = AT.g3 + .7, DIR1 = AT.c6 - .2, HW = AT.c5 + 3.4;      // חיבור ישיר; כביש מהיר מ-HW
const tremor = t => .012 * Math.sin(t * 7.3) + .007 * Math.sin(t * 12.9 + 1);
const FPS = 24, NT = Math.ceil(K.DUR * FPS) + 2, S = [];
{ let lat = 0, prev = 0;
  for (let i = 0; i < NT; i++) {
    const t = i / FPS, direct = t >= DIR0 && t < DIR1, park = direct && t < HW, road = t >= HW - .3 && t < AT.c6 + 3.2;
    let sw = swNormal(t), rL, rR, d;
    if (park) sw = .012 * Math.sin(t * 34) * seg(t, AT.c5 + .2, AT.c5 + .6);
    if (road) sw += tremor(t);
    if (direct) { rL = rR = -sw * TAU * .98; d = 0; }
    else { d = RP * sw * TAU; rL = solve(0, d); rR = solve(1, d); }
    const rho = (rL + rR) / 2; lat += (-rho * 2400 - lat * .9) / FPS;
    const force = park ? .96 + .04 * Math.sin(t * 30) : clamp(.12 + Math.abs(sw - prev) * FPS * .25, .12, .4);
    S.push({ sw: sw * TAU, d, rL, rR, direct, park, road, lat, force }); prev = sw;
  } }
const st = t => S[clamp(Math.floor(t * FPS), 0, NT - 1)];
const deg = r => Math.round(Math.abs(r) * 180 / Math.PI);

// ───────── בפנים: מבט מלמעלה על הסרן הקדמי ─────────
function gearPoly(x, y, r, n, a, h = .17) { const p = [], step = TAU / n;
  for (let k = 0; k < n; k++) { const u = a + k * step; for (const [f, rr_] of [[-.5, r * (1 - h)], [-.2, r * (1 + h * .6)], [.2, r * (1 + h * .6)], [.5, r * (1 - h)]]) p.push([x + Math.cos(u + f * step) * rr_, y + Math.sin(u + f * step) * rr_]); }
  return p; }
function underbody() {
  K.bands(['#1c2a3d', '#213249', '#263a54', '#2b4260'], 300, 2000);
  // שלדה: קורות אורך וקורת משנה שעליה מוברגת המסילה
  for (const x of [250, 790]) shape(rr(x, 560, 40, 900, 10), { fill: C.frame, lw: 5, shade: () => fillOnly(rect(x + 26, 560, 14, 900), C.frameS, { boil: .1 }) });
  shape([[230, 1050], [850, 1050], [810, 1120], [270, 1120]], { fill: C.frame, lw: 6, shade: () => { fillOnly(rect(230, 1100, 640, 20), C.frameS, { boil: .1 }); for (let x = 300; x < 800; x += 90) shape(ell(x, 1085, 16, 12, 12), { fill: '#141b24', lw: 3 }); } });
}
function engine() {
  shape(rr(320, 590, 380, 270, 26), { fill: C.block, lw: 7, shade: () => { fillOnly(rect(320, 820, 380, 40), C.blockS, { boil: .1 }); for (let y = 610; y < 840; y += 26) stroke([[690, y], [700, y + 10]], 3, { line: C.blockS }); } });
  shape(rr(350, 620, 300, 150, 30), { fill: C.cover, lw: 6, shade: () => { fillOnly(rect(350, 740, 300, 30), C.coverS, { boil: .1 }); for (let x = 380; x < 640; x += 28) stroke([[x, 640], [x, 755]], 3, { line: C.coverS }); } });
  for (let i = 0; i < 4; i++) { shape(ell(400 + i * 68, 695, 20, 20, 14), { fill: '#1d1e22', lw: 4 }); dot(400 + i * 68 - 5, 690, 4, '#5a5c63'); }
  for (let i = 0; i < 8; i++) bolt(366 + i * 38, 630, 6);
  shape(ell(620, 650, 18, 18, 14), { fill: '#f1c232', lw: 4 });
  // תיבת הילוכים (אלומיניום) ופירי ההנעה עם גומיות
  shape(rr(700, 650, 170, 210, 40), { fill: C.alu, lw: 7, shade: () => { fillOnly(rect(800, 650, 70, 210), C.aluS, { boil: .1 }); for (let y = 680; y < 840; y += 30) stroke([[715, y], [790, y]], 3, { line: C.aluS }); } });
  for (let i = 0; i < 5; i++) bolt(710 + i * 36, 845, 6);
}
function driveshaft(side, rho) {
  const hx = KP[side][0] + (side ? 40 : -40), x0 = side ? 850 : 330, y0 = 880;
  K.tube([[x0, y0], [hx, 900]], 22, C.steel, C.steelH);
  for (const [x, w] of [[x0 + (side ? -36 : 36), 30], [hx + (side ? -60 : 60), 30]]) { shape(ell(x, (x - x0) / (hx - x0) * 20 + y0, w, 26, 20), { fill: C.boot, lw: 5, shade: () => { for (let k = -2; k <= 2; k++) stroke([[x + k * 10, y0 - 30], [x + k * 10, y0 + 50]], 3, { line: C.bootH }); } }); }
}
// גלגל במבט מלמעלה, מסתובב סביב הקינגפין
function wheelTop(side, rho) {
  const [kx, ky] = KP[side], out = side ? 1 : -1;
  push(); translate(kx, ky); rotate(rho);
  const cx = out * 62;
  // דיסק בלם וקליפר בצד הפנימי
  shape(rr(cx - out * 52 - 7, -86, 14, 172, 6), { fill: C.disc, lw: 4 });
  shape(rr(cx - out * 66 - 12, -70, 24, 60, 8), { fill: C.caliper, lw: 4, shade: () => fillOnly(rect(cx - out * 66 - 12, -70, 24, 14), '#ff8a70', { boil: .1 }) });
  shape(rr(cx - 46, -124, 92, 248, 30), { fill: C.tyre, lw: 7, shade: () => {
    for (let i = -6; i <= 6; i++) { const y = i * 19; fillOnly([[cx - 40, y - 4], [cx - 6, y + 4], [cx - 6, y + 11], [cx - 40, y + 3]], C.tread, { boil: .1 }); fillOnly([[cx + 6, y + 4], [cx + 40, y - 4], [cx + 40, y + 3], [cx + 6, y + 11]], C.tread, { boil: .1 }); }
    stroke([[cx, -124], [cx, 124]], 4, { line: '#0f0f11' });
    fillOnly(rect(cx + 24, -124, 22, 248), C.tyreS, { boil: .1 }); } });
  // פנס הדגשה על הצמיג
  stroke([[cx - 30, -100], [cx - 30, -60]], 5, { line: '#55555c' });
  // הנאבה (קנאקל) עם הזרוע
  const [ax, ay] = [-out * ARM * Math.sin(BETA), ARM * Math.cos(BETA)];
  shape([[-10, -40], [24 * out, -30], [26 * out, 34], [ax + 16, ay - 6], [ax - 4, ay + 14], [-18 * out, 24]], { fill: C.arm, lw: 6, shade: () => fillOnly([[ax + 16, ay - 6], [ax - 4, ay + 14], [6, 30], [12, 10]], C.armS, { boil: .1 }) });
  // תומכה וקפיץ מלמעלה
  shape(ell(0, 0, 40, 40, 24), { fill: '#3a74c9', lw: 5, shade: () => { for (let k = 0; k < 3; k++) stroke(K.arc(0, 0, 36 - k * 7, 36 - k * 7, -2.6, .3, 12), 3, { line: '#2a5596' }); } });
  shape(ell(0, 0, 18, 18, 16), { fill: C.steel, lw: 4 }); dot(0, 0, 6, C.steelS);
  for (let k = 0; k < 3; k++) bolt(Math.cos(k * TAU / 3 + .4) * 28, Math.sin(k * TAU / 3 + .4) * 28, 5);
  pop();
  // ראש המוט (מפרק כדורי) בקצה הזרוע
  const [ex, ey] = armEnd(side, rho);
  shape(ell(ex, ey, 16, 16, 14), { fill: C.steel, lw: 5 }); shape(ell(ex, ey, 8, 8, 8), { fill: '#e0a032', lw: 3 });
}
function tieRod(side, d, hi) {
  const [ex, ey] = armEnd(side, solveCache[side]), rx = RACK0[side] + d;
  K.tube([[rx, RY], [ex, ey]], 16, hi ? '#ffd25a' : C.steel, C.steelH);
  const mx = lerp(rx, ex, .55), my = lerp(RY, ey, .55);
  shape(rr(mx - 14, my - 13, 28, 26, 6), { fill: C.steelS, lw: 4 }); for (let k = -1; k <= 1; k++) stroke([[mx + k * 7, my - 11], [mx + k * 7, my + 11]], 2, { line: '#5c6670' });
}
let solveCache = [0, 0];
const HX0 = 430, HX1 = 650, PX = 470;      // גוף המסילה; הפיניון
function rack(d, s) {
  // הבר המשונן עצמו, נראה דרך חלון
  const bar = rect(RACK0[0] + d, RY - 12, RACK0[1] - RACK0[0], 24);
  shape(bar, { fill: C.rack, lw: 5, shade: () => fillOnly(rect(RACK0[0] + d, RY + 4, RACK0[1] - RACK0[0], 8), C.rackS, { boil: .1 }) });
  // מפוחי גומי בין הגוף לקצוות המסילה
  for (const [a, b] of [[RACK0[0] + d, HX0], [HX1, RACK0[1] + d]]) { const n = 6, w = (b - a) / n;
    const p = []; for (let k = 0; k <= n * 2; k++) p.push([a + k * w / 2, RY - (k % 2 ? 26 : 18)]); for (let k = n * 2; k >= 0; k--) p.push([a + k * w / 2, RY + (k % 2 ? 26 : 18)]);
    shape(p, { fill: C.boot, lw: 5, shade: () => { for (let k = 1; k < n * 2; k += 2) stroke([[a + k * w / 2, RY - 24], [a + k * w / 2, RY + 24]], 3, { line: C.bootH }); } }); }
  // גוף אלומיניום יצוק עם חלון חתך
  shape(rr(HX0, RY - 30, HX1 - HX0, 60, 20), { fill: C.alu, lw: 7, shade: () => {
    fillOnly(rect(HX0, RY + 12, HX1 - HX0, 18), C.aluS, { boil: .1 });
    fillOnly(rr(520, RY - 16, 110, 32, 8), '#20262e', { boil: 0 });
    fillOnly(rect(520, RY - 10, 110, 20), C.rack, { boil: 0 });
    for (let x = 520 + ((d % 9) + 9) % 9; x < 630; x += 9) fillOnly(rect(x, RY - 10, 4, 8), C.rackS, { boil: 0 });
  } });
  stroke(rr(520, RY - 16, 110, 32, 8), 4, { line: INK });
  // תושבות עם ברגים לקורה
  for (const x of [HX0 + 14, HX1 - 40]) { shape(rr(x, RY + 20, 26, 46, 6), { fill: C.aluS, lw: 5 }); bolt(x + 13, RY + 52, 7); }
  // בית הפיניון
  shape(ell(PX, RY, 40, 40, 24), { fill: C.alu, lw: 6, shade: () => fillOnly(ell(PX + 10, RY + 10, 30, 30, 18), C.aluS, { boil: .1 }) });
  for (let k = 0; k < 4; k++) bolt(PX + Math.cos(k * TAU / 4 + .78) * 28, RY + Math.sin(k * TAU / 4 + .78) * 28, 5);
}
// עמוד ההגה וההגה עצמו (מוטה אל הנהג, לכן אליפסה)
const SWX = 290, SWY = 1370, SWR = 165, SWT = .62;
function column(sw) {
  const ux = 380, uy = 1180;
  K.tube([[PX, RY], [ux, uy]], 22, C.steel, C.steelH); K.tube([[ux, uy], [SWX + 20, SWY - 80]], 30, '#3c434d', '#6a7480');
  // מפרק קרדן
  push(); translate(ux, uy); rotate(sw * .5);
  shape(rr(-20, -20, 40, 40, 8), { fill: C.steelS, lw: 5 }); stroke([[-20, 0], [20, 0]], 4); stroke([[0, -20], [0, 20]], 4); pop();
  shape(ell(PX, RY, 14, 14, 12), { fill: C.steel, lw: 4 });
  push(); translate(PX, RY); rotate(-sw); stroke([[0, 0], [0, -12]], 4, { line: INK }); pop();
}
function steeringWheel(sw, strain) {
  const sh = strain > .5 ? Math.sin(q12(window.__t || 0) * 60) * 4 : 0;
  const X = SWX + sh, Y = SWY, pt = (a, r) => [X + Math.cos(a) * r, Y + Math.sin(a) * r * SWT], a0 = -sw;
  shape(ell(X, Y + 10, SWR + 4, (SWR + 4) * SWT, 48), { fill: '#141418', lw: 0, alpha: .35 });
  // חישורים
  for (const off of [0, Math.PI, Math.PI / 2]) { const a = a0 + off, [x1, y1] = pt(a, SWR - 10), [xa, ya] = pt(a - .18, 50), [xb, yb] = pt(a + .18, 50);
    shape([[xa, ya], [x1 + (xa - X) * .1, y1], [x1 + (xb - X) * .1, y1], [xb, yb]], { fill: '#2b2e35', lw: 5 }); }
  // הטבעת: עבה, עם כיסוי עור ותפרים
  const outer = [], inner = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU; outer.push(pt(a, SWR + 14)); inner.push(pt(a, SWR - 14)); }
  shape([...outer, ...inner.reverse()], { fill: '#24262c', lw: 7, shade: () => {
    for (let i = 0; i < 24; i++) { const a = a0 + i / 24 * TAU; const [x0, y0] = pt(a, SWR - 6), [x1, y1] = pt(a, SWR + 6); stroke([[x0, y0], [x1, y1]], 3, { line: '#3d4048' }); }
    const hi = []; for (let i = 0; i <= 14; i++) hi.push(pt(-2.6 + i / 14 * 1.4, SWR + 8)); stroke(hi, 6, { line: '#6b707c' });
    const [mx, my] = pt(a0 - Math.PI / 2, SWR); fillOnly(ell(mx, my, 20, 14, 12), '#f0772a', { boil: 0 }); } });
  // הטבור עם כרית האוויר
  shape(ell(X, Y, 62, 62 * SWT + 8, 28), { fill: '#30333b', lw: 6, shade: () => fillOnly(ell(X + 10, Y + 8, 52, 40, 20), '#24262c', { boil: .1 }) });
  const [lx, ly] = pt(a0 - Math.PI / 2, 26); shape(ell(lx, ly, 14, 10, 12), { fill: C.steel, lw: 3 });
}
// זכוכית מגדלת על הפיניון והמסילה, פי כמה וכמה
const LX = 800, LY = 1170, LR = 118, PR = 58, MAG = PR / RP;
function lens(s, k) {
  if (k <= 0) return;
  const [px, py] = [PX + 30, RY + 20];
  push(); translate(LX, LY); scale(eo(k)); translate(-LX, -LY);
  stroke([[px, py], [LX - LR * .7, LY - LR * .7]], 5, { line: '#e8edf3' });
  shape(ell(LX, LY, LR, LR, 48), { fill: '#1a2230', lw: 8, line: '#e8edf3', shade: () => {
    const shift = s.d * MAG, p = TAU * PR / 8, ry = LY + 26;
    // מסילה משוננת
    fillOnly(rect(LX - 200, ry + 10, 400, 70), C.rack, { boil: 0 }); fillOnly(rect(LX - 200, ry + 50, 400, 30), C.rackS, { boil: 0 });
    for (let k = -8; k <= 8; k++) { const xc = LX + shift + p / 2 + k * p; shape([[xc - .27 * p, ry + 12], [xc - .13 * p, ry - 10], [xc + .13 * p, ry - 10], [xc + .27 * p, ry + 12]], { fill: C.rack, lw: 4, shade: () => fillOnly(rect(xc, ry - 12, .2 * p, 26), C.rackS, { boil: 0 }) }); }
    // פיניון
    const gx = LX, gy = ry - PR + 1, a = -s.sw + Math.PI / 2;
    shape(gearPoly(gx, gy, PR, 8, a, .17), { fill: C.gear, lw: 5, shade: () => { fillOnly(ell(gx + 10, gy + 10, PR * .85, PR * .85, 24), C.gearS, { boil: .1 }); fillOnly(ell(gx - 14, gy - 16, 14, 8, 10), '#fff1c2', { boil: .1 }); } });
    shape(ell(gx, gy, 14, 14, 14), { fill: C.steelS, lw: 4 }); push(); translate(gx, gy); rotate(a); fillOnly(rect(-4, -14, 8, 8), INK, { boil: 0 }); pop();
    fillOnly(ell(LX - 50, LY - 60, 40, 18, 16), 'rgba(255,255,255,.18)', { boil: 0 });
  } });
  pop();
}
function forceMeter(f) {
  const x = 560, y0 = 1270, h = 190, col = f > .7 ? C.hot : f > .4 ? '#f2b21b' : C.ok;
  shape(rr(x, y0, 46, h, 14), { fill: '#141b24', lw: 6 });
  fillOnly(rr(x + 7, y0 + 7 + (h - 14) * (1 - f), 32, (h - 14) * f, 10), col, { boil: 0 });
  for (let k = 1; k < 5; k++) stroke([[x + 30, y0 + k * h / 5], [x + 44, y0 + k * h / 5]], 3, { line: '#6a7480' });
  K.tag('כוח', x + 23, y0 + h + 42, { size: 34, bg: '#ffffff', fill: INK });
  if (f > .7) glowAt(x + 23, y0 + 40, 90, 'rgba(255,80,40,1)', .35);
}
// מסלול בכביש מהיר: רכב קטן מלמעלה; הרעד ביד הופך לסטייה
function roadInset(t, s, k) {
  if (k <= 0) return;
  const x0 = 250, x1 = 830, y0 = 745, y1 = 885, cy = (y0 + y1) / 2;
  K.g.globalAlpha = 1;
  shape(rr(x0, y0, x1 - x0, y1 - y0, 24), { fill: C.asphalt, lw: 7, alpha: k, shade: () => {
    fillOnly(rect(x0, y0, x1 - x0, 10), '#f2efe6', { boil: 0 }); fillOnly(rect(x0, y1 - 10, x1 - x0, 10), '#f2efe6', { boil: 0 });
    const off = (t * 700) % 140; for (let x = x0 - 140 + (140 - off); x < x1; x += 140) fillOnly(rect(x, y0 + 40, 70, 7), '#f6d64a', { boil: 0 });
    for (let x = x0 - 140 + (140 - off); x < x1; x += 140) fillOnly(rect(x, y1 - 47, 70, 7), '#f6d64a', { boil: 0 });
    // מסלול הרכב
    const p = []; for (let i = 0; i <= 20; i++) { const tt = t - i * .06; p.push([480 - i * 22, cy + clamp(st(tt).lat, -48, 48)]); } stroke(p, 5, { line: s.direct ? '#ff8a70' : '#8de0a8' });
    const ly = cy + clamp(s.lat, -48, 48), yaw = clamp((s.lat - st(t - .1).lat) * .03, -.5, .5);
    push(); translate(480, ly); rotate(yaw);
    shape(rr(-50, -22, 100, 44, 14), { fill: C.car, lw: 5, shade: () => { fillOnly(rr(-12, -17, 34, 34, 6), C.glass, { boil: 0 }); fillOnly(rect(-50, 10, 100, 12), C.carS, { boil: 0 }); } });
    fillOnly(rect(44, -18, 6, 10), '#fff6d8', { boil: 0 }); fillOnly(rect(44, 8, 6, 10), '#fff6d8', { boil: 0 });
    pop();
  } });
}

// ───────── מצלמה ─────────
const MAIN = [540, 1150, .95], MAIN2 = [540, 1145, .97], GC = [795, 1520, 1.8], GC2 = [795, 1520, 1.84], PIN = [650, 1260, 1.02], ROAD = [540, 1076, .9];
const SH = [...K.introShots([600, 1300, .56], [760, 1290, .95], [CX + 560, GY - 128]),
  [PT.sw, [540, 1150, .82], MAIN],
  [AT.c2 + .8, PIN, [650, 1255, 1.06]],
  [AT.g2 - .1, GC, GC2],
  [AT.c3, MAIN, MAIN2],
  [AT.g3 - .1, GC, GC2],
  [AT.c5, MAIN, MAIN2],
  [HW - .4, ROAD, [540, 1074, .9]],
  [AT.g4 - .1, GC, GC2],
  [AT.c6, ROAD, [540, 1074, .9]],
  [AT.c6 + 3.0, MAIN, MAIN2]];

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    parking(t);
    car(CX, GY, .42, 1);
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(790, 1690, .9, 1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [.9, .2] : t < AT.c1 ? [.7, .1] : [-.7, -.2] });
    K.CUBE(500, 1690, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: [.6, -.2] });
    K.portalAt(CX + 560, GY - 128, t, 100);
  } else {
    const s = st(t); solveCache = [s.rL, s.rR];
    underbody(); engine();
    driveshaft(0, s.rL); driveshaft(1, s.rR);
    const hiTie = t >= AT.c3 && t < AT.c3 + 3.5, hiArm = t >= AT.c4 && t < AT.g3;
    rack(s.d, s);
    tieRod(0, s.d, hiTie); tieRod(1, s.d, hiTie);
    wheelTop(0, s.rL); wheelTop(1, s.rR);
    if (hiArm) for (const side of [0, 1]) { const [ex, ey] = armEnd(side, side ? s.rR : s.rL); glowAt(lerp(KP[side][0], ex, .5), lerp(KP[side][1], ey, .5), 90, 'rgba(255,210,80,1)', .45 * eio(seg(t, AT.c4, AT.c4 + .5))); }
    column(s.sw); steeringWheel(s.sw, s.force);
    forceMeter(s.force);
    // זכוכית מגדלת; במצב ישיר במקומה תג אדום
    const inGC = (t >= AT.g2 - .1 && t < AT.c3) || (t >= AT.g3 - .1 && t < AT.c5) || (t >= AT.g4 - .1 && t < AT.c6);
    const lk = s.direct || s.road || inGC ? 0 : eo(seg(t, AT.c2 + .9, AT.c2 + 1.4));
    lens(s, lk);
    if (s.direct && !inGC) { K.tag('חיבור ישיר', LX, LY - 30, { size: 40, bg: C.hot, fill: '#ffffff' }); K.tag('‎1 : 1', LX, LY + 44, { size: 44, bg: '#ffffff', fill: C.hot }); }
    roadInset(t, s, Math.min(seg(t, HW - .3, HW + .2), 1 - seg(t, AT.c6 + 2.8, AT.c6 + 3.2)));
    // תגיות
    if (t >= AT.c2 + 1.4 && t < AT.g2) K.tag('גלגל שיניים', LX, LY - LR - 50, { size: 38, bg: '#ffe7a0', fill: INK });
    if (t >= AT.c2 + 3.0 && t < AT.g2) K.tag('מסילה משוננת', 560, RY + 120, { size: 38, bg: '#e2e8ef', fill: INK });
    if (hiTie) { K.tag('מוט', 250, RY + 60, { size: 38, bg: '#ffe7a0', fill: INK }); K.tag('מוט', 830, RY + 60, { size: 38, bg: '#ffe7a0', fill: INK }); }
    if (hiArm) K.tag('זרועות היגוי', 540, 960, { size: 38, bg: '#ffe7a0', fill: INK });
    const showNum = (t >= AT.c3 + .5 && t < AT.g3) || s.direct || t >= AT.c6 + 3.2;
    if (showNum) {
      K.tag(`‎${deg(s.sw)}°`, SWX + 50, SWY + SWR * SWT + 70, { size: 44, bg: '#ffffff', fill: s.direct ? C.hot : INK });
      K.tag('הגה', SWX - 110, SWY + SWR * SWT + 70, { size: 34, bg: '#cfe1fb', fill: INK });
      const both = t >= AT.c4 && t < AT.g3 || t >= AT.c6 + 3.2;
      K.tag(`‎${deg(s.rL)}°`, 150, 1100, { size: 44, bg: '#ffffff', fill: s.direct ? C.hot : INK });
      if (both) K.tag(`‎${deg(s.rR)}°`, 930, 1100, { size: 44, bg: '#ffffff', fill: INK });
      K.tag('גלגל', 150, 1170, { size: 34, bg: '#cfe1fb', fill: INK });
    }
    const gTalk = K.talking('GUY', t), worried = t >= HW && t < AT.g4;
    K.CUBE(890, 1800, .5, -1, t, { mood: t >= END.c6 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [-.6, -.4] });
    K.GUY(700, 1800, .5, 1, t, { mood: s.park ? 'panic' : worried ? 'surprised' : t >= AT.g4 && t < AT.c6 ? 'happy' : gTalk ? 'curious' : 'neutral', look: [.6, -.4] });
    if (s.park) K.sweat(650, 1400, .9);
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'hum', dur: 9, f: 60, v: .12 },
  { t: AT.c2 + 1.1, type: 'tick', v: .4 }, { t: AT.c2 + 1.6, type: 'tick', v: .4 }, { t: AT.c2 + 2.1, type: 'tick', v: .4 }, { t: AT.c2 + 2.6, type: 'tick', v: .4 },
  { t: AT.c3 + .9, type: 'sweep', dur: 2.4, f0: 200, f1: 320, v: .08 }, { t: AT.c3 + 3.4, type: 'sweep', dur: 2.8, f0: 320, f1: 200, v: .08 },
  { t: AT.c4 + .4, type: 'creak', v: .35 }, { t: AT.c4 + 2.0, type: 'ding', m: 76, v: .3 },
  { t: DIR0, type: 'whoosh', dur: .5, v: .4 }, { t: DIR0 + .4, type: 'clack', v: .5 },
  { t: AT.c5 + .3, type: 'creak', v: .5 }, { t: AT.c5 + 1.4, type: 'creak', v: .5 }, { t: AT.c5 + 2.4, type: 'creak', v: .45 },
  { t: HW, type: 'rumble', dur: 6, v: .25 }, { t: HW + 1.2, type: 'alarm', dur: .9, v: .25 }, { t: HW + 3.0, type: 'alarm', dur: .9, v: .25 },
  { t: AT.g4, type: 'pop', v: .35 }, { t: DIR1, type: 'clack', v: .45 },
  { t: AT.c6 + 3.3, type: 'sweep', dur: 2, f0: 200, f1: 320, v: .08 }, { t: END.c6 + .7, type: 'ding', m: 79, v: .3 },
]);
