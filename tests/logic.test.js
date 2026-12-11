"use strict";

var assert = require("assert");
var L = require("../assets/logic.js");

var checks = 0;
function check(name, fn) {
  fn();
  checks++;
  console.log("ok - " + name);
}

check("lineAmount multiplies qty by unit price", function () {
  assert.strictEqual(L.lineAmount(3, 2.5), 7.5);
});

check("lineAmount treats bad input as zero", function () {
  assert.strictEqual(L.lineAmount("abc", 5), 0);
  assert.strictEqual(L.lineAmount(2, undefined), 0);
});

check("lineAmount rounds to two decimals", function () {
  assert.strictEqual(L.lineAmount(3, 0.1), 0.3);
  assert.strictEqual(L.lineAmount(1.005, 1), 1.01);
});

check("subtotal sums line amounts", function () {
  var items = [
    { qty: 2, unitPrice: 10 },
    { qty: 1, unitPrice: 5.5 },
    { qty: 3, unitPrice: 0.1 }
  ];
  assert.strictEqual(L.subtotal(items), 25.8);
});

check("subtotal of empty or invalid list is zero", function () {
  assert.strictEqual(L.subtotal([]), 0);
  assert.strictEqual(L.subtotal(null), 0);
});

check("taxAmount computes percentage of subtotal", function () {
  assert.strictEqual(L.taxAmount(100, 8.25), 8.25);
  assert.strictEqual(L.taxAmount(50, 0), 0);
});

check("total adds subtotal and tax", function () {
  assert.strictEqual(L.total(100, 8.25), 108.25);
});

check("computeTotals returns subtotal, tax and total", function () {
  var items = [{ qty: 2, unitPrice: 19.99 }, { qty: 1, unitPrice: 5 }];
  var t = L.computeTotals(items, 10);
  assert.strictEqual(t.subtotal, 44.98);
  assert.strictEqual(t.tax, 4.5);
  assert.strictEqual(t.total, 49.48);
});

check("formatMoney always shows two decimals", function () {
  assert.strictEqual(L.formatMoney(3), "3.00");
  assert.strictEqual(L.formatMoney(3.456), "3.46");
  assert.strictEqual(L.formatMoney("x"), "0.00");
});

check("nextInvoiceNumber increments trailing digits", function () {
  assert.strictEqual(L.nextInvoiceNumber("INV-0009"), "INV-0010");
  assert.strictEqual(L.nextInvoiceNumber("2024-99"), "2024-100");
  assert.strictEqual(L.nextInvoiceNumber(""), "INV-0001");
  assert.strictEqual(L.nextInvoiceNumber("ABC"), "INV-0001");
});

check("todayISO returns YYYY-MM-DD", function () {
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(L.todayISO()));
});

console.log("ok - " + checks + " checks passed");
