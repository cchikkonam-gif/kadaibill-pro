/* KadaiBill Pro v2 — pure billing logic (browser + Node tests). Developed by Thulasidhas. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SBPCore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const VERSION = 2;
  const CATEGORIES = ['Tea & Snacks', 'Grocery', 'Drinks', 'Household', 'Services', 'Other'];
  const EXPENSE_CATEGORIES = ['Stock Purchase', 'Rent', 'EB / Electricity', 'Salary', 'Transport', 'Other'];

  function seed(rows, prefix) {
    return rows.map(function (row, i) {
      return {
        id: prefix + '-' + (i + 1), name: row[0], price: row[1],
        costPrice: row[4] != null ? row[4] : null,
        category: row[2], stock: row[3], lowStockAt: 5, code: '', sample: true,
      };
    });
  }

  // Clearly-sample products for demo. Owner edits/deletes in Products tab.
  const SEED_PRODUCTS = seed([
    ['Tea', 15, 'Tea & Snacks', null, 6], ['Coffee', 20, 'Tea & Snacks', null, 9],
    ['Vadai', 12, 'Tea & Snacks', 40, 6], ['Bajji', 15, 'Tea & Snacks', 30, 8],
    ['Bun', 20, 'Tea & Snacks', 25, 12], ['Rice 1kg', 62, 'Grocery', 50, 52],
    ['Sugar 1kg', 45, 'Grocery', 40, 38], ['Milk 500ml', 30, 'Grocery', 60, 26],
    ['Egg (1 pc)', 7, 'Grocery', 120, 5], ['Bread', 35, 'Grocery', 20, 28],
    ['Cool Drink 250ml', 20, 'Drinks', 48, 14], ['Water Bottle 1L', 20, 'Drinks', 60, 10],
    ['Soap', 38, 'Household', 30, 30], ['Shampoo Sachet', 5, 'Household', 100, 3],
  ], 'sample');

  // Shop-type presets: SAMPLE products owner replaces with real ones.
  const SHOP_PRESETS = {
    'Tea Kadai': seed([
      ['Tea', 15, 'Tea & Snacks', null, 6], ['Coffee', 20, 'Tea & Snacks', null, 9],
      ['Vadai', 12, 'Tea & Snacks', 40, 6], ['Bajji', 15, 'Tea & Snacks', 30, 8],
      ['Bonda', 15, 'Tea & Snacks', 30, 8], ['Bun Butter Jam', 30, 'Tea & Snacks', 20, 16],
      ['Boost', 30, 'Drinks', null, 15], ['Horlicks', 30, 'Drinks', null, 15],
    ], 'preset-tea'),
    'Grocery': seed([
      ['Rice 1kg', 62, 'Grocery', 50, 52], ['Sugar 1kg', 45, 'Grocery', 40, 38],
      ['Milk 500ml', 30, 'Grocery', 60, 26], ['Egg (1 pc)', 7, 'Grocery', 120, 5],
      ['Atta 1kg', 55, 'Grocery', 30, 46], ['Oil 1L', 140, 'Grocery', 24, 122],
      ['Soap', 38, 'Household', 30, 30], ['Bread', 35, 'Grocery', 20, 28],
    ], 'preset-grocery'),
    'Hotel': seed([
      ['Idli (2 pc)', 40, 'Tea & Snacks', null, 18], ['Dosa', 60, 'Tea & Snacks', null, 25],
      ['Pongal', 60, 'Tea & Snacks', null, 28], ['Meals', 100, 'Tea & Snacks', null, 55],
      ['Chicken Biryani', 160, 'Tea & Snacks', null, 95], ['Parotta (2 pc)', 50, 'Tea & Snacks', null, 22],
      ['Tea', 15, 'Drinks', null, 6], ['Coffee', 20, 'Drinks', null, 9],
    ], 'preset-hotel'),
    'Salon': seed([
      ['Haircut', 150, 'Services', null, 20], ['Beard Trim', 80, 'Services', null, 10],
      ['Hair Colour', 499, 'Services', null, 180], ['Facial', 599, 'Services', null, 220],
      ['Head Massage', 200, 'Services', null, 40], ['Shave', 70, 'Services', null, 10],
    ], 'preset-salon'),
    'Mobile Shop': seed([
      ['Tempered Glass', 199, 'Other', 40, 60], ['Back Cover', 249, 'Other', 35, 90],
      ['Charger', 399, 'Other', 20, 180], ['USB Cable', 199, 'Other', 30, 70],
      ['Earphones', 499, 'Other', 15, 240], ['Recharge Service', 10, 'Services', null, 0],
    ], 'preset-mobile'),
  };

  const DEFAULT_SETTINGS = {
    shopName: 'Sample Kadai', phone: '', address: '', upiId: '',
    gstPercent: 0, gstEnabled: false, gstin: '', footer: 'Thank you! Visit again.',
    pin: '', lang: 'en', billSeq: 1, shopType: '', printWidth: '80',
  };

  function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }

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
    const split = gstSplit(gstAmt);
    const total = round2(taxable + gstAmt);
    const cash = Number(cashReceived) || 0;
    const balance = cash > 0 ? round2(cash - total) : 0;
    return { subtotal, discountAmt, taxable, gstAmt, cgst: split.cgst, sgst: split.sgst, total, balance };
  }

  // Intra-state GST: half CGST, half SGST. Odd paisa goes to CGST so sum = gstAmt.
  function gstSplit(gstAmt) {
    const g = round2(gstAmt);
    const sgst = round2(Math.floor(g * 100 / 2) / 100);
    return { cgst: round2(g - sgst), sgst: sgst };
  }

  const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  function twoDigits(n) {
    if (n < 20) return ONES[n];
    return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
  }
  function threeDigits(n) {
    const h = Math.floor(n / 100), r = n % 100;
    return (h ? ONES[h] + ' Hundred' + (r ? ' ' : '') : '') + (r ? twoDigits(r) : '');
  }
  // Indian numbering: thousand / lakh / crore.
  function amountInWords(amount) {
    let n = Math.round(Math.abs(Number(amount) || 0));
    if (n === 0) return 'Zero Rupees Only';
    const parts = [];
    const crore = Math.floor(n / 10000000); n %= 10000000;
    const lakh = Math.floor(n / 100000); n %= 100000;
    const thousand = Math.floor(n / 1000); n %= 1000;
    if (crore) parts.push(threeDigits(crore) + ' Crore');
    if (lakh) parts.push(twoDigits(lakh) + ' Lakh');
    if (thousand) parts.push(twoDigits(thousand) + ' Thousand');
    if (n) parts.push(threeDigits(n));
    return parts.join(' ') + ' Rupees Only';
  }

  function upiString(upiId, shopName, amount, billNo) {
    if (!upiId || !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(String(upiId).trim())) return null;
    const p = new URLSearchParams({
      pa: String(upiId).trim(), pn: shopName || 'Shop',
      am: Number(amount).toFixed(2), cu: 'INR', tn: 'Bill ' + (billNo || ''),
    });
    return 'upi://pay?' + p.toString();
  }

  function billNumber(seq, date) {
    const d = date || new Date();
    const ymd = String(d.getFullYear()).slice(2) +
      String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    return 'B' + ymd + '-' + String(seq).padStart(4, '0');
  }

  function sameDay(iso, date) {
    const a = new Date(iso), b = date || new Date();
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  function inRange(iso, fromDate, toDate) {
    const t = new Date(iso).getTime();
    if (fromDate && t < new Date(fromDate).setHours(0, 0, 0, 0)) return false;
    if (toDate && t > new Date(toDate).setHours(23, 59, 59, 999)) return false;
    return true;
  }

  // Profit on a bill: (price - costPrice) * qty for items with known cost.
  // Discount reduces profit; GST collected is not profit.
  function billProfit(bill) {
    let p = 0, known = false;
    (bill.items || []).forEach(function (it) {
      if (it.costPrice != null && it.costPrice !== '') {
        known = true;
        p += ((Number(it.price) || 0) - Number(it.costPrice)) * (Number(it.qty) || 0);
      }
    });
    if (!known) return null;
    return round2(p - (Number(bill.discountAmt) || 0));
  }

  function report(bills, fromDate, toDate) {
    const rows = (bills || []).filter(function (b) { return inRange(b.createdAt, fromDate, toDate); });
    const paid = rows.filter(function (b) { return b.status !== 'void'; });
    const byProduct = {};
    let profit = 0, profitKnown = false, gst = 0;
    paid.forEach(function (b) {
      gst += Number(b.gstAmt) || 0;
      const bp = billProfit(b);
      if (bp != null) { profit += bp; profitKnown = true; }
      (b.items || []).forEach(function (it) {
        const k = it.name;
        byProduct[k] = byProduct[k] || { name: k, qty: 0, amount: 0 };
        byProduct[k].qty += Number(it.qty) || 0;
        byProduct[k].amount = round2(byProduct[k].amount + (Number(it.price) || 0) * (Number(it.qty) || 0));
      });
    });
    function sumMethod(m) {
      return round2(paid.filter(function (b) { return b.method === m; })
        .reduce(function (s, b) { return s + (Number(b.total) || 0); }, 0));
    }
    const split = gstSplit(gst);
    return {
      billCount: paid.length,
      voidCount: rows.length - paid.length,
      total: round2(paid.reduce(function (s, b) { return s + (Number(b.total) || 0); }, 0)),
      cash: sumMethod('cash'), upi: sumMethod('upi'), credit: sumMethod('credit'),
      profit: profitKnown ? round2(profit) : null,
      gst: round2(gst), cgst: split.cgst, sgst: split.sgst,
      topProducts: Object.values(byProduct).sort(function (a, b) { return b.amount - a.amount; }).slice(0, 5),
    };
  }

  function expenseTotal(expenses, fromDate, toDate) {
    return round2((expenses || [])
      .filter(function (e) { return inRange(e.createdAt, fromDate, toDate); })
      .reduce(function (s, e) { return s + (Number(e.amount) || 0); }, 0));
  }

  // Khata: credit bills add dues, payments reduce. Void bills excluded.
  function khataBalance(customerId, bills, payments) {
    const given = (bills || []).filter(function (b) {
      return b.customerId === customerId && b.method === 'credit' && b.status !== 'void';
    }).reduce(function (s, b) { return s + (Number(b.total) || 0); }, 0);
    const paid = (payments || []).filter(function (p) { return p.customerId === customerId; })
      .reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0);
    return { creditGiven: round2(given), collected: round2(paid), balance: round2(given - paid) };
  }

  function customerLedger(customerId, bills, payments) {
    const rows = [];
    (bills || []).forEach(function (b) {
      if (b.customerId === customerId && b.method === 'credit' && b.status !== 'void') {
        rows.push({ at: b.createdAt, type: 'credit', label: 'Bill ' + b.billNo, amount: round2(b.total) });
      }
    });
    (payments || []).forEach(function (p) {
      if (p.customerId === customerId) {
        rows.push({ at: p.createdAt, type: 'payment', label: 'Payment (' + (p.method || 'cash') + ')', amount: round2(p.amount) });
      }
    });
    rows.sort(function (a, b) { return new Date(a.at) - new Date(b.at); });
    let run = 0;
    rows.forEach(function (r) {
      run = round2(run + (r.type === 'credit' ? r.amount : -r.amount));
      r.balanceAfter = run;
    });
    return rows;
  }

  // Day close / Z report for one date.
  function dayClose(bills, payments, expenses, date) {
    const d = date || new Date();
    const rep = report(bills, d, d);
    const collected = round2((payments || []).filter(function (p) { return sameDay(p.createdAt, d); })
      .reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0));
    const exp = expenseTotal(expenses, d, d);
    return {
      date: d, billCount: rep.billCount, voidCount: rep.voidCount,
      totalSales: rep.total, cash: rep.cash, upi: rep.upi,
      creditGiven: rep.credit, creditCollected: collected,
      expenses: exp, profit: rep.profit,
      netProfit: rep.profit != null ? round2(rep.profit - exp) : null,
      cashInHand: round2(rep.cash + collected - exp),
      gst: rep.gst, cgst: rep.cgst, sgst: rep.sgst,
    };
  }

  function last7Days(bills, today) {
    const out = [];
    const base = today ? new Date(today) : new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i);
      const r = report(bills, d, d);
      out.push({ date: d, total: r.total, billCount: r.billCount });
    }
    return out;
  }

  function lowStock(products) {
    return (products || []).filter(function (p) {
      return p.stock != null && p.stock !== '' &&
        Number(p.stock) <= (p.lowStockAt != null ? Number(p.lowStockAt) : 5);
    }).sort(function (a, b) { return Number(a.stock) - Number(b.stock); });
  }

  function adjustStock(products, productId, delta) {
    return products.map(function (p) {
      if (p.id !== productId) return p;
      const cur = p.stock == null ? 0 : Number(p.stock);
      return Object.assign({}, p, { stock: Math.max(0, round2(cur + (Number(delta) || 0))) });
    });
  }

  function searchBills(bills, query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return bills || [];
    return (bills || []).filter(function (b) {
      return String(b.billNo || '').toLowerCase().includes(q) ||
        String(b.customerName || '').toLowerCase().includes(q) ||
        String(b.customerPhone || '').includes(q);
    });
  }

  function findByCode(products, code) {
    const c = String(code || '').trim().toLowerCase();
    if (!c) return null;
    return (products || []).find(function (p) {
      return String(p.code || '').trim().toLowerCase() === c;
    }) || null;
  }

  function validateProduct(p) {
    if (!p || !String(p.name || '').trim()) return 'Product name required';
    if (!(Number(p.price) >= 0)) return 'Price must be 0 or more';
    if (p.costPrice != null && p.costPrice !== '' && !(Number(p.costPrice) >= 0)) return 'Purchase price must be 0 or more';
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

  // v1 state -> v2: keep every v1 product/bill/setting, add new fields.
  function migrate(state) {
    const s = state && typeof state === 'object' ? state : {};
    const settings = Object.assign({}, DEFAULT_SETTINGS, s.settings || {});
    const products = (Array.isArray(s.products) ? s.products : SEED_PRODUCTS).map(function (p) {
      return Object.assign({ code: '', costPrice: null, lowStockAt: 5 }, p);
    });
    return {
      version: VERSION,
      settings: settings,
      products: products,
      bills: Array.isArray(s.bills) ? s.bills : [],
      customers: Array.isArray(s.customers) ? s.customers : [],
      payments: Array.isArray(s.payments) ? s.payments : [],
      expenses: Array.isArray(s.expenses) ? s.expenses : [],
      heldBills: Array.isArray(s.heldBills) ? s.heldBills : [],
    };
  }

  return {
    VERSION, CATEGORIES, EXPENSE_CATEGORIES, SEED_PRODUCTS, SHOP_PRESETS, DEFAULT_SETTINGS,
    round2, calcBill, gstSplit, amountInWords, upiString, billNumber, sameDay, inRange,
    billProfit, report, expenseTotal, khataBalance, customerLedger, dayClose,
    last7Days, lowStock, adjustStock, searchBills, findByCode,
    validateProduct, applyStock, migrate,
  };
});
