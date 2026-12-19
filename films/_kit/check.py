"""בדיקת סרט גמור: גיליון פריימים כל שתי שניות, תמלול המיקס הסופי מול התסריט, פריימים שחורים.
usage: check.py <film dir>"""
import json, os, re, subprocess, sys, uuid, urllib.request, glob
D = os.path.abspath(sys.argv[1]); N = os.path.basename(D); V = f"{D}/{N}.mp4"; O = f"{D}/out/chk"; os.makedirs(O, exist_ok=True)
for f in glob.glob(f"{O}/f*.jpg"): os.remove(f)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", V, "-vf", "fps=0.5,scale=300:-1", f"{O}/f%02d.jpg"], check=True)
LIB = os.environ.get("LIB", "/root/lemo-opuscar")
subprocess.run([f"{LIB}/.venv/bin/python", f"{LIB}/core/render/sheet.py", f"{O}/sheet.jpg", *sorted(glob.glob(f"{O}/f*.jpg")), "--cols", "10", "--w", "250"], check=True, capture_output=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", V, "-vn", "-ac", "1", "-ar", "16000", f"{O}/a.mp3"], check=True)
b = uuid.uuid4().hex; parts = [f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in (("model_id", "scribe_v2"), ("language_code", "he"), ("tag_audio_events", "false"))]
parts += [f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="a.mp3"\r\nContent-Type: audio/mpeg\r\n\r\n'.encode(), open(f"{O}/a.mp3", "rb").read(), f"\r\n--{b}--\r\n".encode()]
r = json.load(urllib.request.urlopen(urllib.request.Request("https://api.elevenlabs.io/v1/speech-to-text", data=b"".join(parts), headers={"Content-Type": f"multipart/form-data; boundary={b}", "xi-api-key": "dummy"}, method="POST"), timeout=180))
norm = lambda s: re.sub(r"[^\u05d0-\u05ea ]", "", re.sub(r"[\u0591-\u05c7]", "", s)).split()
want = norm(" ".join(l["text"] for l in json.load(open(f"{D}/lines.json")))); got = norm(r["text"])
import difflib
sm = difflib.SequenceMatcher(None, want, got); diffs = [(want[a:b], got[c:d]) for tag, a, b, c, d in sm.get_opcodes() if tag != "equal"]
print("FINAL MIX words", len(want), "match", round(sm.ratio(), 3), "diffs", diffs)
bl = subprocess.run(["ffmpeg", "-i", V, "-vf", "blackdetect=d=0.1", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr.count("black_start")
dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", V], capture_output=True, text=True).stdout.strip()
print("black segments", bl, "| duration", dur, "| size MB", round(os.path.getsize(V) / 1e6, 1), "| sheet", f"{O}/sheet.jpg")
