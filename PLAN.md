# Comparing a bill with a receipt

A shopper may know the total is wrong without knowing which item changed. The app should show how each difference contributes to the total, including when two mistakes cancel out.

1. Enter each item once and compare billed quantity and unit price with the receipt. A zero quantity marks an item missing on one side.
2. Add the printed taxes and subtract the printed discounts on each document. Check each printed total independently.
3. Separate item differences from adjustments and unexplained amounts. Reconcile to the exact paise and reject ambiguous input.
4. Test equal totals, missing lines, invalid input and offsetting changes. Review a synthetic example in a browser.
5. Ship as a local HTML download with a plain-text report. Run tests automatically on GitHub.

The user pairs items manually. The app does not infer tax rules, scan images, upload documents or store data across reloads.
