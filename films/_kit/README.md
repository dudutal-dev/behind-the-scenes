# ערכת הסדרה: סרטוני קריקטורה של "מאחורי הקלעים"

כל סרט הוא תיקייה `films/<id>-toon/` עם דף שמצויר בקוד (canvas 2D) ונבנה לסרטון אנכי 1080×1920, 24 פריימים, כדקה.
הערכה המשותפת כאן: שתי הדמויות, השער, המעבר, הכתוביות, המצלמה, סדר הזמנים, הפסקול והבנייה.
דוגמה מלאה: `films/fridge-toon/`.

## מבנה תיקיית סרט

| קובץ | מה |
|---|---|
| `kit` | קישור סימבולי ל-`../_kit` (`ln -s ../_kit kit`) |
| `index.html` | עותק של `_kit/index.html` |
| `lines.json` | הדיאלוג: `id`, `who` (GUY / CUBE), `text` (כתובית), `say` (מה שנשלח לקול, אפשר עם ניקוד ותגיות כמו `[deadpan]`), `pre` (רווח לפני, ברירת מחדל 0.35), `tone` (אופציונלי: עוקף את טון ההגשה) |
| `film.js` | העולם של הנושא: החדר בפתיחה, העולם שבפנים, שוטים, אירועי סאונד |
| `voice/` | הקלטות, `lips.json`, `dur.json` (נוצרים בכלי) |
| `timeline.json`, `subtitles_he.srt`, `events.json` | נוצרים בכלים |
| `<id>-toon.mp4`, `poster.jpg` | התוצר |

**טון ההגשה** (ב-`tts.py`): הקובייה מסבירה כמו מורה חמה וסבלנית. הבחור שואל שאלות אמיתיות בסקרנות (שורה עם "?"), ובשאר השורות משחק להומור, בביטחון מוגזם. התגית נוספת אוטומטית לפני `say`, והתגיות של השורה עצמה נשמרות אחריה.

## מבנה קבוע של כל סרט

| שורה | מי | מה |
|---|---|---|
| `g1` | הבחור | הטעות הנפוצה של הנושא, בביטחון (מתוך `myth.claim`) |
| `c1` | הקובייה | "לא בדיוק." + תיקון קצר + "בוא נסתכל פנימה." השער נפתח אחריה |
| 3–7 שורות | הקובייה מסבירה את השלבים (`steps`), הבחור שואל ביניהם | בתוך המנגנון |
| שורת "ואם…" | הבחור | חוזר לטעות או מציע משהו מטופש |
| תוצאה | הקובייה | מה יקרה באמת. אחריה הבחור יכול להגיב במילה (נבהל, מזיע) |
| אחרונה | הקובייה | משפט הסיום (`take`), בשקט: המוזיקה נחתכת לפניה |

כ-100–115 מילים בסך הכול, כדי שהסרט ייצא 55–62 שניות. השורה ש-id שלה בא אחרי `c1` מקבלת אוטומטית רווח של 2.75 שניות (השער והמעבר).

## הפקה

```bash
export PATH=/root/ff7:$PATH; PY=/root/lemo-opuscar/.venv/bin/python
$PY films/_kit/tts.py films/<id>-toon            # הקלטה (ElevenLabs דרך הפרוקסי). אפשר לציין ids להקלטה חוזרת
$PY films/_kit/stt_check.py films/<id>-toon      # תמלול כל שורה מול הטקסט; BAD = לנסח מחדש או לנקד ב-say ולהקליט שוב
$PY films/_kit/timeline.py films/<id>-toon       # סדר זמנים וכתוביות
cd /root/lemo-opuscar && node core/render/still.mjs /abs/films/<id>-toon 2 12 20 --size 1080x1920   # פריימים לבדיקה ב-stills/
sh films/_kit/build.sh films/<id>-toon <שנייה לפוסטר>   # סרט מלא
python3 films/_kit/check.py films/<id>-toon     # גיליון פריימים, תמלול המיקס הסופי, פריימים שחורים
```

## API של kit.js (בקצרה)

- `K.init(); await K.load();` בתחילת film.js. אחר כך `K.AT.<id>` (תחילת שורה), `K.END.<id>`, `K.PT.open/rush/sw` (שער נפתח, זום, תחילת העולם הפנימי), `K.DUR`, `K.CUT`.
- `K.GUY(x, y, s, face, t, {mood, look, ...})` ו-`K.CUBE(x, y, s, face, t, {mood, device, press, point, ...})`. מקור בכפות הרגליים, גובה הבחור כ-560·s, הקובייה כ-280·s. הפה, המצמוץ והמחוות אוטומטיים לפי ההקלטות. mood לבחור: proud, neutral, curious, surprised, panic, calm, happy. לקובייה: deadpan, explain, smug, surprised, happy.
- `K.camera(t, shots)`: רשימת `[t0, [x, y, zoom], [x, y, zoom], ease?]`. `K.introShots(two, med, target)` נותן את שלושת שוטי הפתיחה (שניים, בינוני על הקובייה, זום לתוך השער). `K.shake(t0, d, a)`.
- `K.portalAt(x, y, t, R)`, `K.deviceOut(t)`, `K.devicePress(t)`: השער בחדר.
- `K.room({...})`, `K.counter(x0, x1, top, {...})`: תפאורת בית. `K.tube(pts, w, col, hi)`, `K.path(pts)`, `K.snake(...)`, `K.heatWave(...)`, `K.thermo(...)`, `K.tag(str, x, y, {size, bg})`.
- כל פונקציות הציור של toon.js זמינות: `shape(pts, {fill, lw, shade})`, `fillOnly`, `stroke(pts, lw, {line})`, `ell`, `rr`, `rect`, `spline`, `quad`, `noodle`, `dot`, `push/pop/translate/rotate/scale`, `screenRect`, `bands`, `text`.
- `K.run(render, events)`: מפעיל. אירועי השער נוספים לבד. סוגי אירועים ב-`_kit/mix.py`: tick, pin, ding (m), align, slam, thump, clack, pop, blink, whoosh (dur), hum (dur, f), hiss (dur), bubbles (dur, rate), drip, beep, alarm (dur), splash, crash, creak, rumble (dur), sweep (dur, f0, f1).

## כללי סגנון

- קו עבה כהה ורוטט, צבע שטוח, צל קשה אחד. דמויות על שניים (`K.q12(t)`), מצלמה על אחדים.
- צבעים ריאליסטיים לפי החומר (נחושת, פלדה, פליז, מים, קרמיקה). רק השער זוהר בתכלת.
- הכתוביות יושבות למעלה, בגובה 230–540 בפריים: לא לשים שם פנים או מידע חשוב. באפליקציה פס הכותרת והלשוניות מכסים את החמישית התחתונה (מתחת ל-1550), והטלפון חותך כ-110 פיקסלים מכל צד, אז הפעולה החשובה נשארת בין x=110 ל-970.
- אחרי כל רגע מוזר: תגובה של הבחור. משפט הסיום בשקט.

## בדיקת דמויות שלמות (חובה לפני כל בנייה)

```
cd /root/lemo-opuscar && node /home/user/behind-the-scenes/films/_kit/framecheck.mjs /home/user/behind-the-scenes/films/<id>-toon 0.25
```

הכלי מרנדר פריים כל רבע שנייה ובודק ששתי הדמויות שלמות בתוך האזור שנראה בטלפון: x בין 110 ל-970 (הצדדים נחתכים), מעל y=1550 (פס הכותרת והלשוניות), והראש לא מוסתר מתחת ללוחית הכתוביות. התוצאה צריכה להיות `ok`. רק בזמן מעבר השער מותר חיתוך.

