// מתלה: "הבולמים נושאים את משקל הרכב". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, dot, seg, eo, eio, lerp, clamp, TAU, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { car: '#16a596', carS: '#0e7d72', carT: '#5fd6c8', glass: '#25465e', glassH: '#9cc6e0', tyre: '#1f1e21', tyreS: '#141315', tread: '#3a393e', rim: '#c5cad0', rimS: '#959ca4',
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
function car(cx, gy, steer, dir = 1, sag = 0) {
  push(); translate(cx, gy + sag); scale(dir, 1);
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
  push(); translate(cx, gy + sag); scale(dir, 1);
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

// ───────── פתיחה: פס האטה ברחוב ─────────
function speedBump(x, y) {
  shape(K.spline([[x - 170, y], [x - 120, y - 30], [x, y - 44], [x + 120, y - 30], [x + 170, y]], false, 6).concat([[x + 170, y + 6], [x - 170, y + 6]]), { fill: '#f2c21b', lw: 6, shade: () => {
    for (let k = -3; k <= 3; k++) fillOnly([[x + k * 50 - 14, y - 50], [x + k * 50 + 14, y - 50], [x + k * 50 + 6, y + 8], [x + k * 50 - 22, y + 8]], '#1f1f24', { boil: .1 }); } });
}

// ───────── מודל רבע רכב: גוף, קפיץ, בולם, גלגל, צמיג ─────────
const V = 620, BH = 56, BW = .3, WX = 330;
const BUMPS = [AT.c2 + 1.3, AT.c3 + .3, AT.c4 + .3, AT.c4 + 2.4, AT.c4b + .9, AT.c4b + 3.9, AT.c5 + 1.6, AT.c5 + 4.9, AT.c6 + 1.0];
const bumpH = u => (u > 0 && u < BW) ? BH * Math.sin(Math.PI * u / BW) : 0;
const road = t => BUMPS.reduce((a, b) => a + bumpH(t - b), 0);
const NODAMP0 = AT.c3, NODAMP1 = AT.c3 + 3.2, WORN0 = AT.g3 - .2, WORN1 = AT.c6 - .3;
function params(t) {
  let k = 40; if (t >= AT.c4b && t < AT.g3) k = lerp(22, 95, eio(seg(t, AT.c4b + 1.9, AT.c4b + 3.0)));
  let c = 4.6 * Math.sqrt(k / 40);
  if (t >= NODAMP0 && t < NODAMP1) c = 0;
  if (t >= WORN0 && t < WORN1) c = .35;
  return { k, c };
}
const FPS = 24, NT = Math.ceil(K.DUR * FPS) + 2, S = [];
{ let hb = 0, vb = 0, hw = 0, vw = 0, heat = 0; const mw = .15, kt = 420, d0 = 9, sub = 20, dt = 1 / FPS / sub;
  for (let i = 0; i < NT; i++) {
    const t = i / FPS, { k, c } = params(t); let air = 0;
    for (let j = 0; j < sub; j++) {
      const tt = t + j * dt, r = road(tt), fs = k * (hb - hw), fd = c * (vb - vw), ft = Math.max(0, kt * (r - hw + d0)) - kt * d0;
      if (r - hw + d0 < 0) air = 1;
      vb += (-fs - fd) * dt; vw += (fs + fd + ft) * dt; hb += vb * dt; hw += vw * dt;
      heat += c * (vb - vw) ** 2 * dt * .0016;
    }
    heat *= Math.exp(-.35 / FPS);
    S.push({ hb, hw, vr: vb - vw, k, c, r: road(t), air, heat: Math.min(1, heat) });
  } }
const st = t => S[clamp(Math.floor(t * FPS), 0, NT - 1)];

// ───────── בפנים: חתך של מתלה קדמי (מבט מלפנים) ─────────
const RY0 = 1632, TOP = 860, AXX = 480;
function roadAt(x, t) { return road(t + (x - WX) / V); }
function roadStrip(t) {
  const p = []; for (let x = -40; x <= 1120; x += 10) p.push([x, RY0 - roadAt(x, t)]);
  shape([...p, [1120, RY0 + 120], [-40, RY0 + 120]], { fill: C.asphalt, lw: 7, shade: () => {
    const off = (t * V) % 160; for (let x = -40 - off; x < 1120; x += 160) fillOnly(rect(x, RY0 + 40, 80, 10), C.line, { boil: 0 });
    for (let i = 0; i < 30; i++) { const x = ((i * 97 - t * V) % 1200 + 1200) % 1200 - 40, y = RY0 + 20 + (i * 37) % 80; fillOnly(ell(x, y, 8, 3, 8), C.asphaltS, { boil: 0 }); } } });
  // פסי האטה צהובים-שחורים על הבליטות
  for (const b of BUMPS) { const x = WX + V * (b + BW / 2 - t); if (x < -200 || x > 1300) continue;
    for (let k = -2; k <= 2; k++) { const xx = x + k * 32; fillOnly(rect(xx - 10, RY0 - roadAt(xx, t) + 2, 20, 10), k % 2 ? '#1f1f24' : '#f2c21b', { boil: 0 }); } }
}
function sidewalk() {
  shape(rect(-200, 1720, 1500, 500), { fill: C.walk, lw: 6, shade: () => { fillOnly(rect(-200, 1720, 1500, 26), '#ddd6c8', { boil: .1 }); for (let x = -200; x < 1300; x += 170) stroke([[x, 1746], [x - 40, 2200]], 3, { line: C.walkS }); } });
}
function tyreFront(zw, t) {
  const x = WX, y = 1400 + zw, w = 190, h = 464;
  // דיסק בלם וקליפר מאחורי החישוק
  shape(rr(x + 88, y - 150, 18, 300, 6), { fill: C.disc, lw: 5, shade: () => fillOnly(rect(x + 98, y - 150, 8, 300), '#7d8690', { boil: 0 }) });
  shape(rr(x + 96, y - 150, 40, 110, 10), { fill: C.caliper, lw: 5, shade: () => fillOnly(rect(x + 96, y - 150, 40, 24), '#ff8a70', { boil: 0 }) });
  shape(rr(x - w / 2, y - h / 2, w, h, 70), { fill: C.tyre, lw: 8, shade: () => {
    const n = 12, hh = h / n, off = ((t * V / 900) % 1 + 1) % 1;
    for (let i = -1; i <= n; i++) { const yy = y - h / 2 + (i + off) * hh; fillOnly([[x - w / 2 + 14, yy], [x - 6, yy + hh * .25], [x - 6, yy + hh * .55], [x - w / 2 + 14, yy + hh * .3]], C.tread, { boil: .1 }); fillOnly([[x + 6, yy + hh * .25], [x + w / 2 - 14, yy], [x + w / 2 - 14, yy + hh * .3], [x + 6, yy + hh * .55]], C.tread, { boil: .1 }); }
    fillOnly(rect(x + w * .26, y - h / 2, w * .24, h), C.tyreS, { boil: .1 });
    fillOnly(rect(x - w / 2 + 10, y - h / 2 + 60, 10, h - 120), '#4a4a52', { boil: 0 }); } });
  // שפת החישוק ואומים בצד הפנימי
  shape(rr(x + w / 2 - 8, y - 140, 16, 280, 6), { fill: C.rim, lw: 5 });
  shape(rr(x + w / 2 + 8, y - 40, 40, 80, 10), { fill: C.steelS, lw: 5 }); for (const dy of [-22, 22]) bolt(x + w / 2 + 28, y + dy, 7);
}
function knuckle(zw) {
  const y = 1400 + zw;
  shape([[AXX - 30, 1290 + zw], [AXX + 34, 1290 + zw], [AXX + 20, 1340 + zw], [WX + 160, y - 30], [WX + 170, y + 50], [AXX - 20, 1470 + zw], [AXX - 70, 1470 + zw], [WX + 140, y + 60], [WX + 130, y - 40], [AXX - 40, 1330 + zw]],
    { fill: C.arm, lw: 6, shade: () => fillOnly([[AXX - 20, 1470 + zw], [AXX - 70, 1470 + zw], [WX + 140, y + 60], [WX + 150, y + 20]], C.armS, { boil: .1 }) });
  for (const yy of [1305, 1335]) bolt(AXX, yy + zw, 8);
  shape(ell(AXX - 45, 1462 + zw, 18, 18, 14), { fill: C.steel, lw: 4 }); dot(AXX - 45, 1462 + zw, 6, '#e0a032');
}
function lowerArm(zb, zw) {
  const a = [AXX - 45, 1462 + zw], b = [660, 1440 + zb];
  shape([[a[0], a[1] - 22], [b[0], b[1] - 26], [b[0], b[1] + 26], [a[0], a[1] + 22]], { fill: C.arm, lw: 6, shade: () => fillOnly([[a[0], a[1] + 6], [b[0], b[1] + 6], [b[0], b[1] + 26], [a[0], a[1] + 22]], C.armS, { boil: .1 }) });
  for (let k = 1; k < 4; k++) shape(ell(lerp(a[0], b[0], k / 4), lerp(a[1], b[1], k / 4), 12, 8, 10), { fill: C.frame, lw: 3 });
  // קורת משנה (מחוברת לגוף) ותותב גומי
  shape(rr(620, 1390 + zb, 120, 100, 16), { fill: C.frame, lw: 6, shade: () => fillOnly(rect(700, 1390 + zb, 40, 100), C.frameS, { boil: .1 }) });
  shape(rect(650, 920 + zb, 30, 470), { fill: C.frame, lw: 5, shade: () => fillOnly(rect(668, 920 + zb, 12, 470), C.frameS, { boil: .1 }) });
  shape(ell(b[0], b[1], 30, 30, 18), { fill: '#26262b', lw: 5 }); shape(ell(b[0], b[1], 13, 13, 12), { fill: C.steel, lw: 4 });
}
function bodyShell(zb) {
  // רצפה ומגן בוץ פנימי בחתך, עם תושבת עליונה
  shape([[60, 780 + zb], [760, 780 + zb], [760, 840 + zb], [600, 840 + zb], [560, 900 + zb], [400, 900 + zb], [360, 840 + zb], [60, 840 + zb]], { fill: C.car, lw: 7, shade: () => {
    fillOnly(rect(60, 822 + zb, 700, 18), C.carS, { boil: .1 }); stroke([[60, 796 + zb], [760, 796 + zb]], 3, { line: C.carT });
    for (let x = 90; x < 760; x += 60) if (x < 380 || x > 580) dot(x, 810 + zb, 5, C.carS); } });
  // תושבת גומי עליונה ואומים
  shape(rr(AXX - 70, 880 + zb, 140, 30, 12), { fill: '#26262b', lw: 5 });
  for (const dx of [-48, 48]) { shape(rr(AXX + dx - 9, 866 + zb, 18, 18, 4), { fill: C.steel, lw: 3 }); }
  shape(rr(AXX - 14, 850 + zb, 28, 30, 6), { fill: C.steel, lw: 4 });
}
function weightArrow(zb, k) {
  if (k <= 0) return;
  K.g.globalAlpha = k;
  shape([[AXX - 26, 700 + zb], [AXX + 26, 700 + zb], [AXX + 26, 740 + zb], [AXX + 52, 740 + zb], [AXX, 790 + zb], [AXX - 52, 740 + zb], [AXX - 26, 740 + zb]], { fill: '#ff9a2a', lw: 6, alpha: k });
  K.g.globalAlpha = 1;
}
// הבולם בחתך: צינור עם שמן, מוט ובוכנה עם חורים קטנים
function damper(s, zb, zw, t, ghost) {
  const tubeTop = 990 + zw, tubeBot = 1300 + zw, pis = 1120 + zb, worn = s.c > 0 && s.c < 1;
  const oil = worn ? '#8a6a3a' : lerpCol('#f2b632', '#ff5a24', s.heat);
  const a = ghost ? .25 : 1;
  K.g.globalAlpha = a;
  // מוט
  shape(rect(AXX - 11, 880 + zb, 22, pis - 880 - zb), { fill: C.steelH, lw: 5, alpha: a, shade: () => fillOnly(rect(AXX + 3, 880 + zb, 8, pis - 880 - zb), C.steelS, { boil: 0 }) });
  // צינור חיצוני
  shape(rr(AXX - 40, tubeTop, 80, tubeBot - tubeTop, 12), { fill: worn ? '#6a5446' : '#2c2f36', lw: 7, alpha: a, shade: () => {
    fillOnly(rect(AXX - 30, tubeTop + 14, 60, tubeBot - tubeTop - 40), oil, { boil: 0 });
    // בועות/זרם שמן דרך החורים לפי כיוון התנועה
    const v = clamp(s.vr / 120, -1, 1);
    for (let i = 0; i < 10; i++) { const ph = ((t * 2.4 + i / 10) % 1), side = i % 2 ? 1 : -1, x = AXX + side * 14;
      const y = pis + (v < 0 ? -1 : 1) * (6 + ph * 70); if (Math.abs(v) > .06) fillOnly(ell(x, y, 4, 7, 8), '#fff1b0', { boil: 0, alpha: Math.min(1, Math.abs(v) * 2) * (1 - ph) }); }
    // בוכנה עם שלושה חורים
    fillOnly(rr(AXX - 30, pis - 12, 60, 24, 6), '#3a3e46', { boil: 0 });
    for (const dx of [-14, 0, 14]) fillOnly(rect(AXX + dx - 3, pis - 12, 6, 24), oil, { boil: 0 });
    fillOnly(rect(AXX + 22, tubeTop, 14, tubeBot - tubeTop), 'rgba(0,0,0,.25)', { boil: 0 });
    fillOnly(rect(AXX - 36, tubeTop + 6, 6, tubeBot - tubeTop - 20), 'rgba(255,255,255,.35)', { boil: 0 }); } });
  stroke(rr(AXX - 30, tubeTop + 14, 60, tubeBot - tubeTop - 40, 4), 3, { line: '#14161a', alpha: a });
  if (worn) for (let i = 0; i < 3; i++) { const ph = (t * .6 + i / 3) % 1; shape(ell(AXX - 30 + i * 22, tubeBot - 20 + ph * 70, 6, 9, 10), { fill: '#5a4426', lw: 3, alpha: 1 - ph }); }
  K.g.globalAlpha = 1;
  if (!ghost && s.heat > .15) { glowAt(AXX, (tubeTop + tubeBot) / 2, 170, 'rgba(255,110,40,1)', .5 * s.heat); for (let k = 0; k < 3; k++) K.heatWave(AXX - 60 + k * 60, tubeTop - 10, 90, t + k, { col: '#ff8a3a', lw: 5, amp: 8 }); }
}
function lerpCol(a, b, u) { const pa = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16));
  return '#' + pa.map((v, i) => Math.round(lerp(v, pb[i], clamp(u, 0, 1))).toString(16).padStart(2, '0')).join(''); }
// הקפיץ בחתך: חתכי תיל משני צדי הצינור; כשהוא נלחץ הם מתקרבים
function spring(s, zb, zw, half) {
  const y0 = 912 + zb, y1 = 1060 + zw, n = 6, R = 66, wire = 11 + (s.k - 22) * .09, pitch = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const yl = y0 + (i + .25) * pitch, yr = y0 + (i + .75) * pitch;
    if (half === 0) stroke([[AXX - R, yl], [AXX + R, yr]], wire * 1.5, { line: '#2a5596' });      // החצי האחורי, מאחורי הבולם
    else { shape(ell(AXX - R, yl, wire, wire, 14), { fill: '#3a7fe0', lw: 4, shade: () => fillOnly(ell(AXX - R + 3, yl + 3, wire * .7, wire * .7, 10), '#2a5596', { boil: 0 }) });
      shape(ell(AXX + R, yr, wire, wire, 14), { fill: '#3a7fe0', lw: 4, shade: () => fillOnly(ell(AXX + R + 3, yr + 3, wire * .7, wire * .7, 10), '#2a5596', { boil: 0 }) }); }
  }
  if (half) { // צלחות הקפיץ
    shape(rr(AXX - 92, 898 + zb, 184, 16, 6), { fill: C.steelS, lw: 5 });
    shape(rr(AXX - 92, 1058 + zw, 184, 16, 6), { fill: C.steelS, lw: 5 }); }
}
// גרף גובה הגוף לאורך הזמן
function scope(t, bad) {
  const x0 = 600, x1 = 940, y0 = 900, y1 = 1080, ym = (y0 + y1) / 2;
  shape(rr(x0, y0, x1 - x0, y1 - y0, 20), { fill: '#101a24', lw: 7, shade: () => {
    for (let x = x0 + 40; x < x1; x += 40) stroke([[x, y0], [x, y1]], 2, { line: '#1f3242' });
    for (const dy of [-50, 50]) stroke([[x0, ym + dy], [x1, ym + dy]], 2, { line: '#1f3242' });
    for (let x = x0 + 10; x < x1; x += 24) stroke([[x, ym], [x + 12, ym]], 3, { line: '#7a8a99' });
    const p = []; for (let i = 0; i <= 72; i++) { const tt = t - 3 + i / 24; p.push([x0 + 10 + i / 72 * (x1 - x0 - 20), ym - clamp(st(Math.max(0, tt)).hb, -70, 70) * 1.1]); }
    stroke(p, 6, { line: bad ? '#ff6a4a' : '#5dff9a' }); dot(p[72][0], p[72][1], 9, bad ? '#ff6a4a' : '#5dff9a'); } });
  K.tag('גובה הרכב', (x0 + x1) / 2, y1 + 40, { size: 32, bg: '#e2e8ef', fill: INK });
}
function meters(k, a) {
  if (a <= 0) return;
  const u = clamp((k - 22) / 73, 0, 1), vals = [['נוחות', 1 - u * .8, '#3ec6ff'], ['אחיזה', .2 + u * .8, '#ffb02e']];
  vals.forEach(([lab, v, col], i) => { const x = 660 + i * 170, y0 = 1150, h = 190;
    shape(rr(x, y0, 60, h, 16), { fill: '#141b24', lw: 6, alpha: a });
    fillOnly(rr(x + 9, y0 + 9 + (h - 18) * (1 - v), 42, (h - 18) * v, 10), col, { boil: 0, alpha: a });
    K.tag(lab, x + 30, y0 - 34, { size: 32, bg: '#ffffff', fill: INK }); });
  K.tag(k < 50 ? 'קפיץ רך' : 'קפיץ קשיח', 800, 1000, { size: 38, bg: k < 50 ? '#cfe9ff' : '#ffe0b0', fill: INK });
}

// ───────── מצלמה ─────────
const MAIN = [560, 1113, 1.05], MAIN2 = [560, 1113, 1.06], GC = [815, 1450, 1.8], GC2 = [815, 1450, 1.84];
const SH = [...K.introShots([600, 1300, .56], [760, 1290, .95], [CX + 560, GY - 230]),
  [PT.sw, [560, 1113, .9], MAIN],
  [AT.g2 - .1, GC, GC2],
  [AT.c3, MAIN, MAIN2],
  [AT.c4b, MAIN, MAIN2],
  [AT.g3 - .1, GC, GC2],
  [AT.c5, MAIN, MAIN2],
  [AT.g4 - .1, GC, GC2],
  [AT.c6, MAIN, MAIN2]];

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    parking(t);
    speedBump(1480, 1600);
    // הבחור לוחץ על הכנף: הרכב שוקע מעט על הקפיצים
    const push_ = t > 1.2 && t < AT.c1 ? Math.max(0, Math.sin((t - 1.2) * 2.2)) * 14 : 0;
    car(CX, GY, 0, 1, push_);
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(790, 1690, .9, 1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [.9, .2] : t < AT.c1 ? [.7, .1] : [-.7, -.2] });
    K.CUBE(500, 1690, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: [.6, -.2] });
    K.portalAt(CX + 560, GY - 230, t, 100);
  } else {
    const s = { ...st(t) }, zb = -s.hb, zw = -s.hw; s.heat *= t >= AT.c4 - .3 ? 1 : .2;
    const inGC = (t >= AT.g2 - .1 && t < AT.c3) || (t >= AT.g3 - .1 && t < AT.c5) || (t >= AT.g4 - .1 && t < AT.c6);
    K.bands(['#1c2a3d', '#213249', '#263a54', '#2b4260'], 300, 2000);
    bodyShell(zb);
    lowerArm(zb, zw);
    const ghost = t >= NODAMP0 && t < NODAMP1 - .2;
    spring(s, zb, zw, 0);
    damper(s, zb, zw, t, ghost);
    spring(s, zb, zw, 1);
    knuckle(zw);
    tyreFront(zw, t);
    roadStrip(t);
    if (s.air && t >= WORN0 && t < WORN1 && !inGC) { const gap = 1632 - s.r; K.tag('אין אחיזה!', WX, 1560, { size: 38, bg: C.hot, fill: '#ffffff' }); glowAt(WX, gap, 120, 'rgba(255,80,40,1)', .4); }
    sidewalk();
    weightArrow(zb, Math.min(seg(t, PT.sw + .3, PT.sw + .8), 1 - seg(t, AT.c2 + .5, AT.c2 + 1)));
    if (t >= PT.sw + .4 && t < AT.c2 + 1) K.tag('משקל הרכב', AXX + 190, 700 + zb + 60, { size: 36, bg: '#ffe0b0', fill: INK });
    if (t >= PT.sw + .8 && t < AT.g2) K.tag('קפיץ', AXX - 170, 990, { size: 38, bg: '#cfe1fb', fill: INK });
    if (t >= NODAMP1 && t < AT.c4) K.tag('בולם', AXX + 150, 1250, { size: 38, bg: '#ffe7a0', fill: INK });
    if (t >= AT.c3 + 4.2 && t < AT.c4b) K.tag('שמן', AXX - 140, 1200, { size: 36, bg: '#ffe7a0', fill: INK });
    if (t >= AT.c4 && t < AT.c4b) K.tag('חום', AXX + 150, 960, { size: 36, bg: '#ffb08a', fill: INK });
    if (t >= WORN0 && t < WORN1 && !inGC) K.tag('בולם שחוק', AXX + 170, 1250, { size: 36, bg: C.hot, fill: '#ffffff' });
    const worn = t >= WORN0 && t < WORN1;
    const showScope = !(t >= AT.c4b && t < AT.g3) && !inGC;
    if (showScope) scope(t, worn || (t >= NODAMP0 && t < NODAMP1));
    if (t >= AT.c5 && t < AT.c5 + 2.2) K.tag('אותו גובה', 770, 870, { size: 34, bg: '#ffffff', fill: INK });
    meters(s.k, t >= AT.c4b && t < AT.g3 ? eo(seg(t, AT.c4b, AT.c4b + .4)) : 0);
    const bounce = worn && t >= AT.c5 + 1.6;
    K.CUBE(880, 1730, .5, -1, t, { mood: t >= END.c6 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [-.6, -.4] });
    K.GUY(750, 1730 - (bounce || (t >= AT.g4 && t < AT.c6) ? Math.abs(Math.sin(t * 7)) * 24 : 0), .5, -1, t, { mood: bounce ? 'surprised' : t >= AT.g4 && t < AT.c6 ? 'happy' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [-.6, -.4] });
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'hum', dur: 9, f: 60, v: .1 },
  ...BUMPS.map(b => ({ t: b + .05, type: 'thump', v: .5 })),
  { t: AT.c3 + .9, type: 'creak', v: .4 }, { t: AT.c3 + 1.8, type: 'creak', v: .35 }, { t: AT.c3 + 2.6, type: 'creak', v: .3 },
  { t: NODAMP1, type: 'pop', v: .3 }, { t: AT.c3 + 3.6, type: 'bubbles', dur: 2.5, rate: 6, v: .25 },
  { t: AT.c4 + .4, type: 'hiss', dur: 3.5, v: .2 },
  { t: AT.c5 + 1.9, type: 'creak', v: .45 }, { t: AT.c5 + 2.5, type: 'creak', v: .4 }, { t: AT.c5 + 5.2, type: 'creak', v: .45 }, { t: AT.c5 + 5.8, type: 'creak', v: .4 },
  { t: AT.g4, type: 'pop', v: .4 }, { t: END.c6 + .5, type: 'ding', m: 79, v: .3 },
]);
