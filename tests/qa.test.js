const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../js/core.js');
const root = path.join(__dirname, '..');

test('QA money: finite guards, paise rounding, negative inputs', () => {
  assert.equal(C.round2(1.005), 1.01);
  assert.equal(C.round2(Infinity), 0);
  assert.equal(C.round2(NaN), 0);
  assert.equal(C.calcBill([{ price: -50, qty: 2 }], null, 0, false, 0).total, 0);
  assert.equal(C.calcBill([{ price: 100, qty: -2 }], null, 0, false, 0).total, 0);
  assert.equal(C.calcBill([{ price: 100, qty: 1 }], { type: 'percent', value: 150 }, 0, false, 0).total, 0);
  assert.equal(C.calcBill([{ price: 100, qty: 1 }], null, 500, true, 0).gstAmt, 100); // GST capped 100%
  assert.equal(C.gstSplit(-5).cgst + C.gstSplit(-5).sgst, 0);
  const s = C.gstSplit(0.01); assert.equal(C.round2(s.cgst + s.sgst), 0.01);
  assert.equal(C.formatINR(Infinity), '₹0');
});

test('QA amount in words beyond crore', () => {
  assert.ok(C.amountInWords(12345678901).includes('Crore'));
  assert.equal(C.amountInWords(-50), 'Fifty Rupees Only');
});

test('QA UPI rejects zero/negative amount', () => {
  assert.equal(C.upiString('shop@okhdfc', 'S', 0, 'B1'), null);
  assert.equal(C.upiString('shop@okhdfc', 'S', -10, 'B1'), null);
  assert.ok(C.upiString('shop@okhdfc', 'S', 10.5, 'B1').includes('am=10.50'));
});

test('QA dates: local YMD parse, invalid excluded, month boundary', () => {
  assert.equal(C.localISODate(new Date(2026, 0, 5)), '2026-01-05');
  assert.equal(C.inRange('not-a-date', null, null), false);
  assert.equal(C.inRange('2026-12-31T23:59:00', '2026-12-31', '2026-12-31'), true);
  assert.equal(C.inRange('2027-01-01T00:01:00', '2026-12-31', '2026-12-31'), false);
  assert.equal(C.sameDay('garbage', new Date()), false);
});

test('QA migrate corrupt/partial data never crashes, seq no collision', () => {
  const st = C.migrate({
    settings: { shopName: 42, billSeq: 'x', gstPercent: 999, pin: 1234, staffEnabled: true },
    products: [null, 'x', { name: 'Tea', price: 'abc', stock: -3 }, { id: 'a', name: 'A', price: 1 }, { id: 'a', name: 'B', price: 2 }],
    bills: [{ billNo: 'B261228-0009', items: 'nope', total: 'x', method: '"><svg' }, null],
    customers: [{ name: 'Ravi', points: -5 }, { phone: '1' }],
    payments: [{ amount: -10 }], expenses: [{ amount: 0 }],
    tableOrders: { 2: [{ id: 'a', name: 'Tea', price: 15, qty: 1 }], 99: [{ id: 'a', qty: 1 }] },
    heldBills: [{ items: [] }],
  });
  assert.ok(parseFloat(st.version) >= 5.0);
  assert.equal(st.products.length, 3);
  assert.equal(new Set(st.products.map(p => p.id)).size, 3);
  assert.ok(st.settings.billSeq >= 10);
  assert.equal(st.settings.gstPercent, 100);
  assert.equal(st.bills[0].method, 'cash');
  assert.deepEqual(st.bills[0].items, []);
  assert.equal(st.customers[0].points, 0);
  assert.equal(st.payments.length, 0);
  assert.ok(st.tableOrders[2]); assert.equal(st.tableOrders[99], undefined);
  assert.equal(st.heldBills.length, 0);
  assert.ok(C.migrate('garbage').products.length >= 10);
  assert.ok(C.migrate([1, 2]).products.length >= 10);
});

test('QA backup validation: wrong file cannot wipe data', () => {
  assert.ok(C.validateBackup({}));
  assert.ok(C.validateBackup({ hello: 1 }));
  assert.ok(C.validateBackup('x'));
  assert.ok(C.validateBackup({ settings: {}, products: 'no', bills: [] }));
  assert.ok(C.validateBackup({ settings: {}, products: [], bills: [] })); // partial backup rejected v5
  assert.equal(C.validateBackup({ settings: {}, products: [], bills: [], customers: [], payments: [], expenses: [] }), null);
});

test('QA stock duplicate lines + untracked stays untracked', () => {
  const after = C.applyStock([{ id: 'a', stock: 10 }, { id: 'b', stock: null }],
    [{ id: 'a', qty: 2 }, { id: 'a', qty: 3 }, { id: 'b', qty: 5 }]);
  assert.equal(after[0].stock, 5);
  assert.equal(after[1].stock, null);
  assert.equal(C.adjustStock([{ id: 'b', stock: null }], 'b', 10)[0].stock, null);
  assert.equal(C.restock([{ id: 'a', stock: 1 }], [{ id: 'a', qty: 2 }, { id: 'a', qty: 1 }])[0].stock, 4);
});

test('QA returns: cumulative cap, void-bill returns excluded, top products net', () => {
  const now = new Date().toISOString();
  const bill = { id: 'b1', billNo: 'B1', total: 200, subtotal: 200, method: 'cash', status: 'paid',
    createdAt: now, items: [{ id: 'a', name: 'Tea', price: 100, qty: 2 }] };
  const returns = [{ billId: 'b1', billNo: 'B1', amount: 100, refundMethod: 'cash', createdAt: now,
    items: [{ id: 'a', name: 'Tea', price: 100, qty: 1 }] }];
  assert.equal(C.remainingReturnQty(bill, bill.items[0], returns), 1);
  const r = C.report([bill], null, null, returns);
  assert.equal(r.total, 100);
  assert.equal(r.topProducts[0].qty, 1);
  const voidBill = { ...bill, status: 'void' };
  assert.equal(C.report([voidBill], null, null, returns).returnsTotal, 0);
});

test('QA split with card + loyalty floor points', () => {
  assert.equal(C.validateSplit(500, { cash: 100, upi: 100, credit: 100, card: 200 }).ok, true);
  assert.equal(C.validateSplit(500, { cash: 100, upi: 100, credit: 100, card: 100 }).ok, false);
  assert.equal(C.validateSplit(500, { cash: 600, upi: 0, credit: 0, card: -100 }).ok, false);
  const loy = C.loyaltyRedeem(10, 10, 0.3, 2);
  assert.ok(loy.pointsUsed * 0.3 <= loy.discount + 0.001);
  assert.equal(C.pointsEarned(1000, -1), 0);
});

test('QA day close cash-in-hand uses cash only + supplier paid + opening', () => {
  const now = new Date(); const iso = now.toISOString();
  const bills = [{ total: 150, method: 'cash', status: 'paid', createdAt: iso, items: [] }];
  const payments = [{ amount: 100, method: 'upi', createdAt: iso }, { amount: 50, method: 'cash', createdAt: iso }];
  const dc = C.dayClose(bills, payments, [{ amount: 20, createdAt: iso }], now, [], {
    openingCash: 500,
    supplierPayments: [{ amount: 30, createdAt: iso }],
    purchases: [{ paid: 40, createdAt: iso }],
  });
  assert.equal(dc.creditCollected, 150);
  assert.equal(dc.collectedCash, 50);
  assert.equal(dc.cashInHand, 500 + 150 + 50 - 20 - 70);
});

test('QA CSV formula injection + negative product rows skipped', () => {
  assert.ok(C.toCSV(['a'], [['=SUM(A1:A2)']]).includes("'=SUM"));
  assert.ok(C.toCSV(['a'], [['@cmd']]).includes("'@cmd"));
  const parsed = C.parseProductsCSV('name,price,costPrice,category,stock\nTea,15,-5,X,10\nCoffee,20,9,X,-1\nVadai,12,6,X,10');
  assert.equal(parsed.products.length, 1);
  assert.equal(parsed.errors.length, 2);
});

test('QA estimateToCart merges duplicates, drops bad qty', () => {
  const cart = C.estimateToCart({ items: [
    { id: 'a', name: 'Tea', price: 15, qty: 1 }, { id: 'a', name: 'Tea', price: 15, qty: 2 },
    { id: 'b', name: 'X', price: 1, qty: 0 }, null] });
  assert.equal(cart.length, 1); assert.equal(cart[0].qty, 3);
});

test('QA cashier permissions destructive blocked', () => {
  for (const f of ['settings', 'reports', 'void', 'return', 'deleteProduct', 'stock', 'csv', 'staff', 'audit']) {
    assert.equal(C.canAccess('cashier', f), false, f);
  }
  assert.equal(C.canAccess('cashier', 'billing'), true);
  assert.equal(C.canAccess('owner', 'settings'), true);
});

test('QA product validation offer/buy-get/expiry', () => {
  assert.ok(C.validateProduct({ name: 'Tea', price: 15, offerPrice: 20 }));
  assert.ok(C.validateProduct({ name: 'Tea', price: 15, buyX: 2, getY: 0 }));
  assert.ok(C.validateProduct({ name: 'Tea', price: 15, expiryDate: '2026-13-40' }));
  assert.equal(C.validateProduct({ name: 'Tea', price: 15, offerPrice: 10, buyX: 2, getY: 1 }), null);
});

test('QA HTML: no duplicate ids, every JS $ id exists, no form.name/id trap', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const js = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size, 'duplicate ids: ' +
    ids.filter((x, i) => ids.indexOf(x) !== i));
  const used = [...js.matchAll(/\$\('([A-Za-z0-9]+)'\)/g)].map(m => m[1]);
  for (const id of used) assert.ok(ids.includes(id), 'missing id ' + id);
  assert.ok(!/\bf\.id\.value|\bf\.name\.value|e\.target\.name\.value|e\.target\.id\.value/.test(js),
    'form named-property trap present');
  assert.ok(html.includes('v'+C.VERSION));
});

test('QA every preset product has image mapping file', () => {
  const all = [...C.SEED_PRODUCTS, ...Object.values(C.SHOP_PRESETS).flat()];
  const names = [...new Set(all.map(p => p.name))];
  assert.equal(names.length, 38);
  for (const p of all) {
    assert.ok(p.image && p.image.startsWith('img/'), p.name);
    const file = path.join(root, p.image);
    assert.ok(fs.existsSync(file), 'missing image ' + p.image + ' for ' + p.name);
    const buf = fs.readFileSync(file);
    assert.ok(buf.length > 1000, p.image + ' too small');
    assert.ok(buf[0] === 0xff && buf[1] === 0xd8, p.image + ' not JPEG');
  }
});
