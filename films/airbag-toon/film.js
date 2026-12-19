// כרית אוויר: "עם כרית אוויר אין צורך בחגורת בטיחות". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, noodle, dot, seg, eo, ei, eio, back, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { sky: ['#5fb2ea', '#78c0ef', '#93cdf2', '#addaf5'], bld: '#d98b5f', bldS: '#b86a42', bld2: '#e6b84a', bld2S: '#c4952c', bld3: '#7f9fd0', bld3S: '#6280b3', win: '#33506e', winH: '#9cc7e6',
  asph: '#2f3238', asphS: '#26282d', line: '#f5f1e6', walk: '#c8c2b6', walkS: '#aea698', curb: '#9a948a', leaf: '#4f9a3a', leafS: '#3b7d2a', trunk: '#6e4a30',
  paint: '#d4302a', paintS: '#a3221e', paintH: '#f2685c', glass: '#86b8d6', glassS: '#5f93b5', cabin: '#2c3138', tyre: '#1f1d1e', tyreS: '#121112', rim: '#d5dbe0', rimS: '#98a2ab', chrome: '#e8edf1',
  lab: '#b9c6d3', labS: '#a3b1bf', floor: '#6f7378', floorS: '#5c6065', conc: '#b8b1a4', concS: '#9e9789', yel: '#f5c21b', bay: '#23262b', engine: '#4d535b', engineS: '#3a3f46',
  dash: '#33302e', dashS: '#221f1e', seat: '#3d4250', seatS: '#2d313c', dummy: '#f2bf1a', dummyS: '#cc9810', joint: '#33343a', bag: '#f6f1e4', bagS: '#dcd0b6', belt: '#2b2f38',
  alu: '#cdd5dc', aluS: '#9aa6b1', pellet: '#5d554b', hot: '#ff8a1c', gas: '#e4f1fa', wire: '#f0b21c', screen: '#141a1f', grid: '#2c3a46', door: '#c8ced4', doorS: '#aab2ba' };

// ───────── זמנים ─────────
const G0 = AT.c2 + .5, G1 = AT.c2 + 5.6;            // הגרף נכתב
const SPIKE = .74;                                     // איפה בגרף ההתנגשות
const T_SPIKE = lerp(G0, G1, SPIKE);
const trig = t => t >= T_SPIKE && t < AT.g3 - .3;
const PULSE1 = [AT.c3 + .3, AT.c3 + 1.4], THINK = [AT.c3 + 1.4, AT.c3 + 2.7], PULSE2 = [AT.c3 + 2.7, AT.c3 + 4.0];
const FIRE = AT.c4 + .3, INF0 = AT.c4 + 1.0, INF1 = AT.c4 + 4.0;
const S0 = AT.c6 + .3;                                 // הניסוי בלי חגורה
function crash(t) {
  if (t < AT.g3 - .3) {
    const inf = eo(seg(t, INF0, INF1)), hit = eio(seg(t, AT.c5 + 1.0, AT.c5 + 3.4)), dfl = seg(t, AT.c5 + .5, AT.c5 + 4.0) * .38;
    return { inf, dfl, belt: 1, slide: 0, lean: hit * .3, head: hit * 70, burn: seg(t, FIRE, FIRE + .4) * (1 - seg(t, INF1, INF1 + .6)), vent: t > AT.c5 + .5 ? 1 : 0, ms: msA(t) };
  }
  if (t < AT.c7 - .2) {
    const beltOff = seg(t, AT.g3 + .2, AT.g3 + 1.0);
    const inf = eo(seg(t, S0 + 1.0, S0 + 4.2)), slide = eio(seg(t, S0, S0 + 2.4));
    return { inf, dfl: 0, belt: 1 - beltOff, slide: slide * 110, lean: slide * .32, head: slide * 40, burn: seg(t, S0 + .7, S0 + 1.0) * (1 - seg(t, S0 + 4.2, S0 + 4.8)), vent: 0, hit: t > S0 + 2.4,
      ms: t < S0 ? -1 : Math.round(lerp(0, 22, seg(t, S0, S0 + 2.4))) };
  }
  return { inf: 1, dfl: .38, belt: 1, slide: 0, lean: .3, head: 70, burn: 0, vent: 1, ms: -1 };
}
function msA(t) {
  if (t < PULSE1[0] || t >= AT.g3 - .3) return -1;
  if (t < AT.c4) return Math.round(lerp(0, 12, seg(t, PULSE1[0], PULSE2[1])));
  if (t < AT.c5) return Math.round(lerp(12, 42, seg(t, INF0, INF1)));
  return Math.round(lerp(42, 90, seg(t, AT.c5 + .5, AT.c5 + 4.0)));
}

// ───────── עולם 1: הרחוב ─────────
function wheelSide(x, y, r, spin = 0) {
  shape(ell(x, y, r, r, 48), { fill: C.tyre, lw: 7, shade: () => fillOnly(ell(x + r * .25, y + r * .2, r * .8, r * .8, 30), C.tyreS, { boil: .3 }) });
  for (let k = 0; k < 28; k++) { const a = k / 28 * TAU; stroke([[x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9], [x + Math.cos(a) * r * .99, y + Math.sin(a) * r * .99]], 4, { line: '#3d3a3b', boil: .2 }); }
  shape(ell(x, y, r * .62, r * .62, 36), { fill: C.rim, lw: 6, shade: () => { fillOnly(ell(x + r * .2, y + r * .15, r * .5, r * .5, 24), C.rimS, { boil: .3 }); fillOnly(ell(x - r * .25, y - r * .3, r * .18, r * .08, 12), '#ffffff', { boil: .2 }); } });
  for (let k = 0; k < 5; k++) { const a = spin + k * TAU / 5; shape(noodle([x + Math.cos(a) * r * .16, y + Math.sin(a) * r * .16], [x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55], 0, r * .14, r * .09), { fill: C.rimS, lw: 4 }); }
  shape(ell(x, y, r * .16, r * .16, 18), { fill: C.chrome, lw: 5 });
  for (let k = 0; k < 5; k++) { const a = spin + .6 + k * TAU / 5; dot(x + Math.cos(a) * r * .1, y + Math.sin(a) * r * .1, 3.5); }
}
function car(x, y, s) {   // צד, חזית שמאלה; מקור בקרקע באמצע
  push(); translate(x, y); scale(s);
  const body = [[-455, -70], [-468, -128], [-450, -190], [-330, -205], [-195, -222], [-95, -330], [175, -338], [300, -232], [430, -214], [462, -160], [458, -70]];
  shape(spline(body, true, 6), { fill: C.paint, lw: 7, shade: () => { fillOnly(rect(-600, -112, 1200, 60), C.paintS, { boil: .3 }); fillOnly(rect(-480, -202, 940, 9), C.paintH, { boil: .3 }); fillOnly(spline([[-440, -150], [-300, -168], [-200, -170], [-200, -160], [-430, -140]], true, 4), C.paintH, { boil: .2 }); } });
  const glass = [[-180, -214], [-92, -318], [168, -322], [290, -222]];
  shape(glass, { fill: C.cabin, lw: 7, shade: () => {
    shape(ell(-120, -236, 16, 58, 20), { fill: null, lw: 8, line: '#0c0c0e' });
    fillOnly(rr(-40, -300, 70, 100, 18), '#1d2127', { boil: .3 }); fillOnly(rr(150, -300, 60, 90, 18), '#1d2127', { boil: .3 });
    for (const k of [0, 1]) fillOnly([[-110 + k * 220, -322], [-70 + k * 220, -322], [-150 + k * 220, -200], [-190 + k * 220, -200]], 'rgba(220,240,255,.32)', { boil: .2 });
    for (const k of [0, 1]) fillOnly([[-50 + k * 220, -322], [-38 + k * 220, -322], [-118 + k * 220, -200], [-130 + k * 220, -200]], 'rgba(220,240,255,.25)', { boil: .2 });
  } });
  stroke([[-100, -326], [170, -330]], 5, { line: '#1a1a1c' });
  shape(rect(36, -326, 20, 112), { fill: '#1a1a1c', lw: 5 });
  // דלתות, ידיות, מראה, פנסים, פגושים
  for (const xx of [-188, 46]) stroke([[xx, -212], [xx, -82]], 5, { line: '#6e1814' });
  stroke([[280, -222], [292, -100]], 5, { line: '#6e1814' }); stroke([[-188, -82], [292, -82]], 5, { line: '#6e1814' });
  for (const xx of [-30, 200]) shape(rr(xx, -188, 50, 13, 6), { fill: C.chrome, lw: 4 });
  shape(spline([[-198, -232], [-232, -250], [-246, -226], [-206, -212]], true, 4), { fill: C.paint, lw: 5, shade: () => fillOnly(rect(-250, -228, 60, 20), '#1d1d1f', { boil: .2 }) });
  shape(spline([[-462, -172], [-405, -188], [-388, -160], [-452, -146]], true, 4), { fill: '#fff3c4', lw: 5, shade: () => fillOnly(ell(-430, -170, 14, 8, 10), '#ffffff', { boil: .2 }) });
  shape(rr(428, -202, 32, 48, 8), { fill: '#ff3a24', lw: 5, shade: () => fillOnly(rect(428, -180, 32, 10), '#ff9a6a', { boil: .2 }) });
  shape(rr(-478, -100, 70, 40, 12), { fill: '#2a2a2d', lw: 5, shade: () => { for (let k = 0; k < 3; k++) stroke([[-470, -90 + k * 10], [-416, -90 + k * 10]], 3, { line: '#55555a' }); } });
  shape(rr(410, -100, 60, 40, 12), { fill: '#2a2a2d', lw: 5 });
  shape(rr(-300, -66, 600, 22, 8), { fill: '#2a2a2d', lw: 5 });
  for (const xx of [-300, 300]) { fillOnly(ell(xx, -70, 106, 100, 30), '#121012', { boil: .3 }); wheelSide(xx, -70, 86, .3); }
  pop();
}
const CARX = 960, CARY = 1450, CS = 1.7, WHEEL = [CARX - 120 * CS, CARY - 236 * CS];
function street(t) {
  K.bands(C.sky, -900, 760);
  for (const [x, w, h, c, cS] of [[-420, 380, 760, C.bld, C.bldS], [-20, 300, 600, C.bld3, C.bld3S], [300, 420, 860, C.bld2, C.bld2S], [740, 340, 660, C.bld, C.bldS], [1100, 400, 780, C.bld3, C.bld3S]]) {
    const y0 = 1060 - h;
    shape(rect(x, y0, w, h), { fill: c, lw: 7, shade: () => { fillOnly(rect(x + w - 60, y0, 70, h), cS, { boil: .3 }); fillOnly(rect(x, y0, w, 22), cS, { boil: .3 });
      for (let yy = y0 + 60; yy < 1000; yy += 120) for (let xx = x + 40; xx < x + w - 70; xx += 90) { fillOnly(rect(xx, yy, 50, 70), C.win, { boil: .3 }); fillOnly(rect(xx + 6, yy + 6, 12, 40), C.winH, { boil: .2 }); } } });
  }
  // עץ על המדרכה הרחוקה
  shape(rect(150, 780, 34, 300), { fill: C.trunk, lw: 6 }); shape(K.curls(165, 720, 130, 10, 18), { fill: C.leaf, lw: 7, shade: () => fillOnly(ell(215, 770, 110, 90, 20), C.leafS, { boil: .3 }) });
  fillOnly(rect(-800, 1060, 2800, 40), C.walkS, { boil: 0 }); stroke([[-800, 1060], [2000, 1060]], 5);
  fillOnly(rect(-800, 1100, 2800, 350), C.asph, { boil: 0 }); stroke([[-800, 1100], [2000, 1100]], 6);
  for (let k = 0; k < 40; k++) dot(-700 + hash(k * 3.3) * 2600, 1120 + hash(k * 7.1) * 320, 3, C.asphS);
  for (let x = -800; x < 2000; x += 260) fillOnly(rect(x, 1235, 140, 14), C.line, { boil: .2 });
  // מכונית אחרת עוברת ברקע
  const ox = 1700 - ((t * 280) % 3400);
  push(); translate(ox, 1180); scale(.5); shape(spline([[-450, -70], [-440, -190], [-200, -215], [-90, -320], [170, -325], [300, -220], [440, -200], [450, -70]], true, 5), { fill: '#2e6fc4', lw: 12, shade: () => fillOnly(rect(-500, -120, 1000, 60), '#1f55a0', { boil: .3 }) });
  fillOnly([[-170, -214], [-85, -305], [160, -308], [280, -222]], C.cabin, { boil: .2 });
  for (const xx of [-300, 300]) shape(ell(xx, -70, 80, 80, 24), { fill: C.tyre, lw: 12 }); pop();
  fillOnly(rect(-800, 1450, 2800, 44), C.curb, { boil: 0 }); stroke([[-800, 1450], [2000, 1450]], 6); stroke([[-800, 1494], [2000, 1494]], 5);
  fillOnly(rect(-800, 1494, 2800, 800), C.walk, { boil: 0 });
  for (let k = 0; k < 5; k++) stroke([[-800, 1540 + k * k * 18 + k * 30], [2000, 1540 + k * k * 18 + k * 30]], 4, { line: C.walkS, boil: .3 });
  for (let x = -800; x < 2000; x += 200) stroke([[x, 1494], [x - 80, 2000]], 4, { line: C.walkS, boil: .3 });
  car(CARX, CARY, CS);
}

// ───────── עולם 2: חתך במעבדת ריסוק ─────────
const HUB = [470, 880], AX = -.45;
const SENS = [-760, 975], ECU = [380, 1300, 170, 100];
const WIRE1 = [[SENS[0], SENS[1] + 70], [-760, 1395], [ECU[0] - 10, 1395], [ECU[0] + 20, 1370]];
const WIRE2 = [[ECU[0] + 120, ECU[1]], [ECU[0] + 130, 1080], [HUB[0] - 110, HUB[1] + 70], [HUB[0] - 20, HUB[1] + 14]];
const W1 = K.path(WIRE1), W2 = K.path(WIRE2);
function lab(t) {
  K.screenRect(C.lab);
  for (let x = -1800; x < 2600; x += 300) stroke([[x, -800], [x, 1640]], 4, { line: C.labS, boil: .3 });
  for (const y of [-300, 200]) stroke([[-1800, y], [2600, y]], 4, { line: C.labS, boil: .3 });
  for (let x = -1500; x < 2400; x += 600) shape(rr(x, -420, 260, 40, 10), { fill: '#fffbe6', lw: 6 });
  // פס אזהרה בקיר
  for (let k = 0; k < 40; k++) fillOnly([[-1800 + k * 110, 1560], [-1745 + k * 110, 1560], [-1785 + k * 110, 1640], [-1840 + k * 110, 1640]], k % 2 ? C.yel : INK, { boil: .2 });
  fillOnly(rect(-1800, 1640, 4400, 900), C.floor, { boil: 0 }); stroke([[-1800, 1640], [2600, 1640]], 7); stroke([[-1800, 1560], [2600, 1560]], 5);
  for (let k = 0; k < 5; k++) stroke([[-1800, 1690 + k * k * 20 + k * 30], [2600, 1690 + k * k * 20 + k * 30]], 4, { line: C.floorS, boil: .4 });
  // קיר הבטון שהמכונית פוגעת בו
  shape(rect(-1400, 700, 490, 940), { fill: C.conc, lw: 8, shade: () => { fillOnly(rect(-1000, 700, 110, 940), C.concS, { boil: .3 });
    for (let k = 0; k < 7; k++) fillOnly([[-1400, 760 + k * 120], [-910, 700 + k * 120], [-910, 760 + k * 120], [-1400, 820 + k * 120]], k % 2 ? C.yel : INK, { boil: .3 }); } });
}
const GR = [-880, 560, 330, 230];
function graph(t) {   // צג במעבדה: האטת הרכב לאורך הזמן
  const [x0, y0, w, h] = GR;
  shape(rr(x0 - 18, y0 - 18, w + 36, h + 36, 16), { fill: '#3b4148', lw: 7 });
  for (const [bx, by] of [[x0 - 6, y0 - 6], [x0 + w + 6, y0 - 6], [x0 - 6, y0 + h + 6], [x0 + w + 6, y0 + h + 6]]) dot(bx, by, 4, '#8a939c');
  fillOnly(rect(x0, y0, w, h), C.screen, { boil: 0 });
  for (let k = 1; k < 4; k++) stroke([[x0, y0 + k * h / 4], [x0 + w, y0 + k * h / 4]], 3, { line: C.grid, boil: .2 });
  const thY = y0 + h * .42;
  for (let k = 0; k < 9; k++) stroke([[x0 + k * 36 + 6, thY], [x0 + k * 36 + 24, thY]], 6, { line: '#ff5a48', boil: .2 });
  const u = t < AT.g3 - .3 ? seg(t, G0, G1) : 0, f = v => .04 + Math.exp(-Math.pow((v - .34) / .07, 2)) * .3 + Math.exp(-Math.pow((v - SPIKE) / .035, 2)) * .95 + Math.sin(v * 60) * .012;
  const pts = []; for (let v = 0; v <= u + 1e-6; v += .01) pts.push([x0 + 10 + v * (w - 20), y0 + h - 12 - f(v) * (h - 26)]);
  if (pts.length > 1) stroke(pts, 7, { line: '#5dff8a', boil: .3 });
  if (u > .45) K.tag('בלימה', x0 + w * .3, y0 + h + 52, { size: 30, bg: '#ffffff', fill: INK });
  if (u > .8) K.tag('התנגשות', x0 + w * .8, y0 + h + 52, { size: 30, bg: '#ffd0bf', fill: INK });
}
function carCut(t, st) {
  fillOnly([[-880, 1000], [60, 930], [60, 1440], [-880, 1440]], C.bay, { boil: 0 });
  // דופן הדלת הרחוקה: לוחות, ידית, רמקול
  shape([[60, 930], [430, 480], [1300, 470], [1300, 1440], [60, 1440]], { fill: C.door, lw: 0, line: null, shade: () => { fillOnly(rect(60, 1180, 1300, 260), C.doorS, { boil: .3 }); } });
  shape([[440, 520], [1000, 510], [1000, 840], [440, 860]], { fill: C.glass, lw: 6, shade: () => { fillOnly(rect(440, 760, 600, 120), C.glassS, { boil: .3 }); fillOnly([[520, 510], [590, 510], [500, 860], [440, 860]], 'rgba(255,255,255,.4)', { boil: .2 }); fillOnly([[630, 510], [650, 510], [560, 860], [540, 860]], 'rgba(255,255,255,.3)', { boil: .2 }); } });
  shape(rr(440, 880, 820, 300, 16), { fill: '#a9b1b9', lw: 6, shade: () => { fillOnly(rect(440, 1100, 820, 90), '#8f98a2', { boil: .3 }); } });
  shape(rr(600, 950, 130, 26, 12), { fill: C.chrome, lw: 4 });
  shape(ell(820, 1110, 50, 50, 24), { fill: '#33373e', lw: 5, shade: () => { for (let k = 0; k < 3; k++) stroke(ell(820, 1110, 12 + k * 12, 12 + k * 12, 18), 2, { line: '#555a62' }); } });
  // הגג, עמוד ה-A, הרצפה: קצה הפח בצבע הרכב
  K.tube([[1300, 470], [430, 480], [60, 930]], 26, C.paint, C.paintH);
  K.tube([[-890, 1400], [1300, 1400]], 30, C.paint, C.paintH);
  for (let k = 0; k < 16; k++) stroke([[-860 + k * 58, 998 - k * 4.4], [-830 + k * 58, 996 - k * 4.4]], 12, { line: C.paint, boil: .4 });   // מכסה המנוע הוסר: קו רפאים
  shape(rect(40, 930, 34, 470), { fill: '#4b5058', lw: 6 });
  // מנוע
  shape(rr(-620, 1060, 430, 320, 20), { fill: C.engine, lw: 7, shade: () => { fillOnly(rect(-280, 1040, 100, 360), C.engineS, { boil: .3 }); for (let k = 0; k < 4; k++) { fillOnly(rr(-590 + k * 98, 1090, 70, 50, 10), '#6c737c', { boil: .3 }); dot(-555 + k * 98, 1115, 6, '#2a2d31'); } for (let k = 0; k < 6; k++) stroke([[-600, 1180 + k * 30], [-300, 1180 + k * 30]], 3, { line: '#3f444b' }); } });
  shape(rr(-640, 1040, 470, 34, 10), { fill: '#c8352d', lw: 6, shade: () => fillOnly(rect(-640, 1040, 470, 8), '#ff7a6a', { boil: 0 }) });
  for (let k = 0; k < 6; k++) { shape(ell(-610 + k * 84, 1057, 9, 9, 10), { fill: C.chrome, lw: 3 }); }
  shape(rr(-330, 1018, 50, 26, 8), { fill: '#f2c21b', lw: 4 });                                          // מכסה השמן
  // רצועה וגלגלות בחזית המנוע
  for (const [x, y, r] of [[-560, 1300, 46], [-470, 1180, 30], [-560, 1150, 34]]) { shape(ell(x, y, r, r, 24), { fill: '#9aa3ad', lw: 5, shade: () => fillOnly(ell(x + r * .3, y + r * .3, r * .7, r * .7, 16), '#737c86', { boil: .2 }) }); dot(x, y, 6); }
  stroke([[-606, 1300], [-594, 1150], [-526, 1116], [-440, 1180], [-514, 1300], [-560, 1346], [-606, 1300]], 7, { line: '#1d1d1f' });
  // צינור הרדיאטור
  K.tube([[-780, 1110], [-720, 1080], [-640, 1100]], 16, '#26282b', '#4a4d52');
  K.tube([[-780, 1330], [-700, 1360], [-620, 1340]], 16, '#26282b', '#4a4d52');
  // מצבר
  shape(rr(-170, 1210, 120, 120, 10), { fill: '#2b2e33', lw: 6, shade: () => fillOnly(rect(-170, 1210, 120, 26), '#3e7bd6', { boil: 0 }) });
  shape(rr(-160, 1192, 24, 20, 4), { fill: '#e03a2a', lw: 4 }); shape(rr(-86, 1192, 24, 20, 4), { fill: '#2a2a2a', lw: 4 });
  shape(rect(-830, 1040, 50, 330), { fill: '#3b3f45', lw: 6, shade: () => { for (let k = 0; k < 12; k++) stroke([[-830, 1060 + k * 26], [-780, 1060 + k * 26]], 3, { line: '#8a919a' }); } });
  shape(rr(-910, 1150, 46, 230, 12), { fill: C.alu, lw: 7, shade: () => fillOnly(rect(-880, 1140, 20, 260), C.aluS, { boil: .3 }) });
  fillOnly(ell(-470, 1470, 220, 200, 40), '#121012', { boil: .3 }); wheelSide(-470, 1470, 170, 0);
  // לוח מחוונים, דוושה, מושב
  shape([[60, 930], [400, 946], [446, 990], [440, 1080], [60, 1080]], { fill: C.dash, lw: 7, shade: () => { fillOnly(rect(60, 1040, 400, 60), C.dashS, { boil: .3 }); stroke([[80, 1000], [420, 1010]], 3, { line: '#4a4644' });
    fillOnly(rr(300, 960, 110, 40, 10), '#141a20', { boil: 0 }); fillOnly(rr(306, 966, 50, 28, 8), '#2fa3e8', { boil: 0, alpha: .8 }); for (let k = 0; k < 4; k++) stroke([[120 + k * 22, 1010], [120 + k * 22, 1050]], 5, { line: '#1a1817' }); } });
  stroke([[90, 942], [380, 952]], 3, { line: '#5c5856' });
  stroke([[200, 1080], [215, 1300]], 10, { line: '#5f646b' }); shape(rr(190, 1290, 56, 22, 8), { fill: '#3c4046', lw: 5 });
  shape(spline([[880, 1320], [1100, 1320], [1130, 1250], [1080, 1230], [880, 1240]], true, 5), { fill: C.seat, lw: 7, shade: () => fillOnly(rect(880, 1290, 260, 40), C.seatS, { boil: .3 }) });
  shape(spline([[1010, 1250], [1090, 1250], [1060, 760], [990, 740], [960, 790]], true, 5), { fill: C.seat, lw: 7, shade: () => { fillOnly(rect(1050, 700, 60, 600), C.seatS, { boil: .3 }); for (let k = 0; k < 5; k++) stroke([[985 + k * 3, 840 + k * 80], [1060, 840 + k * 80]], 3, { line: C.seatS }); } });
  shape(rr(990, 640, 80, 110, 26), { fill: C.seat, lw: 7 }); shape(rect(1008, 750, 10, 20), { fill: C.chrome, lw: 4 });
  shape(rect(1000, 1320, 40, 80), { fill: '#4b5058', lw: 5 });
  // חיישן ההתנגשות: מסה קטנה בין שני קפיצים
  const tr = trig(t), u = seg(t, G0, G1), acc = t < AT.g3 - .3 ? Math.exp(-Math.pow((u - .34) / .07, 2)) * .3 + Math.exp(-Math.pow((u - SPIKE) / .04, 2)) + (tr ? .8 : 0) : 0;
  const sx = SENS[0], sy = SENS[1];
  shape(rr(sx - 80, sy - 55, 160, 110, 14), { fill: '#24282c', lw: 7 });
  for (const [bx, by] of [[sx - 68, sy - 43], [sx + 68, sy - 43], [sx - 68, sy + 43], [sx + 68, sy + 43]]) dot(bx, by, 4, '#8a939c');
  fillOnly(rr(sx - 60, sy - 36, 120, 72, 8), '#eef2f5', { boil: .2 });
  const mx = sx - Math.min(1, acc) * 36;
  for (const [a, b] of [[sx - 58, mx - 18], [mx + 18, sx + 58]]) { const p = []; for (let k = 0; k <= 8; k++) p.push([lerp(a, b, k / 8), sy + (k > 0 && k < 8 ? (k % 2 ? -14 : 14) : 0)]); stroke(p, 4, { line: '#6a727c', boil: .3 }); }
  shape(rr(mx - 18, sy - 20, 36, 40, 6), { fill: P.brass, lw: 5 });
  shape(ell(sx + 50, sy - 70, 14, 14, 14), { fill: tr ? '#ff3a24' : '#5a5f66', lw: 5 });
  // חוטים ופולסים
  K.tube(WIRE1, 8, C.wire); K.tube(WIRE2, 8, C.wire);
  for (const [w, [a, b]] of [[W1, PULSE1], [W2, PULSE2]]) { const k = seg(t, a, b); if (k > 0 && k < 1 && t < AT.g3 - .3) for (let j = 0; j < 4; j++) { const v = clamp(k - j * .04, 0, .999), [x, y] = w.at(v); dot(x, y, 18 - j * 3, INK); dot(x, y, 13 - j * 3, '#fff36a'); } }
  // יחידת הבקרה
  const [ex, ey, ew, eh] = ECU, think = t > THINK[0] && t < THINK[1];
  shape(rr(ex, ey, ew, eh, 12), { fill: C.alu, lw: 7, shade: () => { fillOnly(rect(ex + ew - 40, ey - 10, 50, eh + 20), C.aluS, { boil: .3 }); for (let k = 0; k < 4; k++) stroke([[ex + 110, ey + 50 + k * 12], [ex + 125, ey + 50 + k * 12]], 3, { line: C.aluS }); } });
  for (const [bx, by] of [[ex + 10, ey + 10], [ex + ew - 10, ey + 10], [ex + 10, ey + eh - 10], [ex + ew - 10, ey + eh - 10]]) dot(bx, by, 4, '#6a737c');
  shape(rr(ex + ew - 20, ey + 40, 34, 46, 6), { fill: '#2a2d32', lw: 5, shade: () => { for (let k = 0; k < 3; k++) dot(ex + ew - 3, ey + 52 + k * 12, 3, '#d9b24a'); } });
  shape(rr(ex + 30, ey + 20, 70, 56, 6), { fill: '#1d2a22', lw: 5, shade: () => { for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) if (think && hash(Math.floor(t * 12) + k * 3 + j) > .45) fillOnly(rect(ex + 38 + k * 20, ey + 26 + j * 16, 14, 10), '#ffd84a', { boil: 0 }); } });
  shape(ell(ex + 135, ey + 24, 11, 11, 12), { fill: t > THINK[1] - .3 && t < AT.g3 - .3 ? '#ff3a24' : think && Math.floor(t * 8) % 2 ? '#ffd84a' : '#5a5f66', lw: 4 });
}
function wheelAndBag(t, st) {
  push(); translate(HUB[0], HUB[1]); rotate(AX);
  shape(rect(-230, -22, 230, 44), { fill: '#454a52', lw: 7, shade: () => fillOnly(rect(-230, 6, 230, 20), '#30343a', { boil: .3 }) });
  shape(rr(-150, -36, 60, 72, 10), { fill: '#2f3238', lw: 6 });
  shape(ell(18, 0, 30, 200, 30), { fill: '#1f1d1e', lw: 7, shade: () => fillOnly(ell(10, -60, 10, 90, 16), '#4a4748', { boil: .2 }) });
  shape(rect(0, -30, 18, 60), { fill: '#3a3d42', lw: 5 });
  for (const sy of [-1, 1]) shape([[6, sy * 40], [26, sy * 40], [26, sy * 176], [12, sy * 176]], { fill: '#2c2a2b', lw: 5 });
  fillOnly(ell(30, -120, 6, 40, 10), '#ffffff', { alpha: .35, boil: 0 });
  // המודול: מצת, מכל עם כדוריות הדלק המוצק, השק המקופל
  shape(rr(18, -82, 62, 164, 12), { fill: '#26282b', lw: 7 });
  const burn = st.burn, inf = st.inf;
  shape(rr(22, -44, 40, 88, 10), { fill: C.alu, lw: 6, shade: () => {
    for (let k = 0; k < 12; k++) { const px = 30 + (k % 3) * 11, py = -36 + Math.floor(k / 3) * 22, r = 6 * (1 - Math.min(1, inf * 2) * .8); if (r > 1) fillOnly(ell(px, py, r, r, 10), burn > 0 ? C.hot : C.pellet, { boil: .3 }); } } });
  shape(rr(4, -10, 20, 20, 5), { fill: P.brass, lw: 5 });
  if (burn > 0 && burn < 1) for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + q12(t) * 3, r = 30 + 12 * Math.sin(q12(t) * 20 + k); stroke([[14, 0], [14 + Math.cos(a) * r, Math.sin(a) * r]], 5, { line: '#ffd84a' }); }
  if (inf < .02) { fillOnly(rr(62, -76, 18, 152, 6), C.bag, { boil: .2 }); for (let k = 0; k < 5; k++) stroke([[64, -70 + k * 30], [78, -58 + k * 30], [64, -46 + k * 30]], 5, { line: C.bagS }); }
  const op = eo(seg(inf, 0, .2)) * 1.4;
  for (const sy of [-1, 1]) { push(); translate(80, sy * 82); rotate(sy * op); shape(rr(-6, sy > 0 ? -84 : 2, 16, 82, 6), { fill: '#33302e', lw: 6 }); pop(); }
  if (inf > .02) {
    const sz = inf * (1 - st.dfl), cx = 80 + 120 * eo(inf) - st.dfl * 30, rx = 22 + 92 * sz, ry = 40 + 150 * Math.min(1, inf * 1.2) * (1 - st.dfl * .6);
    const pts = [];
    for (let k = 0; k < 44; k++) { const a = k / 44 * TAU, w = 1 + (st.dfl > 0 ? .05 * Math.sin(a * 7 + q12(t) * 4) : .03 * Math.sin(a * 5 + q12(t) * 9)); pts.push([cx + Math.cos(a) * rx * w, Math.sin(a) * ry * w]); }
    shape(pts, { fill: C.bag, lw: 7, shade: () => { fillOnly(ell(cx + rx * .35, ry * .2, rx * .7, ry * .8, 24), C.bagS, { boil: .3 });
      stroke(quad([cx - rx * .6, -ry * .5], [cx, -ry * .2], [cx + rx * .5, -ry * .6]), 3, { line: C.bagS }); stroke(quad([cx - rx * .5, ry * .45], [cx, ry * .25], [cx + rx * .6, ry * .5]), 3, { line: C.bagS });
      const n = st.vent && inf >= 1 ? 10 : 28;
      for (let k = 0; k < n; k++) { const ph = (q12(t) * (inf < 1 ? 1.6 : .5) + hash(k * 3.7)) % 1, a = (hash(k * 1.9) - .5) * 2.6;
        const x = 70 + Math.cos(a) * (cx - 70 + rx * .8) * ph, y = Math.sin(a) * ry * .85 * ph;
        dot(x, y, 9, INK); dot(x, y, 6.5, C.gas); } } });
    if (st.vent) for (const sy of [-1, 1]) { const vx = cx - rx * .45, vy = sy * ry * .88;
      shape(ell(vx, vy, 11, 8, 12), { fill: '#6e6558', lw: 4 });
      for (let k = 0; k < 4; k++) { const ph = (q12(t) * 1.2 + k / 4) % 1; shape(ell(vx - ph * 50, vy + sy * ph * 130, 10 + ph * 26, 8 + ph * 20, 14), { fill: C.gas, lw: 4, alpha: 1 - ph }); } }
  }
  pop();
}
function dummy(t, st) {
  const hip = [930 - st.slide, 1235], lean = st.lean, sh = [hip[0] - Math.sin(lean + .12) * 330, hip[1] - Math.cos(lean + .12) * 330];
  const head = [sh[0] - 20 - st.head * .3, sh[1] - 100 + st.head * .25];
  const knee = [720 - st.slide * .5, 1200], foot = [650 - st.slide * .2, 1380];
  const limb = (a, b, w) => shape(noodle(a, b, 0, w, w * .9), { fill: C.dummy, lw: 7 });
  limb(hip, knee, 70); limb(knee, foot, 54); shape(rr(foot[0] - 50, foot[1] - 10, 80, 30, 10), { fill: C.joint, lw: 6 });
  shape(ell(knee[0], knee[1], 26, 26, 16), { fill: C.joint, lw: 5 });
  shape(noodle(hip, sh, 0, 120, 130), { fill: C.dummy, lw: 7, shade: () => { fillOnly(ell(hip[0] + 60, hip[1] - 160, 50, 220, 20), C.dummyS, { boil: .3 }); for (let k = 0; k < 3; k++) { const v = .3 + k * .2; stroke([[lerp(hip[0], sh[0], v) - 50, lerp(hip[1], sh[1], v)], [lerp(hip[0], sh[0], v) + 50, lerp(hip[1], sh[1], v) + 6]], 4, { line: C.dummyS }); } } });
  stroke([sh, [head[0] + 10, head[1] + 40]], 34, { line: C.joint });
  shape(ell(head[0], head[1], 64, 72, 30), { fill: C.dummy, lw: 7, shade: () => { fillOnly([[head[0], head[1]], [head[0] + 70, head[1]], [head[0] + 70, head[1] - 80], [head[0], head[1] - 80]], INK, { boil: .2 }); fillOnly([[head[0], head[1]], [head[0] - 70, head[1]], [head[0] - 70, head[1] + 80], [head[0], head[1] + 80]], INK, { boil: .2 }); } });
  shape(ell(head[0], head[1], 22, 22, 16), { fill: C.dummy, lw: 5 });
  shape(ell(sh[0] + 6, sh[1] + 30, 26, 26, 16), { fill: C.joint, lw: 5, shade: () => dot(sh[0] + 6, sh[1] + 30, 7, '#8a8f99') });
  shape(ell(hip[0], hip[1] - 10, 30, 30, 16), { fill: C.joint, lw: 5, shade: () => dot(hip[0], hip[1] - 10, 8, '#8a8f99') });
  fillOnly(ell(head[0] - 30, head[1] - 40, 12, 8, 10), '#ffffff', { alpha: .6, boil: 0 });
  const hand = [HUB[0] + 70, HUB[1] + 110];
  shape(noodle([sh[0] + 6, sh[1] + 30], hand, -30, 44, 38), { fill: C.dummy, lw: 7 });
  shape(ell(hand[0], hand[1], 22, 22, 14), { fill: C.joint, lw: 5 });
  if (st.belt > .01) {
    const top = [1000, 780], a = [sh[0] + 40, sh[1] + 10], b = [hip[0] - 40, hip[1] - 20], k = st.belt;
    const p1 = [lerp(top[0], a[0], k), lerp(top[1], a[1], k)], p2 = [lerp(top[0], b[0], k), lerp(top[1], b[1], k)];
    stroke([top, p1, p2], 30, { line: INK }); stroke([top, p1, p2], 20, { line: C.belt });
    if (k > .9) { stroke([[b[0] + 10, b[1] + 4], [hip[0] + 90, hip[1] + 6]], 30, { line: INK }); stroke([[b[0] + 10, b[1] + 4], [hip[0] + 90, hip[1] + 6]], 20, { line: C.belt }); shape(rr(b[0] - 14, b[1] - 12, 34, 26, 6), { fill: C.chrome, lw: 5 }); }
  }
  return head;
}
// שעון עצר על המסך: אלפיות שנייה מרגע הפגיעה
function stopwatch(ms) {
  if (ms < 0) return;
  const g = K.g, x = 130, y = 1330; g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = 'rgba(27,20,34,.75)'; g.beginPath(); g.roundRect(x, y, 300, 150, 28); g.fill();
  g.strokeStyle = '#ff5a48'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(x + 66, y + 52, 32, 0, TAU); g.stroke();
  g.beginPath(); g.moveTo(x + 66, y + 52); const a = -Math.PI / 2 + ms / 60 * TAU; g.lineTo(x + 66 + Math.cos(a) * 24, y + 52 + Math.sin(a) * 24); g.stroke();
  g.direction = 'ltr'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '800 64px Heebo'; g.fillStyle = '#fff'; g.fillText(String(ms), x + 122, y + 54);
  g.direction = 'rtl'; g.textAlign = 'center'; g.font = '700 30px Heebo'; g.fillStyle = '#ffd0bf'; g.fillText('אלפיות שנייה', x + 150, y + 118);
}

// ───────── מצלמה ─────────
const WIDE = [200, 1050, .5];
const SENSOR = [-560, 800, 1.35], FOOT = [330, 1120, 1.05], HUBC = [400, 900, 1.25], BAGC = [740, 880, 1.4], SIDE = [480, 960, 1.0], GCLOSE = [215, 860, 2.6];
const SH = [...K.introShots([580, 1170, .86], [520, 1250, 1.1], WHEEL),
  [PT.sw, WIDE, [200, 1050, .55]],
  [AT.c2 + .1, SENSOR, [-560, 790, 1.4]],
  [AT.g2 - .1, [-340, 940, 2.3], [-340, 940, 2.35]],
  [AT.c3, FOOT, [340, 1110, 1.1]],
  [AT.c4, HUBC, [420, 890, 1.22]],
  [AT.c5, BAGC, [740, 880, 1.45]],
  [AT.g3 - .3, GCLOSE, [215, 860, 2.65]],
  [AT.c6, SIDE, [485, 960, 1.02]],
  [AT.g4 - .05, GCLOSE, [215, 860, 2.7]],
  [AT.c7 - .2, [500, 1000, .9], [500, 990, .95]]];
K.shake(T_SPIKE, .5, 20); K.shake(S0 + 2.4, .5, 26); K.shake(AT.g4, .4, 14);

function cast(t) {
  if (t < AT.c3) return { c: [-450, 1060, .38], g: [-320, 1060, .38, -1] };
  if (t < AT.c4) return { c: [100, 1400, .4], g: [270, 1400, .4, -1] };
  return { c: [130, 932, .3], g: [225, 940, .3, -1] };
}

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    street(t);
    K.CUBE(300, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(500, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    K.portalAt(WHEEL[0], WHEEL[1], t, 110);
  } else {
    const st = crash(t);
    lab(t); graph(t); carCut(t, st);
    const head = dummy(t, st);
    wheelAndBag(t, st);
    if (st.hit) { const k = env(t, S0 + 2.4, S0 + 3.8, .05, .6), hx = head[0] - 70, hy = head[1];
      if (k > 0) { const p = []; for (let i = 0; i < 16; i++) { const r = (i % 2 ? 40 : 90) * k; p.push([hx + Math.cos(i / 16 * TAU) * r, hy + Math.sin(i / 16 * TAU) * r]); } shape(p, { fill: '#ffdd33', lw: 6, shade: () => fillOnly(ell(hx, hy, 34 * k, 34 * k, 16), '#ff3a24', { boil: .3 }) }); } }
    const { c, g } = cast(t), panic = t >= S0 + 2.3 && t < AT.c7;
    K.CUBE(c[0], c[1], c[2], 1, t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: t >= AT.c4 ? [.9, -.1] : [.5, -.5] });
    K.GUY(g[0], g[1], g[2], g[3], t, { mood: panic ? 'panic' : t >= AT.c7 ? 'calm' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.6] });
    // הבחור חוגר את עצמו
    if (t > AT.g4 + .25) { const [x, y, s] = g, k = eo(seg(t, AT.g4 + .25, AT.g4 + .6)), a = [x - 75 * s, y - 440 * s], b = [lerp(a[0], x + 70 * s, k), lerp(a[1], y - 250 * s, k)];
      stroke([a, b], 44 * s, { line: INK }); stroke([a, b], 30 * s, { line: '#55606e' }); }
  }
  pop();
  if (t >= PT.sw) stopwatch(crash(t).ms);
}
K.run(render, [
  { t: .3, type: 'rumble', dur: 4, v: .12 }, { t: 2.0, type: 'whoosh', dur: 1.4, v: .25 },
  { t: lerp(G0, G1, .34), type: 'creak', v: .3 },
  { t: T_SPIKE, type: 'crash', v: .7 },
  { t: PULSE1[0], type: 'sweep', dur: 1.1, f0: 600, f1: 1400, v: .12 },
  { t: THINK[0], type: 'beep', v: .3 }, { t: THINK[0] + .5, type: 'beep', v: .3 }, { t: THINK[1] - .3, type: 'ding', m: 84, v: .3 },
  { t: PULSE2[0], type: 'sweep', dur: 1.3, f0: 700, f1: 1600, v: .12 },
  { t: FIRE, type: 'pop', v: .7 }, { t: INF0, type: 'whoosh', dur: 2.6, v: .6 }, { t: INF0 + .1, type: 'hiss', dur: 2.6, v: .25 },
  { t: AT.c5 + .5, type: 'hiss', dur: 3.6, v: .3 }, { t: AT.c5 + 1.8, type: 'thump', v: .5 },
  { t: AT.g3 + .3, type: 'clack', v: .5 },
  { t: S0 + .9, type: 'pop', v: .6 }, { t: S0 + 1.1, type: 'whoosh', dur: 2.4, v: .5 }, { t: S0 + 2.4, type: 'crash', v: .6 },
  { t: AT.g4 + .3, type: 'clack', v: .7 },
]);
