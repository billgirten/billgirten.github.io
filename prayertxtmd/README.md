# Prayer Text MD

Plain HTML, CSS and JavaScript PWA for a manually confirmed daily SMS outreach batch.

## Publish

1. Create a public GitHub repository named `prayertxtmd` under `billgirten`.
2. Upload the files in this directory to the repository root.
3. In **Settings > Pages**, choose **Deploy from a branch**, `main`, `/ (root)`.
4. Open `https://billgirten.github.io/prayertxtmd/` on your phone.

## Daily batch

Edit `phones.js` and publish the changes. Use up to ten entries:

```js
window.DAILY_CONTACTS = [
  { id: "source-row-1001", phone: "2055550101" },
  { id: "source-row-1002", phone: "2055550102" }
];
```

Use stable IDs from your local master CSV. The app saves manually confirmed IDs in browser `localStorage`; it does not synchronize devices or report results back to your PC. Keep a separate master CSV status record locally before assigning a new batch. A `Text` tap only opens the SMS composer; it does **not** send the text. Return to the app and select **Mark contacted** only after sending.

Change `MESSAGE` in `app.js` to customize the message. Verify the prefilled text on your actual phone.

**Privacy:** GitHub Pages publishes the phone numbers in `phones.js` publicly. Do not deploy real numbers without permission and an appropriate privacy/consent basis. Use only contacts who have agreed to receive messages and honor opt-outs.

**Offline:** The app shell is cached, but `phones.js` is intentionally network-first to avoid stale daily lists. Offline updates are not supported. Browser storage is per-device and can be cleared.
