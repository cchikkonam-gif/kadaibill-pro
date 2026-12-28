/* KadaiBill Pro v7.0 — pure billing logic (browser + Node tests). Developed by Thulasidhas. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.SBPCore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const VERSION = '7.0';
  const UNITS = ['pc','kg','g','litre','ml','packet','box','dozen'];
  const CATEGORIES = ['Tea & Snacks', 'Grocery', 'Drinks', 'Household', 'Services', 'Other'];
  const EXPENSE_CATEGORIES = ['Stock Purchase', 'Rent', 'EB / Electricity', 'Salary', 'Transport', 'Other'];

  function productSlug(name) {
    return String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  function seed(rows, prefix) {
    return rows.map(function (row, i) {
      return {
        id: prefix + '-' + (i + 1), name: row[0], price: row[1],
        costPrice: row[4] != null ? row[4] : null,
        category: row[2], stock: row[3], lowStockAt: 5, code: '', sample: true,
        unit: 'pc', offerPrice: null, buyX: 0, getY: 0, expiryDate: '', batch: '', favourite: false, comboItems: '', hsn: '',
        image: 'img/' + productSlug(row[0]) + '.jpg',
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

  // Every sample/preset product photo shipped in img/ (38 files).
  const SAMPLE_IMAGE_SLUGS = {};
  SEED_PRODUCTS.concat(Object.values(SHOP_PRESETS).flat()).forEach(function (p) {
    SAMPLE_IMAGE_SLUGS[productSlug(p.name)] = 'img/' + productSlug(p.name) + '.jpg';
  });
  function knownProductImage(name) { return SAMPLE_IMAGE_SLUGS[productSlug(name)] || ''; }
  // Balance semantics: >0 due (baaki), <0 advance (customer/supplier credit), 0 settled.
  function balanceState(balance) {
    const b = round2(balance);
    if (b > 0) return { kind: 'due', amount: b, balance: b };
    if (b < 0) return { kind: 'advance', amount: round2(-b), balance: b };
    return { kind: 'settled', amount: 0, balance: 0 };
  }

  const DEFAULT_SETTINGS = {
    shopName: 'Sample Kadai', phone: '', address: '', upiId: '',
    gstPercent: 0, gstEnabled: false, gstin: '', footer: 'Thank you! Visit again.',
    pin: '', lang: 'en', billSeq: 1, shopType: '', printWidth: '80',
    darkMode: false, bigFont: false, loyaltyPer100: 1, loyaltyPointValue: 1,
    tableCount: 8, staffEnabled: false, lastBackupAt: '', estimateSeq: 1, purchaseSeq: 1,
    roundOff: false, deliveryCharge: 0, openingCash: 0, paymentLink: '', easyMode: false, langChosen: false, soundbox: true, cashSound: false,
  };

  function num(n) { const v = Number(n); return isFinite(v) ? v : 0; }
  function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, num(n))); }
  function round2(n) { const v = num(n); return Math.round((v + (v >= 0 ? 1e-9 : -1e-9)) * 100) / 100; }

  function effectivePrice(p) {
    const price = Math.max(0, num(p && p.price));
    const offer = p && p.offerPrice != null && p.offerPrice !== '' ? num(p.offerPrice) : null;
    return offer != null && offer >= 0 && offer < price ? offer : price;
  }
  function freeQty(it) {
    const x = Math.max(0, Math.floor(num(it && it.buyX))), y = Math.max(0, Math.floor(num(it && it.getY))), q = Math.max(0, num(it && it.qty));
    if (x <= 0 || y <= 0) return 0;
    return Math.floor(q / (x + y)) * y;
  }
  function lineAmount(it) {
    return round2(effectivePrice(it) * Math.max(0, num(it && it.qty) - freeQty(it)));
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
    const gstPct = clamp(gstPercent, 0, 100);
    const gstAmt = gstEnabled && gstPct > 0 ? round2(taxable * gstPct / 100) : 0;
    const split = gstSplit(gstAmt);
    const total = round2(taxable + gstAmt);
    const cash = Math.max(0, num(cashReceived));
    const balance = cash > 0 ? round2(cash - total) : 0;
    return { subtotal, discountAmt, taxable, gstAmt, cgst: split.cgst, sgst: split.sgst, total, balance };
  }

  // Intra-state GST: half CGST, half SGST. Odd paisa goes to CGST so sum = gstAmt.
  function gstSplit(gstAmt) {
    const g = Math.max(0, round2(gstAmt));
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
    const totalPaise = Math.round(Math.abs(num(amount)) * 100);
    const rupees = Math.floor(totalPaise / 100), paise = totalPaise % 100;
    let words = rupees === 0 ? 'Zero' : threeDigits(rupees % 1000) +
      (Math.floor(rupees / 1000) % 100 ? ' ' + twoDigits(Math.floor(rupees / 1000) % 100) + ' Thousand' : '') +
      (Math.floor(rupees / 100000) % 100 ? ' ' + twoDigits(Math.floor(rupees / 100000) % 100) + ' Lakh' : '') +
      (Math.floor(rupees / 10000000) ? ' ' + threeDigits(Math.floor(rupees / 10000000)) + ' Crore' : '');
    // Rebuild in Indian order (crore, lakh, thousand, rest)
    const parts = [];
    if (Math.floor(rupees / 10000000)) parts.push(threeDigits(Math.floor(rupees / 10000000)) + ' Crore');
    if (Math.floor(rupees / 100000) % 100) parts.push(twoDigits(Math.floor(rupees / 100000) % 100) + ' Lakh');
    if (Math.floor(rupees / 1000) % 100) parts.push(twoDigits(Math.floor(rupees / 1000) % 100) + ' Thousand');
    if (rupees % 1000) parts.push(threeDigits(rupees % 1000));
    words = parts.length ? parts.join(' ') : 'Zero';
    return words + ' Rupees' + (paise ? ' and ' + twoDigits(paise) + ' Paise' : '') + ' Only';
  }

  // v7 exact gateway amount: paise-accurate string, ₹100 -> "100.00".
  function upiAmount(amount) { return round2(amount).toFixed(2); }
  function upiString(upiId, shopName, amount, billNo) {
    if (!upiId || !(num(amount) > 0) || !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(String(upiId).trim())) return null;
    const p = new URLSearchParams({
      pa: String(upiId).trim(), pn: shopName || 'Shop',
      am: upiAmount(amount), cu: 'INR', tn: 'Bill ' + (billNo || ''),
    });
    return 'upi://pay?' + p.toString();
  }

  // v6 payment gateway (honest static-app version): UPI deep link opens the
  // customer's UPI app (GPay/PhonePe/Paytm) with exact amount. There is NO
  // auto-verification without a server + gateway keys; owner confirms.
  function upiDeepLink(upiId, shopName, amount, billNo) {
    return upiString(upiId, shopName, amount, billNo);
  }
  // Owner-pasted payment link (Razorpay/UPI link): https only, no javascript:.
  function validPaymentLink(link) {
    const v = String(link || '').trim();
    if (!v || v.length > 500) return null;
    try { const u = new URL(v); return u.protocol === 'https:' ? u.href : null; }
    catch (e) { return null; }
  }
  const PAYMENT_STATUSES = ['pending','paid','failed','cancelled'];
  function paymentStatusOf(bill) {
    if (!bill) return 'pending';
    if (bill.status === 'void') return 'cancelled';
    if (PAYMENT_STATUSES.indexOf(bill.paymentStatus) >= 0) return bill.paymentStatus;
    // Old bills: khata = pending (pay later), everything else was confirmed paid.
    if (bill.method === 'credit') return 'pending';
    if (bill.method === 'split' && bill.split && num(bill.split.credit) > 0 &&
        !(num(bill.split.cash) + num(bill.split.upi) + num(bill.split.card) > 0)) return 'pending';
    return 'paid';
  }

  function billNumber(seq, date) {
    const d = date || new Date();
    const ymd = String(d.getFullYear()).slice(2) +
      String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    return 'B' + ymd + '-' + String(Math.max(1, Math.floor(num(seq)) || 1)).padStart(4, '0');
  }

  function parseDate(v) {
    if (v instanceof Date) return isNaN(v) ? null : v;
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
      const a = v.split('-').map(Number);
      const d = new Date(a[0], a[1] - 1, a[2]);
      return d.getFullYear() === a[0] && d.getMonth() === a[1] - 1 && d.getDate() === a[2] ? d : null;
    }
    const d = new Date(v);
    return isNaN(d) ? null : d;
  }
  function sameDay(iso, date) {
    const a = parseDate(iso), b = parseDate(date) || new Date();
    return !!a && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }
  function inRange(iso, fromDate, toDate) {
    const d = parseDate(iso);
    if (!d) return false;
    const t = d.getTime();
    const from = fromDate ? parseDate(fromDate) : null;
    const to = toDate ? parseDate(toDate) : null;
    if (fromDate && !from) return false;
    if (toDate && !to) return false;
    if (from && t < new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime()) return false;
    if (to && t > new Date(to.getFullYear(), to.getMonth(), to.getDate(), 23, 59, 59, 999).getTime()) return false;
    return true;
  }
  function localISODate(d) {
    const x = parseDate(d) || new Date();
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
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
    return round2(p - (Number(bill.discountAmt) || 0) + (Number(bill.deliveryCharge) || 0) + (Number(bill.roundOffAmt) || 0));
  }

  function billPayments(b) {
    if (b && b.split) return { cash: Math.max(0, round2(b.split.cash)), upi: Math.max(0, round2(b.split.upi)),
      credit: Math.max(0, round2(b.split.credit)), card: Math.max(0, round2(b.split.card)) };
    const out = { cash: 0, upi: 0, credit: 0, card: 0 };
    if (b && out.hasOwnProperty(b.method)) out[b.method] = Math.max(0, round2(b.total));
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
    const voidIds = {};
    rows.forEach(function (b) { if (b.status === 'void') voidIds[b.id] = true; });
    const rets = (returns || []).filter(function (r) {
      return inRange(r.createdAt, fromDate, toDate) && !voidIds[r.billId]; });
    const retTotal = round2(rets.reduce(function (s, r) { return s + (Number(r.amount) || 0); }, 0));
    const retBy = { cash: 0, upi: 0, credit: 0, card: 0 };
    rets.forEach(function (r) {
      const m = r.refundMethod === 'khata' ? 'credit' : r.refundMethod;
      if (retBy.hasOwnProperty(m)) retBy[m] = round2(retBy[m] + (Number(r.amount) || 0));
      gst -= Number(r.gstAmt) || 0;
      if (profitKnown) profit -= Number(r.profitAmt) || 0;
      (r.items || []).forEach(function (it) {
        const k = it.name;
        if (byProduct[k]) {
          byProduct[k].qty = round2(byProduct[k].qty - (Number(it.qty) || 0));
          byProduct[k].amount = round2(byProduct[k].amount - lineAmount(it));
        }
      });
    });
    const split = gstSplit(gst);
    return {
      billCount: paid.length,
      voidCount: rows.length - paid.length,
      total: round2(paid.reduce(function (s, b) { return s + (Number(b.total) || 0); }, 0) - retTotal),
      grossTotal: round2(paid.reduce(function (s, b) { return s + (Number(b.total) || 0); }, 0)),
      returnsTotal: retTotal, returnCount: rets.length,
      cash: round2(sumMethod('cash') - retBy.cash), upi: round2(sumMethod('upi') - retBy.upi),
      credit: round2(sumMethod('credit') - retBy.credit), card: round2(sumMethod('card') - retBy.card),
      profit: profitKnown ? round2(profit) : null,
      gst: round2(gst), cgst: split.cgst, sgst: split.sgst,
      topProducts: Object.values(byProduct).filter(function (x) { return x.qty > 0 || x.amount > 0; }).sort(function (a, b) { return b.amount - a.amount; }).slice(0, 5),
    };
  }

  function expenseTotal(expenses, fromDate, toDate, method) {
    return round2((expenses || [])
      .filter(function (e) { return inRange(e.createdAt, fromDate, toDate) &&
        (!method || (e.method || 'cash') === method); })
      .reduce(function (s, e) { return s + (Number(e.amount) || 0); }, 0));
  }

  // Khata (Khatabook flow): baaki ADD (+) increases due, payment received MINUS.
  // Balance = opening baaki + credit bills + manual baaki entries
  //           - payments received - khata returns.  >0 due, <0 advance.
  function khataBalance(customerId, bills, payments, returns, extras) {
    const ex = extras || {};
    const opening = round2(ex.openingBalance);
    const manual = (ex.adjustments || []).filter(function (a) { return a.customerId === customerId; })
      .reduce(function (sum, a) { return sum + Math.max(0, num(a.amount)); }, 0);
    const billCredit = (bills || []).filter(function (b) {
      return b.customerId === customerId && b.status !== 'void';
    }).reduce(function (sum, b) { return sum + billPayments(b).credit; }, 0);
    let paid = (payments || []).filter(function (x) { return x.customerId === customerId; })
      .reduce(function (sum, x) { return sum + Math.max(0, num(x.amount)); }, 0);
    const retAdj = (returns || []).filter(function (r) {
      return r.customerId === customerId && r.refundMethod === 'khata';
    }).reduce(function (sum, r) { return sum + Math.max(0, num(r.amount)); }, 0);
    paid += retAdj;
    const given = round2(opening + manual + billCredit);
    const bal = round2(given - paid);
    return { openingBalance: opening, manualBaaki: round2(manual), billCredit: round2(billCredit),
      creditGiven: given, collected: round2(paid), balance: bal,
      due: Math.max(0, bal), advance: Math.max(0, round2(-bal)) };
  }
  // Live preview for the two big khata actions.
  function khataPreview(balance, type, amount) {
    const amt = Math.max(0, round2(amount));
    const before = round2(balance);
    const after = type === 'baaki' ? round2(before + amt) : round2(before - amt);
    return { before: before, amount: amt, after: after,
      beforeState: balanceState(before), afterState: balanceState(after),
      settles: type === 'payment' && before > 0 ? Math.min(amt, before) : 0,
      advancePart: type === 'payment' ? Math.max(0, round2(amt - Math.max(0, before))) : 0 };
  }

  function customerLedger(customerId, bills, payments, returns, extras) {
    const ex = extras || {};
    const rows = [];
    if (round2(ex.openingBalance) !== 0) {
      rows.push({ id: 'opening-' + customerId, at: ex.openingAt || '1970-01-01T00:00:00.000Z',
        type: 'credit', kind: 'opening', editable: false, label: 'Opening balance',
        amount: Math.abs(round2(ex.openingBalance)), signed: round2(ex.openingBalance) });
    }
    (ex.adjustments || []).forEach(function (a) {
      if (a.customerId === customerId) rows.push({ id: a.id, at: a.createdAt, type: 'credit',
        kind: 'baaki', editable: true, label: 'Credit added' + (a.note ? ' — ' + a.note : ''),
        amount: round2(a.amount), note: a.note || '' });
    });
    (bills || []).forEach(function (b) {
      if (b.customerId === customerId && b.status !== 'void' && billPayments(b).credit > 0) {
        rows.push({ id: b.id, at: b.createdAt, type: 'credit', kind: 'bill', editable: false,
          label: 'Bill ' + b.billNo, amount: billPayments(b).credit });
      }
    });
    (payments || []).forEach(function (x) {
      if (x.customerId === customerId) rows.push({ id: x.id, at: x.createdAt, type: 'payment',
        kind: 'payment', editable: true, method: x.method || 'cash',
        label: 'Payment received (' + (x.method || 'cash') + ')' + (x.note ? ' — ' + x.note : ''),
        amount: round2(x.amount), note: x.note || '' });
    });
    (returns || []).forEach(function (r) {
      if (r.customerId === customerId && r.refundMethod === 'khata') {
        rows.push({ id: r.id, at: r.createdAt, type: 'payment', kind: 'return', editable: false,
          label: 'Return ' + (r.billNo || ''), amount: round2(r.amount) });
      }
    });
    rows.sort(function (a, b) { return new Date(a.at) - new Date(b.at); });
    let run = 0;
    rows.forEach(function (r) {
      run = round2(run + (r.signed != null ? r.signed : r.type === 'credit' ? r.amount : -r.amount));
      r.balanceAfter = run;
    });
    return rows;
  }

  // Day close / Z report for one date. Cash-in-hand counts CASH only:
  // opening + cash sales (net cash returns) + cash khata collected
  // - cash expenses - cash supplier paid. UPI/card never touch the drawer.
  function dayClose(bills, payments, expenses, date, returns, extras) {
    const d = parseDate(date) || new Date();
    const rep = report(bills, d, d, returns);
    const ex = extras || {};
    const dayPays = (payments || []).filter(function (x) { return sameDay(x.createdAt, d); });
    const collected = round2(dayPays.reduce(function (sum, x) { return sum + Math.max(0, num(x.amount)); }, 0));
    const collectedCash = round2(dayPays.filter(function (x) { return (x.method || 'cash') === 'cash'; })
      .reduce(function (sum, x) { return sum + Math.max(0, num(x.amount)); }, 0));
    const billKhataGross = round2((bills || []).filter(function (b) {
      return b.status !== 'void' && sameDay(b.createdAt, d);
    }).reduce(function (sum, b) { return sum + billPayments(b).credit; }, 0));
    const manualBaakiToday = round2((ex.khataAdjustments || [])
      .filter(function (a) { return sameDay(a.createdAt, d); })
      .reduce(function (sum, a) { return sum + Math.max(0, num(a.amount)); }, 0));
    const exp = expenseTotal(expenses, d, d);
    const expCash = expenseTotal(expenses, d, d, 'cash');
    function paidSum(rows, cashOnly) {
      return round2((rows || []).filter(function (x) {
        return sameDay(x.createdAt, d) && (!cashOnly || (x.method || 'cash') === 'cash');
      }).reduce(function (sum, x) { return sum + Math.max(0, num(x.amount)); }, 0));
    }
    function purchasePaidSum(cashOnly) {
      return round2((ex.purchases || []).filter(function (x) {
        return sameDay(x.createdAt, d) && (!cashOnly || (x.paidMethod || 'cash') === 'cash');
      }).reduce(function (sum, x) { return sum + Math.max(0, num(x.paid)); }, 0));
    }
    const supplierPaidToday = round2(paidSum(ex.supplierPayments, false) + purchasePaidSum(false));
    const supplierPaidCash = round2(paidSum(ex.supplierPayments, true) + purchasePaidSum(true));
    const openingCash = Math.max(0, num(ex.openingCash));
    return {
      date: d, billCount: rep.billCount, voidCount: rep.voidCount,
      totalSales: rep.total, cash: rep.cash, upi: rep.upi,
      creditGiven: round2(billKhataGross + manualBaakiToday),
      billKhataGiven: billKhataGross, manualBaakiGiven: manualBaakiToday,
      creditCollected: collected, collectedCash: collectedCash,
      expenses: exp, expensesCash: expCash, profit: rep.profit,
      netProfit: rep.profit != null ? round2(rep.profit - exp) : null,
      returnsTotal: rep.returnsTotal, supplierPaid: supplierPaidToday,
      supplierPaidCash: supplierPaidCash,
      openingCash: openingCash, card: rep.card || 0,
      cashInHand: round2(openingCash + rep.cash + collectedCash - expCash - supplierPaidCash),
      gst: rep.gst, cgst: rep.cgst, sgst: rep.sgst,
    };
  }

  function last7Days(bills, today, returns) {
    const out = [];
    const base = today ? new Date(today) : new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - i);
      const r = report(bills, d, d, returns);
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
      if (p.stock == null || p.stock === '') return p;
      return Object.assign({}, p, { stock: Math.max(0, round2(num(p.stock) + num(delta))) });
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
    if (!isFinite(Number(p.price)) || Number(p.price) < 0) return 'Price must be 0 or more';
    if (p.costPrice != null && p.costPrice !== '' && !(Number(p.costPrice) >= 0)) return 'Purchase price must be 0 or more';
    if (p.stock !== null && p.stock !== '' && p.stock !== undefined && !(Number(p.stock) >= 0)) return 'Stock must be 0 or more';
    if (p.offerPrice != null && p.offerPrice !== '' &&
        (!(Number(p.offerPrice) >= 0) || Number(p.offerPrice) >= Number(p.price))) return 'Offer price must be less than selling price';
    if ((Number(p.buyX) || 0) < 0 || (Number(p.getY) || 0) < 0) return 'Buy/Get qty negative vara koodadhu';
    if (((Number(p.buyX) || 0) > 0) !== ((Number(p.getY) || 0) > 0)) return 'Buy X + Get Y rendu-me podunga';
    if (p.lowStockAt != null && p.lowStockAt !== '' && !(Number(p.lowStockAt) >= 0)) return 'Low stock alert 0 or more';
    if (p.unit && UNITS.indexOf(p.unit) < 0) return 'Unit is not valid';
    if (p.expiryDate && !parseDate(p.expiryDate)) return 'Expiry date is not valid';
    return null;
  }

  function applyStock(products, items) {
    return products.map(function (p) {
      const qty = (items || []).filter(function (it) { return it.id === p.id; })
        .reduce(function (s, it) { return s + Math.max(0, num(it.qty)); }, 0);
      if (!qty || p.stock === null || p.stock === undefined || p.stock === '') return p;
      return Object.assign({}, p, { stock: Math.max(0, round2(num(p.stock) - qty)) });
    });
  }

  // ---- State sanitising: corrupt/partial/imported data must never crash the app ----
  function str(v, fallback) { return v == null ? (fallback || '') : String(v); }
  function nonNeg(v, fallback) { const n = Number(v); return isFinite(n) && n >= 0 ? round2(n) : (fallback || 0); }
  function optNonNeg(v) {
    if (v == null || v === '') return null;
    const n = Number(v); return isFinite(n) && n >= 0 ? round2(n) : null;
  }
  function isoOrNow(v) { const d = parseDate(v); return d ? d.toISOString() : new Date().toISOString(); }
  function cleanItems(items) {
    if (!Array.isArray(items)) return [];
    return items.filter(function (i) { return i && typeof i === 'object' && num(i.qty) > 0; })
      .map(function (i) {
        return { id: str(i.id), name: str(i.name, 'Item'), price: nonNeg(i.price),
          costPrice: optNonNeg(i.costPrice), qty: round2(i.qty),
          unit: UNITS.indexOf(i.unit) >= 0 ? i.unit : 'pc',
          offerPrice: optNonNeg(i.offerPrice),
          buyX: Math.max(0, Math.floor(num(i.buyX))), getY: Math.max(0, Math.floor(num(i.getY))),
          purchasePrice: optNonNeg(i.purchasePrice),
          image: /^(img\/[a-z0-9-]+\.jpg|data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+)$/.test(str(i.image)) ? str(i.image) : knownProductImage(i.name) };
      });
  }
  function dedupeIds(rows, prefix) {
    const seen = {};
    rows.forEach(function (r, i) {
      if (!r.id || seen[r.id]) r.id = prefix + '-fix-' + (i + 1) + '-' + Math.random().toString(36).slice(2, 6);
      seen[r.id] = true;
    });
    return rows;
  }
  function seqAfter(rows, key, current) {
    let max = Math.max(1, Math.floor(num(current)) || 1);
    (rows || []).forEach(function (r) {
      const m = String(r[key] || '').match(/-(\d+)$/);
      if (m) max = Math.max(max, parseInt(m[1], 10) + 1);
    });
    return max;
  }
  function validateBackup(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return 'Backup file is not valid';
    const keys = ['settings','products','bills','customers','payments','expenses'];
    const present = keys.filter(function (k) { return k in data; });
    if (present.length < keys.length) return 'Backup is incomplete. Import stopped; your data is safe.';
    if ('products' in data && !Array.isArray(data.products)) return 'Backup products are not valid';
    if ('bills' in data && !Array.isArray(data.bills)) return 'Backup bills are not valid';
    if ('settings' in data && (typeof data.settings !== 'object' || !data.settings)) return 'Backup settings are not valid';
    return null;
  }

  // v1..v5.0 state -> v6.0: keep data, sanitise every field, add new fields.
  function migrate(state) {
    const s = state && typeof state === 'object' && !Array.isArray(state) ? state : {};
    const settings = Object.assign({}, DEFAULT_SETTINGS,
      s.settings && typeof s.settings === 'object' ? s.settings : {});
    settings.shopName = str(settings.shopName, 'Sample Kadai').trim() || 'Sample Kadai';
    ['phone','address','upiId','gstin','footer','pin','shopType','lastBackupAt','paymentLink'].forEach(function (k) {
      settings[k] = str(settings[k]); });
    settings.gstPercent = clamp(settings.gstPercent, 0, 100);
    settings.gstEnabled = !!settings.gstEnabled;
    settings.lang = settings.lang === 'ta' ? 'ta' : 'en';
    settings.printWidth = settings.printWidth === '58' ? '58' : '80';
    settings.darkMode = !!settings.darkMode; settings.bigFont = !!settings.bigFont;
    settings.easyMode = !!settings.easyMode; settings.langChosen = !!settings.langChosen;
    settings.soundbox = settings.soundbox !== false; settings.cashSound = !!settings.cashSound;
    settings.roundOff = !!settings.roundOff;
    settings.loyaltyPer100 = nonNeg(settings.loyaltyPer100);
    settings.loyaltyPointValue = nonNeg(settings.loyaltyPointValue);
    settings.deliveryCharge = nonNeg(settings.deliveryCharge);
    settings.openingCash = nonNeg(settings.openingCash);
    settings.tableCount = Math.max(1, Math.min(50, Math.floor(num(settings.tableCount)) || 8));
    settings.staffEnabled = !!settings.staffEnabled && !!settings.pin;
    settings.paymentLink = validPaymentLink(settings.paymentLink) || '';

    const rawProducts = Array.isArray(s.products) ? s.products : SEED_PRODUCTS;
    const products = dedupeIds(rawProducts
      .filter(function (x) { return x && typeof x === 'object' && str(x.name).trim(); })
      .map(function (x) {
        return { id: str(x.id), name: str(x.name).trim(), price: nonNeg(x.price),
          costPrice: optNonNeg(x.costPrice), category: str(x.category, 'Other') || 'Other',
          stock: optNonNeg(x.stock), lowStockAt: x.lowStockAt == null ? 5 : nonNeg(x.lowStockAt),
          code: str(x.code), sample: !!x.sample,
          unit: UNITS.indexOf(x.unit) >= 0 ? x.unit : 'pc',
          offerPrice: optNonNeg(x.offerPrice),
          buyX: Math.max(0, Math.floor(num(x.buyX))), getY: Math.max(0, Math.floor(num(x.getY))),
          expiryDate: parseDate(x.expiryDate) ? str(x.expiryDate) : '', batch: str(x.batch),
          favourite: !!x.favourite, comboItems: str(x.comboItems), hsn: str(x.hsn),
          // v3.2 backfill: pre-v3.1 saved products have no image field;
          // assign the shipped photo by exact sample product name.
          image: /^(img\/[a-z0-9-]+\.jpg|data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+)$/.test(str(x.image)) ? str(x.image) : knownProductImage(x.name) };
      }), 'p');

    const bills = dedupeIds((Array.isArray(s.bills) ? s.bills : [])
      .filter(function (b) { return b && typeof b === 'object'; })
      .map(function (b) {
        const method = ['cash','upi','credit','split','card'].indexOf(b.method) >= 0 ? b.method : 'cash';
        return { id: str(b.id), billNo: str(b.billNo, 'B-OLD'), items: cleanItems(b.items),
          subtotal: nonNeg(b.subtotal), discountAmt: nonNeg(b.discountAmt), taxable: nonNeg(b.taxable),
          gstPercent: clamp(b.gstPercent, 0, 100), gstAmt: nonNeg(b.gstAmt),
          cgst: nonNeg(b.cgst), sgst: nonNeg(b.sgst), total: nonNeg(b.total),
          method: method,
          split: method === 'split' && b.split ? { cash: nonNeg(b.split.cash), upi: nonNeg(b.split.upi),
            credit: nonNeg(b.split.credit), card: nonNeg(b.split.card) } : null,
          status: b.status === 'void' ? 'void' : 'paid',
          paymentStatus: PAYMENT_STATUSES.indexOf(b.paymentStatus) >= 0 ? b.paymentStatus : (b.status === 'void' ? 'cancelled' : (method === 'credit' ? 'pending' : 'paid')),
          paymentRef: str(b.paymentRef),
          ...(method === 'split' && b.split ? { total: round2(nonNeg(b.split.cash) + nonNeg(b.split.upi) + nonNeg(b.split.credit) + nonNeg(b.split.card)) } : {}),
          cashier: str(b.cashier, 'Owner'), tableNo: b.tableNo == null ? null : Math.floor(num(b.tableNo)) || null,
          orderType: str(b.orderType), deliveryCharge: nonNeg(b.deliveryCharge), roundOffAmt: round2(b.roundOffAmt),
          loyaltyDiscount: nonNeg(b.loyaltyDiscount),
          loyaltyPointsUsed: Math.max(0, Math.floor(num(b.loyaltyPointsUsed))),
          loyaltyPointsEarned: Math.max(0, Math.floor(num(b.loyaltyPointsEarned))),
          loyaltyBalance: Math.max(0, Math.floor(num(b.loyaltyBalance))),
          customerId: b.customerId ? str(b.customerId) : null,
          customerName: str(b.customerName), customerPhone: str(b.customerPhone),
          customerGstin: str(b.customerGstin),
          cashReceived: nonNeg(b.cashReceived), balance: round2(b.balance),
          createdAt: isoOrNow(b.createdAt) };
      }), 'bill');

    const customers = dedupeIds((Array.isArray(s.customers) ? s.customers : [])
      .filter(function (c) { return c && typeof c === 'object' && str(c.name).trim(); })
      .map(function (c) {
        return { id: str(c.id), name: str(c.name).trim(), phone: str(c.phone),
          gstin: str(c.gstin), address: str(c.address), dueDate: parseDate(c.dueDate) ? str(c.dueDate) : '',
          points: Math.max(0, Math.floor(num(c.points))), openingBalance: round2(c.openingBalance),
          createdAt: isoOrNow(c.createdAt) };
      }), 'cust');
    const payments = dedupeIds((Array.isArray(s.payments) ? s.payments : [])
      .filter(function (x) { return x && typeof x === 'object' && num(x.amount) > 0; })
      .map(function (x) { return { id: str(x.id), customerId: str(x.customerId),
        amount: nonNeg(x.amount), method: ['cash','upi','card'].indexOf(x.method) >= 0 ? x.method : 'cash',
        note: str(x.note), createdAt: isoOrNow(x.createdAt) }; }), 'pay');
    const expenses = dedupeIds((Array.isArray(s.expenses) ? s.expenses : [])
      .filter(function (x) { return x && typeof x === 'object' && num(x.amount) > 0; })
      .map(function (x) { return { id: str(x.id), category: str(x.category, 'Other'),
        amount: nonNeg(x.amount), note: str(x.note),
        method: ['cash','upi','card'].indexOf(x.method) >= 0 ? x.method : 'cash',
        createdAt: isoOrNow(x.createdAt) }; }), 'exp');
    const heldBills = (Array.isArray(s.heldBills) ? s.heldBills : [])
      .filter(function (h) { return h && typeof h === 'object' && cleanItems(h.items).length; })
      .map(function (h) { return { items: cleanItems(h.items), total: nonNeg(h.total),
        discountValue: nonNeg(h.discountValue),
        discountType: h.discountType === 'percent' ? 'percent' : 'amount',
        loyaltyUse: Math.max(0, Math.floor(num(h.loyaltyUse))),
        gstEnabled: !!h.gstEnabled, tableNo: h.tableNo == null ? null : Math.floor(num(h.tableNo)) || null,
        customerId: h.customerId ? str(h.customerId) : null, deliveryCharge: nonNeg(h.deliveryCharge), orderType: str(h.orderType), heldAt: isoOrNow(h.heldAt) }; });
    const suppliers = dedupeIds((Array.isArray(s.suppliers) ? s.suppliers : [])
      .filter(function (x) { return x && typeof x === 'object' && str(x.name).trim(); })
      .map(function (x) { return { id: str(x.id), name: str(x.name).trim(), phone: str(x.phone),
        gstin: str(x.gstin), address: str(x.address), openingBalance: round2(x.openingBalance),
        createdAt: isoOrNow(x.createdAt) }; }), 'sup');
    const purchases = dedupeIds((Array.isArray(s.purchases) ? s.purchases : [])
      .filter(function (x) { return x && typeof x === 'object'; })
      .map(function (x) { return { id: str(x.id), purchaseNo: str(x.purchaseNo, 'PUR-OLD'),
        supplierId: str(x.supplierId), supplierName: str(x.supplierName),
        items: cleanItems(x.items), total: nonNeg(x.total),
        paid: Math.min(nonNeg(x.paid), nonNeg(x.total)),
        paidMethod: ['cash','upi','card'].indexOf(x.paidMethod) >= 0 ? x.paidMethod : 'cash', note: str(x.note),
        createdAt: isoOrNow(x.createdAt) }; }), 'pur');
    const supplierPayments = dedupeIds((Array.isArray(s.supplierPayments) ? s.supplierPayments : [])
      .filter(function (x) { return x && typeof x === 'object' && num(x.amount) > 0; })
      .map(function (x) { return { id: str(x.id), supplierId: str(x.supplierId),
        amount: nonNeg(x.amount), method: ['cash','upi','card'].indexOf(x.method) >= 0 ? x.method : 'cash',
        createdAt: isoOrNow(x.createdAt) }; }), 'suppay');
    const returns = dedupeIds((Array.isArray(s.returns) ? s.returns : [])
      .filter(function (x) { return x && typeof x === 'object'; })
      .map(function (x) { return { id: str(x.id), billId: str(x.billId), billNo: str(x.billNo),
        items: cleanItems(x.items), amount: nonNeg(x.amount), gstAmt: nonNeg(x.gstAmt),
        profitAmt: round2(x.profitAmt),
        refundMethod: ['cash','upi','khata','card'].indexOf(x.refundMethod) >= 0 ? x.refundMethod : 'cash',
        reason: str(x.reason), customerId: x.customerId ? str(x.customerId) : null,
        customerName: str(x.customerName), cashier: str(x.cashier, 'Owner'),
        createdAt: isoOrNow(x.createdAt) }; }), 'ret');
    const estimates = dedupeIds((Array.isArray(s.estimates) ? s.estimates : [])
      .filter(function (x) { return x && typeof x === 'object'; })
      .map(function (x) { return { id: str(x.id), estimateNo: str(x.estimateNo, 'EST-OLD'),
        items: cleanItems(x.items), subtotal: nonNeg(x.subtotal), discountAmt: nonNeg(x.discountAmt),
        discountValue: nonNeg(x.discountValue), discountType: x.discountType === 'percent' ? 'percent' : 'amount',
        loyaltyUse: Math.max(0, Math.floor(num(x.loyaltyUse))), gstEnabled: !!x.gstEnabled,
        gstAmt: nonNeg(x.gstAmt), cgst: nonNeg(x.cgst), sgst: nonNeg(x.sgst), total: nonNeg(x.total),
        customerId: x.customerId ? str(x.customerId) : null, customerName: str(x.customerName),
        validTill: parseDate(x.validTill) ? str(x.validTill) : '', note: str(x.note),
        converted: !!x.converted, deliveryCharge: nonNeg(x.deliveryCharge), orderType: str(x.orderType), createdAt: isoOrNow(x.createdAt) }; }), 'est');
    const staff = dedupeIds((Array.isArray(s.staff) ? s.staff : [])
      .filter(function (x) { return x && typeof x === 'object' && str(x.name).trim() && str(x.pin); })
      .map(function (x) { return { id: str(x.id), name: str(x.name).trim(),
        pin: str(x.pin), role: 'cashier' }; }), 'staff');
    const audit = (Array.isArray(s.audit) ? s.audit : [])
      .filter(function (x) { return x && typeof x === 'object'; }).slice(-500)
      .map(function (x) { return { id: str(x.id), action: str(x.action), detail: str(x.detail),
        who: str(x.who, 'Owner'), createdAt: isoOrNow(x.createdAt) }; });
    const tableOrders = {};
    if (s.tableOrders && typeof s.tableOrders === 'object' && !Array.isArray(s.tableOrders)) {
      Object.keys(s.tableOrders).forEach(function (k) {
        const n = Math.floor(num(k));
        const items = cleanItems(s.tableOrders[k]);
        if (n >= 1 && n <= 50 && items.length) tableOrders[n] = items;
      });
    }
    function cleanAdjustments(rows, idKey, prefix) {
      return dedupeIds((Array.isArray(rows) ? rows : [])
        .filter(function (x) { return x && typeof x === 'object' && num(x.amount) > 0; })
        .map(function (x) { const o = { id: str(x.id), amount: nonNeg(x.amount),
          note: str(x.note), createdAt: isoOrNow(x.createdAt) };
          o[idKey] = str(x[idKey]); return o; }), prefix);
    }
    const khataAdjustments = cleanAdjustments(s.khataAdjustments, 'customerId', 'kadj');
    const supplierAdjustments = cleanAdjustments(s.supplierAdjustments, 'supplierId', 'sadj');
    settings.billSeq = seqAfter(bills, 'billNo', settings.billSeq);
    settings.estimateSeq = seqAfter(estimates, 'estimateNo', settings.estimateSeq);
    const purMax = purchases.reduce(function (m, x) {
      const mm = String(x.purchaseNo || '').match(/(\d+)$/);
      return mm ? Math.max(m, parseInt(mm[1], 10) + 1) : m; }, 1);
    settings.purchaseSeq = Math.max(Math.floor(num(settings.purchaseSeq)) || 1, purMax);

    return { version: VERSION, settings: settings, products: products, bills: bills,
      customers: customers, payments: payments, expenses: expenses, heldBills: heldBills,
      suppliers: suppliers, purchases: purchases, supplierPayments: supplierPayments,
      returns: returns, estimates: estimates, staff: staff, audit: audit, tableOrders: tableOrders,
      khataAdjustments: khataAdjustments, supplierAdjustments: supplierAdjustments };
  }

  /* ---------- v3: split, purchase, returns, estimates, loyalty ---------- */
  function validateSplit(total, split) {
    const sp = { cash: round2(split && split.cash), upi: round2(split && split.upi),
      credit: round2(split && split.credit), card: round2(split && split.card) };
    if (sp.cash < 0 || sp.upi < 0 || sp.credit < 0 || sp.card < 0) return { ok: false, error: 'Amount cannot be negative', split: sp };
    const sum = round2(sp.cash + sp.upi + sp.credit + sp.card);
    if (Math.abs(sum - round2(total)) > 0.009) {
      return { ok: false, error: 'Split total ' + sum + ' does not match bill total ' + round2(total), split: sp, sum: sum };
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
      if (p.stock !== null && p.stock !== undefined && p.stock !== '') out.stock = round2(Number(p.stock) + qty);
      if (last.purchasePrice != null && last.purchasePrice !== '') out.costPrice = Number(last.purchasePrice);
      if (last.expiryDate) out.expiryDate = last.expiryDate;
      if (last.batch) out.batch = last.batch;
      return out;
    });
  }
  function supplierBalance(supplierId, purchases, supplierPayments, extras) {
    const ex = extras || {};
    const opening = round2(ex.openingBalance);
    const manual = (ex.adjustments || []).filter(function (a) { return a.supplierId === supplierId; })
      .reduce(function (sum, a) { return sum + Math.max(0, num(a.amount)); }, 0);
    const total = (purchases || []).filter(function (x) { return x.supplierId === supplierId; })
      .reduce(function (sum, x) { return sum + Math.max(0, num(x.total)); }, 0);
    const paidAtPurchase = (purchases || []).filter(function (x) { return x.supplierId === supplierId; })
      .reduce(function (sum, x) { return sum + Math.max(0, num(x.paid)); }, 0);
    const paidLater = (supplierPayments || []).filter(function (x) { return x.supplierId === supplierId; })
      .reduce(function (sum, x) { return sum + Math.max(0, num(x.amount)); }, 0);
    const bal = round2(opening + manual + total - paidAtPurchase - paidLater);
    return { openingBalance: opening, manualBaaki: round2(manual),
      purchased: round2(opening + manual + total), purchaseTotal: round2(total),
      paid: round2(paidAtPurchase + paidLater),
      balance: bal, due: Math.max(0, bal), advance: Math.max(0, round2(-bal)) };
  }
  function supplierLedger(supplierId, purchases, supplierPayments, extras) {
    const ex = extras || {};
    const rows = [];
    if (round2(ex.openingBalance) !== 0) rows.push({ id: 'opening-' + supplierId,
      at: ex.openingAt || '1970-01-01T00:00:00.000Z', type: round2(ex.openingBalance) < 0 ? 'payment' : 'credit', kind: 'opening',
      editable: false, label: round2(ex.openingBalance) < 0 ? 'Opening advance' : 'Opening balance', amount: Math.abs(round2(ex.openingBalance)),
      signed: round2(ex.openingBalance) });
    (ex.adjustments || []).forEach(function (a) {
      if (a.supplierId === supplierId) rows.push({ id: a.id, at: a.createdAt, type: 'credit',
        kind: 'baaki', editable: true, label: 'Purchase credit added' + (a.note ? ' — ' + a.note : ''),
        amount: round2(a.amount), note: a.note || '' });
    });
    (purchases || []).forEach(function (x) {
      if (x.supplierId !== supplierId) return;
      rows.push({ id: x.id, at: x.createdAt, type: 'credit', kind: 'purchase', editable: false,
        label: 'Purchase ' + (x.purchaseNo || ''), amount: round2(x.total) });
      if (num(x.paid) > 0) rows.push({ id: x.id + '-paid', at: x.createdAt, type: 'payment',
        kind: 'purchase-paid', editable: false, method: x.paidMethod || 'cash',
        label: 'Paid at purchase (' + (x.paidMethod || 'cash') + ')', amount: round2(x.paid) });
    });
    (supplierPayments || []).forEach(function (x) {
      if (x.supplierId === supplierId) rows.push({ id: x.id, at: x.createdAt, type: 'payment',
        kind: 'payment', editable: true, method: x.method || 'cash',
        label: 'Payment paid (' + (x.method || 'cash') + ')' + (x.note ? ' — ' + x.note : ''),
        amount: round2(x.amount), note: x.note || '' });
    });
    rows.sort(function (a, b) { return new Date(a.at) - new Date(b.at); });
    let run = 0;
    rows.forEach(function (r) {
      run = round2(run + (r.signed != null ? r.signed : r.type === 'credit' ? r.amount : -r.amount));
      r.balanceAfter = run;
    });
    return rows;
  }

  // Return amount: item value scaled by bill discount+GST ratio so refund matches paid.
  function calcReturn(bill, returnItems, priorReturns) {
    const items = (returnItems || []).filter(function (it) { return Number(it.qty) > 0; });
    // Paid-average unit price: buy-X-get-Y free qty already spread over bill qty,
    // so returning piece by piece can never refund more than was paid.
    const itemValue = round2(items.reduce(function (s, it) {
      const src = bill && (bill.items || []).filter(function (x) { return x.id === it.id; })[0];
      const unitPaid = src && num(src.qty) > 0 ? lineAmount(src) / num(src.qty) : null;
      return s + (unitPaid != null ? unitPaid * num(it.qty) : lineAmount(it));
    }, 0));
    const goodsTotal = bill ? Math.max(0, num(bill.total) - num(bill.deliveryCharge) - num(bill.roundOffAmt)) : 0;
    const ratio = bill && Number(bill.subtotal) > 0 ? goodsTotal / Number(bill.subtotal) : 1;
    const prior = round2((priorReturns || []).filter(function (r) { return bill && r.billId === bill.id; })
      .reduce(function (s, r) { return s + Math.max(0, num(r.amount)); }, 0));
    const cap = Math.max(0, round2((bill ? goodsTotal : itemValue) - prior));
    const amount = Math.min(round2(itemValue * ratio), cap);
    const gstRatio = goodsTotal > 0 ? (Number(bill.gstAmt) || 0) / goodsTotal : 0;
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
      const qty = (items || []).filter(function (it) { return it.id === p.id; })
        .reduce(function (s, it) { return s + Math.max(0, num(it.qty)); }, 0);
      if (!qty || p.stock === null || p.stock === undefined || p.stock === '') return p;
      return Object.assign({}, p, { stock: round2(num(p.stock) + qty) });
    });
  }

  function estimateNumber(seq, date) {
    const d = date || new Date();
    return 'EST' + String(d.getFullYear()).slice(2) +
      String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') +
      '-' + String(Math.max(1, Math.floor(num(seq)) || 1)).padStart(4, '0');
  }
  function estimateToCart(estimate) {
    const out = [];
    ((estimate && estimate.items) || []).forEach(function (i) {
      if (!i || !(num(i.qty) > 0)) return;
      const hit = out.filter(function (x) { return x.id === i.id; })[0];
      if (hit) { hit.qty = round2(hit.qty + num(i.qty)); return; }
      out.push({ id: i.id, name: String(i.name || ''), price: Math.max(0, num(i.price)),
        costPrice: i.costPrice != null && i.costPrice !== '' ? Math.max(0, num(i.costPrice)) : null,
        qty: round2(i.qty), unit: UNITS.indexOf(i.unit) >= 0 ? i.unit : 'pc',
        offerPrice: i.offerPrice != null ? i.offerPrice : null,
        buyX: Math.max(0, Math.floor(num(i.buyX))), getY: Math.max(0, Math.floor(num(i.getY))),
        image: i.image || knownProductImage(i.name) });
    });
    return out;
  }
  function returnedQty(billId, itemId, returns) {
    return round2((returns || []).filter(function (r) { return r.billId === billId; })
      .reduce(function (s, r) {
        return s + (r.items || []).filter(function (i) { return i.id === itemId; })
          .reduce(function (a, i) { return a + Math.max(0, num(i.qty)); }, 0);
      }, 0));
  }
  function remainingReturnQty(bill, item, returns) {
    return Math.max(0, round2(num(item && item.qty) - returnedQty(bill && bill.id, item && item.id, returns)));
  }

  function pointsEarned(total, per100) {
    return Math.floor(Math.max(0, num(total)) / 100 * Math.max(0, num(per100)));
  }
  function loyaltyRedeem(pointsBalance, pointsToUse, pointValue, billTotal) {
    const use = Math.max(0, Math.min(Math.floor(Number(pointsToUse) || 0), Math.floor(Number(pointsBalance) || 0)));
    const value = Math.min(round2(use * Math.max(0, num(pointValue))), Math.max(0, round2(billTotal)));
    const usedPoints = num(pointValue) > 0 ? Math.floor(value / num(pointValue) + 1e-9) : 0;
    const finalPoints = Math.min(use, usedPoints);
    return { pointsUsed: finalPoints, discount: round2(finalPoints * Math.max(0, num(pointValue))) };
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
    if (role === 'cashier') return ['billing','khata','products','history','tables','estimates',
      'addProduct','addCustomer','khataPayment'].indexOf(feature) >= 0;
    return false;
  }

  function auditEntry(action, detail, who, at) {
    return { id: 'aud-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      action: action, detail: detail || '', who: who || 'Owner',
      createdAt: (at || new Date()).toISOString ? (at || new Date()).toISOString() : at };
  }

  function formatINR(n) {
    return '₹' + num(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }

  /* ---------- CSV ---------- */
  function csvCell(v) {
    if (typeof v === 'number') return String(v);
    let s = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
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
    const fb = function (n) { return hasHeader ? -1 : n; };
    const c = { name: idx(['name','product'], 0), price: idx(['price','selling price','mrp'], 1),
      cost: idx(['costprice','cost','purchase price','purchase'], fb(2)),
      cat: idx(['category'], fb(3)), stock: idx(['stock','qty'], fb(4)), unit: idx(['unit'], fb(5)),
      code: idx(['code','barcode'], fb(6)), offer: idx(['offerprice','offer'], fb(7)),
      expiry: idx(['expirydate','expiry'], fb(8)), batch: idx(['batch'], fb(9)) };
    const products = [], errors = [];
    rows.slice(hasHeader ? 1 : 0).forEach(function (r, i) {
      const name = String(r[c.name] || '').trim();
      const price = Number(r[c.price]);
      if (!name || !(price >= 0)) { errors.push('Row ' + (i + (hasHeader ? 2 : 1)) + ' skip'); return; }
      const num = function (v) { return v === '' || v == null ? null : Number(v); };
      const costV = num(r[c.cost]), stockV = num(r[c.stock]), offerV = num(r[c.offer]);
      if ((costV != null && !(costV >= 0)) || (stockV != null && !(stockV >= 0)) ||
          (offerV != null && !(offerV >= 0 && offerV < price))) {
        errors.push('Row ' + (i + (hasHeader ? 2 : 1)) + ' skip'); return; }
      products.push({ name: name, price: price, costPrice: costV,
        category: String(r[c.cat] || 'Other').trim() || 'Other', stock: stockV,
        unit: c.unit >= 0 && UNITS.indexOf(String(r[c.unit] || 'pc').trim()) >= 0 ? String(r[c.unit]).trim() : 'pc',
        code: String(r[c.code] || '').trim(), offerPrice: offerV,
        expiryDate: c.expiry >= 0 && parseDate(String(r[c.expiry] || '').trim()) ? String(r[c.expiry]).trim() : '', batch: c.batch >= 0 ? String(r[c.batch] || '').trim() : '',
        lowStockAt: 5, buyX: 0, getY: 0, favourite: false, comboItems: '', image: knownProductImage(name) });
    });
    return { products: products, errors: errors };
  }
  function salesToCSV(bills, returns) {
    const rows = (bills || []).filter(function (b) { return b.status !== 'void'; }).map(function (b) {
      const pay = billPayments(b);
      return [b.billNo, new Date(b.createdAt).toLocaleString('en-IN'), b.customerName || 'Walk-in',
        b.customerPhone || '', b.items ? b.items.length : 0, b.subtotal, b.discountAmt || 0,
        b.cgst || 0, b.sgst || 0, b.total, pay.cash, pay.upi, pay.credit,
        pay.card, b.method || '', b.status || '', b.cashier || ''];
    });
    (returns || []).forEach(function (r) {
      rows.push(['RETURN ' + (r.billNo || ''), new Date(r.createdAt).toLocaleString('en-IN'),
        r.customerName || '', '', r.items ? r.items.length : 0, '', '', '', '', -Number(r.amount || 0),
        r.refundMethod === 'cash' ? -Number(r.amount || 0) : 0,
        r.refundMethod === 'upi' ? -Number(r.amount || 0) : 0,
        r.refundMethod === 'khata' ? -Number(r.amount || 0) : 0, r.refundMethod === 'card' ? -Number(r.amount || 0) : 0, r.refundMethod, 'return', r.cashier || '']);
    });
    return toCSV(['Bill No','Date','Customer','Phone','Items','Subtotal','Discount','CGST','SGST','Total',
      'Cash','UPI','Khata','Card','Method','Status','Cashier'], rows);
  }
  function gstr1CSV(bills, shopGstin) {
    const rows = (bills || []).filter(function (b) { return b.status !== 'void'; }).map(function (b) {
      const d = new Date(b.createdAt);
      return [shopGstin || '', b.billNo,
        String(d.getDate()).padStart(2, '0') + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + d.getFullYear(),
        b.customerName || 'Walk-in', b.customerGstin || '', b.taxable != null ? round2(Number(b.taxable) || 0) : round2((Number(b.subtotal) || 0) - (Number(b.discountAmt) || 0)),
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
    (state.returns || []).forEach(function (r) {
      if (r.customerId && byCustomer[r.customerId]) {
        byCustomer[r.customerId].total = round2(byCustomer[r.customerId].total - (Number(r.amount) || 0));
      }
    });
    const topCustomer = Object.values(byCustomer).sort(function (a, b) { return b.total - a.total; })[0] || null;
    const receivable = round2((state.customers || []).reduce(function (s, c) {
      return s + Math.max(0, khataBalance(c.id, state.bills, state.payments, state.returns, { openingBalance: c.openingBalance, openingAt: c.createdAt, adjustments: state.khataAdjustments }).balance); }, 0));
    const payable = round2((state.suppliers || []).reduce(function (s, sup) {
      return s + Math.max(0, supplierBalance(sup.id, state.purchases, state.supplierPayments, { openingBalance: sup.openingBalance, openingAt: sup.createdAt, adjustments: state.supplierAdjustments }).balance); }, 0));
    const customerAdvance = round2((state.customers || []).reduce(function (s, c) {
      return s + khataBalance(c.id, state.bills, state.payments, state.returns, { openingBalance: c.openingBalance, openingAt: c.createdAt, adjustments: state.khataAdjustments }).advance; }, 0));
    const supplierAdvance = round2((state.suppliers || []).reduce(function (s, sup) {
      return s + supplierBalance(sup.id, state.purchases, state.supplierPayments, { openingBalance: sup.openingBalance, openingAt: sup.createdAt, adjustments: state.supplierAdjustments }).advance; }, 0));
    return { today: todayRep, yesterday: yestRep, month: monthRep, growth: growth,
      topCustomer: topCustomer, receivable: receivable, payable: payable,
      customerAdvance: customerAdvance, supplierAdvance: supplierAdvance,
      lowStock: lowStock(state.products), expiry: expiryAlerts(state.products, 30, now) };
  }


  return {
    VERSION, UNITS, CATEGORIES, EXPENSE_CATEGORIES, SEED_PRODUCTS, SHOP_PRESETS, DEFAULT_SETTINGS,
    round2, calcBill, gstSplit, amountInWords, upiString, upiDeepLink, upiAmount, validPaymentLink,
    PAYMENT_STATUSES, paymentStatusOf, billNumber, sameDay, inRange,
    billProfit, report, expenseTotal, khataBalance, customerLedger, dayClose,
    last7Days, lowStock, adjustStock, searchBills, findByCode,
    validateProduct, applyStock, migrate,
    effectivePrice, freeQty, lineAmount, billPayments, validateSplit,
    purchaseTotal, applyPurchase, supplierBalance, calcReturn, restock,
    estimateNumber, estimateToCart, pointsEarned, loyaltyRedeem, expiryAlerts,
    canAccess, auditEntry, formatINR, toCSV, parseCSV, productsToCSV,
    parseProductsCSV, salesToCSV, gstr1CSV, dashboardStats, num, clamp, parseDate, localISODate,
    returnedQty, remainingReturnQty, validateBackup, productSlug, knownProductImage, balanceState, SAMPLE_IMAGE_SLUGS,
    khataPreview, supplierLedger,
  };
});
