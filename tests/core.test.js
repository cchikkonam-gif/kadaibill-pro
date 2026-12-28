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
  assert.ok(parseFloat(v2.version) >= 5.0);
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

test('v3 split payment validation + report/khata split', () => {
  assert.equal(C.validateSplit(500, { cash: 200, upi: 200, credit: 100 }).ok, true);
  assert.equal(C.validateSplit(500, { cash: 200, upi: 200, credit: 50 }).ok, false);
  assert.equal(C.validateSplit(500, { cash: -1, upi: 501, credit: 0 }).ok, false);
  const now = new Date().toISOString();
  const bills = [{ billNo: 'B1', total: 500, method: 'split', split: { cash: 200, upi: 200, credit: 100 },
    status: 'paid', customerId: 'c1', createdAt: now, items: [] }];
  const r = C.report(bills);
  assert.equal(r.cash, 200); assert.equal(r.upi, 200); assert.equal(r.credit, 100);
  assert.equal(C.khataBalance('c1', bills, []).balance, 100);
});

test('v3 purchase stock + supplier payable', () => {
  const products = [{ id: 'a', name: 'Rice', price: 62, stock: 10, costPrice: 50 }];
  const items = [{ id: 'a', qty: 20, purchasePrice: 52 }];
  assert.equal(C.purchaseTotal(items), 1040);
  const after = C.applyPurchase(products, items);
  assert.equal(after[0].stock, 30); assert.equal(after[0].costPrice, 52);
  const purchases = [{ supplierId: 's1', total: 1040, paid: 400 }];
  const pays = [{ supplierId: 's1', amount: 240 }];
  const bal = C.supplierBalance('s1', purchases, pays);
  assert.equal(bal.purchased, 1040); assert.equal(bal.paid, 640); assert.equal(bal.balance, 400);
});

test('v3 returns math, restock, report + khata adjust', () => {
  const now = new Date().toISOString();
  const bill = { billNo: 'B1', total: 210, subtotal: 200, discountAmt: 0, gstAmt: 10, method: 'credit',
    status: 'paid', customerId: 'c1', createdAt: now,
    items: [{ id: 'a', name: 'Tea', price: 100, costPrice: 60, qty: 2 }] };
  const calc = C.calcReturn(bill, [{ id: 'a', name: 'Tea', price: 100, costPrice: 60, qty: 1 }]);
  assert.equal(calc.amount, 105); // 100 + GST proportion
  const returns = [{ billNo: 'B1', amount: calc.amount, gstAmt: calc.gstAmt, profitAmt: calc.profitAmt,
    refundMethod: 'khata', customerId: 'c1', createdAt: now, items: calc.items }];
  const r = C.report([bill], null, null, returns);
  assert.equal(r.total, 105); assert.equal(r.credit, 105); assert.equal(r.returnsTotal, 105);
  assert.equal(C.khataBalance('c1', [bill], [], returns).balance, 105);
  assert.equal(C.restock([{ id: 'a', stock: 5 }], calc.items)[0].stock, 6);
});

test('v3 estimate convert + number', () => {
  assert.equal(C.estimateNumber(3, new Date(2026, 11, 28)), 'EST261228-0003');
  const cart = C.estimateToCart({ items: [{ id: 'a', name: 'Tea', price: 15, qty: 2, unit: 'pc' }] });
  assert.equal(cart[0].qty, 2); assert.equal(cart[0].name, 'Tea');
});

test('v3 loyalty earn/redeem caps', () => {
  assert.equal(C.pointsEarned(1050, 1), 10);
  assert.equal(C.pointsEarned(99, 1), 0);
  assert.deepEqual(C.loyaltyRedeem(50, 30, 1, 200), { pointsUsed: 30, discount: 30 });
  assert.equal(C.loyaltyRedeem(50, 999, 1, 40).discount, 40);
  assert.equal(C.loyaltyRedeem(10, 50, 1, 500).pointsUsed, 10);
});

test('v3 decimal qty, units, offer + buy-x-get-y', () => {
  const r = C.calcBill([{ price: 62, qty: 0.5, unit: 'kg' }], null, 0, false, 0);
  assert.equal(r.total, 31);
  assert.equal(C.effectivePrice({ price: 100, offerPrice: 80 }), 80);
  assert.equal(C.effectivePrice({ price: 100, offerPrice: 120 }), 100);
  assert.equal(C.freeQty({ qty: 6, buyX: 2, getY: 1 }), 2);
  assert.equal(C.lineAmount({ price: 50, qty: 3, buyX: 2, getY: 1 }), 100);
  assert.ok(C.UNITS.includes('kg') && C.UNITS.includes('litre'));
});

test('v3 CSV parse/export round trip + GSTR', () => {
  const csv = 'name,price,costPrice,category,stock,unit,code\n"Rice, Ponni",62,52,Grocery,50,kg,8901\nTea,15,6,Tea & Snacks,,pc,\nBadRow,xyz,,,,,';
  const parsed = C.parseProductsCSV(csv);
  assert.equal(parsed.products.length, 2);
  assert.equal(parsed.products[0].name, 'Rice, Ponni');
  assert.equal(parsed.products[0].unit, 'kg');
  assert.equal(parsed.errors.length, 1);
  const out = C.productsToCSV(parsed.products);
  assert.ok(out.includes('"Rice, Ponni"'));
  const now = new Date().toISOString();
  const bills = [{ billNo: 'B1', total: 118, subtotal: 100, discountAmt: 0, cgst: 9, sgst: 9,
    gstPercent: 18, method: 'cash', status: 'paid', createdAt: now, items: [] }];
  assert.ok(C.salesToCSV(bills, []).includes('B1'));
  const g = C.gstr1CSV(bills, '33ABCDE1234F1Z5');
  assert.ok(g.includes('33ABCDE1234F1Z5') && g.includes('118'));
  assert.deepEqual(C.parseCSV('a,"b,c"\r\n1,2'), [['a', 'b,c'], ['1', '2']]);
});

test('v3 staff permissions + expiry + audit + INR format', () => {
  assert.equal(C.canAccess('owner', 'settings'), true);
  assert.equal(C.canAccess('cashier', 'billing'), true);
  assert.equal(C.canAccess('cashier', 'settings'), false);
  assert.equal(C.canAccess('cashier', 'reports'), false);
  const today = new Date(2026, 11, 28);
  const alerts = C.expiryAlerts([
    { id: 'a', name: 'Milk', expiryDate: '2026-12-27' },
    { id: 'b', name: 'Bread', expiryDate: '2027-01-05' },
    { id: 'c', name: 'Rice', expiryDate: '2027-06-01' },
    { id: 'd', name: 'Tea', expiryDate: '' }], 30, today);
  assert.equal(alerts.length, 2);
  assert.equal(alerts[0].expired, true);
  assert.equal(C.auditEntry('bill-void', 'B1', 'Ravi').who, 'Ravi');
  assert.equal(C.formatINR(100000), '₹1,00,000');
});

test('v3 dashboard stats + migration v2 to v3 keeps data', () => {
  const now = new Date();
  const state = C.migrate({
    version: 2,
    settings: { shopName: 'My Kadai', billSeq: 9, pin: '1234' },
    products: [{ id: 'a', name: 'Tea', price: 15, stock: 3, lowStockAt: 5 }],
    bills: [{ billNo: 'B1', total: 500, method: 'cash', status: 'paid', customerId: 'c1',
      customerName: 'Ravi', createdAt: now.toISOString(), items: [] }],
    customers: [{ id: 'c1', name: 'Ravi', phone: '98765' }],
    payments: [], expenses: [], heldBills: [],
  });
  assert.ok(parseFloat(state.version) >= 5.0);
  assert.equal(state.settings.shopName, 'My Kadai');
  assert.equal(state.settings.pin, '1234');
  assert.equal(state.settings.staffEnabled, false);
  assert.equal(state.products[0].unit, 'pc');
  assert.equal(state.customers[0].points, 0);
  assert.deepEqual(state.suppliers, []); assert.deepEqual(state.returns, []);
  assert.deepEqual(state.estimates, []); assert.deepEqual(state.staff, []);
  assert.deepEqual(state.audit, []); assert.deepEqual(state.tableOrders, {});
  const ds = C.dashboardStats(state, now);
  assert.equal(ds.today.total, 500);
  assert.equal(ds.month.total, 500);
  assert.equal(ds.topCustomer.name, 'Ravi');
  assert.equal(ds.lowStock.length, 1);
});
