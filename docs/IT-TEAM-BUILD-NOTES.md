# KadaiBill Pro v5.0 — IT Team Build Notes

## Tanglish summary
Danger sonna maari "oru IT team build panna apdi" v5.0 build panniyachu: Product audit → Design system → Build → QA bug register → Fix → Regression → Release. UI/UX full design change: **Violet Ink POS** (v4 teal/amber-um illa, v3.2 navy/orange-um illa).

## 1. Product / UX audit
- **User flows:** Bill <30s (product tap → Cash/UPI), Khata (Baaki Add + / Payment Received −, live preview), Stock (purchase → stock add, low-stock alert), Day Close (cash-in-hand expected vs counted).
- **Screen inventory:** Home dashboard, Billing POS, Khata, Products, More{History, Reports, Expenses, DayClose, Purchases/Suppliers, Estimates, Tables/KOT, Staff, Audit, Settings}; modals product/customer/khata/supplier/stock/pay/split/return/receipt/success/dialog/lock.
- **First screen (2 sec):** inniki sales evlo, collect evlo, New Bill enga — hero + collect chip + quick action.
- **Honest limits:** data indha device mattum (localStorage), cloud/multi-device illa; UPI QR manual confirm dhaan, auto verify illa; thermal print browser print vazhi dhaan.

## 2. Design system — Violet Ink POS
Reference quality: Vyapar / Zoho / Petpooja discipline, copy illa.
- Tokens: brand-950 `#1B1437`, brand-700 `#5B21B6`, brand-600 `#6D28D9`, accent magenta `#C026D3`, bg lilac-white `#F5F4FA`, surface white, ink `#211A33`, muted `#5C5570`, line `#E4E0F0`; success/danger/warning/info semantic.
- Type: Noto Sans Tamil + system, tabular numerals ella amount-kum; spacing 4pt; radius 8/12/16/24; violet-tinted shadow.
- Concept change: glass light topbar (coloured bar illa), floating dock nav + squircle Billing FAB, grouped list (card-per-row illa), receipt-paper cart, Cash/UPI rendu primary pay button (rainbow row illa), 44px touch targets, dark = token swap, big-font ella screen.
- States: splash plum + receipt/₹ animation, skeleton shimmer, empty, error toast/dialog, success tick — ella designed.

## 3. QA bug register (v4 adversarial audit → v5 fix)
1. Cashier backup-la owner/staff PIN plaintext leak → backup PIN strip + owner-only backup, reminder hide.
2. Cashier ledger edit/delete + customer openingBalance maathalaam → owner-only guard + field lock.
3. Cashier logout/switch mudiyaadhu → user chip button → lock screen.
4. Cashier GST setting persistent maathalaam → guard + revert.
5. Return over-refund (Buy2Get1 piece-by-piece ₹300 > ₹200 paid) → paid-average price + cumulative cap.
6. Refund method original tender vida adhigam → per-method cap; loyalty points return-la reverse.
7. Storage full-na bill success kaatti data loss → save() check, success block.
8. Estimate convert/edit + held resume bill mudiyum munna delete → bill save aanadhum dhaan mark/remove; delivery/orderType held/estimate-la store.
9. Double-submit duplicate product/estimate/purchase → busy guards; dialog queue (second dialog first-a hang pannaadhu).
10. Purchase supplier select re-render-la reset → selection preserve; settings openingCash sync; dark toggle unsaved edits wipe pannaadhu.
11. Partial backup import data wipe → ella core keys venum; split bill total mismatch migrate-la reconcile; corrupt data pazhaya key fallback.
12. CSV: partial header code-a costPrice-a padichadhu, unit "undefined", sales CSV card column illa + void total + negative text → ella fix; import photo/favourite preserve.
13. Offline PWA first-visit dead (versioned URL cache miss) → versioned precache + ignoreSearch + 38 photos precache.
14. Print stale receipt → open receipt mattum print; amount-in-words paise ("One Hundred Rupees and Sixty Paise").
15. Staff PIN digits validation, supplier GSTIN validation, loyalty discount exact points, purchase untracked product stock-tracked aagadhu, opening advance ledger sign.

## 4. Engineering / QA release
- Ella v4 functions retain, v1–v4 data migration loss illa, offline PWA, product photos, credit Thulasidhas.
- Tests: `node --test tests/*.test.js` 55/55 (v5 pudhu 5), dom-smoke OK, dead-button scan (ella button id bound), duplicate id illa, native confirm/prompt illa.
- Release: SW cache `kadaibill-pro-v5.0`, push main, Render live verify, zip/README update.
- Honest limit: headless Chrome indha machine-la block ("Hatch WebGL domain policy") — phone render proof illa, Danger phone-la check pannanum.

## v6.0 — Indigo Ledger + payment gateway + micro-detail audit
- Screenshot bug: tile stepper + clipped at card edge -> stacked tile footer,
  full-width grid stepper (44px), full-width add button.
- Sticky Bill/Pay bar vs dock overlap -> full-width bottom bar, bar sits
  dock-height + safe-area above it; body bottom padding reserves both.
- SAMPLE badge, stock/category line unified, chips/header 320-430px,
  big-font stepper 48px, dark token swap.
- Design: Indigo Ledger (Razorpay/PhonePe fintech + Vyapar POS), light hero,
  full-width nav, centre circle FAB. Distinct from v5 Violet Ink.
- Loading unique per action: splash, skeleton, bill save, payment ring+timer,
  UPI app open, backup, import, search, success tick, error shake.
- Payment gateway honest static version: UPI QR + upi://pay deep link
  (pa/pn/am/cu/tn exact amount), owner payment link (https only),
  pending/paid/failed/cancelled status, manual confirm only.
  Real Razorpay auto-verify needs owner account + server keys; not faked.
- Tests: v6.test.js (deep link, link validation, status, stepper CSS,
  gateway wiring). Full suite + dom-smoke in release report.
