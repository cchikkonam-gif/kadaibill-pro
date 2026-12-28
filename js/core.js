/* KadaiBill Pro — pure billing logic (browser + Node tests). Developed by Thulasidhas. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SBPCore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const CATEGORIES = ['Tea & Snacks', 'Grocery', 'Drinks', 'Household', 'Other'];

  // Clearly-sample products for demo. Owner edits/deletes in Products tab.
  const SEED_PRODUCTS = [
    ['Tea', 15, 'Tea & Snacks', null],
    ['Coffee', 20, 'Tea & Snacks', null],
    ['Vadai', 12, 'Tea & Snacks', 40],
    ['Bajji', 15, 'Tea & Snacks', 30],
    ['Bun', 20, 'Tea & Snacks', 25],
    ['Rice 1kg', 62, 'Grocery', 50],
    ['Sugar 1kg', 45, 'Grocery', 40],
    ['Milk 500ml', 30, 'Grocery', 60],
    ['Egg (1 pc)', 7, 'Grocery', 120],
    ['Bread', 35, 'Grocery', 20],
    ['Cool Drink 250ml', 20, 'Drinks', 48],
    ['Water Bottle 1L', 20, 'Drinks', 60],
    ['Soap', 38, 'Household', 30],
    ['Shampoo Sachet', 5, 'Household', 100],
  ].map(function (row, i) {
    return { id: 'sample-' + (i + 1), name: row[0], price: row[1], category: row[2], stock: row[3], sample: true };
  });

  const DEFAULT_SETTINGS = {
    shopName: 'Sample Kadai',
    phone: '',
    address: '',
    upiId: '',
    gstPercent: 0,
    gstEnabled: false,
    footer: 'Thank you! Visit again.',
    pin: '',
    lang: 'en',
    billSeq: 1,
  };

  function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }

  // items: [{price, qty}], discount: {type:'amount'|'percent', value}
  function calcBill(items, discount, gstPercent, gstEnabled, cashReceived) {
    const subtotal = round2((items || []).reduce(function (s, it) {
      return s + (Number(it.price) || 0) * (Number(it.qty) || 0);
    }, 0));
    let discountAmt = 0;
    if (discount && Number(discount.value) > 0) {
      discountAmt = discount.type === 'percent'
        ? round2(subtotal * Math.min(100, Number(discount.value)) / 100)
        : round2(Math.min(subtotal, Number(discount.value)));
    }
    const taxable = round2(subtotal - discountAmt);
    const gstAmt = gstEnabled && Number(gstPercent) > 0
      ? round2(taxable * Number(gstPercent) / 100) : 0;
    const total = round2(taxable + gstAmt);
    const cash = Number(cashReceived) || 0;
    const balance = cash > 0 ? round2(cash - total) : 0;
    return { subtotal, discountAmt, taxable, gstAmt, total, balance };
  }

  function upiString(upiId, shopName, amount, billNo) {
    if (!upiId || !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(String(upiId).trim())) return null;
    const p = new URLSearchParams({
      pa: String(upiId).trim(),
      pn: shopName || 'Shop',
      am: Number(amount).toFixed(2),
      cu: 'INR',
      tn: 'Bill ' + (billNo || ''),
    });
    return 'upi://pay?' + p.toString();
  }

  function billNumber(seq, date) {
    const d = date || new Date();
    const ymd = String(d.getFullYear()).slice(2) +
      String(d.getMonth() + 1).padStart(2, '0') +
      String(d.getDate()).padStart(2, '0');
    return 'B' + ymd + '-' + String(seq).padStart(4, '0');
  }

  function sameDay(iso, date) {
    const a = new Date(iso), b = date || new Date();
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  // bills: [{total, method:'cash'|'upi', status:'paid'|'void', items:[{name,qty,price}], createdAt}]
  function report(bills, fromDate, toDate) {
    const from = fromDate ? new Date(fromDate).setHours(0, 0, 0, 0) : null;
    const to = toDate ? new Date(toDate).setHours(23, 59, 59, 999) : null;
    const rows = (bills || []).filter(function (b) {
      const t = new Date(b.createdAt).getTime();
      return (!from || t >= from) && (!to || t <= to);
    });
    const paid = rows.filter(function (b) { return b.status !== 'void'; });
    const byProduct = {};
    paid.forEach(function (b) {
      (b.items || []).forEach(function (it) {
        const k = it.name;
        byProduct[k] = byProduct[k] || { name: k, qty: 0, amount: 0 };
        byProduct[k].qty += Number(it.qty) || 0;
        byProduct[k].amount = round2(byProduct[k].amount + (Number(it.price) || 0) * (Number(it.qty) || 0));
      });
    });
    return {
      billCount: paid.length,
      voidCount: rows.length - paid.length,
      total: round2(paid.reduce(function (s, b) { return s + (Number(b.total) || 0); }, 0)),
      cash: round2(paid.filter(function (b) { return b.method === 'cash'; })
        .reduce(function (s, b) { return s + (Number(b.total) || 0); }, 0)),
      upi: round2(paid.filter(function (b) { return b.method === 'upi'; })
        .reduce(function (s, b) { return s + (Number(b.total) || 0); }, 0)),
      topProducts: Object.values(byProduct).sort(function (a, b) { return b.amount - a.amount; }).slice(0, 5),
    };
  }

  function validateProduct(p) {
    if (!p || !String(p.name || '').trim()) return 'Product name required';
    if (!(Number(p.price) >= 0)) return 'Price must be 0 or more';
    if (p.stock !== null && p.stock !== '' && p.stock !== undefined && !(Number(p.stock) >= 0)) return 'Stock must be 0 or more';
    return null;
  }

  function applyStock(products, items) {
    return products.map(function (p) {
      const hit = (items || []).find(function (it) { return it.id === p.id; });
      if (!hit || p.stock === null || p.stock === undefined) return p;
      return Object.assign({}, p, { stock: Math.max(0, Number(p.stock) - (Number(hit.qty) || 0)) });
    });
  }

  return { CATEGORIES, SEED_PRODUCTS, DEFAULT_SETTINGS, round2, calcBill, upiString, billNumber, sameDay, report, validateProduct, applyStock };
});
