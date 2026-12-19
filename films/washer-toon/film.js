// מכונת כביסה: "יותר אבקה, כביסה נקייה יותר". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, dot, seg, eo, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { enamel: '#f3f3ef', enamelS: '#d8dadb', tub: '#8f979e', tubS: '#737b83', tubIn: '#4b5259', drum: '#c6ccd2', drumS: '#9aa2ab', drumBack: '#aeb5bc', drumBackS: '#959da5',
  back: '#d5d8d3', backS: '#c3c7c1', base: '#7d848c', baseS: '#5f656c', conc: '#a9a49b', concS: '#8f8a80', hose: '#9aa0a6', hoseS: '#747a80', powder: '#f2f5fa', powderB: '#5c8fd6',
  water: '#7fb6d6', dirty: '#9a9370', foam: '#fbfcfd', foamS: '#dfe7ee', heater: '#7a7f86', hot: '#e8603a', box: '#e98a2f', boxS: '#c86e1c', glass: '#a9c7d6',
  cloth: ['#c8463a', '#4f7fc1', '#e2b53c', '#5f9a5a', '#efece4', '#8c5aa6', '#e07a9a', '#3f8f8f', '#d9823a'] };

// ───────── גאומטריה ─────────
const TC = [540, 820], TR = 400, DR = 320, RC = DR - 40;
const FULL = 1000, EMPTY = TC[1] + TR - 4;
const wrapA = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
const tubTopY = x => TC[1] - Math.sqrt(Math.max(0, TR * TR - (x - TC[0]) ** 2));

// ───────── מה קורה בכל רגע ─────────
const SPIN0 = AT.c5, SPIN1 = AT.g4 - .15;
const spinning = t => t >= SPIN0 && t < SPIN1;
function omega(t) {
  if (t < AT.c3 - .4) return .5;
  if (t < SPIN0) return 2.1 * clamp(Math.sin((t - AT.c3 + .4) * TAU / 4.4) * 3, -1, 1);
  if (t < SPIN1) return lerp(1, 13, eio(seg(t, SPIN0, SPIN0 + 1.8)));
  return 2.1 * clamp(Math.sin((t - SPIN1) * TAU / 4.4) * 3, -1, 1);
}
function level(t) {
  if (t < AT.c2) return EMPTY;
  if (t < AT.c4) return lerp(EMPTY, FULL, eio(seg(t, AT.c2 + .4, AT.c2 + 4.6)));
  if (t < SPIN0) return lerp(lerp(FULL, EMPTY, eio(seg(t, AT.c4 + .2, AT.c4 + 2.3))), FULL, eio(seg(t, AT.c4 + 2.9, SPIN0 - .2)));
  if (t < SPIN1) return lerp(FULL, EMPTY, eio(seg(t, SPIN0 + .1, SPIN0 + 2)));
  return FULL;
}
const dirt = t => t < AT.c4 + 2.6 ? seg(t, AT.c3 + 1, AT.c4) : 0;                 // כמה המים מלוכלכים
const clothDirt = t => 1 - seg(t, AT.c3 + 1, AT.c4 + 4);                          // כתמים על הבגדים
const residue = t => seg(t, AT.c6 + 4.2, AT.c6 + 5.6);                            // שאריות אבקה בבד
const foamTop = t => t < AT.c6 - .3 ? null : lerp(FULL, 520, eo(seg(t, AT.c6 - .3, AT.c6 + 2.4)));
const inletOn = t => (t > AT.c2 + .3 && t < AT.c2 + 4.8) || (t > AT.c4 + 2.8 && t < SPIN0 - .2);
const drainOn = t => (t > AT.c4 + .1 && t < AT.c4 + 2.6) || (t > SPIN0 && t < SPIN0 + 3.5);
const heatOn = t => t > AT.c3 + 5 && t < AT.c4 + .4 ? 1 : 0;
const shakeOff = t => spinning(t) ? [(hash(Math.floor(t * 24) * 1.3) - .5) * 7 * seg(t, SPIN0, SPIN0 + 1.5), (hash(Math.floor(t * 24) * 2.7) - .5) * 5 * seg(t, SPIN0, SPIN0 + 1.5)] : [0, 0];

// ───────── סימולציה של הכביסה (מחושבת מראש, דטרמיניסטית) ─────────
const T0 = PT.sw - 1, DT = 1 / 96, NS = Math.ceil((K.DUR - T0) / DT) + 2, NCL = 9;
const PHI = new Float32Array(NS), CX = [], CY = [], CR = [], SPL = [];
{
  let phi = 0; const cl = [];
  for (let i = 0; i < NCL; i++) { const a = Math.PI / 2 + (i - 4) * .16; cl.push({ m: 'rest', th: a, x: TC[0] + Math.cos(a) * RC, y: TC[1] + Math.sin(a) * RC, vx: 0, vy: 0, k: 0, off: 0, rot: i * 1.7, rel: 1.85 + hash(i * 5.1) * .5, rest: (hash(i * 2.3) - .5) * .7 });
    CX.push(new Float32Array(NS)); CY.push(new Float32Array(NS)); CR.push(new Float32Array(NS)); }
  for (let s = 0; s < NS; s++) {
    const t = T0 + s * DT, w = omega(t), wl = level(t), ft = foamTop(t), sp = spinning(t) && t > SPIN0 + .3;
    phi += w * DT; PHI[s] = phi;
    cl.forEach((c, i) => {
      if (sp) { if (c.m !== 'pin') { c.m = 'pin'; c.off = wrapA(c.th - phi); }
        c.off = lerp(c.off, wrapA(i * TAU / NCL + .3 - 0) , 0) + wrapA(i * TAU / NCL - c.off) * Math.min(1, DT * 1.5);
        c.th = phi + c.off; c.x = TC[0] + Math.cos(c.th) * RC; c.y = TC[1] + Math.sin(c.th) * RC; c.rot = c.th; }
      else if (c.m === 'pin') { c.m = 'fall'; c.vx = 0; c.vy = 0; }
      if (c.m === 'rest') {
        const target = Math.PI / 2 + c.rest; c.th += (target - c.th) * Math.min(1, DT * 3);
        c.x = TC[0] + Math.cos(c.th) * RC; c.y = TC[1] + Math.sin(c.th) * RC;
        if (Math.abs(w) > .4) for (let k = 0; k < 3; k++) { const a = phi + k * TAU / 3, d = wrapA(a - c.th);
          if (Math.abs(d) < Math.abs(w) * DT * 1.6 + .02) { c.m = 'ride'; c.k = k; c.off = wrapA(c.th - a); c.off = Math.sign(w) * Math.max(.1, Math.abs(c.off)); break; } }
      } else if (c.m === 'ride') {
        c.th = phi + c.k * TAU / 3 + c.off; c.rot += w * DT;
        c.x = TC[0] + Math.cos(c.th) * RC; c.y = TC[1] + Math.sin(c.th) * RC;
        const b = wrapA(c.th - Math.PI / 2);
        if (Math.abs(b) > c.rel && Math.sign(b) === Math.sign(w)) { c.m = 'fall'; c.vx = -Math.sin(c.th) * w * RC; c.vy = Math.cos(c.th) * w * RC; }
        else if (Math.sign(b) !== Math.sign(w) && Math.abs(b) < .15) c.m = 'rest';
      } else if (c.m === 'fall') {
        const y0 = c.y; let g = 2600;
        if (ft != null && c.y > ft) { g = 300; c.vx *= Math.exp(-9 * DT); c.vy *= Math.exp(-9 * DT); }
        else if (c.y > wl) { c.vx *= Math.exp(-5 * DT); c.vy *= Math.exp(-5 * DT); }
        c.vy += g * DT; c.x += c.vx * DT; c.y += c.vy * DT; c.rot += DT * 4;
        if (y0 <= wl && c.y > wl && ft == null && c.vy > 300) SPL.push([t, c.x, wl]);
        const dx = c.x - TC[0], dy = c.y - TC[1], r = Math.hypot(dx, dy);
        if (r >= RC && dx * c.vx + dy * c.vy > 0) { c.m = 'rest'; c.th = Math.atan2(dy, dx); if (c.th < -Math.PI / 2) c.th += TAU; }
      }
      CX[i][s] = c.x; CY[i][s] = c.y; CR[i][s] = c.rot;
    });
  }
}
const idx = t => clamp(Math.round((t - T0) / DT), 0, NS - 1);

// ───────── החדר ─────────
// a soft light pool in world coordinates
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }
// real clothes: t-shirt, sock, jeans, striped towel (local units, s = half size)
function garment(kind, s, col) {
  const S = pts => pts.map(([x, y]) => [x * s, y * s]);
  if (kind === 0) {   // t-shirt
    shape(S([[-.3, -.9], [-.12, -.72], [.12, -.72], [.3, -.9], [1, -.52], [.8, -.12], [.55, -.28], [.55, .9], [-.55, .9], [-.55, -.28], [-.8, -.12], [-1, -.52]]), { fill: col, lw: 5, shade: () => {
      stroke(S([[-.3, -.9], [-.12, -.7], [.12, -.7], [.3, -.9]]), 6, { line: 'rgba(0,0,0,.25)', boil: 0 });
      stroke(S([[-.55, -.28], [-.55, .2]]), 3, { line: 'rgba(0,0,0,.2)' }); stroke(S([[-.3, .1], [.2, .5]]), 3, { line: 'rgba(0,0,0,.18)' });
      fillOnly(S([[-.5, -.6], [-.2, -.6], [-.4, .4], [-.5, .4]]), '#ffffff', { boil: 0, alpha: .25 }); } });
  } else if (kind === 1) {   // sock with cuff, heel and toe
    shape(S([[-.3, -1], [.3, -1], [.3, .15], [.95, .4], [1, .85], [.2, .92], [-.32, .55]]), { fill: col, lw: 5, shade: () => {
      fillOnly(S([[-.3, -1], [.3, -1], [.3, -.72], [-.3, -.72]]), '#ffffff', { boil: 0 }); for (let k = 0; k < 3; k++) stroke(S([[-.2 + k * .2, -.98], [-.2 + k * .2, -.74]]), 2, { line: 'rgba(0,0,0,.2)', boil: 0 });
      fillOnly(S([[-.32, .3], [.05, .55], [.2, .92], [-.32, .55]]), 'rgba(0,0,0,.18)', { boil: 0 }); fillOnly(S([[.7, .38], [1, .5], [1, .85], [.72, .88]]), 'rgba(0,0,0,.18)', { boil: 0 }); } });
  } else if (kind === 2) {   // jeans
    shape(S([[-.6, -.95], [.6, -.95], [.72, 1], [.14, 1], [0, -.15], [-.14, 1], [-.72, 1]]), { fill: col, lw: 5, shade: () => {
      fillOnly(S([[-.6, -.95], [.6, -.95], [.62, -.78], [-.62, -.78]]), 'rgba(0,0,0,.22)', { boil: 0 });
      for (const sx of [-1, 1]) stroke(S([[.18 * sx, -.78], [.45 * sx, -.45], [.62 * sx, -.6]]), 3, { line: '#e0a23a', boil: 0 });
      stroke(S([[0, -.78], [0, -.15]]), 3, { line: '#e0a23a', boil: 0 }); dot(0, -.86 * s, 3, '#d8dbe0');
      stroke(S([[-.42, 0], [-.45, .9]]), 3, { line: 'rgba(255,255,255,.3)' }); stroke(S([[.42, 0], [.45, .9]]), 3, { line: 'rgba(255,255,255,.3)' }); } });
  } else {   // towel with stripes and fringe
    shape(rr(-.95 * s, -.6 * s, 1.9 * s, 1.2 * s, .15 * s), { fill: col, lw: 5, shade: () => {
      for (const x of [-.7, -.6, .55, .65]) fillOnly(rect(x * s, -.6 * s, .07 * s, 1.2 * s), '#ffffff', { boil: 0, alpha: .85 });
      for (let k = 0; k < 6; k++) stroke(S([[-.8 + k * .32, -.5], [-.75 + k * .32, .5]]), 2, { line: 'rgba(0,0,0,.12)' }); } });
    for (let k = 0; k < 6; k++) { stroke(S([[-.95, -.5 + k * .2], [-1.08, -.5 + k * .2]]), 3, { line: col }); stroke(S([[.95, -.5 + k * .2], [1.08, -.5 + k * .2]]), 3, { line: col }); }
  }
}
const KIND = [0, 1, 2, 3, 0, 1, 2, 0, 3];
// a plastic detergent bottle with cap, handle and label
function bottle(x, y, s, body, cap, label) {
  push(); translate(x, y); scale(s);
  shape([[-40, 0], [-40, -120], [-30, -140], [-10, -150], [-10, -170], [14, -170], [14, -150], [36, -140], [44, -120], [44, 0]], { fill: body, lw: 5, shade: () => {
    fillOnly(rr(-34, -100, 72, 70, 8), label, { boil: 0 }); fillOnly(ell(2, -66, 22, 16, 14), body, { boil: 0 }); fillOnly(ell(2, -66, 10, 7, 10), '#ffffff', { boil: 0 });
    fillOnly(rect(-34, -130, 8, 120), '#ffffff', { boil: 0, alpha: .45 }); } });
  shape(rr(-14, -186, 32, 22, 5), { fill: cap, lw: 4 }); for (let k = 0; k < 4; k++) stroke([[-10 + k * 8, -182], [-10 + k * 8, -168]], 2, { line: 'rgba(0,0,0,.3)', boil: 0 });
  pop();
}
function shelfStuff() {
  // wall shelf on brackets: folded towels and detergents
  shape(rect(560, 1000, 360, 18), { fill: '#b98a58', lw: 6, shade: () => fillOnly(rect(560, 1000, 360, 6), '#e2b884', { boil: 0 }) });
  for (const bx of [600, 880]) shape([[bx - 6, 1018], [bx + 6, 1018], [bx + 6, 1070], [bx - 6, 1030]], { fill: '#8a8f96', lw: 4 });
  [['#3f7fd0', 40], ['#ffffff', 34], ['#e5484d', 36]].reduce((y, [c, h]) => { shape(rr(580, y - h, 150, h, 12), { fill: c, lw: 5, shade: () => { stroke([[590, y - h * .5], [720, y - h * .5]], 2, { line: 'rgba(0,0,0,.15)' }); fillOnly(rect(580, y - h, 150, 6), '#ffffff', { boil: 0, alpha: .4 }); } }); return y - h; }, 1000);
  bottle(780, 1000, .62, '#2f7bd6', '#f2f2f2', '#ffffff');
  bottle(856, 1000, .55, '#7fd36a', '#2b8a3a', '#fff4c4');
}
function powderBox(x, y, s, a = 0) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(rect(-55, -80, 110, 150), { fill: '#f08a24', lw: 6, shade: () => {
    fillOnly(rect(28, -90, 40, 170), '#c96a12', { boil: .2 });
    fillOnly(spline([[-55, 10], [-20, -10], [20, 0], [55, -20], [55, 70], [-55, 70]]), '#2f6fd6', { boil: 0 });
    fillOnly(ell(-6, -30, 30, 30, 22), '#ffffff', { boil: 0 }); fillOnly(ell(-6, -30, 20, 20, 18), '#e33b3b', { boil: 0 });
    fillOnly(rect(-12, -46, 12, 32), '#ffffff', { boil: 0 }); fillOnly(rect(-22, -36, 32, 12), '#ffffff', { boil: 0 });
    for (let k = 0; k < 5; k++) dot(-40 + k * 18, 40 + (k % 2) * 8, 5, '#9fd0ff'); } });
  shape([[-55, -80], [55, -80], [40, -104], [-40, -104]], { fill: '#c96a12', lw: 5 });
  shape(rr(-22, -98, 44, 10, 5), { fill: '#3a2a1a', lw: 3 });                // handle cut-out
  pop();
}
// real front-loading washer, local units 440 × 624 (feet below)
const WAS = { x: 600, top: 1188, s: .58 };
function washerFront(t) {
  push(); translate(WAS.x, WAS.top); scale(WAS.s);
  // depth: right side panel, then the cabinet; worktop
  shape([[440, 4], [476, -16], [476, 610], [440, 624]], { fill: '#c4cad1', lw: 6 });
  shape(rr(0, 0, 440, 624, 18), { fill: '#f6f7f8', lw: 8, shade: () => { fillOnly(rect(400, 0, 50, 624), '#dde2e7', { boil: .2 }); fillOnly([[30, 130], [70, 130], [20, 560], [0, 560]], '#ffffff', { boil: 0, alpha: .7 }); } });
  shape([[-8, -14], [444, -14], [478, -28], [30, -28]], { fill: '#e8ebee', lw: 6 });
  shape(rr(-8, -14, 452, 20, 6), { fill: '#eef0f2', lw: 6 });
  // control strip: detergent drawer (3 compartments), display, buttons, program dial
  shape(rect(6, 14, 428, 104), { fill: '#e4e8ec', lw: 4, flat: true });
  shape(rr(18, 26, 128, 76, 8), { fill: '#f9fafb', lw: 6, shade: () => { fillOnly(rect(18, 26, 128, 12), '#ffffff', { boil: 0 }); } });
  shape(rr(46, 72, 72, 18, 8), { fill: '#c9cfd6', lw: 4 });                    // finger grip
  for (const [i, sym] of [[0, 'I'], [1, 'II'], [2, '❀']]) K.text(sym, 40 + i * 40, 50, { font: '800 18px Heebo', fill: '#6b7480' });
  shape(rr(176, 36, 112, 50, 8), { fill: '#1c2228', lw: 5, shade: () => fillOnly(rect(176, 36, 112, 8), '#3a444e', { boil: 0 }) });
  K.text('1:25', 232, 62, { font: '800 30px Heebo', fill: '#7cf0a0' });
  dot(190, 48, 4, '#ffb340'); dot(274, 48, 4, '#5ad1ff');
  for (let k = 0; k < 4; k++) shape(rr(178 + k * 28, 94, 22, 12, 6), { fill: k === 0 ? '#5ad1ff' : '#c9cfd6', lw: 3 });
  // program dial: chrome ring, ticks, knob with pointer
  const dx = 368, dy = 66, ang = -2.2 + Math.min(1, t / 4) * 1.4;
  for (let k = 0; k < 14; k++) { const a = -Math.PI * 1.2 + k * Math.PI * 1.4 / 13; dot(dx + Math.cos(a) * 50, dy + Math.sin(a) * 50, 3.5, k % 3 ? '#8a939c' : '#2f6fd6'); }
  shape(ell(dx, dy, 40, 40, 26), { fill: '#c9d0d7', lw: 6, shade: () => fillOnly(ell(dx - 12, dy - 14, 16, 8, 12), '#ffffff', { boil: 0, alpha: .9 }) });
  shape(ell(dx, dy, 28, 28, 22), { fill: '#eef1f4', lw: 5 });
  stroke([[dx, dy], [dx + Math.cos(ang) * 24, dy + Math.sin(ang) * 24]], 6, { line: '#2f3a44' });
  stroke([[6, 120], [434, 120]], 5);
  // door: chrome ring, rubber gasket, tinted glass with clothes and water tumbling inside
  const cx = 214, cy = 352;
  shape(ell(cx + 6, cy + 8, 168, 168, 48), { fill: '#d5dbe1', lw: 6 });                 // bezel shadow
  shape(ell(cx, cy, 160, 160, 48), { fill: '#b8c1ca', lw: 8, shade: () => {
    fillOnly(ell(cx, cy, 150, 150, 44), '#dfe5ea', { boil: 0 });
    fillOnly(ell(cx + 40, cy + 50, 150, 150, 44), '#9aa5b0', { boil: 0, alpha: .6 });
    stroke(K.arc(cx, cy, 152, 152, Math.PI * 1.05, Math.PI * 1.45, 12), 8, { line: '#ffffff', boil: 0 }); } });
  shape(ell(cx, cy, 124, 124, 40), { fill: '#2a2e33', lw: 6 });
  shape(ell(cx, cy, 110, 110, 40), { fill: '#a9c9dc', lw: 5, alpha: .96, shade: () => {
    fillOnly(ell(cx, cy, 110, 110, 40), '#5d7c90', { boil: 0, alpha: .55 });
    for (let k = 0; k < 18; k++) dot(cx + Math.cos(k * .7 + t * 1.4) * 70, cy + Math.sin(k * .7 + t * 1.4) * 70, 4, '#3a4a56');   // drum holes
    fillOnly(rect(cx - 120, cy + 34 + Math.sin(t * 3) * 6, 240, 120), '#5fa8d8', { boil: .2, alpha: .85 });
    for (let k = 0; k < 4; k++) { const a = t * 1.4 + k * TAU / 4, r = 54 + (k % 2) * 16; push(); translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); rotate(a * 1.3); garment(KIND[k], 30, C.cloth[k]); pop(); }
    for (let k = 0; k < 6; k++) dot(cx - 60 + hash(k) * 120, cy + 40 + hash(k * 3) * 50, 5, '#ffffff');
    fillOnly([[cx - 80, cy - 40], [cx - 40, cy - 90], [cx - 20, cy - 80], [cx - 60, cy - 26]], '#ffffff', { boil: 0, alpha: .55 });
    fillOnly([[cx + 20, cy + 70], [cx + 60, cy + 40], [cx + 66, cy + 50], [cx + 30, cy + 80]], '#ffffff', { boil: 0, alpha: .35 }); } });
  shape(rr(cx + 140, cy - 44, 24, 88, 10), { fill: '#a6b0ba', lw: 5, shade: () => fillOnly(rect(cx + 140, cy - 44, 8, 88), '#e8edf1', { boil: 0 }) });   // door handle
  for (const hy of [cy - 70, cy + 50]) shape(rr(cx - 176, hy, 22, 22, 4), { fill: '#a6b0ba', lw: 4 });                                       // hinges
  // service flap for the pump filter, kick plate, adjustable feet
  shape(rr(330, 556, 90, 46, 8), { fill: '#eef0f2', lw: 5 }); shape(rr(360, 586, 30, 8, 4), { fill: '#a6b0ba', lw: 3 });
  stroke([[6, 540], [434, 540]], 4, { line: '#c9d0d7' });
  for (const fx of [40, 390]) { shape(rr(fx - 18, 620, 36, 18, 4), { fill: '#2c3035', lw: 5 }); shape(rr(fx - 10, 610, 20, 14, 3), { fill: '#a6b0ba', lw: 3 }); }
  pop();
}
function basket(t) {
  // wicker basket with clothes spilling out
  push(); translate(130, 1560);
  for (let k = 0; k < 3; k++) { push(); translate(-60 + k * 50, -200 + (k % 2) * 10); rotate(-.4 + k * .4); garment(KIND[k + 4], 36, C.cloth[k + 4]); pop(); }
  push(); translate(80, -150); rotate(.9); garment(1, 34, '#e2b53c'); pop();
  shape([[-110, 0], [-130, -190], [130, -190], [110, 0]], { fill: '#c8a46a', lw: 7, shade: () => {
    for (let k = 0; k < 6; k++) stroke([[-130, -170 + k * 30], [130, -170 + k * 30]], 4, { line: '#a07c42' });
    for (let k = 0; k < 9; k++) stroke([[-110 + k * 28, -190], [-100 + k * 26, 0]], 3, { line: '#b08c52' });
    fillOnly(rect(80, -190, 60, 190), '#a07c42', { boil: .2, alpha: .5 }); } });
  shape(rr(-138, -204, 276, 22, 10), { fill: '#d8b77d', lw: 6 });
  pop();
}
function laundryRoom(t, boxOnTop) {
  K.room({ wall: '#e6ecef', floor: '#b9b2a6', floorS: '#a39b8d', tiles: [880, 1500, '#ffffff', '#cfd8d9'], base: '#eef2f2' });
  shelfStuff();
  basket(t);
  K.groundShadow(745, 1560, 200);
  washerFront(t);
  if (boxOnTop) powderBox(690, 1150, .55, .05);
}

// ───────── בתוך המכונה ─────────
function backdrop() {
  K.screenRect('#e6e8e3');
  shape(rect(20, 130, 1040, 1430), { fill: C.back, lw: 8, shade: () => { fillOnly(rect(20, 130, 1040, 220), C.backS, { boil: 0 }); for (const [x, y] of [[70, 200], [1010, 200], [70, 1450], [1010, 1450]]) dot(x, y, 7, C.drumS); } });
  // דפנות הפח החתוכות
  shape(rect(-600, 100, 640, 1500), { fill: C.enamel, lw: 7 }); shape(rect(1040, 100, 640, 1500), { fill: C.enamel, lw: 7, shade: () => fillOnly(rect(1040, 100, 60, 1500), C.enamelS, { boil: 0 }) });
  shape(rect(-600, 60, 2280, 80), { fill: C.enamel, lw: 7 });
  fillOnly(rect(-600, 1560, 2280, 900), '#b9b2a6', { boil: 0 }); stroke([[-600, 1560], [1700, 1560]], 6);
  shape(rect(20, 1500, 1040, 60), { fill: C.base, lw: 7, shade: () => fillOnly(rect(20, 1535, 1040, 30), C.baseS, { boil: .3 }) });
}
// צנרת: ברז כניסה → מגירת אבקה → צינור אל המְכל
const INLET = [[-200, 230], [60, 230], [120, 230]], FEED = [[330, 300], [330, 360], [340, 470]];
const DRAIN = [[600, 1212], [620, 1300], [800, 1330], [905, 1400]], HOSE = [[970, 1400], [1000, 1300], [1005, 640], [980, 560], [1040, 540], [1300, 540]];
const DP = K.path(DRAIN), HP = K.path(HOSE), IP = K.path([...INLET, [230, 230]]), FP = K.path(FEED);
function plumbing(t) {
  K.tube(INLET, 22, C.hose, '#c6cbd0');
  shape(rr(100, 196, 70, 70, 10), { fill: '#2f3a3f', lw: 6, shade: () => fillOnly(rect(140, 190, 40, 80), '#1f2629', { boil: .3 }) });   // שסתום
  stroke([[170, 230], [210, 230]], 18, { line: INK }); stroke([[170, 230], [210, 230]], 8, { line: C.hose });
  K.tube(FEED, 30, '#cfd3d6', '#eef0f2');
  K.tube(HOSE, 26, C.hose, '#c6cbd0'); K.tube(DRAIN, 30, '#5d656d', '#7b838b');
  // מגירת האבקה
  shape(rr(200, 200, 260, 110, 12), { fill: '#e7e8e8', lw: 7, shade: () => {
    const p = 1 - seg(t, AT.c2 + 1, AT.c2 + 4.8) + (t > AT.g4 ? 1.2 * seg(t, AT.g4, AT.g4 + .8) : 0);
    if (p > .02) fillOnly(spline([[214, 296], [240, 296 - 50 * p], [330, 296 - 70 * p], [430, 296 - 50 * p], [446, 296]], true), C.powder, { boil: .3 });
    if (inletOn(t)) fillOnly(rect(206, 270, 248, 36), C.water, { boil: .3 });
    for (let k = 0; k < 10; k++) if (p > .1) dot(240 + hash(k) * 180, 280 - hash(k * 3) * 40 * p, 4, C.powderB); } });
  // משאבה עם מאוורר
  shape(ell(940, 1430, 62, 58, 26), { fill: '#3b4248', lw: 7, shade: () => fillOnly(ell(960, 1450, 40, 40, 20), '#2a3035', { boil: .3 }) });
  push(); translate(940, 1430); rotate(drainOn(t) ? q12(t) * 14 : .3);
  for (let k = 0; k < 5; k++) { const a = k * TAU / 5; stroke([[0, 0], [Math.cos(a) * 38, Math.sin(a) * 38]], 7, { line: '#9aa2ab' }); }
  pop(); dot(940, 1430, 9, '#9aa2ab');
  // זרימה
  if (inletOn(t)) {
    for (let k = 0; k < 10; k++) { const [x, y] = IP.at(k / 10 + t * .9); dot(x, y, 9, INK); dot(x, y, 6, C.water); }
    for (let k = 0; k < 8; k++) { const [x, y] = FP.at(k / 8 + t * 1.4); dot(x, y, 12, INK); dot(x, y, 8, C.water); if (k % 2) dot(x + 6, y - 4, 3, C.powder); }
  }
  if (drainOn(t)) { const col = t < SPIN0 ? C.dirty : C.water;
    for (let k = 0; k < 8; k++) { const [x, y] = DP.at(k / 8 + t * 1.2); dot(x, y, 12, INK); dot(x, y, 8, col); }
    for (let k = 0; k < 16; k++) { const [x, y] = HP.at(k / 16 + t * .8); dot(x, y, 11, INK); dot(x, y, 7, col); } }
}
function struts(t, o) {
  // בולמים מתחת למְכל ומנוע
  for (const [a, b] of [[[390, 1180], [350, 1500]], [[690, 1180], [730, 1500]]]) {
    const top = [a[0] + o[0], a[1] + o[1]], mid = [lerp(top[0], b[0], .45), lerp(top[1], b[1], .45)];
    stroke([top, mid], 22, { line: INK }); stroke([top, mid], 12, { line: '#c6ccd2' });
    shape([[mid[0] - 16, mid[1] - 10], [mid[0] + 16, mid[1] - 10], [b[0] + 16, b[1]], [b[0] - 16, b[1]]], { fill: '#3b4248', lw: 6 });
  }
  // suspension springs from the cabinet top to the tub
  for (const [ax, bx] of [[150, 230], [930, 850]]) { const by = tubTopY(bx) + 20 + o[1], b0 = [bx + o[0], by], a0 = [ax, 140], pts = [];
    for (let k = 0; k <= 16; k++) { const u = k / 16, px = lerp(a0[0], b0[0], u), py = lerp(a0[1], b0[1], u), nx = -(b0[1] - a0[1]), ny = b0[0] - a0[0], L = Math.hypot(nx, ny), w = (k === 0 || k === 16) ? 0 : (k % 2 ? 16 : -16);
      pts.push([px + nx / L * w, py + ny / L * w]); }
    stroke(pts, 12, { line: INK }); stroke(pts, 6, { line: '#c6ccd2' }); dot(a0[0], a0[1], 10, '#5d656d'); dot(b0[0], b0[1], 10, '#5d656d'); }
  // motor: steel can with cooling slots, copper windings showing, bolted bracket, wires
  shape(rr(450, 1360, 180, 120, 22), { fill: '#6e767e', lw: 7, shade: () => {
    fillOnly(rect(450, 1360, 180, 18), '#a3abb3', { boil: 0 });
    for (let k = 0; k < 4; k++) { shape(rr(470 + k * 38, 1392, 22, 60, 8), { fill: '#262a2e', lw: 3 }); fillOnly(rr(474 + k * 38, 1400, 14, 44, 6), '#c87a3a', { boil: .2 }); } } });
  shape(ell(450, 1420, 20, 44, 18), { fill: '#9aa2ab', lw: 5 }); dot(450, 1420, 8, '#3b4248');
  for (const bx of [470, 610]) { shape(rr(bx - 14, 1472, 28, 28, 4), { fill: '#3b4248', lw: 4 }); dot(bx, 1486, 5, '#c6ccd2'); }
  stroke(quad([630, 1400], [700, 1380], [760, 1440]), 5, { line: '#d83a2a' }); stroke(quad([630, 1420], [690, 1410], [740, 1470]), 5, { line: '#2f6fd6' });
}
function cloth(i, x, y, r, s, col, d, res) {
  push(); translate(x, y); rotate(r);
  garment(KIND[i], s, col);
  if (d > .02) for (let k = 0; k < 3; k++) shape(ell(-s * .35 + k * s * .35, (k % 2 ? 8 : -6), 9 * d, 6 * d, 10), { fill: '#6b4a2a', lw: 0, stroke: false, alpha: .85 });
  if (res > .02) for (let k = 0; k < 7; k++) dot(-s * .6 + hash(k) * s * 1.2, -s * .4 + hash(k * 3) * s * .8, 5 * res, '#ffffff');
  pop();
}
function foamField(t, top, x0, x1, y1, seed = 0, rmax = 34, n = 140) {
  for (let k = 0; k < n; k++) { const x = lerp(x0, x1, hash(k * 1.31 + seed)), yy = lerp(top, y1, hash(k * 2.17 + seed));
    const r = (12 + hash(k * 3.7 + seed) * rmax) * (1 + .06 * Math.sin(t * 3 + k));
    shape(ell(x + Math.sin(t * .8 + k) * 4, yy, r, r, 14), { fill: C.foam, lw: 4, line: C.foamS, shade: () => fillOnly(ell(x - r * .3, yy - r * .3, r * .3, r * .2, 10), '#ffffff', { boil: .2 }) }); }
  for (let k = 0; k < Math.ceil(n / 5); k++) { const x = lerp(x0, x1, hash(k * 5.3 + seed + 9)), r = 16 + hash(k * 1.9 + seed) * 22; shape(ell(x, top + Math.sin(t * 2 + k) * 4, r, r, 14), { fill: C.foam, lw: 5, line: C.foamS }); }
}
function machine(t) {
  const o = shakeOff(t), s = idx(t), phi = PHI[s], w = omega(t), wl = level(t), ft = foamTop(t), dx = TC[0] + o[0], dy = TC[1] + o[1];
  struts(t, o);
  push(); translate(o[0], o[1]);
  // משקולת בטון על המְכל
  const cw = [[560, 330], [860, 330], [860, tubTopY(860) + 10], ...Array.from({ length: 9 }, (_, i) => { const x = lerp(860, 560, i / 8); return [x, tubTopY(x) + 10]; })];
  shape(cw, { fill: C.conc, lw: 7, shade: () => { fillOnly(rect(800, 320, 70, 300), C.concS, { boil: .3 }); for (let k = 0; k < 40; k++) dot(570 + hash(k) * 280, 345 + hash(k * 2.3) * 90, 3 + hash(k * 4) * 3, C.concS); } });
  for (const x of [600, 820]) { shape(rr(x - 12, 340, 24, 24, 6), { fill: '#c6ccd2', lw: 4 }); }
  // המְכל
  shape(ell(TC[0], TC[1], TR, TR, 80), { fill: C.tub, lw: 8, shade: () => fillOnly(ell(TC[0] + 120, TC[1] + 40, TR * .8, TR, 40), C.tubS, { boil: .3 }) });
  shape(ell(TC[0], TC[1], TR - 22, TR - 22, 80), { fill: C.tubIn, lw: 7, shade: () => {
    // דופן התוף האחורית, מחוררת, מסתובבת
    push(); translate(TC[0], TC[1]);
    shape(ell(0, 0, DR, DR, 70), { fill: C.drumBack, lw: 6, shade: () => {
      for (const [r, n] of [[90, 8], [160, 14], [230, 20], [290, 26]]) for (let j = 0; j < n; j++) { const a = phi + j * TAU / n + r; dot(Math.cos(a) * r, Math.sin(a) * r, 6, C.drumBackS); }
      for (let k = 0; k < 3; k++) { const a = phi + k * TAU / 3; stroke([[0, 0], [Math.cos(a) * 120, Math.sin(a) * 120]], 14, { line: C.drumBackS }); }
      dot(0, 0, 26, C.drumBackS); dot(0, 0, 12, INK); } });
    pop();
    // המים
    const col = mix(C.water, C.dirty, dirt(t));
    if (wl < EMPTY - 2) { const pts = [[TC[0] - TR, EMPTY + 40], [TC[0] - TR, wl]]; for (let k = 0; k <= 16; k++) { const x = TC[0] - TR + k * TR * 2 / 16; pts.push([x, wl + Math.sin(k * 1.3 + t * 4) * 6 + Math.sin(t * 1.3) * (k - 8) * (Math.abs(w) > .5 && !spinning(t) ? 1.2 : 0)]); } pts.push([TC[0] + TR, EMPTY + 40]);
      shape(pts, { fill: col, lw: 6, alpha: .85 }); }
    // גוף חימום בתחתית (שקוע במים)
    const hk = heatOn(t), hcol = hk ? (q12(t) * 12 % 2 < 1 ? '#f0703c' : '#e85a30') : C.heater;
    const coil = []; for (let k = 0; k <= 12; k++) coil.push([400 + k * 23, 1168 + (k % 2 ? -12 : 12)]);
    if (hk) fillOnly(ell(538, 1168, 175, 40, 24), 'rgba(255,140,60,.35)', { boil: .4 });
    stroke(coil, 24, { line: INK }); stroke(coil, 14, { line: hcol });
    if (hk) for (let k = 0; k < 5; k++) K.heatWave(420 + k * 60, 1150, 120, t + k, { lw: 5, amp: 7 });
    // בועות חום
    if (heatOn(t)) for (let k = 0; k < 14; k++) { const ph = (t * .7 + hash(k)) % 1, y = lerp(1160, wl + 10, ph); if (y > wl) shape(ell(410 + hash(k * 3) * 260 + Math.sin(ph * 9 + k) * 8, y, 7, 7, 10), { fill: '#d6f0fb', lw: 3 }); }
    // הכביסה
    for (let i = 0; i < NCL; i++) cloth(i, CX[i][s], CY[i][s], CR[i][s], 52 + (i % 3) * 8, C.cloth[i], clothDirt(t), residue(t));
    // קצף
    if (ft != null) foamField(t, ft, TC[0] - TR, TC[0] + TR, EMPTY, 0, 34);
    // התזות מים כשהכביסה נופלת
    for (const [ts, sx, sy] of SPL) { const u = (t - ts) / .5; if (u < 0 || u > 1) continue;
      for (let j = 0; j < 7; j++) { const vx = (j - 3) * 26, h = 70 + hash(j + ts) * 60; const x = sx + vx * u * 1.6, y = sy - Math.sin(Math.PI * u) * h; dot(x, y, 11 * (1 - u * .5), INK); dot(x, y, 7 * (1 - u * .5), C.water); } }
    // סחיטה: מים נזרקים החוצה דרך החורים
    if (spinning(t) && t < SPIN0 + 3.6) { const on = seg(t, SPIN0 + .4, SPIN0 + 1.2) * (1 - seg(t, SPIN0 + 2.8, SPIN0 + 3.6));
      for (let k = 0; k < 46; k++) { const ph = (t * 2.2 + hash(k)) % 1, a = hash(k * 3.3) * TAU + t * .3, r = lerp(DR, TR - 24, ph);
        if (on > hash(k * 7)) { const x = TC[0] + Math.cos(a) * r, y = TC[1] + Math.sin(a) * r + ph * ph * 40; stroke([[x, y], [x - Math.cos(a) * 18, y - Math.sin(a) * 18]], 9, { line: INK }); stroke([[x, y], [x - Math.cos(a) * 18, y - Math.sin(a) * 18]], 5, { line: C.water }); } } }
  } });
  // שפת התוף: חורים ובליטות
  const ring = ell(TC[0], TC[1], DR, DR, 90); K.tube([...ring, ring[0], ring[1]], 22, C.drum, '#eef1f4', { boil: .4 });
  const fast = Math.abs(w) > 5;
  for (let j = 0; j < 40; j++) { const a = phi + j * TAU / 40, x = TC[0] + Math.cos(a) * DR, y = TC[1] + Math.sin(a) * DR;
    if (fast) stroke(K.arc(TC[0], TC[1], DR, DR, a, a - Math.sign(w) * .14, 4), 5, { line: C.drumS, boil: .3 }); else dot(x, y, 4.5, '#4b5259'); }
  for (let k = 0; k < 3; k++) { const a = phi + k * TAU / 3;
    const p = (r, da) => [TC[0] + Math.cos(a + da) * r, TC[1] + Math.sin(a + da) * r];
    shape([p(DR, -.16), p(DR - 62, -.05), p(DR - 66, .05), p(DR, .16)], { fill: '#dfe3e7', lw: 6, shade: () => fillOnly([p(DR, 0), p(DR - 66, .05), p(DR, .16)], C.drumS, { boil: .3 }) }); }
  if (fast) for (let k = 0; k < 4; k++) { const a = phi * .5 + k * TAU / 4; stroke(K.arc(TC[0], TC[1], DR - 90, DR - 90, a, a + Math.sign(w) * 1.1, 14), 6, { line: 'rgba(255,255,255,.8)', boil: .4 }); }
  pop();
}
function mix(a, b, k) { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); }

// קצף שבורח מהמגירה ומגיע לרגליים של הדמויות
function foamSpill(t) {
  const k = seg(t, AT.c6 + 1.8, AT.g5);
  if (k <= 0) return;
  foamField(t, 300 - 40 * k, 200, 200 + 300 * k, 330, 7, 26);
  const k2 = seg(t, AT.c6 + 3.5, AT.g5 + .2), st = 1 - .4 * seg(t, AT.c7 - .5, AT.c7 + 2.5);
  if (k2 > 0) { foamField(t, 336 - 8 * k2 * st, 520, 520 + 180 * k2, 340, 13, 12, 30); foamField(t, 330 - 120 * k2 * st, 720, 720 + 150 * k2, 338, 21, 26, 50); }
}

// ───────── מצלמה ─────────
const TOP = 330, FLOOR = 1500, DOOR = [WAS.x + 214 * WAS.s, WAS.top + 352 * WAS.s];
const WIDE = [540, 790, .72];
const SH = [...K.introShots([560, 1150, 1.0], [510, 1200, 1.15], DOOR),
  [PT.sw, WIDE, [540, 790, .75]],
  [AT.c2 - .2, [600, 450, .9], [600, 440, .94]],
  [AT.g2 - .1, [715, 140, 2.1], [715, 140, 2.15]],
  [AT.c3, [540, 900, .8], [540, 895, .83]],
  [AT.c4, [720, 1130, 1.22], [720, 1120, 1.26]],
  [AT.g3 - .1, [800, 1330, 2.1], [800, 1330, 2.15]],
  [AT.c5, [540, 860, .9], [540, 860, .94]],
  [AT.g4 - .15, [715, 140, 2.1], [715, 140, 2.15]],
  [AT.c6, [540, 400, .95], [540, 395, .98]],
  [AT.g5 - .05, [730, 140, 2.4], [730, 140, 2.44]],
  [AT.c7 - .6, [710, 140, 1.9], [710, 140, 2.0]]];
K.shake(AT.g5, .4, 14);

function cast(t) {
  const top = { c: [645, TOP, .42, 1], g: [780, TOP, .42, -1] }, left = { c: [300, FLOOR, .42, 1], g: [410, FLOOR, .42, 1] };
  if (t < AT.c2 - .2) return left;
  if (t < AT.c3) return top;
  if (t < AT.c4) return left;
  if (t < AT.c5) return { c: [700, FLOOR, .4, 1], g: [800, FLOOR, .4, -1] };
  if (t < AT.g4 - .15) return left;
  return top;
}

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    laundryRoom(t, t >= AT.c1 - .15);
    K.CUBE(320, 1560, 1.0, 1, t, { mood: t < AT.c1 ? 'deadpan' : 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.3] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35), g1 = t < AT.c1 - .15;
    if (g1) { const q = q12(t), hx = 470 + 150 * .9, hy = 1560 + (-500 + Math.sin(q * 9) * 6) * .9; powderBox(hx + 8, hy - 30, .75, .15); }
    K.GUY(470, 1560, .9, g1 ? 1 : -1, t, { mood: sc ? 'surprised' : g1 ? 'proud' : 'neutral', look: sc ? [.9, -.2] : g1 ? [.5, -.3] : [.6, -.3] });
    K.portalAt(DOOR[0], DOOR[1], t, 80);
  } else {
    backdrop();
    plumbing(t);
    machine(t);
    const { c, g } = cast(t), wi = t >= SPIN1, panic = t >= AT.g5 - .1 && t < AT.c7;
    K.CUBE(c[0], c[1], c[2], c[3], t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: 1, look: [.5, -.4] });
    if (wi && t < AT.c6) { const q = q12(t), hx = g[0] + 150 * g[2] * g[3], hy = g[1] + (-500 + Math.sin(q * 9) * 6) * g[2]; powderBox(hx - 6 * g[3], hy - 12, .34, -.15); }
    K.GUY(g[0], g[1], g[2], g[3], t, { mood: panic ? 'panic' : t >= AT.c7 ? 'calm' : wi && t < AT.c6 ? 'proud' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.5] });
    if (wi) foamSpill(t);
  }
  pop();
}
const SPLS = SPL.filter(([ts]) => ts > AT.c3 && ts < AT.c4).filter((_, i) => i % 2 === 0).slice(0, 5);
K.run(render, [
  { t: AT.c1 - .2, type: 'thump', v: .4 },
  { t: AT.c2 + .3, type: 'hiss', dur: 4.4, v: .22 },
  { t: AT.c2 + 2, type: 'bubbles', dur: 3, rate: 5, v: .2 },
  { t: AT.c3, type: 'rumble', dur: 7, v: .25 },
  ...SPLS.map(([ts]) => ({ t: ts, type: 'splash', v: .35 })),
  { t: AT.c3 + 5, type: 'hum', dur: 2.5, f: 60, v: .25 },
  { t: AT.c4 + .1, type: 'hum', dur: 2.6, f: 95, v: .3 },
  { t: AT.c4 + .2, type: 'bubbles', dur: 2.2, rate: 9, v: .25 },
  { t: AT.c4 + 2.8, type: 'hiss', dur: 2.2, v: .2 },
  { t: SPIN0, type: 'sweep', dur: 2, f0: 50, f1: 380, v: .3 },
  { t: SPIN0 + .5, type: 'rumble', dur: 4.5, v: .45 },
  { t: SPIN0 + .5, type: 'hiss', dur: 2.6, v: .22 },
  { t: AT.c6 - .2, type: 'bubbles', dur: 5, rate: 12, v: .3 },
  { t: AT.g5 - .1, type: 'pop', v: .6 },
]);
