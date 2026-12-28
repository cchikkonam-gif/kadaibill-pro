'use strict';
const test = require('node:test'); const assert = require('node:assert');
const fs = require('fs'); const path = require('path');
const C = require('../js/core.js'); const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

test('v5 return: buy2get1 piece-by-piece never refunds more than paid', () => {
  const item = { id:'a', name:'A', price:100, costPrice:60, qty:3, buyX:2, getY:1 };
  const bill = { id:'b1', items:[item], subtotal:200, discountAmt:0, gstAmt:0, total:200 };
  let prior = [], total = 0;
  for (let i=0;i<3;i++){ const r = C.calcReturn(bill,[{...item,qty:1}],prior);
    total = C.round2(total + r.amount);
    prior.push({ billId:'b1', amount:r.amount }); }
  assert.ok(total <= 200, 'refund '+total);
  assert.equal(C.calcReturn(bill,[{...item,qty:3}],[]).amount, 200);
});
test('v5 words paise, loyalty exact, purchase untracked, csv card, split migrate', () => {
  assert.equal(C.amountInWords(100.60), 'One Hundred Rupees and Sixty Paise Only');
  const l = C.loyaltyRedeem(100, 8, 0.30, 1000);
  assert.equal(l.discount, C.round2(l.pointsUsed * 0.30));
  const after = C.applyPurchase([{id:'s',stock:null,costPrice:null}],
    [{id:'s',qty:5,purchasePrice:10}]);
  assert.equal(after[0].stock, undefined);
  const csv = C.salesToCSV([{billNo:'B1',createdAt:'2026-12-28T10:00:00Z',items:[],subtotal:100,total:100,method:'card',status:'paid'}],
    [{billNo:'B1',createdAt:'2026-12-28T11:00:00Z',items:[],amount:40,refundMethod:'card'}]);
  assert.ok(csv.includes('Card')); assert.ok(csv.includes('-40')); assert.ok(!csv.includes("'-40"));
  const st = C.migrate({settings:{},products:[],customers:[],payments:[],expenses:[],
    bills:[{id:'b',billNo:'B1',items:[],total:999,method:'split',split:{cash:10,upi:0,credit:0,card:0},createdAt:'2026-12-28T10:00:00Z'}]});
  assert.equal(st.bills[0].total, 10);
  assert.ok(C.validateBackup({settings:{},products:[],bills:[]}));
});
test('v5 csv header partial columns not misread', () => {
  const r = C.parseProductsCSV('name,price,code\nTea,15,890123\n');
  assert.equal(r.products[0].code, '890123');
  assert.equal(r.products[0].costPrice, null);
  assert.equal(r.products[0].unit, 'pc');
});
test('v5 UI/security structure: violet ink, dock, guards, sw offline', () => {
  const html = read('index.html'), app = read('js/app.js'), css = read('css/styles.css'), sw = read('sw.js');
  assert.ok(html.includes('v'+C.VERSION)); assert.ok(parseFloat(C.VERSION) >= 5.0);
  assert.ok(css.includes('#1B1437') && css.includes('#C026D3') && css.includes('backdrop-filter'));
  assert.ok(css.includes('.bottom-nav{left:12px'));
  assert.ok(app.includes('backupText') && app.includes("copy.settings.pin = ''"));
  assert.ok(app.includes('dialogQueue'));
  assert.ok(app.includes('pendingEstimateId') && app.includes('pendingHeld'));
  assert.ok(sw.includes('kadaibill-pro-v') && sw.includes('ignoreSearch') && sw.includes('img/tea.jpg'));
  assert.ok(!app.includes('confirm(') || app.includes('appConfirm('));
});
test('v5 migration v4 data no loss', () => {
  const st = C.migrate({version:'4.0',settings:{shopName:'S'},products:[],
    bills:[],customers:[{id:'c1',name:'Cust',openingBalance:500}],payments:[],expenses:[]});
  assert.ok(parseFloat(st.version) >= 5.0); assert.equal(st.customers[0].openingBalance,500);
});
