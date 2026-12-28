# KadaiBill Pro — Kadai billing, phone-laye easy

**Developed by Thulasidhas**

Shop billing software demo — client-ku kaatta ready. Premium dark theme, orange accent, phone-la super fast billing.

## Phone-la eppadi open pannanum

1. `kadaibill-pro.zip` download panni phone-la unzip pannu.
2. Folder open panni `index.html` tap pannu — browser-la open aagum.
3. Internet thevai illa. Ellame offline work aagum (QR-um ulla dhaan generate aagum, CDN illa).
4. Browser menu-la "Add to Home screen" kudutha app maari icon varum (hosting-la vecha innum nalla work aagum).

Computer-la: folder-la `python3 -m http.server 8080` run panni `http://localhost:8080` open pannu. Illa `index.html` double-click pannalum work aagum.

## Client demo flow (2 minutes)

1. **Billing tab** — Tea, Vadai, Rice tap pannu. Qty +/− kaattu. Discount ₹ / % kaattu. GST toggle kaattu.
2. **Cash** — ₹200 tap panna balance automatic. "Payment Received" → receipt varum. Print / Share kaattu.
3. **UPI QR** — Setup-la UPI ID potta, exact total-ku QR varum. Customer scan panni pay pannuvaan.
4. **Products** — pudhu product add panni kaattu (sample products ellame delete/edit pannalaam).
5. **Reports** — inniki total, cash vs UPI, top products.
6. **Setup** — kadai peru "Sample Kadai"-la irundhu client kadai peruku maathu. Tamil/English toggle top-la irukku.

## Ovvoru kadai-kum customise panna

- Setup tab: shop name, phone, address, UPI ID, GST %, bill footer, PIN lock (optional).
- Products tab: andha kadai products + price podu, sample products delete pannidu.
- Backup: Setup → Export Backup (JSON file). Pudhu phone-ku maara Import Backup use pannu.

## Honest limits (client kitta sollidu)

- **Single device dhaan.** Data andha phone/browser-la dhaan save aagum (localStorage). Cloud sync / login / multi-device ippo illa — adhu next version-la varum-nu sollu, ippo irukku-nu sollaadha.
- **UPI payment manual confirm.** QR exact amount-ku varum, aana payment vandhucha-nu owner UPI app-la paathu dhaan confirm pannanum. Auto verification illa.
- Phone maathina / browser data clear panna data pogum — adhanala **Export Backup** regular-a edukka sollu.
- Print: browser print vazhi dhaan (thermal printer direct connect ippo illa). Receipt Share panni WhatsApp-la anuppalaam.
- PIN lock optional, default OFF. PIN marandha backup import dhaan vazhi — PIN vecha note panni vekka sollu.

## Price pitch (nee fix pannadhu)

- Billing software: ₹4,999
- Website: ₹4,999
- Website + Billing combo: ₹7,999

## Files

- `index.html` — app
- `css/styles.css` — premium theme
- `js/core.js` — bill math / reports logic (tests oda)
- `js/app.js` — app logic
- `js/vendor/qrcode.js` — QR generator (MIT, Kazuhiko Arase)
- `manifest.webmanifest`, `sw.js` — home-screen + offline cache
- `tests/core.test.js` — `node --test tests/core.test.js`
