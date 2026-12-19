// 3D prototype: the kitchen, a real fridge with food, and the two characters, rendered with three.js (PBR, soft shadows, reflections).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c3'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#e9e2d6');
const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
const camera = new THREE.PerspectiveCamera(30, W / H, .05, 60);

// ───────── materials ─────────
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: 0, ...o });
const glossyWhite = M('#f4f6f8', { roughness: .22 }), fridgeInner = M('#f7fbfd', { roughness: .35 }), steel = M('#c9ced4', { metalness: .9, roughness: .28 });
const glass = new THREE.MeshPhysicalMaterial({ color: '#dff2fb', roughness: .05, transmission: 0, transparent: true, opacity: .35, metalness: 0, clearcoat: 1 });
const shadowAll = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const add = (parent, geo, mat, x = 0, y = 0, z = 0, r = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(...r); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
const box = (w, h, d, r = .01, s = 3) => new RoundedBoxGeometry(w, h, d, s, r);

// canvas textures (wood floor, tiles, labels)
function canvasTex(w, h, draw, repeat = [1, 1]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8; return t; }
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const woodTex = canvasTex(1024, 1024, (g, w, h) => {
  for (let i = 0; i < 8; i++) { const y = i * h / 8; const base = [150 + rnd() * 30, 100 + rnd() * 22, 62 + rnd() * 16];
    g.fillStyle = `rgb(${base.map(Math.round)})`; g.fillRect(0, y, w, h / 8);
    for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(70,40,20,${.05 + rnd() * .08})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const yy = y + rnd() * h / 8; g.moveTo(0, yy); for (let x = 0; x <= w; x += 64) g.lineTo(x, yy + Math.sin(x * .01 + k) * 3); g.stroke(); }
    g.fillStyle = 'rgba(40,22,10,.55)'; g.fillRect(0, y, w, 3); const off = rnd() * w; g.fillRect(off, y, 3, h / 8); }
}, [3, 3]);
const tileTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#d9d4ca'; g.fillRect(0, 0, w, h); const n = 4, s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 238 + rnd() * 10; g.fillStyle = `rgb(${v},${v - 2},${v - 6})`; g.fillRect(i * s + 4, j * s + 4, s - 8, s - 8); } }, [6, 2]);
const label = (bg, fg, text, w = 256, h = 256, extra) => canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); if (extra) extra(g, w, h);
  g.fillStyle = fg; g.font = `800 ${Math.round(h * .22)}px Heebo, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillText(text, w / 2, h * .5); });

// ───────── kitchen ─────────
const room = new THREE.Group(); scene.add(room);
const floor = add(room, new THREE.PlaneGeometry(14, 10), M('#ffffff', { map: woodTex, roughness: .45 }), 0, 0, 0, [-Math.PI / 2, 0, 0]);
add(room, new THREE.PlaneGeometry(14, 5), M('#ece5d8', { roughness: .9 }), 0, 2.5, -1.2);
add(room, new THREE.PlaneGeometry(6, 1.0), M('#ffffff', { map: tileTex, roughness: .18 }), -1.6, 1.42, -1.19);
add(room, box(14, .12, .03, .01), M('#f4f1ea'), 0, .06, -1.18);                                  // skirting
// cabinets + worktop
const cab = new THREE.Group(); room.add(cab); cab.position.set(-2.0, 0, -.88);
for (let i = 0; i < 4; i++) { const x = -1.2 + i * .62;
  add(cab, box(.6, .78, .6, .02), M('#5f7f6f', { roughness: .5 }), x, .47, 0);
  add(cab, box(.52, .66, .02, .01), M('#6c8d7c', { roughness: .45 }), x, .48, .305);
  add(cab, new THREE.CylinderGeometry(.012, .012, .16, 12), steel, x + .18, .7, .33, [0, 0, 0]); }
add(cab, box(2.6, .04, .66, .006), M('#d9d3c8', { roughness: .25 }), -.27, .88, .02);
add(cab, box(2.5, .08, .55, .01), M('#2a2421'), -.27, .04, -.02);
// kettle and fruit bowl on the worktop
const kettle = new THREE.Group(); cab.add(kettle); kettle.position.set(-.9, .9, .05);
add(kettle, new THREE.CylinderGeometry(.08, .1, .22, 32), steel, 0, .11, 0); add(kettle, new THREE.CylinderGeometry(.03, .03, .02, 16), M('#222'), 0, .23, 0);
add(kettle, new THREE.TorusGeometry(.07, .012, 8, 24, Math.PI), M('#222'), -.02, .2, 0, [0, Math.PI / 2, 0]);

// ───────── the fridge ─────────
const F = new THREE.Group(); scene.add(F); F.position.set(.32, 0, -.75);
const FW = .7, FH = 1.8, FD = .68;
// cabinet shell (open at the front of the fridge compartment)
add(F, box(FW, .08, FD, .02), glossyWhite, 0, .04 + .06, 0);                       // bottom
add(F, box(.04, FH - .08, FD, .015), glossyWhite, -FW / 2 + .02, FH / 2 + .04, 0);  // sides
add(F, box(.04, FH - .08, FD, .015), glossyWhite, FW / 2 - .02, FH / 2 + .04, 0);
add(F, box(FW, .05, FD, .02), glossyWhite, 0, FH - .01, 0);                         // top
add(F, box(FW, FH - .1, .03, .01), fridgeInner, 0, FH / 2, -FD / 2 + .015);         // back
add(F, box(FW, .06, .06, .01), M('#2f3337', { roughness: .6 }), 0, .03, FD / 2 - .05); // kick grille
// freezer door (closed) on top
const fz = add(F, box(FW + .01, .5, .05, .02), glossyWhite, 0, FH - .27, FD / 2 + .02);
add(F, box(.03, .26, .03, .012), steel, -FW / 2 + .08, FH - .3, FD / 2 + .065);
add(F, box(FW - .04, .03, FD - .06, .01), fridgeInner, 0, FH - .53, 0);            // divider
// interior light
const lamp = new THREE.PointLight('#fff3d6', 1.6, 1.4, 2); lamp.position.set(0, FH - .62, .1); F.add(lamp);
add(F, box(.18, .02, .04, .008), new THREE.MeshStandardMaterial({ color: '#fff6dc', emissive: '#fff1c8', emissiveIntensity: 2 }), 0, FH - .565, .05);
// glass shelves
for (const y of [1.0, .72, .46]) { add(F, box(FW - .08, .012, FD - .08, .004), glass, 0, y, .0); add(F, box(FW - .08, .018, .012, .004), M('#b8c4cc', { roughness: .3 }), 0, y, FD / 2 - .05); }
// crisper drawers
for (const x of [-.16, .16]) { add(F, box(.3, .22, FD - .1, .015), new THREE.MeshPhysicalMaterial({ color: '#e6f4fa', transparent: true, opacity: .55, roughness: .15 }), x, .3, 0); add(F, box(.12, .025, .02, .008), steel, x, .38, FD / 2 - .04); }

// food: milk carton, jam jar, yoghurts, cheese, eggs, apples, wine bottle, juice, lettuce, carrots
function carton(x, y, z) { const g = new THREE.Group(); F.add(g); g.position.set(x, y, z);
  const tex = label('#fbfbf6', '#2468c4', 'חלב', 256, 512, (c, w, h) => { c.fillStyle = '#2f78d6'; c.fillRect(0, h * .62, w, h * .2); c.fillStyle = '#fff'; c.font = '800 70px Heebo'; c.textAlign = 'center'; c.fillText('3%', w / 2, h * .74); });
  add(g, new THREE.BoxGeometry(.09, .2, .09), M('#ffffff', { map: tex, roughness: .6 }), 0, .1, 0);
  const roof = new THREE.CylinderGeometry(.0, .066, .05, 4, 1); add(g, roof, M('#f2f2ee'), 0, .225, 0, [0, Math.PI / 4, 0]); add(g, new THREE.BoxGeometry(.09, .025, .006), M('#f2f2ee'), 0, .26, 0); return g; }
function jar(x, y, z, col = '#b8222a') { const g = new THREE.Group(); F.add(g); g.position.set(x, y, z);
  add(g, new THREE.CylinderGeometry(.045, .045, .1, 32), new THREE.MeshPhysicalMaterial({ color: col, roughness: .1, clearcoat: 1, transparent: true, opacity: .92 }), 0, .05, 0);
  add(g, new THREE.CylinderGeometry(.048, .048, .025, 32), M('#d23b2c', { roughness: .35 }), 0, .112, 0);
  add(g, new THREE.CylinderGeometry(.046, .046, .04, 32, 1, true), M('#fff', { map: label('#f7efe0', '#7a1a1a', 'ריבה', 256, 128) }), 0, .05, 0); return g; }
function yoghurt(x, y, z, col) { const g = new THREE.Group(); F.add(g); g.position.set(x, y, z);
  add(g, new THREE.CylinderGeometry(.035, .028, .075, 24), M('#ffffff', { roughness: .4 }), 0, .037, 0);
  add(g, new THREE.CylinderGeometry(.03, .03, .03, 24, 1, true), M(col), 0, .04, 0);
  add(g, new THREE.CylinderGeometry(.037, .037, .004, 24), M('#c9ccd1', { metalness: .9, roughness: .3 }), 0, .077, 0); return g; }
function bottle(parent, x, y, z, liquid, h = .26, r = .035, capCol = '#2a62c9', glassy = true) { const g = new THREE.Group(); parent.add(g); g.position.set(x, y, z);
  const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20, yy = u * h; let rr = r; if (u > .62) rr = r * (1 - (u - .62) / .38 * .62); if (u > .92) rr = r * .36; pts.push(new THREE.Vector2(rr, yy)); }
  add(g, new THREE.LatheGeometry(pts, 32), new THREE.MeshPhysicalMaterial({ color: liquid, roughness: .08, clearcoat: 1, transparent: glassy, opacity: glassy ? .85 : 1 }), 0, 0, 0);
  add(g, new THREE.CylinderGeometry(r * .4, r * .4, .02, 16), M(capCol, { roughness: .4 }), 0, h + .008, 0);
  add(g, new THREE.CylinderGeometry(r * 1.01, r * 1.01, h * .28, 32, 1, true), M('#ffffff', { roughness: .5 }), 0, h * .3, 0); return g; }
function apple(x, y, z, col) { const g = new THREE.Group(); F.add(g); g.position.set(x, y, z);
  const s = add(g, new THREE.SphereGeometry(.04, 32, 24), new THREE.MeshPhysicalMaterial({ color: col, roughness: .3, clearcoat: .6 }), 0, .036, 0); s.scale.set(1, .9, 1);
  add(g, new THREE.CylinderGeometry(.003, .004, .025, 8), M('#5a3a1f'), .002, .08, 0, [0, 0, .2]);
  const leaf = add(g, new THREE.SphereGeometry(.014, 12, 8), M('#4f9a35'), .015, .082, 0); leaf.scale.set(1.4, .3, .7); return g; }
carton(-.2, 1.006, .02); jar(-.06, 1.006, .03); yoghurt(.08, 1.006, .08, '#e2457a'); yoghurt(.17, 1.006, .06, '#f2b134');
// cheese wedge
{ const sh = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(.16, 0), new THREE.Vector2(0, .08)]); const geo = new THREE.ExtrudeGeometry(sh, { depth: .09, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 2 });
  add(F, geo, M('#f3c23a', { roughness: .55 }), -.26, .726, .0); }
// egg tray
{ const g = new THREE.Group(); F.add(g); g.position.set(.06, .726, .05); add(g, box(.2, .025, .1, .006), M('#e3d7bd', { roughness: .9 }), 0, .012, 0);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const e = add(g, new THREE.SphereGeometry(.02, 20, 16), M('#f1e4cc', { roughness: .65 }), -.075 + i * .05, .04, -.025 + j * .05); e.scale.set(1, 1.3, 1); } }
apple(-.24, .466, .06, '#c7262a'); apple(-.16, .466, .09, '#d7362b'); apple(-.2, .5, .02, '#7cb63a');
{ const wb = bottle(F, .05, .5, .02, '#5a1027', .3, .035, '#3a0a18', false); wb.rotation.z = Math.PI / 2; wb.position.set(.2, .505, .03); }
// lettuce and carrots in the crispers
{ const g = new THREE.Group(); F.add(g); g.position.set(-.16, .22, .05); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const l = add(g, new THREE.SphereGeometry(.05, 16, 12), M(i % 2 ? '#6fbf4a' : '#5aa83b', { roughness: .6 }), Math.cos(a) * .04, .06 + (i % 3) * .01, Math.sin(a) * .04); l.scale.set(1, .7, 1); } }
for (let i = 0; i < 4; i++) { const c = add(F, new THREE.ConeGeometry(.016, .17, 16), M('#ee7d1f', { roughness: .5 }), .1 + i * .045, .3, .05 - i * .01, [0, 0, Math.PI - .25 + i * .1]); add(F, new THREE.ConeGeometry(.012, .06, 8), M('#4e9b2f'), .1 + i * .045 - Math.sin(-.25 + i * .1) * .11, .4, .05 - i * .01); }

// the open door: hinge on the right, swung toward the camera, with door bins and bottles
const doorPivot = new THREE.Group(); F.add(doorPivot); doorPivot.position.set(FW / 2, 0, FD / 2); doorPivot.rotation.y = -2.15;
const door = new THREE.Group(); doorPivot.add(door); door.position.set(-FW / 2, 0, 0);
add(door, box(FW, 1.22, .06, .02), glossyWhite, 0, .7, .03);
add(door, box(FW - .05, 1.16, .012, .01), M('#8a939b', { roughness: .7 }), 0, .7, -.002);   // gasket
add(door, box(FW - .1, 1.1, .01, .01), fridgeInner, 0, .7, -.008);
for (const [y, items] of [[1.0, [['#f1e4cc', 'egg']]], [.7, [['#f6a31c'], ['#ffffff']]], [.4, [['#9fd6f2'], ['#3e8f4a']]]]) {
  add(door, box(FW - .12, .09, .1, .01), new THREE.MeshPhysicalMaterial({ color: '#e8f5fb', transparent: true, opacity: .6, roughness: .1 }), 0, y, -.06);
  items.forEach(([col, kind], i) => { if (kind === 'egg') { for (let k = 0; k < 5; k++) { const e = add(door, new THREE.SphereGeometry(.02, 16, 12), M(col, { roughness: .65 }), -.2 + k * .1, y + .06, -.06); e.scale.set(1, 1.3, 1); } return; }
    bottle(door, -.12 + i * .2, y - .04, -.06, col, .24, .032, i ? '#d23b2c' : '#2a62c9'); });
}
add(door, box(.03, .5, .03, .012), steel, FW / 2 - .06, .9, .075);   // handle on the outside face

// ───────── characters ─────────
function makeCube() { const g = new THREE.Group();
  const body = M('#ef8a7c', { roughness: .4 });
  add(g, box(.5, .46, .46, .09, 5), body, 0, .37, 0);
  add(g, box(.56, .08, .52, .04, 4), M('#f7c3b8', { roughness: .45 }), 0, .64, 0);       // lid
  for (const sx of [-1, 1]) { add(g, new THREE.CapsuleGeometry(.035, .1, 6, 12), body, sx * .12, .08, 0);                 // legs
    add(g, new THREE.CapsuleGeometry(.03, .16, 6, 12), body, sx * .3, .36, .05, [0, 0, sx * .7]);                           // arms
    const ew = add(g, new THREE.SphereGeometry(.07, 24, 18), M('#ffffff', { roughness: .2 }), sx * .11, .42, .225); ew.scale.set(1, .9, .4);
    add(g, new THREE.SphereGeometry(.025, 16, 12), M('#1b1422', { roughness: .2 }), sx * .11 + .015, .41, .255);
    const lid = add(g, new THREE.SphereGeometry(.072, 24, 18, 0, Math.PI * 2, 0, Math.PI / 2.4), M('#e47b6d', { roughness: .4 }), sx * .11, .42, .226); lid.scale.set(1, .9, .42); lid.rotation.x = -.15; }
  add(g, box(.08, .012, .01, .004), M('#3a1420'), 0, .3, .232);
  return shadowAll(g); }
function makeGuy() { const g = new THREE.Group();
  const skin = M('#e7b08a', { roughness: .55 }), sweater = M('#c98d22', { roughness: .85 }), pants = M('#6b7446', { roughness: .8 }), hair = M('#3b2417', { roughness: .7 });
  for (const sx of [-1, 1]) { add(g, new THREE.CapsuleGeometry(.07, .5, 8, 16), pants, sx * .09, .36, 0);
    add(g, box(.12, .07, .22, .03), M('#5a3a26', { roughness: .5 }), sx * .09, .035, .04); }
  { const tr = add(g, new THREE.CapsuleGeometry(.17, .34, 10, 24), sweater, 0, .9, 0); tr.scale.set(1, 1, .8); }                                    // torso
  for (let i = 0; i < 7; i++) add(g, new THREE.CylinderGeometry(.006, .006, .3, 6), M('#b9831f', { roughness: .9 }), -.12 + i * .04, .9, .14);  // ribbing
  add(g, new THREE.CylinderGeometry(.07, .08, .08, 16), skin, 0, 1.2, 0);                                    // neck
  add(g, new THREE.CapsuleGeometry(.055, .38, 8, 16), sweater, .25, .98, 0, [0, 0, .25]);                    // left arm
  add(g, new THREE.SphereGeometry(.06, 16, 12), skin, .31, .74, 0);
  const up = new THREE.Group(); g.add(up); up.position.set(-.22, 1.1, 0); up.rotation.z = .45;              // waving arm
  add(up, new THREE.CapsuleGeometry(.055, .38, 8, 16), sweater, 0, .2, 0); add(up, new THREE.SphereGeometry(.065, 16, 12), skin, 0, .45, 0);
  const head = new THREE.Group(); g.add(head); head.position.set(0, 1.48, 0);
  const hd = add(head, new THREE.SphereGeometry(.24, 40, 32), skin, 0, 0, 0); hd.scale.set(1, 1.05, .95);
  for (let i = 0; i < 46; i++) { const a = rnd() * Math.PI * 2, b = rnd() * 1.3; const r = .25; add(head, new THREE.SphereGeometry(.075 + rnd() * .03, 16, 12), hair, Math.cos(a) * Math.sin(b) * r, Math.cos(b) * r * .95 + .04, Math.sin(a) * Math.sin(b) * r * .9 - .03); }
  for (const sx of [-1, 1]) { const e = add(head, new THREE.SphereGeometry(.055, 24, 18), M('#ffffff', { roughness: .2 }), sx * .09, .0, .2); e.scale.set(1, 1, .5);
    add(head, new THREE.SphereGeometry(.02, 12, 10), M('#1b1422'), sx * .09 + .01, .0, .228);
    add(head, new THREE.TorusGeometry(.068, .011, 12, 32), M('#3a2a20', { roughness: .3, metalness: .2 }), sx * .09, .0, .225); }
  add(head, new THREE.CylinderGeometry(.008, .008, .05, 8), M('#3a2a20'), 0, .01, .232, [0, 0, Math.PI / 2]);
  add(head, new THREE.SphereGeometry(.03, 16, 12), M('#dc9e78'), 0, -.07, .235);
  const mouth = add(head, new THREE.TorusGeometry(.05, .01, 8, 24, Math.PI), M('#6a2232'), 0, -.12, .215, [0, 0, Math.PI]);
  return shadowAll(g); }
const cube = makeCube(); scene.add(cube); cube.position.set(-.62, 0, .35); cube.rotation.y = .35; cube.scale.setScalar(.72);
const guy = makeGuy(); scene.add(guy); guy.position.set(-.3, 0, .05); guy.rotation.y = .2;

// ───────── light ─────────
scene.add(new THREE.HemisphereLight('#fff6e8', '#8a6a4a', .55));
const sun = new THREE.DirectionalLight('#fff0d8', 2.4); sun.position.set(-3, 4.5, 3.5); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -1, near: .5, far: 12 }); sun.shadow.radius = 4; sun.shadow.bias = -.0004; scene.add(sun);
const fill = new THREE.DirectionalLight('#dfe9ff', .5); fill.position.set(3, 2, 4); scene.add(fill);
shadowAll(F); shadowAll(room);

// ───────── time ─────────
window.DUR = 8;
window.render = t => {
  const k = t / 8;
  camera.position.set(.02 + Math.sin(k * 1.2) * .12, 1.15, 6.3 - k * .3); camera.lookAt(.02, 1.0, -.2);
  doorPivot.rotation.y = -2.15 + Math.sin(t * .7) * .03;
  guy.children.forEach(() => {}); guy.position.y = Math.abs(Math.sin(t * 3)) * .005;
  renderer.render(scene, camera);
};
document.fonts.load('800 40px Heebo').finally(() => { window.render(0); window.READY = true; });
