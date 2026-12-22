# SlipCheck

Compare a printed invoice and a receipt offline. SlipCheck shows why the totals differ and catches changes that cancel each other out.

## Open the app

1. [Download the ZIP](https://github.com/srimanthadep/SlipCheck/archive/refs/heads/main.zip) and extract it.
2. Open **index.html** in a modern browser. Keep the JavaScript and CSS files beside it. No install, account, server or internet connection is required after download.
3. Try **Stationery**. The receipt is ₹50 higher because of a ₹20 notebook price change, an extra ₹20 pen and a ₹10 smaller discount. Try **Hidden differences** to see changed quantities and prices with a zero net difference.
4. Choose **Blank comparison** to enter your own items. Use 0 quantity for an item missing on one side. Enter tax and discount amounts separately and type both printed totals. Select **Download report** for a local text copy.

## How to read a result

The signed difference is receipt minus invoice. For each document the app calculates items plus tax minus discount and compares it with the printed total. The receipt's discrepancy adds to the difference and the invoice's discrepancy is subtracted. This keeps the explanation balanced even if both printed totals are wrong.

All calculations use integer paise. Enter 1–100 item pairs, whole quantities up to 9,999 and amounts from ₹0 to ₹99,99,999.99. Use a decimal point without grouping separators. The app takes printed taxes as given. It does not determine tax rates, read photographs or automatically pair items.

The examples are synthetic. The app makes no external requests and stores no records. Reloading discards edits. Downloaded reports contain the entered item names and amounts.

## Verify

Run `node --test` with Node.js 22 or later. No package install is needed. The tests cover invalid inputs, mismatches, report generation and a deterministic check that the differences sum to the printed total change in 500 cases.

See [the plan](PLAN.md), [project instructions](AGENTS.md) and [automated test runs](https://github.com/srimanthadep/SlipCheck/actions).
