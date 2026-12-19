// מנעול צילינדר: קוד של גבהים. 60 שניות, 1080×1920, סגנון "מנגנון בקידוד צבעים".
// המנעול אמיתי במידותיו (מ"מ): גליל ברדיוס 6.5, חמישה קידוחים במרווח 5, פיני מפתח באורך שנגזר מקוד המפתח.
// גובה כל פין בכל רגע מחושב מפרופיל השיניים של המפתח שמתחתיו; הלשון נעה לפי קצה הזיז.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { Brush, Evaluator, SUBTRACTION, ADDITION } from 'three-bvh-csg';

THREE.ColorManagement.enabled = false;
const QS = new URLSearchParams(location.search);
const TL = await (await fetch('timeline.json')).json();
const CUES = await (await fetch('cues.json')).json();
const W = innerWidth, H = innerHeight, PR = +(QS.get('pr') || 2), TAU = Math.PI * 2;
const DUR = TL.dur, BEAT = 60 / TL.bpm;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = u => u * u * (3 - 2 * u);
const eo = u => 1 - Math.pow(1 - u, 3);
const eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const lerp = (a, b, u) => a + (b - a) * u;

const PAL = { paper: '#F3F0EA', neutral: '#DDD8CF', ink: '#25282D', grey: '#7A756D',
  power: '#E6B94F', trans: '#79B09F', reg: '#8A97D4', accent: '#E8472A' };

// ───────────── המנעול: מידות ─────────────
const RP = 6.5;                               // רדיוס הגליל = גובה קו הגזירה
const PX = [8, 13, 18, 23, 28];               // מיקומי הקידוחים
const REST = -1.9;                            // תחתית הקידוח בגליל
const LD = 5;                                 // אורך הפין העליון
const CH_TOP = 20.5;
const CODE_OK = [3, 7, 2, 8, 5], CODE_BAD = [3, 7, 5, 8, 5];
const cutY = c => 2.2 - 0.45 * c;             // גובה תחתית השן לפי ספרת הקוד
const LK = CODE_OK.map(c => RP - cutY(c));    // אורך פין המפתח: מגיע בדיוק לקו עם המפתח הנכון
function keyTop(code, x) {                    // פרופיל הקצה העליון של להב המפתח
  let y = 2.5;
  for (let i = 0; i < 5; i++) y = Math.min(y, cutY(code[i]) + Math.max(0, Math.abs(x - PX[i]) - .6));
  if (x > 29.5) y = Math.min(y, 2.5 - (x - 29.5) * 2.4);
  return y;
}
const keyBot = x => -4.5 + Math.max(0, x - 30.5) * .6;
function pinBottom(code, d, i) {              // d = היסט המפתח (0 = בפנים עד הסוף)
  let y = REST; const xl = PX[i] - d;
  for (let s = -.7; s <= .7001; s += .1) { const x = xl + s; if (x < 32 && x > -4) y = Math.max(y, keyTop(code, x) - Math.abs(s) * .8); }
  return y;
}

// ───────────── ציר הזמן של התנועה ─────────────
const T = { in1: [.3, 2.4], try1: [3.6, 4.2], cut: [6.0, 8.4], dyeKey: 9.0, dyePlug: 10.2, shear: 13.8,
  dyePin: [16.8, 17.4, 18.0, 18.6, 19.2], dyeSpring: 20.4, accent: 25.2, try2: [28.2, 28.8], accentOff: 30.9,
  out1: [31.2, 32.4], in2a: [33.6, 37.2], in2b: [37.8, 39.0], align: 39.0, turn: [42.6, 44.4], dyeCam: 43.2, code: 46.8,
  digits: [49.2, 49.5, 49.8, 50.1, 50.4], levels: 50.4, big: 52.2, head: 55.8 };
const OUT = -80;
function keyD(t) {
  if (t < T.out1[0]) return lerp(-46, 0, eo(seg(t, ...T.in1)));
  if (t < T.out1[1]) return lerp(0, OUT, ss(seg(t, ...T.out1)) ** 1.6);
  if (t < T.code) return t < T.in2a[1] + .001 ? lerp(OUT, -2.6, eo(seg(t, ...T.in2a))) : lerp(-2.6, 0, ss(seg(t, ...T.in2b)));
  return 0;
}
const keyCode = t => t < (T.out1[1] + T.in2a[0]) / 2 ? CODE_BAD : CODE_OK;
function jolt(t, a, b, amp) { if (t < a || t > b + .7) return 0; return t < b ? amp * eo(seg(t, a, b)) * (.6 + .4 * seg(t, a, b)) : amp * (1 - ss(seg(t, b + .15, b + .7))); }
function plugAngle(t) {
  return -(jolt(t, ...T.try1, .05) + jolt(t, ...T.try2, .035)) - (Math.PI / 2) * eio(seg(t, ...T.turn));
}

// ───────────── מרנדר ─────────────
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.setClearColor(new THREE.Color(PAL.paper), 1);
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(24, W / H, 20, 900);
const RW = W * PR, RH = H * PR;

// ───────────── חומר: צל רך בשני גוונים, חזית צבע, פני חתך מקווקווים ─────────────
const LIGHT = { value: new THREE.Vector3(-.45, 1.0, .75).normalize() };
const uProj = { value: camera.projectionMatrix };
const planeBody = { value: new THREE.Vector4(0, 0, 1, -100) };   // משליכים את z > c
const VS = `
  varying vec3 vN; varying vec3 vW;
  void main(){
    vN = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.); vW = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`;
const CAP = `
  uniform vec4 P; uniform float cut; uniform mat4 uProj;
  vec3 capPoint(){
    vec3 rd = normalize(vW - cameraPosition);
    float s = -(dot(P.xyz, cameraPosition) + P.w) / dot(P.xyz, rd);
    return cameraPosition + rd * s;
  }
  float depthOf(vec3 p){ vec4 c = uProj * viewMatrix * vec4(p, 1.); return (c.z / c.w) * .5 + .5; }`;
const FS = `
  uniform vec3 colA, colB, colC, mcol, Ld, O, O2; uniform float R, R2, mute, hdir;
  varying vec3 vN; varying vec3 vW;
  ${CAP}
  vec3 cel(vec3 col, float d){
    float lit = smoothstep(0.02, 0.30, d);
    float deep = smoothstep(-0.55, -0.05, d);
    vec3 shade = col * vec3(.80, .80, .86) * mix(.90, 1., deep);
    vec3 c = mix(shade, col, lit);
    return mix(c, min(col * 1.04 + .015, vec3(1.)), smoothstep(.85, .97, d) * .6);
  }
  vec3 front(vec3 a, vec3 b, vec3 o, float r){
    float dd = distance(vW, o);
    float k = 1. - smoothstep(r - .05, r + .05, dd);
    float rim = smoothstep(r - .55, r - .04, dd) * k;
    vec3 c = mix(a, b, k);
    return mix(c, min(b * 1.10 + .10, vec3(1.)), rim * .55);
  }
  void main(){
    if (cut > .5 && dot(P.xyz, vW) + P.w > 0.) discard;
    vec3 col = front(colA, colB, O, R);
    col = mix(col, mcol, mute);
    col = front(col, colC, O2, R2);
    if (!gl_FrontFacing && cut > .5) {
      vec3 hp = capPoint();
      float u = hp.x + hdir * hp.y;
      float f = abs(fract(u / .95) - .5);
      float line = 1. - smoothstep(.10, .16, f);
      vec3 base = mix(col, vec3(1.), .18);
      gl_FragColor = vec4(mix(base, col * .55, line * .85), 1.);
      return;
    }
    vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
    gl_FragColor = vec4(cel(col, dot(n, Ld)), 1.);
  }`;
const FSN = `
  varying vec3 vN; varying vec3 vW;
  ${CAP}
  void main(){
    if (cut > .5 && dot(P.xyz, vW) + P.w > 0.) discard;
    vec3 n = normalize(vN); vec3 p = vW;
    if (!gl_FrontFacing) { if (cut > .5) { n = P.xyz; p = capPoint(); } else n = -n; }
    vec3 v = normalize(mat3(viewMatrix) * n);
    gl_FragColor = vec4(v * .5 + .5, -(viewMatrix * vec4(p, 1.)).z / 900.);
  }`;

const parts = [];
function part(geo, hex, o = {}) {
  const u = { colA: { value: new THREE.Color(PAL.neutral) }, colB: { value: new THREE.Color(hex) }, colC: { value: new THREE.Color(PAL.accent) },
    mcol: { value: new THREE.Color(PAL.neutral) }, O: { value: new THREE.Vector3() }, O2: { value: new THREE.Vector3() },
    R: { value: -1 }, R2: { value: -1 }, mute: { value: 0 }, hdir: { value: o.hdir ?? 1 },
    Ld: LIGHT, uProj, P: o.cut ? planeBody : { value: new THREE.Vector4(0, 0, 1, -1e4) }, cut: { value: o.cut ? 1 : 0 } };
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide }));
  m.userData.nm = new THREE.ShaderMaterial({ uniforms: { P: u.P, cut: u.cut, uProj }, vertexShader: VS, fragmentShader: FSN, side: THREE.DoubleSide });
  m.userData.u = u; m.userData.focus = o.focus || '';
  (o.parent || scene).add(m); parts.push(m); return m;
}

// ───────────── גאומטריה ─────────────
const csg = new Evaluator(); csg.useGroups = false; csg.attributes = ['position', 'normal'];
const xCyl = (r, len, cx, seg = 64) => { const g = new THREE.CylinderGeometry(r, r, len, seg); g.rotateZ(Math.PI / 2); g.translate(cx, 0, 0); return g; };
const yCyl = (r, y0, y1, x, seg = 32) => { const g = new THREE.CylinderGeometry(r, r, y1 - y0, seg); g.translate(x, (y0 + y1) / 2, 0); return g; };
const box = (x0, x1, y0, y1, z0, z1) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return g; };
const brush = g => { const b = new Brush(g); b.updateMatrixWorld(); return b; };
const op = (a, g, o) => csg.evaluate(a, brush(g), o);
function finish(b) { const g = b.geometry.clone(); g.deleteAttribute('uv'); return g; }

// גוף: גליל חיצוני + בית הפינים, פחות קדח הגליל וחמישה קידוחים
const bodyShape = new THREE.Shape(); { const a = Math.asin(.4);      // פרופיל (−z, y): עיגול ברדיוס 10 ומעליו בית הפינים ברוחב 8
  bodyShape.moveTo(4, 21.5); bodyShape.lineTo(-4, 21.5); bodyShape.lineTo(-4, 10 * Math.cos(a));
  bodyShape.absarc(0, 0, 10, Math.PI / 2 + a, Math.PI / 2 - a + TAU, false); bodyShape.lineTo(4, 21.5); }
const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, { depth: 32, bevelEnabled: false, curveSegments: 72 }); bodyGeo.rotateY(Math.PI / 2);
let body = brush(bodyGeo);
body = op(body, xCyl(RP + .12, 40, 16, 72), SUBTRACTION);
for (const x of PX) body = op(body, yCyl(1.65, 0, CH_TOP, x), SUBTRACTION);
const mBody = part(finish(body), PAL.neutral, { cut: true, hdir: 1 });

// גליל: מסתובב סביב ציר x; חריץ מפתח וחמישה קידוחים
const plugG = new THREE.Group(); scene.add(plugG);
let plug = brush(xCyl(RP, 34.5, 15.75, 72));
plug = op(plug, box(-3, 32.3, -5.2, 2.8, -1.15, 1.15), SUBTRACTION);
for (const x of PX) plug = op(plug, yCyl(1.65, REST, 8, x), SUBTRACTION);
const mPlug = part(finish(plug), PAL.trans, { cut: true, hdir: -1, parent: plugG });

// מפתחות
function keyGeo(code) {
  const s = new THREE.Shape();
  s.moveTo(-5, 2.5);
  for (let x = -4.9; x <= 32.001; x += .1) s.lineTo(x, x < 0 ? 2.5 : keyTop(code, x));
  for (let x = 32; x >= -5; x -= .5) s.lineTo(x, keyBot(x));
  s.absarc(-13, -1, Math.hypot(8, 3.5), -Math.atan2(3.5, 8), Math.atan2(3.5, 8), true);
  const h = new THREE.Path(); h.absarc(-16.5, -1, 2.6, 0, TAU, true); s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth: 2, bevelEnabled: false, curveSegments: 48 }); g.translate(0, 0, -1); g.deleteAttribute('uv'); return g;
}
const keyG = new THREE.Group(); plugG.add(keyG);
const mKeyBad = part(keyGeo(CODE_BAD), PAL.power, { parent: keyG, focus: 'key' });
const mKeyOk = part(keyGeo(CODE_OK), PAL.power, { parent: keyG, focus: 'key' });

// פינים וקפיצים
const mKP = [], mDP = [], mSP = [];
function keyPinGeo(L) { const g = new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(.45, 0), new THREE.Vector2(1.5, 1.3), new THREE.Vector2(1.5, L), new THREE.Vector2(0, L)], 32); return g; }
const springCache = new Map();
function springGeo(len, turns = 5.5, r = 1.18, wire = .3) {
  const key = Math.round(len * 20); if (springCache.has(key)) return springCache.get(key);
  const pts = [], n = Math.round(turns * 20); len = key / 20;
  for (let i = 0; i <= n; i++) { const a = i / 20 * TAU; pts.push(new THREE.Vector3(Math.cos(a) * r, wire + (len - 2 * wire) * i / n, Math.sin(a) * r)); }
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, wire, 8, false); g.deleteAttribute('uv'); springCache.set(key, g); return g;
}
for (let i = 0; i < 5; i++) {
  mKP.push(part(keyPinGeo(LK[i]), PAL.reg, { parent: plugG, focus: 'pin' + i }));
  mDP.push(part(yCyl(1.5, 0, LD, 0), PAL.reg, { focus: 'pin' + i }));
  mSP.push(part(springGeo(8), PAL.reg, { focus: 'spring' }));
  mKP[i].position.x = mDP[i].position.x = mSP[i].position.x = PX[i];
}

// זיז, לשון ומשקוף
function hull(pts) { pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = []; for (const p of pts) { while (lo.length > 1 && cr(lo.at(-2), lo.at(-1), p) <= 0) lo.pop(); lo.push(p); }
  for (const p of pts.slice().reverse()) { while (up.length > 1 && cr(up.at(-2), up.at(-1), p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); }
const RL = 11, LOBE0 = [-Math.SQRT1_2, -Math.SQRT1_2];       // כיוון הזיז (y, z) במצב נעול
{ const pts = []; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU; pts.push([Math.cos(a) * 5, Math.sin(a) * 5]); pts.push([-LOBE0[1] * (RL - 1.5) + Math.cos(a) * 1.5, LOBE0[0] * (RL - 1.5) + Math.sin(a) * 1.5]); }
  const s = new THREE.Shape(hull(pts).map(p => new THREE.Vector2(p[0], p[1])));
  var camGeo = new THREE.ExtrudeGeometry(s, { depth: 2.6, bevelEnabled: false }); camGeo.rotateY(Math.PI / 2); camGeo.translate(33.2, 0, 0); camGeo.deleteAttribute('uv'); }
const mCam = part(camGeo, PAL.trans, { parent: plugG, focus: 'cam' });
const lobeZ = th => { const c = Math.cos(th), s = Math.sin(th); return (LOBE0[0] * s + LOBE0[1] * c) * (RL - 1.5); };
const Z0 = lobeZ(0);
let bolt = brush(box(33, 36, -13.4, -6.6, Z0 - 34, Z0 + 7));
bolt = op(bolt, box(32, 37, -12.6, -5, Z0 - 1.9, Z0 + 1.9), SUBTRACTION);
const mBolt = part(finish(bolt), PAL.trans, { focus: 'cam' });
let strike = brush(box(30, 39, -17.5, -2.5, Z0 - 46, Z0 - 27));
strike = op(strike, box(32.6, 36.4, -13.8, -6.2, Z0 - 40, Z0 - 20), SUBTRACTION);
const mStrike = part(finish(strike), PAL.neutral);

// ───────────── קווי מתאר בצבע החלק ─────────────
const rtC = new THREE.WebGLRenderTarget(RW, RH, { depthBuffer: true });
const rtN = new THREE.WebGLRenderTarget(RW, RH, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const quad = new FullScreenQuad(new THREE.ShaderMaterial({
  uniforms: { tCol: { value: rtC.texture }, tN: { value: rtN.texture }, px: { value: new THREE.Vector2(1 / RW, 1 / RH) },
    near: { value: camera.near }, far: { value: camera.far }, rD: { value: +(QS.get('rD') || 2.4) }, rN: { value: 1.6 }, kD: { value: +(QS.get('kD') || .0016) }, ink: { value: new THREE.Color(PAL.ink) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
  fragmentShader: `
  varying vec2 vUv;
  uniform sampler2D tCol, tN; uniform vec2 px; uniform float near, far, rD, rN, kD; uniform vec3 ink;
  float lz(vec2 uv){ return texture2D(tN, uv).a * 900.; }
  vec3 nn(vec2 uv){ return texture2D(tN, uv).xyz * 2. - 1.; }
  vec4 one(vec2 uv){
    vec3 col = texture2D(tCol, uv).rgb;
    float zc = lz(uv);
    if (zc > far * .98) return vec4(col, 1.);
    vec3 nc = nn(uv); float e = 0.;
    vec2 dirs[4]; dirs[0] = vec2(1., 0.); dirs[1] = vec2(0., 1.); dirs[2] = vec2(.7071, .7071); dirs[3] = vec2(.7071, -.7071);
    float thr = kD * zc;
    for (int i = 0; i < 4; i++) {
      vec2 o = dirs[i] * px * rD;
      float lap = lz(uv + o) + lz(uv - o) - 2. * zc;
      e = max(e, smoothstep(thr, thr * 2.2, lap));
      vec2 on = dirs[i] * px * rN;
      float dn = max(1. - dot(nc, nn(uv + on)), 1. - dot(nc, nn(uv - on)));
      float zn = abs(lz(uv + on) - zc);
      e = max(e, smoothstep(.30, .55, dn) * (1. - smoothstep(thr, thr * 3., zn)) * .85);
    }
    return vec4(mix(col, mix(col * .52, ink, .28), e), 1.);
  }
  void main(){ gl_FragColor = one(vUv); }`, depthTest: false, depthWrite: false }));
const rtF = new THREE.WebGLRenderTarget(RW, RH);
rtF.texture.minFilter = THREE.LinearFilter; rtF.texture.magFilter = THREE.LinearFilter;
const down = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { t: { value: rtF.texture }, px: { value: new THREE.Vector2(1 / RW, 1 / RH) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
  fragmentShader: `varying vec2 vUv; uniform sampler2D t; uniform vec2 px;
    void main(){ vec3 c = vec3(0.); for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) c += texture2D(t, vUv + (vec2(float(i), float(j)) - .5) * px).rgb; gl_FragColor = vec4(c * .25, 1.); }`, depthTest: false, depthWrite: false }));
function draw() {
  renderer.setRenderTarget(rtC); renderer.setClearColor(new THREE.Color(PAL.paper), 1); renderer.clear(); renderer.render(scene, camera);
  for (const m of parts) { m.userData.cm = m.material; m.material = m.userData.nm; }
  renderer.setClearColor(0x8080ff, 1); renderer.setRenderTarget(rtN); renderer.clear(); renderer.render(scene, camera);
  for (const m of parts) m.material = m.userData.cm;
  renderer.setRenderTarget(rtF); quad.render(renderer);
  renderer.setRenderTarget(null); down.render(renderer);
}

// ───────────── מצלמה ─────────────
// [זמן, מיקום, מטרה]; בין מפתחות: החלקה רכה. "cut" = חיתוך חד.
const SIDE = 268;
const CAMS = [
  [0, [-128, 78, 196], [3, 3, 0]],
  [5.4, [-112, 70, 208], [5, 3, 0]],
  [9.0, [8, 2, SIDE], [8, -3, 0]],
  [16.2, [8, 2, SIDE - 6], [8, -3, 0]],
  [23.2, [14, 3, 214], [14, 0, 0]],
  [25.6, [17, 3.2, 168], [17, 1.8, 0]],
  [30.8, [17.6, 3.2, 162], [17.6, 1.8, 0]],
  [33.4, [3, 2, 236], [4, -1, 0]],
  [37.2, [13, 3, 190], [13, 1, 0]],
  [39.0, [17, 3.2, 165], [17, 1.8, 0]],
  [42.4, [17, 3.2, 160], [17, 1.8, 0]],
  [44.6, [150, 46, 168], [26, -3, -6]],
  [46.78, [158, 50, 160], [26, -3, -8]],
  [46.8, [5, 0, 250], [5, -9, 0], 'cut'],
  [60, [5, 0, 242], [5, -9, 0]],
];
const vP = new THREE.Vector3(), vQ = new THREE.Vector3();
function setCam(t) {
  let i = 0; while (i < CAMS.length - 2 && t >= CAMS[i + 1][0]) i++;
  const a = CAMS[i], b = CAMS[i + 1], u = b[3] === 'cut' ? 0 : ss(seg(t, a[0], b[0]));
  const A = t >= b[0] ? b : a;
  vP.fromArray(A[1]).lerp(new THREE.Vector3().fromArray(b[1]), t >= b[0] ? 0 : u);
  vQ.fromArray(A[2]).lerp(new THREE.Vector3().fromArray(b[2]), t >= b[0] ? 0 : u);
  camera.position.copy(vP); camera.lookAt(vQ); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
}
const _v = new THREE.Vector3();
const proj = (x, y, z = 0) => { _v.set(x, y, z).project(camera); return [(_v.x * .5 + .5) * W, (-_v.y * .5 + .5) * H]; };

// ───────────── שכבת הטקסט ─────────────
const ov = document.getElementById('ov'), svg = document.getElementById('lines');
svg.setAttribute('width', W); svg.setAttribute('height', H);
const el = (cls, html = '') => { const d = document.createElement('div'); d.className = 'abs ' + cls; d.innerHTML = html; d.style.opacity = 0; ov.appendChild(d); return d; };
const sv = (tag, at = {}) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) n.setAttribute(k, at[k]); svg.appendChild(n); return n; };
const fig = el('fig');
const FIGS = [[0, 'FIG. 1 · CYLINDER LOCK'], [6.6, 'FIG. 2 · SECTION A–A'], [23.4, 'FIG. 3 · SHEAR LINE'], [31.2, 'FIG. 4 · KEY BITTING'], [42.6, 'FIG. 5 · CAM AND BOLT'], [46.8, 'FIG. 6 · KEY CODE']];
const sub = el('sub');
const head = el('head', 'כל מפתח הוא<br>קוד של גבהים.');
const big = el('big', '≈100,000'), bigsub = el('bigsub', '5 פינים × 10 גבהים = צירופים אפשריים');
const shear = sv('line', { stroke: PAL.ink, 'stroke-width': 3, 'stroke-dasharray': '14 9', 'stroke-linecap': 'round' });
const shearTag = el('tag', 'A');
// תוויות: [מזהה, התחלה, סוף, כותרת, שורה, נקודה בעולם (פונקציה), מיקום התווית (px, פינה ימנית תחתונה), צבע]
const LABELS = [
  ['plug', 10.4, 12.7, 'גליל', 'החלק שמסתובב', () => [20, -3.6, 0], [1010, 400], PAL.trans],
  ['body', 12.7, 13.9, 'גוף קבוע', 'לא זז', () => [3.5, 15, 0], [640, 400], PAL.grey],
  ['shear', 14.0, 16.3, 'קו הגזירה', 'הגבול בין הגליל לגוף', () => [30.5, RP, 0], [1010, 400], PAL.ink],
  ['pins', 19.3, 21.1, 'זוג פינים', 'בכל קידוח, אחד מעל השני', () => [PX[3], 4.6, 1.5], [1010, 400], PAL.reg],
  ['spring', 21.1, 23.0, 'קפיץ', 'דוחף את הפינים פנימה', () => [PX[1], 15.5, 1.2], [1010, 400], PAL.reg],
  ['stuck', 25.8, 30.8, 'פין חוצה את הקו', 'הגליל נעול לגוף', () => [PX[2] + 1.5, RP + .1, 0], [1010, 380], PAL.accent],
  ['bit', 34.2, 37.3, 'שיני המפתח', 'כל שן בגובה אחר', () => [PX[1] + keyD(TNOW), cutY(CODE_OK[1]) + .1, 1], [1010, 400], PAL.power],
  ['clear', 39.3, 42.4, 'הקו נקי', 'שום פין לא חוצה אותו', () => [PX[4] + 2.6, RP, 0], [1010, 380], PAL.accent],
  ['bolt', 44.3, 46.7, 'לשון', 'הזיז מושך אותה פנימה', () => [34.5, -6.6, Z0 - 16 + (lobeZ(plugAngle(TNOW)) - Z0)], [1010, 420], PAL.trans],
];
let TNOW = 0;
for (const L of LABELS) {
  L.box = el('lab', `<b>${L[3]}</b><span>${L[4]}</span>`);
  L.line = sv('path', { fill: 'none', stroke: PAL.ink, 'stroke-width': 2.5, 'stroke-linecap': 'round' });
  L.dot = sv('circle', { r: 5, fill: PAL.ink }); L.cd = sv('circle', { r: 11, fill: L[7] });
}
const digs = CODE_OK.map(c => ({ box: el('dig', String(c)), line: sv('line', { stroke: PAL.ink, 'stroke-width': 2.5, 'stroke-linecap': 'round' }) }));
const levels = Array.from({ length: 10 }, () => sv('line', { stroke: PAL.grey, 'stroke-width': 1.6, 'stroke-dasharray': '3 7' }));
const lvTag = [el('tag', '0'), el('tag', '9')];

function overlay(t) {
  let f = FIGS[0]; for (const g of FIGS) if (t >= g[0]) f = g;
  fig.textContent = f[1]; fig.style.opacity = seg(t, f[0], f[0] + .25) * (t > 55.6 ? 1 - seg(t, 55.6, 55.9) : 1);
  // כתוביות
  const c = CUES.find(c => t >= c.t0 && t < c.t1);
  if (c) { if (sub.textContent !== c.text) sub.textContent = c.text; const a = seg(t, c.t0, c.t0 + .16); sub.style.opacity = a; sub.style.transform = `translateY(${(1 - eo(a)) * 10}px)`; } else sub.style.opacity = 0;
  // קו הגזירה
  const sa = t < T.code ? seg(t, T.shear, T.shear + 1.0) : 0, hot = t >= T.align && t < T.code;
  const plugTurned = Math.abs(plugAngle(t)) > .3, vis = sa > 0 && t < 42.9;
  if (vis) { const [x0, y0] = proj(-3.5, RP, 0), [x1, y1] = proj(36, RP, 0), k = eo(sa);
    shear.setAttribute('x1', x1); shear.setAttribute('y1', y1); shear.setAttribute('x2', lerp(x1, x0, k)); shear.setAttribute('y2', lerp(y1, y0, k));
    shear.setAttribute('stroke', hot ? PAL.accent : PAL.ink); shear.setAttribute('stroke-width', hot ? 5 + 5 * (1 - seg(t, T.align, T.align + .5)) : 3);
    shear.style.opacity = t > 42.4 ? 1 - seg(t, 42.4, 42.9) : 1;
    shearTag.style.left = (x1 + 14) + 'px'; shearTag.style.top = (y1 - 12) + 'px'; shearTag.style.opacity = sa >= 1 && !plugTurned ? shear.style.opacity : 0;
  } else { shear.style.opacity = 0; shearTag.style.opacity = 0; }
  // תוויות
  for (const L of LABELS) {
    const [id, a, b, , , P, at] = L, on = t >= a && t < b + .3;
    if (!on) { L.box.style.opacity = 0; L.line.style.opacity = L.dot.style.opacity = L.cd.style.opacity = 0; continue; }
    const out = 1 - seg(t, b, b + .3), k1 = eo(seg(t, a, a + .35)), k2 = eo(seg(t, a + .25, a + .6));
    const [px, py] = proj(...P()), bx = at[0], by = at[1];
    const ex = bx - 120, ey = by + 34;                       // קצה קו ההפניה, מתחת לשורת הטקסט
    const mx = lerp(px, ex, k1), my = lerp(py, ey, k1);
    L.line.setAttribute('d', `M${px} ${py} L${mx} ${my}` + (k1 >= 1 ? ` L${lerp(ex, bx, k2)} ${ey}` : ''));
    L.dot.setAttribute('cx', px); L.dot.setAttribute('cy', py);
    L.cd.setAttribute('cx', bx + 22); L.cd.setAttribute('cy', by - 78); L.cd.setAttribute('r', 11 * eo(seg(t, a + .3, a + .5)));
    L.line.style.opacity = L.dot.style.opacity = L.cd.style.opacity = out;
    L.box.style.right = (W - bx) + 'px'; L.box.style.top = (by - 110) + 'px';
    L.box.style.opacity = k2 * out; L.box.style.transform = `translateX(${(1 - k2) * 26}px)`;
  }
  // קוד המפתח
  const inCode = t >= T.code;
  digs.forEach((d, i) => {
    const a = seg(t, T.digits[i], T.digits[i] + .25) * (inCode ? 1 : 0);
    const [x, y] = proj(PX[i], cutY(CODE_OK[i]), 1), top = proj(PX[i], 9.5, 1)[1];
    d.line.setAttribute('x1', x); d.line.setAttribute('x2', x); d.line.setAttribute('y1', y - 8); d.line.setAttribute('y2', lerp(y - 8, top, eo(a)));
    d.line.style.opacity = a > 0 ? 1 : 0;
    d.box.style.left = x + 'px'; d.box.style.top = (top - 14 - (1 - eo(a)) * -14) + 'px'; d.box.style.opacity = seg(t, T.digits[i] + .12, T.digits[i] + .3) * (inCode ? 1 : 0);
  });
  const la = inCode ? seg(t, T.levels, T.levels + .8) : 0;
  levels.forEach((l, i) => { const k = eo(clamp(la * 10 - i * .6)); const [x0, y] = proj(4.5, cutY(i), 1), [x1] = proj(31.5, cutY(i), 1);
    l.setAttribute('x1', x0); l.setAttribute('x2', lerp(x0, x1, k)); l.setAttribute('y1', y); l.setAttribute('y2', y); l.style.opacity = k > 0 ? .9 : 0; });
  lvTag.forEach((g, i) => { const [x, y] = proj(31.5, cutY(i * 9), 1); g.style.left = (x + 14) + 'px'; g.style.top = (y - 12) + 'px'; g.style.opacity = la >= 1 ? 1 : 0; });
  const ba = inCode ? seg(t, T.big, T.big + .3) : 0;
  big.style.opacity = ba; big.style.transform = `translateY(${(1 - eo(ba)) * 24}px)`;
  bigsub.style.opacity = inCode ? seg(t, T.big + .5, T.big + .9) : 0;
  const ha = seg(t, T.head, T.head + .4);
  head.style.opacity = ha; head.style.transform = `translateX(${(1 - eo(ha)) * 40}px)`;
}

// ───────────── מצב החלקים בכל רגע ─────────────
const dye = (m, t0, o, speed = 26) => { const u = m.userData.u; u.O.value.fromArray(o); u.R.value = t0 == null || TNOW < t0 ? -1 : (TNOW - t0) * speed; };
function state(t) {
  TNOW = t;
  const code = keyCode(t), d = keyD(t), th = plugAngle(t), inCode = t >= T.code;
  plugG.rotation.x = th;
  mKeyBad.visible = code === CODE_BAD && d > -70; mKeyOk.visible = code === CODE_OK && (d > -70 || inCode);
  keyG.position.x = d;
  for (let i = 0; i < 5; i++) {
    const yb = pinBottom(code, d, i), top = yb + LK[i];
    mKP[i].position.y = yb;
    const dy = Math.abs(th) > .25 ? RP : Math.max(top, Math.abs(th) > .02 ? Math.min(RP, top) : top);
    mDP[i].position.y = dy;
    mSP[i].position.y = dy + LD; mSP[i].geometry = springGeo(CH_TOP - (dy + LD));
  }
  mBolt.position.z = lobeZ(th) - Z0;
  planeBody.value.w = -lerp(14, 0, ss(seg(t, ...T.cut)));
  // צבע
  dye(mKeyBad, T.dyeKey, [-13 + d, -1, 0], 30); dye(mKeyOk, 0, [0, 0, 0], 1e4);
  dye(mPlug, T.dyePlug, [0, -1, 0], 22);
  dye(mCam, T.dyeCam, [33, 0, 0], 24); dye(mBolt, T.dyeCam + .25, [34.5, -9, lobeZ(th)], 30);
  for (let i = 0; i < 5; i++) {
    dye(mKP[i], T.dyePin[i], [PX[i], mKP[i].position.y, 0], 16);
    dye(mDP[i], T.dyePin[i] + .2, [PX[i], mDP[i].position.y, 0], 16);
    dye(mSP[i], T.dyeSpring + i * .12, [PX[i], mDP[i].position.y + LD, 0], 30);
  }
  // דגש: הפין העליון השלישי, כל עוד המפתח השגוי בפנים
  const acc = t >= T.accent && t < T.accentOff + .5;
  mDP[2].userData.u.O2.value.set(PX[2], RP, 0);
  mDP[2].userData.u.R2.value = acc ? (t < T.accentOff ? (t - T.accent) * 9 : 7 * (1 - seg(t, T.accentOff, T.accentOff + .5))) - .05 : -1;
  // מצב מיקוד: רק הסיבה והתוצאה נשארות בצבע
  const mu = ss(seg(t, T.accent + .6, T.accent + 1.6)) * (1 - ss(seg(t, T.accentOff - .3, T.accentOff + .4)));
  for (const m of parts) m.userData.u.mute.value = (m === mDP[2] || m === mPlug || m === mBody || m === mStrike) ? (m === mPlug ? mu * .55 : 0) : mu * .85;
  // סיום: המפתח לבדו
  for (const m of parts) if (m !== mKeyOk && m !== mKeyBad) m.visible = !inCode;
  if (inCode) { plugG.rotation.x = 0; }
}

function render(t) {
  t = clamp(t, 0, DUR - 1e-4);
  state(t); setCam(t); scene.updateMatrixWorld(true); draw(); overlay(t);
}
window.DUR = DUR; window.render = render;

// ───────────── אירועי סאונד ─────────────
{ const ev = []; const add = (t, type, o = {}) => ev.push({ t: +t.toFixed(3), type, ...o });
  // נקישת פין: בכל פעם שפין נופל לתוך שן (מינימום מקומי בגובה שלו) בזמן שהמפתח נע
  for (let i = 0; i < 5; i++) { let p2 = null, p1 = null;
    for (let t = 0; t < T.code; t += 1 / 240) { const d = keyD(t), y = pinBottom(keyCode(t), d, i);
      if (p2 != null && p1 < p2 - 1e-4 && y >= p1 - 1e-5 && y > REST - .01 && Math.abs(keyD(t) - keyD(t - .02)) > 1e-3) { if (!ev.length || ev.every(e => e.type !== 'pin' || e.i !== i || t - e.t > .08)) add(t, 'pin', { i, pan: (PX[i] - 18) / 14 }); }
      p2 = p1; p1 = y; } }
  add(T.in1[0], 'slide', { dur: T.in1[1] - T.in1[0], dir: 1 }); add(T.try1[1], 'jam'); add(T.cut[0], 'cut', { dur: T.cut[1] - T.cut[0] });
  add(T.dyeKey, 'dye', { sys: 'power' }); add(T.dyePlug, 'dye', { sys: 'trans' }); add(T.shear, 'draw');
  T.dyePin.forEach((x, i) => add(x, 'dye', { sys: 'reg', i })); add(T.dyeSpring, 'spring');
  add(T.accent, 'accent'); add(T.try2[1], 'jam'); add(T.out1[0], 'slide', { dur: 1.2, dir: -1 }); add(T.in2a[0], 'slide', { dur: 3.4, dir: 1 });
  add(T.in2b[0], 'slide', { dur: 1.1, dir: 1, soft: 1 }); add(T.align, 'align'); add(T.turn[0], 'turn', { dur: T.turn[1] - T.turn[0] }); add(T.turn[1], 'thunk');
  add(T.code, 'cutto'); T.digits.forEach((x, i) => add(x, 'digit', { i })); add(T.big, 'big'); add(T.head, 'head');
  window.EV = ev.sort((a, b) => a.t - b.t); }

document.fonts.load('600 46px Heebo', 'אב'); document.fonts.load('500 22px "Plex Mono"', 'A1');
document.fonts.ready.then(() => { render(0); window.READY = true; });
