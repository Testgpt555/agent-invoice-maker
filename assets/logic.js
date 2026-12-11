(function (root) {
  "use strict";

  function toNumber(value) {
    var n = typeof value === "number" ? value : parseFloat(value);
    return isFinite(n) ? n : 0;
  }

  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function lineAmount(qty, unitPrice) {
    return round2(toNumber(qty) * toNumber(unitPrice));
  }

  function subtotal(items) {
    if (!Array.isArray(items)) return 0;
    var sum = 0;
    for (var i = 0; i < items.length; i++) {
      sum += lineAmount(items[i].qty, items[i].unitPrice);
    }
    return round2(sum);
  }

  function taxAmount(sub, ratePercent) {
    return round2(toNumber(sub) * toNumber(ratePercent) / 100);
  }

  function total(sub, tax) {
    return round2(toNumber(sub) + toNumber(tax));
  }

  function computeTotals(items, ratePercent) {
    var sub = subtotal(items);
    var tax = taxAmount(sub, ratePercent);
    return {
      subtotal: sub,
      tax: tax,
      total: total(sub, tax)
    };
  }

  function formatMoney(n) {
    return round2(toNumber(n)).toFixed(2);
  }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  function nextInvoiceNumber(previous) {
    var match = /^(.*?)(\d+)$/.exec(String(previous || ""));
    if (!match) return "INV-0001";
    var prefix = match[1];
    var digits = match[2];
    var next = String(parseInt(digits, 10) + 1);
    while (next.length < digits.length) next = "0" + next;
    return prefix + next;
  }

  var api = {
    toNumber: toNumber,
    round2: round2,
    lineAmount: lineAmount,
    subtotal: subtotal,
    taxAmount: taxAmount,
    total: total,
    computeTotals: computeTotals,
    formatMoney: formatMoney,
    todayISO: todayISO,
    nextInvoiceNumber: nextInvoiceNumber
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.InvoiceLogic = api;
})(typeof window !== "undefined" ? window : this);
