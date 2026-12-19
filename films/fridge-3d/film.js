// איך עובד מקרר — תלת-ממד. המטבח, צלילה לתוך המקרר (הדמויות קטנות בין המוצרים), המדחס והסליל מאחור, והחזרה למטבח.
import { THREE, K, setup, lights, M, MP, glow, box, add, group, shadows, lathe, TEX, makeGuy, makeCube, animate, makePortal, portalUpdate, cam, shoot, bodyPts, walkPath, blendAngle, begin, go, camera, scene, pin } from './kit3d/kit3d.js';
const { clamp, lerp, seg, eo, eio, ei, hash, TAU } = K;

setup({ bg: '#e6ddd0' });
const LT = lights({ area: 3 });
await begin();
const { AT, PT } = K;

// ───────── materials ─────────
const glossyWhite = MP('#f3f5f7', { roughness: .2, clearcoat: .6 }), inner = M('#f6fafc', { roughness: .35 }), steel = M('#c9ced4', { metalness: .9, roughness: .28 });
const glass = MP('#dff2fb', { roughness: .05, transparent: true, opacity: .3, clearcoat: 1 });
const copper = c => M('#c27a4c', { metalness: .85, roughness: .32, emissive: c, emissiveIntensity: 0 });
const L = (bg, fg, text, w, h, extra, size) => TEX.label(bg, fg, text, w, h, extra, size);

// ───────── a fridge, buildable at any scale ─────────
const FW = .7, FH = 1.8, FD = .68;
function fridge(parent, { s = 1, door = true, pipes = false, lampI = 1.6 } = {}) {
  const F = group(parent); F.scale.setScalar(s);
  add(F, box(FW, .08, FD, .02), glossyWhite, 0, .1, 0);
  add(F, box(.04, FH - .08, FD, .015), glossyWhite, -FW / 2 + .02, FH / 2 + .04, 0);
  add(F, box(.04, FH - .08, FD, .015), glossyWhite, FW / 2 - .02, FH / 2 + .04, 0);
  add(F, box(FW, .05, FD, .02), glossyWhite, 0, FH - .01, 0);
  add(F, box(FW, FH - .1, .03, .01), inner, 0, FH / 2, -FD / 2 + .015);
  add(F, box(FW, .06, .06, .01), M('#2f3337', { roughness: .6 }), 0, .03, FD / 2 - .05);
  for (const sx of [-1, 1]) add(F, new THREE.CylinderGeometry(.018, .022, .03, 16), M('#222'), sx * .28, .015, FD / 2 - .08);
  // freezer: closed door on top, divider below it
  add(F, box(FW + .01, .5, .05, .02), glossyWhite, 0, FH - .27, FD / 2 + .02);
  add(F, box(.03, .26, .03, .012), steel, -FW / 2 + .08, FH - .3, FD / 2 + .065);
  add(F, box(FW - .04, .03, FD - .06, .01), inner, 0, FH - .53, 0);
  const lamp = new THREE.PointLight('#fff3d6', lampI * s * s, 1.4 * s, 2); lamp.position.set(0, FH - .62, .1); F.add(lamp);
  add(F, box(.18, .02, .04, .008), glow('#fff1c8', 2), 0, FH - .565, .05);
  for (const y of [1.0, .72, .46]) { add(F, box(FW - .08, .012, FD - .08, .004), glass, 0, y, 0); add(F, box(FW - .08, .018, .012, .004), M('#b8c4cc', { roughness: .3 }), 0, y, FD / 2 - .05); }
  for (const x of [-.16, .16]) { add(F, box(.3, .22, FD - .1, .015), MP('#e6f4fa', { transparent: true, opacity: .55, roughness: .15 }), x, .3, 0); add(F, box(.12, .025, .02, .008), steel, x, .38, FD / 2 - .04); }
  const food = foodIn(F);
  let doorPivot = null;
  if (door) {
    doorPivot = group(F, FW / 2, 0, FD / 2); const d = group(doorPivot, -FW / 2, 0, 0);
    add(d, box(FW, 1.22, .06, .02), glossyWhite, 0, .7, .03);
    add(d, box(FW - .05, 1.16, .012, .01), M('#8a939b', { roughness: .7 }), 0, .7, -.002);
    add(d, box(FW - .1, 1.1, .01, .01), inner, 0, .7, -.008);
    for (const [y, kind] of [[1.0, 'egg'], [.7, 'b1'], [.4, 'b2']]) {
      add(d, box(FW - .12, .09, .1, .01), MP('#e8f5fb', { transparent: true, opacity: .6, roughness: .1 }), 0, y, -.06);
      if (kind === 'egg') { for (let k = 0; k < 5; k++) add(d, new THREE.SphereGeometry(.02, 16, 12), M('#f1e4cc', { roughness: .65 }), -.2 + k * .1, y + .06, -.06, [0, 0, 0], [1, 1.3, 1]); }
      else { bottle(d, -.12, y - .04, -.06, kind === 'b1' ? '#f6a31c' : '#9fd6f2', .24, .032, '#2a62c9'); bottle(d, .1, y - .04, -.06, kind === 'b1' ? '#ffffff' : '#3e8f4a', .24, .032, '#d23b2c', kind === 'b2'); }
    }
    add(d, box(.03, .5, .03, .012), steel, -FW / 2 + .06, .9, .075);
  }
  const P = pipes ? pipesOn(F) : null;
  shadows(F);
  if (P) P.beads.castShadow = false;
  return { F, doorPivot, lamp, food, P, s };
}
function bottle(parent, x, y, z, liquid, h = .26, r = .035, capCol = '#2a62c9', glassy = true) { const g = group(parent, x, y, z);
  const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; let rr = r; if (u > .62) rr = r * (1 - (u - .62) / .38 * .62); if (u > .92) rr = r * .36; pts.push([rr, u * h]); }
  add(g, lathe(pts, 32), MP(liquid, { roughness: .08, clearcoat: 1, transparent: glassy, opacity: glassy ? .85 : 1 }));
  add(g, new THREE.CylinderGeometry(r * .4, r * .4, .02, 16), M(capCol, { roughness: .4 }), 0, h + .008, 0);
  add(g, new THREE.CylinderGeometry(r * 1.01, r * 1.01, h * .28, 32, 1, true), M('#ffffff', { roughness: .5 }), 0, h * .3, 0); return g; }
function foodIn(F) {
  const at = {};
  { const g = group(F, -.2, 1.006, .02);   // milk carton
    const tex = L('#fbfbf6', '#2468c4', 'חלב', 256, 512, (c, w, h) => { c.fillStyle = '#2f78d6'; c.fillRect(0, h * .62, w, h * .2); c.fillStyle = '#fff'; c.font = '800 70px Heebo'; c.textAlign = 'center'; c.fillText('3%', w / 2, h * .76);
      c.fillStyle = '#7fb4ea'; c.beginPath(); c.arc(w * .5, h * .25, 40, 0, TAU); c.fill(); }, .2);
    add(g, new THREE.BoxGeometry(.09, .2, .09), M('#ffffff', { map: tex, roughness: .6 }), 0, .1, 0);
    add(g, new THREE.CylinderGeometry(0, .066, .05, 4, 1), M('#f2f2ee', { roughness: .6 }), 0, .225, 0, [0, Math.PI / 4, 0]);
    add(g, new THREE.BoxGeometry(.09, .025, .006), M('#f2f2ee'), 0, .26, 0); add(g, new THREE.CylinderGeometry(.012, .012, .015, 16), M('#2f78d6'), .02, .24, .02, [.5, 0, 0]); at.milk = [-.2, 1.12, .02]; }
  { const g = group(F, -.06, 1.006, .03);  // jam jar
    add(g, new THREE.CylinderGeometry(.045, .045, .1, 32), MP('#8e1620', { roughness: .1, clearcoat: 1, transparent: true, opacity: .93 }), 0, .05, 0);
    add(g, new THREE.CylinderGeometry(.048, .048, .025, 32), M('#d23b2c', { roughness: .35 }), 0, .112, 0);
    add(g, new THREE.CylinderGeometry(.0462, .0462, .045, 32, 1, true), M('#fff', { map: L('#f7efe0', '#7a1a1a', 'ריבה', 256, 128, null, .4) }), 0, .05, 0); at.jam = [-.06, 1.07, .03]; }
  for (const [x, z, col, n] of [[.1, .08, '#e2457a', 'תות'], [.19, .05, '#f2b134', 'וניל']]) { const g = group(F, x, 1.006, z);
    add(g, new THREE.CylinderGeometry(.035, .028, .075, 24), M('#ffffff', { map: L('#ffffff', col, n, 256, 128, (c, w, h) => { c.fillStyle = col; c.fillRect(0, h * .75, w, h * .25); }, .35), roughness: .4 }), 0, .037, 0);
    add(g, new THREE.CylinderGeometry(.037, .037, .004, 24), M('#c9ccd1', { metalness: .9, roughness: .3 }), 0, .077, 0); }
  at.yog = [.14, 1.05, .07];
  { const sh = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(.16, 0), new THREE.Vector2(0, .08)]);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: .09, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2 });
    add(F, geo, M('#f3c23a', { roughness: .55, bumpMap: TEX.noise([1, 1], 50), bumpScale: 2 }), -.26, .726, -.05);
    for (let i = 0; i < 4; i++) add(F, new THREE.SphereGeometry(.008 + hash(i) * .006, 10, 8), M('#e0a924'), -.24 + i * .03, .74 + hash(i + 3) * .02, .045); }
  { const g = group(F, .08, .726, .05); add(g, box(.2, .025, .1, .006), M('#e3d7bd', { roughness: .9 }), 0, .012, 0);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) add(g, new THREE.SphereGeometry(.02, 20, 16), M(j ? '#f1e4cc' : '#e9d2b0', { roughness: .65 }), -.075 + i * .05, .04, -.025 + j * .05, [0, 0, 0], [1, 1.3, 1]); }
  for (const [x, z, col] of [[-.24, .06, '#c7262a'], [-.15, .1, '#d7362b'], [-.19, -.01, '#7cb63a']]) { const g = group(F, x, .466, z);
    add(g, new THREE.SphereGeometry(.04, 32, 24), MP(col, { roughness: .3, clearcoat: .6 }), 0, .036, 0, [0, 0, 0], [1, .9, 1]);
    add(g, new THREE.CylinderGeometry(.003, .004, .025, 8), M('#5a3a1f'), .002, .08, 0, [0, 0, .2]); }
  { const wb = bottle(F, 0, 0, 0, '#3a0a18', .3, .035, '#3a0a18', false); wb.rotation.z = Math.PI / 2; wb.position.set(.24, .505, .02); }
  { const g = group(F, -.16, .22, .05); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; add(g, new THREE.SphereGeometry(.05, 16, 12), M(i % 2 ? '#6fbf4a' : '#5aa83b', { roughness: .6 }), Math.cos(a) * .04, .06 + (i % 3) * .012, Math.sin(a) * .04, [0, 0, 0], [1, .7, 1]); } }
  for (let i = 0; i < 4; i++) add(F, new THREE.ConeGeometry(.016, .17, 16), M('#ee7d1f', { roughness: .5 }), .1 + i * .045, .3, .05 - i * .01, [0, 0, Math.PI - .25 + i * .1]);
  return at;
}

// ───────── the refrigerant loop: evaporator inside, compressor + condenser + valve at the back ─────────
// Each segment: points, tube radius, colour of the refrigerant at its start and end (cold blue → hot red → warm → cold).
const zig = (x0, x1, y0, y1, n, z) => { const p = []; for (let i = 0; i < n; i++) { const y = lerp(y0, y1, i / (n - 1)), a = i % 2 ? x1 : x0, b = i % 2 ? x0 : x1; p.push([a, y, z], [b, y, z]); } return p; };
const SEG = [
  { k: 'cap', r: .0035, c: ['#ffe2b0', '#5fc8ff'], p: [[-.32, .33, -.41], [-.24, .31, -.38], [-.2, .4, -.365], [-.2, .8, -.365], [-.2, 1.05, -.365], [-.22, 1.08, -.31], [-.27, 1.08, -.31]] },
  { k: 'evap', r: .0055, c: ['#5fc8ff', '#9fd4ff'], p: zig(-.27, .27, 1.08, 1.22, 5, -.31) },
  { k: 'suc', r: .0055, c: ['#9fd4ff', '#b9c4ff'], p: [[.27, 1.22, -.31], [.31, 1.21, -.36], [.33, 1.0, -.37], [.33, .45, -.38], [.3, .3, -.42], [.22, .22, -.47]] },
  { k: 'comp', r: 0, c: ['#b9c4ff', '#ff3a1f'], p: [[.22, .22, -.47], [.12, .2, -.5], [.02, .22, -.47]] },
  { k: 'dis', r: .0055, c: ['#ff3a1f', '#ff3a1f'], p: [[.02, .22, -.47], [-.03, .34, -.45], [.1, .44, -.42], [.26, .46, -.41]] },
  { k: 'cond', r: .0055, c: ['#ff3a1f', '#ffc98a'], p: zig(.26, -.26, .46, 1.6, 11, -.41) },
  { k: 'liq', r: .0045, c: ['#ffc98a', '#ffe2b0'], p: [[-.26, 1.6, -.41], [-.32, 1.55, -.41], [-.32, 1.0, -.41], [-.32, .5, -.41], [-.32, .33, -.41]] },
];
function pipesOn(F) {
  const P = { segs: [], mats: {} };
  let tot = 0;
  for (const s of SEG) {
    const curve = new THREE.CatmullRomCurve3(s.p.map(v => new THREE.Vector3(...v)), false, 'centripetal');
    const len = curve.getLength();
    const mat = s.k === 'cond' ? M('#24272b', { metalness: .5, roughness: .45, emissive: '#ff5a2a', emissiveIntensity: 0 })
      : s.k === 'evap' ? M('#d7e8f2', { metalness: .6, roughness: .25, emissive: '#5fc8ff', emissiveIntensity: 0 }) : copper('#ffb070');
    if (s.r > 0) add(F, new THREE.TubeGeometry(curve, Math.max(40, s.p.length * 24), s.r, 10, false), mat);
    P.segs.push({ ...s, curve, len, d0: tot, c0: new THREE.Color(s.c[0]), c1: new THREE.Color(s.c[1]) }); P.mats[s.k] = mat; tot += len;
  }
  P.total = tot;
  // condenser wires and frame
  for (let x = -.25; x <= .251; x += .036) add(F, new THREE.CylinderGeometry(.0018, .0018, 1.16, 6), P.mats.cond, x, 1.03, -.418);
  for (const y of [.44, 1.62]) add(F, box(.58, .02, .006, .002), P.mats.cond, 0, y, -.405);
  // compressor: black dome on rubber feet, with a grey terminal box and a sticker
  const comp = group(F, .12, .03, -.5); P.comp = comp;
  add(comp, box(.3, .015, .2, .004), M('#3a3d42', { metalness: .6, roughness: .5 }), 0, 0, 0);
  for (const [x, z] of [[-.1, -.06], [.1, -.06], [-.1, .06], [.1, .06]]) add(comp, new THREE.CylinderGeometry(.014, .016, .02, 12), M('#1a1a1a', { roughness: .9 }), x, .018, z);
  P.compMat = M('#1c1e21', { metalness: .55, roughness: .38, emissive: '#ff3a1f', emissiveIntensity: 0 });
  add(comp, lathe([[0, 0], [.095, 0], [.1, .02], [.1, .12], [.09, .16], [.06, .185], [0, .19]], 48), P.compMat, 0, .03, 0, [0, 0, 0], [1.25, 1, 1]);
  add(comp, box(.05, .06, .04, .006), M('#8b9096', { roughness: .5 }), -.12, .1, -.04);
  add(comp, new THREE.PlaneGeometry(.07, .035), M('#fff', { map: L('#f4f4f0', '#1b1422', 'R600a', 256, 128, null, .3) }), 0, .12, -.1, [0, Math.PI, 0]);
  // filter drier + valve on the liquid line
  P.valveMat = M('#c9a14a', { metalness: .8, roughness: .3, emissive: '#5fc8ff', emissiveIntensity: 0 });
  add(F, new THREE.CylinderGeometry(.012, .012, .09, 20), P.valveMat, -.32, .42, -.41);
  P.valve = [-.31, .33, -.4];
  // refrigerant beads
  const N = 120; P.N = N;
  P.beads = new THREE.InstancedMesh(new THREE.SphereGeometry(.0072, 12, 10), new THREE.MeshBasicMaterial({ toneMapped: false }), N); F.add(P.beads);
  for (let i = 0; i < N; i++) P.beads.setColorAt(i, new THREE.Color('#fff'));
  return P;
}
const _m = new THREE.Matrix4(), _c = new THREE.Color(), _p = new THREE.Vector3();
function flow(P, t, speed = .16) {
  for (let i = 0; i < P.N; i++) {
    const d = (((i / P.N) + t * speed / P.total) % 1) * P.total;
    let s = P.segs[0]; for (const x of P.segs) if (d >= x.d0) s = x;
    const u = clamp((d - s.d0) / s.len, 0, 1); s.curve.getPointAt(u, _p);
    const sc = s.k === 'comp' ? .001 : 1; _m.makeScale(sc, sc, sc).setPosition(_p); P.beads.setMatrixAt(i, _m);
    _c.copy(s.c0).lerp(s.c1, u); P.beads.setColorAt(i, _c);
  }
  P.beads.instanceMatrix.needsUpdate = true; P.beads.instanceColor.needsUpdate = true;
}

// soft glowing puffs (heat / cold, sweat), as sprites
const puffTex = TEX.label('rgba(0,0,0,0)', '#fff', '', 128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.clearRect(0, 0, w, h); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
puffTex.repeat.set(1, 1);
function puffs(parent, n, additive = true) { const a = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#ff8a3a', transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending })); s.visible = false; parent.add(s); a.push(s); } return a; }
function puffAlong(s, a, b, ph, size, col, alpha = .8) {
  s.visible = ph > 0 && ph < 1; if (!s.visible) return;
  const w = Math.sin(ph * 9 + a[0] * 7) * .12 * size;
  s.position.set(lerp(a[0], b[0], ph) + w, lerp(a[1], b[1], ph) + Math.sin(ph * 3) * size * .5, lerp(a[2], b[2], ph));
  s.scale.setScalar(size * (.6 + ph * .6)); s.material.color.set(col); s.material.opacity = alpha * Math.sin(ph * Math.PI);
}

// ───────── kitchen ─────────
const KIT = group(scene);
add(KIT, new THREE.PlaneGeometry(30, 30), M('#ffffff', { map: TEX.wood([9, 9]), roughness: .42 }), 0, 0, 0, [-Math.PI / 2, 0, 0]);
add(KIT, new THREE.PlaneGeometry(14, 5), M('#ece4d6', { roughness: .9 }), 0, 2.5, -1.2);
add(KIT, new THREE.PlaneGeometry(4.2, .9), M('#ffffff', { map: TEX.tiles([10, 2]), roughness: .15 }), -2.3, 1.38, -1.19);
add(KIT, box(14, .1, .03, .01), M('#f4f1ea'), 0, .05, -1.18);
{ const cab = group(KIT, -2.3, 0, -.88);
  for (let i = 0; i < 6; i++) { const x = -1.55 + i * .62;
    add(cab, box(.6, .78, .6, .02), M('#5f7f6f', { roughness: .5 }), x, .47, 0);
    add(cab, box(.54, .7, .02, .012), M('#6c8d7c', { roughness: .42 }), x, .48, .305);
    add(cab, new THREE.CylinderGeometry(.011, .011, .16, 12), steel, x + .19, .7, .33); }
  add(cab, box(3.8, .04, .66, .006), M('#d9d3c8', { roughness: .22 }), 0, .88, .02);
  add(cab, box(3.7, .08, .55, .01), M('#2a2421'), 0, .04, -.02);
  for (let i = 0; i < 6; i++) { const x = -1.55 + i * .62; add(cab, box(.6, .7, .35, .02), M('#6c8d7c', { roughness: .45 }), x, 2.0, -.12); add(cab, new THREE.CylinderGeometry(.011, .011, .12, 12), steel, x + .19, 1.72, .06); }
  const k = group(cab, 1.0, .9, .05); add(k, lathe([[0, 0], [.1, 0], [.1, .03], [.085, .2], [.04, .23], [0, .235]], 40), steel); add(k, new THREE.TorusGeometry(.07, .012, 8, 24, Math.PI), M('#222'), 0, .2, 0, [0, Math.PI / 2, 0]);
  const bowl = group(cab, .3, .9, .05); add(bowl, lathe([[0, 0], [.08, 0], [.15, .06], [.16, .08], [.155, .085], [.07, .015], [0, .015]], 40), M('#e9e2d5', { roughness: .3 }));
  for (const [x, z, c] of [[-.05, 0, '#f29c1f'], [.05, .03, '#f2a72a'], [0, -.05, '#c7262a'], [.03, .06, '#7cb63a']]) add(bowl, new THREE.SphereGeometry(.045, 24, 18), MP(c, { roughness: .4, clearcoat: .4 }), x, .07, z);
  const pot = group(cab, -1.5, .9, 0); add(pot, lathe([[0, 0], [.07, 0], [.09, .14], [0, .14]], 30), M('#b8643c', { roughness: .7 }));
  for (let i = 0; i < 9; i++) add(pot, new THREE.SphereGeometry(.05, 12, 10), M(i % 2 ? '#3f8a3a' : '#4f9a45', { roughness: .7 }), Math.cos(i) * .06, .2 + (i % 3) * .05, Math.sin(i) * .06, [0, 0, 0], [.6, 1.4, .6]);
}
{ const win = group(KIT, -1.6, 2.25, -1.19); add(win, new THREE.PlaneGeometry(.9, .8), glow('#fff6e2', .7)); add(win, box(.96, .04, .04, .01), M('#ffffff'), 0, -.42, .02); add(win, box(.04, .8, .03, .01), M('#ffffff'), 0, 0, .02); }
// wall thermometer (for the return)
const thermo = group(KIT, -.75, 1.5, -1.18);
add(thermo, box(.12, .38, .025, .02), M('#f6f6f2', { roughness: .4 }), 0, 0, 0);
add(thermo, new THREE.CylinderGeometry(.008, .008, .26, 12), MP('#ffffff', { transparent: true, opacity: .5 }), 0, .0, .016);
const merc = add(thermo, new THREE.CylinderGeometry(.006, .006, 1, 10), M('#e0262a', { emissive: '#7a0000', emissiveIntensity: .3 }), 0, 0, .017);
add(thermo, new THREE.SphereGeometry(.016, 16, 12), M('#e0262a'), 0, -.13, .017);
const tFace = [24, 25, 26, 27].map(v => L('#f6f6f2', '#1b1422', `${v}°`, 256, 128, null, .6));
const thermoLabel = add(thermo, new THREE.PlaneGeometry(.11, .055), M('#fff', { map: tFace[0] }), 0, .155, .014);
const KF = fridge(KIT, { s: 1, door: true });
KF.F.position.set(.47, 0, -.78); KF.F.scale.setScalar(1.08);   // a real fridge-freezer: 1.94 m, taller than the guy (1.76 m)

// ───────── inside world: the same fridge, eight times bigger ─────────
const IX = 60, S8 = 8;
const IN = group(scene, IX, 0, 0);
add(IN, new THREE.PlaneGeometry(80, 80), M('#ffffff', { map: TEX.wood([12, 12]), roughness: .5 }), 0, 0, 0, [-Math.PI / 2, 0, 0]);
add(IN, new THREE.PlaneGeometry(80, 30), M('#cfc6b8', { roughness: .9 }), 0, 15, -14);
add(IN, new THREE.PlaneGeometry(80, 30), M('#ddd4c4', { roughness: .9 }), 0, 15, 5.5, [0, Math.PI, 0]);
const BF = fridge(IN, { s: S8, door: false, pipes: true, lampI: 1.2 });
const inLight = new THREE.PointLight('#e9f4ff', 60, 30, 1.6); IN.add(inLight);
const P = BF.P;
const heat = puffs(IN, 40);
const wIN = p => { const v = new THREE.Vector3(...p); BF.F.localToWorld(v); return v.toArray(); };

// ───────── characters, portal ─────────
const G = makeGuy(), C = makeCube(); scene.add(G.root, C.root);
const POR = makePortal(); scene.add(POR.g);
const sweat = puffs(scene, 6, false);

// ───────── shots ─────────
const V = (p, at, fov = 36) => ({ p, at, fov });
const portalPos = [.47, 1.2, -.38];
const both = () => [...bodyPts(G), ...bodyPts(C)];
const FR = [[.09, 0, -.42], [.85, 0, -.42], [.09, 1.95, -.42], [.85, 1.95, -.42]];
const doorTip = t => KF.doorPivot.rotation.y > .3 ? [[1.13, 1.33, .28], [1.13, .1, .28]] : [];
const SHOTS = [
  [0, { fit: t => [...both(), ...FR, ...doorTip(t)], dir: [0, .07], fov: 34 }],
  [AT.c1 - .15, { fit: both, dir: [-.12, .05], fov: 34 }],
  [PT.open - .5, { fit: () => [...both(), [.15, 1.4, -.4], [.75, .8, -.4]], dir: [.08, .05], fov: 34, push: [1, 1.12] }],
  [PT.rush, V([.42, 1.14, 2.6], [.45, 1.12, -.4]), V([.45, 1.12, -.2], [.45, 1.12, -1.2]), 'in3'],
  // inside: on the top shelf, the evaporator behind them
  [PT.sw, { fit: () => [...both(), [IX - 2, 9.8, -2.4], [IX + 2, 9.8, -2.4]], dir: [0, .03], fov: 38 }],
  [AT.g2 - .1, { fit: both, dir: [-.18, .03], fov: 36 }],
  // the back: compressor, condenser, valve
  [AT.c3 - .05, { fit: () => [...both(), [IX + .1, 0, -4.8], [IX + 1.9, 1.9, -4.8]], dir: [Math.PI + .35, .08], fov: 38 }],
  [AT.c4 - .1, { fit: () => [...both(), [IX - 2.1, 7.2, -3.3], [IX + 2.1, 7.2, -3.3]], dir: [Math.PI + .12, -.12], dir2: [Math.PI + .05, -.06], fov: 44 }],
  [AT.g3 - .1, { fit: both, dir: [Math.PI + .2, .05], fov: 36 }],
  [AT.c5 - .1, { fit: () => [...both(), [IX - 2.6, 3.9, -3.3], [IX - 2.6, 2.4, -3.3]], dir: [Math.PI - .25, .05], fov: 38 }],
  // back in the kitchen
  [AT.g4 - .3, { fit: t => [...both(), ...FR, ...doorTip(t)], dir: [0, .07], fov: 34 }],
  [AT.c6 + 2.2, { fit: t => [...both(), ...FR, ...doorTip(t), [-.8, 1.8, -1.18]], dir: [.1, .06], fov: 34 }],
  [AT.g5 - .1, { fit: () => [...bodyPts(G, { up: .35 }), ...bodyPts(C)], dir: [0, .04], fov: 34, push: [1, 1] }],
  [AT.c7 - .4, { fit: both, dir: [-.12, .05], fov: 34 }],
];
const inside = t => t >= PT.sw && t < AT.g4 - .3;

// ───────── per-frame ─────────
const HOT = '#ff7a2a', COLD = '#7fd2ff';
const _hp = new THREE.Vector3();
function render(t) {
  const inn = inside(t);
  KIT.visible = !inn; IN.visible = inn;
  scene.background.set(inn ? '#2e3338' : '#e6ddd0');
  scene.environmentIntensity = inn ? .35 : .55;
  LT.key.position.set(...(inn ? [IX - 8, 18, 10] : [-3, 4.5, 3.5])); LT.key.target.position.set(inn ? IX : 0, inn ? 4 : .5, 0);
  LT.key.intensity = inn ? 1.6 : 2.4; LT.hemi.intensity = inn ? .35 : .55;
  const sc = LT.key.shadow.camera, A = inn ? 14 : 3; Object.assign(sc, { left: -A, right: A, top: A, bottom: -A, far: inn ? 60 : 30 }); sc.updateProjectionMatrix();

  if (!inn) {
    const back = t >= AT.g4 - .3;
    // door: opens on g1 and stays open through the portal; opened again on g4, slammed on g5
    const open1 = eo(seg(t, AT.g1 + 1.5, AT.g1 + 2.3));
    const open2 = eo(seg(t, AT.g4 + .45, AT.g4 + 1.15)) * (1 - ei(seg(t, AT.g5 - .05, AT.g5 + .15)));
    const op = back ? open2 : open1;
    KF.doorPivot.rotation.y = op * 1.85; KF.lamp.intensity = op * 1.6;
    // guy: walks in, reaches for the handle, then turns to the cube
    const gw = back ? walkPath(t, [[AT.g4 - .6, [-.75, .35]], [AT.g4 + .5, [-.2, .05]]]) : walkPath(t, [[0, [-1.55, .45]], [1.7, [-.22, 0]]]);
    G.root.position.set(gw.x, 0, gw.z);
    const gFace = t < AT.g1 + 2.6 || (back && t < AT.g4 + 1.3) ? .45 : K.talking('CUBE', t) ? -.55 : .1;
    G.root.rotation.y = blendAngle(gFace, gw.heading, gw.moving ? clamp(gw.walk * 1.5, 0, 1) : 0);
    const reach = back ? seg(t, AT.g4 + .1, AT.g4 + .45) * (1 - seg(t, AT.g4 + 1.2, AT.g4 + 1.5)) : seg(t, AT.g1 + 1.1, AT.g1 + 1.5) * (1 - seg(t, AT.g1 + 2.5, AT.g1 + 2.9));
    const panic = back && t >= AT.g5 - .1 && t < AT.c7 + .5;
    animate(G, t, { mood: panic ? 'panic' : back && t >= AT.c7 ? 'calm' : !back && t < AT.c1 ? 'proud' : t >= AT.c1 && t < PT.open ? 'surprised' : K.talking('GUY', t) ? 'curious' : 'neutral',
      walk: gw.walk, dist: gw.dist, reach, panic, look: K.talking('CUBE', t) ? [-.6, -.3] : [.3, 0] });
    // cube: walks in, then presses the remote to open the portal
    const cw = walkPath(t, [[.3, [-1.5, .75]], [2.0, [-.82, .42]]], .5);
    C.root.position.set(cw.x, 0, cw.z); C.root.rotation.y = blendAngle(K.talking('GUY', t) ? .55 : .2, cw.heading, cw.moving ? clamp(cw.walk * 1.5, 0, 1) : 0);
    animate(C, t, { mood: back ? (t >= AT.c7 ? 'smug' : 'explain') : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: back ? 0 : K.deviceOut(t), press: K.devicePress(t), walk: cw.walk, dist: cw.dist, look: [.6, .3] });
    portalUpdate(POR, t, portalPos, .26);
    // the room warms: thermometer column and number
    const warm = back ? seg(t, AT.c6 + .5, AT.c6 + 5.5) : 0;
    merc.scale.y = .1 + .1 * warm; merc.position.y = -.12 + merc.scale.y / 2;
    thermoLabel.material.map = tFace[Math.min(3, Math.floor(warm * 3.999))];
    // sweat drops
    G.head.getWorldPosition(_hp);
    sweat.forEach((s, i) => { if (!panic) { s.visible = false; return; } const ph = ((t - AT.g5) * .9 + i / 6) % 1;
      puffAlong(s, [_hp.x + (i % 2 ? .17 : -.17), _hp.y + .05, _hp.z + .1], [_hp.x + (i % 2 ? .2 : -.2), _hp.y - .35, _hp.z + .1], ph, .05, '#9fdcff', .9); });
  } else {
    POR.g.visible = false; sweat.forEach(s => s.visible = false);
    const front = t < AT.c3 - .05;
    const drop = 1 - eo(seg(t, PT.sw, PT.sw + .6));
    if (front) {
      G.root.position.set(IX + .7, 8.05 + drop * 1.2, 1.5); C.root.position.set(IX - .35, 8.05 + drop * 1.4, 1.7);
      G.root.rotation.y = K.talking('CUBE', t) ? -.4 : .1; C.root.rotation.y = .35;
    } else {
      const atValve = t >= AT.g3 - .1;
      G.root.position.set(IX + (atValve ? -1.0 : -1.0), 0, -5.0); C.root.position.set(IX + (atValve ? -2.0 : -.15), 0, -5.6);
      G.root.rotation.y = Math.PI + (K.talking('CUBE', t) ? .45 : -.1); C.root.rotation.y = Math.PI - .3;
    }
    animate(G, t, { mood: K.talking('GUY', t) ? 'curious' : 'neutral', look: front ? [-.4, .3] : [.4, .3] });
    animate(C, t, { mood: K.talking('CUBE', t) ? 'explain' : 'happy', device: 0, look: [.4, .2] });
    flow(P, t);
    const hi = (a, b) => .9 * Math.min(seg(t, a, a + .4), 1 - seg(t, b - .3, b));
    P.mats.evap.emissiveIntensity = hi(AT.c2, AT.c3);
    P.compMat.emissiveIntensity = hi(AT.c3, AT.c4) * .06;
    P.mats.cond.emissiveIntensity = hi(AT.c4, AT.g3) * .45;
    P.valveMat.emissiveIntensity = hi(AT.c5, AT.c5 + 4);
    P.comp.position.x = .12 + (t >= AT.c3 && t < AT.c4 ? Math.sin(t * 90) * .0015 : 0);
    inLight.position.set(front ? 0 : -1, front ? 10 : 4, front ? 6 : -9);
    // heat: from the food into the evaporator (c2), out of the condenser into the room (c4); cold puff at the valve (c5)
    heat.forEach((s, i) => {
      if (t >= AT.c2 + .6 && t < AT.c3) { const src = [BF.food.milk, BF.food.jam, BF.food.yog][i % 3], ph = ((t - AT.c2) * .45 + i / 40 * 3) % 1;
        const dst = [lerp(-.25, .25, hash(i)), lerp(1.09, 1.21, hash(i + 9)), -.3];
        puffAlong(s, wIN([src[0] + (hash(i + 2) - .5) * .05, src[1], src[2] + .04]), wIN(dst), ph, .55, HOT, .55); }
      else if (t >= AT.c4 + .4 && t < AT.g3 + .5) { const ph = ((t - AT.c4) * .35 + i / 40 * 4) % 1, x = lerp(-.25, .25, hash(i)), y = lerp(.5, 1.0, hash(i + 5));
        puffAlong(s, wIN([x, y, -.43]), wIN([x * 1.4, y + .35, -.75]), ph, .9, HOT, .5); }
      else if (t >= AT.c5 + .8 && t < AT.c5 + 5) { const ph = ((t - AT.c5) * .6 + i / 40 * 2) % 1, v = wIN(P.valve);
        puffAlong(s, v, [v[0] + (hash(i) - .5) * 1.2, v[1] + (hash(i + 4) - .3) * 1.0, v[2] - .5 - hash(i + 7)], ph, .35, COLD, .7); }
      else s.visible = false;
    });
  }
}
// labels on the overlay
function labels(t) {
  if (!inside(t)) { if (t >= AT.c6 + .5 && t < AT.g5 - .2) pin('‎' + (24 + Math.min(3, Math.floor(seg(t, AT.c6 + .5, AT.c6 + 5.5) * 3.999))) + '°', [-.75, 1.78, -1.15], { bg: '#ffd9c8' }); return; }
  if (t >= AT.c2 + .4 && t < AT.g2 - .1) { pin('מאייד', wIN([0, 1.25, -.3]), { dy: -40 }); pin('‎−20°', wIN([.18, 1.12, -.3]), { bg: '#dff2fb', dy: 30 }); }
  if (t >= AT.c3 + .3 && t < AT.c4 - .2) { pin('מדחס', wIN([.12, .26, -.5]), { dy: -120 }); if (t > AT.c3 + 3.4) pin('‎+60°', wIN([0, .4, -.45]), { bg: '#ffd9c8', dy: -20 }); }
  if (t >= AT.c4 + .3 && t < AT.g3) pin('מעבה', wIN([0, .9, -.42]));
  if (t >= AT.c5 + .3 && t < AT.c5 + 5) pin('שסתום', wIN([-.32, .42, -.41]), { dy: -90 });
}
const EV = [
  { t: AT.c2 + .5, type: 'bubbles', dur: 4, rate: 6, v: .25 },
  { t: AT.c3 + 1.2, type: 'hum', dur: 4.5, f: 70, v: .45 },
  { t: AT.c4 + .3, type: 'hiss', dur: 3, v: .12 },
  { t: AT.c5 + 1.3, type: 'hiss', dur: 1.6, v: .3 },
  { t: AT.g1 + 1.5, type: 'creak', v: .4 },
  { t: AT.g4 + .45, type: 'creak', v: .5 },
  { t: AT.c6 + 4.5, type: 'ding', m: 81, v: .3 },
  { t: AT.g5, type: 'slam' },
];
go(t => { render(t); shoot(t, SHOTS);
  const j = seg(t, AT.g5 - .05, AT.g5 + .45); if (j > 0 && j < 1) { const a = (1 - j) * .025; camera.position.x += Math.sin(t * 70) * a; camera.position.y += Math.cos(t * 83) * a; }
  labels(t); }, EV, () => [G, C]);
