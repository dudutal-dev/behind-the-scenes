"""סדר הזמנים של סרט בסדרה: מיקום כל שורה לפי אורך ההקלטה, זמני השער, חיתוך המוזיקה, כתוביות.
usage: timeline.py <film dir>   כותב timeline.json ו-subtitles_he.srt"""
import json, sys
D = sys.argv[1]; L = json.load(open(f"{D}/lines.json")); DU = json.load(open(f"{D}/voice/dur.json"))
vo, t, prev = {}, .4, None
ids = [l["id"] for l in L]; after_c1 = ids[ids.index("c1") + 1]
for i, l in enumerate(L):
    if prev is not None:
        pre = l.get("pre", .35)
        if l["id"] == after_c1: pre = max(pre, 2.75)
        if i == len(L) - 1: pre = max(pre, 1.5)
        t = vo[prev] + DU[prev] + pre
    vo[l["id"]] = round(t, 3); prev = l["id"]
op = vo["c1"] + DU["c1"] + .15
last = L[-1]["id"]; end = vo[last] + DU[last]
dur = round((end + 2.4) * 24) / 24
tl = {"dur": dur, "fps": 24, "bpm": 120, "vo": vo, "portal": {"open": round(op, 3), "rush": round(op + .75, 3), "sw": round(op + 1.5, 3)}, "cut": round(vo[last] - 1.0, 3)}
json.dump(tl, open(f"{D}/timeline.json", "w"), indent=1)
f = lambda s: "%02d:%02d:%02d,%03d" % (s // 3600, s % 3600 // 60, s % 60, round(s % 1 * 1000) % 1000)
open(f"{D}/subtitles_he.srt", "w").write("".join(f"{i+1}\n{f(vo[l['id']])} --> {f(max(vo[l['id']] + DU[l['id']] + .45, vo[l['id']] + 1.3))}\n{l['text']}\n\n" for i, l in enumerate(L)))
print(json.dumps(tl))
