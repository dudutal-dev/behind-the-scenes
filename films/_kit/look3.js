// look3.js — modern 2D look for the series "מאחורי הקלעים".
// Clean vector drawing (no line boil), soft form shading from one key light (upper left), thin outlines in a darker tone
// of each colour, glossy highlights, soft cast shadows. Characters keep their identity (curly hair, round glasses,
// mustard sweater; pink cube) but get adult proportions: the guy is about five heads tall.
// Drawing is in local units on the toon.js matrix (push/translate/scale), so the series camera still works.
import * as T from './toon.js';
import { clamp, lerp, hash, TAU } from '/core/lib.js';

export const g = () => T.g;
export function apply() { const m = T.getM(); T.g.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]); }
export const px = n => n / T.zoom();                       // screen pixels → local units
export function P2(fn) { const p = new Path2D(); fn(p); return p; }
export function poly(pts, closed = true) { return P2(p => { p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); if (closed) p.closePath(); }); }
// smooth closed/open curve through points (Catmull-Rom → Bezier)
export function smooth(pts, closed = true, k = 1) {
  return P2(p => {
    const n = pts.length, P = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
    p.moveTo(pts[0][0], pts[0][1]);
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) { const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6 * k, p1[1] + (p2[1] - p0[1]) / 6 * k, p2[0] - (p3[0] - p1[0]) / 6 * k, p2[1] - (p3[1] - p1[1]) / 6 * k, p2[0], p2[1]); }
    if (closed) p.closePath();
  });
}
export function rrect(x, y, w, h, r) { return P2(p => p.roundRect(x, y, w, h, r)); }
export function ellipse(cx, cy, rx, ry, rot = 0) { return P2(p => p.ellipse(cx, cy, Math.abs(rx), Math.abs(ry), rot, 0, TAU)); }

// —— colour ——
function hx(c) { c = c.replace('#', ''); if (c.length === 3) c = [...c].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); }
export function mix(a, b, k) { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); }
export const shade = (c, k) => mix(c, '#1a1020', k);          // darker, slightly cool (shadow side)
export const tint = (c, k) => mix(c, '#fff8ec', k);           // lighter, slightly warm (key light)
export const rgba = (c, a) => { const [r, g_, b] = hx(c); return `rgba(${r},${g_},${b},${a})`; };

// —— fills ——
// linear gradient between two local points
export function lin(x0, y0, x1, y1, stops) { const gr = T.g.createLinearGradient(x0, y0, x1, y1); for (const [o, c] of stops) gr.addColorStop(o, c); return gr; }
export function rad(x, y, r0, r1, stops, x1 = x, y1 = y) { const gr = T.g.createRadialGradient(x, y, r0, x1, y1, r1); for (const [o, c] of stops) gr.addColorStop(o, c); return gr; }
// form shading: a volume lit from the upper left. bbox [x0,y0,x1,y1]. mirrored sets flip so the light stays on the left of the screen
export function form(path, base, [x0, y0, x1, y1], { lit = .22, dark = .3, line = .42, lw = 2.4, edge = true, gloss = 0, flipX = T.mirrored() } = {}) {
  const g = T.g; apply();
  const [lx, rx] = flipX ? [x1, x0] : [x0, x1];
  g.fillStyle = lin(lx, y0, rx, y1 + (y1 - y0) * .3, [[0, tint(base, lit)], [.45, base], [1, shade(base, dark)]]);
  g.fill(path);
  if (gloss) { g.save(); g.clip(path); g.globalAlpha = gloss; g.fillStyle = rad(lerp(lx, rx, .3), lerp(y0, y1, .2), 0, Math.max(x1 - x0, y1 - y0) * .55, [[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]); g.fill(path); g.restore(); }
  if (edge) { g.lineWidth = px(lw); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = shade(base, line); g.stroke(path); }
}
export function flat(path, col, { line = 0, lw = 2.2, alpha = 1 } = {}) { const g = T.g; apply(); g.globalAlpha = alpha; g.fillStyle = col; g.fill(path); if (line) { g.lineWidth = px(lw); g.lineJoin = 'round'; g.strokeStyle = typeof line === 'string' ? line : shade(col, line); g.stroke(path); } g.globalAlpha = 1; }
export function line(path, col, w, { cap = 'round', alpha = 1, screen = false } = {}) { const g = T.g; apply(); g.globalAlpha = alpha; g.lineWidth = screen ? px(w) : w; g.lineCap = cap; g.lineJoin = 'round'; g.strokeStyle = col; g.stroke(path); g.globalAlpha = 1; }
export function clip(path, fn) { const g = T.g; g.save(); apply(); g.clip(path); fn(); g.restore(); }
// soft cast shadow of a path (offset down-right, away from the key light)
export function castShadow(path, { dx = 14, dy = 10, blur = 18, a = .22, col = '20,12,30' } = {}) {
  const g = T.g; g.save(); apply(); const z = T.zoom(); g.filter = `blur(${blur * z}px)`; g.translate(dx, dy); g.fillStyle = `rgba(${col},${a})`; g.fill(path); g.restore(); g.filter = 'none';
}
// contact shadow on the floor: soft ellipse
export function contact(x, y, rx, a = .3) { const g = T.g; apply(); g.save(); g.translate(x, y); g.scale(1, .16);
  g.fillStyle = rad(0, 0, 0, rx, [[0, `rgba(25,15,30,${a})`], [.6, `rgba(25,15,30,${a * .45})`], [1, 'rgba(25,15,30,0)']]); g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); }
export function glow(x, y, r, col, a = .5) { const g = T.g; apply(); g.globalAlpha = a; g.fillStyle = rad(x, y, 0, r, [[0, col], [1, rgba(col, 0)]]); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1; }
// a thick limb drawn as a stroked polyline: outline then fill, with a soft light stripe
export function limb(pts, w, col, { w1 = w, lit = true, lineK = .42 } = {}) {
  const g = T.g; apply(); const p = smooth(pts, false);
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = shade(col, lineK); g.lineWidth = Math.max(w, w1) + px(4.8); g.stroke(p);
  g.strokeStyle = col; g.lineWidth = Math.max(w, w1); g.stroke(p);
  if (lit) { const fl = T.mirrored() ? -1 : 1; g.save(); g.translate(-w * .18 * fl, -w * .08); g.strokeStyle = tint(col, .25); g.lineWidth = w * .34; g.globalAlpha = .55; g.stroke(p); g.restore();
    g.save(); g.translate(w * .22 * fl, w * .05); g.strokeStyle = shade(col, .22); g.lineWidth = w * .3; g.globalAlpha = .55; g.stroke(p); g.restore(); }
}
// two-bone IK: elbow on the outside (side = +1 right arm, -1 left arm)
export function ik(S, Tg, L1, L2, side) {
  let dx = Tg[0] - S[0], dy = Tg[1] - S[1], d = Math.hypot(dx, dy); const dm = Math.min(d, L1 + L2 - .5), dmin = Math.abs(L1 - L2) + 2;
  const dd = Math.max(dm, dmin); const a = Math.atan2(dy, dx), b = Math.acos(clamp((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd), -1, 1));
  // of the two elbow solutions, take the lower one (elbows hang), nudged to the outside
  const E1 = [S[0] + Math.cos(a + b) * L1, S[1] + Math.sin(a + b) * L1], E2 = [S[0] + Math.cos(a - b) * L1, S[1] + Math.sin(a - b) * L1];
  const sc = e => e[1] + (e[0] - S[0]) * side * .35, E = sc(E1) > sc(E2) ? E1 : E2;
  const H = [S[0] + Math.cos(a) * dd, S[1] + Math.sin(a) * dd];
  return [E, H];
}

// ═════════ the guy ═════════
export const GC = { skin: '#f0bf98', skinD: '#d8936b', hair: '#33221b', hairL: '#5a3e31', sweater: '#dca13a', rib: '#c48a26', pants: '#566246', shoe: '#6a4331', sole: '#efe9df',
  shirt: '#f4f6f8', frame: '#231c1f', iris: '#4a2e1e', mouth: '#6e2433', tongue: '#e07282', teeth: '#ffffff', brow: '#2b1d18', blush: '#f19a8a' };
// local units: feet at y 0, top of the hair about -770 (≈ 1.78 m at 4.3 units/cm). p is the same pose object as kit.guy()
export function guy(x, y, s, face, p) {
  const { armR = [96, -250], armL = [-92, -250], look = [0, 0], lid = .12, brow = 0, o = 0, sm = .4, w = 1, panic = 0, lean = 0, sq = 0, blink = false, t = 0, stride = 0, phase = 0 } = p;
  const C = GC;
  T.push(); T.translate(x, y); T.scale(s * face * (1 + sq * .5), s * (1 - sq)); T.rotate(lean);
  const jx = panic ? (hash(Math.floor(t * 12) * 3.1) - .5) * 7 * panic : 0; T.translate(jx, 0);
  const fl = T.mirrored();
  // arms: map the old kit targets (shoulder at y -405) to this body (shoulder at y -548)
  const map = (h, sx) => [sx * 64 + (h[0] - sx * 78) * 1.25, -540 + (h[1] + 405) * 1.3];
  const SR = [64, -540], SL = [-64, -540];
  const hR = map(armR, 1), hL = map(armL, -1);
  // —— back arm ——
  {
    const [E, H] = ik(SL, hL, 104, 98, -1);
    arm(SL, E, H, shade(C.sweater, .12), shade(C.rib, .1), shade(C.skin, .08), -1);
  }
  // —— legs ——
  const sw = stride * Math.sin(phase), lift = stride * Math.max(0, Math.cos(phase));
  for (const [sx, k] of [[-1, -1], [1, 1]]) {
    const off = sw * k * 60, up = (k > 0 ? Math.max(0, Math.sin(phase)) : Math.max(0, -Math.sin(phase))) * stride * 18;
    const hip = [sx * 30, -335], knee = [sx * 32 + off * .55, -178 - up], ank = [sx * 34 + off, -30 - up * .8];
    limb([hip, knee, ank], 56, sx < 0 ? shade(C.pants, .1) : C.pants, { w1: 48 });
    // shoe: toe points to the facing side (+x local)
    const sh = smooth([[ank[0] - 30, ank[1] + 2], [ank[0] - 24, ank[1] - 22], [ank[0] + 18, ank[1] - 24], [ank[0] + 52, ank[1] - 8], [ank[0] + 56, ank[1] + 18], [ank[0] - 28, ank[1] + 22]]);
    form(sh, sx < 0 ? shade(C.shoe, .1) : C.shoe, [ank[0] - 30, ank[1] - 24, ank[0] + 56, ank[1] + 22], { gloss: .35 });
    flat(rrect(ank[0] - 32, ank[1] + 14, 92, 12, 6), C.sole, { line: .35 });
  }
  // —— torso: sweater over a white collar ——
  const torso = smooth([[-34, -578], [-70, -560], [-86, -520], [-84, -440], [-78, -360], [-80, -322], [0, -316], [80, -322], [78, -360], [84, -440], [86, -520], [70, -560], [34, -578], [0, -572]]);
  castShadow(torso, { dx: 10, dy: 6, blur: 14, a: .12 });
  form(torso, C.sweater, [-86, -578, 86, -316], { lit: .2, dark: .28 });
  clip(torso, () => {
    flat(rrect(-90, -346, 180, 30, 8), C.rib);                                   // ribbed hem
    for (let x = -80; x < 84; x += 9) line(poly([[x, -344], [x, -318]], false), shade(C.rib, .2), 1.6, { alpha: .6 });
    for (const xx of [-36, 0, 36]) line(smooth([[xx - 6, -540], [xx, -460], [xx - 4, -380]], false), shade(C.sweater, .18), 2.2, { alpha: .45 });   // cable knit
  });
  // neck + collar
  form(rrect(-22, -606, 44, 40, 14), C.skinD, [-22, -606, 22, -566], { lit: .1, dark: .15 });
  const col = smooth([[-38, -578], [-22, -566], [0, -560], [22, -566], [38, -578], [30, -586], [0, -574], [-30, -586]]);
  form(col, C.shirt, [-38, -586, 38, -560], { lit: .05, dark: .2 });
  form(smooth([[-36, -582], [0, -566], [36, -582], [40, -574], [0, -554], [-40, -574]]), C.rib, [-40, -582, 40, -554], { dark: .2 });
  // —— head ——
  const HX = 0, HY = -668, fx = 7;                   // fx: features turned a little toward the facing side
  // hair behind
  const back_ = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * (1.02 + i / 16 * .96), r = 86 + (i % 2) * 9; back_.push([HX + Math.cos(a) * r * 1.02, HY - 12 + Math.sin(a) * r * 1.05]); }
  back_.push([HX + 80, HY + 20], [HX - 80, HY + 20]);
  form(smooth(back_), C.hair, [HX - 90, HY - 110, HX + 90, HY + 20], { lit: .12, dark: .25 });
  // ears
  for (const sx of [-1, 1]) { const e = ellipse(HX + sx * 66, HY + 6, 13, 19); form(e, sx < 0 ? C.skin : C.skinD, [HX + sx * 66 - 13, HY - 13, HX + sx * 66 + 13, HY + 25], { lit: .1 }); line(P2(q => q.arc(HX + sx * 66, HY + 6, 7, sx < 0 ? 2 : -1.2, sx < 0 ? 4.4 : 1.2)), shade(C.skin, .35), px(2)); }
  const headP = smooth([[HX - 66, HY - 30], [HX - 58, HY - 78], [HX, HY - 96], [HX + 58, HY - 78], [HX + 66, HY - 30], [HX + 62, HY + 26], [HX + 40, HY + 66], [HX + fx, HY + 80], [HX - 34, HY + 68], [HX - 60, HY + 28]]);
  form(headP, C.skin, [HX - 66, HY - 96, HX + 66, HY + 80], { lit: .16, dark: .2 });
  clip(headP, () => { glow(HX - 40 + fx, HY + 30, 22, C.blush, .35); glow(HX + 44 + fx, HY + 30, 20, C.blush, .3); });
  // curly fringe in front
  const fr = []; for (let i = 0; i <= 12; i++) { const u = i / 12, a = Math.PI * (1.08 + u * .84), r = 74 + (i % 2 ? 14 : 0); fr.push([HX + Math.cos(a) * r, HY - 44 + Math.sin(a) * r * .72]); }
  fr.push([HX + 62, HY - 40], [HX + 30, HY - 58], [HX, HY - 52], [HX - 30, HY - 58], [HX - 62, HY - 40]);
  const frP = smooth(fr);
  form(frP, C.hair, [HX - 80, HY - 110, HX + 80, HY - 40], { lit: .14, dark: .22 });
  clip(frP, () => { for (let i = 0; i < 9; i++) { const a = Math.PI * (1.12 + i / 8 * .76), r = 68; const cx = HX + Math.cos(a) * r * .8, cy = HY - 62 + Math.sin(a) * r * .55;
    line(P2(q => q.arc(cx, cy, 12, Math.PI * 1.1, Math.PI * 1.9)), C.hairL, 3.2, { alpha: .8 }); } });
  // eyes behind the glasses
  const EY = HY - 10, EX = 30, open = blink ? 0 : 1, wide = 1 + panic * .25;
  for (const sx of [-1, 1]) {
    const cx = HX + fx + sx * EX;
    if (!open) { line(P2(q => { q.moveTo(cx - 12, EY + 2); q.quadraticCurveTo(cx, EY + 8, cx + 12, EY + 2); }), C.frame, 3.2); continue; }
    const eyeP = ellipse(cx, EY, 12.5 * wide, 14 * wide);
    flat(eyeP, '#ffffff');
    clip(eyeP, () => {
      const ix = cx + look[0] * 5, iy = EY + look[1] * 5 + 1;
      flat(ellipse(ix, iy, 8.5, 9.5), C.iris); flat(ellipse(ix, iy, 4.4, 4.8), '#120a0c');
      flat(ellipse(ix - 3, iy - 4, 2.6, 2.6), '#ffffff');
      const L = clamp(lid * (1 - panic), 0, .9); if (L > 0) flat(rrect(cx - 20, EY - 16, 40, 30 * L + 2, 2), C.skin);
      line(P2(q => { q.moveTo(cx - 14, EY - 14 + 30 * L); q.lineTo(cx + 14, EY - 14 + 30 * L); }), shade(C.skin, .4), 2.4);
    });
    line(eyeP, shade(C.skin, .5), px(1.6));
  }
  // glasses: round frames, slight lens tint and a glint, bridge and temples
  for (const sx of [-1, 1]) {
    const cx = HX + fx + sx * EX, lens = rrect(cx - 26, EY - 22, 52, 44, 20);
    flat(lens, 'rgba(210,230,245,.16)');
    clip(lens, () => flat(poly([[cx - 26, EY + 10], [cx - 6, EY - 24], [cx + 4, EY - 24], [cx - 16, EY + 10]]), 'rgba(255,255,255,.28)'));
    line(lens, C.frame, 5.5);
  }
  line(P2(q => { q.moveTo(HX + fx - 4, EY - 6); q.quadraticCurveTo(HX + fx, EY - 12, HX + fx + 4, EY - 6); }), C.frame, 5);
  for (const sx of [-1, 1]) line(poly([[HX + fx + sx * (EX + 26), EY - 6], [HX + sx * 66, EY - 2]], false), C.frame, 4.5);
  // eyebrows
  for (const sx of [-1, 1]) { const cx = HX + fx + sx * EX, by = EY - 34 - brow * 9 - panic * 4;
    line(P2(q => { q.moveTo(cx - 16 * sx * -1 - (sx < 0 ? 0 : 0), by + 4 + (sx > 0 ? brow * -2 : 0)); q.quadraticCurveTo(cx, by - 6 - brow * 3, cx + 17 * sx, by + 3 - brow * 2 + panic * 3); }), C.brow, 7); }
  // nose
  const NX = HX + fx + 6, NY = HY + 22;
  flat(smooth([[NX - 4, NY - 22], [NX + 6, NY - 2], [NX + 4, NY + 6], [NX - 8, NY + 6]]), rgba(C.skinD, .45));
  line(P2(q => { q.moveTo(NX - 8, NY + 4); q.quadraticCurveTo(NX - 2, NY + 9, NX + 6, NY + 3); }), shade(C.skin, .38), 2.6);
  // mouth
  mouthShape(HX + fx + 2, HY + 50, 34 * w, o, sm);
  if (panic > .3) { drop(HX - 76, HY - 30, 1); drop(HX + 78, HY, .8); }
  // —— front arm ——
  {
    const [E, H] = ik(SR, hR, 104, 98, 1);
    arm(SR, E, H, C.sweater, C.rib, C.skin, 1);
  }
  T.pop();
}
// a sleeve that tapers from the shoulder to the wrist (one closed outline, form-shaded), a ribbed cuff, then the hand
function arm(S, E, H, col, rib, skin, side) {
  const W = [[S, 23], [E, 18], [H, 15]], A = [], B = [];
  for (let i = 0; i < 3; i++) { const p = W[i][0], q = W[Math.max(0, i - 1)][0], r = W[Math.min(2, i + 1)][0];
    let tx_ = r[0] - q[0], ty_ = r[1] - q[1]; const l = Math.hypot(tx_, ty_) || 1; tx_ /= l; ty_ /= l; const w = W[i][1];
    A.push([p[0] - ty_ * w, p[1] + tx_ * w]); B.push([p[0] + ty_ * w, p[1] - tx_ * w]); }
  const a0 = Math.atan2(E[1] - S[1], E[0] - S[0]), a1 = Math.atan2(H[1] - E[1], H[0] - E[0]);
  const sleeve = P2(q => { q.moveTo(...A[0]); q.quadraticCurveTo(A[1][0], A[1][1], A[2][0], A[2][1]); q.lineTo(...B[2]); q.quadraticCurveTo(B[1][0], B[1][1], B[0][0], B[0][1]); q.arc(S[0], S[1], 23, a0 - Math.PI / 2, a0 + Math.PI / 2, true); q.closePath(); });
  const xs = [S[0], E[0], H[0]], ys = [S[1], E[1], H[1]];
  castShadow(sleeve, { dx: 6 * side, dy: 6, blur: 8, a: .22 });
  form(sleeve, col, [Math.min(...xs) - 24, Math.min(...ys) - 24, Math.max(...xs) + 24, Math.max(...ys) + 24], { lit: .2, dark: .3, line: .5, lw: 2.8 });
  // a soft crease at the elbow
  line(P2(q => { const m = [E[0] + Math.cos(a1 + Math.PI / 2 * side) * 6, E[1] + Math.sin(a1 + Math.PI / 2 * side) * 6]; q.arc(m[0], m[1], 10, a1 - 1, a1 + 1); }), shade(col, .3), px(1.8), { alpha: .7 });
  // cuff
  const c = Math.cos(a1), s_ = Math.sin(a1), C = (u, v) => [H[0] + c * u - s_ * v, H[1] + s_ * u + c * v];
  form(poly([C(-12, -17), C(4, -17), C(4, 17), C(-12, 17)]), rib, [H[0] - 18, H[1] - 18, H[0] + 18, H[1] + 18], { lit: .1, dark: .25 });
  hand(C(4, 0), a1, skin, side);
}
// a relaxed hand: palm along the forearm, fingers together, thumb on the inner, upper side
function hand(H, a, col, side) {
  const c = Math.cos(a), s_ = Math.sin(a);
  const n = [-s_, c], th = (n[0] * -side + n[1] * -.6) > 0 ? 1 : -1;      // thumb toward the body and upward
  const X = (u, v) => [H[0] + c * u - s_ * v * th, H[1] + s_ * u + c * v * th];
  const bb = [H[0] - 50, H[1] - 50, H[0] + 50, H[1] + 50];
  const palm = smooth([X(0, -14), X(20, -16), X(40, -13), X(50, -4), X(50, 6), X(40, 13), X(18, 15), X(0, 13)], true, .9);
  form(palm, col, bb, { lit: .14, dark: .18 });
  for (const v of [-4, 4]) line(poly([X(34, v), X(48, v * 1.1)], false), shade(col, .3), px(1.6));      // finger gaps
  const thumb = smooth([X(4, 10), X(16, 16), X(30, 22), X(36, 20), X(32, 13), X(16, 8)], true, .9);
  form(thumb, col, bb, { lit: .1, dark: .22 });
}
export function mouthShape(cx, cy, mw, o, sm) {
  const hw = mw / 2, k = mw * .22, lc = [cx - hw, cy - sm * k], rc = [cx + hw, cy - sm * k];
  if (o < .07) { line(P2(q => { q.moveTo(...lc); q.quadraticCurveTo(cx, cy + sm * k * 1.3, ...rc); }), GC.mouth, 4); return; }
  const h = o * mw * .7;
  const m = P2(q => { q.moveTo(...lc); q.quadraticCurveTo(cx, cy - h * .2 + sm * k * .5, ...rc); q.quadraticCurveTo(cx, cy + h + sm * k * .5, ...lc); q.closePath(); });
  flat(m, GC.mouth);
  clip(m, () => { if (o > .2) flat(rrect(cx - hw, cy - h * .3 - 2, mw, h * .32 + 4, 3), GC.teeth); flat(ellipse(cx + 2, cy + h * .95, hw * .62, h * .42), GC.tongue); });
  line(m, shade(GC.mouth, .3), 2.6);
}
export function drop(x, y, s = 1) { const d = smooth([[x, y - 16 * s], [x + 9 * s, y + 4 * s], [x, y + 12 * s], [x - 9 * s, y + 4 * s]]); form(d, '#bfe6ff', [x - 9 * s, y - 16 * s, x + 9 * s, y + 12 * s], { gloss: .6 }); }

// ═════════ the cube ═════════
export const CC = { front: '#ff7a12', top: '#ffab4a', side: '#d65a00', limb: '#e86a08', iris: '#2b1b14', device: '#59636f' };
// local: feet at 0, body 210 wide, top face at about -296. p is the kit.cube() pose
export function cube(x, y, s, face, p) {
  const { armR = [128, -96], armL = [-126, -96], look = [0, 0], lid = .46, o = 0, sm = -.1, sq = 0, lean = 0, blink = false, device = 0, press = 0 } = p;
  const C = CC;
  T.push(); T.translate(x, y); T.scale(s * face * (1 + sq * .6), s * (1 - sq)); T.rotate(lean);
  // legs
  for (const sx of [-1, 1]) { limb([[sx * 44, -60], [sx * 46, -18]], 34, sx < 0 ? shade(C.limb, .1) : C.limb); form(ellipse(sx * 46 + 8, -8, 26, 13), shade(C.limb, .05), [sx * 46 - 18, -21, sx * 46 + 34, 5], { gloss: .3 }); }
  // back arm
  limb([[-100, -150], [lerp(-100, armL[0], .5) - 10, lerp(-150, armL[1], .5) + 8], armL], 26, shade(C.limb, .12));
  form(ellipse(armL[0], armL[1], 16, 16), shade(C.limb, .1), [armL[0] - 16, armL[1] - 16, armL[0] + 16, armL[1] + 16]);
  // body: front, side, top faces with rounded edges
  const front = rrect(-104, -262, 208, 212, 36);
  const side = smooth([[100, -250], [128, -276], [140, -262], [140, -86], [128, -66], [100, -56]], true, .7);
  const top = smooth([[-96, -260], [-70, -288], [120, -290], [136, -276], [104, -258]], true, .6);
  castShadow(front, { dx: 16, dy: 8, blur: 16, a: .16 });
  form(side, C.side, [100, -290, 140, -56], { lit: .05, dark: .2 });
  form(top, C.top, [-96, -290, 136, -258], { lit: .2, dark: .05 });
  const g = T.g; apply();
  g.fillStyle = lin(-104, -262, 60, -40, [[0, tint(C.front, .18)], [.5, C.front], [1, shade(C.front, .14)]]); g.fill(front);
  clip(front, () => { glow(-58, -220, 90, '#ffffff', .32); flat(rrect(-84, -252, 120, 12, 6), 'rgba(255,255,255,.35)'); glow(-40, -110, 26, '#ff3d1f', .25); glow(46, -110, 24, '#ff3d1f', .22); });
  line(front, shade(C.front, .4), px(2.4)); line(side, shade(C.side, .4), px(2.2)); line(top, shade(C.top, .45), px(2.2));
  // eyes
  for (const sx of [-1, 1]) {
    const cx = sx * 44, cy = -172;
    if (blink) { line(P2(q => { q.moveTo(cx - 22, cy + 4); q.quadraticCurveTo(cx, cy + 14, cx + 22, cy + 4); }), C.iris, 5); continue; }
    const e = ellipse(cx, cy, 30, 34); flat(e, '#ffffff');
    clip(e, () => { const ix = cx + look[0] * 10, iy = cy + look[1] * 10 + 2; flat(ellipse(ix, iy, 16, 18), C.iris); flat(ellipse(ix - 5, iy - 7, 6, 6), '#ffffff'); flat(ellipse(ix + 6, iy + 6, 2.6, 2.6), '#ffffff');
      if (lid > 0) { flat(rrect(cx - 40, cy - 40, 80, 70 * lid + 6, 4), shade(C.front, .05)); line(poly([[cx - 34, cy - 34 + 70 * lid], [cx + 34, cy - 34 + 70 * lid]], false), shade(C.front, .45), 3); } });
    line(e, shade(C.front, .5), px(2));
  }
  // mouth
  { const cx = 0, cy = -104, hw = 22;
    if (o < .07) line(P2(q => { q.moveTo(cx - hw, cy - sm * 8); q.quadraticCurveTo(cx, cy + sm * 12, cx + hw, cy - sm * 8); }), '#6b2112', 4.5);
    else { const h = o * 40; const m = P2(q => { q.moveTo(cx - hw, cy - sm * 6); q.quadraticCurveTo(cx, cy - h * .2, cx + hw, cy - sm * 6); q.quadraticCurveTo(cx, cy + h, cx - hw, cy - sm * 6); });
      flat(m, '#6b2112'); clip(m, () => flat(ellipse(cx + 2, cy + h * .9, 13, h * .4), '#f08a7a')); line(m, '#4a160b', 2.5); } }
  // front arm + remote
  limb([[100, -150], [lerp(100, armR[0], .5) + 8, lerp(-150, armR[1], .5) + 8], armR], 26, C.limb);
  if (device > 0) { T.push(); T.translate(armR[0] + 6, armR[1] - 26); T.rotate(.15); T.scale(device);
    const b = rrect(-20, -40, 40, 72, 12); form(b, C.device, [-20, -40, 20, 32], { gloss: .3 });
    const btn = ellipse(0, -16 + press * 2, 11, 10 - press * 2); flat(btn, press ? '#9ef0ff' : '#e9edf0', { line: .4 }); if (press) glow(0, -16, 40, '#9ef0ff', .6);
    flat(rrect(-10, 6, 20, 6, 3), '#3f4750'); flat(rrect(-10, 16, 20, 6, 3), '#3f4750'); T.pop(); }
  form(ellipse(armR[0], armR[1], 17, 17), C.limb, [armR[0] - 17, armR[1] - 17, armR[0] + 17, armR[1] + 17], { gloss: .3 });
  T.pop();
}
