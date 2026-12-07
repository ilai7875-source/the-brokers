# The_brokers: האתר

אתר סטטי (Next.js) לתיווך רכב: מכירה ואיתור רכב, בעברית ובאנגלית. הטפסים שומרים פניות במסד D1 (Cloudflare, חינם) דרך functions/api, ומכינים הודעת WhatsApp. עמוד ניהול: /admin/.

כתובת מתוכננת: https://the-brokers.pages.dev (חינם, Cloudflare Pages)

## להעלות את האתר (חינם, בלי לכתוב קוד)

1. פותחים חשבון חינמי ב-https://dash.cloudflare.com עם המייל שלך.
2. בתפריט: Workers & Pages ← Create ← Pages ← Upload assets (אם הכפתור לא מופיע, מחפשים "Pages" בתפריט).
3. שם הפרויקט: `the-brokers`. השם הזה קובע את הכתובת the-brokers.pages.dev. אם הוא תפוס, בוחרים שם אחר ומעדכנים את `url` ב-`site.config.ts`, ואז בונים מחדש.
4. מעלים את התיקייה `out` (או מחלצים את `the-brokers-site.zip` ומעלים את מה שבתוכו).
5. Deploy. אחרי דקה האתר באוויר.

עדכון האתר: עושים Create new deployment באותו פרויקט, ומעלים שוב את `out`.

## אחרי שהאתר באוויר (חשוב ל-ChatGPT ו-Gemini)

- **Google Search Console** (חינם): מוסיפים את הכתובת ושולחים את `sitemap.xml`.
- **Bing Webmaster Tools** (חינם): אפשר לייבא מ-Search Console. ChatGPT נשען על האינדקס של Bing.
- **Cloudflare Web Analytics** (חינם, בלי עוגיות): מפעילים בלוח הבקרה של Pages.
- **Google Business Profile** כעסק שנותן שירות באזור, בלי להציג כתובת.
- **בכל מודעה ברשת ההפצה**: לצרף קישור לאתר.

## לשנות פרטים

כל ההגדרות שמשתנות נמצאות ב-`site.config.ts`: מספר WhatsApp, מייל לנגישות ופרטיות, סרטון, והסתרה או הצגה של עמודים.

- **סרטון:** מעתיקים קובץ MP4 ל-`public/video/` וממלאים `video.src`, למשל `"/video/explainer.mp4"`.
- **מדריכים:** נמצאים ב-`content/guides.ts`.
- **שאלות נפוצות:** נמצאות ב-`content/faq.ts`.

## למפתחים

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # בדיקות יחידה להודעות WhatsApp
npm run build      # יוצר את out/
python3 -m http.server 4321 -d out & python3 tests/e2e.py   # נגישות, טפסים, מובייל
```

| רכיב | למה הוא כאן |
| --- | --- |
| Next.js (static export) | HTML מוכן מראש: מהיר, טוב ל-SEO, ומתארח בחינם |
| TypeScript | תופס טעויות בנתונים לפני שהן מגיעות למשתמש |
| Tailwind CSS | שפת העיצוב מוגדרת כמשתנים, עם תמיכה מלאה ב-RTL |
| React Hook Form + Zod | טפסים מרובי שלבים עם ולידציה נגישה |
| IBM Plex Sans Hebrew | גופן חינמי, מאוחסן באתר עצמו (בלי בקשות לגוגל) |

מבנה הקוד:

- `app/(he)`: העמודים בעברית.
- `app/en`: העמודים באנגלית.
- `components`: רכיבים.
- `components/forms`: הטפסים.
- `lib/whatsapp.ts`: בניית ההודעות (נבדק ב-`tests/`).
- `lib/seo.ts`: מטא-דאטה ונתונים מובנים.
- `public/_headers`: כותרות אבטחה ל-Cloudflare.
- `public/llms.txt`: תקציר לסורקי AI.


## איך עדכונים עולים לאוויר
כל שינוי שנשמר בענף main נבנה, נבדק (npm test) ועולה לאוויר אוטומטית דרך GitHub Actions (‎.github/workflows/deploy.yml). אחרי כל העלאה, IndexNow מודיע למנועי החיפוש על הדפים.
מ-7.12.2026 Claude מחובר למאגר ומעלה עדכונים ישירות. העלאת קובצי update-....zip עדיין נתמכת כגיבוי (bootstrap.yml).
