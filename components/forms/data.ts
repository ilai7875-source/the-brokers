import type { Lang } from "@/lib/whatsapp";

export const makes = [
  "טויוטה", "יונדאי", "קיה", "מאזדה", "סקודה", "מיצובישי", "סוזוקי", "ניסאן", "שברולט", "פולקסווגן",
  "רנו", "דאצ'יה", "פיג'ו", "סיטרואן", "סיאט", "אופל", "פורד", "הונדה", "סובארו", "לקסוס",
  "BMW", "מרצדס", "אאודי", "וולוו", "ג'יפ", "טסלה", "MG", "BYD", "גילי", "צ'רי",
];

export const makesEn = [
  "Toyota", "Hyundai", "Kia", "Mazda", "Skoda", "Mitsubishi", "Suzuki", "Nissan", "Chevrolet", "Volkswagen",
  "Renault", "Dacia", "Peugeot", "Citroen", "Seat", "Opel", "Ford", "Honda", "Subaru", "Lexus",
  "BMW", "Mercedes", "Audi", "Volvo", "Jeep", "Tesla", "MG", "BYD", "Geely", "Chery",
];

const regionsHe = ["צפון", "חיפה והסביבה", "שרון", "מרכז", "ירושלים והסביבה", "שפלה", "דרום"];
const regionsEn = ["North", "Haifa area", "Sharon", "Center", "Jerusalem area", "Shfela", "South"];

export const regions = (lang: Lang, includeAll = false) => {
  const list = (lang === "he" ? regionsHe : regionsEn).map((r) => ({ value: r, label: r }));
  if (includeAll) list.unshift({ value: lang === "he" ? "כל הארץ" : "Anywhere", label: lang === "he" ? "כל הארץ" : "Anywhere" });
  return list;
};

export function years(count = 30) {
  const now = new Date().getFullYear() + 1;
  return Array.from({ length: count }, (_, i) => String(now - i)).map((y) => ({ value: y, label: y }));
}
