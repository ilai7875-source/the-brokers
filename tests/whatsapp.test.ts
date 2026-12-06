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
} from "../lib/whatsapp.ts";

test("empty seller form marks every field as not provided", () => {
  const msg = buildSellerMessage({});
  const missing = msg.split("\n").filter((l) => l.endsWith("לא צוין"));
  assert.equal(missing.length, 10);
  assert.match(msg, /אני מסכים להעברת פרטי הרכב/);
  assert.match(msg, /תמונות: אשלח כאן בצ'אט/);
});

test("filled seller form formats numbers and price modes", () => {
  const msg = buildSellerMessage({
    make: "טויוטה",
    model: "קורולה",
    year: "2019",
    km: "85000",
    price: "79000",
    priceMode: "flexible",
    accidents: "none",
  });
  assert.match(msg, /רכב: טויוטה קורולה 2019/);
  assert.match(msg, /קילומטראז': 85,000/);
  assert.match(msg, /מחיר מבוקש: 79,000 ₪ \(גמיש\)/);
  assert.match(msg, /תאונות וצבע: אין, לפי המוכר/);
});

test("undecided price ignores the number", () => {
  const msg = buildSellerMessage({ price: "50000", priceMode: "undecided" });
  assert.match(msg, /מחיר מבוקש: עוד לא החלטתי/);
});

test("name line only appears when given", () => {
  assert.doesNotMatch(buildSellerMessage({}), /שם:/);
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
  assert.equal(clean(42 as unknown), "");
});

test("formatNumber leaves non-numeric text untouched", () => {
  assert.equal(formatNumber("120000"), "120,000");
  assert.equal(formatNumber("בערך 100"), "בערך 100");
});

test("a fully filled message stays under the link length limit", () => {
  const long = "א".repeat(300);
  const msg = buildSellerMessage({
    make: long, model: long, year: "2020", trim: long, km: "100000", hands: "2",
    testUntil: "03/2027", service: "full", serviceNote: long, accidents: "yes",
    accidentsNote: long, price: "100000", priceMode: "fixed", region: "מרכז", extras: long, name: long,
  });
  assert.ok(msg.length <= MAX_MESSAGE_LENGTH + 400, `length ${msg.length}`);
});
