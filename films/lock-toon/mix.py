"""פסקול "המפתח היחיד בעולם": בס אנלוגי, מכונת תופים, ארפג' מרובע ותרמין, פולי מאירועי הסרט ושני קולות.
המוזיקה נחתכת בבת אחת ב-11.6 כדי שהשורה האחרונה תיאמר בשקט. פלט: out/mix.wav"""
import json, os, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get("LIB", "/root/lemo-opuscar")
sys.path.insert(0, os.path.join(LIB, "core", "audio"))
import sfx
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add
TL = json.load(open(f"{HERE}/timeline.json")); EV = json.load(open(f"{HERE}/events.json"))["ev"]
DUR = TL["dur"]; BEAT = 60 / TL["bpm"]; N = int(DUR * SR); CUT = 11.6
music = np.zeros((N, 2), np.float32); foley = np.zeros((N, 2), np.float32); voice = np.zeros((N, 2), np.float32)
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
def saw(f, d): ph = (f * t_(d)) % 1; return 2 * ph - 1
def sq(f, d, pw=.5): return np.where((f * t_(d)) % 1 < pw, 1.0, -1.0)
def bass(m, d=.22, v=1.0):
    x = lp(saw(mf(m), d) + .5 * sq(mf(m) / 2, d), 520); tt = t_(d)
    return (x * np.minimum(1, tt / .004) * np.exp(-tt / (d * .7)) * v).astype(np.float32)
def arp(m, d=.11, v=1.0):
    tt = t_(d); return (lp(sq(mf(m), d, .3), 5000) * np.minimum(1, tt / .002) * np.exp(-tt / .06) * v).astype(np.float32)
def kick(v=1.0):
    d = .28; tt = t_(d); f = 46 + 110 * np.exp(-tt / .03); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / .1) * v).astype(np.float32)
def snare(v=1.0):
    d = .18; tt = t_(d); return ((bp(noise(d), 1200, 7000) * np.exp(-tt / .05) + .5 * np.sin(2 * np.pi * 190 * tt) * np.exp(-tt / .03)) * v).astype(np.float32)
def hat(v=1.0): d = .05; return (hp(noise(d), 7000) * env_exp(d, .012) * v).astype(np.float32)
def theremin(notes, v=1.0):                      # notes: [(midi, beats)], גלישה בין הצלילים
    f = np.concatenate([np.full(int(b * BEAT * SR), mf(m)) for m, b in notes]); f = lp(f, 9) ; f[:2000] = mf(notes[0][0])
    tt = np.arange(len(f)) / SR; f = f * (1 + .012 * np.sin(2 * np.pi * 5.6 * tt) * np.minimum(1, tt / .4))
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + .22 * np.sin(2 * ph) + .08 * np.sin(3 * ph)
    return (x * np.minimum(1, tt / .08) * np.minimum(1, (tt[-1] - tt) / .12) * v).astype(np.float32)

# ───── מוזיקה: 120 bpm, רה מינור. תיבות של 2 שניות ─────
ROOTS = [38, 38, 34, 36, 38, 38]                 # D D Bb C D D
CH = {38: [62, 65, 69, 74], 34: [58, 62, 65, 70], 36: [60, 64, 67, 72]}
for b, r in enumerate(ROOTS):
    t0 = b * 2.0
    for k in range(8):
        t = t0 + k * .25 * 1.0
        if t >= CUT - .05: break
        if b >= 0: add(music, bass(r + (12 if k in (3, 6) else 0), .2, .8 if k % 2 == 0 else .55), t, 1, 0)
        if b >= 1 and b != 2 or k % 2 == 0: add(music, hat(.16 if k % 2 else .1), t, 1, .3)
        if b >= 3 or (b == 1): add(music, arp(CH[r][[0, 2, 1, 3, 2, 1, 3, 2][k]] + (12 if b >= 3 else 0), .11, .2), t, 1, -.35 + .1 * k)
    for bt in range(4):
        t = t0 + bt * .5
        if t >= CUT - .05: break
        if b != 2 or bt == 0: add(music, kick(.9), t, 1, 0)
        if bt % 2 == 1 and b != 2: add(music, snare(.32), t, 1, .1)
add(music, theremin([(74, 1.5), (77, .5), (76, 1), (72, 1)], .13), 6.6, 1, -.15)
add(music, theremin([(74, 1), (77, 1), (81, 1.2)], .13), 8.6, 1, .15)
add(music, theremin([(82, .35), (81, .35), (80, .5)], .16), 10.5, 1, 0)       # ירידה מבוהלת
music[int(CUT * SR):] = 0; music[int((CUT - .012) * SR):int(CUT * SR)] *= np.linspace(1, 0, int(.012 * SR) + 1)[:int(CUT * SR) - int((CUT - .012) * SR), None]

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
def whoosh(d, v=1.0):
    tt = t_(d); x = bp(noise(d), 300, 5000) * np.sin(np.pi * tt / d) ** 1.5; return norm(x) * v
def ding(m, v=1.0, d=1.2):
    tt = t_(d); f = mf(m); return ((np.sin(2 * np.pi * f * tt) + .4 * np.sin(2 * np.pi * 2.76 * f * tt) * env_exp(d, .2)) * env_exp(d, .4) * v).astype(np.float32)
pin_i = 0
for e in EV:
    t, ty = e["t"], e["type"]
    if ty == "jingle":
        for k in range(4): add(foley, tick(1.4 + .15 * k, .35), t + k * .07, .5, .2)
        add(foley, ding(93, .12, .6), t + .05, 1, .2)
    elif ty == "whip": add(foley, whoosh(.25, .35), t, .5, -.3)
    elif ty == "click": add(foley, sfx.click(1.1, .7), t, .6, -.2)
    elif ty == "portal":
        add(foley, sweep(.5, 180, 1400, .3, .03), t, .6, 0); add(foley, norm(bp(noise(1.6), 500, 2400) * (.5 + .5 * np.sin(2 * np.pi * 7 * t_(1.6)))) * .1, t + .3, .5, 0)
    elif ty == "rush": add(foley, whoosh(.9, .8), t, .7, 0); add(foley, sweep(.75, 300, 2600, .25, .05), t, .6, 0)
    elif ty == "land": add(foley, sfx.thump(.7, 70), t, .7, 0); add(foley, tick(.6, .5), t + .02, .6, 0)
    elif ty == "slide":
        d = e["dur"]; x = bp(noise(d), 1500, 5200) * (.5 + 4 * np.abs(lp(noise(d), 30))) * np.sin(np.pi * t_(d) / d) ** .7
        add(foley, norm(x) * .16, t, .5, 0)
    elif ty == "pin":
        add(foley, tick(.8 + .1 * pin_i, .8), t, .7, -.4 + .2 * pin_i); add(foley, ding([74, 77, 81, 84, 86][pin_i], .16, .5), t, 1, -.4 + .2 * pin_i); pin_i += 1
    elif ty == "align": add(foley, sfx.clack(.9, .9), t, .8, 0); add(foley, ding(86, .28), t, 1, 0); add(foley, ding(93, .18), t + .08, 1, .2)
    elif ty == "slam": add(foley, sfx.thump(1, 60), t, 1, 0); add(foley, sfx.clack(.6, 1), t, .9, 0); add(foley, sweep(.3, 500, 160, .3), t, .6, 0)
    elif ty == "blink":
        for k in (0, .09): add(foley, tick(2.2, .18), t + k, .4, -.2)
room = lp(sfx.brown(DUR), 400) * .02
foley[:, 0] += room[:N]; foley[:, 1] += np.roll(room, 4000)[:N]

# ───── קולות ─────
for lid, t0 in TL["vo"].items():
    x, sr = sf.read(f"{HERE}/voice/{lid}.wav"); assert sr == SR
    x = x if x.ndim == 1 else x.mean(1); x = x * (.1 / np.sqrt(np.mean(x[np.abs(x) > 1e-3] ** 2)))   # כל שורה לאותה עוצמה
    add(voice, x.astype(np.float32), t0, 1, 0)
v = sfx.compress(hp(voice[:, 0] / 1.414, 80), thr=.12, ratio=3.0)
vr = np.sqrt(np.mean(v[np.abs(v) > 1e-3] ** 2)); v *= .1 / vr
from scipy.ndimage import uniform_filter1d, maximum_filter1d
envv = uniform_filter1d(maximum_filter1d(np.abs(v), int(.2 * SR)), int(.15 * SR))
duck = 1 - .6 * np.clip(envv / .05, 0, 1)
music *= duck[:, None]
mr = np.sqrt(np.mean(music[:int(CUT * SR)] ** 2)); music *= .04 / max(mr, 1e-9)
mixb = music + foley * .5 + np.stack([v, v], 1)
fade = np.minimum(1, (DUR - np.arange(N) / SR) / .3); mixb *= fade[:, None]
mixb = np.stack([sfx.limit(mixb[:, c], .89) for c in (0, 1)], 1)
os.makedirs(f"{HERE}/out", exist_ok=True); sf.write(f"{HERE}/out/mix.wav", mixb, SR, subtype="PCM_24")
print("mix.wav", round(len(mixb) / SR, 2), "s  peak", round(float(np.abs(mixb).max()), 3))
