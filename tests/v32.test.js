/* v3.2 regressions: screenshot fixes (images, header, bill controls, khata advance) + UI/loading. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../js/core.js');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

test('v3.2: old saved products (no image field) get photo backfilled by name', () => {
  const names = [...C.SEED_PRODUCTS, ...Object.values(C.SHOP_PRESETS).flat()].map(p => p.name);
  const old = { products: [...new Set(names)].map((name, i) => ({ id: 'old' + i, name, price: 10 })) };
  const s = C.migrate(old);
  assert.strictEqual(s.products.length, 38);
  for (const p of s.products) {
    assert.ok(p.image.startsWith('img/'), p.name + ' image missing');
    assert.ok(fs.existsSync(path.join(root, p.image)), p.image + ' file missing');
  }
  // custom product: no fake image; owner photo preserved
  const s2 = C.migrate({ products: [
    { id: 'a', name: 'My Special Item', price: 5 },
    { id: 'b', name: 'Tea', price: 15, image: 'data:image/jpeg;base64,AAAA' },
  ] });
  assert.strictEqual(s2.products[0].image, '');
  assert.ok(s2.products[1].image.startsWith('data:image'));
  // cart/held items backfill too
  assert.strictEqual(C.estimateToCart({ items: [{ id: 'x', name: 'Dosa', price: 60, qty: 1 }] })[0].image, 'img/dosa.jpg');
});

test('v3.2: khata overpayment = advance, never negative due; bill consumes advance', () => {
  assert.deepStrictEqual(C.balanceState(-2256), { kind: 'advance', amount: 2256, balance: -2256 });
  assert.deepStrictEqual(C.balanceState(500), { kind: 'due', amount: 500, balance: 500 });
  assert.deepStrictEqual(C.balanceState(0), { kind: 'settled', amount: 0, balance: 0 });
  const pays = [{ customerId: 'c1', amount: 1000 }, { customerId: 'c1', amount: 1256 }];
  let bal = C.khataBalance('c1', [], pays, []);
  assert.strictEqual(bal.due, 0); assert.strictEqual(bal.advance, 2256);
  // khata bill of 2000 consumes advance first -> advance 256 left, due 0
  const bills = [{ customerId: 'c1', status: 'paid', method: 'credit', total: 2000 }];
  bal = C.khataBalance('c1', bills, pays, []);
  assert.strictEqual(bal.due, 0); assert.strictEqual(bal.advance, 256);
  // bill bigger than advance -> only remainder is due
  bal = C.khataBalance('c1', [{ customerId: 'c1', status: 'paid', method: 'credit', total: 3000 }], pays, []);
  assert.strictEqual(bal.due, 744); assert.strictEqual(bal.advance, 0);
  // dashboard receivable excludes advances, advance reported separately
  const ds = C.dashboardStats({ bills: [], payments: pays, returns: [], expenses: [], products: [],
    customers: [{ id: 'c1', name: 'A' }, { id: 'c2', name: 'B' }],
    suppliers: [{ id: 's1', name: 'S' }], purchases: [],
    supplierPayments: [{ supplierId: 's1', amount: 400 }] });
  assert.strictEqual(ds.receivable, 0);
  assert.strictEqual(ds.customerAdvance, 2256);
  assert.strictEqual(ds.payable, 0);
  assert.strictEqual(ds.supplierAdvance, 400);
  const sb = C.supplierBalance('s1', [], [{ supplierId: 's1', amount: 400 }]);
  assert.strictEqual(sb.due, 0); assert.strictEqual(sb.advance, 400);
});

test('v3.2: no native confirm/prompt, advance wording in app', () => {
  const app = read('js/app.js');
  assert.ok(!/(^|[^a-zA-Z])confirm\(/.test(app), 'native confirm remains');
  assert.ok(!/(^|[^a-zA-Z])prompt\(/.test(app), 'native prompt remains');
  assert.ok(app.includes('Advance balance'));
  assert.ok(app.includes('Baaki illa.'));
  assert.ok(app.includes('advance-a record pannava'));
  assert.ok(!app.includes("' · Baaki ' + money(r.balanceAfter)"), 'negative baaki wording remains');
});

test('v5.0: UI structure — splash, dialog, sticky bar, photo tile, version', () => {
  const html = read('index.html'), css = read('css/styles.css'), app = read('js/app.js');
  for (const id of ['splash', 'appDialog', 'stickyBillBar', 'sbPayBtn', 'khataBalanceLabel', 'dashAdvance'])
    assert.ok(html.includes('id="' + id + '"'), id + ' missing');
  assert.ok(html.includes('skeleton'), 'skeleton missing');
  assert.ok(css.includes('overflow-x:hidden'), 'overflow guard missing');
  assert.ok(css.includes('.bill-controls{display:grid;grid-template-columns:1fr 1fr'), 'bill options grid missing');
  assert.ok(css.includes('prefers-reduced-motion'), 'reduced motion missing');
  assert.ok(css.includes('@keyframes shimmerSlide') && css.includes('.splash'), 'loading animation missing');
  assert.ok(app.includes('tile-stepper') && app.includes('tile-imgwrap'), 'photo card tile missing');
  assert.ok(parseFloat(C.VERSION) >= 5.0);
  assert.ok(read('sw.js').includes('kadaibill-pro-v'+C.VERSION));
  assert.ok(html.includes('v'+C.VERSION) && !html.includes('v3.2'));
});
