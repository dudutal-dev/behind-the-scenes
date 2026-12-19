"""Hebrew narration with ElevenLabs (eleven_v3). usage: tts.py lines.json voice/ [id ...]
The API key is injected by the environment's proxy, or read from XI_API_KEY."""
import json, sys, os, base64, subprocess, urllib.request
VOICE = os.environ.get("XI_VOICE", "8omuBrhKTcXj82HixX2g")
lines = json.load(open(sys.argv[1])); out = sys.argv[2]; only = set(sys.argv[3:])
os.makedirs(out, exist_ok=True)
for l in lines:
    if only and l["id"] not in only: continue
    body = {"text": l["say"], "model_id": "eleven_v3", "language_code": "he",
            "voice_settings": {"stability": 0.5, "similarity_boost": 0.8}}
    h = {"Content-Type": "application/json", "xi-api-key": os.environ.get("XI_API_KEY", "dummy")}
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
                                 data=json.dumps(body).encode(), headers=h, method="POST")
    r = json.load(urllib.request.urlopen(req, timeout=120))
    mp3 = f"{out}/{l['id']}.mp3"; open(mp3, "wb").write(base64.b64decode(r["audio_base64"]))
    json.dump(r.get("alignment"), open(f"{out}/{l['id']}.align.json", "w"), ensure_ascii=False)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ar", "48000", "-ac", "1", f"{out}/{l['id']}.wav"], check=True)
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{out}/{l['id']}.wav"]))
    print(l["id"], round(d, 2), flush=True)
