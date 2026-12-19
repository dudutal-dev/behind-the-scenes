// גלאי עשן: "אם תפרוץ שריפה בלילה, ריח העשן יעיר אותי". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, quad, dot, seg, eo, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { wall: '#55627e', wallS: '#4a5670', ceil: '#6b7894', floor: '#6e5440', floorS: '#5a4433', plast: '#f2f1ec', plastS: '#d5d4cd', cham: '#2a2b31', chamS: '#222329', vane: '#3c3d45', vaneS: '#33343b',
  beam: '#ff5a5a', beamG: 'rgba(255,90,90,.28)', smoke: '#9b9ea6', smokeS: '#7d8089', pcb: '#2f7a4a', pcbS: '#25633b', trace: '#d6b356', chip: '#1e1e22',
  bat: '#2d2f35', batL: '#e0b23a', horn: '#c9ccd2', bed: '#e9e4f2', bedS: '#c9c2da', wood: '#7a5638', lampY: '#ffe08a', moon: '#f4f0d0', sensor: '#3a5a8a', sensorOn: '#9ef0ff' };

// ───────── זמנים ─────────
const SMOKE0 = AT.c4 - .3;
const smokeK = t => t < SMOKE0 ? 0 : t < AT.c7 - .5 ? eo(seg(t, SMOKE0, SMOKE0 + 2)) : .4;
const BATOUT = AT.c6 + 2.9, BATIN = AT.g4 + .8;
const batOff = t => t < BATOUT ? 0 : t < BATIN ? eo(seg(t, BATOUT, BATOUT + .35)) : 1 - eo(seg(t, BATIN, BATIN + .3));
const powered = t => batOff(t) < .5;
const alarmOn = t => t > AT.c5 + 1.4 && t < AT.g3 - .2;
const chirps = [AT.g3 + 1.4, AT.c6 + .1];
const chirpOn = t => chirps.some(c => t > c && t < c + .25);

// ───────── חדר השינה (פתיחה) ─────────
function detectorFront(x, y, t) {
  shape(rect(x - 70, y - 20, 140, 22), { fill: C.plastS, lw: 6 });
  shape(K.spline([[x - 130, y], [x + 130, y], [x + 118, y + 56], [x - 118, y + 56]], true, 4), { fill: C.plast, lw: 7, shade: () => fillOnly(rect(x - 140, y + 36, 280, 30), C.plastS, { boil: .3 }) });
  for (let k = -3; k <= 3; k++) stroke([[x + k * 30, y + 16], [x + k * 30, y + 40]], 5, { line: '#a9aaa4' });
  dot(x + 96, y + 30, 7, (t % 3) < .15 ? '#ff4a3a' : '#7a2a26');
}
function bedroom(t) {
  K.room({ wall: C.wall, wallS: C.wallS, floor: C.floor, floorS: C.floorS, base: '#8c97ad' });
  fillOnly(rect(-800, -600, 2800, 1240), C.ceil, { boil: 0 }); stroke([[-800, 640], [2000, 640]], 7);
  // חלון עם ירח
  shape(rect(740, 820, 280, 300), { fill: '#1f2a48', lw: 7, shade: () => { shape(ell(930, 900, 40, 40, 20), { fill: C.moon, lw: 5 }); for (let k = 0; k < 8; k++) dot(760 + hash(k) * 240, 840 + hash(k * 3) * 240, 3, '#ffffff'); } });
  stroke([[880, 820], [880, 1120]], 7); stroke([[740, 970], [1020, 970]], 7);
  // מיטה
  shape(rr(560, 1180, 40, 380, 10), { fill: C.wood, lw: 7 });
  shape(rr(580, 1330, 520, 150, 20), { fill: C.bed, lw: 7, shade: () => fillOnly(rect(580, 1430, 520, 60), C.bedS, { boil: .3 }) });
  shape(rr(620, 1280, 170, 70, 30), { fill: '#ffffff', lw: 6 });
  shape(rect(580, 1480, 520, 80), { fill: C.wood, lw: 7 });
  // מנורת לילה
  shape(rect(-20, 1330, 180, 230), { fill: C.wood, lw: 7 });
  shape([[30, 1250], [110, 1250], [130, 1330], [10, 1330]], { fill: C.lampY, lw: 6 });
  detectorFront(720, 640, t);
}

// ───────── בתוך הגלאי ─────────
const CH = { x0: 130, x1: 950, y0: 420, y1: 1250 };
const LED = [210, 640], DUMP = [900, 1160], SENS = [830, 540];
const BEAM = (u) => [lerp(LED[0], DUMP[0], u), lerp(LED[1], DUMP[1], u)];
const sensorLit = t => smokeK(t) > .25;
function vanes(t) {
  // מבוך: שורות של זוויות מפלסטיק שחור שמכניסות אוויר ולא אור
  for (const side of [-1, 1]) for (let k = 0; k < 9; k++) {
    const x = side < 0 ? CH.x0 : CH.x1, y = CH.y0 + 40 + k * 90;
    shape([[x - 50 * side, y], [x + 30 * side, y + 36], [x - 50 * side, y + 72], [x - 50 * side, y + 52], [x + 4 * side, y + 36], [x - 50 * side, y + 20]], { fill: C.vane, lw: 5 });
  }
  for (let k = 0; k < 8; k++) { const x = CH.x0 + 70 + k * 100, y = CH.y0;
    shape([[x, y - 50], [x + 36, y + 28], [x + 72, y - 50], [x + 52, y - 50], [x + 36, y - 6], [x + 20, y - 50]], { fill: C.vane, lw: 5 }); }
}
function housing(t) {
  K.screenRect(C.wall);
  // תקרה
  fillOnly(rect(-800, -800, 2800, 1000), C.ceil, { boil: 0 }); stroke([[-800, 200], [2000, 200]], 7);
  fillOnly(rect(-800, 1640, 2800, 900), C.floor, { boil: 0 });
  // גוף הגלאי בחתך
  shape(rr(20, 260, 1040, 1300, 60), { fill: C.plast, lw: 9, shade: () => fillOnly(rect(960, 240, 120, 1340), C.plastS, { boil: .3 }) });
  shape(rect(380, 200, 320, 62), { fill: C.plastS, lw: 7 });
  // התא החשוך
  shape(rect(CH.x0 - 60, CH.y0 - 60, CH.x1 - CH.x0 + 120, CH.y1 - CH.y0 + 60), { fill: C.cham, lw: 8, shade: () => fillOnly(rect(CH.x0 - 60, CH.y1 - 120, CH.x1 - CH.x0 + 120, 120), C.chamS, { boil: .3 }) });
  stroke([[CH.x0 - 60, CH.y1], [CH.x1 + 60, CH.y1]], 7);
  // לוח אלקטרוני מתחת לתא
  shape(rect(80, 1290, 920, 130), { fill: C.pcb, lw: 7, shade: () => { for (let k = 0; k < 16; k++) dot(110 + k * 55, 1405, 5, C.pcbS); } });
}
function ledUnit(t, on) {
  push(); translate(LED[0], LED[1]); rotate(Math.atan2(DUMP[1] - LED[1], DUMP[0] - LED[0]));
  shape(rr(-70, -26, 80, 52, 10), { fill: '#16161a', lw: 6 });
  shape(K.spline([[10, -16], [30, -14], [36, 0], [30, 14], [10, 16]], true, 4), { fill: on ? '#ff8a8a' : '#7a3a3a', lw: 5 });
  pop();
}
function sensorUnit(t, lit) {
  push(); translate(SENS[0], SENS[1]); rotate(2.4);
  shape(rr(-70, -30, 90, 60, 10), { fill: '#16161a', lw: 6 });
  shape(ell(26, 0, 22, 26, 20), { fill: lit ? C.sensorOn : C.sensor, lw: 5 });
  pop();
  if (lit) for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + t * 2; stroke([[SENS[0] - 30 + Math.cos(a) * 46, SENS[1] + 40 + Math.sin(a) * 46], [SENS[0] - 30 + Math.cos(a) * 62, SENS[1] + 40 + Math.sin(a) * 62]], 5, { line: C.sensorOn }); }
}
function beam(t) {
  const a = LED, b = DUMP;
  stroke([[a[0] + 30, a[1] + 22], [b[0], b[1]]], 46, { line: C.beamG, boil: .2 });
  stroke([[a[0] + 30, a[1] + 22], [b[0], b[1]]], 10, { line: C.beam, boil: .2 });
  // מלכודת הקרן
  shape(rr(b[0] - 30, b[1] - 20, 80, 70, 10), { fill: '#16161a', lw: 6 });
}
// חלקיקי עשן נכנסים דרך המבוך ומפזרים את הקרן
function smoke(t, k) {
  if (k <= 0) return;
  const n = Math.round(40 * k), hits = [];
  for (let i = 0; i < n; i++) {
    const per = 7 + hash(i) * 4, ph = ((t - SMOKE0) / per + hash(i * 3.1)) % 1, side = i % 2 ? 1 : -1;
    let x, y; const enter = seg(ph, 0, .2);
    const yy = CH.y0 + 80 + hash(i * 7.7) * (CH.y1 - CH.y0 - 160);
    if (ph < .2) { x = side < 0 ? lerp(-60, CH.x0 + 20, enter) : lerp(1140, CH.x1 - 20, enter); y = yy + Math.sin(enter * 18) * 22; }
    else { const u = (ph - .2) / .8; x = side < 0 ? lerp(CH.x0 + 20, CH.x1 - 40, u) : lerp(CH.x1 - 20, CH.x0 + 40, u); y = yy + Math.sin(u * 7 + i) * 50; }
    const r = 9 + hash(i * 2.2) * 9;
    shape(ell(x, y, r, r * .85, 14), { fill: C.smoke, lw: 4, alpha: Math.min(1, ph * 12, (1 - ph) * 10) });
    // בתוך הקרן?
    const ux = clamp((x - LED[0]) / (DUMP[0] - LED[0])), [bx, by] = BEAM(ux);
    if (Math.abs(y - by) < 34 && ux > .08 && ux < .95) hits.push([x, y, i]);
  }
  for (const [x, y, i] of hits) {
    shape(ell(x, y, 16, 16, 14), { fill: '#ffb0a8', lw: 4 });
    for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + i, L = 60 + 30 * Math.sin(t * 9 + j); stroke([[x + Math.cos(a) * 20, y + Math.sin(a) * 20], [x + Math.cos(a) * L, y + Math.sin(a) * L]], 5, { line: C.beam }); }
    // קרן מפוזרת אל החיישן
    stroke([[x, y], [lerp(x, SENS[0] - 26, .92), lerp(y, SENS[1] + 34, .92)]], 5, { line: '#ff8f8f', boil: .3 });
  }
}
function board(t, al) {
  // שבב, נתיבים, צופר וסוללה
  shape(rr(470, 1316, 110, 70, 8), { fill: C.chip, lw: 6 });
  for (let k = 0; k < 5; k++) { stroke([[478 + k * 22, 1316], [478 + k * 22, 1300]], 4, { line: '#c9c9c9' }); stroke([[478 + k * 22, 1386], [478 + k * 22, 1400]], 4, { line: '#c9c9c9' }); }
  const tr = [[SENS[0] - 30, SENS[1] + 40], [990, 700], [990, 1340], [580, 1340]], tr2 = [[580, 1360], [760, 1360]];
  stroke(tr.slice(1), 6, { line: C.trace }); stroke(tr2, 6, { line: C.trace });
  stroke([[360, 1350], [470, 1350]], 6, { line: C.trace });
  if (sensorLit(t) && powered(t) && t > AT.c5) for (let k = 0; k < 3; k++) { const ph = (t * 1.2 + k / 3) % 1; dot(lerp(990, 580, ph), 1340, 9, '#fff2a8'); }
  // צופר
  shape(ell(860, 1356, 96, 40, 30), { fill: C.horn, lw: 7, shade: () => fillOnly(ell(860, 1356, 50, 20, 20), '#aeb2b9', { boil: .3 }) });
  if (al) for (let k = 0; k < 3; k++) { const ph = (t * 2 + k / 3) % 1; shape(K.arc(860, 1356, 110 + ph * 220, 60 + ph * 140, Math.PI * 1.1, Math.PI * 1.9, 20), { closed: false, lw: 8, line: '#ff6a4a', alpha: 1 - ph }); }
  // סוללה
  const off = batOff(t);
  push(); translate(-off * 420, 0);
  shape(rr(120, 1310, 230, 96, 12), { fill: C.bat, lw: 7, shade: () => fillOnly(rect(120, 1310, 230, 30), C.batL, { boil: .3 }) });
  shape(rr(352, 1330, 18, 22, 4), { fill: '#b9bcc2', lw: 4 }); shape(rr(352, 1362, 18, 22, 4), { fill: '#b9bcc2', lw: 4 });
  pop();
  // נורית סוללה חלשה
  dot(420, 1310, 12, INK); dot(420, 1310, 9, chirpOn(t) ? '#ffd84a' : '#5a4a20');
}
function inside(t) {
  housing(t);
  const k = smokeK(t), lit = sensorLit(t) && t < AT.c7 + 99;
  // אור מהחדר שנעצר במבוך (רק בשוט של המבוך)
  if (t < AT.c3 + 1) for (let i = 0; i < 5; i++) { const y = 520 + i * 150, ph = (t * .9 + i * .2) % 1; stroke([[1180, y - 40], [lerp(1180, CH.x1 + 50, Math.min(1, ph * 2)), y - 40 + (CH.x1 + 50 - 1180) * Math.min(1, ph * 2) * -.05]], 9, { line: C.lampY, alpha: 1 - ph }); }
  // אוויר נכנס בזיגזג
  if (t < AT.c3 + 1) for (let i = 0; i < 6; i++) { const ph = (t * .35 + i / 6) % 1, y = 480 + i * 120, x = lerp(1160, CH.x1 - 120, ph); dot(x, y + Math.sin(ph * 20) * 26, 7, '#cfd8e8'); }
  beam(t);
  ledUnit(t, true);
  smoke(t, k);
  vanes(t);
  sensorUnit(t, lit && t > SMOKE0 + 1.5);
  board(t, alarmOn(t));
  if (alarmOn(t) && (q12(t) % .5) < .25) K.screenRect('#ff4a3a', .14);
  if (alarmOn(t)) K.tag('‎85 dB', 860, 1240, { size: 44, bg: '#ffd9c8', fill: INK });
  // זזז: בלי גלאי העשן רק מעמיק את השינה
  if (t > AT.c6 + 4.3 && t < AT.g4) for (let i = 0; i < 3; i++) { const ph = (t * .5 + i / 3) % 1; K.text('Z', 640 + ph * 120 + i * 20, 760 - ph * 200, { font: `800 ${40 + ph * 40}px Heebo`, fill: '#e9e4f2', outlineW: 8 }); }
}

// ───────── מצלמה ─────────
const WIDE = [540, 950, .9];
const SH = [...K.introShots([560, 1120, 1.02], [480, 1150, 1.3], [720, 680]),
  [PT.sw, WIDE, [540, 940, .94]],
  [AT.c2 + .3, [760, 800, 1.25], [750, 800, 1.3]],
  [AT.c3, [560, 830, 1.15], [560, 820, 1.2]],
  [AT.g2 - .1, [530, 1060, 2.0], [530, 1060, 2.05]],
  [AT.c4, [560, 900, 1.1], [560, 890, 1.16]],
  [AT.c5, [600, 1180, 1.3], [600, 1180, 1.34]],
  [AT.g3 - .2, [420, 1160, 1.4], [420, 1160, 1.45]],
  [AT.c6 + 2.6, WIDE, [540, 940, .93]],
  [AT.g4 - .1, [520, 1080, 1.9], [520, 1080, 1.95]],
  [AT.c7 - .6, [560, 880, 1.1], [560, 870, 1.18]]];
K.shake(AT.c5 + 1.4, .4, 12);

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    bedroom(t);
    K.CUBE(190, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(410, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    K.portalAt(720, 680, t, 115);
  } else {
    inside(t);
    const al = alarmOn(t);
    K.CUBE(420, 1250, .45, 1, t, { point: t > AT.c3 + .1 && t < AT.c3 + 1.3 ? -2.6 : t > AT.c3 + 1.4 && t < AT.c3 + 3.2 ? -1.0 : null, mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: t >= AT.c7 ? [.9, -.1] : [.5, -.5] });
    K.GUY(610, 1250, .4, -1, t, { mood: al ? 'panic' : t >= AT.g4 - .2 && t < AT.c7 ? 'surprised' : t >= AT.c7 ? 'calm' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.6],
      ...(al ? { armR: [100, -560], armL: [-100, -560] } : {}) });
  }
  pop();
}
const ev = [
  { t: 2.2, type: 'blink' },
  { t: AT.c2 + .4, type: 'whoosh', dur: 2, v: .2 },
  { t: AT.c3 + .2, type: 'pop', v: .4 }, { t: AT.c3 + 1.6, type: 'tick', v: .4 },
  { t: SMOKE0 + .2, type: 'whoosh', dur: 3, v: .3 }, { t: SMOKE0 + 1.5, type: 'ding', m: 86, v: .25 },
  { t: AT.c5 + .6, type: 'sweep', dur: .7, f0: 400, f1: 1400, v: .15 },
  { t: AT.c5 + 1.4, type: 'alarm', dur: AT.g3 - .2 - AT.c5 - 1.4, v: .3 },
  ...chirps.map(c => ({ t: c, type: 'beep', f: 3400, d: .07, v: .35 })),
  { t: BATOUT, type: 'pop', v: .7 }, { t: BATIN, type: 'clack', v: .7 }, { t: BATIN + .1, type: 'ding', m: 84, v: .25 },
];
K.run(render, ev);
