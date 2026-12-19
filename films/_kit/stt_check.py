"""Speech check with ElevenLabs Scribe: transcribes each line, compares with the script, saves word timings.
usage: stt_check.py <film dir> [id ...]  (exit 0 = every line matches)"""
import json, sys, os, re, uuid, urllib.request
D = sys.argv[1]; lines = json.load(open(f"{D}/lines.json")); d = f"{D}/voice"; only = set(sys.argv[2:])
def norm(s): return re.sub(r"[^\u05d0-\u05ea ]", "", re.sub(r"[\u0591-\u05c7]", "", s)).split()
bad = 0
for l in [l for l in lines if not only or l["id"] in only]:
    b = uuid.uuid4().hex; parts = []
    for k, v in (("model_id", "scribe_v2"), ("language_code", "he"), ("tag_audio_events", "false"), ("timestamps_granularity", "word")):
        parts.append(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
    parts.append(f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="a.mp3"\r\nContent-Type: audio/mpeg\r\n\r\n'.encode())
    parts.append(open(f"{d}/{l['id']}.mp3", "rb").read()); parts.append(f"\r\n--{b}--\r\n".encode())
    h = {"Content-Type": f"multipart/form-data; boundary={b}", "xi-api-key": os.environ.get("XI_API_KEY", "dummy")}
    r = json.load(urllib.request.urlopen(urllib.request.Request("https://api.elevenlabs.io/v1/speech-to-text", data=b"".join(parts), headers=h, method="POST"), timeout=120))
    words = [{"w": w["text"], "t0": w["start"], "t1": w["end"]} for w in r.get("words", []) if w.get("type") == "word"]
    json.dump(words, open(f"{d}/{l['id']}.words.json", "w"), ensure_ascii=False)
    want, got = norm(l["text"]), norm(l.get("asr") or r["text"]) if False else norm(r["text"])
    ok = want == got or norm(l.get("asr", "")) == got
    bad += not ok
    print("ok " if ok else "BAD", l["id"], "|", r["text"], flush=True)
sys.exit(1 if bad else 0)
