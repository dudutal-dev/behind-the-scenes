"""פסקול של סרט בסדרה: בס אנלוגי, מכונת תופים, ארפג' מרובע ותרמין, פולי מאירועי הסרט ושני הקולות.
המוזיקה נחתכת בבת אחת לפני משפט הסיום (timeline.cut). usage: mix.py <film dir>  →  out/mix.wav"""
import json, os, sys
import numpy as np, soundfile as sf
D = os.path.abspath(sys.argv[1])
LIB = os.environ.get("LIB", "/root/lemo-opuscar")
sys.path.insert(0, os.path.join(LIB, "core", "audio"))
import sfx
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add
TL = json.load(open(f"{D}/timeline.json")); EV = json.load(open(f"{D}/events.json"))["ev"]
DUR = TL["dur"]; BEAT = 60 / TL["bpm"]; N = int(DUR * SR); CUT = TL["cut"]; SW = TL["portal"]["sw"]; OPEN = TL["portal"]["open"]
music = np.zeros((N, 2), np.float32); foley = np.zeros((N, 2), np.float32); voice = np.zeros((N, 2), np.float32)
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
def saw(f, d): ph = (f * t_(d)) % 1; return 2 * ph - 1
def sq(f, d, pw=.5): return np.where((f * t_(d)) % 1 < pw, 1.0, -1.0)
def bass(m, d=.22, v=1.0):
    x = lp(saw(mf(m), d) + .5 * sq(mf(m) / 2, d), 520); tt = t_(d)
    return (x * np.minimum(1, tt / .004) * np.exp(-tt / (d * .7)) * v).astype(np.float32)
def arp(m, d=.11, v=1.0):
    tt = t_(d); return (lp(sq(mf(m), d, .3), 4200) * np.minimum(1, tt / .002) * np.exp(-tt / .06) * v).astype(np.float32)
def kick(v=1.0):
    d = .28; tt = t_(d); f = 46 + 110 * np.exp(-tt / .03); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / .1) * v).astype(np.float32)
def snare(v=1.0):
    d = .18; tt = t_(d); return ((bp(noise(d), 1200, 7000) * np.exp(-tt / .05) + .5 * np.sin(2 * np.pi * 190 * tt) * np.exp(-tt / .03)) * v).astype(np.float32)
def hat(v=1.0): d = .05; return (hp(noise(d), 7000) * env_exp(d, .012) * v).astype(np.float32)
def theremin(notes, v=1.0):
    f = np.concatenate([np.full(int(b * BEAT * SR), mf(m)) for m, b in notes]); f = lp(f, 9); f[:2000] = mf(notes[0][0])
    tt = np.arange(len(f)) / SR; f = f * (1 + .012 * np.sin(2 * np.pi * 5.6 * tt) * np.minimum(1, tt / .4))
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + .22 * np.sin(2 * ph) + .08 * np.sin(3 * ph)
    return (x * np.minimum(1, tt / .08) * np.minimum(1, (tt[-1] - tt) / .12) * v).astype(np.float32)
def ding(m, v=1.0, d=1.2):
    tt = t_(d); f = mf(m); return ((np.sin(2 * np.pi * f * tt) + .4 * np.sin(2 * np.pi * 2.76 * f * tt) * env_exp(d, .2)) * env_exp(d, .4) * v).astype(np.float32)

# ───── מוזיקה: 120 bpm, רה מינור, תיבות של 2 שניות ─────
ROOTS = [38, 38, 34, 36, 38, 38, 34, 33]
CH = {38: [62, 65, 69, 74], 34: [58, 62, 65, 70], 36: [60, 64, 67, 72], 33: [57, 61, 64, 69]}
nb = int(np.ceil(CUT / 2))
for b in range(nb):
    t0 = b * 2.0; r = ROOTS[b % len(ROOTS)]; inside = t0 >= SW - .01; intro = t0 < OPEN - 2
    for k in range(8):
        t = t0 + k * .25
        if t >= CUT - .05: break
        add(music, bass(r + (12 if k in (3, 6) else 0), .2, .8 if k % 2 == 0 else .55), t, 1, 0)
        if not (OPEN - .3 < t < SW): add(music, hat(.16 if k % 2 else .1), t, 1, .3)
        if inside or b % 2 == 1: add(music, arp(CH[r][[0, 2, 1, 3, 2, 1, 3, 2][k]] + (12 if inside and b % 4 >= 2 else 0), .11, .17), t, 1, -.35 + .1 * k)
    for bt in range(4):
        t = t0 + bt * .5
        if t >= CUT - .05: break
        if not (OPEN - .3 < t < SW) and (not intro or bt % 2 == 0): add(music, kick(.9), t, 1, 0)
        if bt % 2 == 1 and not intro and not (OPEN - .3 < t < SW): add(music, snare(.32), t, 1, .1)
PHR = [[(74, 1.5), (77, .5), (76, 1), (72, 1)], [(74, 1), (77, 1), (81, 1.2)], [(81, 1), (79, .5), (77, .5), (76, 1.5)], [(72, 1), (74, 1), (77, 1.5)]]
k = 0; t = SW + 2.0
while t + 4 < CUT - .3:
    add(music, theremin(PHR[k % 4], .1), t, 1, -.15 + .3 * (k % 2)); k += 1; t += 12.0
i0 = int((CUT - .012) * SR); i1 = int(CUT * SR)
music[i1:] = 0; music[i0:i1] *= np.linspace(1, 0, i1 - i0)[:, None]
add(music, ding(86, .22, 1.6), DUR - 1.9, 1, -.1); add(music, ding(93, .14, 1.4), DUR - 1.75, 1, .2)       # כפתור סיום קטן

# ───── פולי ─────
def tick(p=1.0, v=1.0):
    d = .09; out = np.zeros(int(d * SR), np.float32)
    for dt, g, f in [(0, .5, 5200), (.011, 1, 3900), (.027, .6, 2600)]:
        c = (hp(noise(.03), 2200) * env_exp(.03, .0016) + .8 * np.sin(2 * np.pi * f * p * t_(.03)) * env_exp(.03, .006)) * g
        s = int(dt * SR); out[s:s + len(c)] += c[:len(out) - s]
    return norm(out) * v
def sweep(d, f0, f1, v=1.0, wob=0):
    tt = t_(d); f = f0 * (f1 / f0) ** (tt / d) * (1 + wob * np.sin(2 * np.pi * 11 * tt))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) ** .5 * v).astype(np.float32)
def whoosh(d, v=1.0): tt = t_(d); return norm(bp(noise(d), 300, 5000) * np.sin(np.pi * tt / d) ** 1.5) * v
def shaped(x, d, a=.05, r=.1): tt = t_(d); return x[:len(tt)] * np.minimum(1, tt / a) * np.minimum(1, (d - tt) / r)
def hum(d, f=100, v=1.0):
    tt = t_(d); x = np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * 2 * f * tt) + .3 * np.sin(2 * np.pi * 3 * f * tt) + .15 * bp(noise(d), f, f * 8)
    return norm(shaped(x, d, .15, .2)) * v
def hiss(d, v=1.0, lo=2500, hi=9000): return norm(shaped(bp(noise(d), lo, hi), d, .04, .15)) * v
def bubble(v=1.0):
    d = .12; tt = t_(d); f = 500 + 900 * tt / d * (.7 + .6 * np.random.rand()); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .03) * v).astype(np.float32)
def drip(v=1.0): d = .2; tt = t_(d); f = 900 * np.exp(-tt / .05) + 700; return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .04) * v).astype(np.float32)
def beep(f=2900, d=.12, v=1.0): return (sq(f, d, .5) * .5 * np.minimum(1, (d - t_(d)) / .01) * v).astype(np.float32)
def splash(v=1.0): d = .6; return norm(bp(noise(d), 400, 6000) * env_exp(d, .12) * (1 + 3 * np.abs(lp(noise(d), 40)))) * v
pins = 0
for e in EV:
    t, ty, d = e["t"], e["type"], e.get("dur", .5); pan = e.get("pan", 0)
    if ty == "whip": add(foley, whoosh(.25, .35), t, .5, -.3)
    elif ty == "click": add(foley, sfx.click(1.1, .7), t, .6, -.2)
    elif ty == "portal": add(foley, sweep(.5, 180, 1400, .3, .03), t, .6, 0); add(foley, norm(bp(noise(1.4), 500, 2400) * (.5 + .5 * np.sin(2 * np.pi * 7 * t_(1.4)))) * .1, t + .3, .5, 0)
    elif ty == "rush": add(foley, whoosh(.9, .8), t, .7, 0); add(foley, sweep(.75, 300, 2600, .25, .05), t, .6, 0)
    elif ty == "land": add(foley, sfx.thump(.7, 70), t, .7, 0); add(foley, tick(.6, .5), t + .02, .6, 0)
    elif ty == "tick": add(foley, tick(e.get("p", 1.0), e.get("v", .6)), t, .6, pan)
    elif ty == "pin": add(foley, tick(.8 + .1 * pins, .8), t, .7, pan); add(foley, ding([74, 77, 81, 84, 86, 89][pins % 6], .16, .5), t, 1, pan); pins += 1
    elif ty == "ding": add(foley, ding(e.get("m", 86), e.get("v", .25)), t, 1, pan)
    elif ty == "align": add(foley, sfx.clack(.9, .9), t, .8, 0); add(foley, ding(86, .28), t, 1, 0); add(foley, ding(93, .18), t + .08, 1, .2)
    elif ty == "slam": add(foley, sfx.thump(1, 60), t, 1, 0); add(foley, sfx.clack(.6, 1), t, .9, 0); add(foley, sweep(.3, 500, 160, .3), t, .6, 0)
    elif ty == "thump": add(foley, sfx.thump(e.get("v", .8), e.get("f", 70)), t, .7, pan)
    elif ty == "clack": add(foley, sfx.clack(e.get("p", 1), e.get("v", .8)), t, .7, pan)
    elif ty == "pop": add(foley, sfx.pop(e.get("v", .7)), t, .6, pan)
    elif ty == "blink":
        for k in (0, .09): add(foley, tick(2.2, .18), t + k, .4, -.2)
    elif ty == "whoosh": add(foley, whoosh(d, e.get("v", .5)), t, .6, pan)
    elif ty == "hum": add(foley, hum(d, e.get("f", 100), e.get("v", .3)), t, .6, pan)
    elif ty == "hiss": add(foley, hiss(d, e.get("v", .3)), t, .6, pan)
    elif ty == "bubbles":
        rng = np.random.default_rng(int(t * 100))
        for k in range(int(d * e.get("rate", 8))): add(foley, bubble(e.get("v", .3) * (.5 + rng.random() * .5)), t + rng.random() * d, .5, rng.random() - .5)
    elif ty == "drip": add(foley, drip(e.get("v", .4)), t, .6, pan)
    elif ty == "beep": add(foley, beep(e.get("f", 2900), e.get("d", .12), e.get("v", .3)), t, .6, pan)
    elif ty == "alarm":
        for k in range(int(d / .5)): add(foley, beep(3100, .3, e.get("v", .35)), t + k * .5, .7, 0)
    elif ty == "splash": add(foley, splash(e.get("v", .5)), t, .6, pan)
    elif ty == "crash": add(foley, sfx.crash(e.get("v", .7)), t, .7, pan)
    elif ty == "creak": add(foley, sfx.creak(e.get("v", .5)), t, .6, pan)
    elif ty == "ding2": add(foley, sfx.ding(e.get("v", .5)), t, .6, pan)
    elif ty == "rumble": add(foley, sfx.rumble(d, e.get("v", .5)), t, .7, pan)
    elif ty == "sweep": add(foley, sweep(d, e.get("f0", 300), e.get("f1", 1200), e.get("v", .3), .02), t, .6, pan)
room = lp(sfx.brown(DUR), 400) * .02
foley[:, 0] += room[:N]; foley[:, 1] += np.roll(room, 4000)[:N]

# ───── קולות ─────
for lid, t0 in TL["vo"].items():
    x, sr = sf.read(f"{D}/voice/{lid}.wav"); assert sr == SR
    x = x if x.ndim == 1 else x.mean(1); x = x * (.1 / np.sqrt(np.mean(x[np.abs(x) > 1e-3] ** 2)))
    add(voice, x.astype(np.float32), t0, 1, 0)
v = sfx.compress(hp(voice[:, 0] / 1.414, 80), thr=.12, ratio=3.0)
vr = np.sqrt(np.mean(v[np.abs(v) > 1e-3] ** 2)); v *= .1 / vr
from scipy.ndimage import uniform_filter1d, maximum_filter1d
envv = uniform_filter1d(maximum_filter1d(np.abs(v), int(.2 * SR)), int(.15 * SR))
duck = 1 - .62 * np.clip(envv / .05, 0, 1)
music *= duck[:, None]
mr = np.sqrt(np.mean(music[:int(CUT * SR)] ** 2)); music *= .036 / max(mr, 1e-9)
mixb = music + foley * .5 + np.stack([v, v], 1)
fade = np.minimum(1, (DUR - np.arange(N) / SR) / .3); mixb *= fade[:, None]
mixb = np.stack([sfx.limit(mixb[:, c], .89) for c in (0, 1)], 1)
os.makedirs(f"{D}/out", exist_ok=True); sf.write(f"{D}/out/mix.wav", mixb, SR, subtype="PCM_24")
print("mix.wav", round(len(mixb) / SR, 2), "s  peak", round(float(np.abs(mixb).max()), 3))
