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

test('GST split CGST/SGST halves, odd paisa preserved', () => {
  assert.deepEqual(C.gstSplit(4), { cgst: 2, sgst: 2 });
  const s = C.gstSplit(4.01);
  assert.equal(C.round2(s.cgst + s.sgst), 4.01);
  const r = C.calcBill([{ price: 100, qty: 1 }], null, 18, true, 0);
  assert.equal(r.cgst, 9); assert.equal(r.sgst, 9); assert.equal(r.total, 118);
});

test('amount in words Indian numbering', () => {
  assert.equal(C.amountInWords(0), 'Zero Rupees Only');
  assert.equal(C.amountInWords(84), 'Eighty Four Rupees Only');
  assert.equal(C.amountInWords(1250), 'One Thousand Two Hundred Fifty Rupees Only');
  assert.equal(C.amountInWords(100000), 'One Lakh Rupees Only');
  assert.equal(C.amountInWords(12345678),
    'One Crore Twenty Three Lakh Forty Five Thousand Six Hundred Seventy Eight Rupees Only');
});

test('khata balance + ledger running balance, void excluded', () => {
  const now = new Date().toISOString();
  const bills = [
    { billNo: 'B1', customerId: 'c1', method: 'credit', status: 'paid', total: 500, createdAt: now, items: [] },
    { billNo: 'B2', customerId: 'c1', method: 'credit', status: 'paid', total: 300, createdAt: now, items: [] },
    { billNo: 'B3', customerId: 'c1', method: 'credit', status: 'void', total: 999, createdAt: now, items: [] },
    { billNo: 'B4', customerId: 'c2', method: 'credit', status: 'paid', total: 100, createdAt: now, items: [] },
  ];
  const payments = [{ customerId: 'c1', amount: 450, method: 'cash', createdAt: now }];
  const bal = C.khataBalance('c1', bills, payments);
  assert.equal(bal.creditGiven, 800);
  assert.equal(bal.collected, 450);
  assert.equal(bal.balance, 350);
  const ledger = C.customerLedger('c1', bills, payments);
  assert.equal(ledger.length, 3);
  assert.equal(ledger[ledger.length - 1].balanceAfter, 350);
});

test('profit, expenses, net + day close totals', () => {
  const now = new Date();
  const iso = now.toISOString();
  const bills = [
    { total: 150, method: 'cash', status: 'paid', createdAt: iso, discountAmt: 0, gstAmt: 0,
      items: [{ name: 'Tea', price: 15, costPrice: 6, qty: 10 }] },
    { total: 200, method: 'credit', status: 'paid', createdAt: iso, discountAmt: 10, gstAmt: 0,
      customerId: 'c1', items: [{ name: 'Rice', price: 62, costPrice: 52, qty: 3 }] },
    { total: 118, method: 'upi', status: 'paid', createdAt: iso, discountAmt: 0, gstAmt: 18,
      items: [{ name: 'Soap', price: 100, costPrice: 70, qty: 1 }] },
  ];
  const payments = [{ customerId: 'c1', amount: 100, method: 'cash', createdAt: iso }];
  const expenses = [{ category: 'Rent', amount: 50, createdAt: iso }];
  // profit: tea 90 + rice (30-10) + soap 30 = 140
  const rep = C.report(bills, now, now);
  assert.equal(rep.profit, 140);
  assert.equal(rep.credit, 200);
  assert.equal(rep.gst, 18); assert.equal(rep.cgst, 9); assert.equal(rep.sgst, 9);
  const dc = C.dayClose(bills, payments, expenses, now);
  assert.equal(dc.totalSales, 468);
  assert.equal(dc.creditGiven, 200);
  assert.equal(dc.creditCollected, 100);
  assert.equal(dc.expenses, 50);
  assert.equal(dc.netProfit, 90);
  assert.equal(dc.cashInHand, 150 + 100 - 50);
  assert.equal(C.expenseTotal(expenses, now, now), 50);
});

test('low stock, stock adjust, code lookup, bill search, 7-day', () => {
  const products = [
    { id: 'a', name: 'Tea', price: 15, stock: 3, lowStockAt: 5, code: '8901' },
    { id: 'b', name: 'Rice', price: 62, stock: 50, lowStockAt: 5, code: '8902' },
    { id: 'c', name: 'Milk', price: 30, stock: null, lowStockAt: 5, code: '' },
  ];
  assert.deepEqual(C.lowStock(products).map(p => p.id), ['a']);
  assert.equal(C.adjustStock(products, 'a', 20)[0].stock, 23);
  assert.equal(C.adjustStock(products, 'a', -99)[0].stock, 0);
  assert.equal(C.findByCode(products, '8902').name, 'Rice');
  assert.equal(C.findByCode(products, '0000'), null);
  const bills = [{ billNo: 'B261228-0001', customerName: 'Ravi', customerPhone: '98765' },
                 { billNo: 'B261228-0002', customerName: 'Meena', customerPhone: '91234' }];
  assert.equal(C.searchBills(bills, 'ravi').length, 1);
  assert.equal(C.searchBills(bills, '91234').length, 1);
  assert.equal(C.searchBills(bills, '0002').length, 1);
  assert.equal(C.last7Days([], new Date()).length, 7);
});

test('v1 migration keeps data, adds v2 fields', () => {
  const v1 = {
    settings: { shopName: 'My Kadai', upiId: 'my@okhdfc', billSeq: 42, lang: 'ta' },
    products: [{ id: 'x', name: 'Tea', price: 15, category: 'Tea & Snacks', stock: 10 }],
    bills: [{ billNo: 'B1', total: 15, method: 'cash', status: 'paid', items: [], createdAt: new Date().toISOString() }],
  };
  const v2 = C.migrate(v1);
  assert.equal(v2.version, 2);
  assert.equal(v2.settings.shopName, 'My Kadai');
  assert.equal(v2.settings.billSeq, 42);
  assert.equal(v2.settings.gstin, '');
  assert.equal(v2.settings.printWidth, '80');
  assert.equal(v2.products[0].name, 'Tea');
  assert.equal(v2.products[0].code, '');
  assert.equal(v2.products[0].costPrice, null);
  assert.equal(v2.bills.length, 1);
  assert.deepEqual(v2.customers, []);
  assert.deepEqual(v2.expenses, []);
  assert.deepEqual(v2.heldBills, []);
  const fresh = C.migrate(null);
  assert.ok(fresh.products.length >= 10);
  assert.ok(Object.keys(C.SHOP_PRESETS).length >= 5);
  assert.ok(Object.values(C.SHOP_PRESETS).every(list => list.every(p => p.sample === true)));
});
