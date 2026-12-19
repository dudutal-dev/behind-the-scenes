// מקרר: "אשאיר את המקרר פתוח ויהיה קריר". סרט בסדרת מאחורי הקלעים.
import * as K from './kit/kit.js';
const { P, INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, rr, rect, spline, quad, dot, seg, eo, eio, lerp, clamp, hash, TAU, env, q12, AT, END, PT } = K;
K.init(); await K.load();

const C = { liq: '#2f8fe0', gas: '#bfe6fb', hot: '#f0502a', warm: '#f59a1c', copper: '#d0743a', copperHi: '#f6b585', alu: '#d6dee5', aluS: '#a9b6c1',
  foam: '#f4dc8c', foamS: '#dcbc5a', liner: '#f4f9fc', linerS: '#d8e5ee', steel: '#b8c2cc', steelS: '#8a96a2', dark: '#2a2e34', comp: '#202327' };

// a soft light pool in world coordinates (screen-space radial gradient)
function glowAt(x, y, r, col, a = .5) { const [sx, sy] = K.tx(x, y), z = K.zoom(), g = K.g; g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createRadialGradient(sx, sy, 0, sx, sy, r * z); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = a; g.fillStyle = gr; g.fillRect(sx - r * z, sy - r * z, 2 * r * z, 2 * r * z); g.globalAlpha = 1; }
const hiS = (pts, a = .55) => fillOnly(pts, '#ffffff', { boil: 0, alpha: a });
function at(x, y, s, fn) { push(); translate(x, y); scale(s); fn(); pop(); }
const label = (str, x, y, size, fill, w = 800) => K.text(str, x, y, { font: `${w} ${size}px Heebo`, fill });

// ───────── props: food and drinks that read as the real thing (origin: bottom centre) ─────────
function milkCarton(x, y, s = 1) { at(x, y, s, () => {
  shape([[30, 0], [30, -120], [44, -128], [44, -6]], { fill: '#d3dce4', lw: 4, shade: () => { for (let k = 0; k < 6; k++) stroke([[33, -104 + k * 13], [41, -108 + k * 13]], 2, { line: '#8a96a2', boil: 0 }); } });
  shape([[30, -120], [44, -128], [36, -150], [24, -144]], { fill: '#e3e8ed', lw: 4 });
  shape(rect(-34, -120, 64, 120), { fill: '#fbfbf8', lw: 5, shade: () => {
    fillOnly(rect(-34, -82, 64, 38), '#1d6fd6', { boil: 0 });
    fillOnly(spline([[-34, -82], [-10, -90], [14, -80], [30, -88], [30, -78], [-34, -74]]), '#7cc0ff', { boil: 0 });
    label('חלב', -2, -60, 24, '#ffffff');
    label('3%', -2, -27, 17, '#1d6fd6');
    fillOnly(rect(-34, -12, 64, 12), '#1d6fd6', { boil: 0, alpha: .8 });
    hiS(rect(-29, -118, 7, 116), .6);
  } });
  shape([[-34, -120], [30, -120], [24, -144], [-28, -144]], { fill: '#eef1f4', lw: 5 });
  shape(rect(-28, -154, 52, 10), { fill: '#f6f6f2', lw: 4 });
  shape(ell(-4, -130, 9, 6, 14), { fill: '#2b8de8', lw: 4, shade: () => hiS(ell(-7, -132, 3, 2, 8), .8) });
}); }
function jamJar(x, y, s = 1, jam = '#b5162e', txt = 'ריבה') { at(x, y, s, () => {
  shape(rr(-32, -70, 64, 70, 12), { fill: jam, lw: 5, shade: () => {
    fillOnly(rect(-32, -70, 64, 11), '#e6f2f7', { boil: 0, alpha: .75 });
    for (const [a, b] of [[-14, -16], [10, -10], [-4, -62]]) dot(a, b, 3, '#7d0a1c');
    fillOnly(rect(-32, -52, 64, 30), '#f6ecd2', { boil: 0 });
    stroke([[-32, -51], [32, -51]], 2, { line: '#c79a4a', boil: 0 }); stroke([[-32, -23], [32, -23]], 2, { line: '#c79a4a', boil: 0 });
    label(txt, 0, -37, 15, jam);
    hiS(rr(-26, -64, 7, 58, 3), .65); hiS(rect(22, -60, 3, 44), .3);
  } });
  shape(rr(-34, -84, 68, 16, 4), { fill: '#d93030', lw: 5, shade: () => { for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) fillOnly(rect(-34 + i * 11.4, -84 + j * 8, 11.4, 8), '#ffffff', { boil: 0, flat: true }); } });
}); }
function yoghurt(x, y, s = 1, col = '#e2457a', fruit = '#b8143e') { at(x, y, s, () => {
  shape([[-20, 0], [20, 0], [25, -54], [-25, -54]], { fill: '#ffffff', lw: 4, shade: () => {
    fillOnly([[-24, -46], [24, -46], [22, -22], [-22, -22]], col, { boil: 0 });
    dot(-7, -34, 6, fruit); dot(6, -32, 5, fruit); fillOnly(ell(-1, -41, 5, 2, 8), '#3f9a3a', { boil: 0 });
    hiS(rect(-17, -52, 5, 50), .55);
  } });
  shape(ell(0, -55, 27, 6, 20), { fill: '#cfd5dc', lw: 4, shade: () => hiS(ell(-8, -57, 11, 2, 10), .85) });
  shape([[22, -57], [34, -63], [37, -57], [25, -53]], { fill: '#cfd5dc', lw: 3 });
}); }
function cheese(x, y, s = 1) { at(x, y, s, () => {
  shape([[50, 0], [64, -8], [64, -58], [50, -50]], { fill: '#d07f16', lw: 4 });
  shape([[-56, 0], [50, 0], [50, -50]], { fill: '#f7c83a', lw: 5, shade: () => {
    for (const [cx, cy, r] of [[22, -13, 7], [37, -30, 6], [2, -6, 5], [41, -9, 4], [-20, -4, 4], [14, -2, 3]]) { fillOnly(ell(cx, cy, r, r * .85, 12), '#d99b1a', { boil: 0 }); fillOnly(ell(cx + 1, cy + 1.6, r * .6, r * .45, 10), '#a96f0c', { boil: 0 }); }
    fillOnly(rect(46, -52, 6, 54), '#e9a42a', { boil: 0 });
  } });
  shape([[-56, 0], [50, -50], [64, -58], [-42, -8]], { fill: '#fde48a', lw: 5, shade: () => { fillOnly(ell(8, -27, 5, 3, 10), '#d99b1a', { boil: 0 }); fillOnly(ell(36, -41, 3, 2, 8), '#d99b1a', { boil: 0 }); } });
}); }
function egg(x, y, rx, ry, brown) { shape(ell(x, y, rx, ry, 18), { fill: brown ? '#e8c095' : '#f7f1e4', lw: 4, shade: () => { fillOnly(ell(x + rx * .3, y + ry * .25, rx * .7, ry * .7, 12), brown ? '#c99a6a' : '#e0d6c2', { boil: 0, alpha: .6 }); hiS(ell(x - rx * .35, y - ry * .4, rx * .25, ry * .3, 10), .85); } }); }
function eggTray(x, y, s = 1, n = 4) { at(x, y, s, () => {
  const w = n * 30;
  for (let k = 0; k < n; k++) egg(-w / 2 + 15 + k * 30, -32, 12, 17, k % 2 === 0);
  shape([[-w / 2 - 4, -22], [w / 2 + 4, -22], [w / 2, 0], [-w / 2, 0]], { fill: '#c9b48e', lw: 5, shade: () => {
    for (let k = 0; k < n; k++) fillOnly(ell(-w / 2 + 15 + k * 30, -4, 12, 10, 12), '#b09a72', { boil: 0 });
    fillOnly(rect(-w / 2 - 4, -22, w + 8, 4), '#e4d6b8', { boil: 0 });
  } });
}); }
function apple(x, y, r = 24, col = '#d8262f', leaf = true) { push(); translate(x, y);
  const body = spline([[0, -r * .72], [r * .55, -r * 1.0], [r * 1.0, -r * .5], [r * .92, r * .45], [r * .42, r * .95], [0, r * .82], [-r * .42, r * .95], [-r * .92, r * .45], [-r * 1.0, -r * .5], [-r * .55, -r * 1.0]]);
  shape(body, { fill: col, lw: 5, shade: () => {
    fillOnly(ell(r * .4, r * .35, r * .7, r * .7, 16), '#40000a', { boil: 0, alpha: .2 });
    for (let k = 0; k < 4; k++) stroke([[-r * .55 + k * r * .36, -r * .55], [-r * .62 + k * r * .4, r * .55]], 2, { line: '#ffd35a', boil: .2, alpha: .35 });
    fillOnly(ell(-r * .42, -r * .4, r * .17, r * .28, 12), '#ffffff', { boil: 0, alpha: .8 });
  } });
  stroke(quad([0, -r * .7], [-2, -r * 1.05], [r * .2, -r * 1.3]), 4, { line: '#5a3a1c' });
  if (leaf) shape(spline([[r * .1, -r * 1.05], [r * .5, -r * 1.38], [r * .9, -r * 1.22], [r * .45, -r * .98]]), { fill: '#4aa83a', lw: 3, shade: () => stroke([[r * .15, -r * 1.06], [r * .78, -r * 1.2]], 2, { line: '#2f7a25', boil: 0 }) });
  pop(); }
function wineLying(x, y, s = 1) { at(x, y, s, () => {
  shape([[0, -36], [118, -36], [142, -30], [160, -24], [200, -24], [200, -12], [160, -12], [142, -6], [118, 0], [0, 0]], { fill: '#5a0f2a', lw: 5, shade: () => {
    fillOnly(rect(22, -36, 72, 36), '#f2e7c9', { boil: 0 });
    stroke([[26, -32], [90, -32]], 2, { line: '#a8202e', boil: 0 }); stroke([[26, -4], [90, -4]], 2, { line: '#a8202e', boil: 0 });
    label('יין', 58, -18, 16, '#7a1030');
    fillOnly(rect(166, -25, 34, 14), '#c9a13a', { boil: 0 }); fillOnly(rect(166, -25, 34, 4), '#f3d77a', { boil: 0 });
    hiS(rect(4, -31, 112, 5), .5); hiS(rect(140, -26, 56, 3), .35);
  } });
}); }
// an upright bottle with liquid, label and cap
function bottle(x, y, s, { w = 30, h = 120, liq = '#f6a31c', glass = '#eaf5fb', cap = '#e8e8e8', lab = '#ffffff', txt = '', txtCol = INK, lvl = .82, lw = 4 } = {}) { at(x, y, s, () => {
  const n = w * .2, sh = -h * .6, nk = -h * .84;
  const pts = [[-w / 2, -4], [-w / 2 + 4, 0], [w / 2 - 4, 0], [w / 2, -4], [w / 2, sh], ...quad([w / 2, sh], [w / 2, nk + 6], [n, nk]).slice(1), [n, -h], [-n, -h], ...quad([-n, nk], [-w / 2, nk + 6], [-w / 2, sh])];
  shape(pts, { fill: glass, lw, shade: () => {
    fillOnly(rect(-w / 2, -h * lvl, w, h * lvl), liq, { boil: 0 });
    fillOnly(rect(-w / 2, -h * lvl - 3, w, 5), '#ffffff', { boil: 0, alpha: .5 });
    fillOnly(rect(-w / 2, -h * .52, w, h * .26), lab, { boil: 0 });
    if (txt) label(txt, 0, -h * .39, Math.max(8, w * .34), txtCol);
    hiS(rect(-w / 2 + w * .14, -h * .8, w * .12, h * .74), .6);
  } });
  shape(rr(-n - 2, -h - 12, 2 * n + 4, 13, 2), { fill: cap, lw: lw - 1, shade: () => { for (let k = 1; k < 4; k++) stroke([[-n - 2 + k * (2 * n + 4) / 4, -h - 11], [-n - 2 + k * (2 * n + 4) / 4, -h]], 1.5, { line: '#00000055', boil: 0 }); } });
}); }
function lettuce(x, y, s) { at(x, y, s, () => {
  const L = [[-46, -22, 40, 34, '#3f8f2c', -.5], [46, -24, 40, 34, '#3f8f2c', .5], [-22, -52, 42, 38, '#5fb03e', -.25], [24, -50, 42, 38, '#5fb03e', .25], [0, -34, 50, 36, '#8fd35a', 0]];
  for (const [cx, cy, rx, ry, c, a] of L) { push(); translate(cx, cy); rotate(a);
    const p = []; for (let i = 0; i < 40; i++) { const an = i / 40 * TAU, k = 1 + .08 * Math.sin(an * 11); p.push([Math.cos(an) * rx * k, Math.sin(an) * ry * k]); }
    shape(p, { fill: c, lw: 4, shade: () => { stroke([[0, ry], [0, -ry * .6]], 4, { line: '#e9f8cf', boil: .2 }); for (const sg of [-1, 1]) for (let k = 0; k < 3; k++) stroke([[0, ry * .55 - k * ry * .42], [sg * rx * .62, ry * .1 - k * ry * .42]], 2, { line: '#dcf3b4', boil: .2, alpha: .8 }); } });
    pop(); }
}); }
function carrot(x, y, s, a) { push(); translate(x, y); rotate(a); scale(s);
  for (const d of [-8, -3, 2, 7]) { stroke(quad([d * .4, -60], [d * 1.6, -80], [d * 3, -104]), 3, { line: '#2f8a26' }); dot(d * 3, -104, 5, '#4fb33a'); dot(d * 2.2, -92, 4, '#4fb33a'); }
  shape(spline([[-11, -60], [11, -60], [9, -20], [3, 38], [-3, 38], [-9, -20]], true, 6), { fill: '#f27b16', lw: 4, shade: () => { for (let k = 0; k < 6; k++) stroke([[-10 + k, -48 + k * 14], [-1, -46 + k * 14]], 2, { line: '#c0550a', boil: .2 }); hiS(rect(-7, -58, 3, 60), .45); } });
  shape(ell(0, -60, 11, 4, 12), { fill: '#e06a10', lw: 3 });
  pop(); }
function foodBox(x, y, s) { at(x, y, s, () => {
  shape(rr(-32, -62, 64, 62, 8), { fill: '#e8f4f9', lw: 5, alpha: .95, shade: () => {
    fillOnly(rect(-32, -40, 64, 40), '#e2642a', { boil: 0 });
    for (let k = 0; k < 9; k++) stroke([[-28 + hash(k) * 52, -34 + hash(k * 3) * 26], [-20 + hash(k) * 52, -30 + hash(k * 5) * 24]], 3, { line: '#f7c15a', boil: .2 });
    dot(-12, -18, 4, '#3d9a3a'); dot(14, -28, 3, '#3d9a3a');
    hiS(rect(-27, -58, 5, 54), .5);
  } });
  shape(rr(-36, -74, 72, 15, 5), { fill: '#2f9a4a', lw: 4, shade: () => hiS(rect(-36, -74, 72, 4), .5) });
}); }
function bread(x, y, s) { at(x, y, s, () => {
  shape(spline([[-70, 0], [-74, -40], [-40, -66], [20, -70], [66, -50], [72, 0]], true, 8), { fill: '#c9782e', lw: 5, shade: () => {
    for (const k of [-40, -10, 20, 48]) stroke(quad([k - 14, -58], [k, -40], [k + 12, -60]), 4, { line: '#f3c27a', boil: .2 });
    fillOnly(ell(-20, -56, 30, 8, 14), '#e39a4a', { boil: 0, alpha: .7 });
  } });
  shape(ell(-80, -30, 14, 30, 16), { fill: '#f7e2b0', lw: 4, shade: () => { for (let k = 0; k < 6; k++) dot(-84 + hash(k) * 10, -48 + hash(k * 7) * 36, 1.8, '#d9b77a'); } });
}); }

// ───────── המטבח ─────────
const F = { body: '#f3f5f7', bodyS: '#c9d0d8', side: '#b9c2cc', cav: '#f4f9fc', cavS: '#d7e4ec', glass: '#cfeaf6', gasket: '#8d969f', kick: '#3d4249',
  handle: '#9aa4ae', handleS: '#6f7a85', bin: '#e3f2f9', lettuce: '#5fb34a', lettuceS: '#3f8c33', carrot: '#f08a24', juice: '#f6a31c', water: '#9fd6f2', wine: '#7a1f3d', jar: '#d8462f', lid: '#2f6fd6', egg: '#f6efe0' };
function fridgeFront(t) {
  // depth: the left side panel, then the cabinet
  shape([[540, 400], [560, 380], [560, 1560], [540, 1560]], { fill: F.side, lw: 6 });
  shape(rr(560, 380, 400, 1180, 22), { fill: F.body, lw: 8, shade: () => fillOnly(rect(925, 360, 60, 1220), F.bodyS, { boil: .2 }) });
  // freezer door (closed), with a vertical handle, a badge and a reflection streak
  shape(rr(566, 386, 388, 290, 16), { fill: F.body, lw: 6, shade: () => { fillOnly([[640, 386], [700, 386], [600, 676], [566, 676]], '#ffffff', { boil: 0, alpha: .55 }); fillOnly(rect(910, 386, 50, 290), F.bodyS, { boil: .2 }); } });
  shape(rr(590, 440, 26, 170, 12), { fill: F.handle, lw: 5, shade: () => fillOnly(rect(604, 440, 14, 170), F.handleS, { boil: .2 }) });
  shape(rr(820, 410, 90, 26, 8), { fill: '#d9dee3', lw: 4 });
  // fridge cavity: white plastic, back wall with ribs, light at the top
  shape(rr(570, 690, 380, 790, 14), { fill: F.gasket, lw: 6 });
  shape(rr(584, 704, 352, 762, 10), { fill: F.cav, lw: 5, shade: () => {
    fillOnly(rr(612, 724, 296, 700, 8), F.cavS, { boil: 0 });
    for (let x = 640; x < 900; x += 44) stroke([[x, 740], [x, 1250]], 3, { line: '#c6d6e0', boil: .2 });
    glowAt(760, 712, 330, '#fffbe6', .85);
  } });
  shape(rr(680, 708, 160, 18, 8), { fill: '#fffbe6', lw: 4 });   // LED strip
  // glass shelves: translucent, bright front edge
  for (const y of [905, 1085, 1260]) { fillOnly(rect(588, y - 6, 344, 14), F.glass, { alpha: .8 }); stroke([[588, y + 8], [932, y + 8]], 5, { line: '#7fa9bd' }); stroke([[596, y + 2], [924, y + 2]], 3, { line: '#ffffff', boil: 0 }); }
  // top shelf: milk carton, a jam jar, two yoghurts
  milkCarton(650, 900, .95); jamJar(750, 900, .95); yoghurt(828, 900, .82); yoghurt(882, 900, .82, '#f2b21c', '#e0761a');
  // middle shelf: cheese wedge, a tray of eggs, a box of leftover pasta
  cheese(664, 1080, .82); eggTray(790, 1080, .85, 4); foodBox(894, 1080, .85);
  // lower shelf: apples and a bottle of wine lying down
  apple(630, 1232, 22, '#d8262f'); apple(678, 1234, 21, '#e0442a', false); apple(654, 1206, 20, '#79bf34');
  wineLying(712, 1255, 1);
  // crisper drawers with vegetables
  for (const x0 of [590, 764]) { shape(rr(x0, 1280, 166, 176, 12), { fill: F.bin, lw: 5, alpha: .95, shade: () => {
      if (x0 < 700) lettuce(672, 1452, .82);
      else { for (let k = 0; k < 4; k++) carrot(792 + k * 32, 1420, .95, -.45 + k * .12); }
      fillOnly(rect(x0, 1280, 166, 30), '#ffffff', { boil: 0, alpha: .5 }); hiS(rect(x0 + 8, 1310, 6, 136), .45); } });
    shape(rr(x0 + 50, 1292, 66, 14, 7), { fill: F.handle, lw: 4 }); }
  // kick plate with vents, and feet
  shape(rr(566, 1486, 388, 64, 10), { fill: F.kick, lw: 6, shade: () => { for (let x = 600; x < 930; x += 26) stroke([[x, 1500], [x, 1536]], 5, { line: '#22262b', boil: .2 }); } });
  // the open door, swung toward the camera: in perspective its free edge is nearer, so taller; we see its inside face and its thickness
  const D = (u, v) => [lerp(962, 1110, u), lerp(lerp(694, 650, u), lerp(1478, 1522, u), v)];
  const quadUV = (u0, u1, v0, v1) => [D(u0, v0), D(u1, v0), D(u1, v1), D(u0, v1)];
  shape([D(1, 0), [1134, 662], [1134, 1510], D(1, 1)], { fill: F.side, lw: 6 });                       // door thickness
  shape(quadUV(0, 1, 0, 1), { fill: F.body, lw: 7 });                                                     // door slab
  shape(quadUV(.05, .95, .025, .975), { fill: F.gasket, lw: 4 });                                         // magnetic gasket
  shape(quadUV(.11, .89, .05, .95), { fill: F.cav, lw: 4, shade: () => fillOnly([D(.2, .05), D(.34, .05), D(.2, .95), D(.11, .95)], '#ffffff', { boil: 0, alpha: .5 }) });
  // three door bins, each with what stands in it: eggs; juice and milk; water and soda
  const bins = [[.34, [['egg', .28], ['egg', .5], ['egg', .72]]],
    [.62, [[{ liq: '#f7a21a', lab: '#2f9a4a', txt: 'מיץ', txtCol: '#fff', cap: '#f2c21a' }, .3, .17, .23], [{ liq: '#ffffff', glass: '#f2f6f8', lab: '#2f74c9', txt: 'חלב', txtCol: '#fff', cap: '#2f74c9', lvl: .9 }, .64, .15, .2]]],
    [.9, [[{ liq: '#a9dcf6', glass: '#d9f0fb', lab: '#ffffff', txt: 'מים', txtCol: '#1d6fd6', cap: '#1d6fd6', lvl: .88 }, .29, .16, .26], [{ liq: '#2f8f3e', glass: '#58b866', lab: '#e8312a', txt: 'סודה', txtCol: '#fff', cap: '#e8312a', lvl: .85 }, .62, .14, .28]]]];
  for (const [vb, items] of bins) {
    for (const [o, u, w, h] of items) {
      if (o === 'egg') { const [ex, ey] = D(u, vb); egg(ex, ey - 22, 11, 22, u === .5); continue; }
      const [x0, yb] = D(u - w / 2, vb), [x1, yb1] = D(u + w / 2, vb);
      bottle((x0 + x1) / 2, (yb + yb1) / 2, 1, { w: x1 - x0, h: h * 790, ...o });
    }
    shape(quadUV(.1, .9, vb - .005, vb + .07), { fill: F.bin, lw: 4, alpha: .9, shade: () => fillOnly(quadUV(.1, .9, vb - .005, vb + .015), '#ffffff', { boil: 0, alpha: .7 }) });
  }
  // cold air spilling out: what the guy thinks will cool the room
  for (let k = 0; k < 4; k++) { const ph = (t * .5 + k * .25) % 1, x = 600 - ph * 380, y = 1300 + k * 50 + ph * 120;
    stroke(quad([x + 120, y], [x + 60, y - 30 + Math.sin(t * 3 + k) * 10], [x, y]), 6, { line: C.gas, boil: .5 }); }
}
// an electric kettle: steel body, water window, black handle and base, blue power light
function kettle(x, y, s) { at(x, y, s, () => {
  shape(rr(-64, -18, 128, 18, 6), { fill: '#2a2e34', lw: 5, shade: () => hiS(rect(-64, -18, 128, 4), .3) });
  stroke(spline([[48, -40], [86, -60], [92, -120], [60, -150]], false, 8), 26, { line: INK }); stroke(spline([[48, -40], [86, -60], [92, -120], [60, -150]], false, 8), 16, { line: '#2a2e34' });
  shape([[-40, -134], [-78, -158], [-82, -150], [-46, -110]], { fill: '#c4ccd4', lw: 5 });
  shape(spline([[-52, -18], [52, -18], [50, -80], [40, -150], [-36, -150], [-48, -80]], true, 6), { fill: '#d7dee5', lw: 6, shade: () => {
    fillOnly(rect(20, -160, 40, 160), '#9ea9b4', { boil: 0 });
    fillOnly(rr(-34, -128, 16, 96, 7), '#8fd1f5', { boil: 0 }); for (let k = 0; k < 4; k++) stroke([[-32, -112 + k * 20], [-24, -112 + k * 20]], 2, { line: '#2a6ea0', boil: 0 });
    hiS(rect(-14, -146, 9, 126), .75);
    stroke([[-50, -40], [50, -40]], 3, { line: '#8a96a2', boil: 0 });
  } });
  shape(ell(2, -152, 42, 9, 20), { fill: '#e6ebf0', lw: 5 }); shape(rr(-6, -170, 24, 14, 5), { fill: '#2a2e34', lw: 4 });
  dot(44, -30, 5, '#38c8ff');
}); }
// a bowl of fruit on the counter
function fruitBowl(x, y, s) { at(x, y, s, () => {
  apple(-34, -44, 22, '#d8262f'); apple(10, -52, 22, '#79bf34', false); apple(40, -40, 20, '#f2a11c');
  shape(spline([[-80, -40], [80, -40], [60, -6], [-60, -6]], true, 6), { fill: '#3a7fc9', lw: 5, shade: () => { stroke([[-70, -30], [70, -30]], 3, { line: '#ffffff', boil: 0, alpha: .6 }); hiS(ell(-40, -26, 20, 5, 10), .5); } });
  shape(rr(-30, -8, 60, 8, 3), { fill: '#2f62a0', lw: 4 });
}); }
function kitchen(t) {
  K.room({ wall: '#eae3d6', floor: '#a9825a', floorS: '#8d6a45', tiles: [880, 1180, '#f2efe8', '#d9d3c6'] });
  // upper cabinets with handles and an under-cabinet light
  for (let x = -300; x < 360; x += 220) shape(rr(x, 420, 210, 340, 10), { fill: '#7a9a88', lw: 6, shade: () => { fillOnly(rr(x + 22, 444, 166, 292, 8), '#678a76', { boil: .2 }); fillOnly([[x, 420], [x + 70, 420], [x, 600]], '#ffffff', { boil: 0, alpha: .18, flat: true }); } });
  for (let x = -300; x < 360; x += 220) shape(rr(x + 80, 700, 50, 12, 6), { fill: '#c9d0d6', lw: 4 });
  shape(rect(-310, 760, 670, 16), { fill: '#f6f1e6', lw: 5 }); K.lightPool(100, 900, 360, 'rgba(255,240,200,1)', .5);
  K.counter(-300, 360, 1180, { col: '#6f8a7a', colS: '#5b7465', slab: '#d8d2c6' });
  kettle(70, 1180, .9); fruitBowl(260, 1180, .9);
  // a real fridge is about as tall as a person: scale it around its foot
  push(); translate(700, 1560); scale(.8); translate(-760, -1560); fridgeFront(t); pop();
}

// ───────── בתוך המקרר: חתך צד של המקרר ומעגל הקירור ─────────
// a serpentine with round U-bends: passes at ys, from xL to xR (or back)
function serp(ys, xL, xR, startLeft) { const p = []; let left = startLeft;
  ys.forEach((y, i) => { const [a, b] = left ? [xL, xR] : [xR, xL]; p.push([a, y], [b, y]);
    if (i < ys.length - 1) { const r = (ys[i + 1] - y) / 2, sg = left ? 1 : -1; for (let k = 1; k < 8; k++) { const th = k / 8 * Math.PI; p.push([b + sg * Math.sin(th) * Math.abs(r), y + r * (1 - Math.cos(th))]); } }
    left = !left; });
  return p; }
const EVAP = serp([790, 755, 720, 685, 650], 120, 590, true);
const COND = serp([700, 808, 916, 1024, 1132, 1240, 1348], 770, 1030, false);
const CIN = [775, 1652], COUT = [960, 1545], VIN = [540, 1660], VOUT = [420, 1660];
const LOOP = [VOUT, [95, 1660], [95, 790], ...EVAP, [665, 650], [665, 1600], [775, 1600], CIN, COUT, [960, 1500], [1070, 1500], [1070, 700], ...COND, [722, 1348], [722, 1660], VIN, VOUT];
const LP = K.path(LOOP);
const uOf = pt => { const i = LOOP.findIndex(p => p[0] === pt[0] && p[1] === pt[1]); return LP.L[i] / LP.len; };
const U = { e0: uOf(EVAP[0]), e1: uOf(EVAP.at(-1)), c0: uOf(CIN), c1: uOf(COUT), k0: uOf(COND[0]), k1: uOf(COND.at(-1)), v0: uOf(VIN) };
// colour and size of the refrigerant at each point of the loop (null: hidden inside the compressor)
function state(u) {
  if (u < U.e0) return [C.liq, 6];
  if (u < U.e1) { const k = (u - U.e0) / (U.e1 - U.e0); return k < .6 ? [C.liq, 8] : [C.gas, 7]; }
  if (u < U.c0) return [C.gas, 7];
  if (u < U.c1) return null;
  if (u < U.k0) return [C.hot, 7];
  if (u < U.k1) { const k = (u - U.k0) / (U.k1 - U.k0); return k < .5 ? [C.hot, 7] : [C.warm, 8]; }
  if (u < U.v0) return [C.warm, 8];
  return [C.liq, 7];
}
const slice = (a, b) => LOOP.slice(LOOP.indexOf(a), LOOP.lastIndexOf(b) + 1);

function backdrop() {
  // the kitchen wall in front of which the fridge stands, and the darker gap behind it
  K.screenRect('#e6d8bf');
  K.lightPool(-100, 900, 900, 'rgba(255,240,205,1)', .45);
  fillOnly(rect(700, -600, 2000, 2400), '#b7a689', { boil: 0 });
  K.lightPool(1100, 1000, 700, 'rgba(60,40,20,1)', .18);
  for (let y = 700; y < 1760; y += 90) stroke([[1090, y], [2000, y]], 2, { line: '#a3916f', boil: 0, alpha: .6 });
  // floor
  fillOnly(rect(-900, 1760, 3000, 800), '#9a7350', { boil: 0 });
  for (let k = 0; k < 6; k++) stroke([[-900, 1790 + k * k * 14 + k * 30], [2100, 1790 + k * k * 14 + k * 30]], 3, { line: '#7e5c3c', boil: .2 });
  stroke([[-900, 1760], [2100, 1760]], 6);
}
function cabinet(t, door) {
  // insulation foam (top, back, bottom) with bubbles, behind it the outer steel skin
  const foam = (pts, n, x0, y0, w, h) => shape(pts, { fill: C.foam, lw: 6, shade: () => { for (let k = 0; k < n; k++) { const x = x0 + hash(k * 1.7) * w, y = y0 + hash(k * 2.9 + 1) * h; fillOnly(ell(x, y, 5 + hash(k) * 6, 4 + hash(k) * 5, 10), C.foamS, { boil: 0 }); } } });
  foam(rect(20, 560, 690, 60), 40, 20, 560, 690, 60);
  foam(rect(630, 620, 80, 880), 60, 630, 620, 80, 880);
  foam(rect(20, 1490, 690, 52), 40, 20, 1490, 690, 52);
  stroke([[14, 554], [716, 554], [716, 1548], [14, 1548]], 8, { line: '#8a96a2', boil: .2 });
  // the plastic liner of the compartment
  shape(rect(80, 620, 550, 870), { fill: C.liner, lw: 6, shade: () => {
    fillOnly(rect(560, 620, 70, 870), C.linerS, { boil: 0 });
    for (const y of [1000, 1260]) { fillOnly(rect(560, y - 30, 70, 20), '#c4d4e0', { boil: 0 }); }
    glowAt(360, 830, 420, '#fffbe8', .7);
  } });
  // capillary line runs up the side of the liner into the evaporator
  K.tube([[95, 1490], [95, 790], EVAP[0]], 7, C.copper, C.copperHi);
  // evaporator: aluminium fin pack, tube passes with U-bends, frost on the edges, drip tray below
  shape(rect(132, 632, 446, 176), { fill: C.alu, lw: 6, shade: () => {
    for (let x = 140; x < 578; x += 9) stroke([[x, 632], [x, 808]], 2, { line: C.aluS, boil: 0 });
    fillOnly(rect(132, 632, 446, 12), '#ffffff', { boil: 0, alpha: .7 });
    for (let k = 0; k < 40; k++) dot(140 + hash(k * 3.3) * 430, 640 + hash(k * 5.1) * 160, 2 + hash(k * 9) * 3, '#ffffff');
  } });
  K.tube(EVAP, 14, '#e6ecf1', '#ffffff');
  for (const x of [134, 576]) shape(rect(x - 6, 628, 12, 184), { fill: '#9aa7b2', lw: 4 });
  for (let k = 0; k < 18; k++) { const x = 136 + k * 25 + hash(k) * 8; shape(ell(x, 630, 14 + hash(k * 2) * 8, 7 + hash(k * 4) * 4, 12), { fill: '#ffffff', lw: 3 }); }
  shape(rr(110, 816, 500, 16, 6), { fill: C.steel, lw: 5, shade: () => hiS(rect(110, 816, 500, 4), .6) });
  // LED light
  shape(rr(260, 836, 140, 14, 6), { fill: '#fffbe0', lw: 4 });
  // glass shelves
  for (const y of [1000, 1260]) { fillOnly(rect(80, y, 550, 14), '#cfeaf6', { alpha: .85 }); stroke([[80, y + 14], [630, y + 14]], 5, { line: '#7fa9bd' }); stroke([[86, y + 4], [624, y + 4]], 3, { line: '#ffffff', boil: 0 }); shape(rr(80, y - 4, 24, 22, 4), { fill: '#d8dfe5', lw: 4 }); }
  // top shelf
  milkCarton(150, 1000, 1.25); jamJar(285, 1000, 1.1); eggTray(420, 1000, 1.05, 3); yoghurt(530, 1000, 1.05); yoghurt(592, 1000, 1.05, '#f2b21c', '#e0761a');
  // middle shelf (the characters stand on the left of it)
  apple(470, 1234, 26, '#d8262f'); apple(520, 1238, 25, '#79bf34', false);
  bottle(590, 1260, 1, { w: 52, h: 220, liq: '#f7a21a', lab: '#2f9a4a', txt: 'מיץ', txtCol: '#fff', cap: '#f2c21a', lw: 5 });
  // crisper drawer: translucent box with lettuce, carrots, and a wine bottle on top of it
  shape(rr(90, 1290, 530, 196, 14), { fill: '#e3f2f9', lw: 6, alpha: .95, shade: () => {
    lettuce(200, 1480, 1.25);
    for (let k = 0; k < 4; k++) carrot(380 + k * 40, 1440, 1.25, -.5 + k * .14);
    wineLying(420, 1480, 1.0);
    fillOnly(rect(90, 1290, 530, 34), '#ffffff', { boil: 0, alpha: .55 }); hiS(rect(104, 1330, 8, 140), .5);
  } });
  shape(rr(100, 1302, 70, 16, 8), { fill: '#9aa4ae', lw: 4 });
  // the door (left wall). Closed: a slab in section; open: swung toward the camera in perspective
  if (door <= 0) {
    shape(rect(20, 560, 60, 990), { fill: '#f3f5f7', lw: 6, shade: () => { fillOnly(rect(30, 570, 40, 970), C.foam, { boil: 0 }); } });
    for (const y of [626, 1484]) shape(rr(72, y - 14, 16, 28, 6), { fill: '#3a3f45', lw: 4 });
    for (const y of [900, 1160, 1420]) { bottle(108, y, 1, { w: 34, h: 150, liq: y === 1160 ? '#ffffff' : '#a9dcf6', glass: '#e2f2fa', lab: y === 1160 ? '#2f74c9' : '#ffffff', cap: '#2f74c9', lvl: .85 });
      shape(rr(80, y - 50, 60, 50, 6), { fill: '#e3f2f9', lw: 5, alpha: .9, shade: () => hiS(rect(84, y - 48, 52, 8), .6) }); }
  } else {
    const a = door * Math.PI / 2, far = 20 - 230 * Math.sin(a), grow = 1 + .2 * Math.sin(a), th = 50 * Math.cos(a) + 10;
    const D = (u, v) => [lerp(20, far, u), lerp(lerp(560, 1060 - 500 * grow, u), lerp(1550, 1060 + 490 * grow, u), v)];
    const Q = (u0, u1, v0, v1) => [D(u0, v0), D(u1, v0), D(u1, v1), D(u0, v1)];
    shape([D(1, 0), [D(1, 0)[0] - th, D(1, 0)[1] + 8], [D(1, 1)[0] - th, D(1, 1)[1] - 8], D(1, 1)], { fill: '#b9c2cc', lw: 6 });
    shape(Q(0, 1, 0, 1), { fill: '#f3f5f7', lw: 7 });
    shape(Q(.04, .96, .02, .98), { fill: '#3a3f45', lw: 4 });
    shape(Q(.1, .9, .04, .96), { fill: C.liner, lw: 4, shade: () => fillOnly([D(.2, .04), D(.36, .04), D(.2, .96), D(.12, .96)], '#ffffff', { boil: 0, alpha: .5 }) });
    for (const [vb, col, lab] of [[.34, '#a9dcf6', '#ffffff'], [.62, '#f7a21a', '#2f9a4a'], [.9, '#ffffff', '#2f74c9']]) {
      for (const u of [.3, .62]) { const [x0, y0] = D(u - .08, vb), [x1] = D(u + .08, vb); bottle((x0 + x1) / 2, y0, 1, { w: Math.abs(x1 - x0), h: 170 * (1 + .1 * u), liq: col, lab, cap: '#2f74c9', lvl: .85 }); }
      shape(Q(.1, .9, vb - .005, vb + .06), { fill: '#e3f2f9', lw: 4, alpha: .9, shade: () => fillOnly(Q(.1, .9, vb - .005, vb + .012), '#ffffff', { boil: 0, alpha: .7 }) });
    }
  }
}
function condenser() {
  // wire-on-tube condenser on the back: black tube passes, steel wires welded across, brackets with screws
  for (let x = 784; x < 1030; x += 16) stroke([[x, 684], [x, 1364]], 3, { line: '#3b4047', boil: .1 });
  K.tube(COND, 15, '#24272c', '#6b737d');
  for (let x = 792; x < 1030; x += 32) stroke([[x, 684], [x, 1364]], 3, { line: '#59616b', boil: .1 });
  for (const [x, y] of [[784, 676], [1016, 676], [784, 1372], [1016, 1372]]) { shape(rr(x - 14, y - 10, 28, 20, 4), { fill: C.steel, lw: 4 }); dot(x, y, 4, '#5a636c'); }
}
function compressor(x, y, pump) { push(); translate(x, y); scale(pump, 1 / pump);
  shape(rr(-160, -26, 320, 26, 6), { fill: '#4a525b', lw: 6, shade: () => hiS(rect(-160, -26, 320, 6), .35) });
  for (const sx of [-128, 128]) { shape(rr(sx - 24, -52, 48, 28, 9), { fill: '#151515', lw: 5 }); shape(rr(sx - 16, -60, 32, 10, 3), { fill: '#aab3bb', lw: 4 }); shape(rr(sx - 8, -76, 16, 18, 3), { fill: '#d4dbe1', lw: 4, shade: () => stroke([[sx - 8, -68], [sx + 8, -68]], 2, { line: '#7d8791', boil: 0 }) }); }
  shape(spline([[-125, -40], [125, -40], [130, -120], [100, -186], [0, -205], [-100, -186], [-130, -120]], true, 8), { fill: C.comp, lw: 7, shade: () => {
    fillOnly(rect(-140, -112, 280, 10), '#3c4148', { boil: 0 });
    stroke([[-130, -116], [130, -116]], 3, { line: '#5d646c', boil: 0 });
    fillOnly(ell(-55, -165, 46, 14, 16), '#ffffff', { boil: 0, alpha: .18 }); fillOnly(ell(-70, -160, 18, 6, 10), '#ffffff', { boil: 0, alpha: .35 });
    fillOnly(rr(-70, -98, 90, 46, 4), '#f1f1ec', { boil: 0 });
    for (let k = 0; k < 3; k++) stroke([[-62, -84 + k * 12], [8, -84 + k * 12]], 2, { line: '#8a8f96', boil: 0 });
    fillOnly(rect(-70, -98, 90, 10), '#2f74c9', { boil: 0 });
  } });
  shape(rr(70, -130, 78, 76, 10), { fill: '#3a3f45', lw: 5, shade: () => { for (let k = 0; k < 3; k++) stroke([[80, -110 + k * 16], [138, -110 + k * 16]], 3, { line: '#262a2f', boil: 0 }); hiS(rect(70, -130, 78, 6), .3); } });
  stroke(quad([148, -80], [190, -60], [200, 0]), 7, { line: '#151515' });
  for (const [sx, sy] of [[-128, -110], [-122, -150]]) shape(rr(sx - 26, sy - 7, 28, 14, 5), { fill: C.copper, lw: 4 });   // process stubs
  pop(); }
function valve(t) {
  // brass expansion valve: hex nuts on both ends, a body with a diaphragm dome on top and an adjusting cap below
  shape(rr(VIN[0] - 18, 1640, 22, 40, 5), { fill: '#c99a2e', lw: 5, shade: () => { stroke([[VIN[0] - 18, 1653], [VIN[0] + 4, 1653]], 2, { line: '#8a6418', boil: 0 }); stroke([[VIN[0] - 18, 1667], [VIN[0] + 4, 1667]], 2, { line: '#8a6418', boil: 0 }); } });
  shape(rr(VOUT[0] - 4, 1640, 22, 40, 5), { fill: '#c99a2e', lw: 5, shade: () => { stroke([[VOUT[0] - 4, 1653], [VOUT[0] + 18, 1653]], 2, { line: '#8a6418', boil: 0 }); stroke([[VOUT[0] - 4, 1667], [VOUT[0] + 18, 1667]], 2, { line: '#8a6418', boil: 0 }); } });
  shape(rr(440, 1630, 80, 60, 10), { fill: '#e0b43e', lw: 6, shade: () => { hiS(rect(446, 1634, 68, 8), .55); fillOnly(rect(500, 1630, 20, 60), '#b88a22', { boil: 0 }); } });
  shape(rect(470, 1606, 20, 26), { fill: '#d0a636', lw: 5 });
  shape(ell(480, 1600, 42, 16, 22), { fill: '#e8c050', lw: 6, shade: () => hiS(ell(468, 1594, 16, 5, 10), .6) });
  shape(rr(466, 1688, 28, 22, 4), { fill: '#b88a22', lw: 5 });
  // narrow throat: the inlet line is wide, the outlet a thin capillary
}
function heatDots(t, src, dst, n, { col = C.hot, r = 11, sp = .35, on = 1 } = {}) {
  if (on <= 0) return;
  for (let k = 0; k < n; k++) { const ph = (t * sp + k / n + hash(k * 7.3) * .3) % 1, s = src(k), d = dst(k);
    const x = lerp(s[0], d[0], ph) + Math.sin(ph * 9 + k) * 18, y = lerp(s[1], d[1], ph);
    shape(ell(x, y, r * on * (1 - ph * .4), r * on * (1 - ph * .4), 12), { fill: col, lw: 4 }); }
}
function inside(t, o) {
  backdrop();
  // machine bay under the cabinet: dark steel back panel with louvres, base plate
  shape(rect(20, 1548, 1060, 212), { fill: '#3e444b', lw: 6, shade: () => { for (let x = 60; x < 1060; x += 40) stroke([[x, 1580], [x, 1720]], 6, { line: '#2c3136', boil: .1 }); } });
  condenser();
  // suction line (cool gas) and discharge line (hot gas), liquid line with filter drier
  K.tube(slice(EVAP.at(-1), CIN), 15, C.copper, C.copperHi);
  K.tube(slice(COUT, COND[0]), 13, C.copper, C.copperHi);
  K.tube(slice(COND.at(-1), VIN), 12, C.copper, C.copperHi);
  shape(rr(706, 1400, 32, 92, 12), { fill: C.copper, lw: 5, shade: () => hiS(rect(712, 1406, 6, 80), .5) });
  K.tube([VOUT, [95, 1660], [95, 1490]], 7, C.copper, C.copperHi);
  cabinet(t, o.door || 0);
  compressor(900, 1760, o.hl === 'comp' ? 1 + .04 * Math.sin(q12(t) * 18) : 1);
  valve(t);
  // the refrigerant flows
  for (let k = 0; k < 80; k++) { const u = (k / 80 + t * .04) % 1, s = state(u); if (!s) continue; const [col, r] = s, [x, y] = LP.at(u); dot(x, y, r + 3, INK); dot(x, y, r, col); }
  // heat: from the food up into the evaporator; out of the condenser and the compressor into the room
  heatDots(t, k => [170 + (k % 5) * 100, 1230 - (k % 2) * 240], k => [160 + (k % 5) * 100, 790], 10, { on: o.hFood ?? 0 });
  heatDots(t, k => [790 + (k % 5) * 55, 720 + k * 62], k => [1250, 680 + k * 62], 10, { on: o.hCond ?? 0, sp: .4 });
  heatDots(t, k => [900, 1580], k => [980 + (k % 3) * 60, 1380], 5, { on: o.hComp ?? 0, r: 9, sp: .5 });
  if (o.hCond) for (let k = 0; k < 4; k++) K.heatWave(1100 + k * 30, 760 + k * 160, 150, t + k);
  // warm room air pours into the open compartment
  if (o.hRoom) heatDots(t, k => [-300, 700 + k * 90], k => [200 + (k % 3) * 130, 760 + k * 60], 9, { on: o.hRoom, col: C.warm, sp: .3 });
  // temperature tags
  if (o.tags === 'c2') K.tag('‎−20°', 355, 726, { size: 50, bg: '#dff2fb', fill: INK });
  if (o.tags === 'c3') K.tag('‎+60°', 870, 1462, { size: 50, bg: '#ffd9c8', fill: INK });
  if (o.tags === 'c4') K.tag('‎+60°', 940, 760, { size: 50, bg: '#ffd9c8', fill: INK });
}

// ───────── מצלמה ─────────
const WIDE = [500, 1150, .9];
const SH = [...K.introShots([520, 1010, .95], [420, 1130, 1.18], [700, 1090]),
  [PT.sw, WIDE, [500, 1140, .92]],
  [AT.c2 - .2, [350, 880, 1.3], [350, 875, 1.36]],
  [AT.g2, [330, 1000, 1.6], [330, 1000, 1.64]],
  [AT.c3, [860, 1545, 1.42], [860, 1540, 1.47]],
  [AT.c4, [870, 1075, .92], [870, 1072, .94]],
  [AT.g3, [680, 1570, 1.8], [680, 1570, 1.85]],
  [AT.c5, [460, 1545, 1.42], [460, 1545, 1.47]],
  [AT.g4 - .3, WIDE, [500, 1145, .92]],
  [AT.g5 - .05, [300, 1080, 2.0], [300, 1080, 2.04]],
  [AT.c7 - 1.0, [300, 1060, 1.6], [300, 1060, 1.68]]];
K.shake(AT.g5 + .05, .5, 18);

// where the characters stand in each part (sitcom: cut, don't walk)
const SHELF = { c: [180, 1260, .46], g: [345, 1260, .46, -1] };
function cast(t) {
  if (t < AT.c3) return SHELF;
  if (t < AT.c4) return { c: [640, 1760, .46], g: [1080, 1760, .46, -1] };
  if (t < AT.c5) return { c: [600, 1760, .46], g: [745, 1760, .46, -1] };
  if (t < AT.g4 - .3) return { c: [260, 1760, .46], g: [640, 1760, .46, -1] };
  return SHELF;
}

function render(t) {
  push(); K.camera(t, SH);
  if (t < PT.sw) {
    kitchen(t);
    K.CUBE(270, 1560, 1.0, 1, t, { mood: 'explain', device: K.deviceOut(t), press: K.devicePress(t), look: t < AT.c1 ? [.7, -.5] : [.6, -.2] });
    const sc = seg(t, PT.open + .1, PT.open + .35);
    K.GUY(450, 1560, .9, -1, t, { mood: sc ? 'surprised' : t < AT.c1 ? 'proud' : 'neutral', look: sc ? [-.9, -.2] : [.6, -.3] });
    K.portalAt(700, 1090, t, 120);
  } else {
    const wi = t >= AT.g4 - .3, door = wi ? eo(seg(t, AT.g4 + .4, AT.g4 + 1.1)) : 0;
    inside(t, { hl: t >= AT.c3 && t < AT.c4 ? 'comp' : null, hFood: t >= AT.c2 && t < AT.c3 ? 1 : 0, hCond: (t >= AT.c4 && t < AT.c5) || (wi && t > AT.c6 + 1.5) ? 1 : 0,
      hComp: (t >= AT.c3 && t < AT.c4) || (wi && t > AT.c6 + 3.2) ? 1 : 0, hRoom: wi && t > AT.c6 ? 1 : 0, door, tags: t >= AT.c2 && t < AT.c3 ? 'c2' : t >= AT.c3 && t < AT.c4 ? 'c3' : t >= AT.c4 && t < AT.c5 ? 'c4' : null });
    if (wi) K.thermo(250, 1740, t > AT.c6 + 4.5 ? '27°' : '24°', t > AT.c6 + 4.5 ? .75 : .45, { s: .55 });
    const { c, g } = cast(t), panic = t >= AT.g5 - .1;
    K.CUBE(c[0], c[1], c[2], 1, t, { mood: t >= AT.c7 ? 'smug' : K.talking('CUBE', t) ? 'explain' : 'happy', device: 1, look: t >= AT.c7 ? [.9, -.1] : [.5, -.5] });
    K.GUY(g[0], g[1], g[2], g[3], t, { mood: panic && t < AT.c7 ? 'panic' : t >= AT.c7 ? 'calm' : K.talking('GUY', t) ? 'curious' : 'neutral', look: [.6, -.6] });
  }
  pop();
}
K.run(render, [
  { t: .3, type: 'hum', dur: 3.5, f: 55, v: .18 },
  { t: AT.c2 + .5, type: 'bubbles', dur: 4, rate: 6, v: .25 },
  { t: AT.c3 + .2, type: 'hum', dur: 3.6, f: 70, v: .45 },
  { t: AT.c4 + .3, type: 'hiss', dur: 3, v: .12 },
  { t: AT.c5 + 1.3, type: 'hiss', dur: 1.6, v: .3 },
  { t: AT.g4 + .4, type: 'creak', v: .5 },
  { t: AT.c6 + 4.5, type: 'ding', m: 81, v: .3 },
  { t: AT.g5, type: 'slam' },
]);
