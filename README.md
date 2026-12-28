# KadaiBill Pro v7.0 — Shop billing, easy on your phone

**Developed by Thulasidhas**

Professional shop billing software — Vyapar/Khatabook feel, phone-laye. Client-ku kaatta ready demo, real shop-layum use pannalaam.

**Live demo:** https://kadaibill-pro.onrender.com · https://cchikkonam-gif.github.io/kadaibill-pro/

## Enna irukku (v7.0 — Sunrise Shop + exact QR + pure English/Tamil + Easy Mode + Soundbox)

- **QR exact amount** — bill ₹100 na QR/UPI link-la `am=100.00` exact, ₹99.50 na `99.50`, split-la UPI portion mattum QR. Payment screen-la "QR amount: ₹100.00" perusa theriyum. Sila UPI app-la customer amount maathalaam — money vandha amount check panni dhaan confirm pannunga (auto-check illa)
- **Pure language modes** — English mode full English (Tanglish illa), Tamil mode full proper Tamil script. First open-la periya English / தமிழ் button choose pannalaam
- **Easy Mode (padikka theriyadhavangalukkum)** — periya photo, periya +/− button, colour icon payment buttons (Cash green, UPI blue, Credit amber), 🔊 Listen button total/payment sound-la sollum, 2-column product grid. Header-la "Easy" button illa Setup-la ON pannalaam
- **Pudhu logo** — kadai awning + receipt + ₹, chinna size-layum clear. Header, splash, phone icon, receipt ellathulayum varum
- **Animated Billing button** — keezha naduvula raised Billing button pulse aagum, product add panna bounce + count badge pop
- **Link Payment App** — Setup-la UPI ID oru vaati podunga, "Check UPI ID" sample QR preview kaattum (real payment illa). Payment screen-la **GPay / PhonePe / Paytm / Other UPI** buttons exact amount-oda app open pannum. Linked UPI ID masked-a theriyum. Linking na UPI ID save mattum dhaan — bank account access illa, auto-verify illa
- **Soundbox voice** — Payment Received confirm panna udane chime + speaker-la "100 ரூபாய் வந்துவிட்டது" / "100 rupees received". Setup-la ON/OFF, cash bill-kum voice venumna thani toggle, Test Sound button irukku. **Honest:** sound owner confirm pannina apram dhaan varum — bank-la money vandhadha app thaniya kandupudikka mudiyaadhu (gateway server / soundbox device irundha dhaan auto)
- **Full design change** — Sunrise Shop: warm cream, deep green + marigold, ella function/data/photo retain, pazhaya data loss illa

## Pazhaya version (v6.0 — Indigo Ledger design + payment gateway + micro-detail fix)

- **Micro-detail fix** — Tea card-la + button card-ku veliya/ulla poi clip aana problem fix: price keezha full-width stepper (− qty +, 44px), + button full width. Bill/Pay bar bottom nav mela overlap aagadhu (safe-area spacing), SAMPLE badge clip aagadhu, ella card-layum category + stock ore maari line, chips/header 320px-layum fit
- **Full design change** — Indigo Ledger: clean white fintech (Razorpay/PhonePe clarity + Vyapar POS), light hero + indigo bar, full-width bottom bar + centre circle Billing, squared radius, dark + big-font
- **Unique loading** — pudhu splash, skeleton shimmer, ovvoru action-kum thani loading: bill save, payment confirm (ring + amount + timer), UPI app open, backup ready, import, search, success tick, error shake. Reduced-motion respect, loading fake illa, work block pannaadhu
- **Payment Gateway (UPI)** — bill total exact amount QR + **"Pay via UPI App"** button: customer phone-la GPay/PhonePe/Paytm open aagum, amount ready-a irukkum. Payment pending screen-la timer varum. Money vandhadha paathu owner **"Payment Received"** confirm pannanum — **auto-check illa, fake paid kaattadhu**. Payment failed/cancel button-um irukku, bill save aagadhu. History-la payment status: **paid / pending (khata) / failed / cancelled**
- **Payment Link** — Setup-la unga Razorpay/UPI payment link (https://) paste panna, payment screen-la "Payment Link Open" button varum
- **Honest limit — real Razorpay gateway:** Razorpay account + server (backend) + secret key verification irundha dhaan payment automatic-a confirm aagum. Indha app static/offline, server illa, adhanaala auto-verify panna mudiyaadhu, fake-um panna maattom. Ippo free-a work aaguradhu: UPI QR + UPI app deep-link + payment link + manual confirm. Server set panna future-la Razorpay auto-verify add pannalaam
- IT team process, khata two-action, money reconciliation ellaame retain

- **IT team process** — Product audit → design system → build → QA bug register → fix → regression → release. Details: `docs/IT-TEAM-BUILD-NOTES.md`, setup: `docs/IT-TEAM-SETUP.md`
- **Full design change** — Violet Ink POS: glass topbar, floating dock nav, grouped lists, receipt cart, Cash/UPI primary pay, tabular money, 44px targets, dark + big-font
- **Bug fixes** — cashier PIN/backup leak, return over-refund cap, double-submit, estimate/held data loss, offline PWA, CSV card column, print stale receipt — full list build notes-la
- Khata two-action (Baaki Add + / Payment Received −) + money reconciliation v4-la irundhu retain

- **Dashboard Pro** — inniki sales, month sales, yesterday growth %, top customer, receivable (khata) / payable (supplier), Cash/UPI/Khata split, low-stock + expiry alerts, 7-day chart, recent bills, **global search** (product/customer/bill), backup reminder
- **Billing (POS)** — product tap, favourite/recent row, category chips, search, barcode/code search (camera scan browser support irundha mattum), discount ₹/%, GST, customer select, hold/resume, repeat last bill
- **Units + decimal qty** — pc/kg/g/litre/ml/packet/box/dozen, 0.5 kg maari qty, quick qty chips (0.25/0.5/1/2)
- **Offers** — offer price, Buy X Get Y Free, combo product
- **Payment** — Cash (quick cash + balance), UPI QR (exact total), Khata (pay later), **Split Payment** (part cash + part UPI + part khata, total match check, UPI portion-ku QR)
- **Loyalty Points** — customer-ku ₹100-ku points (Setup-la set pannalaam), points use panni discount, receipt-la points balance
- **Khata Book** — customer add, baaki list, ledger, payment record, WhatsApp reminder
- **Purchase + Suppliers** — supplier add, purchase entry (multi item), stock auto add, purchase price update, supplier payable baaki, payment record
- **Returns/Refund** — bill-la irundhu item return, stock thirumba add, cash/UPI refund illa khata adjust, reports automatic adjust, return history
- **Quotation/Estimate** — cart-la irundhu estimate, share/print, one-tap bill convert
- **Table/KOT (Hotel)** — table list, table order, KOT print, table bill settle
- **Staff/Cashier** — staff name + PIN, cashier login (profit/settings paakka mudiyaadhu), bill-la cashier peru, staff sales report. Default OFF; owner PIN irundha mattum ON aagum, owner lock-out aaga maatar
- **GST Invoice** — GSTIN, CGST/SGST split, TAX INVOICE, amount in words, 58/80mm receipt
- **Products + Inventory** — selling/purchase price, profit, stock, low-stock alert, stock in/out, **expiry date + batch + expiry alerts**, barcode code, favourite
- **Import/Export CSV** — products CSV import/export, sales report CSV (Excel), **GSTR-1 summary CSV**
- **Expenses + Reports** — sales, profit, net profit, payment split, returns, GST summary, top products, staff sales
- **Day Close (Z Report)** — print/share
- **Audit Log** — bill void, return, price change, stock adjust, purchase, staff add — time + yaar pannanga
- **Backup** — export/import, **one-tap WhatsApp/share backup**, 7 naal backup edukkalana reminder
- **Dark Mode + Big Font** (periya ezhuthu, elder owner friendly), Tamil/English, Indian number format (₹1,00,000), toast messages, full offline
- Shop type presets — Tea Kadai, Grocery, Hotel, Salon, Mobile Shop SAMPLE products
- **Product photos** — ella SAMPLE product-kum real photo (img/ folder, offline, credits `img/CREDITS.md`). Owner product add/edit-la gallery/camera photo podalaam, remove-um pannalaam; photo illana colour + first letter varum
- **Complete CRUD** — customer/supplier/staff/expense edit+delete, purchase delete (stock reverse), estimate edit/copy/validity, khata statement, supplier ledger, return receipt, report share/print + date presets, day-close date + opening cash + counted cash difference, price labels print, reorder list share, audit search + CSV, table transfer/clear, card payment, split-la card-um, order type + delivery charge, round-off total
- v1..v5.0 data automatic-a v6.0-ku migrate aagum, data pogadhu. Corrupt data vandha app crash aagadhu, safe copy vechitu fresh load aagum; thappaana backup file import panna data wipe aagadhu

## Eppadi use panna

1. Live link open pannunga, illa zip unzip panni `index.html` tap pannunga. Internet thevai illa.
2. Browser menu "Add to Home screen" — app icon varum.
3. **Setup**-la shop name, phone, UPI ID, GSTIN, loyalty points podunga.
4. Products-la unga real products podunga (SAMPLE delete/edit pannunga), illa CSV import pannunga.
5. Billing-la tap panni bill podunga — Cash / UPI QR / Khata / Split.

## Honest limits

- Data **andha phone/device-laye dhaan** (localStorage). Cloud sync, multi-device sync illa. Staff login-um andha device-laye dhaan.
- UPI payment **manual confirm** — owner UPI app-la money vandhadha paathu confirm pannanum, auto verification illa.
- Browser data clear panna data pogum — **Backup share/export** regular-a edunga.
- Thermal print browser print vazhi dhaan (58/80mm), direct Bluetooth printer illa.
- Camera barcode scan ella phone/browser-layum varadhu — varalana code type panni search pannalaam.
- GSTR-1 CSV summary dhaan, GST portal filing illa. Accountant kitta check pannunga.
- PIN marandha backup import dhaan vazhi.

## Tech

Static HTML/CSS/JS, no CDN, offline PWA (service worker), localStorage, MIT QR library vendored.
Tests: `node --test tests/core.test.js tests/qa.test.js` + `node tests/dom-smoke.js` (bill math, GST, khata, split+card, purchase, returns cap, estimate, loyalty, CSV injection, staff permission, expiry, dashboard, migration/corrupt data, backup validation, duplicate-id/form-trap check, product image mapping, DOM smoke bill flow).

## v3.2 QA fix list (Tanglish)
- Split payment id clash fix (split total match aagama irundhadhu), product/customer/supplier/staff form save bug fix, double-tap double bill block, cash kammi/UPI ID illama bill block, return adhigam qty block, khata/supplier overpay block, cashier void/return/delete/settings/profit block, day-close cash-in-hand correct (UPI cash-la count aagadhu), report date local (IST) correct, CSV formula injection block, corrupt/import data safe, service worker network-first (update udane varum), dark mode receipt readable, big-font overflow fix.

## v3.2 fix + redesign (Tanglish)
- **Product photo fix** — pazhaya data-la save aana SAMPLE products-kum photo automatic-a varum (name vachu backfill), tile-la periya photo card, + / qty stepper card-laye.
- **Header fix** — phone-la Tamil/Dark button cut aagadhu, horizontal scroll illa (320px-layum fit).
- **Bill options** — Discount/Loyalty/GST/Order/Delivery clean 2-column grid, periya input; sticky Bill/Pay bar phone-la.
- **Khata advance** — baaki vida adhigam pay panna "Advance balance" green-la varum, negative ₹ varadhu; adutha khata bill-la advance adjust aagum. Supplier-kum "Advance paid".
- **UI/UX redesign** — Vyapar/Zoho feel, dashboard hierarchy, khata/supplier colour coding, app-oda own confirm dialog (browser dialog illa).
- **Loading animation** — splash logo (receipt draw + rupee coin bounce + shimmer), skeleton cards, screen/modal transition, success tick draw, button spinner. Reduced-motion ON-na animation off.

## v4.0 — Khata eppadi use panna (Khatabook style, romba easy)

Customer page-la **rendu periya button** irukku:

- **+ Baaki Add (கடன் சேர்)** — customer kadan vaangina amount podunga. Baaki **add (+)** aagum.
  Example: Baaki ₹500 irukku, ₹200 kadan add panna → pudhu baaki **₹700**.
- **− Payment Received (பணம் வந்தது)** — customer amount kudutha podunga. Baaki-la irundhu **minus (−)** aagum.
  Example: Baaki ₹500, customer ₹200 kudutha → pudhu baaki **₹300**.
  Baaki vida adhigam kudutha (₹500 baaki, ₹600 kudutha) → baaki settle + **₹100 Advance balance** green-la varum, adutha bill-la adjust aagum.

Amount type pannum bodhe **live preview** varum: "Baaki ₹500 − ₹200 payment = Baaki ₹300".
Customer add pannum bodhu **Opening Baaki** (pazhaya kadan) podalaam. Ledger-la ovvoru entry-um
**+ red (baaki)** / **− green (payment)**, running baaki oda varum. Thappaana entry-a **✎ edit / 🗑 delete**
pannalaam, balance automatic-a recalc aagum (mismatch fix).
Supplier-kum adhe: **+ Purchase Baaki** / **− Payment Paid**, opening payable, ledger edit/delete.

## v4.0 mismatch fix list

- 7-day chart returns subtract pannama irundhadhu — ippo dashboard/report/day-close chart ellame ore total.
- Day-close cash-in-hand-la UPI/card expense + UPI supplier payment-um cash-la count aachu — ippo **cash mattum** drawer-la count aagum.
- Day-close khata given return subtract panni net-a vandhadhu — ippo bill khata + baaki add **gross**, collected thaniya.
- Staff sales / top customer returns adjust aagala — ippo subtract aagum.
- Return refund-la delivery charge-um serndhu vandhadhu — ippo porul amount mattum refund.
- Profit-la delivery charge / round-off varala — ippo serndhu varum.
- Dashboard collect = positive baaki mattum, advance thaniya; payable-um adhe. Hand-calculated day scenario test-la
  dashboard = report = day-close = khata = supplier ella total-um match (tests/v4.test.js).
- **UI/UX full change** — deep teal/emerald + amber, warm off-white, dashboard hero-la Collect/Payable chips,
  bottom nav naduvula periya Billing button, khata customer page hero balance + rendu periya action button.
