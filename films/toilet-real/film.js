// אסלה — תלת־ממד ריאליסטי. התמונה מרונדרת ב-Blender (blender/toilet_film.py) אל frames/;
// הדף מניח עליה כתוביות, תוויות, את המעבר ואת אירועי הסאונד, כמו בשאר הסדרה.
import * as K from './kit/kit.js';
const { clamp } = K;
K.init(); await K.load();
const { AT, END } = K;
const c3 = document.getElementById('c3'), g3 = c3.getContext('2d');
g3.imageSmoothingEnabled = true; g3.imageSmoothingQuality = 'high';
const NF = Math.round(K.DUR * 24);
const META = await (await fetch(`frames/meta_0001_${String(NF).padStart(4, '0')}.json`)).json();
const img = new Image();
const frameOf = t => clamp(Math.round(t * 24) + 1, 1, NF);

// story beats, the same as in the Blender script
const PRESS = AT.c3 - .3, SP0 = END.c3 - .5, BRK = AT.c5 + .35, REF0 = AT.c5 + 1.6, DRY0 = END.g4 + .15, GAS0 = AT.c6 + .3;
const BG = { 'סיפון': '#dff2fb', 'שלולית': '#dff2fb', 'ביוב': '#e4ecc8' };
const DY = { 'מצוף': -80, 'פקק גומי': -90, 'סיפון': -90, 'שלולית': 90, 'ביוב': 70 };

function draw(t) {
  g3.drawImage(img, 0, 0, 1080, 1920);
  const L = META.labels[frameOf(t)] || {};
  for (const [name, [x, y]] of Object.entries(L))
    K.tag(name, clamp(x * 1080, 170, 910), clamp(y * 1920 + (DY[name] || -80), 600, 1480), { size: 48, fill: '#1b1422', bg: BG[name] || '#ffffff' });
  // frame check: the characters' boxes as the Blender script measured them
  const B = META.boxes[frameOf(t)] || {};
  window.__chars = Object.entries(B).map(([who, [x0, y0, x1, y1]]) => ({ who, x0: x0 * 1080, y0: y0 * 1920, x1: x1 * 1080, y1: y1 * 1920 }));
}

const EV = [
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
];
K.run(draw, EV);
// each frame first waits for its picture from Blender
const paint = window.render;
window.render = async t => {
  const tt = clamp(t, 0, K.DUR - 1e-4);
  img.src = `frames/f_${String(frameOf(tt)).padStart(4, '0')}.jpg`;
  await img.decode();
  paint(t);
};
