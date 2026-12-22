"""בונה את films/PLAN.md ואת films/plan/plan.html מקובצי films/plan/<קטגוריה>.json. usage: python3 films/plan/build.py"""
import json, os, html, collections, re
D = os.path.dirname(os.path.abspath(__file__)); L = lambda c: json.load(open(f"{D}/{c}.json"))
NAME = dict(home="בבית", cars="מכוניות", tech="בכיס", energy="חשמל ואנרגיה", move="בדרכים", infra="תשתיות", body="גוף ובריאות", nature="טבע ומזג אוויר", space="חלל", digital="מחשבים ורשת", ai="בינה מלאכותית", frontier="חזית הטכנולוגיה", life="החיים עצמם", invent="המצאות", wonders="פלאי תבל", secrets="סודות העבר", arms="נשק ולחימה", psy="פסיכדלים")
P = {c: L(c) for c in NAME}; T = {x["id"]: dict(x, cat=c) for c in P for x in P[c]}
FIRST = ["fridge", "lock", "toilet", "pressure", "quartz", "microwave", "induction", "ac", "solar-heater", "smoke", "soap", "washer", "dishwasher", "wifi", "battery", "pisa"]
WAVES = [("כיפת ברזל", "הסרט הראשון בסגנון החדש. קובע את הרמה לכל השאר.", ["irondome"]),
  ("מחליפים את מה שכבר באפליקציה", "16 סרטונים. ל־13 של הבית יש תסריט וקולות סופיים; לוויי־פיי, לסוללה ולפיזה יוקלט תסריט חדש.", FIRST),
  ("מכוניות", "תסריטים וקולות סופיים כבר מוכנים. מכונית משותפת אחת נבנית פעם אחת ונפתחת כל פעם במקום אחר.", [x["id"] for x in P["cars"]])]
done = {i for w in WAVES for i in w[2]}
for c in ("tech", "energy", "move", "infra", "body", "nature", "space", "digital", "ai", "frontier", "life", "invent", "wonders", "secrets", "arms", "psy"): WAVES.append((NAME[c], "", [x["id"] for x in P[c] if x["id"] not in done]))
assert sorted(i for w in WAVES for i in w[2]) == sorted(T) and len(T) == 188
SZ = dict(S="קל", M="בינוני", L="גדול"); n = 0; esc = html.escape
md = ["# תכנית סרטונים: כל 188 הנושאים בסגנון החדש", "", "הסגנון: דגם מיניאטורי בתלת־ממד על בסיס עץ עגול, עם הבחור והקובייה. הסרט המייצג: `films/irondome-3d`.", "הפירוט המלא לכל נושא (שוטים, צבעים, מה בונים, קושי צפוי) נמצא ב־`films/plan/<קטגוריה>.json`. הקובץ הזה נבנה מהם עם `films/plan/build.py`.", "",
 "## כללים לכל סרט", "", "- **סיפור עם החלטה או הפתעה**, לא רשימת חלקים. משהו כבר קורה בשלוש השניות הראשונות.", "- **אמצעי אחד ברור** שמראה את מה שלא רואים.", "- **מידות אמיתיות** לחפץ הראשי, ובדיקה מול תמונה של הדבר האמיתי לפני הבנייה.", "- הדמויות עומדות, מסתובבות, מחוות וקופצות. **הן לא הולכות**, והן תמיד שלמות בתמונה.", "- אין טקסט קריא בתוך התלת־ממד. תוויות נוספות מעל התמונה.", "- כל סרט שונה משכניו בנוף, בשעת היום ובצבעים.", "- נושאים רגישים: טון ענייני, בלי בדיחות, בלי הוראות שימוש או בנייה.", "",
 "## שלבי העבודה לכל סרט", "", "1. תסריט לפי השוטים בתכנית, הקלטה ובדיקת תמלול (מדלגים אם הקולות כבר קיימים).", "2. בניית הדגם ותמונות בדיקה: פרופורציות, עיניים, ידיים.", "3. תצוגת תנועה קטנה של כל הסרט, ותיקונים.", "4. רינדור מלא, כתוביות, פסקול ובדיקת מסגרת.", "5. אישור שלך. רק אז הסרט הישן מוחלף באפליקציה.", "", "## סדר העבודה", "", "| שלב | קבוצה | סרטים | קולות מוכנים | סרטים גדולים |", "|---|---|---|---|---|"]
for i, (t, s, ids) in enumerate(WAVES): md.append(f"| {i} | {t} | {len(ids)} | {sum(bool(T[k]['voice']) for k in ids)} | {sum(T[k]['size'] == 'L' for k in ids)} |")
H = []
for i, (t, s, ids) in enumerate(WAVES):
    md += ["", f"## {i}. {t} ({len(ids)})", ""] + ([s, ""] if s else []) + ["| # | נושא | הבחור טוען | הדגם | ההפתעה | גודל |", "|---|---|---|---|---|---|"]
    H.append(f'<section id="w{i}"><h2>{i}. {esc(t)} <small>{"סרט אחד" if len(ids) == 1 else str(len(ids)) + " סרטים"}</small></h2>' + (f"<p>{esc(s)}</p>" if s else ""))
    for k in ids:
        x = T[k]; n += 1; c = lambda v: str(v).replace("|", "/").replace("\n", " "); md.append(f"| {n} | {c(x['title'])}{' 🎙' if x['voice'] else ''} | {c(x['claim'])} | {c(x['model'])} | {c(x['surprise'])} | {SZ[x['size']]} |")
        row = lambda a, b: f"<dt>{a}</dt><dd>{b}</dd>"
        H.append(f'<details><summary><b>{n}. {esc(x["title"])}</b>{" <i>קולות מוכנים</i>" if x["voice"] else ""}<span>״{esc(x["claim"].strip("״"))}״</span></summary><dl>' + row("הדגם", esc(x["model"])) + row("פתיחה", esc(x["opening"])) + row("איך רואים את הנסתר", esc(x["device"])) + row("השוטים", "<ol>" + "".join(f"<li>{esc(re.sub(chr(92)+"[[a-z0-9, ]+"+chr(92)+"] *", "", b))}</li>" for b in x["beats"]) + "</ol>") + row("ההפתעה", esc(x["surprise"])) + row("סיום", esc(x["ending"])) + row("צבעים", esc(", ".join(x["palette"]))) + row("בונים במיוחד", esc(", ".join(x["new_models"]))) + row("הקושי", esc(x["difficulty_note"])) + "</dl></details>")
    H.append("</section>")
kit = collections.Counter(t for x in T.values() for t in x["kit"]); md += ["", "🎙 = תסריט וקולות סופיים כבר מוכנים.", "", "## ערכת בנייה משותפת", "", "חלקים שמשרתים הכי הרבה סרטים, ולכן נבנים ראשונים (מספר הסרטים בסוגריים):", "", ", ".join(f"`{k}` ({v})" for k, v in kit.most_common(28)), "",
 "## לאמת לפני הקלטה או בנייה", "", "- רוב המידות של החפצים נכתבו מידע כללי ולא חופשו במקור. בודקים כל אחת מול תמונה או מקור לפני הבנייה.", "- פיזה: זוויות הנטייה, הגובה והמשקל.", "- סטונהנג׳: נתוני האפליקציה אומרים ״בין שני הטריליתונים״, וכנראה הכוונה לשני עמודי הטריליתון הגבוה.", "- אבן רוזטה: האות T בשני הקרטושים. התכנית משתמשת רק ב־P, L, O.", "- טביעת אצבע: האפליקציה טוענת שאי אפשר לשחזר טביעה מהנקודות. זה מוחלט מדי.", "- היריון, לידה, הפריה ופסיכדלים: אישור תמונה או תסריט לפני הנפשה.", "- לא לפרסם ברצף סרטים דומים: אונייה וצוללת, NFC וכרטיס אשראי, LED ותא סולארי, שנאי ורשת החשמל, אנטיקיתרה, מגילות ומומיה.", ""]
open(f"{D}/../PLAN.md", "w").write("\n".join(md))
nav = "".join(f'<a href="#w{i}">{esc(t)} <b>{len(ids)}</b></a>' for i, (t, s, ids) in enumerate(WAVES))
open(f"{D}/plan.html", "w").write(f'''<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>תכנית הסרטונים</title><style>
:root{{color-scheme:light dark;--bg:#f7f4ee;--ink:#1f1d3d;--mut:#66637f;--card:#fff;--line:#e3ddd0;--ac:#c94f00}}@media(prefers-color-scheme:dark){{:root{{--bg:#15142b;--ink:#f1eee6;--mut:#aaa6c4;--card:#201f3d;--line:#34325a;--ac:#ff9a3d}}}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 Heebo,Arial,sans-serif}}main{{max-width:760px;margin:auto;padding:24px 16px 80px}}h1{{font-size:30px;line-height:1.2;margin:0 0 8px}}h2{{font-size:23px;margin:36px 0 8px}}h2 small{{font-size:15px;color:var(--mut);font-weight:400}}p{{margin:0 0 12px;color:var(--mut)}}
nav{{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0}}nav a{{color:var(--ink);text-decoration:none;border:1px solid var(--line);background:var(--card);border-radius:10px;padding:6px 12px;font-size:15px}}nav b{{color:var(--ac)}}
details{{background:var(--card);border:1px solid var(--line);border-radius:12px;margin:8px 0}}summary{{cursor:pointer;padding:12px 14px;list-style:none}}summary::-webkit-details-marker{{display:none}}summary span{{display:block;color:var(--mut);font-size:15.5px}}summary i{{font-style:normal;font-size:13px;color:var(--ac);margin-inline-start:6px}}dl{{margin:0;padding:0 14px 14px}}dt{{font-weight:700;margin-top:10px;color:var(--ac);font-size:15px}}dd{{margin:0}}ol{{margin:0;padding-inline-start:22px}}li{{margin:4px 0}}</style>
<main><h1>תכנית הסרטונים: 188 נושאים</h1><p>דגם מיניאטורי בתלת־ממד לכל נושא, בסגנון של כיפת ברזל. נגיעה בנושא פותחת את התכנית המלאה שלו.</p><nav>{nav}</nav>{"".join(H)}</main></html>''')
print(n, "topics", len("\n".join(md)))
