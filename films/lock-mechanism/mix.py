"""פסקול "מנעול צילינדר": מוזיקה מסונתזת (מרימבה, גלוקנשפיל, ויברפון, בס פיציקטו), פולי מאירועי הסרט וקריינות.
הכול נקרא מ-timeline.json ומ-events.json, כך שכל צליל יושב על הפריים שלו. פלט: out/mix.wav"""
import json, os, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get("LIB", os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(LIB, "core", "audio"))
import sfx
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add

TL = json.load(open(f"{HERE}/timeline.json")); EV = json.load(open(f"{HERE}/events.json"))["ev"]
DUR = TL["dur"]; BEAT = 60 / TL["bpm"]; BAR = 4 * BEAT
N = int(DUR * SR)
music = np.zeros((N, 2), np.float32); foley = np.zeros((N, 2), np.float32); voice = np.zeros((N, 2), np.float32)
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
rng = np.random.default_rng(3)

def marimba(m, v=1.0, d=1.1):
    f = mf(m); tt = t_(d); a = np.minimum(1, tt / .003)
    x = np.sin(2 * np.pi * f * tt) * env_exp(d, .28) + .28 * np.sin(2 * np.pi * 4 * f * tt) * env_exp(d, .07) + .08 * np.sin(2 * np.pi * 9.2 * f * tt) * env_exp(d, .025)
    return (x * a * v).astype(np.float32)
def glock(m, v=1.0, d=2.2):
    f = mf(m); tt = t_(d)
    x = np.sin(2 * np.pi * f * tt) * env_exp(d, .9) + .45 * np.sin(2 * np.pi * 2.76 * f * tt) * env_exp(d, .35) + .2 * np.sin(2 * np.pi * 5.4 * f * tt) * env_exp(d, .12)
    return (x * np.minimum(1, tt / .001) * v).astype(np.float32)
def vib(m, v=1.0, d=4.0):
    f = mf(m); tt = t_(d)
    x = (np.sin(2 * np.pi * f * tt) + .16 * np.sin(2 * np.pi * 4 * f * tt) * env_exp(d, .5)) * env_exp(d, 1.6) * (1 + .22 * np.sin(2 * np.pi * 4.6 * tt))
    return (x * np.minimum(1, tt / .004) * np.minimum(1, (d - tt) / .3) * v).astype(np.float32)
def pizz(m, v=1.0, d=.9):
    f = mf(m); tt = t_(d)
    x = sum(np.sin(2 * np.pi * f * k * tt) * env_exp(d, .32 / k ** .7) / k ** 1.1 for k in range(1, 7))
    return (lp(x, 1400) * np.minimum(1, tt / .004) * v).astype(np.float32)

# ───── מוזיקה ─────
bar = lambda b, beat=0.0: (b - 1) * BAR + beat * BEAT
CH = {"Dm": [50, 62, 65, 69, 74], "Bb": [46, 62, 65, 70, 74], "F": [41, 60, 65, 69, 72], "C": [48, 60, 64, 67, 72],
      "D": [50, 62, 66, 69, 74], "G": [43, 62, 67, 71, 74], "A": [45, 61, 64, 69, 73]}
def ostinato(b0, chords, gain=.5, rise=0.0):
    for i, c in enumerate(chords):
        root, *n = CH[c]; pat = [n[0], n[2], n[1], n[2], n[3], n[2], n[1], n[2]]
        for k, m in enumerate(pat):
            t = bar(b0 + i, k * .5); g = gain * (1 + rise * (i * 8 + k) / (len(chords) * 8)) * (1.15 if k % 4 == 0 else .82)
            add(music, marimba(m, g), t, 1, -.25 + .5 * (k % 2))
        add(music, pizz(root, .55 * gain / .5), bar(b0 + i, 0), 1, 0); add(music, pizz(root + 7, .4 * gain / .5), bar(b0 + i, 2), 1, 0)
# תיבות 3–10: האוסטינטו נכנס עם החתך
ostinato(3, ["Dm", "Dm", "Bb", "Bb", "F", "F", "C", "C"], .42)
# תיבות 11–13: ויברפון מוחזק בלבד
for b, ns in [(11, [62, 69]), (12, [62, 70]), (13, [61, 69])]:
    for m in ns: add(music, vib(m, .34), bar(b), 1, -.2 if m < 65 else .2)
# תיבות 14–16: טיפוס עד השקט ב-37.2
for i, c in enumerate(["Dm", "Bb", "A"]):
    root, *n = CH[c]; seq = [n[0], n[1], n[2], n[3], n[1], n[2], n[3], n[3] + 12 - (0 if i < 2 else 12)]
    for k, m in enumerate(seq):
        t = bar(14 + i, k * .5)
        if t >= 37.15: break
        add(music, marimba(m + (2 if False else 0), .36 + .03 * (i * 8 + k)), t, 1, -.3 + .6 * k / 7)
    add(music, pizz(root, .5 + .1 * i), bar(14 + i), 1, 0)
# 39.0: היישור. אקורד מלא ומז'ור
for m in CH["D"]: add(music, marimba(m, .6, .9), 39.0, 1, 0)
for m in [62, 66, 69]: add(music, vib(m, .3, 1.6), 39.0, 1, 0)
add(music, glock(86, .5), 39.0, 1, .2); add(music, pizz(38, .9, 1.4), 39.0, 1, 0)
ostinato(17.5, ["D", "G", "A"], .4)
# 46.8 והלאה: דליל, מסתיים על טוניקה
for k in range(15):
    t = 46.8 + k * BEAT
    if t >= 55.7: break
    add(music, marimba([62, 69, 66, 69][k % 4], .3), t, 1, -.2 + .4 * (k % 2))
    if k % 4 == 0: add(music, pizz(50 if (k // 4) % 2 == 0 else 43, .42), t, 1, 0)
for m in [50, 62, 66, 69, 74]: add(music, marimba(m, .6, 2.4), 55.8, 1, 0)
for m in [62, 69, 76]: add(music, vib(m, .4, 4.1), 55.8, 1, 0)
add(music, pizz(38, .8, 1.6), 55.8, 1, 0); add(music, glock(90, .32), 55.8, 1, .25)

# ───── פולי ─────
def tick(p=1.0, v=1.0):                         # נקישת פין: שלוש מיקרו-נקישות מתכתיות
    d = .09; out = np.zeros(int(d * SR), np.float32)
    for dt, g, f in [(0, .5, 5200), (.011, 1, 3900), (.027, .6, 2600)]:
        c = (hp(noise(.03), 2200) * env_exp(.03, .0016) + .8 * np.sin(2 * np.pi * f * p * t_(.03)) * env_exp(.03, .006)) * g
        s = int(dt * SR); out[s:s + len(c)] += c[:len(out) - s]
    return norm(out) * v
def scrape(d, v=1.0, soft=False):               # מפתח מחליק בחריץ
    x = bp(noise(d), 1800, 6500 if not soft else 4200) * (.6 + .4 * np.abs(lp(noise(d), 30)) * 6)
    tt = t_(d); e = np.sin(np.pi * np.clip(tt / d, 0, 1)) ** .7
    return norm(x * e) * v
def swish(d, v=1.0): return norm(hp(sfx.whoosh(d), 2600)) * v
def clunk(v=1.0, f=95): return norm(sfx.thump(1, f) + .5 * np.pad(sfx.clack(.7), (0, int(.35 * SR) - int(.09 * SR)))[:int(.35 * SR)]) * v
DYE = {"power": lambda: vib(57, .4, 2.5), "trans": lambda: marimba(62, .7, 1.4)}
PIN_NOTES = [74, 76, 77, 81, 84]; DIG_NOTES = [74, 76, 78, 81, 86]
for e in EV:
    t, ty = e["t"], e["type"]
    if ty == "pin":
        add(foley, tick(.9 + .08 * e["i"], .5), t, .5, e.get("pan", 0))
        if t < 3.0: add(music, glock(PIN_NOTES[e["i"]] + 12, .22), t, 1, e.get("pan", 0))
    elif ty == "slide": add(foley, scrape(e["dur"], .3 if not e.get("soft") else .14, bool(e.get("soft"))), t, .5, -.3)
    elif ty == "jam": add(foley, clunk(.9), t - .02, .8, 0)
    elif ty == "cut": add(foley, swish(e["dur"] * .8, .5), t + .1, .5, 0)
    elif ty == "dye":
        if e["sys"] == "reg": add(music, glock(PIN_NOTES[e["i"]], .34), t, 1, -.5 + .25 * e["i"])
        else: add(music, DYE[e["sys"]](), t, 1, 0)
    elif ty == "draw": add(foley, swish(.9, .25), t, .4, .2); add(music, glock(81, .25), t, 1, .3)
    elif ty == "spring":
        for i in range(5): add(foley, tick(1.5, .25), t + i * .12, .4, -.5 + .25 * i)
    elif ty == "accent": add(foley, clunk(.7, 70), t, .7, 0); add(music, vib(63, .3, 3), t, 1, 0)
    elif ty == "align": add(foley, tick(.7, 1.0), t, 1.0, 0); add(foley, sfx.clack(.9, .8), t + .01, .7, 0)
    elif ty == "turn":
        d = e["dur"]; x = bp(sfx.brown(d), 120, 900) * np.sin(np.pi * t_(d) / d) ** .6
        add(foley, norm(x) * .5, t, .5, 0)
        for k in range(7): add(foley, tick(.6, .2), t + d * (k + .5) / 7, .3, .3)
    elif ty == "thunk": add(foley, clunk(1.0, 80), t - .02, .9, .2)
    elif ty == "cutto": add(foley, tick(1.2, .4), t, .4, 0)
    elif ty == "digit": add(foley, tick(1.3, .35), t, .4, -.4 + .2 * e["i"]); add(music, glock(DIG_NOTES[e["i"]], .36), t, 1, -.4 + .2 * e["i"])
    elif ty == "big": add(foley, sfx.thump(.5, 60), t, .5, 0); add(music, vib(62, .36, 3), t, 1, -.1); add(music, vib(69, .3, 3), t, 1, .1)
# אוויר חדר שקט מאוד
room = lp(sfx.brown(DUR), 500) * .012
foley[:, 0] += room[:N]; foley[:, 1] += np.roll(room, 4000)[:N]

# ───── קריינות ─────
for lid, t0 in TL["vo"].items():
    x, sr = sf.read(f"{HERE}/voice/{lid}.wav"); assert sr == SR
    add(voice, x.astype(np.float32), t0, 1, 0)
v = voice[:, 0] / 1.414
v = sfx.compress(hp(v, 80), thr=.12, ratio=3.0)
vr = np.sqrt(np.mean(v[np.abs(v) > 1e-3] ** 2)); v *= .1 / vr                  # RMS קול ≈ −20 dBFS
# הנמכת המוזיקה מתחת לדיבור
from scipy.ndimage import uniform_filter1d, maximum_filter1d
envv = uniform_filter1d(maximum_filter1d(np.abs(v), int(.25 * SR)), int(.2 * SR))
duck = 1 - .72 * np.clip(envv / .05, 0, 1)
mid = np.stack([bp(music[:, c], 300, 4000) for c in (0, 1)], 1)
music = (music - mid * .35 * (1 - duck)[:, None]) * duck[:, None]
mr = np.sqrt(np.mean(music ** 2)); music *= .03 / max(mr, 1e-9)                 # מוזיקה ≈ 10 dB מתחת לקול
mixb = music + foley * .5 + np.stack([v, v], 1)
fade = np.minimum(1, (DUR - np.arange(N) / SR) / .5); mixb *= fade[:, None]
mixb = np.stack([sfx.limit(mixb[:, c], .89) for c in (0, 1)], 1)
os.makedirs(f"{HERE}/out", exist_ok=True); sf.write(f"{HERE}/out/mix.wav", mixb, SR, subtype="PCM_24")
print("mix.wav", round(len(mixb) / SR, 2), "s  peak", round(float(np.abs(mixb).max()), 3))
