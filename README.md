# Invoice Generator

A single-page, offline invoice generator. Fill in your business details, client details,
line items and a tax rate; the tool computes subtotal, tax and total, and you can print
the page to PDF. You can also upload a logo and save/load the whole invoice as JSON.

## What it does

- Client and sender details, invoice number, invoice date and due date.
- Any number of line items with quantity and unit price; each row amount is computed.
- Tax rate in percent; subtotal, tax and total are computed live.
- Upload a logo image (stored as a data URL inside the page and in saved JSON).
- Print / Save PDF using the browser's print dialog (print styles hide the toolbar).
- Save the current invoice to a `.json` file and load it back later.
- "New Invoice" clears client and items and increments the invoice number.

## How to run

Open `index.html` directly in a browser (double-click it, or use `File > Open`).
No server, build step or network connection is required. All assets are local.

## How to test

The arithmetic lives in `assets/logic.js` as pure functions. Run the tests with Node:

```
node tests/logic.test.js
```

The test file uses only Node's built-in `assert`, prints `ok - N checks passed`, and exits
with a non-zero status if any check fails.

## Limits

- Currency is not configurable; amounts are shown as plain numbers with two decimals.
- Tax is a single percentage applied to the whole subtotal; there are no per-line taxes,
  discounts, shipping or multiple tax rates.
- The logo is embedded as a data URL, so very large images make the saved JSON large.
- Saved JSON is a plain snapshot; there is no validation of imported files beyond JSON
  parsing, and no version migration beyond the `version` field.
- PDF output depends on the browser's print dialog and its page-size settings.
- No data is stored automatically; unsaved changes are lost on reload.
