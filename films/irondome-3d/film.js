// כיפת ברזל — דגם מיניאטורי בתלת־ממד. התמונה מרונדרת ב-Blender (blender/film.py) אל frames/;
// הדף מוסיף זוהר, תוויות וכתוביות שבהן המילה הנאמרת מודגשת.
const W = 1080, H = 1920, cv = document.getElementById('c'), g = cv.getContext('2d');
const J = async f => (await fetch(f)).json(), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), seg = (t, a, b) => clamp((t - a) / (b - a)), eo = u => 1 - (1 - u) ** 3;
const TL = await J('timeline.json'), DU = await J('voice/dur.json'), LINES = await J('lines.json'), META = await J('frames/meta.json');
const AT = TL.vo, END = Object.fromEntries(Object.keys(AT).map(k => [k, AT[k] + DU[k]])), DUR = TL.dur, FPS = 24, NF = META.length, frameOf = t => clamp(Math.round(t * FPS), 0, NF - 1);
const FONT = (w, s) => `${w} ${s}px Heebo`;

// ───── subtitles: short phrases, broken at punctuation or after four words ─────
const SUBS = [];
for (const l of LINES) {
  const tok = l.text.split(/\s+/), w = await J(`voice/${l.id}.words.json`); const at = x => (x - w[0].t0) / (l.who === 'CUBE' ? 1.08 : 1); let cur = [];      // take time → film time (lead trimmed, tempo of _kit/tts.py)
  const push = () => { if (cur.length) SUBS.push({ who: l.who, w: cur, t0: cur[0].t0 - .06, t1: 0, end: END[l.id] }); cur = []; };
  tok.forEach((s, i) => {
    cur.push({ s, t0: AT[l.id] + at(w[i].t0), t1: AT[l.id] + at(w[i].t1) }); const left = tok.length - i - 1;
    if (/[.?!]$/.test(s) || (/,$/.test(s) && cur.length > 1) || (cur.length >= 4 && left > 1 && !/[.,?!]$/.test(tok[i + 1] || ''))) push();
  });
  push();
}
SUBS.forEach((s, i) => { const n = SUBS[i + 1]; s.t1 = Math.min(s.w.at(-1).t1 + .45, n ? n.t0 : DUR, s.end + .4); if (n && n.t0 - s.t1 < .25) s.t1 = n.t0; });
function subs(t) {
  window.__sub = null; const s = SUBS.find(s => t >= s.t0 && t < s.t1); if (!s) return;
  g.save(); g.direction = 'rtl'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = FONT(900, 78); const sp = 20, ws = s.w.map(w => ({ ...w, m: g.measureText(w.s).width })), wid = a => a.reduce((q, w) => q + w.m + sp, -sp);
  let rows = [ws];                                       // two balanced lines when one is too long
  if (wid(ws) > 800) { let best = 1e9; for (let i = 1; i < ws.length; i++) { const m = Math.max(wid(ws.slice(0, i)), wid(ws.slice(i))); if (m < best) { best = m; rows = [ws.slice(0, i), ws.slice(i)]; } } }
  const y0 = 330 - (rows.length - 1) * 48, k = eo(seg(t, s.t0, s.t0 + .16)); g.globalAlpha = k * (1 - seg(t, s.t1 - .06, s.t1) * .0); g.translate(0, (1 - k) * 18);
  g.lineJoin = 'round'; const hot = s.who === 'CUBE' ? '#ff9a3d' : '#ffd23f';
  rows.forEach((r, i) => {
    const tw = r.reduce((a, w) => a + w.m, 0) + sp * (r.length - 1); let x = W / 2 + tw / 2; const y = y0 + i * 96;
    for (const w of r) {
      const on = t >= w.t0 - .03 && t < w.t1 + .08;
      g.shadowColor = 'rgba(8,6,30,.55)'; g.shadowBlur = 22; g.shadowOffsetY = 5; g.strokeStyle = 'rgba(14,12,44,.82)'; g.lineWidth = 13; g.strokeText(w.s, x, y); g.shadowColor = 'transparent';
      g.fillStyle = on ? hot : '#ffffff'; g.fillText(w.s, x, y); x -= w.m + sp;
    }
  });
  g.restore(); window.__sub = { y0: y0 - 50, y1: y0 + (rows.length - 1) * 96 + 50 };
}

// ───── labels: a dot on the object, a thin line and a glass pill ─────
const LAB = [
  ['מכ״ם', 'radar', AT.c2 + 1.0, AT.c3 - .15, -150, -330], ['רקטה', 'r1', AT.c2 + 2.2, AT.c3 - .15, 190, -90],
  ['המחשב', 'cabin', AT.c3 + 1.5, AT.g2 - .3, -120, 300], ['נקודת הנפילה', 'field', AT.c3 + 2.5, AT.g2 - .3, 190, -360],
  ['שטח פתוח', 'field', AT.c4 + .1, AT.c4 + 2.4, 200, 260], ['לא משגרים', 'launcher', AT.c4 + 2.5, AT.g3 - 2.72, 190, -230],
  ['העיר', 'town', AT.g3 - 1.3, AT.g3 - .15, 0, -300], ['מיירט ״תמיר״', 'tam', AT.c5 + 2.3, AT.g4 - .25, 200, 150],
  ['חיישן קרבה', 'tam', AT.c6 + 1.9, AT.c6 + 3.65, -230, 210], ['מרחב מוגן', 'shelter', AT.c7 + 3.0, AT.c8 - .7, 0, -150],
];
function labels(t, m) {
  for (const [s, key, a, b, dx, dy] of LAB) {
    if (t < a || t >= b) continue; const k = eo(seg(t, a, a + .3)) * (1 - seg(t, b - .15, b)), [ux, uy] = m.L[key], ax = ux * W, ay = uy * H + (key === 'cabin' ? 42 : 0); if (ax < -40 || ax > W + 40) continue;
    g.save(); g.globalAlpha = k; g.font = FONT(800, 46); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s).width + 56, x = clamp(ax + dx, 120 + w / 2, 960 - w / 2), y = clamp(ay + dy, 500, 1500);
    if (key !== 'shelter') { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x, y + (dy < 0 ? 38 : -38)); g.lineTo(x + (ax - x) * k, y + (ay - y) * k); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ax, ay, 8 * k, 0, 7); g.fill(); }
    g.shadowColor = 'rgba(8,6,30,.45)'; g.shadowBlur = 24; g.shadowOffsetY = 6; g.fillStyle = 'rgba(255,255,255,.96)'; g.beginPath(); g.roundRect(x - w / 2, y - 38, w, 76, 38); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#1c1a45'; g.fillText(s, x, y + 3); g.restore();
  }
}

const img = new Image(), bl = document.createElement('canvas'); bl.width = 270; bl.height = 480; const b = bl.getContext('2d');
g.imageSmoothingQuality = 'high'; b.imageSmoothingQuality = 'high';
window.DUR = DUR; window.EV = [];
window.render = async t => {
  const f = frameOf(t), m = META[f]; img.src = `frames/f_${String(f + 1).padStart(4, '0')}.jpg`; await img.decode();
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.filter = 'saturate(1.12) contrast(1.04)'; g.drawImage(img, 0, 0, W, H); g.filter = 'none';
  // bloom from the bright parts only
  b.filter = 'brightness(.62) contrast(3.4)'; b.drawImage(img, 0, 0, 270, 480); b.filter = 'none';
  g.globalCompositeOperation = 'screen'; for (const [r, a] of [[14, .38], [46, .34]]) { g.filter = `blur(${r}px)`; g.globalAlpha = a; g.drawImage(bl, 0, 0, W, H); } g.filter = 'none'; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const v = g.createRadialGradient(W / 2, H * .5, H * .36, W / 2, H * .5, H * .66); v.addColorStop(0, 'rgba(10,6,40,0)'); v.addColorStop(1, 'rgba(10,6,40,.42)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  labels(t, m); subs(t);
  window.__chars = Object.entries(m.box).map(([who, [x0, y0, x1, y1]]) => ({ who, x0: x0 * W, y0: y0 * H, x1: x1 * W, y1: y1 * H }));
};
await document.fonts.load('900 56px Heebo', 'אב'); await document.fonts.load('800 56px Heebo', 'אב'); window.READY = true;
