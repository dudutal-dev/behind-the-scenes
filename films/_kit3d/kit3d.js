// ערכת התלת-ממד של הסדרה "מאחורי הקלעים": סצנה, חומרים, שתי הדמויות עם ריג ואנימציה, השער, המצלמה ובדיקת הדמויות.
// הכתוביות, המעבר (swirl), סדר הזמנים והקולות מגיעים מהערכה הדו-ממדית (../_kit/kit.js) ומצוירים על שכבה שקופה מעל התלת-ממד.
// נבנה על three.js (MIT).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as K from '../kit/kit.js';
export { THREE, K };
const { clamp, lerp, seg, eio, eo, ei, hash, TAU } = K;
export const W = 1080, H = 1920;

// ───────── renderer / scene ─────────
export let renderer, scene, camera, pmrem;
export function setup({ bg = '#e9e2d6', env = .55, exposure = 1.05, fog = null } = {}) {
  renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c3'), antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.localClippingEnabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = exposure; renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene(); scene.background = new THREE.Color(bg); if (fog) scene.fog = new THREE.Fog(fog[0], fog[1], fog[2]);
  pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = env;
  camera = new THREE.PerspectiveCamera(30, W / H, .03, 200);
  return { scene, camera, renderer };
}
// a standard light rig: warm key with soft shadows, sky/ground fill, cool rim
export function lights({ key = [-3, 4.5, 3.5], keyI = 2.4, keyCol = '#fff0d8', hemi = .55, rim = .5, area = 3 } = {}) {
  const h = new THREE.HemisphereLight('#fff6e8', '#8a6a4a', hemi); scene.add(h);
  const s = new THREE.DirectionalLight(keyCol, keyI); s.position.set(...key); s.castShadow = true; s.shadow.mapSize.set(2048, 2048);
  Object.assign(s.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: .3, far: 30 }); s.shadow.radius = 5; s.shadow.bias = -.0004; s.shadow.normalBias = .02; scene.add(s); scene.add(s.target);
  const r = new THREE.DirectionalLight('#dfe9ff', rim); r.position.set(3, 2, 4); scene.add(r);
  return { hemi: h, key: s, rim: r };
}

// ───────── geometry / material helpers ─────────
export const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: 0, ...o });
export const MP = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .3, metalness: 0, ...o });
export const glow = (color, i = 2) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: i });
export const box = (w, h, d, r = .01, s = 3) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
export function add(parent, geo, mat, x = 0, y = 0, z = 0, r = [0, 0, 0], s = null) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(...r); if (s) (Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s));
  m.castShadow = m.receiveShadow = true; parent.add(m); return m; }
export const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
export const shadows = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
// a lathe from [radius, height] pairs (bottles, glasses, pots, pistons)
export const lathe = (pts, seg = 40) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
// a tube along points
export const tubeAlong = (pts, r, seg = 64) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 12, false);

// ───────── canvas textures ─────────
let sd = 11; export const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
export function canvasTex(w, h, draw, repeat = [1, 1], color = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (color) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8; return t; }
export const TEX = {
  wood: (rep = [3, 3], tone = [150, 100, 62]) => canvasTex(1024, 1024, (g, w, h) => {
    for (let i = 0; i < 8; i++) { const y = i * h / 8; g.fillStyle = `rgb(${tone.map(v => Math.round(v + (rnd() - .5) * 30))})`; g.fillRect(0, y, w, h / 8);
      for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(70,40,20,${.05 + rnd() * .08})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const yy = y + rnd() * h / 8; g.moveTo(0, yy); for (let x = 0; x <= w; x += 64) g.lineTo(x, yy + Math.sin(x * .01 + k) * 3); g.stroke(); }
      g.fillStyle = 'rgba(40,22,10,.55)'; g.fillRect(0, y, w, 3); g.fillRect(rnd() * w, y, 3, h / 8); } }, rep),
  tiles: (rep = [6, 2], col = [238, 236, 232], grout = '#d2ccc1', n = 4) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = grout; g.fillRect(0, 0, w, h); const s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = (rnd() - .5) * 8; g.fillStyle = `rgb(${col.map(c => Math.round(c + v))})`; g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); } }, rep),
  asphalt: (rep = [4, 4]) => canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#3b3d40'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26000; i++) { const v = 40 + rnd() * 70; g.fillStyle = `rgba(${v},${v},${v + 4},${.4 + rnd() * .5})`; const s = 1 + rnd() * 3; g.fillRect(rnd() * w, rnd() * h, s, s); } }, rep),
  noise: (rep = [2, 2], a = 30) => canvasTex(512, 512, (g, w, h) => { const d = g.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (rnd() - .5) * a * 2; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }, rep, false),
  knit: (rep = [6, 6]) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, '#5a5a5a'); gr.addColorStop(.5, '#b0b0b0'); gr.addColorStop(1, '#5a5a5a'); g.fillStyle = gr; g.fillRect(x, 0, 16, h); }
    for (let y = 0; y < h; y += 12) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, y, w, 2); } }, rep, false),
  label: (bg, fg, text, w = 256, h = 256, extra = null, size = .22) => canvasTex(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); if (extra) extra(g, w, h);
    if (text) { g.fillStyle = fg; g.font = `800 ${Math.round(h * size)}px Heebo, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(text, w / 2, h * .5); } }),
};

// ───────── characters ─────────
// GUY: curly brown hair, round glasses, mustard ribbed sweater, olive trousers, brown shoes. Height ≈ 1.62.
// CUBE: coral rounded box with a lighter lid, big half-lidded eyes, short arms and legs, holds a remote.
const skinC = '#e8b48e', skinS = '#d99b74';
function eyeRig(parent, x, y, z, r, { skin, iris = '#4a2e1c', lidCol }) {
  const e = group(parent, x, y, z);
  const white = add(e, new THREE.SphereGeometry(r, 32, 24), MP('#fbfbfb', { roughness: .15, clearcoat: 1 }), 0, 0, 0); white.scale.set(1, 1.05, .62);
  const look = group(e, 0, 0, 0);
  add(look, new THREE.CircleGeometry(r * .5, 32), M(iris, { roughness: .3 }), 0, 0, r * .63);
  add(look, new THREE.CircleGeometry(r * .27, 24), M('#120c10', { roughness: .2 }), 0, 0, r * .632);
  add(look, new THREE.CircleGeometry(r * .1, 16), new THREE.MeshBasicMaterial({ color: '#ffffff' }), r * .16, r * .18, r * .635);
  // upper and lower lids: skin-coloured shells that rotate over the eye
  const up = group(e), lo = group(e);
  add(up, new THREE.SphereGeometry(r * 1.06, 32, 16, 0, TAU, 0, Math.PI / 2), M(lidCol || skin, { roughness: .5 }), 0, 0, 0, [0, 0, 0], [1, 1.05, .68]);
  add(lo, new THREE.SphereGeometry(r * 1.05, 32, 16, 0, TAU, Math.PI / 2, Math.PI / 2), M(lidCol || skin, { roughness: .5 }), 0, 0, 0, [0, 0, 0], [1, 1.05, .66]);
  return { e, look, up, lo, r };
}
function setEye(E, { open = 1, lower = 0, look = [0, 0] }) {
  // open: 1 = fully open (upper lid rotated back), 0 = closed
  E.up.rotation.x = lerp(1.45, -1.55, clamp(open, 0, 1.1));
  E.lo.rotation.x = lerp(.0, 1.5, 1 - clamp(lower, 0, 1)) ;
  E.look.position.set(look[0] * E.r * .32, look[1] * E.r * .28, 0); E.look.rotation.y = look[0] * .25; E.look.rotation.x = -look[1] * .2;
}
// mouth: closed = curved line (smile amount), open = dark oval scaled by the voice
function mouthRig(parent, x, y, z, w, { lip = '#7a2a35' }) {
  const m = group(parent, x, y, z);
  const line = add(m, new THREE.TorusGeometry(w / 2, w * .07, 8, 32, Math.PI), M(lip, { roughness: .4 }), 0, 0, 0, [0, 0, Math.PI]);
  const open = group(m);
  add(open, new THREE.SphereGeometry(w / 2, 32, 16), M('#3a0f1a', { roughness: .6 }), 0, 0, 0, [0, 0, 0], [1, 1, .25]);
  add(open, new THREE.SphereGeometry(w * .3, 24, 12), M('#d9677a', { roughness: .5 }), 0, -w * .2, w * .03, [0, 0, 0], [1, .5, .3]);
  add(open, box(w * .7, w * .14, w * .05, w * .03), M('#ffffff', { roughness: .3 }), 0, w * .3, w * .06);
  return { m, line, open, w };
}
function setMouth(R, { o = 0, smile = .5, wide = 1 }) {
  const showOpen = o > .06; R.open.visible = showOpen; R.line.visible = !showOpen || o < .12;
  R.open.scale.set(wide * (.8 + o * .3), Math.max(.05, o) * 1.1, 1);
  R.line.scale.set(wide, smile >= 0 ? .2 + smile * .9 : 1, 1); R.line.rotation.z = smile >= 0 ? Math.PI : 0; R.line.position.y = smile >= 0 ? 0 : -R.w * .15;
}
const GMOOD = { neutral: { brow: 0, open: .85, smile: .35 }, proud: { brow: .15, open: .7, smile: .9, tilt: -.08 }, curious: { brow: .35, open: 1, smile: .15, tilt: .12 },
  surprised: { brow: .7, open: 1.1, smile: 0, mo: .5 }, panic: { brow: .9, open: 1.1, smile: -.6, mo: .35, browIn: .5 }, calm: { brow: 0, open: .7, smile: .45 }, happy: { brow: .3, open: .9, smile: 1 } };
const CMOOD = { deadpan: { open: .5, smile: 0, brow: 0 }, explain: { open: .8, smile: .3, brow: .2 }, smug: { open: .45, smile: .6, brow: -.1 }, surprised: { open: 1.1, smile: 0, mo: .4, brow: .6 }, happy: { open: .9, smile: .9, brow: .3 } };

// The guy: a real adult, 1.76 m and about 6.5 heads tall (a stylised face, but body proportions like a real person),
// so he reads correctly next to real furniture: a 1.9 m fridge is taller than him, a toilet seat reaches his knee.
export function makeGuy() {
  const root = new THREE.Group(); root.name = 'GUY';
  const skin = MP(skinC, { roughness: .55, sheen: .4, sheenColor: '#ffd9c4' }), knitBump = TEX.knit([5, 4]);
  const sweater = M('#c98c24', { roughness: .9, bumpMap: knitBump, bumpScale: 2.2 }), pants = M('#5f6a3e', { roughness: .85 }), shoe = M('#5b3a25', { roughness: .45 });
  const hair = M('#3a2316', { roughness: .65, bumpMap: TEX.noise([3, 3], 60), bumpScale: 1.5 });
  const HIP = .906, hips = group(root, 0, HIP, 0);
  const legs = [];
  for (const sx of [-1, 1]) { const hip = group(hips, sx * .088, 0, 0);
    add(hip, new THREE.CapsuleGeometry(.068, .3, 8, 16), pants, 0, -.2, 0);
    const knee = group(hip, 0, -.42, 0); add(knee, new THREE.CapsuleGeometry(.056, .3, 8, 16), pants, 0, -.19, 0);
    add(knee, new THREE.CylinderGeometry(.06, .064, .05, 20), pants, 0, -.36, 0);
    const foot = group(knee, 0, -.41, 0);
    add(foot, box(.095, .075, .25, .035, 4), shoe, 0, -.035, .055); add(foot, box(.1, .016, .26, .008), M('#2a1d14', { roughness: .8 }), 0, -.068, .055);
    legs.push({ hip, knee, foot }); }
  const chest = group(hips, 0, .0, 0);
  add(chest, lathe([[0, -.03], [.155, -.03], [.165, .04], [.158, .18], [.168, .31], [.195, .41], [.2, .44], [.16, .49], [.07, .52], [0, .52]], 48), sweater, 0, 0, 0, [0, 0, 0], [1, 1, .64]);
  add(chest, new THREE.TorusGeometry(.155, .022, 12, 40), sweater, 0, -.02, 0, [Math.PI / 2, 0, 0], [1, .64, 1]);   // hem
  add(chest, new THREE.TorusGeometry(.05, .016, 12, 32), sweater, 0, .515, 0, [Math.PI / 2, 0, 0]);                 // collar
  add(chest, new THREE.CylinderGeometry(.042, .048, .09, 20), skin, 0, .55, 0);                                       // neck
  const arms = [];
  for (const sx of [-1, 1]) { const sh = group(chest, sx * .2, .44, 0);
    add(sh, new THREE.SphereGeometry(.056, 20, 16), sweater, 0, 0, 0);
    add(sh, new THREE.CapsuleGeometry(.048, .22, 8, 16), sweater, 0, -.14, 0);
    const el = group(sh, 0, -.3, 0); add(el, new THREE.CapsuleGeometry(.042, .2, 8, 16), sweater, 0, -.12, 0);
    add(el, new THREE.TorusGeometry(.04, .013, 10, 24), sweater, 0, -.24, 0, [Math.PI / 2, 0, 0]);
    const hand = group(el, 0, -.28, 0);
    add(hand, new THREE.SphereGeometry(.04, 20, 16), skin, 0, -.01, 0, [0, 0, 0], [.85, 1.15, .6]);
    add(hand, new THREE.CapsuleGeometry(.012, .035, 6, 10), skin, -sx * .035, -.005, .018, [0, 0, sx * .6]);
    for (let f = 0; f < 4; f++) add(hand, new THREE.CapsuleGeometry(.0105, .04, 6, 10), skin, -.024 + f * .016, -.058 - (f === 1 || f === 2 ? .005 : 0), .004);
    arms.push({ sh, el, hand, sx }); }
  // head (radius .115): centre 1.6 m, top of the hair 1.76 m
  const neckTop = group(chest, 0, .58, 0), head = group(neckTop, 0, .12, 0);
  add(head, new THREE.SphereGeometry(.115, 48, 40), skin, 0, 0, 0, [0, 0, 0], [.95, 1.12, 1.02]);
  add(head, new THREE.SphereGeometry(.072, 28, 20), skin, 0, -.06, .03, [0, 0, 0], [1.08, .86, 1]);                  // jaw and cheeks
  for (const sx of [-1, 1]) add(head, new THREE.SphereGeometry(.026, 20, 16), MP(skinS, { roughness: .5 }), sx * .108, -.005, -.005, [0, 0, 0], [.5, 1, .8]);
  add(head, new THREE.SphereGeometry(.019, 20, 16), MP(skinS, { roughness: .45 }), 0, -.028, .118, [0, 0, 0], [1, 1, 1.05]);   // nose
  add(head, new THREE.SphereGeometry(.118, 40, 30, 0, TAU, 0, Math.PI * .42), hair, 0, .012, -.006, [-.45, 0, 0], [1.0, 1.12, 1.04]);
  for (let i = 0; i < 70; i++) { const a = rnd() * TAU, b = rnd() * 1.45; if (Math.cos(a) > .5 && b > .72) continue;
    const r = .122 + rnd() * .012; add(head, new THREE.IcosahedronGeometry(.028 + rnd() * .016, 2), hair, Math.sin(b) * Math.sin(a) * r * .97, Math.cos(b) * r * 1.1 + .02, Math.sin(b) * Math.cos(a) * r - .012); }
  const eyes = [-1, 1].map(sx => eyeRig(head, sx * .042, .014, .098, .026, {}));
  eyes.forEach(E => { E.up.children[0].material = skin; E.lo.children[0].material = skin; });
  const frame = M('#2b1f19', { roughness: .3, metalness: .2 }), lens = MP('#ffffff', { transparent: true, opacity: .1, roughness: 0, clearcoat: 1 });
  for (const sx of [-1, 1]) { add(head, new THREE.TorusGeometry(.036, .0048, 12, 40), frame, sx * .043, .014, .127); add(head, new THREE.CircleGeometry(.035, 32), lens, sx * .043, .014, .126);
    add(head, new THREE.CylinderGeometry(.0035, .0035, .11, 8), frame, sx * .1, .02, .072, [Math.PI / 2, 0, 0]); }
  add(head, new THREE.CylinderGeometry(.0035, .0035, .016, 8), frame, 0, .02, .13, [0, 0, Math.PI / 2]);
  const browY = .058;
  const brows = [-1, 1].map(sx => add(head, new THREE.CapsuleGeometry(.0058, .028, 6, 10), M('#2b1a10', { roughness: .7 }), sx * .043, browY, .106, [0, 0, Math.PI / 2]));
  const mouth = mouthRig(head, 0, -.062, .104, .042, {});
  shadows(root);
  return { root, hips, HIP, chest, head, neckTop, legs, arms, eyes, brows, browY, mouth, who: 'GUY', H: 1.76 };
}
export function makeCube({ color = '#ef8576', lid = '#f8c4b8' } = {}) {
  const root = new THREE.Group(); root.name = 'CUBE';
  const body = MP(color, { roughness: .38, clearcoat: .35 }), bodyS = M('#d96c5f', { roughness: .45 });
  const hipsY = .12, bodyG = group(root, 0, hipsY, 0);
  add(bodyG, box(.42, .38, .38, .085, 6), body, 0, .19, 0);
  const lidG = group(bodyG, 0, .4, 0); add(lidG, box(.47, .065, .43, .03, 4), MP(lid, { roughness: .4, clearcoat: .3 }), 0, 0, 0);
  const legs = [-1, 1].map(sx => { const l = group(root, sx * .1, hipsY, 0); add(l, new THREE.CapsuleGeometry(.03, .07, 6, 12), body, 0, -.05, 0); add(l, new THREE.SphereGeometry(.036, 16, 12), bodyS, 0, -.1, .015, [0, 0, 0], [1, .6, 1.3]); return { hip: l }; });
  const arms = [-1, 1].map(sx => { const sh = group(bodyG, sx * .21, .2, 0); add(sh, new THREE.CapsuleGeometry(.026, .12, 6, 12), body, 0, -.08, 0); const hand = group(sh, 0, -.16, 0); add(hand, new THREE.SphereGeometry(.035, 16, 12), body, 0, 0, 0); return { sh, hand, sx }; });
  const eyes = [-1, 1].map(sx => eyeRig(bodyG, sx * .085, .24, .17, .058, { iris: '#2a1d24', lidCol: '#e8796b' }));
  eyes.forEach(E => { E.up.children[0].material = bodyS; E.lo.children[0].material = bodyS; });
  const brows = [-1, 1].map(sx => add(bodyG, new THREE.CapsuleGeometry(.008, .04, 6, 10), M('#7a3a35', { roughness: .6 }), sx * .085, .32, .19, [0, 0, Math.PI / 2]));
  const mouth = mouthRig(bodyG, 0, .12, .193, .06, { lip: '#6a2030' });
  for (const sx of [-1, 1]) add(bodyG, new THREE.CircleGeometry(.025, 20), M('#ff8f86', { roughness: .6, transparent: true, opacity: .55 }), sx * .14, .15, .1915);   // cheeks
  // the remote: dark plastic with a cyan button
  const remote = group(arms[1].hand, 0, -.02, .03); add(remote, box(.05, .12, .022, .01), M('#24262b', { roughness: .35 }), 0, -.03, 0);
  const btn = add(remote, new THREE.CylinderGeometry(.012, .012, .008, 16), glow('#35c9e8', 1.5), 0, .0, .013, [Math.PI / 2, 0, 0]);
  shadows(root);
  return { root, bodyG, lidG, legs, arms, eyes, brows, mouth, remote, btn, who: 'CUBE', H: .55 };
}

// pose a character for time t. o: { mood, look:[x,y], wave, point:[x,y,z] world target, walk (cycles/s), turn, device (0..1), press }
export function animate(C, t, o = {}) {
  const talk = K.mouthOf(C.who, t), isTalking = K.talking(C.who, t), blink = K.blinkAt(t, C.who === 'GUY' ? 0 : 1.3);
  const md = (C.who === 'GUY' ? GMOOD : CMOOD)[o.mood || (C.who === 'GUY' ? 'neutral' : 'deadpan')] || {};
  const br = Math.sin(t * 2.1 + (C.who === 'GUY' ? 0 : 1)) ;
  // eyes, brows, mouth
  const open = blink ? 0 : md.open ?? .9;
  C.eyes.forEach(E => setEye(E, { open, lower: C.who === 'CUBE' ? .15 : .05, look: o.look || [0, 0] }));
  C.brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = (C.who === 'GUY' ? C.browY : .32) + (md.brow || 0) * (C.who === 'GUY' ? .012 : .025); b.rotation.z = Math.PI / 2 + s * ((md.browIn || 0) * .35 - (md.brow || 0) * .1); });
  setMouth(C.mouth, { o: Math.max(talk, md.mo || 0), smile: md.smile ?? .3, wide: 1 });
  if (C.who === 'GUY') {
    C.chest.scale.set(1, 1 + br * .006, 1);
    C.head.rotation.set((o.look?.[1] || 0) * -.12 + (isTalking ? Math.sin(t * 6.3) * .025 : 0), (o.look?.[0] || 0) * .25, (md.tilt || 0) + Math.sin(t * .9) * .02);
    C.chest.rotation.z = Math.sin(t * .7) * .012;
    // arms: talking → gestures; wave; point
    const [L, R] = C.arms;   // L = character's right (screen left when facing camera)
    const gest = isTalking ? Math.sin(t * 3.1) * .25 + .2 : 0;
    L.sh.rotation.set(-.1 - gest * .6, 0, -.12 - gest * .3); L.el.rotation.set(-.3 - gest * 1.1, 0, 0);
    R.sh.rotation.set(0, 0, .12 + br * .01); R.el.rotation.set(-.15, 0, 0);
    if (o.wave) { const w = Math.sin(t * 9); L.sh.rotation.set(0, 0, -2.6); L.el.rotation.set(0, 0, -.4 + w * .35); }
    if (o.panic) { L.sh.rotation.set(0, 0, -2.4); R.sh.rotation.set(0, 0, 2.4); L.el.rotation.set(0, 0, -.6); R.el.rotation.set(0, 0, .6); }
    if (o.cheer) { const w = Math.sin(t * 8) * .15; L.sh.rotation.set(0, 0, -2.7 + w); R.sh.rotation.set(0, 0, 2.7 - w); L.el.rotation.set(0, 0, -.3); R.el.rotation.set(0, 0, .3); }
    if (o.nose) { const r = clamp(o.nose, 0, 1); L.sh.rotation.set(-1.25 * r, 0, -.15 - .35 * r); L.el.rotation.set(-2.1 * r, 0, .5 * r); C.head.rotation.x += .12 * r; C.head.rotation.y += -.25 * r; }
    if (o.press) { const r = clamp(o.press, 0, 1); R.sh.rotation.set(-1.0 * r, 0, .12 + .15 * r); R.el.rotation.set(-.5 * r, 0, 0); }
    if (o.lean) { C.chest.rotation.x = o.lean * .35; C.head.rotation.x += o.lean * .3; }
    else C.chest.rotation.x = 0;
    if (o.reach) { const r = clamp(o.reach, 0, 1); R.sh.rotation.set(-.9 * r, 0, .12 + .5 * r); R.el.rotation.set(-.3 * r, 0, 0); }
    if (o.point) { L.sh.rotation.set(-1.2, 0, -.5); L.el.rotation.set(-.15, 0, 0); }
    if (o.handsHips) { L.sh.rotation.set(0, 0, -.55); L.el.rotation.set(0, 0, 1.6); R.sh.rotation.set(0, 0, .55); R.el.rotation.set(0, 0, -1.6); }
    // walk: phase from the distance actually travelled (o.dist, metres), so the planted foot does not slide.
    // o.walk (0..1) is how much of the gait is on; 1.3 m per full cycle (two steps), like an adult at an easy pace.
    const wa = clamp(o.walk || 0, 0, 1), ph = (o.dist || 0) / 1.3 * TAU;
    C.legs.forEach((l, i) => { const p = ph + (i ? Math.PI : 0);
      const swing = Math.cos(p);                                     // > 0 while this leg travels forward
      l.hip.rotation.x = -Math.sin(p) * .42 * wa;
      l.knee.rotation.x = wa * (Math.max(0, swing) * 1.05 + .08);
      l.foot.rotation.x = -(l.hip.rotation.x + l.knee.rotation.x) * .85 + wa * (Math.sin(p) > .7 ? -.15 : 0); });
    C.hips.position.y = C.HIP - wa * (.012 + .022 * Math.abs(Math.cos(ph)));   // lowest at heel strike, highest passing over the foot
    C.hips.rotation.y = Math.sin(ph) * .09 * wa; C.chest.rotation.y = -Math.sin(ph) * .11 * wa;
    C.hips.rotation.z = Math.cos(ph) * .025 * wa;
    if (wa > 0 && !o.wave && !o.point && !o.panic && !o.cheer && !o.reach && !o.nose) {
      L.sh.rotation.x = lerp(L.sh.rotation.x, Math.sin(ph) * .4, wa); R.sh.rotation.x = lerp(R.sh.rotation.x, -Math.sin(ph) * .4, wa);
      L.el.rotation.x = lerp(L.el.rotation.x, -.25 - Math.max(0, -Math.sin(ph)) * .35, wa); R.el.rotation.x = lerp(R.el.rotation.x, -.25 - Math.max(0, Math.sin(ph)) * .35, wa);
      L.sh.rotation.z = lerp(L.sh.rotation.z, -.08, wa); R.sh.rotation.z = lerp(R.sh.rotation.z, .08, wa); }
    // idle weight shift when standing
    if (wa < 1) { const w = (1 - wa) * Math.sin(t * .55); C.hips.position.x = w * .012; C.hips.rotation.z += w * .015; C.legs[0].hip.rotation.z = -w * .02; C.legs[1].hip.rotation.z = -w * .02; }
  } else {
    C.bodyG.position.y = .12 + Math.abs(br) * .004 + (isTalking ? Math.abs(Math.sin(t * 7)) * .006 : 0);
    C.bodyG.rotation.z = isTalking ? Math.sin(t * 3.3) * .03 : Math.sin(t * .8) * .01;
    C.lidG.position.y = .4 + (isTalking ? Math.abs(Math.sin(t * 7.5)) * .008 : 0);
    const [L, R] = C.arms, dev = o.device ?? 1;
    L.sh.rotation.set(0, 0, -.25 - (isTalking ? Math.sin(t * 3.5) * .3 + .3 : 0));
    R.sh.rotation.set(-dev * 1.1, 0, .25 - dev * .2); C.remote.visible = dev > .05;
    C.btn.material.emissiveIntensity = o.press ? 4 : 1.2;
    // waddle: short legs, 0.32 m per cycle, the box rocks side to side and bobs
    const wa = clamp(o.walk || 0, 0, 1), ph = (o.dist || 0) / .32 * TAU;
    C.legs.forEach((l, i) => { l.hip.rotation.x = -Math.sin(ph + (i ? Math.PI : 0)) * .65 * wa; });
    C.bodyG.rotation.z += Math.sin(ph) * .07 * wa; C.bodyG.position.y += Math.abs(Math.cos(ph)) * .018 * wa;
  }
}

// ───────── moving a character along a path ─────────
// keys: [[t, [x, z]], ...]. Eases in and out of each leg. Returns position, distance walked so far, how much it is walking (0..1, from speed)
// and the heading (radians, for root.rotation.y). Feed dist and walk into animate() so the feet stay planted.
export function walkPath(t, keys, pace = 1.1) {
  const at = tt => { let i = keys.length - 1; while (i > 0 && tt < keys[i][0]) i--; const a = keys[i], b = keys[i + 1];
    if (!b) return { p: a[1], d: dsum(keys.length - 1) }; const u = eio(seg(tt, a[0], b[0])); const p = [lerp(a[1][0], b[1][0], u), lerp(a[1][1], b[1][1], u)];
    return { p, d: dsum(i) + Math.hypot(p[0] - a[1][0], p[1] - a[1][1]) }; };
  const dsum = n => { let d = 0; for (let i = 0; i < n; i++) d += Math.hypot(keys[i + 1][1][0] - keys[i][1][0], keys[i + 1][1][1] - keys[i][1][1]); return d; };
  const A = at(t), B = at(t + .06), Z = at(t - .06), v = Math.hypot(B.p[0] - Z.p[0], B.p[1] - Z.p[1]) / .12;
  return { x: A.p[0], z: A.p[1], dist: A.d, walk: clamp(v / (pace * .55), 0, 1), heading: Math.atan2(B.p[0] - Z.p[0], B.p[1] - Z.p[1]), moving: v > .05 };
}
// turn smoothly from one facing to another (shortest way)
export const blendAngle = (a, b, k) => { let d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI; return a + d * k; };

// ───────── the portal: a glowing ring with a swirling disc, opened on an object ─────────
export function makePortal() {
  const g = new THREE.Group(); g.visible = false;
  const ring = add(g, new THREE.TorusGeometry(.5, .045, 24, 96), new THREE.MeshBasicMaterial({ color: '#9ef0ff' }));
  ring.castShadow = false;
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec2 vUv; uniform float t;
      void main(){ vec2 p = vUv*2.-1.; float r = length(p); if(r>1.) discard; float a = atan(p.y,p.x);
        float s = sin(a*5. + r*12. - t*7.); vec3 c = mix(vec3(.21,.79,.91), vec3(.62,.94,1.), .5+.5*s); c = mix(c, vec3(.96,1.,1.), smoothstep(.35,0.,r));
        gl_FragColor = vec4(c, smoothstep(1.,.92,r)*.95); }` });
  const disc = add(g, new THREE.CircleGeometry(.5, 64), mat); disc.castShadow = false; disc.receiveShadow = false;
  const light = new THREE.PointLight('#7fe6ff', 0, 4, 2); g.add(light);
  return { g, ring, disc, mat, light };
}
// open the portal at world position p facing the camera, between PT.open and PT.sw
export function portalUpdate(P, t, pos, R = .45) {
  const PT = K.PT, u = seg(t, PT.open, PT.open + .45);
  P.g.visible = t >= PT.open && t < PT.sw + .1; if (!P.g.visible) { P.light.intensity = 0; return; }
  P.g.position.set(...pos); P.g.lookAt(camera.position); P.g.scale.setScalar(R / .5 * eo(u));
  P.mat.uniforms.t.value = t; P.ring.rotation.z = t * 2; P.light.intensity = 3 * eo(u);
}

// ───────── camera shots ─────────
// shots: [[t0, {p:[x,y,z], at:[x,y,z], fov}, {end…}?, ease?], …]. Shot boundaries must match world switches.
export function cam(t, shots) {
  let i = shots.length - 1; while (i > 0 && t < shots[i][0]) i--;
  const s = shots[i], t1 = shots[i + 1]?.[0] ?? K.DUR, a = s[1], b = s[2] || a, e = s[3] || 'io';
  let u = seg(t, s[0], t1); u = e === 'io' ? eio(u) : e === 'lin' ? u : e === 'in3' ? u * u * u : e(u);
  const L = (x, y) => x.map((v, k) => lerp(v, y[k], u));
  const p = L(a.p, b.p), at = L(a.at, b.at);
  // a slight handheld drift
  p[0] += Math.sin(t * .63) * .006; p[1] += Math.sin(t * .47 + 1) * .004;
  camera.position.set(...p); camera.lookAt(...at); camera.fov = lerp(a.fov ?? 30, b.fov ?? a.fov ?? 30, u); camera.updateProjectionMatrix();
}
// ───────── auto-framing: the camera keeps the given world points inside the phone-safe area ─────────
// safe area of the frame in the app's feed: x 140–940, y 600 (below the subtitles) – 1490 (above the bottom bar)
export const SAFE = { x0: 140, x1: 940, y0: 600, y1: 1490 };
const _f = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3(), _q = new THREE.Vector3();
// dir: [yaw, pitch] — yaw 0 looks toward −z, PI toward +z; pitch > 0 looks down. Returns { p, at, d }.
export function fit(pts, { dir = [0, .06], fov = 34, safe = SAFE, zoom = 1 } = {}) {
  const [yaw, pitch] = dir; _f.set(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)).normalize();
  _r.crossVectors(_f, new THREE.Vector3(0, 1, 0)).normalize(); _u.crossVectors(_r, _f).normalize();
  const c = new THREE.Vector3(); pts.forEach(p => c.add(_q.set(...p))); c.divideScalar(pts.length);
  let d = 6; camera.fov = fov; camera.updateProjectionMatrix();
  const sw = safe.x1 - safe.x0, sh = safe.y1 - safe.y0, scx = (safe.x0 + safe.x1) / 2, scy = (safe.y0 + safe.y1) / 2;
  for (let k = 0; k < 14; k++) {
    camera.position.copy(c).addScaledVector(_f, -d); camera.lookAt(c); camera.updateMatrixWorld();
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { _q.set(...p).project(camera); const sx = (_q.x + 1) / 2 * W, sy = (1 - _q.y) / 2 * H; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); }
    const wpp = 2 * d * Math.tan(fov * Math.PI / 360) / H;
    c.addScaledVector(_r, ((x0 + x1) / 2 - scx) * wpp).addScaledVector(_u, -((y0 + y1) / 2 - scy) * wpp);
    d *= clamp(Math.max((x1 - x0) / sw, (y1 - y0) / sh) / zoom, .6, 1.6);
  }
  const p = c.clone().addScaledVector(_f, -d);
  return { p: p.toArray(), at: c.toArray(), fov, d };
}
// world points around a character (feet to above the head, arms out), for fit()
export function bodyPts(C, { up = 0 } = {}) {
  const [w, h, z] = C.who === 'GUY' ? [.3, 1.78 + up, .2] : [.3, .6 + up, .26];   // local units (before the root's scale)
  C.root.updateWorldMatrix(true, false); const out = [];
  for (const x of [-w, w]) for (const y of [0, h]) for (const zz of [-z, z]) out.push(_q.set(x, y, zz).applyMatrix4(C.root.matrixWorld).toArray());
  return out;
}
// shots with framing: [t0, spec] where spec is either {p, at, fov} pairs like cam(), or { fit: () => pts, dir, fov, push: [z0, z1], pan: [dx0, dx1] }
export function shoot(t, shots) {
  let i = shots.length - 1; while (i > 0 && t < shots[i][0]) i--;
  const s = shots[i], t1 = shots[i + 1]?.[0] ?? K.DUR;
  if (!s[1].fit) return cam(t, shots);
  const u = eio(seg(t, s[0], t1)), o = s[1], push = o.push || [.95, 1];
  const dir = o.dir2 ? [lerp(o.dir[0], o.dir2[0], u), lerp(o.dir[1], o.dir2[1], u)] : o.dir;
  const f = fit(o.fit(t), { dir, fov: o.fov || 34, zoom: lerp(push[0], push[1], u) });
  camera.position.set(...f.p); camera.position.x += Math.sin(t * .63) * .004 * f.d; camera.position.y += Math.sin(t * .47 + 1) * .003 * f.d;
  camera.lookAt(...f.at); camera.fov = f.fov; camera.updateProjectionMatrix();
}

// the standard intro: two-shot → medium on the cube line → rush into the portal
export function introShots(two, med, portalPos) {
  const PT = K.PT, AT = K.AT;
  const into = { p: portalPos.map((v, k) => k === 2 ? v + .05 : v), at: portalPos.map((v, k) => k === 2 ? v - 1 : v), fov: 30 };
  return [[0, two, { ...two, p: [two.p[0], two.p[1], two.p[2] - .15] }], [AT.c1 - .15, med, { ...med, p: [med.p[0], med.p[1], med.p[2] - .1] }], [PT.rush, med, into, 'in3']];
}

// ───────── framecheck: record each character's on-screen box ─────────
const _b = new THREE.Box3(), _v = new THREE.Vector3();
export function track(...chars) {
  // tight screen box: project the characters' own vertices (every 3rd), not their world bounding box
  for (const C of chars) { if (!C.root.visible || !C.root.parent) continue;
    C.root.updateWorldMatrix(true, true);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, any = false;
    C.root.traverse(m => { if (!m.isMesh || !m.visible) return; const pa = m.geometry.attributes.position;
      for (let i = 0; i < pa.count; i += 3) { _v.fromBufferAttribute(pa, i).applyMatrix4(m.matrixWorld).project(camera); if (_v.z > 1) continue; any = true;
        const sx = (_v.x + 1) / 2 * W, sy = (1 - _v.y) / 2 * H; if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy; } });
    if (any) (window.__chars ||= []).push({ who: C.who, x0, y0, x1, y1 }); }
}

// ───────── run ─────────
// render3d(t) poses the world and sets the camera; the kit renders, tracks the characters and draws subtitles/swirl on top.
// begin() loads the timeline and voices (K.AT, K.PT, K.DUR are ready after it); go() hands the frame loop to the kit.
export async function begin() { K.init(); await K.load(); }
export function go(render3d, ev = [], chars = () => []) {
  K.run(t => { render3d(t); renderer.render(scene, camera); track(...chars(t)); }, ev);
}
// world point → overlay pixel [x, y] (null when behind the camera)
export function toScreen(p) { _v.set(...p).project(camera); if (_v.z > 1) return null; return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H]; }
// a label pinned to a world point, kept inside the safe area of the app feed (x 130–950, y 580–1500)
export function pin(str, p, o = {}) { const s = toScreen(p); if (!s) return; K.tag(str, clamp(s[0] + (o.dx || 0), 150, 930), clamp(s[1] + (o.dy || 0), 600, 1480), { size: 48, fill: '#1b1422', bg: o.bg || '#ffffff', ...o }); }
