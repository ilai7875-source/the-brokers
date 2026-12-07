// כל ההגדרות שבעל העסק עשוי לשנות נמצאות כאן, במקום אחד.

export const site = {
  name: "The_brokers",
  /** הכתובת הציבורית של האתר. כשמשנים כתובת (למשל לדומיין), משנים רק כאן. */
  url: "https://the-brokers.pages.dev",
  /** מספר WhatsApp בפורמט בינלאומי, בלי + ובלי מקפים */
  whatsapp: "972584700602",
  whatsappDisplay: "058-4700602",
  /** כתובת מייל לפניות נגישות ופרטיות בלבד. ריק = לא מוצג (מומלץ למלא לפני השקה). */
  email: "",
  owner: "עילאי כהן",
  ownerEn: "Ilai Cohen",
  areaServed: "ישראל",
  /** הנתון היחיד שמותר להציג על רשת ההפצה */
  networkClaim: "מעל 1,000 משתתפים במצטבר בקבוצות ובקהילות",
  networkClaimEn: "over 1,000 cumulative members across groups and communities",
  /** סרטון הסבר: כשיש קובץ, שמים אותו ב-public/video ומעדכנים כאן. ריק = מוצגים שלבים במקום סרטון. */
  /** סרטון רקע לדף הבית (MP4 קצר בלי קול, שיש לנו זכות להשתמש בו). ריק = בלי סרטון. למשל "/video/hero.mp4" */
  heroVideo: "/video/hero.mp4",
  video: {
    src: "",
    poster: "",
    captions: "",
  },
  /** עמודים שמוסתרים עד שיהיה להם תוכן אמיתי */
  pages: {
    deals: false,
    partners: false,
  },
  lastLegalUpdate: "2026-12-06",
} as const;

export type Locale = "he" | "en";
