// ממיר קטליטי: "הממיר מנקה את הפליטה מהרגע שמתניעים". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, quad, dot, seg, eo, eio, lerp, clamp, hash, TAU, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { car: '#d8261f', carS: '#a3150f', carT: '#ff6a55', glass: '#25465e', glassH: '#9cc6e0', tyre: '#1f1e21', tyreS: '#141315', rim: '#c5cad0', rimS: '#959ca4',
  trim: '#2c2c2f', pipe: '#a7b0ba', pipeS: '#76808b', pipeH: '#eef2f6', can: '#b8c1cb', canS: '#86909b', asphalt: '#34363d', asphaltS: '#27292f', line: '#e9e6dc',
  sky: ['#3f93db', '#5aa6e3', '#79b9ea', '#9fcdf0'], bld: '#c9b8a0', bldS: '#ad9b82', win: '#6f8797', walk: '#b8b2a6', walkS: '#9d978b',
  under: '#4f6477', floor: '#2b2f36', floorS: '#20242a', cer: '#e8b95c', cerS: '#c18f36', pt: '#eef1f3', rh: '#a8bde6',
  chHot: '#ffb070', chCold: '#93c3e6', C: '#38363a', O: '#e0453a', N: '#3f78d8', H: '#ffffff', smoke: '#c7cacf' };

// ───────── זמנים ─────────
// חום הזרז: חם בהסבר, מתקרר בשאלה על נסיעה קצרה, מתחמם שוב בסיום
const heat = t => t < AT.g3 + .3 ? 1 : t < AT.c7 - .3 ? 1 - eio(seg(t, AT.g3 + .3, AT.c6 + .6)) : eio(seg(t, AT.c7 - .3, AT.c7 + 2.2));
const tempOf = t => t < AT.g3 + .3 ? 300 : t < AT.c7 - .3 ? Math.round(lerp(300, 20, eio(seg(t, AT.g3 + .3, AT.c6 + .6))) + (t > AT.c6 + 1 ? 50 * eio(seg(t, AT.c6 + 1, AT.g4 + 1)) : 0)) : Math.round(lerp(70, 300, eio(seg(t, AT.c7 - .3, AT.c7 + 2.2))));
const mixC = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };

// ───────── מולקולות ─────────
const ATOM = 10;
function atom(x, y, col, r = ATOM) { dot(x, y, r + 3, INK); dot(x, y, r, col); }
function mol(type, x, y, a = 0, k = 1) {
  const r = ATOM * k, d = r * 1.55, c = Math.cos(a), s = Math.sin(a), at = (u, v, col, rr_ = r) => atom(x + u * c - v * s, y + u * s + v * c, col, rr_);
  if (type === 'CO') { at(-d / 2, 0, C.C); at(d / 2, 0, C.O); }
  else if (type === 'CO2') { at(-d, 0, C.O); at(d, 0, C.O); at(0, 0, C.C); }
  else if (type === 'HC') { at(-d * .8, -d * .7, C.H, r * .6); at(d * .8, d * .7, C.H, r * .6); at(-d * 1.2, d * .5, C.H, r * .6); at(d * 1.2, -d * .5, C.H, r * .6); at(-d / 2, 0, C.C); at(d / 2, 0, C.C); }
  else if (type === 'H2O') { at(-d * .8, -d * .55, C.H, r * .65); at(d * .8, -d * .55, C.H, r * .65); at(0, 0, C.O); }
  else if (type === 'NO') { at(-d / 2, 0, C.N); at(d / 2, 0, C.O); }
  else if (type === 'N2') { at(-d / 2, 0, C.N); at(d / 2, 0, C.N); }
  else if (type === 'O2') { at(-d / 2, 0, C.O); at(d / 2, 0, C.O); }
}
function spark(x, y, k) {
  if (k <= 0) return;
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r0 = 20, r1 = 20 + 22 * k; stroke([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], 5, { line: '#fff3b0', boil: .3 }); }
}

// ───────── הרכב (פתיחה) ─────────
function wheel(x, y, r) {
  shape(ell(x, y, r, r, 48), { fill: C.tyre, lw: 7, shade: () => fillOnly(ell(x + r * .2, y + r * .2, r * .85, r * .85, 30), C.tyreS, { boil: .3 }) });
  for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; stroke([[x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9], [x + Math.cos(a) * r * .99, y + Math.sin(a) * r * .99]], 3, { line: '#3a393d', boil: .2 }); }
  shape(ell(x, y, r * .66, r * .66, 36), { fill: '#3b3c40', lw: 5 });
  shape(ell(x, y, r * .6, r * .6, 36), { fill: C.rim, lw: 5, shade: () => fillOnly(ell(x + r * .22, y + r * .2, r * .5, r * .5, 24), C.rimS, { boil: .3 }) });
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2, b = a + .62; shape([[x + Math.cos(a) * r * .2, y + Math.sin(a) * r * .2], [x + Math.cos(a) * r * .56, y + Math.sin(a) * r * .56], [x + Math.cos(b) * r * .56, y + Math.sin(b) * r * .56], [x + Math.cos(b) * r * .2, y + Math.sin(b) * r * .2]], { fill: '#2a2b2f', lw: 4 }); }
  shape(ell(x, y, r * .18, r * .18, 18), { fill: C.rimS, lw: 5 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; dot(x + Math.cos(a) * r * .1, y + Math.sin(a) * r * .1, 3.5, INK); }
  stroke(K.arc(x, y, r * .54, r * .54, -2.4, -1.6, 8), 5, { line: '#ffffff', boil: .2 });
}
// רכב בקנה מידה אמיתי ביחס לבחור: כ-1750 אורך, כ-625 גובה. מצויר פונה ימינה, dir=-1 הופך אותו
const CAR = { len: 880, wf: 560, wr: -560, wy: -128, wR: 128, can: [220, 400] };
function car(cx, gy, t, dir = -1) {
  const jig = Math.sin(q12(t) * 40) * 1.6;
  push(); translate(cx, gy); scale(dir, 1);
  // מתחת לרכב: צינור פליטה, ממיר ליד המנוע, משתיק
  K.tube([[760, -72], [560, -66], [-920, -60]], 18, C.pipe, C.pipeH);
  shape(rr(CAR.can[0], -102, CAR.can[1] - CAR.can[0], 64, 26), { fill: C.can, lw: 7, shade: () => { fillOnly(rect(CAR.can[0], -62, 200, 30), C.canS, { boil: .3 }); for (let k = 1; k < 6; k++) stroke([[CAR.can[0] + k * 30, -98], [CAR.can[0] + k * 30, -42]], 3, { line: C.canS }); } });
  shape(rr(-520, -108, 260, 74, 30), { fill: C.can, lw: 7, shade: () => fillOnly(rect(-520, -64, 260, 30), C.canS, { boil: .3 }) });
  translate(0, jig);
  const top = K.spline([[-880, -112], [-892, -250], [-874, -360], [-824, -404], [-480, -424], [-336, -436], [-200, -592], [-20, -626], [262, -620], [424, -560], [566, -424], [800, -398], [872, -352], [892, -240], [884, -112]], false, 6);
  const arch = x => { const p = []; for (let i = 0; i <= 18; i++) { const a = lerp(0, -Math.PI, i / 18); p.push([x + Math.cos(a) * 152, -112 + Math.sin(a) * 150]); } return p; };
  shape([...top, [712, -112], ...arch(CAR.wf), [-408, -112], ...arch(CAR.wr), [-880, -112]], { fill: C.car, lw: 7, shade: () => {
    fillOnly(rect(-950, -250, 1900, 160), C.carS, { boil: .2 });
    fillOnly(K.spline([[-860, -392], [-480, -408], [566, -410], [800, -388], [566, -398], [-480, -396]], true, 4), C.carT, { boil: .2 });
    stroke([[-860, -300], [870, -300]], 4, { line: C.carS });
    fillOnly(rect(-408, -150, 816, 40), C.trim, { boil: .2 });
    fillOnly(rect(-950, -200, 120, 100), C.trim, { boil: .2 }); fillOnly(rect(800, -205, 120, 100), C.trim, { boil: .2 });
  } });
  shape([[-366, -438], [-218, -578], [-20, -610], [250, -606], [404, -552], [524, -440]], { fill: C.glass, lw: 7, shade: () => {
    fillOnly([[-100, -620], [-40, -620], [-200, -430], [-260, -430]], C.glassH, { boil: .2 }); fillOnly([[300, -620], [330, -620], [190, -430], [160, -430]], C.glassH, { boil: .2 });
    fillOnly(rect(70, -640, 36, 220), C.trim, { boil: .2 }); fillOnly([[-366, -438], [-330, -438], [-196, -578], [-218, -578]], C.trim, { boil: .2 }); } });
  stroke([[-366, -438], [-20, -440], [524, -440]], 5, { line: '#c9ced4' });
  for (const [x, x2] of [[-370, -370], [88, 88], [530, 540]]) stroke([[x, -440], [x2, -132]], 4, { line: C.carS });
  for (const x of [-260, 200]) shape(rr(x, -386, 80, 20, 9), { fill: '#d9dde2', lw: 4 });
  shape(rr(-900, -372, 40, 90, 12), { fill: '#d8262a', lw: 6, shade: () => fillOnly(rect(-900, -372, 40, 26), '#ff8a70', { boil: .2 }) });
  shape([[800, -386], [878, -352], [888, -310], [796, -326]], { fill: '#fff6d8', lw: 6, shade: () => fillOnly(ell(850, -336, 18, 12, 12), '#ffffff', { boil: .2 }) });
  shape(rr(844, -250, 44, 70, 10), { fill: '#202124', lw: 5 });
  shape([[528, -470], [592, -484], [598, -430], [540, -430]], { fill: C.car, lw: 6, shade: () => fillOnly(rect(528, -446, 80, 20), C.carS, { boil: .2 }) });
  for (const x of [CAR.wf, CAR.wr]) stroke(K.arc(x, -112, 152, 150, -.05, -Math.PI + .05, 18), 10, { line: '#22232a', boil: .2 });
  pop();
  wheel(cx + dir * CAR.wr, gy + CAR.wy, CAR.wR); wheel(cx + dir * CAR.wf, gy + CAR.wy, CAR.wR);
}
function street(t) {
  K.bands(C.sky, -900, 760);
  fillOnly(ell(-120, 300, 120, 50, 24), '#ffffff', { boil: .3 }); fillOnly(ell(-40, 270, 90, 50, 24), '#ffffff', { boil: .3 });
  for (const [x, w, h, col, colS] of [[-520, 380, 640, '#e0a774', '#c4895a'], [-120, 320, 800, '#e9dcc2', '#cdbd9e'], [220, 440, 600, '#7da4c4', '#5f86a6'], [680, 360, 740, '#e8c36a', '#c9a24c'], [1060, 400, 640, '#d97a5f', '#b85e45'], [1480, 380, 700, '#e9dcc2', '#cdbd9e']]) {
    shape(rect(x, 1150 - h, w, h), { fill: col, lw: 6, shade: () => fillOnly(rect(x + w - 60, 1150 - h, 60, h), colS, { boil: .3 }) });
    shape(rect(x - 10, 1150 - h - 20, w + 20, 24), { fill: colS, lw: 5 });
    for (let yy = 1150 - h + 50; yy < 1080; yy += 110) for (let xx = x + 40; xx < x + w - 80; xx += 90) shape(rect(xx, yy, 46, 64), { fill: '#4f87b8', lw: 4, shade: () => fillOnly([[xx, yy], [xx + 20, yy], [xx, yy + 30]], '#bfe0f7', { boil: .2 }) });
  }
  shape(rect(-900, 1130, 3000, 70), { fill: '#c9c2b4', lw: 6, shade: () => { fillOnly(rect(-900, 1184, 3000, 16), '#a59d8e', { boil: .2 }); for (let x = -900; x < 2100; x += 160) stroke([[x, 1130], [x - 20, 1184]], 3, { line: '#a59d8e' }); } });
  fillOnly(rect(-900, 1200, 3000, 1800), C.asphalt, { boil: 0 }); stroke([[-900, 1200], [2100, 1200]], 6);
  for (let k = 0; k < 90; k++) dot(-400 + hash(k * 3.1) * 2400, 1220 + hash(k * 7.7) * 900, 3 + hash(k) * 3, C.asphaltS);
  for (const x of [-140, 1940]) shape([[x, 1240], [x + 34, 1240], [x - 40, 2200], [x - 74, 2200]], { fill: C.line, lw: 0, line: null });
  // עמוד תאורה
  shape(rect(-40, 380, 20, 780), { fill: '#3d4a57', lw: 5 }); shape(rr(-90, 360, 110, 32, 14), { fill: '#3d4a57', lw: 5, shade: () => fillOnly(rect(-80, 380, 90, 12), '#fff2b0', { boil: .2 }) });
}
// ───────── בתוך הממיר ─────────
const PY = 900, PR = 85, Y0 = 640, Y1 = 1160, NCH = 5, CH = (Y1 - Y0) / NCH, BX0 = 360, BX1 = 1840, ZX = 1100, GROUND = 1480;
const blend = x => x < 150 ? 0 : x < 345 ? eio((x - 150) / 195) : x < 1855 ? 1 : x < 2050 ? 1 - eio((x - 1855) / 195) : 0;
const TYPES = ['CO', 'HC', 'NO', 'O2', 'CO', 'NO'];
function gas(t, H) {
  const N = 66;
  for (let k = 0; k < N; k++) {
    const ty = TYPES[k % TYPES.length], ci = Math.floor(hash(k * 2.3) * NCH), yc = Y0 + (ci + .5) * CH + (hash(k * 5.1) - .5) * CH * .35;
    const x = -950 + ((t * .11 + k / N + hash(k * 9.7) * .02) % 1) * 4000;
    const b = blend(x), y = lerp(PY + (yc - PY) * .28, yc, b) + Math.sin(t * 3 + k) * 4;
    const hotK = hash(k * 4.4) < H;                       // הזרז חם מספיק בשביל המולקולה הזו
    const xc = ty === 'NO' ? 1190 + hash(k * 6.6) * 450 : 470 + hash(k * 6.6) * 480;
    let draw = ty, done = hotK && x > xc;
    if (done) draw = ty === 'CO' ? 'CO2' : ty === 'HC' ? 'H2O' : ty === 'NO' ? 'N2' : null;
    if (draw) mol(draw, x, y, Math.sin(t * 1.3 + k) * .5);
    if (done && ty === 'HC') mol('CO2', x - 34, y + 14, Math.sin(t + k) * .4, .8);
    if (hotK && ty !== 'O2' && Math.abs(x - xc - 12) < 30) spark(x, y, 1 - Math.abs(x - xc - 12) / 30);
  }
}
function brick(t, H) {
  const ch = mixC(C.chCold, C.chHot, H);
  fillOnly(rect(BX0, Y0, BX1 - BX0, Y1 - Y0), ch, { boil: 0 });
  for (let i = 0; i <= NCH; i++) { const y = Y0 + i * CH;
    shape(rect(BX0, y - 8, BX1 - BX0, 16), { fill: C.cer, lw: 5, shade: () => { for (let k = 0; k < 18; k++) dot(BX0 + 40 + k * 82, y, 2.5, C.cerS); } });
    for (const s of [-1, 1]) if ((i > 0 || s > 0) && (i < NCH || s < 0)) { stroke([[BX0 + 6, y + s * 11], [ZX, y + s * 11]], 5, { line: C.pt }); stroke([[ZX, y + s * 11], [BX1 - 6, y + s * 11]], 5, { line: C.rh }); }
  }
  // שבכת התעלות בחזית הכוורת (פתח)
  stroke([[ZX, Y0 - 8], [ZX, Y1 + 8]], 4, { line: C.cerS });
  if (H > .3) for (let k = 0; k < 6; k++) K.heatWave(BX0 + 160 + k * 250, Y0 - 40, 120, t + k, { col: '#e8a35a', lw: 5, amp: 8 });
}
function converter(t, H) {
  // רקע: תחתית הרכב, אוויר מוצל, אספלט
  K.screenRect(C.under);
  fillOnly(rect(-1400, -900, 4200, 1260), C.floor, { boil: 0 }); stroke([[-1400, 360], [2800, 360]], 7);
  for (let x = -1300; x < 2800; x += 260) shape(rr(x, 250, 180, 60, 20), { fill: C.floorS, lw: 5 });
  fillOnly(rect(-1400, GROUND, 4200, 1200), C.asphalt, { boil: 0 }); stroke([[-1400, GROUND], [2800, GROUND]], 7);
  for (let k = 0; k < 90; k++) dot(-1300 + hash(k * 3.1) * 4000, GROUND + 30 + hash(k * 7.7) * 500, 3 + hash(k) * 3, C.asphaltS);
  // תליות לרצפה
  for (const x of [-500, 1000, 2400]) stroke([[x, 360], [x, PY - PR]], 8, { line: C.trim });
  // צינורות וחרוטים (חתך: פנים בהיר, דופן פלדה)
  const inner = mixC('#a9cde8', '#ffc58e', H);
  const outline = [[-1400, PY - PR], [150, PY - PR], [330, Y0 - 30], [1870, Y0 - 30], [2050, PY - PR], [2800, PY - PR], [2800, PY + PR], [2050, PY + PR], [1870, Y1 + 30], [330, Y1 + 30], [150, PY + PR], [-1400, PY + PR]];
  shape(outline, { fill: inner, lw: 0, line: null });
  for (const s of [-1, 1]) {
    const yP = PY + s * PR, yC = s < 0 ? Y0 - 30 : Y1 + 30;
    K.tube([[-1400, yP], [150, yP], [330, yC], [1870, yC], [2050, yP], [2800, yP]], 22, C.pipe, C.pipeH, { boil: .3 });
  }
  // אוגנים מוברגים בחיבורי הצנרת, תפרי ריתוך, מגן חום מצולע על הפחית
  for (const fx of [120, 2080]) { shape(rr(fx - 22, PY - PR - 46, 44, 2 * PR + 92, 10), { fill: C.pipeS, lw: 6, shade: () => fillOnly(rect(fx + 6, PY - PR - 46, 16, 2 * PR + 92), '#5a636c', { boil: .1 }) });
    for (const by of [PY - PR - 26, PY + PR + 26]) { shape(ell(fx, by, 13, 13, 12), { fill: C.pipeH, lw: 4 }); dot(fx, by, 4, C.pipeS); } }
  for (const wx of [330, 1870]) for (const wy of [Y0 - 30, Y1 + 30]) for (let k = -2; k <= 2; k++) dot(wx + k * 9, wy, 5, '#e8d2a0');
  shape(rr(420, Y0 - 92, 1360, 46, 16), { fill: '#d9dee3', lw: 6, shade: () => { for (let x = 450; x < 1780; x += 44) fillOnly(rect(x, Y0 - 92, 18, 46), '#aeb6be', { boil: .1 }); } });
  for (const x of [520, 1100, 1680]) stroke([[x, Y0 - 46], [x, Y0 - 30]], 8, { line: C.pipeS });
  // פני הכוורת בכניסה: עשרות תעלות דקות
  shape(rect(BX0 - 14, Y0, 22, Y1 - Y0), { fill: C.cer, lw: 4, shade: () => { for (let y = Y0 + 6; y < Y1; y += 18) fillOnly(rect(BX0 - 10, y, 14, 10), '#7a4a22', { boil: 0 }); } });
  brick(t, H);
  gas(t, H);
}
// חיישן החמצן והמחשב
function sensor(t, on) {
  const sx = -200, sy = PY - PR - 10;
  shape(rr(sx - 26, sy - 30, 52, 40, 8), { fill: P.brass, lw: 6 }); shape(rr(sx - 14, sy - 90, 28, 62, 8), { fill: C.pipeS, lw: 6 });
  shape(rect(sx - 8, sy + 8, 16, 40), { fill: C.pipeS, lw: 5 });
  const wire = [[sx, sy - 90], [sx + 40, sy - 160], [-20, sy - 120], [10, 1000], [-20, 1200], [-90, 1290]];
  const wp = K.spline(wire, false, 10); stroke(wp, 9, { line: INK }); stroke(wp, 5, { line: '#3a3a3a' });
  const pa = K.path(wp);
  if (on) for (let k = 0; k < 4; k++) { const [x, y] = pa.at(Math.min(.999, (t * .7 + k / 4) % 1)); dot(x, y, 9, INK); dot(x, y, 6, P.glow); }
  // המחשב: קופסה עם מסך
  const bx = -330, by = 1250;
  shape(rr(bx, by, 260, 230, 18), { fill: '#3c4148', lw: 7, shade: () => fillOnly(rect(bx + 200, by, 60, 230), '#2e3238', { boil: .3 }) });
  shape(rr(bx + 26, by + 26, 200, 130, 12), { fill: '#1d2a2a', lw: 5 });
  const gx = bx + 126, gy = by + 140;
  stroke(K.arc(gx, gy, 80, 80, Math.PI * 1.1, Math.PI * 1.9, 20), 6, { line: '#7fe0a0' });
  K.text('עשיר', gx - 70, gy - 12, { font: '800 22px Heebo', fill: '#ffd27a' }); K.text('דל', gx + 76, gy - 12, { font: '800 22px Heebo', fill: '#9fd6ff' });
  const na = -Math.PI / 2 + (on ? Math.sin(t * 2.6) * .35 : 0);
  stroke([[gx, gy], [gx + Math.cos(na) * 70, gy + Math.sin(na) * 70]], 6, { line: '#ff6b5a' }); dot(gx, gy, 8, '#ff6b5a');
  K.text('‎14.7 : 1', bx + 130, by + 196, { font: '800 30px Heebo', fill: '#ffffff' });
}
function honeycomb(x, y, R, k) {
  if (k <= 0) return;
  push(); translate(x, y); scale(k);
  shape(ell(0, 0, R + 22, R + 22, 48), { fill: C.can, lw: 7, shade: () => fillOnly(ell(14, 14, R + 10, R + 10, 40), C.canS, { boil: .3 }) });
  shape(ell(0, 0, R, R, 48), { fill: C.cer, lw: 6, shade: () => { const c = 26; for (let gx = -R; gx < R; gx += c) for (let gy = -R; gy < R; gy += c) fillOnly(rect(gx + 4, gy + 4, c - 8, c - 8), '#7a4a22', { boil: 0 }); } });
  pop();
}
function thermo(t, x, show) {
  if (!show) return;
  const T = tempOf(t);
  K.thermo(x, GROUND - 46, `‎${T}°`, clamp(T / 340, .05, 1), { s: .75, hot: T >= 250 ? '#d8402a' : '#5fa8d8' });
}
function threshold(x) {
  const yT = GROUND - 46 - (250 / 340) * 210 * .75 - 30 * .75;
  stroke([[x - 40, yT], [x + 40, yT]], 6, { line: '#d8402a' });
  K.tag('‎250–300°', x - 150, yT, { size: 38, bg: '#ffe0d6', fill: INK });
}

// ───────── מצלמה ─────────
const SH = [...K.introShots([530, 1240, .98], [468, 1210, 1.1], [810, 1488]),
  [PT.sw, [1080, 930, .58], [1050, 940, .66]],
  [AT.c2 + 2.4, [820, 900, 1.06], [800, 900, 1.1]],
  [AT.g2 - .1, [590, 1300, 2.2], [590, 1300, 2.22]],
  [AT.c3, [800, 900, 1.08], [820, 900, 1.12]],
  [AT.c4, [1430, 900, 1.08], [1450, 900, 1.12]],
  [AT.c5, [-400, 900, 1.08], [-410, 900, 1.12]],
  [AT.g3 - .3, [960, 880, .74], [960, 880, .8]],
  [AT.c6 + 1.6, [820, 900, 1.08], [820, 900, 1.12]],
  [AT.g4 - .05, [590, 1300, 2.2], [590, 1300, 2.22]],
  [AT.c7 - .6, [800, 905, 1.02], [800, 900, 1.08]]];
K.shake(AT.g4 + .05, .4, 12);

function cast(t) {
  if (t >= AT.c4 && t < AT.c5) return { c: [1250, .45], g: [1410, .45] };
  if (t >= AT.c5 && t < AT.g3 - .3) return { c: [-640, .45], g: [-500, .45] };
  return { c: [520, .45], g: [675, .45] };
}

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    street(t);
    car(1120, 1560, t);
    K.CUBE(250, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, .2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(440, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, .3] : [.6, -.3] });
    K.portalAt(810, 1488, t, 92);
  } else {
    const H = heat(t);
    converter(t, H);
    sensor(t, t >= AT.c5 - .2);
    const wi = t >= AT.g3 - .3 && t < AT.c7 - .6;
    thermo(t, 1120, true);
    if (wi && t > AT.c6) threshold(1120);
    honeycomb(1560, 1320, 140, t < AT.c2 + 2.4 ? eo(seg(t, PT.sw + .6, PT.sw + 1.1)) : 0);
    if (t >= PT.sw && t < AT.c2 + 2.4) { K.tag('פלטינה ופלדיום', 730, Y0 - 120, { size: 46, bg: '#eef1f3', fill: INK }); K.tag('רודיום', 1470, Y0 - 120, { size: 46, bg: C.rh, fill: INK }); }
    if (t >= AT.c3 + .6 && t < AT.c4) { K.tag('‎CO   ›   CO2', 760, 712, { size: 40, bg: '#ffffff', fill: INK }); K.tag('‎HC   ›   CO2 + H2O', 860, 920, { size: 40, bg: '#ffffff', fill: INK }); }
    if (t >= AT.c4 + .6 && t < AT.c5) K.tag('‎NOx   ›   N2', 1480, 816, { size: 40, bg: '#ffffff', fill: INK });
    const { c, g } = cast(t), panic = t >= AT.g4 - .1 && t < AT.c7;
    K.CUBE(c[0], GROUND, c[1], 1, t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [.5, -.6] });
    K.GUY(g[0], GROUND, g[1], -1, t, { mood: panic ? 'surprised' : t >= AT.c7 ? 'calm' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [-.4, -.7] });
  }
  pop();
}
K.run(render, [
  { t: .2, type: 'rumble', dur: 9.5, v: .3 },
  { t: PT.sw + .2, type: 'hiss', dur: 8, v: .15 },
  { t: AT.c3 + 1.2, type: 'pop', v: .4 }, { t: AT.c3 + 2.4, type: 'pop', v: .4 }, { t: AT.c3 + 3.6, type: 'pop', v: .4 },
  { t: AT.c4 + 1.0, type: 'pop', v: .4 }, { t: AT.c4 + 2.6, type: 'pop', v: .4 },
  { t: AT.c5 + .4, type: 'beep', v: .25 }, { t: AT.c5 + 1.6, type: 'beep', v: .25 }, { t: AT.c5 + 2.8, type: 'beep', v: .25 },
  { t: AT.g3 + .3, type: 'sweep', dur: 3.5, f0: 600, f1: 180, v: .14 },
  { t: AT.c6 + .5, type: 'hiss', dur: 5, v: .2 },
  { t: AT.g4, type: 'thump', v: .5 },
  { t: AT.c7 - .3, type: 'sweep', dur: 2.4, f0: 200, f1: 700, v: .1 },
]);
