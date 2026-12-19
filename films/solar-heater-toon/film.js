// דוד שמש: "דוד שמש עובד רק כשחם בחוץ". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, dot, arc, seg, eo, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { sky: '#9fd3f0', skyW: '#cfe9f7', night: '#22305a', cloudy: '#b9c3cb', sun: '#ffd23c', sunS: '#f0a92a', ray: '#ffe36b',
  roof: '#cfc8bb', roofS: '#b5ad9f', parapet: '#e6dfd2', glassC: '#bfe3f0', absorber: '#26282e', absorberS: '#3a3d45', frame: '#9aa1a9',
  tankShell: '#eef0f1', tankS: '#cdd2d6', foam: '#f2d36b', foamS: '#d9b84a', hot: '#e8603a', warm: '#e8a33c', cold: '#5aa3d6', coldS: '#3f86bb',
  pipe: '#c87a4a', pipeHi: '#e0a37c', ir: '#e8503c', cloud: '#ffffff', cloudS: '#d6dde3', element: '#7a2a22', elementHot: '#ff5a2a' };

// מזג האוויר בכל רגע: sun (0..1), night (0..1), cloud (0..1), winter (0..1)
function weather(t) {
  let night = 0, cloud = 0, winter = 0, summerC = 0;
  if (t >= AT.c5 - .05 && t < AT.g4 - .05) { night = 1 - seg(t, AT.c5 + 2.5, AT.c5 + 2.9); cloud = seg(t, AT.c5 + 2.5, AT.c5 + 2.9); }
  if (t >= AT.g4 - .05 && t < AT.c7 - 1.0) { winter = 1 - seg(t, AT.c6 + 5.0, AT.c6 + 5.4); summerC = seg(t, AT.c6 + 5.0, AT.c6 + 5.4); cloud = summerC; }
  const sun = (1 - night) * (1 - cloud * .8);
  return { night, cloud, winter, summerC, sun };
}
function skyCol(w) { return w.night > .5 ? C.night : w.cloud > .5 ? C.cloudy : w.winter > .5 ? C.skyW : C.sky; }
function sunDisk(x, y, R, t, w) {
  if (w.night > .5) { shape(ell(x, y, R * .7, R * .7, 30), { fill: '#f4f1e0', lw: 6, shade: () => fillOnly(ell(x + R * .35, y - R * .2, R * .62, R * .62, 26), C.night, { boil: .3 }) });
    for (let k = 0; k < 14; k++) dot(-600 + hash(k) * 2200, -300 + hash(k * 3.3) * 900, 4, '#fff'); return; }
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + t * .2, r0 = R * 1.2, r1 = R * (1.55 + .1 * Math.sin(t * 4 + k)); stroke([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], 9, { line: C.sunS }); }
  shape(ell(x, y, R, R, 36), { fill: C.sun, lw: 7, shade: () => fillOnly(ell(x + R * .4, y + R * .3, R * .7, R * .7, 24), C.sunS, { boil: .3 }) });
}
function cloud(x, y, s, a = 1) {
  if (a <= 0) return; push(); translate(x, y); scale(s * a);
  shape(spline([[-160, 40], [-150, -20], [-90, -60], [-20, -90], [60, -70], [120, -30], [170, 10], [160, 50]], true, 6), { fill: C.cloud, lw: 7, shade: () => fillOnly(rect(-200, 20, 400, 60), C.cloudS, { boil: .3 }) });
  pop();
}

function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }
const hiS = (pts, a = .55) => fillOnly(pts, '#ffffff', { boil: 0, alpha: a });
function at(x, y, s, fn) { push(); translate(x, y); scale(s); fn(); pop(); }
const label = (str, x, y, size, fill, w = 800) => K.text(str, x, y, { font: `${w} ${size}px Heebo`, fill });

// ───────── הגג בפתיחה ─────────
// a galvanised steel angle with bolts
function strut(a, b, w = 9) { stroke([a, b], w + 7, { line: INK }); stroke([a, b], w, { line: '#b4bcc4' }); stroke([[a[0] - 2, a[1]], [b[0] - 2, b[1]]], 2, { line: '#ffffff', boil: 0, alpha: .6 }); }
// the tank from outside: enamel cladding, domed end caps, straps, valve, element cover, label
function tankOutside(x, y, w, h, t) {
  const r = h / 2;
  shape(rr(x, y, w, h, r), { fill: '#f3f5f6', lw: 8, shade: () => { fillOnly(rect(x, y + h * .64, w, h * .36), '#cfd6dc', { boil: 0 }); hiS(rect(x + r * .6, y + h * .14, w - r * 1.2, h * .08), .9);
    stroke([[x + r * .7, y + 6], [x + r * .7, y + h - 6]], 3, { line: '#b9c1c8', boil: 0 }); stroke([[x + w - r * .7, y + 6], [x + w - r * .7, y + h - 6]], 3, { line: '#b9c1c8', boil: 0 });
    fillOnly(rr(x + w * .42, y + h * .34, w * .16, h * .26, 4), '#2f74c9', { boil: 0 }); label('☀', x + w * .5, y + h * .47, h * .16, '#ffd23c'); } });
  for (const sx of [x + w * .26, x + w * .74]) shape(rect(sx - 8, y - 3, 16, h + 6), { fill: '#b4bcc4', lw: 4, shade: () => dot(sx, y + h * .5, 3, '#5d666e') });
  shape(rect(x + w * .3 - 6, y - 26, 12, 26), { fill: '#d0a636', lw: 4 }); shape(rr(x + w * .3 - 14, y - 40, 28, 16, 4), { fill: '#e0b43e', lw: 4 }); stroke([[x + w * .3 + 10, y - 34], [x + w * .3 + 40, y - 44]], 5, { line: '#e8312a' });
  shape(rr(x + w - 10, y + h * .5, 36, 52, 6), { fill: '#d9dde2', lw: 5 }); stroke(quad([x + w + 26, y + h * .5 + 40], [x + w + 60, y + h * .7], [x + w + 50, y + h + 80]), 5, { line: '#2b2b2b' });
}
// the collector from the front: aluminium frame, glass with reflections, dark-blue absorber with copper risers, headers
function collectorFront(q) {   // q: 4 corners [bl, br, tr, tl]
  const [bl, br, tr, tl] = q, L = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  shape(q, { fill: '#b4bcc4', lw: 8 });
  const ins = [L(bl, tr, .03), L(br, tl, .03), L(tr, bl, .03), L(tl, br, .03)];
  shape(ins, { fill: '#1d2a44', lw: 5, shade: () => {
    for (let k = 0; k < 10; k++) { const u = (k + .5) / 10; stroke([L(ins[0], ins[1], u), L(ins[3], ins[2], u)], 5, { line: '#b8692c' }); stroke([L(ins[0], ins[1], u + .012), L(ins[3], ins[2], u + .012)], 1.5, { line: '#f0b585', boil: 0 }); }
    stroke([L(ins[0], ins[3], .05), L(ins[1], ins[2], .05)], 9, { line: '#b8692c' }); stroke([L(ins[0], ins[3], .95), L(ins[1], ins[2], .95)], 9, { line: '#b8692c' });
    fillOnly([L(ins[3], ins[2], .08), L(ins[3], ins[2], .3), L(ins[0], ins[1], .12), L(ins[0], ins[1], -.1)], '#ffffff', { boil: 0, alpha: .2 });
    fillOnly([L(ins[3], ins[2], .4), L(ins[3], ins[2], .46), L(ins[0], ins[1], .26), L(ins[0], ins[1], .2)], '#ffffff', { boil: 0, alpha: .14 });
  } });
}
function roofScene(t) {
  K.screenRect(C.sky);
  K.lightPool(130, 330, 700, 'rgba(255,240,180,1)', .5);
  sunDisk(130, 330, 90, t, { night: 0 });
  cloud(780, 260, .8); cloud(1050, 420, .55);
  // the building across the street: windows with frames, sills, a balcony
  fillOnly(rect(-400, 860, 520, 740), '#e0cfb2', { boil: 0 });
  for (let y = 920; y < 1500; y += 150) for (let x = -360; x < 100; x += 130) { shape(rect(x, y, 76, 92), { fill: '#7fb3d6', lw: 4, shade: () => { stroke([[x + 38, y], [x + 38, y + 92]], 3, { line: '#f4f1ea', boil: 0 }); fillOnly([[x, y], [x + 30, y], [x, y + 40]], '#ffffff', { boil: 0, alpha: .35 }); } }); shape(rect(x - 6, y + 92, 88, 8), { fill: '#f4f1ea', lw: 3 }); }
  // the roof: membrane with seams, a parapet with a coping
  fillOnly(rect(-800, 1460, 2800, 900), '#cfc8bb', { boil: 0 }); for (let k = 0; k < 5; k++) stroke([[-800, 1500 + k * k * 18 + k * 30], [2000, 1500 + k * k * 18 + k * 30]], 4, { line: '#b5ad9f', boil: .4 });
  shape(rect(-800, 1380, 2800, 80), { fill: '#e6dfd2', lw: 7, shade: () => hiS(rect(-800, 1380, 2800, 10), .6) });
  // frame, collector and tank, pipes
  for (const x of [560, 960]) strut([x, 1500], [x, 1150]); strut([560, 1150], [960, 1150]); strut([560, 1500], [960, 1150], 7);
  collectorFront([[520, 1440], [1000, 1440], [970, 1100], [550, 1100]]);
  for (const x of [600, 920]) strut([x, 1040], [x, 1104]);
  tankOutside(530, 860, 460, 180, t);
  K.tube([[990, 960], [1030, 960], [1030, 1420], [1000, 1420]], 10, '#c87a3a', '#f0b585');
  for (let k = 0; k < 3; k++) stroke([[200 + k * 120 + Math.sin(t * 2 + k) * 10, 560], [430 + k * 90, 1080]], 7, { line: C.ray, alpha: .7 });
}

// ───────── בפנים: חתך של המערכת ─────────
const ROOF = 1780;
const A = [150, 1700], B = [700, 1240];
const AX = [(B[0] - A[0]), (B[1] - A[1])], AL = Math.hypot(...AX), U = [AX[0] / AL, AX[1] / AL], N = [U[1], -U[0]];   // N: up-left, out of the glass
const co = (u, off) => [A[0] + AX[0] * u + N[0] * off, A[1] + AX[1] * u + N[1] * off];
const TK = { x: 600, y: 880, w: 430, h: 250 };
const SUN = [-60, 760];
const LOOP = [co(0, -8), co(1, -8), [745, 1205], [745, 1130], [745, 960], [960, 1100], [960, 1130], [960, 1180], [1040, 1220], [1040, 1755], [120, 1755], [120, 1722], co(0, -8)];
const LP = K.path(LOOP);
const L1 = LP.L[1] / LP.len, LIN = LP.L[3] / LP.len, LOUT = LP.L[6] / LP.len;
function waterCol(u) {
  if (u < L1) { const k = u / L1; return k < .33 ? C.cold : k < .7 ? C.warm : C.hot; }
  if (u < LIN) return C.hot;
  return C.cold;
}
function backdrop(t, w) {
  K.screenRect(skyCol(w));
  if (w.night < .5) K.lightPool(SUN[0], SUN[1], 900, 'rgba(255,240,180,1)', .45 * (1 - w.cloud));
  sunDisk(SUN[0], SUN[1], 130, t, w);
  if (w.cloud > 0) { cloud(-60, 640, 1.3, w.cloud); cloud(330, 520, 1.0, w.cloud); cloud(1150, 600, 1.1, w.cloud); }
  // far city skyline
  for (let k = 0; k < 9; k++) { const x = -500 + k * 260, h = 220 + hash(k * 3.1) * 260; fillOnly(rect(x, ROOF - 120 - h, 200, h + 120), w.night > .5 ? '#3a4670' : '#c9d6e0', { boil: 0 });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) fillOnly(rect(x + 24 + i * 60, ROOF - 90 - h + j * 60, 30, 34), w.night > .5 ? (hash(k * 7 + j * 3 + i) > .5 ? '#ffd86a' : '#2c3658') : '#e8f0f6', { boil: 0 }); }
  fillOnly(rect(-800, ROOF, 2800, 900), '#cfc8bb', { boil: 0 }); stroke([[-800, ROOF], [2000, ROOF]], 7);
  for (let k = 0; k < 4; k++) stroke([[-800, ROOF + 60 + k * k * 30 + k * 40], [2000, ROOF + 60 + k * k * 30 + k * 40]], 4, { line: '#b5ad9f', boil: .4 });
  if (w.winter > .5) for (let k = 0; k < 10; k++) shape(ell(-400 + k * 180 + hash(k) * 60, ROOF + 6, 50, 10, 12), { fill: '#ffffff', lw: 3 });
}
function frame() {
  for (const u of [.15, .85]) { const p = co(u, -70); strut(p, [p[0], ROOF], 10); shape(rr(p[0] - 22, ROOF - 10, 44, 12, 3), { fill: '#9aa4ae', lw: 4 }); }
  strut(co(.15, -70), [co(.85, -70)[0], ROOF], 7);
  for (const x of [660, 980]) { strut([x, TK.y + TK.h - 20], [x, ROOF], 10); shape(rr(x - 22, ROOF - 10, 44, 12, 3), { fill: '#9aa4ae', lw: 4 }); }
  strut([660, 1300], [980, 1300], 8);
}
function collector(t, w, heat) {
  // section: aluminium box, mineral-wool insulation, selective absorber with risers, air gap, tempered glass, end caps with seals
  shape([co(0, -70), co(1, -70), co(1, 70), co(0, 70)], { fill: '#b4bcc4', lw: 8 });
  shape([co(.01, -60), co(.99, -60), co(.99, -26), co(.01, -26)], { fill: '#f2d36b', lw: 4, shade: () => { for (let k = 0; k < 60; k++) { const a = co(.02 + k / 61, -56 + hash(k) * 26), b = co(.04 + k / 61, -50 + hash(k * 2) * 20); stroke([a, b], 2, { line: '#c9a43a', boil: .3 }); } } });
  shape([co(.01, -26), co(.99, -26), co(.99, 4), co(.01, 4)], { fill: '#1d2a44', lw: 4, shade: () => { fillOnly([co(.01, 0), co(.99, 0), co(.99, 4), co(.01, 4)], '#5a6d9a', { boil: 0 }); } });
  K.tube([co(-.02, -8), co(1.02, -8)], 14, '#c87a3a', '#f0b585', { boil: .3 });
  fillOnly([co(.01, 4), co(.99, 4), co(.99, 54), co(.01, 54)], heat > 0 ? '#f6dccb' : '#e8eef1', { boil: .3, alpha: .55 });
  shape([co(0, 54), co(1, 54), co(1, 68), co(0, 68)], { fill: '#bfe6f6', lw: 4, shade: () => fillOnly([co(0, 63), co(1, 63), co(1, 68), co(0, 68)], '#ffffff', { boil: 0, alpha: .7 }) });
  for (let k = 0; k < 6; k++) { const p = co(.08 + k * .16, 61); stroke([[p[0] - 12, p[1] + 6], [p[0] + 10, p[1] - 10]], 3, { line: '#ffffff' }); }
  for (const u of [0, 1]) { const s = u ? -1 : 1; shape([co(u, -72), co(u + s * .03, -72), co(u + s * .03, 72), co(u, 72)], { fill: '#9aa4ae', lw: 5 }); shape([co(u + s * .03, 52), co(u + s * .05, 52), co(u + s * .05, 70), co(u + s * .03, 70)], { fill: '#24272c', lw: 3 }); }
}
// sun rays: arrive, pass the glass, are absorbed by the plate; red heat bounces back and is stopped by the glass
function sunRays(t, on, trap = 0) {
  if (on <= 0) return;
  for (let k = 0; k < 6; k++) { const end = co(.08 + k * .17, 6), start = [SUN[0] + 90, SUN[1] + 90];
    const pts = []; for (let j = 0; j <= 30; j++) { const u = j / 30, x = lerp(start[0], end[0], u), y = lerp(start[1], end[1], u), d = Math.hypot(end[0] - start[0], end[1] - start[1]);
      const o = 7 * Math.sin(u * d / 26 - t * 14); pts.push([x - (end[1] - start[1]) / d * o, y + (end[0] - start[0]) / d * o]); }
    stroke(pts, 13, { line: INK, alpha: on }); stroke(pts, 7, { line: C.ray, alpha: on });
    shape(ell(end[0], end[1], 12 + 6 * Math.sin(t * 9 + k), 8, 10), { fill: C.hot, lw: 3, alpha: on }); }
  if (trap > 0) for (let k = 0; k < 6; k++) { const u = .1 + k * .15, ph = (t * 1.1 + k * .3) % 1, up = ph < .5 ? ph * 2 : 2 - ph * 2, p = co(u + ph * .05, 4 + up * 46);
    shape(ell(p[0], p[1], 8, 8, 10), { fill: C.ir, lw: 3, alpha: trap }); }
}
function tank(t, w, el) {
  const { x, y, w: tw, h } = TK, r = h / 2;
  // cladding with end caps, straps, valve on top
  shape(rr(x, y, tw, h, r), { fill: '#f3f5f6', lw: 8, shade: () => { fillOnly(rect(x, y + h * .66, tw, h * .34), '#cfd6dc', { boil: 0 }); hiS(rect(x + r * .5, y + 12, tw - r, 10), .9); } });
  shape(rect(x + tw * .5 - 6, y - 30, 12, 32), { fill: '#d0a636', lw: 4 }); shape(rr(x + tw * .5 - 16, y - 46, 32, 18, 4), { fill: '#e0b43e', lw: 4 }); stroke([[x + tw * .5 + 12, y - 40], [x + tw * .5 + 44, y - 52]], 5, { line: '#e8312a' });
  // cutaway: insulation foam ring and the stratified water
  const ix = x + 56, iy = y + 36, iw = tw - 112, ih = h - 72;
  shape(rr(ix - 22, iy - 22, iw + 44, ih + 44, (ih + 44) / 2), { fill: C.foam, lw: 5, shade: () => { for (let k = 0; k < 50; k++) fillOnly(ell(ix - 18 + hash(k) * (iw + 36), iy - 18 + hash(k * 2.3) * (ih + 36), 5, 4, 8), C.foamS, { boil: 0 }); } });
  shape(rr(ix, iy, iw, ih, ih / 2), { fill: C.cold, lw: 6, shade: () => {
    fillOnly(rect(ix, iy, iw, ih * .42), C.hot, { boil: .2 }); fillOnly(rect(ix, iy + ih * .42, iw, ih * .2), C.warm, { boil: .2 }); fillOnly(rect(ix, iy + ih * .62, iw, ih * .38), C.cold, { boil: .2 });
    hiS(rect(ix + 30, iy + 8, iw - 60, 6), .45);
    // the hot inlet pipe rises inside; the cold outlet at the bottom
    K.tube([[745, iy + ih + 30], [745, 960]], 12, '#c87a3a', '#f0b585');
  } });
  for (const sx of [x + tw * .22, x + tw * .78]) shape(rect(sx - 8, y - 3, 16, 40), { fill: '#b4bcc4', lw: 4 });
  // electric element: flange on the right end, a sheathed U-element in the lower water
  const ex = x + tw - 60, ey = iy + ih - 34;
  shape(rr(x + tw - 14, y + h * .5 - 6, 40, 70, 6), { fill: '#d9dde2', lw: 5, shade: () => hiS(rect(x + tw - 10, y + h * .5, 6, 56), .6) });
  stroke(quad([x + tw + 26, y + h * .5 + 50], [x + tw + 70, y + h * .7], [x + tw + 60, y + h + 120]), 6, { line: '#2b2b2b' });
  const U2 = [[ex, ey], [ex - 190, ey], ...K.arc(ex - 190, ey - 16, 16, 16, Math.PI / 2, Math.PI * 1.5, 10), [ex, ey - 32]];
  stroke(U2, 16, { line: INK }); stroke(U2, 9, { line: el > 0 ? C.elementHot : '#a9b3bc' });
  if (el > 0) { glowAt(ex - 100, ey - 16, 140, '#ff8a3c', .45); for (let k = 0; k < 4; k++) K.heatWave(ex - 170 + k * 50, ey - 40, 60, t + k, { col: C.hot, lw: 5, amp: 6 }); }
}
function pipes() {
  K.tube(LOOP.slice(1, 4), 22, '#c87a3a', '#f0b585');
  K.tube(LOOP.slice(6, 12).concat([co(0, -8)]), 22, '#c87a3a', '#f0b585');
  // pipe lagging on the riser, unions with nuts
  for (const p of [[745, 1180], [1040, 1240], [1040, 1700], [200, 1755]]) shape(rr(p[0] - 18, p[1] - 12, 36, 24, 4), { fill: '#d0a636', lw: 4, shade: () => stroke([[p[0], p[1] - 12], [p[0], p[1] + 12]], 2, { line: '#8a6418', boil: 0 }) });
}
function flow(t, sp, heat) {
  const n = 64; for (let k = 0; k < n; k++) { const u = ((k / n + t * .03 * sp) % 1 + 1) % 1, [x, y] = LP.at(u);
    if (u > LIN && u < LOUT) continue;   // inside the tank: no dots
    const col = heat > .3 ? waterCol(u) : C.cold; dot(x, y, 12, INK); dot(x, y, 8, col); }
}
// big flow arrows: hot rises, cold sinks
function arrows(t, on) {
  if (on <= 0) return;
  const bob = Math.sin(t * 5) * 8;
  K.tag('↑', 680, 1180 + bob, { size: 64, bg: '#ffd9c8', fill: INK }); K.tag('↓', 975, 1480 - bob, { size: 64, bg: '#d6ecfa', fill: INK });
}

// ───────── מצלמה ─────────
const WIDE = [560, 1160, .9];
const GUYCU = [840, 1640, 2.0];
const SH = [...K.introShots([560, 1010, .95], [480, 1130, 1.18], [760, 1270]),
  [PT.sw, WIDE, [560, 1150, .92]],
  [AT.c2 + .3, [420, 1450, 1.4], [425, 1445, 1.46]],
  [AT.c2 + 4.0, [450, 1440, 2.0], [455, 1435, 2.1]],
  [AT.c3 - .05, [480, 1420, 2.4], [490, 1410, 2.5]],
  [AT.g2 - .05, GUYCU, [840, 1640, 2.05]],
  [AT.c4 - .05, WIDE, [580, 1150, .93]],
  [AT.g3 - .05, GUYCU, [840, 1640, 2.05]],
  [AT.c5 - .05, [810, 1010, 1.5], [815, 1005, 1.55]],
  [AT.g4 - .05, GUYCU, [840, 1640, 2.05]],
  [AT.c6 - .1, WIDE, [570, 1150, .93]],
  [AT.g5 - .05, [840, 1640, 2.3], [840, 1640, 2.35]],
  [AT.c7 - 1.0, [600, 1560, 1.25], [605, 1555, 1.3]]];
K.shake(AT.g5 + .05, .4, 12);

function cast(t) {
  if (t >= AT.c2 + .3 && t < AT.g2 - .05) return { c: [2000, ROOF, .42], g: [2100, ROOF, .42, -1] };   // collector close-ups
  if (t >= AT.c5 - .05 && t < AT.g4 - .05) return { c: [2000, ROOF, .42], g: [2100, ROOF, .42, -1] };   // tank-only shot
  return { c: [760, ROOF, .42], g: [860, ROOF, .42, -1] };
}

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    roofScene(t);
    K.CUBE(320, 1560, 1.0, 1, t, { mood: 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(490, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    K.portalAt(760, 1270, t, 110);
  } else {
    const w = weather(t);
    const sp = t < AT.c3 + 1 ? 0 : w.night > .5 ? 0 : w.cloud > .5 ? .25 : 1;
    const heat = t < AT.c3 ? 0 : 1;
    backdrop(t, w);
    frame();
    pipes();
    collector(t, w, heat);
    tank(t, w, w.cloud > .5 && t < AT.g4 ? 1 : 0);
    flow(t, sp, heat);
    sunRays(t, w.sun > .3 ? (w.summerC > .5 ? .25 : 1) : 0, t >= AT.c2 + 3.5 && t < AT.c3 + .5 ? 1 : 0);
    arrows(t, t >= AT.c4 + 1.0 && t < AT.g3 ? 1 : 0);
    if ((w.winter > .5 || w.summerC > .5) && t >= AT.c6 - .1) K.tag(w.winter > .5 ? 'חורף, בהיר' : 'קיץ, מעונן', 330, 1020, { size: 50, bg: w.winter > .5 ? '#e4f3fb' : '#fff1d6', fill: INK });
    const { c, g } = cast(t), wow = t >= AT.g5 - .1 && t < AT.c7;
    K.CUBE(c[0], c[1], c[2], 1, t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'happy', device: 1, look: t >= AT.c7 ? [.9, -.1] : [.6, -.5] });
    K.GUY(g[0], g[1], g[2], g[3], t, { mood: wow ? 'surprised' : t >= AT.c7 ? 'calm' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.6] });
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'hiss', dur: 6, v: .05 },
  { t: AT.c2 + .8, type: 'sweep', dur: 1.5, f0: 900, f1: 1400, v: .12 },
  { t: AT.c3 + 1, type: 'bubbles', dur: 4, rate: 4, v: .2 },
  { t: AT.c4 + 1.0, type: 'bubbles', dur: 5, rate: 6, v: .25 },
  { t: AT.c5 - .05, type: 'whoosh', dur: .6, v: .3 },
  { t: AT.c5 + 2.6, type: "whoosh", dur: .8, v: .3 },
  { t: AT.c5 + 4.0, type: 'clack', v: .6 }, { t: AT.c5 + 4.1, type: 'hum', dur: 2.2, f: 50, v: .25 },
  { t: AT.c6 + 5.0, type: 'whoosh', dur: .9, v: .3 },
  { t: AT.g5, type: 'ding', m: 84, v: .25 },
]);
