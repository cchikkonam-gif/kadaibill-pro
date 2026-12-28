'use strict';
const test = require('node:test'); const assert = require('node:assert');
const fs = require('fs'); const path = require('path');
const C = require('../js/core.js'); const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

test('v6 UPI deep link exact amount + params', () => {
  const uri = C.upiDeepLink('shop@okhdfcbank', 'Sample Kadai', 30, 'B261228-0001');
  assert.ok(uri.startsWith('upi://pay?'));
  const q = new URLSearchParams(uri.split('?')[1]);
  assert.equal(q.get('pa'), 'shop@okhdfcbank');
  assert.equal(q.get('pn'), 'Sample Kadai');
  assert.equal(q.get('am'), '30.00'); assert.equal(q.get('cu'), 'INR');
  assert.ok(q.get('tn').includes('B261228-0001'));
  assert.equal(C.upiDeepLink('bad', 'S', 30, 'x'), null);
  assert.equal(C.upiDeepLink('shop@okhdfcbank', 'S', 0, 'x'), null);
});
test('v6 payment link https only', () => {
  assert.equal(C.validPaymentLink('https://rzp.io/l/abc'), 'https://rzp.io/l/abc');
  assert.equal(C.validPaymentLink('http://rzp.io/l/abc'), null);
  assert.equal(C.validPaymentLink('javascript:alert(1)'), null);
  assert.equal(C.validPaymentLink(''), null);
  const st = C.migrate({ settings: { paymentLink: 'javascript:alert(1)' }, products: [] });
  assert.equal(st.settings.paymentLink, '');
  const st2 = C.migrate({ settings: { paymentLink: 'https://rzp.io/l/abc' }, products: [] });
  assert.equal(st2.settings.paymentLink, 'https://rzp.io/l/abc');
});
test('v6 payment status states + old bill migration', () => {
  assert.equal(C.paymentStatusOf({ method: 'upi', status: 'paid' }), 'paid');
  assert.equal(C.paymentStatusOf({ method: 'credit', status: 'paid' }), 'pending');
  assert.equal(C.paymentStatusOf({ method: 'upi', status: 'void' }), 'cancelled');
  assert.equal(C.paymentStatusOf({ method: 'upi', paymentStatus: 'failed' }), 'failed');
  const st = C.migrate({ settings: {}, products: [], bills: [
    { id:'a', billNo:'B1', items:[], total:10, method:'credit', createdAt:'2026-12-28T10:00:00Z' },
    { id:'b', billNo:'B2', items:[], total:10, method:'upi', status:'void', createdAt:'2026-12-28T10:00:00Z' },
    { id:'c', billNo:'B3', items:[], total:10, method:'upi', paymentStatus:'failed', createdAt:'2026-12-28T10:00:00Z' },
  ]});
  assert.deepEqual(st.bills.map(b => b.paymentStatus), ['pending','cancelled','failed']);
});
test('v6 stepper cannot clip: stacked footer + full-width grid stepper', () => {
  const css = read('css/styles.css');
  assert.ok(css.includes('.tile-foot{flex-direction:column;align-items:stretch'));
  assert.ok(css.includes('.tile-stepper{width:100%;display:grid;grid-template-columns:44px minmax(0,1fr) 44px'));
  assert.ok(css.includes('.tile-add{width:100%;height:44px'));
  assert.ok(css.includes('bottom:calc(var(--dock-h) + 10px + env(safe-area-inset-bottom))'));
  assert.ok(css.includes('Indigo Ledger'));
});
test('v6 gateway UI + unique loading wired, version 6.0', () => {
  const html = read('index.html'), app = read('js/app.js');
  ['gatewayBox','payUpiApp','payLinkBtn','payFailed','payStatus'].forEach(id =>
    assert.ok(html.includes('id="' + id + '"'), id));
  assert.ok(html.includes('name="paymentLink"'));
  assert.ok(app.includes('upiDeepLink')); assert.ok(app.includes('btnLoading'));
  assert.ok(app.includes('Payment pending')); assert.ok(app.includes('paymentStatus:'));
  assert.equal(C.VERSION, '7.0');
  assert.ok(read('sw.js').includes('kadaibill-pro-v7.0'));
  assert.ok(!app.includes('confirm(') || app.includes('appConfirm('));
});
