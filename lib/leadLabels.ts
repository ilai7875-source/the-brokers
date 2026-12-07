// שמות השדות בעברית, להצגה בעמוד הניהול ובקישור האישי.

export const sellerLabels: [key: string, label: string][] = [
  ["plate", "מספר רכב"], ["make", "יצרן"], ["model", "דגם"], ["year", "שנתון"], ["trim", "גימור"],
  ["engine", "מנוע"], ["gearbox", "תיבה"], ["color", "צבע"], ["km", "קילומטראז'"], ["hands", "יד"],
  ["ownership", "בעלות"], ["testUntil", "טסט עד"], ["service", "טיפולים"], ["serviceNote", "פירוט טיפולים"],
  ["accidents", "תאונות וצבע"], ["accidentsNote", "פירוט תאונות"], ["lien", "שעבוד"], ["issues", "תקלות ידועות"],
  ["keys", "מפתחות"], ["price", "מחיר מבוקש"], ["priceMode", "גמישות"], ["region", "אזור"],
  ["viewing", "זמינות לראות"], ["reason", "סיבת מכירה"], ["extras", "תוספות"], ["missingPhotos", "תמונות חסרות"],
  ["inspection", "בדיקה במכון"], ["importType", "סוג יבוא"], ["engineCc", "נפח מנוע"], ["firstRoad", "עלייה לכביש"],
  ["prevOwnership", "בעלויות קודמות"], ["chassis", "פגיעת שלדה"], ["airbags", "כריות אוויר נפתחו"], ["lastServiceKm", "טיפול אחרון בק\"מ"],
  ["timingBelt", "רצועת/שרשרת טיימינג"], ["tiresState", "מצב צמיגים"], ["batteryHealth", "בריאות סוללה"], ["warranty", "אחריות בתוקף עד"],
  ["smoking", "עישון ברכב"], ["parking", "חניה"], ["recalls", "קריאות שירות"],
];

export const buyerLabels: [key: string, label: string][] = [
  ["models", "דגמים"], ["openToSuggestions", "פתוח להצעות"], ["carType", "סוג רכב"], ["budgetMin", "תקציב מינימלי"],
  ["budgetMax", "תקציב מקסימלי"], ["minYear", "שנתון מינימלי"], ["maxKm", "ק\"מ מקסימלי"], ["maxHands", "יד מקסימלית"],
  ["engine", "מנוע"], ["gearbox", "תיבה"], ["exLeasing", "ליסינג לשעבר"], ["mustHave", "חובה ברכב"], ["region", "אזור"],
  ["timing", "מועד רכישה"], ["tradeIn", "טרייד-אין"], ["financing", "מימון"], ["requests", "בקשות"], ["special", "בקשות פרטניות"],
];

export const photoLabels: Record<string, string> = {
  front: "חזית", back: "אחור", right: "צד ימין", left: "צד שמאל", interior: "פנים קדמי", dash: "לוח שעונים",
  rear_seats: "מושב אחורי", trunk: "תא מטען", engine: "מנוע", tires: "צמיגים", damage: "נזק", other: "נוספת",
  doc_test: "מסמך: טסט / רישיון רכב", doc_service: "מסמך: טיפולים", doc_inspection: "מסמך: בדיקת מכון",
  doc_tires: "מסמך: צמיגים", doc_other: "מסמך: אחר",
};

export const statusLabels: Record<string, string> = {
  new: "חדש", active: "פעיל", handling: "בטיפול", closed: "נסגר",
};

export function display(v: unknown): string {
  if (v === true) return "כן";
  if (v === false || v === null || v === undefined) return "";
  if (Array.isArray(v)) return v.join(", ");
  return String(v);
}
