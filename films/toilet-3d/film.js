// אסלה — תלת-ממד. חדר רחצה בפרופורציות אמיתיות, ואז חתך של האסלה בגודל פי ארבעה: המיכל, המצוף, פקק הגומי והסיפון, עם המים זורמים.
import { THREE, K, setup, lights, M, MP, glow, box, add, group, shadows, lathe, TEX, makeGuy, makeCube, animate, makePortal, portalUpdate, shoot, bodyPts, walkPath, blendAngle, begin, go, camera, scene, pin, canvasTex } from './kit3d/kit3d.js';
const { clamp, lerp, seg, eo, eio, ei, hash, TAU } = K;

setup({ bg: '#e9e4dc' });
const LT = lights({ area: 3, key: [-2.2, 4.2, 3.2] });
await begin();
const { AT, END, PT } = K;
const PRESS = AT.c3 - .3, SP0 = END.c3 - .5, BRK = AT.c5 + .35, REF0 = AT.c5 + 1.6, DRY0 = END.g4 + .15, GAS0 = AT.c6 + .3, BACK = AT.c7 - .6;
const FLUSH2 = AT.c7 + 1.6;   // the guy flushes at the end

// ───────── materials (the cutaway ones are clipped at z > 0 so we see inside) ─────────
const CLIP = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)];
const cut = (m, clip) => { if (clip) { m.clippingPlanes = CLIP; m.clipShadows = true; m.side = THREE.DoubleSide; } return m; };
const ceramic = clip => cut(MP('#fbfbf9', { roughness: .12, clearcoat: 1, clearcoatRoughness: .08 }), clip);
const chrome = clip => cut(M('#e4e8ec', { metalness: 1, roughness: .12 }), clip);
const waterM = clip => cut(MP(clip ? '#1f86d6' : '#3f9fe0', { transparent: true, opacity: clip ? .78 : .62, roughness: .04, clearcoat: 1, depthWrite: false }), clip);

// ───────── the toilet (close-coupled), in metres; x runs from the bowl's front (−) to the tank (+), z = 0 is its middle ─────────
const BX = -.12, EL = 1.25;                                    // bowl centre, elongation along x
const BOWL = [[.035, .13], [.06, .18], [.1, .24], [.14, .3], [.163, .36], [.17, .395]];
const rAt = y => { if (y <= BOWL[0][1]) return BOWL[0][0]; for (let i = 1; i < BOWL.length; i++) if (y <= BOWL[i][1]) { const [r0, y0] = BOWL[i - 1], [r1, y1] = BOWL[i]; return lerp(r0, r1, (y - y0) / (y1 - y0)); } return BOWL.at(-1)[0]; };
const TRAP = [[BX, .135], [BX + .02, .09], [BX + .08, .07], [BX + .15, .1], [BX + .19, .17], [BX + .22, .225], [BX + .25, .235], [BX + .28, .22], [BX + .3, .16], [BX + .31, .08], [BX + .31, 0], [BX + .31, -.12]].map(([x, y]) => new THREE.Vector3(x, y, 0));
const trapCurve = new THREE.CatmullRomCurve3(TRAP, false, 'centripetal');
const TS = []; for (let i = 0; i <= 400; i++) { const u = i / 400; TS.push([u, trapCurve.getPointAt(u).y]); }
const uC = TS.reduce((a, b) => b[1] > a[1] ? b : a)[0];         // the crest of the siphon
const LC = Math.max(...TS.map(s => s[1])) - .022;                // standing water level = just under the crest's inside top
// part of the trap that holds water at bowl level L: the run around the lowest point, before the crest
function pool(L) { const lo = TS.filter(s => s[0] <= uC).reduce((a, b) => b[1] < a[1] ? b : a); if (L < lo[1] - .02) return null;
  let a = lo[0], b = lo[0]; for (const [u, y] of TS) { if (u > lo[0] || y > L + .02) continue; a = Math.min(a, u); }
  for (const [u, y] of TS) if (u >= lo[0] && u <= uC && y <= L + .02) b = Math.max(b, u); else if (u > lo[0] && u <= uC && y > L + .02) break;
  let a2 = lo[0]; for (let i = TS.findIndex(s => s[0] >= lo[0]); i >= 0; i--) { if (TS[i][1] > L + .02) break; a2 = TS[i][0]; } return [a2, b]; }

function toilet(parent, { s = 1, clip = false } = {}) {
  const T = { G: group(parent) }; T.G.scale.setScalar(s);
  const cer = ceramic(clip), chr = chrome(clip);
  // bowl: inner surface, outer surface, rim
  const bowl = group(T.G, BX, 0, 0); bowl.scale.set(EL, 1, 1); T.bowl = bowl;
  add(bowl, lathe(BOWL, 64), cer);
  add(bowl, lathe([[.12, 0], [.14, .015], [.13, .07], [.14, .17], [.18, .28], [.2, .36], [.205, .395], [.2, .405], [.17, .405], [.168, .395]], 64), cer);
  // pedestal housing the trap, and the rear deck the tank sits on
  add(T.G, box(.4, .27, .23, .05, 4), cer, .1, .135, 0);
  add(T.G, box(.34, .14, .32, .04, 4), cer, .17, .35, 0);
  // the trapway (a ceramic channel) and the floor flange
  add(T.G, new THREE.TubeGeometry(trapCurve, 120, .03, 20, false), cut(MP('#eef0f2', { roughness: .2, clearcoat: .6 }), clip));
  add(T.G, new THREE.CylinderGeometry(.075, .075, .012, 32), cut(M('#3a3530', { roughness: .8 }), clip), BX + .31, .004, 0);
  // seat and lid (lid raised against the tank)
  const seat = add(T.G, new THREE.TorusGeometry(.15, .022, 16, 64), cut(MP('#ffffff', { roughness: .25, clearcoat: .5 }), clip), BX, .418, 0, [Math.PI / 2, 0, 0], [EL * 1.03, 1.08, .7]);
  const lidP = group(T.G, BX + .2, .43, 0); lidP.rotation.z = -1.42;
  add(lidP, box(.4, .022, .36, .011, 4), cut(MP('#ffffff', { roughness: .25, clearcoat: .5 }), clip), -.2, .012, 0);
  add(T.G, box(.03, .03, .26, .01), chr, BX + .2, .425, 0);
  // tank: hollow, so the cutaway shows its insides; lid and dual-flush button on top
  const tk = group(T.G, .19, 0, 0); T.tank = tk;
  add(tk, box(.2, .012, .42, .006), cer, 0, .43, 0);
  add(tk, box(.012, .38, .42, .006), cer, -.094, .62, 0); add(tk, box(.012, .38, .42, .006), cer, .094, .62, 0);
  add(tk, box(.2, .38, .012, .006), cer, 0, .62, -.204); add(tk, box(.2, .38, .012, .006), cer, 0, .62, .204);
  add(tk, box(.21, .03, .43, .012, 4), cer, 0, .826, 0);
  T.btn = group(tk, 0, .842, 0); add(T.btn, new THREE.CylinderGeometry(.03, .03, .01, 40), chr); add(T.btn, box(.003, .012, .055, .001), M('#9aa3ab', { metalness: .8, roughness: .3 }), 0, .001, 0);
  // inside the tank: water, flush valve with overflow tube and rubber flapper, fill valve with float
  T.tankWater = add(tk, new THREE.BoxGeometry(.174, 1, .394), waterM(clip), 0, .55, 0); T.tankWater.castShadow = false;
  add(tk, new THREE.CylinderGeometry(.04, .04, .02, 40), cut(M('#e8e3d6', { roughness: .5 }), clip), 0, .445, 0);
  add(tk, new THREE.CylinderGeometry(.012, .012, .24, 24, 1, true), cut(M('#e8e3d6', { roughness: .5 }), clip), .05, .56, 0);
  T.flapP = group(tk, .036, .458, 0); T.flap = add(T.flapP, new THREE.CylinderGeometry(.036, .03, .014, 40), cut(M('#b8292c', { roughness: .6 }), clip), -.036, 0, 0);
  T.rod = add(tk, new THREE.CylinderGeometry(.004, .004, 1, 8), chr, 0, .64, 0);
  add(tk, new THREE.CylinderGeometry(.012, .012, .3, 24), cut(M('#8a96a2', { roughness: .4 }), clip), -.045, .59, -.14);
  add(tk, box(.05, .04, .05, .01), cut(M('#6f7c88', { roughness: .4 }), clip), -.045, .755, -.14);
  T.float = add(tk, new THREE.CylinderGeometry(.03, .03, .07, 32), cut(M('#f2f2ee', { roughness: .4 }), clip), -.045, .55, -.14);
  add(tk, new THREE.CylinderGeometry(.006, .006, .25, 12), chr, -.045, .3, -.14);           // supply pipe
  add(tk, new THREE.CylinderGeometry(.006, .006, .14, 12), chr, .02, .175, -.14, [0, 0, Math.PI / 2]);
  add(tk, new THREE.CylinderGeometry(.016, .016, .03, 20), chr, .09, .175, -.14, [0, 0, Math.PI / 2]);   // stop valve at the wall
  // water in the bowl and the trap (rebuilt when levels change)
  T.wm = waterM(clip); T.clip = clip;
  T.bowlWater = add(bowl, new THREE.BufferGeometry(), T.wm); T.bowlWater.castShadow = false;
  T.trapWater = add(T.G, new THREE.BufferGeometry(), T.wm); T.trapWater.castShadow = false;
  T.swirl = add(bowl, new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ map: swirlTex, transparent: true, opacity: 0, depthWrite: false }), 0, LC + .002, 0, [-Math.PI / 2, 0, 0]);
  shadows(T.G); T.bowlWater.castShadow = T.trapWater.castShadow = T.tankWater.castShadow = false;
  T.key = {};
  return T;
}
const swirlTex = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.translate(w / 2, h / 2); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineCap = 'round';
  for (let k = 0; k < 6; k++) { g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, a = k * TAU / 6 + u * 4, r = 120 * (1 - u * .85); const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } });
function setWater(T, { L, range, tank, flap, press = 0 }) {
  const k = `${L.toFixed(3)}|${range ? range.map(v => v.toFixed(3)) : '-'}`;
  if (k !== T.key.w) { T.key.w = k;
    T.bowlWater.geometry.dispose();
    if (L > BOWL[0][1] + .003) { const pts = [[0, BOWL[0][1]]]; for (let i = 0; i <= 10; i++) { const y = lerp(BOWL[0][1], L, i / 10); pts.push([rAt(y) * .985, y]); } pts.push([0, L]); T.bowlWater.geometry = lathe(pts, 48); }
    else T.bowlWater.geometry = new THREE.BufferGeometry();
    T.trapWater.geometry.dispose();
    if (range && range[1] - range[0] > .004) { const P = []; for (let i = 0; i <= 40; i++) P.push(trapCurve.getPointAt(lerp(range[0], range[1], i / 40)));
      T.trapWater.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 80, .026, 14, false); }
    else T.trapWater.geometry = new THREE.BufferGeometry(); }
  const top = .44 + .24 * tank; T.tankWater.scale.y = Math.max(.002, top - .437); T.tankWater.position.y = .437 + T.tankWater.scale.y / 2;
  T.float.position.y = Math.max(.48, top - .03);
  T.flapP.rotation.z = flap * 1.2; T.rod.scale.y = .38 - .02 + flap * 0; T.rod.position.y = .46 + .19 + flap * .02;
  T.btn.position.y = .842 - press * .006;
}

// ───────── bathroom (real size) ─────────
const BATH = group(scene);
add(BATH, new THREE.PlaneGeometry(30, 30), M('#ffffff', { map: TEX.tiles([30, 30], [214, 211, 204], '#a9a59c', 2), roughness: .3 }), 0, 0, 0, [-Math.PI / 2, 0, 0]);
const subway = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#cfd3d4'; g.fillRect(0, 0, w, h); const tw = w / 4, th = h / 8;
  for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { const x = i * tw + (j % 2) * tw / 2, v = 246 + (hash(i * 9 + j) - .5) * 8; const gr = g.createLinearGradient(0, j * th, 0, j * th + th); gr.addColorStop(0, `rgb(${v},${v},${v - 2})`); gr.addColorStop(1, `rgb(${v - 10},${v - 10},${v - 12})`); g.fillStyle = gr; g.fillRect(x + 3, j * th + 3, tw - 6, th - 6); } }, [14, 4]);
add(BATH, new THREE.PlaneGeometry(10, 1.2), M('#ffffff', { map: subway, roughness: .12 }), 0, .6, -1.2);
add(BATH, new THREE.PlaneGeometry(10, 2.6), M('#b9c6b3', { roughness: .92 }), 0, 2.5, -1.2);
add(BATH, box(10, .03, .03, .01), M('#eeeeea', { roughness: .3 }), 0, 1.2, -1.19);
add(BATH, new THREE.PlaneGeometry(4, 1.2), M('#ffffff', { map: subway, roughness: .12 }), -1.9, .6, .8, [0, Math.PI / 2, 0]);
add(BATH, new THREE.PlaneGeometry(4, 2.6), M('#b9c6b3', { roughness: .92 }), -1.9, 2.5, .8, [0, Math.PI / 2, 0]);
// vanity: oak cabinet, white basin, chrome tap, mirror and a lamp
{ const v = group(BATH, -1.2, 0, -.95);
  add(v, box(.7, .78, .46, .02), M('#ffffff', { map: TEX.wood([1, 1], [168, 122, 80]), roughness: .5 }), 0, .43, 0);
  add(v, box(.74, .05, .5, .01), MP('#f3f1ec', { roughness: .15, clearcoat: .6 }), 0, .845, 0);
  add(v, box(.003, .6, .003, .001), M('#5a4330'), 0, .45, .232);
  for (const x of [-.06, .06]) add(v, box(.012, .12, .02, .005), chrome(false), x, .62, .245);
  add(v, lathe([[0, .0], [.16, .0], [.2, .1], [.21, .14], [.19, .14], [.15, .03], [0, .03]], 48), MP('#ffffff', { roughness: .1, clearcoat: 1 }), 0, .87, .03, [0, 0, 0], [1.2, 1, 1]);
  const tap = group(v, 0, .87, -.17); add(tap, new THREE.CylinderGeometry(.018, .022, .2, 24), chrome(false), 0, .1, 0); add(tap, new THREE.TorusGeometry(.07, .014, 12, 32, Math.PI * .5), chrome(false), 0, .2, .07, [0, Math.PI / 2, 0]);
  add(v, box(.6, .8, .02, .01), M('#dfe7ec', { metalness: 1, roughness: .04 }), 0, 1.55, -.22); add(v, box(.64, .84, .015, .01), M('#2a2a2a'), 0, 1.55, -.232);
  add(v, box(.4, .04, .05, .02), glow('#fff4dc', 2.2), 0, 2.0, -.19);
  const cup = group(v, .25, .87, -.1); add(cup, new THREE.CylinderGeometry(.03, .026, .1, 24), MP('#9fd0c8', { roughness: .2, transparent: true, opacity: .85 }), 0, .05, 0);
  add(cup, new THREE.CylinderGeometry(.005, .005, .18, 8), M('#e8584f'), .008, .12, 0, [.15, 0, .1]);
  const soap = group(v, -.26, .87, -.1); add(soap, lathe([[0, 0], [.035, 0], [.037, .1], [.02, .13], [0, .13]], 24), MP('#f2c46c', { roughness: .2, transparent: true, opacity: .9 })); add(soap, new THREE.CylinderGeometry(.008, .008, .05, 10), chrome(false), 0, .15, 0);
  shadows(v); }
// towel on a bar, paper holder, a plant, a bath mat
{ const tw = group(BATH, 1.0, 1.15, -1.17); add(tw, new THREE.CylinderGeometry(.01, .01, .6, 12), chrome(false), 0, 0, .05, [0, 0, Math.PI / 2]);
  const towel = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#e7d3b8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c89f73'; g.fillRect(0, h * .72, w, 18); g.fillRect(0, h * .8, w, 6); for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * .06})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
  add(tw, box(.45, .62, .035, .015), M('#ffffff', { map: towel, roughness: .95, bumpMap: TEX.noise([2, 2], 60), bumpScale: 3 }), 0, -.3, .07); shadows(tw); }
{ const ph = group(BATH, .52, .68, -1.18); add(ph, new THREE.CylinderGeometry(.006, .006, .14, 10), chrome(false), 0, 0, .07, [Math.PI / 2, 0, 0]);
  add(ph, new THREE.CylinderGeometry(.055, .055, .1, 32), M('#fbfbf8', { roughness: .9 }), 0, -.02, .1, [0, 0, Math.PI / 2]); shadows(ph); }
{ const pl = group(BATH, 1.25, 0, -.95); add(pl, lathe([[0, 0], [.11, 0], [.14, .26], [0, .26]], 32), M('#c9c4bb', { roughness: .8 }));
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .02 + hash(i) * .08; add(pl, new THREE.SphereGeometry(.07, 12, 10), M(i % 3 ? '#4d8f45' : '#3d7a3a', { roughness: .7 }), Math.cos(a) * r, .38 + hash(i + 7) * .35, Math.sin(a) * r, [hash(i) - .5, a, 0], [.45, 1.6, .25]); } shadows(pl); }
add(BATH, box(.6, .012, .45, .01), M('#9fb7c2', { roughness: 1, bumpMap: TEX.noise([4, 4], 70), bumpScale: 4 }), 0, .006, -.15);
const TB = toilet(BATH, { s: 1, clip: false }); TB.G.position.set(0, 0, -.85); TB.G.rotation.y = Math.PI / 2;

// ───────── the cutaway, four times bigger ─────────
const IX = 60, S4 = 4;
const DIO = group(scene, IX, 0, 0);
add(DIO, new THREE.PlaneGeometry(60, 60), M('#ffffff', { map: TEX.tiles([24, 24], [120, 132, 142], '#56606a', 2), roughness: .35 }), 0, 0, 0, [-Math.PI / 2, 0, 0]);
add(DIO, new THREE.PlaneGeometry(60, 12), M('#4f6070', { roughness: .9 }), 0, 6, -5);
const TD = toilet(DIO, { s: S4, clip: true });
const wT = p => { const v = new THREE.Vector3(...p); TD.G.localToWorld(v); return v.toArray(); };
const dioLight = new THREE.PointLight('#fff4e6', 18, 25, 1.4); DIO.add(dioLight); dioLight.position.set(-2, 6, 6);

// moving bits: drops from the tank, flow in the trap, air bubbles, sewer gas, sweat
const puffTex = canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.clearRect(0, 0, w, h); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, [1, 1]);
const sprites = (n, blend = THREE.NormalBlending) => Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, blending: blend })); s.visible = false; scene.add(s); return s; });
const drops = Array.from({ length: 60 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 10), MP('#6fc0f5', { roughness: .05, clearcoat: 1, transparent: true, opacity: .85 })); m.visible = false; scene.add(m); return m; });
const bubbles = Array.from({ length: 24 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 10), MP('#ffffff', { roughness: .05, transmission: 0, transparent: true, opacity: .55, clearcoat: 1 })); m.visible = false; scene.add(m); return m; });
const gas = sprites(30), sweat = sprites(6);
const STREAM = new THREE.CatmullRomCurve3([[.19, .44, -.03], [.17, .4, -.03], [.08, .385, -.03], [.03, .37, -.03], [-.01, .3, -.03], [-.03, .22, -.03]].map(p => new THREE.Vector3(...p)));

// ───────── characters, portal ─────────
const G = makeGuy(), C = makeCube(); scene.add(G.root, C.root);
const POR = makePortal(); scene.add(POR.g);

// ───────── the story of the water ─────────
function state(t) {
  let tank, L = LC, range, flap = 0, siph = 0, press = 0;
  if (t < AT.c2 + .4) tank = .45; else if (t < PRESS + .2) tank = lerp(.45, 1, eo(seg(t, AT.c2 + .4, AT.c2 + 3.6)));
  else if (t < REF0) tank = 1 - Math.pow(seg(t, PRESS + .25, AT.c3 + 3.2), .85);
  else tank = eo(seg(t, REF0, REF0 + 9));
  press = seg(t, PRESS - .1, PRESS) * (1 - seg(t, PRESS + .4, PRESS + .6));
  flap = eo(seg(t, PRESS + .05, PRESS + .3)) * (1 - eo(seg(t, AT.c3 + 3.3, AT.c3 + 3.8)));
  const pour = seg(t, PRESS + .3, SP0);
  if (t >= PRESS + .3 && t < SP0) L = lerp(LC, .3, eo(pour));
  else if (t >= SP0 && t < BRK) L = lerp(.3, .14, Math.pow(seg(t, SP0, BRK - .3), .8));
  else if (t >= BRK) L = lerp(lerp(.14, .175, eo(seg(t, BRK, BRK + .6))), LC, eo(seg(t, REF0 + .4, REF0 + 4)));
  if (t >= DRY0) L = lerp(L, .02, eo(seg(t, DRY0, DRY0 + .8)));
  range = pool(L);
  if (t >= PRESS + 1 && t < SP0) { const k = seg(t, PRESS + 1, SP0); range = [range ? range[0] : 0, lerp(uC, 1, k * k)]; }
  else if (t >= SP0 && t < BRK) { range = [0, 1]; siph = 1; }
  else if (t >= BRK && t < BRK + .7) { const k = eo(seg(t, BRK, BRK + .7)), p = pool(L) || [0, uC]; range = [p[0], lerp(1, p[1], k)]; siph = 1 - k; }
  return { tank, L, range, flap, siph, press };
}

// ───────── shots ─────────
const V = (p, at, fov = 34) => ({ p, at, fov });
const both = () => [...bodyPts(G), ...bodyPts(C)];
const TOI = [[-.22, 0, -1.15], [.22, 0, -.48], [-.22, .86, -1.15], [.22, .86, -.48]];
const TANK = () => [wT([.09, .43, 0]), wT([.29, .86, 0]), wT([.09, .86, 0])];
const BOWLP = () => [wT([BX - .22, .42, 0]), wT([BX + .2, .42, 0]), wT([BX, .1, 0])];
const TRAPP = () => [wT([BX, .05, 0]), wT([BX + .35, .26, 0]), wT([BX + .35, 0, 0])];
const ALL = () => [wT([BX - .23, 0, 0]), wT([.3, .86, 0])];
const SHOTS = [
  [0, { fit: () => [...both(), ...TOI], dir: [-.14, .12], dir2: [-.06, .1], fov: 34 }],
  [AT.c1 - .15, { fit: () => [...both(), [0, .42, -.73]], dir: [.12, .12], dir2: [.06, .12], fov: 34 }],
  [PT.open - .5, { fit: () => [...both(), [0, .45, -.73]], dir: [0, .22], fov: 34, push: [1, 1.15] }],
  [PT.rush, V([0, 1.3, .45], [0, .45, -.73]), V([0, .62, -.66], [0, .2, -.8]), 'in3'],
  // the cutaway
  [PT.sw, { fit: () => [...both(), ...ALL()], dir: [.1, .06], dir2: [0, .06], fov: 36 }],
  [AT.c2 + 1.0, { fit: () => [...both(), ...TANK()], dir: [-.18, .02], dir2: [-.08, .02], fov: 36 }],
  [AT.g2 - .1, { fit: () => [...both(), wT([.19, .84, 0])], dir: [.16, .03], fov: 36 }],
  [AT.c3 - .1, { fit: () => [...both(), ...TANK(), ...BOWLP()], dir: [0, .04], fov: 36, push: [.97, 1] }],
  [AT.g3 - .1, { fit: both, dir: [-.18, .04], fov: 34 }],
  [AT.c4 - .1, { fit: () => [...both(), ...BOWLP(), ...TRAPP()], dir: [.14, .03], dir2: [.03, .03], fov: 36 }],
  [AT.c5 + 1.4, { fit: () => [...both(), ...BOWLP(), ...TRAPP(), ...TANK()], dir: [-.06, .04], fov: 36 }],
  [AT.g4 - .1, { fit: both, dir: [.16, .03], fov: 34, push: [1, 1] }],
  [AT.c6 - .1, { fit: () => [...both(), ...BOWLP(), ...TRAPP()], dir: [-.12, .04], dir2: [-.04, .04], fov: 36 }],
  [AT.g5 - .15, { fit: both, dir: [0, .03], fov: 34, push: [1, 1] }],
  // back in the bathroom
  [BACK, { fit: () => [...both(), ...TOI], dir: [.14, .12], dir2: [.06, .11], fov: 34 }],
  [FLUSH2 + 1.2, { fit: () => [...both(), [0, .42, -.73]], dir: [-.1, .1], fov: 34 }],
];
const inside = t => t >= PT.sw && t < BACK;

// ───────── per frame ─────────
const _v = new THREE.Vector3();
function render(t) {
  const inn = inside(t);
  BATH.visible = !inn; DIO.visible = inn;
  scene.background.set(inn ? '#46545f' : '#e9e4dc');
  LT.key.position.set(...(inn ? [IX - 6, 14, 10] : [-2.2, 4.2, 3.2])); LT.key.target.position.set(inn ? IX : 0, inn ? 1.5 : .4, 0);
  const sc = LT.key.shadow.camera, A = inn ? 8 : 3; Object.assign(sc, { left: -A, right: A, top: A, bottom: -A, far: inn ? 50 : 30 }); sc.updateProjectionMatrix();
  const st = state(t);
  [drops, bubbles, gas, sweat].forEach(a => a.forEach(m => m.visible = false));
  if (!inn) {
    const end = t >= BACK;
    // the bathroom toilet: still water; at the end the guy flushes and it swirls
    const fl = end ? seg(t, FLUSH2 + .2, FLUSH2 + 3.5) : 0;
    setWater(TB, { L: LC + Math.sin(fl * Math.PI) * .05, range: pool(LC), tank: 1 - Math.sin(fl * Math.PI) * .8, flap: 0, press: end ? seg(t, FLUSH2 - .1, FLUSH2) * (1 - seg(t, FLUSH2 + .35, FLUSH2 + .5)) : 0 });
    TB.swirl.material.opacity = Math.sin(fl * Math.PI) * .8; TB.swirl.rotation.z = -t * 6; TB.swirl.scale.setScalar(rAt(LC) * .95); TB.swirl.position.y = LC + Math.sin(fl * Math.PI) * .05 + .003;
    // guy
    const gTurn = end && t > FLUSH2 - .9 && t < FLUSH2 + 1.0;
    const gw = !end ? walkPath(t, [[0, [1.5, .2]], [1.6, [.5, -.38]]]) : walkPath(t, [[FLUSH2 - 1.9, [.5, -.38]], [FLUSH2 - .8, [.36, -.92]], [FLUSH2 + 1.0, [.36, -.92]], [FLUSH2 + 2.1, [.55, -.35]]]);
    G.root.position.set(gw.x, 0, gw.z);
    const gFace = gTurn ? -1.9 : K.talking('CUBE', t) ? -.6 : -.22;
    G.root.rotation.y = blendAngle(gFace, gw.heading, gw.moving ? clamp(gw.walk * 1.5, 0, 1) : 0);
    animate(G, t, { mood: !end ? (t < AT.c1 ? 'proud' : t < PT.open ? 'surprised' : 'curious') : t > FLUSH2 + 1 ? 'happy' : 'calm',
      walk: gw.walk, dist: gw.dist, point: !end && t > AT.g1 + .6 && t < AT.g1 + 2.4, press: gTurn ? seg(t, FLUSH2 - .6, FLUSH2 - .1) * (1 - seg(t, FLUSH2 + .5, FLUSH2 + .9)) : 0,
      look: K.talking('CUBE', t) ? [-.6, -.3] : [-.2, -.2] });
    // cube
    const cw = walkPath(t, [[.2, [-1.3, .3]], [1.8, [-.55, -.2]]], .5);
    C.root.position.set(cw.x, 0, cw.z); C.root.rotation.y = blendAngle(K.talking('GUY', t) ? .7 : .35, cw.heading, cw.moving ? clamp(cw.walk * 1.5, 0, 1) : 0);
    animate(C, t, { mood: end ? (K.talking('CUBE', t) ? 'explain' : 'smug') : K.talking('CUBE', t) ? 'explain' : 'deadpan', device: end ? 0 : K.deviceOut(t), press: K.devicePress(t), walk: cw.walk, dist: cw.dist, look: [.6, .3] });
    portalUpdate(POR, t, [0, .5, -.72], .17);
  } else {
    POR.g.visible = false;
    setWater(TD, st);
    TD.swirl.material.opacity = 0;
    // where the characters stand: beside the tank, then beside the bowl
    const drop = 1 - eo(seg(t, PT.sw, PT.sw + .6)), byTank = t < AT.c3 - .1;
    if (byTank) { G.root.position.set(IX + 2.35, drop * 1.6, .9); C.root.position.set(IX + 1.75, drop * 1.9, 1.35); G.root.rotation.y = K.talking('CUBE', t) ? -.9 : -.45; C.root.rotation.y = -.35; }
    else { G.root.position.set(IX - 1.55, 0, .95); C.root.position.set(IX - 2.25, 0, 1.35); G.root.rotation.y = K.talking('CUBE', t) ? -.55 : .45; C.root.rotation.y = .5; }
    const cheer = t >= AT.g4 + 1.6 && t < DRY0 + .4, nose = t >= AT.g5 - .3 ? eo(seg(t, AT.g5 - .3, AT.g5)) : t >= GAS0 + 1.2 ? .6 * eo(seg(t, GAS0 + 1.2, GAS0 + 1.8)) : 0;
    animate(G, t, { mood: nose > .3 ? 'panic' : cheer ? 'happy' : K.talking('GUY', t) ? 'curious' : 'neutral', cheer, nose, look: byTank ? [-.5, .4] : [.5, .3] });
    animate(C, t, { mood: K.talking('CUBE', t) ? 'explain' : t > GAS0 ? 'deadpan' : 'happy', device: t > AT.g2 && t < PRESS + .4 ? 1 : 0, press: t >= PRESS - .2 && t < PRESS + .1, look: byTank ? [-.4, .4] : [.5, .2] });
    // water drops from the tank into the bowl while the flapper is open
    if (st.flap > .2 && st.tank > .02) drops.forEach((m, i) => { const ph = ((t - PRESS) * 1.6 + i / drops.length) % 1; STREAM.getPointAt(ph, _v); _v.z += (hash(i) - .5) * .05; _v.y = Math.max(_v.y, st.L); m.position.copy(_v); TD.G.localToWorld(m.position); m.visible = true; m.scale.setScalar(.8 + hash(i + 3) * .5); });
    // the siphon pulling: drops racing through the trap
    if (st.siph > .05) drops.slice(0, 40).forEach((m, i) => { const ph = ((t - SP0) * 1.3 + i / 40) % 1; trapCurve.getPointAt(ph, _v); _v.z += (hash(i) - .5) * .06; m.position.copy(_v); TD.G.localToWorld(m.position); m.visible = true; m.scale.setScalar(.7); });
    // air breaking in: bubbles rising up the trap into the bowl
    if (t >= BRK - .2 && t < BRK + 1.6) bubbles.forEach((m, i) => { const ph = seg(t, BRK - .2 + i * .05, BRK + .6 + i * .05); if (ph <= 0 || ph >= 1) return; trapCurve.getPointAt(lerp(.6, .02, ph), _v); _v.y += ph * .12; _v.z += (hash(i) - .5) * .05; m.position.copy(_v); TD.G.localToWorld(m.position); m.visible = true; m.scale.setScalar(.6 + hash(i) * .8); });
    // sewer gas rising through the dry trap
    if (t >= GAS0) gas.forEach((s, i) => { const ph = ((t - GAS0) * .32 + i / gas.length) % 1; if ((t - GAS0) * .32 < i / gas.length * .3) return;
      if (ph < .65) trapCurve.getPointAt(1 - ph / .65, _v); else _v.set(BX + (hash(i) - .5) * .12, lerp(.14, .75, (ph - .65) / .35), 0);
      _v.z = (hash(i + 2) - .5) * .08; s.position.copy(_v); TD.G.localToWorld(s.position); s.visible = true; s.scale.setScalar((.25 + ph * .45) * S4 * .25); s.material.color.set('#9cb84a'); s.material.opacity = .55 * Math.sin(ph * Math.PI); });
  }
  if (inn && t >= AT.g5 - .1) { G.head.getWorldPosition(_v); sweat.forEach((s, i) => { const ph = ((t - AT.g5) * .9 + i / 6) % 1; s.visible = true; s.position.set(_v.x + (i % 2 ? .18 : -.18), _v.y + .05 - ph * .35, _v.z + .1); s.scale.setScalar(.05); s.material.color.set('#9fdcff'); s.material.opacity = .9 * Math.sin(ph * Math.PI); }); }
}
function labels(t) {
  if (!inside(t)) return;
  if (t >= AT.c2 + 1.6 && t < AT.g2 - .1) pin('מצוף', wT([.145, .64, -.14]), { dx: -40, dy: -70 });
  if (t >= AT.c3 + .4 && t < AT.g3) pin('פקק גומי', wT([.19, .47, 0]), { dy: -110 });
  if (t >= AT.c4 + 1.0 && t < AT.c5) pin('סיפון', wT([BX + .25, .26, 0]), { dy: -90, bg: '#dff2fb' });
  if (t >= AT.c5 + 2.5 && t < AT.g4) pin('שלולית', wT([BX + .08, .08, 0]), { dy: 90, bg: '#dff2fb' });
  if (t >= GAS0 + .8 && t < AT.g5 - .2) pin('ביוב', wT([BX + .31, .0, 0]), { dy: 70, bg: '#e4ecc8' });
}
const EV = [
  { t: .4, type: 'drip', v: .3 }, { t: 2.6, type: 'drip', v: .25 },
  { t: AT.c2 + .3, type: 'bubbles', dur: 3.4, rate: 7, v: .22 },
  { t: AT.c2 + 3.8, type: 'tick', v: .6 },
  { t: PRESS + .15, type: 'clack', v: .9 },
  { t: AT.c3 + .1, type: 'splash', v: .6 },
  { t: AT.c3 + .2, type: 'rumble', dur: 3.2, v: .45 },
  { t: SP0 + .3, type: 'whoosh', dur: 1.3, v: .55 },
  { t: SP0 + 1.0, type: 'rumble', dur: Math.max(.5, BRK - SP0 - 1), v: .35 },
  { t: BRK, type: 'bubbles', dur: 1.5, rate: 12, v: .5 },
  { t: REF0, type: 'hiss', dur: 5, v: .1 },
  { t: DRY0, type: 'pop', v: .7 }, { t: DRY0 + .05, type: 'sweep', dur: .5, f0: 900, f1: 200, v: .22 },
  { t: GAS0 + .3, type: 'rumble', dur: 2.6, v: .25 },
  { t: AT.g5, type: 'thump', v: .7 },
  { t: FLUSH2 + .15, type: 'clack', v: .8 }, { t: FLUSH2 + .3, type: 'whoosh', dur: 2.2, v: .45 },
];
go(t => { render(t); shoot(t, SHOTS); labels(t); }, EV, () => [G, C]);
