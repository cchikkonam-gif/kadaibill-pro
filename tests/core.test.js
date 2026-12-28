const { test } = require('node:test');
const assert = require('node:assert');
const C = require('../js/core.js');

test('bill math: subtotal, amount discount, GST, balance', () => {
  const r = C.calcBill([{ price: 15, qty: 2 }, { price: 62, qty: 1 }],
    { type: 'amount', value: 12 }, 5, true, 200);
  assert.equal(r.subtotal, 92);
  assert.equal(r.discountAmt, 12);
  assert.equal(r.taxable, 80);
  assert.equal(r.gstAmt, 4);
  assert.equal(r.total, 84);
  assert.equal(r.balance, 116);
});

test('bill math: percent discount, GST off', () => {
  const r = C.calcBill([{ price: 100, qty: 3 }], { type: 'percent', value: 10 }, 18, false, 0);
  assert.equal(r.subtotal, 300);
  assert.equal(r.discountAmt, 30);
  assert.equal(r.gstAmt, 0);
  assert.equal(r.total, 270);
  assert.equal(r.balance, 0);
});

test('discount cannot exceed subtotal', () => {
  const r = C.calcBill([{ price: 50, qty: 1 }], { type: 'amount', value: 999 }, 0, false, 0);
  assert.equal(r.total, 0);
});

test('UPI string exact amount + invalid id rejected', () => {
  const uri = C.upiString('samplekadai@okhdfcbank', 'Sample Kadai', 84, 'B261228-0001');
  assert.ok(uri.startsWith('upi://pay?'));
  assert.ok(uri.includes('pa=samplekadai%40okhdfcbank'));
  assert.ok(uri.includes('am=84.00'));
  assert.equal(C.upiString('', 'X', 10, 'B1'), null);
  assert.equal(C.upiString('not-an-upi', 'X', 10, 'B1'), null);
});

test('bill number format', () => {
  assert.equal(C.billNumber(7, new Date(2026, 11, 28)), 'B261228-0007');
});

test('report: totals, cash vs UPI, void excluded, top products', () => {
  const now = new Date().toISOString();
  const bills = [
    { total: 100, method: 'cash', status: 'paid', createdAt: now, items: [{ name: 'Tea', price: 15, qty: 2 }] },
    { total: 250, method: 'upi', status: 'paid', createdAt: now, items: [{ name: 'Rice 1kg', price: 62, qty: 2 }, { name: 'Tea', price: 15, qty: 1 }] },
    { total: 999, method: 'cash', status: 'void', createdAt: now, items: [{ name: 'Tea', price: 15, qty: 9 }] },
  ];
  const r = C.report(bills);
  assert.equal(r.billCount, 2);
  assert.equal(r.voidCount, 1);
  assert.equal(r.total, 350);
  assert.equal(r.cash, 100);
  assert.equal(r.upi, 250);
  assert.equal(r.topProducts[0].name, 'Rice 1kg');
  assert.equal(r.topProducts[1].qty, 3);
});

test('product validation + stock apply', () => {
  assert.ok(C.validateProduct({ name: '', price: 10 }));
  assert.ok(C.validateProduct({ name: 'Tea', price: -1 }));
  assert.equal(C.validateProduct({ name: 'Tea', price: 15, stock: null }), null);
  const after = C.applyStock(
    [{ id: 'a', stock: 10 }, { id: 'b', stock: null }],
    [{ id: 'a', qty: 3 }, { id: 'b', qty: 5 }]);
  assert.equal(after[0].stock, 7);
  assert.equal(after[1].stock, null);
});

test('seed products are sample-labelled, default shop is Sample Kadai', () => {
  assert.ok(C.SEED_PRODUCTS.length >= 10);
  assert.ok(C.SEED_PRODUCTS.every(p => p.sample === true));
  assert.equal(C.DEFAULT_SETTINGS.shopName, 'Sample Kadai');
  assert.equal(C.DEFAULT_SETTINGS.pin, '');
});
