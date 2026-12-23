"""פסקול כיפת ברזל: מצע מוזיקלי קולנועי, שיגורים, פיצוצים, פינגים של המכ״ם והקולות. הכול מסונתז בקוד. → out/mix.wav"""
import json, os, sys
import numpy as np, soundfile as sf
from scipy.signal import fftconvolve, resample_poly
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, "/root/lemo-opuscar/core/audio" if "LIB" not in os.environ else os.environ["LIB"] + "/core/audio")
import sfx
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add
TL = json.load(open(f"{D}/timeline.json")); AT = TL["vo"]; DU = json.load(open(f"{D}/voice/dur.json")); DUR = TL["dur"]; N = int(DUR * SR); END = {k: AT[k] + DU[k] for k in AT}
T1, I1, T2 = AT["c2"] - 1.157, AT["c4"] + 1.276, AT["g3"] - 2.52; T3 = AT["c5"] + 1.05; X = AT["c6"] + 3.75; SH0 = AT["c7"] + 2.85; SH1 = AT["c8"] - .55     # same beats as blender/film.py
new = lambda: np.zeros((N + SR * 4, 2), np.float32); music, fx, voice, send = new(), new(), new(), new(); mf = lambda m: 440 * 2 ** ((m - 69) / 12); rng = np.random.default_rng(3)
def put(b, x, t, g=1., p=0.):
    if 0 <= t < DUR: add(b, np.asarray(x, np.float32), t, g, p)
def fade(x, a, r): n = len(x); e = np.minimum(1, np.arange(n) / (a * SR)) * np.minimum(1, (n - np.arange(n)) / (r * SR)); return x * e
def pad(m, d, bright=900):
    x = np.zeros(int(d * SR)); tt = np.arange(len(x)) / SR
    for det in (-.09, -.03, .04, .1): f = mf(m + det); ph = (f * tt + rng.random()) % 1; x += 2 * ph - 1
    return fade(lp(x / 4, bright), min(1.4, d * .35), min(1.6, d * .4))
def pluck(m, v=1.): d = 1.1; tt = t_(d); f = mf(m); return (np.sin(2 * np.pi * f * tt) + .35 * np.sin(4 * np.pi * f * tt) * np.exp(-tt / .12) + .12 * np.sin(2 * np.pi * 5.4 * f * tt) * np.exp(-tt / .03)) * np.exp(-tt / .32) * np.minimum(1, tt / .003) * v
def pulse(m, v=1.): d = .3; tt = t_(d); return lp(np.sign(np.sin(2 * np.pi * mf(m) * tt)) * .6 + np.sin(2 * np.pi * mf(m) * tt), 420) * np.exp(-tt / .11) * np.minimum(1, tt / .004) * v
def deep(v=1.): d = 1.2; tt = t_(d); f = 34 + 70 * np.exp(-tt / .06); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / .34) * v
# ── music: 120 bpm, bars of 2 s; the mood follows the story ──
CH = {"Dm": (38, (62, 65, 69, 74)), "Bb": (34, (58, 62, 65, 70)), "F": (41, (60, 65, 69, 72)), "C": (36, (60, 64, 67, 72)), "Gm": (43, (58, 62, 67, 70)), "A": (33, (57, 61, 64, 69)), "D": (38, (62, 66, 69, 74))}
SEQ = ["Dm", "Bb", "F", "C", "Dm", "Bb", "Gm", "A"]
for b in range(int(DUR // 2) + 1):
    t0 = b * 2.; tense = T2 <= t0 + 1 < X; calm = SH0 - 1.5 < t0 < SH1; end = t0 >= AT["c8"] - 1.2; ch = SEQ[b % 8] if not end else ["Bb", "C", "F", "Bb", "C", "F", "F"][min(6, int((t0 - AT["c8"] + 1.2) // 2))]; r, c = CH[ch]
    if X - .1 < t0 + .5 < X + 2.2: put(music, pad(r + 12, 2.6, 500), t0, .16); continue                           # the blast gets the room
    for i, m in enumerate(c[:3]): put(music, pad(m, 2.9, 1500 if end else 1000 if not tense else 800), t0, .085, (-.5, .5, 0)[i])
    put(music, pad(r + 12, 2.8, 380), t0, .20)
    if calm: 
        put(music, pluck(c[2], .1), t0, 1, .2); continue
    for k in range(16 if tense else 8):
        s = .125 if tense else .25; t = t0 + k * s
        if t0 < 2 and not tense: continue
        put(music, pulse(r + 12 if k % 4 else r, .20 if tense else .15), t, 1.)
        if not tense and k % 2 == 0 or end: put(music, pluck(c[[0, 2, 1, 3, 2, 1, 3, 2][k % 8]] + 12, .055), t, 1, -.5 + .14 * (k % 8))
        if tense or t0 > 11: put(music, hp(noise(.04), 8000) * env_exp(.04, .009), t, .035 if k % 2 else .06, .3)
    if t0 >= 10 : put(music, deep(.33 if not tense else .42), t0); put(music, deep(.2), t0 + (1.25 if not tense else 1.), 1)
for i, m in enumerate((65, 69, 72, 77, 81)): put(music, pluck(m, .12), DUR - 2.3 + i * .09, 1, -.4 + .2 * i)
# ── effects ──
def launch(d, v=1.):
    n = int(d * SR); tt = np.arange(n) / SR; w = noise(d)[:n]; low = lp(w, 260) * 2.4; mid = bp(w, 300, 2600) * .7; cr = hp(noise(d)[:n], 2500) * (lp(np.abs(noise(d)[:n]), 60) * 1.1) * .45
    e = np.minimum(1, tt / .03) * (np.exp(-tt / (d * .3)) + .12 * np.exp(-tt / d)); return norm((low + mid + cr) * e) * v
def boom(d=3.6, v=1.):
    tt = t_(d); w = noise(d)[:len(tt)]; f = 30 + 95 * np.exp(-tt / .05); sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / .55); body = lp(w, 700) * np.exp(-tt / .32) * 2.2; crack = hp(w, 1500) * np.exp(-tt / .03) * .8; tail = lp(w, 180) * np.exp(-tt / 1.3) * 1.7
    return norm(np.tanh(1.5 * (sub + body + crack + tail)) * np.minimum(1, tt / .002)) * v
def ping(f=1250, v=1.): d = 1.; tt = t_(d); return np.sin(2 * np.pi * f * tt) * np.exp(-tt / .16) * np.minimum(1, tt / .003) * v
def swish(d, f0, f1, v=1.):
    tt = t_(d); w = noise(d)[:len(tt)]; u = tt / d; lo = bp(w, f0, f0 * 2.2); hi = bp(w, f1, f1 * 2.2); return norm((lo * (1 - u) + hi * u) * np.sin(np.pi * u) ** 1.5) * v
def both(x, t, g=1., p=0., rev=.3): put(fx, x, t, g, p); put(send, x, t, g * rev, p)
both(launch(2.0), 0, .10, -.2); both(boom(3.2), .75, .55, .3, .6)                             # the opening interception, far away
both(swish(1.7, 200, 900), T1 - 1.65, .10); both(launch(3.8), T1, .42, -.45, .5); both(boom(1.2), T1, .16, -.4)
for i in range(6): both(ping(), AT["c2"] + .35 + i * .72, .10, -.35, .8)
for i in range(22): both(ping(1900 + 26 * i, 1.) * .5, AT["c3"] + 1.0 + i * .077, .05, -.4 + .035 * i, .4)       # the predicted path, bead by bead
for i, m in enumerate((74, 81)): both(pluck(m), AT["c3"] + 2.6 + i * .12, .2, .1, .8)
both(swish(1.6, 1800, 420), I1 - 1.55, .22, -.1); both(boom(3., 1.), I1, .5, -.1, .5)
both(launch(3.2), T2, .36, -.5, .5)
for i in range(18): both(ping(1500, 1.) * .6, T2 + .7 + i * .045, .06, -.4 + .05 * i, .4)
for i in range(3): both(ping(880, 1.) + ping(1108, .7), T2 + 1.45 + i * .3, .15, .2, .5)                         # red ring over the town
for i in range(4): both(sfx.click(1.2), T3 - .75 + i * .16, .22, -.1)
both(launch(5.4), T3, .75, 0, .45); both(boom(1.6), T3, .5, 0, .4)
for t, p in ((T3 + 3.4, .4), (T3 + 4.4, -.3)): both(swish(.7, 500, 1800), t, .16, p)
r = lp(noise(X - AT["c6"]), 420); both(fade(norm(r), .8, .05) * np.linspace(.4, 1, len(r)), AT["c6"], .17)
i, t = 0, X - 1.5
while t < X - .05: both(ping(1600 + 40 * i, 1.), t, .13, 0, .3); t += max(.05, .26 * .87 ** i); i += 1
put(fx, norm(lp(noise(.5), 3000)[::-1] * env_exp(.5, .12)[::-1]) * 1., X - .5, .12); both(boom(4.6), X, 1.05, 0, .6); both(boom(3.), X + .1, .4, .3, .8)
for i in range(16): both(sfx.click(.6 + rng.random()), X + .5 + rng.random() * 2.4, .06, rng.random() * 1.4 - .7, .5)
d = SH1 - SH0 - .1; tt = np.arange(int(d * SR)) / SR; f = 430 + 150 * np.sin(2 * np.pi * tt / 3.4 - 1.2); s = lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 650); both(fade(s, .8, .6), SH0, .022, .3, 2.)    # a distant siren, heard from inside
both(sfx.clack(.6), SH0 + .05, .25)
b = lp(noise(DUR), 500) * (1 + .4 * np.sin(np.arange(int(DUR * SR)) / SR * .7)); put(fx, norm(b), 0, .012)
def cric(): d = .5; q = t_(d); return np.sin(2 * np.pi * 4300 * q) * (np.sin(2 * np.pi * 26 * q) > .2) * np.sin(np.pi * q / d)
for k in range(int(DUR / 1.35)):
    t = k * 1.35 + rng.random() * .3
    if not (T2 - 1 < t < X + 3 or SH0 - .5 < t < SH1): put(fx, cric(), t, .008, (-.7, .6)[k % 2])
# reverb: a large soft space
ir = np.stack([lp(rng.standard_normal(int(2.6 * SR)), 3800) * env_exp(2.6, .62) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); wet = np.stack([fftconvolve(send[:, k], ir[:, k])[:len(send)] for k in (0, 1)], 1)
# ── voices, with the music and effects stepping back under them ──
from sfx import compress, limit
for l in json.load(open(f"{D}/lines.json")):
    x, sr = sf.read(f"{D}/voice/{l['id']}.wav"); x = x.mean(1) if x.ndim > 1 else x
    if sr != SR: x = resample_poly(x, SR, sr)
    x = compress(norm(hp(x, 80)), .3, 2.5); x = x / np.sqrt((x[np.abs(x) > .02] ** 2).mean()) * .15; put(voice, x, AT[l["id"]], 1., -.08 if l["who"] == "GUY" else .08)
env = np.abs(voice).max(1); w = int(.12 * SR); env = np.convolve(env, np.ones(w) / w, "same"); duck = np.clip(env / .05, 0, 1); w = int(.2 * SR); duck = np.convolve(duck, np.ones(w) / w, "same")[:, None]
bed = music * .75 * (1 - .62 * duck) + (fx * .55 + wet * .45) * (1 - .66 * duck); mixd = voice + bed; mixd = mixd[:N]; f = int(.5 * SR); mixd[-f:] *= np.linspace(1, 0, f)[:, None]
mixd = np.stack([limit(mixd[:, k] , .9)[:N] for k in (0, 1)], 1); os.makedirs(f"{D}/out", exist_ok=True); sf.write(f"{D}/out/mix.wav", mixd.astype(np.float32), SR)
rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); v = duck[:N, 0] > .5; print("voice", round(rms(voice[:N][v]), 1), "bed under voice", round(rms(bed[:N][v]), 1), "bed alone", round(rms(bed[:N][~v]), 1), "peak", np.abs(mixd).max())
