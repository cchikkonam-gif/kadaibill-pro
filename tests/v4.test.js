'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const C = require('../js/core.js');
const root = path.join(__dirname, '..');
const D = '2026-12-28T10:00:00.000Z';
const tea = { id: 'tea', name: 'Tea', price: 15, costPrice: 6, qty: 1, unit: 'pc' };
const rice = { id: 'rice', name: 'Rice 1kg', price: 62, costPrice: 52, qty: 1, unit: 'pc' };

function scenario() {
  const bills = [
    { id: 'b1', billNo: 'B1', items: [{ ...tea, qty: 2 }], subtotal: 30, discountAmt: 0, gstAmt: 0, total: 30, method: 'cash', status: 'paid', cashier: 'Owner', createdAt: D },
    { id: 'b2', billNo: 'B2', items: [rice], subtotal: 62, discountAmt: 0, gstAmt: 0, total: 62, method: 'upi', status: 'paid', cashier: 'Owner', createdAt: D },
    { id: 'b3', billNo: 'B3', items: [tea, rice], subtotal: 77, discountAmt: 0, gstAmt: 0, total: 77, method: 'credit', status: 'paid', customerId: 'c1', customerName: 'Cust', cashier: 'Owner', createdAt: D },
    { id: 'b4', billNo: 'B4', items: [tea, rice], subtotal: 77, discountAmt: 0, gstAmt: 0, total: 77, method: 'split', split: { cash: 20, upi: 20, credit: 37, card: 0 }, status: 'paid', customerId: 'c1', customerName: 'Cust', cashier: 'Owner', createdAt: D },
    { id: 'b5', billNo: 'B5', items: [{ id: 'x', name: 'Item', price: 100, costPrice: 60, qty: 1 }], subtotal: 100, discountAmt: 10, gstPercent: 5, gstAmt: 4.5, cgst: 2.25, sgst: 2.25, total: 94.5, method: 'card', status: 'paid', cashier: 'Owner', createdAt: D },
    { id: 'b6', billNo: 'B6', items: [tea], subtotal: 15, discountAmt: 0, gstAmt: 0, deliveryCharge: 20, total: 35, method: 'cash', status: 'paid', cashier: 'Owner', createdAt: D },
  ];
  const returns = [
    { id: 'r1', billId: 'b3', billNo: 'B3', items: [tea], amount: 15, gstAmt: 0, profitAmt: 9, refundMethod: 'khata', customerId: 'c1', createdAt: D },
    { id: 'r2', billId: 'b2', billNo: 'B2', items: [rice], amount: 62, gstAmt: 0, profitAmt: 10, refundMethod: 'upi', createdAt: D },
  ];
  const payments = [
    { id: 'p1', customerId: 'c1', amount: 300, method: 'cash', createdAt: D },
    { id: 'p2', customerId: 'c1', amount: 100, method: 'upi', createdAt: D },
  ];
  const khataAdjustments = [{ id: 'k1', customerId: 'c1', amount: 200, note: 'old tea', createdAt: D }];
  const expenses = [
    { id: 'e1', category: 'Rent', amount: 100, method: 'cash', createdAt: D },
    { id: 'e2', category: 'EB', amount: 50, method: 'upi', createdAt: D },
  ];
  const purchases = [{ id: 'pur1', purchaseNo: 'PUR0001', supplierId: 's1', supplierName: 'Sup',
    items: [{ id: 'rice', name: 'Rice 1kg', qty: 20, purchasePrice: 50 }], total: 1000, paid: 400, paidMethod: 'cash', createdAt: D }];
  const supplierPayments = [{ id: 'sp1', supplierId: 's1', amount: 300, method: 'upi', createdAt: D }];
  const supplierAdjustments = [{ id: 'sa1', supplierId: 's1', amount: 500, createdAt: D }];
  const state = C.migrate({
    settings: { shopName: 'Test Kadai' }, products: [], bills, payments, expenses, returns,
    customers: [{ id: 'c1', name: 'Cust', openingBalance: 500, createdAt: D }],
    suppliers: [{ id: 's1', name: 'Sup', openingBalance: 1000, createdAt: D }],
    purchases, supplierPayments, khataAdjustments, supplierAdjustments,
  });
  return { state, bills: state.bills, returns: state.returns, payments: state.payments,
    expenses: state.expenses, purchases: state.purchases, supplierPayments: state.supplierPayments };
}

test('v4 khata: opening + baaki add (+) - payment received (minus) reconciles', () => {
  const { state } = scenario();
  const c = state.customers[0];
  const bal = C.khataBalance(c.id, state.bills, state.payments, state.returns,
    { openingBalance: c.openingBalance, adjustments: state.khataAdjustments });
  // 500 opening + 200 baaki add + 114 bill khata - 400 payments - 15 return = 399
  assert.equal(bal.balance, 399);
  assert.equal(bal.due, 399);
  assert.equal(bal.advance, 0);
  const ledger = C.customerLedger(c.id, state.bills, state.payments, state.returns,
    { openingBalance: c.openingBalance, openingAt: c.createdAt, adjustments: state.khataAdjustments });
  assert.equal(ledger[ledger.length - 1].balanceAfter, 399);
  assert.ok(ledger.some(r => r.kind === 'baaki' && r.editable && r.type === 'credit'));
  assert.ok(ledger.some(r => r.kind === 'payment' && r.editable && r.type === 'payment'));
  assert.ok(ledger.some(r => r.kind === 'opening' && !r.editable));
  // Edit payment 300 -> 250 and delete baaki add 200: balance recalc.
  const edited = state.payments.map(p => p.id === 'p1' ? { ...p, amount: 250 } : p);
  assert.equal(C.khataBalance('c1', state.bills, edited, state.returns,
    { openingBalance: 500, adjustments: state.khataAdjustments }).balance, 449);
  assert.equal(C.khataBalance('c1', state.bills, state.payments, state.returns,
    { openingBalance: 500, adjustments: [] }).balance, 199);
});

test('v4 khata preview: live baaki -> payment -> new baaki, overpay split', () => {
  let pv = C.khataPreview(500, 'payment', 200);
  assert.equal(pv.after, 300);
  pv = C.khataPreview(399, 'payment', 500);
  assert.equal(pv.settles, 399);
  assert.equal(pv.advancePart, 101);
  assert.equal(pv.after, -101);
  assert.equal(pv.afterState.kind, 'advance');
  pv = C.khataPreview(-101, 'baaki', 150);
  assert.equal(pv.after, 49);
});

test('v4 supplier: opening + purchase baaki - payment paid reconciles', () => {
  const { state } = scenario();
  const s = state.suppliers[0];
  const bal = C.supplierBalance(s.id, state.purchases, state.supplierPayments,
    { openingBalance: s.openingBalance, adjustments: state.supplierAdjustments });
  // 1000 opening + 500 baaki + 1000 purchase - 400 paid - 300 payment = 1800
  assert.equal(bal.balance, 1800);
  const ledger = C.supplierLedger(s.id, state.purchases, state.supplierPayments,
    { openingBalance: s.openingBalance, openingAt: s.createdAt, adjustments: state.supplierAdjustments });
  assert.equal(ledger[ledger.length - 1].balanceAfter, 1800);
  assert.ok(ledger.some(r => r.kind === 'baaki' && r.editable));
  assert.ok(ledger.some(r => r.kind === 'payment' && r.editable));
});

test('v4 reconciliation: dashboard = report = day-close = khata/supplier (hand-calculated day)', () => {
  const { state } = scenario();
  const day = new Date(2026, 11, 28);
  const rep = C.report(state.bills, day, day, state.returns);
  assert.equal(rep.grossTotal, 375.5);
  assert.equal(rep.returnsTotal, 77);
  assert.equal(rep.total, 298.5);
  assert.equal(rep.cash, 85);
  assert.equal(rep.upi, 20);
  assert.equal(rep.credit, 99);
  assert.equal(rep.card, 94.5);
  assert.equal(C.round2(rep.cash + rep.upi + rep.credit + rep.card), rep.total);
  assert.equal(rep.profit, 106);
  assert.equal(rep.gst, 4.5);
  assert.equal(C.round2(rep.cgst + rep.sgst), rep.gst);

  const dc = C.dayClose(state.bills, state.payments, state.expenses, day, state.returns, {
    openingCash: 1000, supplierPayments: state.supplierPayments,
    purchases: state.purchases, khataAdjustments: state.khataAdjustments });
  assert.equal(dc.totalSales, rep.total);
  assert.equal(dc.cash, rep.cash);
  assert.equal(dc.creditGiven, 314); // 114 bill khata gross + 200 baaki add
  assert.equal(dc.creditCollected, 400);
  assert.equal(dc.expenses, 150);
  assert.equal(dc.expensesCash, 100);
  assert.equal(dc.netProfit, -44);
  assert.equal(dc.supplierPaid, 700);
  assert.equal(dc.supplierPaidCash, 400);
  // Drawer: 1000 opening + 85 cash sales + 300 cash khata - 100 cash expense - 400 cash supplier
  assert.equal(dc.cashInHand, 885);

  const ds = C.dashboardStats(state, day);
  assert.equal(ds.today.total, rep.total);
  assert.equal(ds.receivable, 399);
  assert.equal(ds.payable, 1800);
  assert.equal(ds.customerAdvance, 0);
  const chart = C.last7Days(state.bills, day, state.returns);
  assert.equal(chart[6].total, rep.total);
});

test('v4 migration: v3.2 advance customer keeps balance, new fields default', () => {
  const st = C.migrate({ version: '3.2', settings: { shopName: 'Sample Kadai' },
    products: [], bills: [], customers: [{ id: 'c9', name: 'Cust' }],
    payments: [{ id: 'p9', customerId: 'c9', amount: 2256, method: 'cash', createdAt: D }],
    expenses: [] });
  assert.ok(parseFloat(st.version) >= 5.0);
  assert.deepEqual(st.khataAdjustments, []);
  assert.deepEqual(st.supplierAdjustments, []);
  assert.equal(st.customers[0].openingBalance, 0);
  const bal = C.khataBalance('c9', st.bills, st.payments, st.returns,
    { openingBalance: st.customers[0].openingBalance, adjustments: st.khataAdjustments });
  assert.equal(bal.balance, -2256);
  assert.equal(bal.advance, 2256);
  assert.equal(bal.due, 0);
});

test('v4 return refund excludes delivery charge', () => {
  const bill = { id: 'b6', items: [tea], subtotal: 15, discountAmt: 0, gstAmt: 0,
    deliveryCharge: 20, total: 35 };
  assert.equal(C.calcReturn(bill, [tea]).amount, 15);
});

test('v4 UI: two-action khata/supplier, FAB nav, hero chips, version', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'css/styles.css'), 'utf8');
  for (const id of ['khataModeBaaki', 'khataModePayment', 'khataPreview', 'supplierModal',
    'supplierModeBaaki', 'supplierModePayment', 'supplierPreview',
    'dashCollectChip', 'dashPayableChip', 'khataAdvanceTotal'])
    assert.ok(html.includes('id="' + id + '"'), id);
  assert.ok(html.includes('nav-fab'));
  assert.ok(html.includes('v'+C.VERSION));
  assert.ok(app.includes('data-ledger-edit'));
  assert.ok(app.includes('data-ledger-del'));
  assert.ok(css.includes('.khata-action'));
  assert.ok(css.includes('#1B1437'));
  assert.ok(parseFloat(C.VERSION) >= 5.0);
});
