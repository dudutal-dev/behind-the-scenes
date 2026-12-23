"""Dialogue with ElevenLabs (eleven_v4, Hebrew: the model both voices are verified for; vowel marks only on words that can be misread), one voice per character; the cube is pitched up.
usage: tts.py <film dir> [id ...] [--post]  (--post: keep the mp3 takes, redo only the processing)   Writes <id>.mp3 (raw, for the speech check), <id>.wav (48 kHz, processed) and lips.json."""
import json, sys, os, base64, subprocess, urllib.request
import numpy as np, soundfile as sf
VOICES = {"GUY": "PBHwEnXdzx0yfhIO2UCH", "CUBE": "s0T0DT6EAPeX57MQpn3I"}
PITCH = {"GUY": 1.0, "CUBE": 1.17}
TEMPO = {"GUY": 1.0, "CUBE": 1.08}   # user: the cube spoke a little slowly
# Delivery: the cube explains like a warm teacher; the guy asks real questions and plays his lines for laughs.
# A line can set its own "tone" (a v3 audio tag text) to override this; its own [tags] in "say" are kept after it.
TONE = {"CUBE": "like a warm, lively teacher, clear and confident, at a brisk natural pace", "GUY_Q": "genuinely curious, asking a real question", "GUY": "playful, funny, comically overconfident"}
STAB = {"GUY": 0.5, "CUBE": 0.5}
def tone(l):
    if "tone" in l: return l["tone"]
    if l["who"] == "CUBE": return TONE["CUBE"]
    return TONE["GUY_Q"] if "?" in l["text"] else TONE["GUY"]
D = sys.argv[1]; lines = json.load(open(f"{D}/lines.json")); out = f"{D}/voice"; os.makedirs(out, exist_ok=True); POST = "--post" in sys.argv; only = set(sys.argv[2:]) - {"--post"}
for l in lines:
    if only and l["id"] not in only: continue
    tn = tone(l); txt = l.get("say") or l["text"]
    body = {"text": (f"[{tn}] " if tn else "") + txt, "model_id": "eleven_v4", "language_code": "he", "voice_settings": {"stability": STAB[l["who"]], "similarity_boost": 0.8}}
    h = {"Content-Type": "application/json", "xi-api-key": os.environ.get("XI_API_KEY", "dummy")}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICES[l['who']]}?output_format=mp3_44100_128", data=json.dumps(body).encode(), headers=h, method="POST")
    if not POST: open(f"{out}/{l['id']}.mp3", "wb").write(urllib.request.urlopen(req, timeout=120).read())
    k = PITCH[l["who"]]
    tp = TEMPO[l["who"]]
    af = f"asetrate=44100*{k},aresample=48000,atempo={tp/k:.5f}," if k != 1 else (f"aresample=48000,atempo={tp:.5f}," if tp != 1 else "aresample=48000,")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{out}/{l['id']}.mp3", "-af", af + "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", "-ac", "1", f"{out}/{l['id']}.wav"], check=True)
    print(l["id"], round(sf.info(f"{out}/{l['id']}.wav").duration, 2), flush=True)
# lip sync: openness (RMS) and brightness (spectral centroid) per 1/24 s
lips, dur = {}, {}
for l in lines:
    y, sr = sf.read(f"{out}/{l['id']}.wav"); hop = sr // 24; win = int(.05 * sr); o, b = [], []
    for i in range(0, len(y), hop):
        s = y[max(0, i - win // 2): i + win // 2]; s = np.pad(s, (0, max(0, win - len(s))))
        rms = np.sqrt((s ** 2).mean()); S = np.abs(np.fft.rfft(s * np.hanning(len(s)))); f = np.fft.rfftfreq(len(s), 1 / sr)
        o.append(rms); b.append(float((S * f).sum() / (S.sum() + 1e-9)))
    p = np.percentile(o, 95) + 1e-9
    lips[l["id"]] = {"o": [round(float(np.clip((v / p - .1) / .8, 0, 1)), 2) for v in o], "b": [round(float(np.clip((v - 1200) / 2600, 0, 1)), 2) for v in b]}
    dur[l["id"]] = round(len(y) / sr, 3)
json.dump(lips, open(f"{out}/lips.json", "w")); json.dump(dur, open(f"{out}/dur.json", "w"))
