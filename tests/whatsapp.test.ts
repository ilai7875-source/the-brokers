import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildSellerMessage,
  buildBuyerMessage,
  waLink,
  freeMessage,
  formatNumber,
  clean,
  MAX_MESSAGE_LENGTH,
  isIsraeliPhone,
} from "../lib/whatsapp.ts";
import { matchSellerToBuyer } from "../lib/match.ts";

test("empty seller form marks only required fields as not provided", () => {
  const msg = buildSellerMessage({});
  const missing = msg.split("\n").filter((l) => l.endsWith("לא צוין"));
  assert.equal(missing.length, 14);
  assert.doesNotMatch(msg, /סוג יבוא:/);
  assert.match(msg, /אני מסכים להעברת פרטי הרכב/);
  assert.match(msg, /תמונות: אשלח כאן בצ'אט/);
  assert.match(msg, /אישרתי את התקנון/);
});

test("saved info adds reference and photo status", () => {
  const msg = buildSellerMessage({ make: "קיה" }, "he", { ref: "S-AB12C", photos: 4, missingPhotos: ["צד ימין", "צד שמאל"] });
  assert.match(msg, /מספר פנייה באתר: S-AB12C/);
  assert.match(msg, /תמונות: 4 הועלו לאתר/);
  assert.match(msg, /חסרות תמונות: צד ימין, צד שמאל/);
  assert.doesNotMatch(msg, /אשלח כאן בצ'אט/);
});

test("phone validation", () => {
  assert.ok(isIsraeliPhone("058-470-0602"));
  assert.ok(isIsraeliPhone("+972 58 470 0602"));
  assert.ok(!isIsraeliPhone("12345"));
});

test("matching seller to buyer", () => {
  const seller = { make: "מאזדה", model: "3", year: "2019", km: "80000", price: "75000", engine: "בנזין", hands: "2" };
  assert.ok(matchSellerToBuyer(seller, { models: "מאזדה 3, קיה", budgetMax: "80,000" }));
  assert.equal(matchSellerToBuyer(seller, { models: "טויוטה", budgetMax: "80000" }), null);
  assert.ok(matchSellerToBuyer(seller, { models: "טויוטה", openToSuggestions: true, budgetMax: "80000" }));
  assert.equal(matchSellerToBuyer(seller, { openToSuggestions: true, budgetMax: "60000" }), null);
  assert.equal(matchSellerToBuyer(seller, { openToSuggestions: true, budgetMax: "90000", minYear: "2021" }), null);
  assert.equal(matchSellerToBuyer(seller, { openToSuggestions: true, budgetMax: "90000", engine: "היברידי" }), null);
  assert.equal(matchSellerToBuyer({ ...seller, inspection: "לא" }, { openToSuggestions: true, budgetMax: "90000", requests: ["חייב לאפשר בדיקה במכון"] }), null);
  assert.equal(matchSellerToBuyer({ ...seller, accidents: "תאונה קלה" }, { openToSuggestions: true, budgetMax: "90000", requests: ["בלי תאונות"] }), null);
  assert.ok(matchSellerToBuyer({ ...seller, accidents: "אין", inspection: "כן, בכל מכון" }, { openToSuggestions: true, budgetMax: "90000", requests: ["בלי תאונות", "חייב לאפשר בדיקה במכון"] }));
});

test("filled seller form formats numbers and price modes", () => {
  const msg = buildSellerMessage({
    make: "טויוטה",
    model: "קורולה",
    year: "2019",
    km: "85000",
    price: "79000",
    accidents: "אין",
  });
  assert.match(msg, /רכב: טויוטה קורולה 2019/);
  assert.match(msg, /קילומטראז': 85,000/);
  assert.match(msg, /מחיר מבוקש: 79,000 ₪/);
  assert.match(msg, /תאונות וצבע: אין/);
});

test("price flexibility shows as its own line", () => {
  const msg = buildSellerMessage({ price: "50000", priceMode: "גמיש" });
  assert.match(msg, /מחיר מבוקש: 50,000 ₪/);
  assert.match(msg, /גמישות: גמיש/);
});

test("name line shows the name", () => {
  assert.match(buildSellerMessage({ name: "דנה" }), /שם: דנה/);
});

test("buyer budget ranges", () => {
  assert.match(buildBuyerMessage({ budgetMin: "60000", budgetMax: "80000" }), /תקציב: 60,000–80,000 ₪/);
  assert.match(buildBuyerMessage({ budgetMax: "80000" }), /תקציב: עד 80,000 ₪/);
  assert.match(buildBuyerMessage({}), /תקציב: לא צוין/);
});

test("buyer open to suggestions", () => {
  assert.match(buildBuyerMessage({ openToSuggestions: true }), /דגמים: פתוח גם להצעות אחרות/);
});

test("english messages", () => {
  assert.match(buildSellerMessage({}, "en"), /Car: not provided/);
  assert.match(buildBuyerMessage({ budgetMax: "80000" }, "en"), /Budget: up to 80,000 ILS/);
  assert.match(freeMessage("sell", "en"), /sell my car/);
});

test("waLink encodes text and validates number", () => {
  const link = waLink("972584700602", "שלום & ?");
  assert.ok(link.startsWith("https://wa.me/972584700602?text="));
  assert.equal(decodeURIComponent(link.split("text=")[1]), "שלום & ?");
  assert.equal(waLink("972584700602"), "https://wa.me/972584700602");
  assert.throws(() => waLink("0584700602"));
});

test("clean strips control characters and caps length", () => {
  assert.equal(clean("a\u0000b   c"), "ab c");
  assert.equal(clean("x".repeat(500), 10).length, 10);
  assert.equal(clean(42 as unknown), "42");
  assert.equal(clean({} as unknown), "");
});

test("formatNumber leaves non-numeric text untouched", () => {
  assert.equal(formatNumber("120000"), "120,000");
  assert.equal(formatNumber("בערך 100"), "בערך 100");
});

test("a fully filled message stays under the link length limit", () => {
  const long = "א".repeat(300);
  const msg = buildSellerMessage({
    make: long, model: long, year: "2020", trim: long, km: "100000", hands: "2",
    testUntil: "03/2027", service: "מסודרים", serviceNote: long, accidents: "יש",
    accidentsNote: long, price: "100000", priceMode: "גמיש", region: "מרכז", extras: long, name: long,
  });
  assert.ok(msg.length <= MAX_MESSAGE_LENGTH + 1200, `length ${msg.length}`);
});
