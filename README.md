# KadaiBill Pro v2 — Kadai billing, phone-laye easy

**Developed by Thulasidhas**

Professional shop billing software — Vyapar/Khatabook feel, phone-laye. Client-ku kaatta ready demo, real shop-layum use pannalaam.

**Live demo:** https://cchikkonam-gif.github.io/kadaibill-pro/

## Enna irukku (v2)

- **Dashboard Home** — inniki sales, bills, profit, Cash/UPI/Khata split, khata baaki, low-stock alert, 7-day sales chart, recent bills, quick actions
- **Billing (POS)** — product tap, category chips, search, barcode/code search (camera scan browser support irundha mattum, illana code type pannalaam), discount ₹/%, GST, customer select
- **Payment** — Cash (quick cash + balance), UPI QR (exact total), **Khata** (pay later)
- **Khata Book** — customer add, baaki list, ledger history, payment record, WhatsApp reminder share
- **GST Invoice** — GSTIN setup, CGST/SGST split, TAX INVOICE receipt, amount in words
- **Products + Inventory** — selling price, purchase price, profit/pc, stock, low-stock alert, stock in/out, barcode code
- **Expenses** — rent, EB, stock purchase, salary... inniki/maadha selavu
- **Reports** — sales, profit, expenses, **net profit**, payment split, 7-day chart, GST summary, top products
- **Day Close (Z Report)** — inniki bills, cash, UPI, khata given/collected, expenses, net profit, cash in hand — print/share
- **Hold bill / resume**, repeat last bill, bill search (number/customer/phone), void bill
- **Receipt** — shop logo initial, GSTIN, customer, items, CGST/SGST, amount in words, 58mm/80mm thermal width, print + WhatsApp share, success screen
- **Shop type presets** — Tea Kadai, Grocery, Hotel, Salon, Mobile Shop SAMPLE products
- Tamil/English toggle, PIN lock optional, full offline, backup export/import

## Eppadi use panna

1. Live link open pannunga, illa zip unzip panni `index.html` tap pannunga. Internet thevai illa.
2. Browser menu "Add to Home screen" — app icon varum.
3. **Setup**-la shop name, phone, UPI ID, GSTIN podunga.
4. Products-la unga real products + purchase price podunga (SAMPLE products delete/edit pannunga).
5. Billing-la tap panni bill podunga — Cash / UPI QR / Khata.

## Honest limits

- Data **andha phone/device-laye dhaan** (localStorage). Cloud sync, multi-user, multi-device illa.
- UPI payment **manual confirm** — owner UPI app-la money vandhadha paathu confirm pannanum, auto verification illa.
- Browser data clear panna data pogum — **Export Backup** regular-a edunga.
- Thermal print browser print vazhi dhaan (58/80mm width select pannalaam), direct Bluetooth printer illa.
- Camera barcode scan ella browser-layum varadhu — varalana code type panni search pannalaam.
- PIN marandha backup import dhaan vazhi.

## Tech

Static HTML/CSS/JS, no CDN, offline PWA (service worker), localStorage, MIT QR library vendored.
Tests: `node --test tests/core.test.js` (14 tests — bill math, GST split, amount-in-words, khata, profit/expense/net, day close, migration).
