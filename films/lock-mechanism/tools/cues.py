"""Subtitle cues from the script and the word timings: one cue per sentence. Writes cues.json and the .srt."""
import json, re, sys, os
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = json.load(open(f"{here}/timeline.json")); L = json.load(open(f"{here}/lines.json"))
cues = []; marks = {}
for l in L:
    t0 = T["vo"][l["id"]]; W = json.load(open(f"{here}/voice/{l['id']}.words.json"))
    sents = [s.strip() for s in re.split(r"(?<=[.?!])\s+", l["text"]) if s.strip()]
    # merge very short sentences into the previous one
    merged = []
    for s in sents:
        if merged and (len(s) < 14 or len(merged[-1]) < 14): merged[-1] += " " + s
        else: merged.append(s)
    k = 0
    for s in merged:
        n = len(s.split()); ws = W[k:k + n] if k + n <= len(W) else W[k:]
        a = t0 + (ws[0]["t0"] if ws else 0); b = t0 + (ws[-1]["t1"] if ws else 1)
        cues.append({"t0": round(a - 0.08, 3), "t1": round(b, 3), "text": s, "line": l["id"]}); k += n
    marks[l["id"]] = [{"w": w["w"], "t": round(t0 + w["t0"], 2)} for w in W]
for i, c in enumerate(cues):
    nxt = cues[i + 1]["t0"] if i + 1 < len(cues) else T["dur"]
    c["t1"] = round(min(nxt - 0.04, max(c["t1"] + 0.6, c["t0"] + 1.8)), 3)
json.dump(cues, open(f"{here}/cues.json", "w"), ensure_ascii=False, indent=1)
json.dump(marks, open(f"{here}/voice/marks.json", "w"), ensure_ascii=False)
def ts(t): return "%02d:%02d:%02d,%03d" % (t // 3600, t % 3600 // 60, t % 60, round(t % 1 * 1000) % 1000)
open(f"{here}/subtitles_he.srt", "w").write("".join(f"{i+1}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{c['text']}\n\n" for i, c in enumerate(cues)))
for c in cues: print(c["t0"], c["t1"], c["text"])
