/* KadaiBill Pro v3 — pure billing logic (browser + Node tests). Developed by Thulasidhas. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SBPCore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const VERSION = 3;
  const UNITS = ['pc','kg','g','litre','ml','packet','box','dozen'];
  const CATEGORIES = ['Tea & Snacks', 'Grocery', 'Drinks', 'Household', 'Services', 'Other'];
  const EXPENSE_CATEGORIES = ['Stock Purchase', 'Rent', 'EB / Electricity', 'Salary', 'Transport', 'Other'];

  function seed(rows, prefix) {
    return rows.map(function (row, i) {
      return {
        id: prefix + '-' + (i + 1), name: row[0], price: row[1],
        costPrice: row[4] != null ? row[4] : null,
        category: row[2], stock: row[3], lowStockAt: 5, code: '', sample: true,
        unit: 'pc', offerPrice: null, buyX: 0, getY: 0, expiryDate: '', batch: '', favourite: false, comboItems: '',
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
    darkMode: false, bigFont: false, loyaltyPer100: 1, loyaltyPointValue: 1,
    tableCount: 8, staffEnabled: false, lastBackupAt: '', estimateSeq: 1, purchaseSeq: 1,
  };

  function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }

  function effectivePrice(p) {
    const offer = p && p.offerPrice != null && p.offerPrice !== '' ? Number(p.offerPrice) : null;
    return offer != null && offer >= 0 && offer < Number(p.price) ? offer : (Number(p && p.price) || 0);
  }
  function freeQty(it) {
    const x = Number(it && it.buyX) || 0, y = Number(it && it.getY) || 0, q = Number(it && it.qty) || 0;
    if (x <= 0 || y <= 0) return 0;
    return Math.floor(q / (x + y)) * y;
  }
  function lineAmount(it) {
    return round2(effectivePrice(it) * Math.max(0, (Number(it.qty) || 0) - freeQty(it)));
  }
  function calcBill(items, discount, gstPercent, gstEnabled, cashReceived) {
    const subtotal = round2((items || []).reduce(function (s, it) {
      return s + lineAmount(it);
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
        p += lineAmount(it) - Number(it.costPrice) * (Number(it.qty) || 0);
      }
    });
    if (!known) return null;
    return round2(p - (Number(bill.discountAmt) || 0));
  }

  function billPayments(b) {
    if (b && b.split) return { cash: round2(b.split.cash), upi: round2(b.split.upi), credit: round2(b.split.credit) };
    const out = { cash: 0, upi: 0, credit: 0 };
    if (b && out.hasOwnProperty(b.method)) out[b.method] = round2(b.total);
    return out;
  }
  function report(bills, fromDate, toDate, returns) {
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
        byProduct[k].qty = round2(byProduct[k].qty + (Number(it.qty) || 0));
        byProduct[k].amount = round2(byProduct[k].amount + lineAmount(it));
      });
    });
    function sumMethod(m) {
      return round2(paid.reduce(function (s, b) { return s + billPayments(b)[m]; }, 0));
    }
    const rets = (returns || []).filter(function (r) { return inRange(r.createdAt, fromDate, toDate); });
    const retTotal = round2(rets.reduce(function (s, r) { return s + (Number(r.amount) || 0); }, 0));
    const retBy = { cash: 0, upi: 0, credit: 0 };
    rets.forEach(function (r) {
      const m = r.refundMethod === 'khata' ? 'credit' : r.refundMethod;
      if (retBy.hasOwnProperty(m)) retBy[m] = round2(retBy[m] + (Number(r.amount) || 0));
      gst -= Number(r.gstAmt) || 0;
      if (profitKnown) profit -= Number(r.profitAmt) || 0;
    });
    const split = gstSplit(gst);
    return {
      billCount: paid.length,
      voidCount: rows.length - paid.length,
      total: round2(paid.reduce(function (s, b) { return s + (Number(b.total) || 0); }, 0) - retTotal),
      grossTotal: round2(paid.reduce(function (s, b) { return s + (Number(b.total) || 0); }, 0)),
      returnsTotal: retTotal, returnCount: rets.length,
      cash: round2(sumMethod('cash') - retBy.cash), upi: round2(sumMethod('upi') - retBy.upi),
      credit: round2(sumMethod('credit') - retBy.credit),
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
  function khataBalance(customerId, bills, payments, returns) {
    const given = (bills || []).filter(function (b) {
      return b.customerId === customerId && b.status !== 'void';
    }).reduce(function (s, b) { return s + billPayments(b).credit; }, 0);
    let paid = (payments || []).filter(function (p) { return p.customerId === customerId; })
      .reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0);
    paid += (returns || []).filter(function (r) {
      return r.customerId === customerId && r.refundMethod === 'khata';
    }).reduce(function (s, r) { return s + (Number(r.amount) || 0); }, 0);
    return { creditGiven: round2(given), collected: round2(paid), balance: round2(given - paid) };
  }

  function customerLedger(customerId, bills, payments, returns) {
    const rows = [];
    (bills || []).forEach(function (b) {
      if (b.customerId === customerId && b.status !== 'void' && billPayments(b).credit > 0) {
        rows.push({ at: b.createdAt, type: 'credit', label: 'Bill ' + b.billNo, amount: billPayments(b).credit });
      }
    });
    (payments || []).forEach(function (p) {
      if (p.customerId === customerId) {
        rows.push({ at: p.createdAt, type: 'payment', label: 'Payment (' + (p.method || 'cash') + ')', amount: round2(p.amount) });
      }
    });
    (returns || []).forEach(function (r) {
      if (r.customerId === customerId && r.refundMethod === 'khata') {
        rows.push({ at: r.createdAt, type: 'payment', label: 'Return ' + (r.billNo || ''), amount: round2(r.amount) });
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
  function dayClose(bills, payments, expenses, date, returns) {
    const d = date || new Date();
    const rep = report(bills, d, d, returns);
    const collected = round2((payments || []).filter(function (p) { return sameDay(p.createdAt, d); })
      .reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0));
    const exp = expenseTotal(expenses, d, d);
    return {
      date: d, billCount: rep.billCount, voidCount: rep.voidCount,
      totalSales: rep.total, cash: rep.cash, upi: rep.upi,
      creditGiven: rep.credit, creditCollected: collected,
      expenses: exp, profit: rep.profit,
      netProfit: rep.profit != null ? round2(rep.profit - exp) : null,
      returnsTotal: rep.returnsTotal, cashInHand: round2(rep.cash + collected - exp),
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
      return Object.assign({}, p, { stock: Math.max(0, round2(Number(p.stock) - (Number(hit.qty) || 0))) });
    });
  }

  // v1/v2 state -> v3: keep every product/bill/setting, add new fields.
  function migrate(state) {
    const s = state && typeof state === 'object' ? state : {};
    const settings = Object.assign({}, DEFAULT_SETTINGS, s.settings || {});
    const products = (Array.isArray(s.products) ? s.products : SEED_PRODUCTS).map(function (p) {
      return Object.assign({ code: '', costPrice: null, lowStockAt: 5, unit: 'pc',
        offerPrice: null, buyX: 0, getY: 0, expiryDate: '', batch: '', favourite: false, comboItems: '' }, p);
    });
    return {
      version: VERSION,
      settings: settings,
      products: products,
      bills: Array.isArray(s.bills) ? s.bills : [],
      customers: (Array.isArray(s.customers) ? s.customers : []).map(function (c) {
        return Object.assign({ points: 0 }, c); }),
      payments: Array.isArray(s.payments) ? s.payments : [],
      expenses: Array.isArray(s.expenses) ? s.expenses : [],
      heldBills: Array.isArray(s.heldBills) ? s.heldBills : [],
      suppliers: Array.isArray(s.suppliers) ? s.suppliers : [],
      purchases: Array.isArray(s.purchases) ? s.purchases : [],
      supplierPayments: Array.isArray(s.supplierPayments) ? s.supplierPayments : [],
      returns: Array.isArray(s.returns) ? s.returns : [],
      estimates: Array.isArray(s.estimates) ? s.estimates : [],
      staff: Array.isArray(s.staff) ? s.staff : [],
      audit: Array.isArray(s.audit) ? s.audit : [],
      tableOrders: (s.tableOrders && typeof s.tableOrders === 'object') ? s.tableOrders : {},
    };
  }

  /* ---------- v3: split, purchase, returns, estimates, loyalty ---------- */
  function validateSplit(total, split) {
    const sp = { cash: round2(split && split.cash), upi: round2(split && split.upi),
      credit: round2(split && split.credit) };
    if (sp.cash < 0 || sp.upi < 0 || sp.credit < 0) return { ok: false, error: 'Amount negative vara koodadhu', split: sp };
    const sum = round2(sp.cash + sp.upi + sp.credit);
    if (Math.abs(sum - round2(total)) > 0.009) {
      return { ok: false, error: 'Split total ' + sum + ' bill total ' + round2(total) + ' match aagala', split: sp, sum: sum };
    }
    return { ok: true, split: sp, sum: sum };
  }

  function purchaseTotal(items) {
    return round2((items || []).reduce(function (s, it) {
      return s + (Number(it.purchasePrice) || 0) * (Number(it.qty) || 0); }, 0));
  }
  function applyPurchase(products, items) {
    return products.map(function (p) {
      const hits = (items || []).filter(function (it) { return it.id === p.id; });
      if (!hits.length) return p;
      const qty = hits.reduce(function (s, it) { return s + (Number(it.qty) || 0); }, 0);
      const last = hits[hits.length - 1];
      const out = Object.assign({}, p);
      if (p.stock !== null && p.stock !== undefined) out.stock = round2(Number(p.stock) + qty);
      else out.stock = round2(qty);
      if (last.purchasePrice != null && last.purchasePrice !== '') out.costPrice = Number(last.purchasePrice);
      if (last.expiryDate) out.expiryDate = last.expiryDate;
      if (last.batch) out.batch = last.batch;
      return out;
    });
  }
  function supplierBalance(supplierId, purchases, supplierPayments) {
    const total = (purchases || []).filter(function (x) { return x.supplierId === supplierId; })
      .reduce(function (s, x) { return s + (Number(x.total) || 0); }, 0);
    const paidAtPurchase = (purchases || []).filter(function (x) { return x.supplierId === supplierId; })
      .reduce(function (s, x) { return s + (Number(x.paid) || 0); }, 0);
    const paidLater = (supplierPayments || []).filter(function (x) { return x.supplierId === supplierId; })
      .reduce(function (s, x) { return s + (Number(x.amount) || 0); }, 0);
    return { purchased: round2(total), paid: round2(paidAtPurchase + paidLater),
      balance: round2(total - paidAtPurchase - paidLater) };
  }

  // Return amount: item value scaled by bill discount+GST ratio so refund matches paid.
  function calcReturn(bill, returnItems) {
    const items = (returnItems || []).filter(function (it) { return Number(it.qty) > 0; });
    const itemValue = round2(items.reduce(function (s, it) { return s + lineAmount(it); }, 0));
    const ratio = bill && Number(bill.subtotal) > 0 ? Number(bill.total) / Number(bill.subtotal) : 1;
    const amount = Math.min(round2(itemValue * ratio), round2(bill ? bill.total : itemValue));
    const gstRatio = bill && Number(bill.total) > 0 ? (Number(bill.gstAmt) || 0) / Number(bill.total) : 0;
    let profitAmt = 0;
    items.forEach(function (it) {
      if (it.costPrice != null) profitAmt += lineAmount(it) - Number(it.costPrice) * (Number(it.qty) || 0);
    });
    const discRatio = bill && Number(bill.subtotal) > 0 ? (Number(bill.discountAmt) || 0) / Number(bill.subtotal) : 0;
    return { items: items, itemValue: itemValue, amount: amount,
      gstAmt: round2(amount * gstRatio), profitAmt: round2(profitAmt - itemValue * discRatio) };
  }
  function restock(products, items) {
    return products.map(function (p) {
      const hit = (items || []).find(function (it) { return it.id === p.id; });
      if (!hit || p.stock === null || p.stock === undefined) return p;
      return Object.assign({}, p, { stock: round2(Number(p.stock) + (Number(hit.qty) || 0)) });
    });
  }

  function estimateNumber(seq, date) {
    const d = date || new Date();
    return 'EST' + String(d.getFullYear()).slice(2) +
      String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') +
      '-' + String(seq).padStart(4, '0');
  }
  function estimateToCart(estimate) {
    return ((estimate && estimate.items) || []).map(function (i) {
      return { id: i.id, name: i.name, price: i.price, costPrice: i.costPrice, qty: i.qty,
        unit: i.unit || 'pc', offerPrice: i.offerPrice != null ? i.offerPrice : null,
        buyX: i.buyX || 0, getY: i.getY || 0 };
    });
  }

  function pointsEarned(total, per100) {
    return Math.floor((Number(total) || 0) / 100 * (Number(per100) || 0));
  }
  function loyaltyRedeem(pointsBalance, pointsToUse, pointValue, billTotal) {
    const use = Math.max(0, Math.min(Math.floor(Number(pointsToUse) || 0), Math.floor(Number(pointsBalance) || 0)));
    const value = Math.min(round2(use * (Number(pointValue) || 0)), round2(billTotal));
    const usedPoints = (Number(pointValue) || 0) > 0 ? Math.ceil(value / Number(pointValue)) : 0;
    return { pointsUsed: Math.min(use, usedPoints), discount: value };
  }

  function expiryAlerts(products, withinDays, today) {
    const now = today ? new Date(today) : new Date();
    const limit = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (withinDays == null ? 30 : withinDays));
    return (products || []).filter(function (p) {
      if (!p.expiryDate) return false;
      const d = new Date(p.expiryDate + 'T00:00:00');
      return !isNaN(d) && d <= limit;
    }).map(function (p) {
      const d = new Date(p.expiryDate + 'T00:00:00');
      return Object.assign({}, p, { expired: d < new Date(now.getFullYear(), now.getMonth(), now.getDate()),
        daysLeft: Math.round((d - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000) });
    }).sort(function (a, b) { return a.daysLeft - b.daysLeft; });
  }

  function canAccess(role, feature) {
    if (role === 'owner' || !role) return true;
    if (role === 'cashier') return ['billing','khata','products','history','tables','estimates'].indexOf(feature) >= 0;
    return false;
  }

  function auditEntry(action, detail, who, at) {
    return { id: 'aud-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      action: action, detail: detail || '', who: who || 'Owner',
      createdAt: (at || new Date()).toISOString ? (at || new Date()).toISOString() : at };
  }

  function formatINR(n) {
    return '₹' + (Number(n) || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }

  /* ---------- CSV ---------- */
  function csvCell(v) {
    const s = String(v == null ? '' : v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function toCSV(headers, rows) {
    return [headers].concat(rows).map(function (r) { return r.map(csvCell).join(','); }).join('\r\n');
  }
  function parseCSV(text) {
    const rows = []; let row = [], cell = '', quoted = false;
    const src = String(text || '').replace(/^\uFEFF/, '');
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (quoted) {
        if (ch === '"') { if (src[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
        else cell += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && src[i + 1] === '\n') i++;
        row.push(cell); cell = '';
        if (row.some(function (c) { return c.trim() !== ''; })) rows.push(row);
        row = [];
      } else cell += ch;
    }
    row.push(cell);
    if (row.some(function (c) { return c.trim() !== ''; })) rows.push(row);
    return rows;
  }
  function productsToCSV(products) {
    return toCSV(['name','price','costPrice','category','stock','unit','code','offerPrice','expiryDate','batch'],
      (products || []).map(function (p) {
        return [p.name, p.price, p.costPrice == null ? '' : p.costPrice, p.category || '',
          p.stock == null ? '' : p.stock, p.unit || 'pc', p.code || '',
          p.offerPrice == null ? '' : p.offerPrice, p.expiryDate || '', p.batch || ''];
      }));
  }
  function parseProductsCSV(text) {
    const rows = parseCSV(text);
    if (!rows.length) return { products: [], errors: ['CSV empty'] };
    const head = rows[0].map(function (h) { return h.trim().toLowerCase(); });
    const hasHeader = head.indexOf('name') >= 0;
    const idx = function (names, fallback) {
      for (let i = 0; i < names.length; i++) { const j = head.indexOf(names[i]); if (j >= 0) return j; }
      return fallback;
    };
    const c = { name: idx(['name','product'], 0), price: idx(['price','selling price','mrp'], 1),
      cost: idx(['costprice','cost','purchase price','purchase'], 2),
      cat: idx(['category'], 3), stock: idx(['stock','qty'], 4), unit: idx(['unit'], 5),
      code: idx(['code','barcode'], 6), offer: idx(['offerprice','offer'], 7),
      expiry: idx(['expirydate','expiry'], 8), batch: idx(['batch'], 9) };
    const products = [], errors = [];
    rows.slice(hasHeader ? 1 : 0).forEach(function (r, i) {
      const name = String(r[c.name] || '').trim();
      const price = Number(r[c.price]);
      if (!name || !(price >= 0)) { errors.push('Row ' + (i + (hasHeader ? 2 : 1)) + ' skip'); return; }
      const num = function (v) { return v === '' || v == null ? null : Number(v); };
      products.push({ name: name, price: price, costPrice: num(r[c.cost]),
        category: String(r[c.cat] || 'Other').trim() || 'Other', stock: num(r[c.stock]),
        unit: UNITS.indexOf(String(r[c.unit] || 'pc').trim()) >= 0 ? String(r[c.unit]).trim() : 'pc',
        code: String(r[c.code] || '').trim(), offerPrice: num(r[c.offer]),
        expiryDate: String(r[c.expiry] || '').trim(), batch: String(r[c.batch] || '').trim(),
        lowStockAt: 5, buyX: 0, getY: 0, favourite: false, comboItems: '' });
    });
    return { products: products, errors: errors };
  }
  function salesToCSV(bills, returns) {
    const rows = (bills || []).map(function (b) {
      const pay = billPayments(b);
      return [b.billNo, new Date(b.createdAt).toLocaleString('en-IN'), b.customerName || 'Walk-in',
        b.customerPhone || '', b.items ? b.items.length : 0, b.subtotal, b.discountAmt || 0,
        b.cgst || 0, b.sgst || 0, b.total, pay.cash, pay.upi, pay.credit,
        b.method || '', b.status || '', b.cashier || ''];
    });
    (returns || []).forEach(function (r) {
      rows.push(['RETURN ' + (r.billNo || ''), new Date(r.createdAt).toLocaleString('en-IN'),
        r.customerName || '', '', r.items ? r.items.length : 0, '', '', '', '', -Number(r.amount || 0),
        r.refundMethod === 'cash' ? -Number(r.amount || 0) : 0,
        r.refundMethod === 'upi' ? -Number(r.amount || 0) : 0,
        r.refundMethod === 'khata' ? -Number(r.amount || 0) : 0, r.refundMethod, 'return', r.cashier || '']);
    });
    return toCSV(['Bill No','Date','Customer','Phone','Items','Subtotal','Discount','CGST','SGST','Total',
      'Cash','UPI','Khata','Method','Status','Cashier'], rows);
  }
  function gstr1CSV(bills, shopGstin) {
    const rows = (bills || []).filter(function (b) { return b.status !== 'void'; }).map(function (b) {
      const d = new Date(b.createdAt);
      return [shopGstin || '', b.billNo,
        String(d.getDate()).padStart(2, '0') + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + d.getFullYear(),
        b.customerName || 'Walk-in', b.customerGstin || '', round2((Number(b.subtotal) || 0) - (Number(b.discountAmt) || 0)),
        b.gstPercent || 0, b.cgst || 0, b.sgst || 0, 0, b.total];
    });
    return toCSV(['Shop GSTIN','Invoice No','Invoice Date','Customer','Customer GSTIN','Taxable Value',
      'GST Rate %','CGST','SGST','IGST','Invoice Value'], rows);
  }

  function dashboardStats(state, today) {
    const now = today ? new Date(today) : new Date();
    const yest = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const todayRep = report(state.bills, now, now, state.returns);
    const yestRep = report(state.bills, yest, yest, state.returns);
    const monthRep = report(state.bills, monthStart, now, state.returns);
    const growth = yestRep.total > 0 ? round2((todayRep.total - yestRep.total) / yestRep.total * 100) : null;
    const byCustomer = {};
    (state.bills || []).filter(function (b) { return b.status !== 'void' && b.customerId; })
      .forEach(function (b) {
        byCustomer[b.customerId] = byCustomer[b.customerId] || { name: b.customerName, total: 0, bills: 0 };
        byCustomer[b.customerId].total = round2(byCustomer[b.customerId].total + (Number(b.total) || 0));
        byCustomer[b.customerId].bills++;
      });
    const topCustomer = Object.values(byCustomer).sort(function (a, b) { return b.total - a.total; })[0] || null;
    const receivable = round2((state.customers || []).reduce(function (s, c) {
      return s + Math.max(0, khataBalance(c.id, state.bills, state.payments, state.returns).balance); }, 0));
    const payable = round2((state.suppliers || []).reduce(function (s, sup) {
      return s + Math.max(0, supplierBalance(sup.id, state.purchases, state.supplierPayments).balance); }, 0));
    return { today: todayRep, yesterday: yestRep, month: monthRep, growth: growth,
      topCustomer: topCustomer, receivable: receivable, payable: payable,
      lowStock: lowStock(state.products), expiry: expiryAlerts(state.products, 30, now) };
  }


  return {
    VERSION, UNITS, CATEGORIES, EXPENSE_CATEGORIES, SEED_PRODUCTS, SHOP_PRESETS, DEFAULT_SETTINGS,
    round2, calcBill, gstSplit, amountInWords, upiString, billNumber, sameDay, inRange,
    billProfit, report, expenseTotal, khataBalance, customerLedger, dayClose,
    last7Days, lowStock, adjustStock, searchBills, findByCode,
    validateProduct, applyStock, migrate,
    effectivePrice, freeQty, lineAmount, billPayments, validateSplit,
    purchaseTotal, applyPurchase, supplierBalance, calcReturn, restock,
    estimateNumber, estimateToCart, pointsEarned, loyaltyRedeem, expiryAlerts,
    canAccess, auditEntry, formatINR, toCSV, parseCSV, productsToCSV,
    parseProductsCSV, salesToCSV, gstr1CSV, dashboardStats,
  };
});
