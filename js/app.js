/* KadaiBill Pro v6.0 — app logic. Developed by Thulasidhas. Data: this device only (localStorage). */
(function () {
  'use strict';
  var C = window.SBPCore;
  var KEY3 = 'kadaibill-pro-v3';
  var KEY2 = 'kadaibill-pro-v2';
  var KEY1 = 'kadaibill-pro-v1';

  var I18N = {
    en: { today:'Today', todaySales:"Today's Sales", bills:'Bills', profit:'Profit', cash:'Cash', khata:'Khata',
      newBill:'New Bill', addProduct:'Add Product', reports:'Reports', khataDue:'Khata amount to collect',
      view:'View', lowStock:'Low Stock Alert', last7:'Last 7 Days Sales', recentBills:'Recent Bills', viewAll:'View all',
      searchProduct:'Search product / code...', noProducts:'No products. Add in Products tab.', bill:'Bill',
      hold:'Hold', clear:'Clear', tapProduct:'Tap a product to add', discount:'Discount', subtotal:'Subtotal',
      total:'Total', khataBook:'Khata Book', addCustomer:'+ Customer', totalDue:'Total amount to collect',
      searchCustomer:'Search customer / phone...', products:'Products', history:'History', expenses:'Expenses',
      dayClose:'Day Close', settings:'Setup', searchBill:'Search bill no / customer / phone...',
      duplicateLast:'Repeat Last Bill', from:'From', to:'To', totalSales:'Total Sales', khataGiven:'Khata Given',
      netProfit:'Net Profit', paymentSplit:'Payment Split', totalGst:'Total GST', topProducts:'Top Products',
      addExpense:'Add Expense', expenseFor:'Expense for', amount:'Amount ₹', note:'Note (optional)',
      todayExpense:'Today Expense', monthExpense:'This Month', shopDetails:'Shop Details', shopName:'Shop Name',
      phone:'Phone', address:'Address', upiId:'UPI ID (for QR)', gstPercent:'GST % (optional)', footer:'Bill Footer',
      printWidth:'Receipt Width', pin:'PIN Lock (empty = off)', save:'Save', shopType:'Shop Type Sample Products',
      shopTypeNote:'Loads SAMPLE products for your shop type. Your bills and khata stay safe.', loadSample:'Load Sample',
      backup:'Backup', export:'Export Backup', import:'Import Backup', resetDemo:'Reset Demo Data',
      backupNote:'Data stays on this device only. Export backup regularly.', home:'Home', billing:'Billing', more:'More',
      name:'Name', price:'Selling Price ₹', costPrice:'Purchase Price ₹', category:'Category', stock:'Stock (optional)',
      lowStockAt:'Low stock alert at', code:'Barcode / Code (optional)', cancel:'Cancel', close:'Close', share:'Share',
      print:'Print', balanceDue:'Balance due', amountReceived:'Amount received ₹', recordPayment:'Record Payment',
      shareReminder:'Share Reminder', currentStock:'Current stock', stockChange:'Add (+) / Remove (−) qty',
      cashReceived:'Cash Received ₹', balance:'Balance', paymentReceived:'Payment Received', billDone:'Bill Done!',
      enterPin:'Enter PIN', unlock:'Unlock', purchase:'Purchase', estimates:'Estimates',
      tables:'Tables / KOT', staff:'Staff', audit:'Audit Log', monthSales:'Month Sales',
      vsYesterday:'Vs Yesterday', topCustomer:'Top Customer', receivable:'Receivable (Khata)',
      payable:'Payable (Supplier)', expiryAlert:'Expiry Alert', splitPay:'Split Pay',
      estimate:'Estimate', loyaltyUse:'Loyalty points use', orderType:'Order Type',
      baakiAdd:'Baaki Add', baakiAddSub:'Credit add / கடன் சேர்', paymentReceivedBtn:'Payment Received',
      paymentReceivedSub:'Amount given, minus from baaki', openingBaaki:'Opening Baaki ₹ (old due, else 0)' },
    ta: { today:'இன்று', todaySales:'இன்றைய விற்பனை', bills:'பில்கள்', profit:'லாபம்', cash:'ரொக்கம்', khata:'கடன்',
      newBill:'புது பில்', addProduct:'பொருள் சேர்', reports:'அறிக்கை', khataDue:'கடன் வசூலிக்க வேண்டியது',
      view:'பார்', lowStock:'ஸ்டாக் குறைவு', last7:'கடந்த 7 நாள் விற்பனை', recentBills:'சமீப பில்கள்', viewAll:'எல்லாம் பார்',
      searchProduct:'பொருள் / கோட் தேடு...', noProducts:'பொருள் இல்லை. Products-ல் சேர்க்கவும்.', bill:'பில்',
      hold:'நிறுத்து', clear:'அழி', tapProduct:'பொருளை தட்டி சேர்க்கவும்', discount:'தள்ளுபடி', subtotal:'கூட்டுத்தொகை',
      total:'மொத்தம்', khataBook:'கடன் புத்தகம்', addCustomer:'+ வாடிக்கையாளர்', totalDue:'வசூலிக்க வேண்டிய மொத்தம்',
      searchCustomer:'வாடிக்கையாளர் / போன் தேடு...', products:'பொருட்கள்', history:'பில் வரலாறு', expenses:'செலவுகள்',
      dayClose:'நாள் முடிவு', settings:'அமைப்பு', searchBill:'பில் எண் / வாடிக்கையாளர் / போன் தேடு...',
      duplicateLast:'கடைசி பில் மீண்டும்', from:'முதல்', to:'வரை', totalSales:'மொத்த விற்பனை', khataGiven:'கொடுத்த கடன்',
      netProfit:'நிகர லாபம்', paymentSplit:'பணம் பிரிவு', totalGst:'மொத்த GST', topProducts:'அதிகம் விற்றவை',
      addExpense:'செலவு சேர்', expenseFor:'செலவு எதற்கு', amount:'தொகை ₹', note:'குறிப்பு',
      todayExpense:'இன்றைய செலவு', monthExpense:'இந்த மாதம்', shopDetails:'கடை விவரம்', shopName:'கடை பெயர்',
      phone:'போன்', address:'முகவரி', upiId:'UPI ID (QR-க்கு)', gstPercent:'GST %', footer:'பில் கீழ் வாசகம்',
      printWidth:'ரசீது அகலம்', pin:'PIN பூட்டு (காலி = இல்லை)', save:'சேமி', shopType:'கடை வகை மாதிரி பொருட்கள்',
      shopTypeNote:'உங்கள் கடை வகைக்கு SAMPLE பொருட்கள் வரும். பில், கடன் பாதுகாப்பாக இருக்கும்.', loadSample:'மாதிரி ஏற்று',
      backup:'பேக்கப்', export:'பேக்கப் எடு', import:'பேக்கப் ஏற்று', resetDemo:'டெமோ ரீசெட்',
      backupNote:'டேட்டா இந்த போனில் மட்டும். அடிக்கடி பேக்கப் எடுக்கவும்.', home:'முகப்பு', billing:'பில்லிங்', more:'மேலும்',
      name:'பெயர்', price:'விற்பனை விலை ₹', costPrice:'கொள்முதல் விலை ₹', category:'வகை', stock:'ஸ்டாக்',
      lowStockAt:'ஸ்டாக் எச்சரிக்கை', code:'பார்கோட் / கோட்', cancel:'ரத்து', close:'மூடு', share:'பகிர்',
      print:'அச்சிடு', balanceDue:'பாக்கி', amountReceived:'வாங்கிய தொகை ₹', recordPayment:'பணம் பதிவு செய்',
      shareReminder:'நினைவூட்டல் பகிர்', currentStock:'இப்போதைய ஸ்டாக்', stockChange:'சேர் (+) / குறை (−)',
      cashReceived:'வாங்கிய ரொக்கம் ₹', balance:'மீதி', paymentReceived:'பணம் வந்தது', billDone:'பில் முடிந்தது!',
      enterPin:'PIN போடவும்', unlock:'திற', purchase:'கொள்முதல்', estimates:'மதிப்பீடு',
      tables:'மேசை / KOT', staff:'ஊழியர்', audit:'பதிவு', monthSales:'மாத விற்பனை',
      vsYesterday:'நேற்றை விட', topCustomer:'முதன்மை வாடிக்கையாளர்', receivable:'வசூலிக்க வேண்டியது',
      payable:'கொடுக்க வேண்டியது', expiryAlert:'காலாவதி எச்சரிக்கை', splitPay:'பிரித்து கட்டு',
      estimate:'மதிப்பீடு', loyaltyUse:'புள்ளிகள் பயன்படுத்து', orderType:'ஆர்டர் வகை',
      baakiAdd:'கடன் சேர்', baakiAddSub:'Baaki add aagum (+)', paymentReceivedBtn:'பணம் வந்தது',
      paymentReceivedSub:'கொடுத்த பணம், பாக்கியில் minus ஆகும்', openingBaaki:'பழைய பாக்கி ₹ (இல்லனா 0)' }
  };
  var CAT_COLORS = { 'Tea & Snacks':'#C026D3', 'Grocery':'#15803D', 'Drinks':'#1D4ED8',
    'Household':'#6D28D9', 'Services':'#DB2777', 'Other':'#5C5570' };

  var state, cart = [], activeCat = 'All', payMethod = 'cash', lastBill = null, khataCustomerId = null;
  var gatewayUri = '', gatewayTimer = null, gatewayStartedAt = 0;
  var currentUser = { name: 'Owner', role: 'owner' }, activeTable = null, returnBillId = null;
  var pendingEstimateId = null, pendingHeld = null, submitBusy = {};
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]; }); }
  function money(n) { return '₹' + (Number(n) || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 }); }
  function money2(n) { return '₹' + (Number(n) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function uid(p) { return p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function t(k) { return (I18N[state.settings.lang] || I18N.en)[k] || I18N.en[k] || k; }
  function field(form, name) { return form.elements.namedItem(name); }
  function ownerOnly() { return currentUser.role === 'owner'; }
  function methodTag(b) {
    var m = ['cash','upi','credit','split','card'].indexOf(b.method) >= 0 ? b.method : 'cash';
    return '<span class="method-tag method-' + (b.status === 'void' ? 'void' : m === 'split' ? 'upi' : m) + '">' +
      (b.status === 'void' ? 'void' : m) + '</span> <span class="pay-tag pay-' +
      C.paymentStatusOf(b) + '">' + C.paymentStatusOf(b) + '</span>';
  }
  /* v6 unique loading states: each action has its own spinner/label. */
  function btnLoading(btn, label) {
    if (!btn) return function () {};
    var old = btn.innerHTML; btn.disabled = true;
    btn.classList.add('is-loading'); btn.setAttribute('aria-busy', 'true');
    btn.innerHTML = '<span class="btn-spinner" aria-hidden="true"></span>' + esc(label || 'Loading…');
    return function () { btn.disabled = false; btn.classList.remove('is-loading');
      btn.removeAttribute('aria-busy'); btn.innerHTML = old; };
  }
  function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth;
    el.classList.add('shake'); setTimeout(function () { el.classList.remove('shake'); }, 500); }
  var busy = false, receiptShare = null, lockAttempts = 0, lockUntil = 0;
  /* In-app dialog — professional replacement for browser confirm/prompt. */
  var dialogResolve = null, dialogQueue = [];
  function appDialog(message, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      if (dialogResolve) { dialogQueue.push({ message: message, opts: opts, resolve: resolve }); return; }
      dialogResolve = resolve;
      $('appDialogMsg').textContent = message;
      var input = $('appDialogInput');
      input.classList.toggle('hidden', !opts.prompt);
      input.value = opts.defaultValue != null ? opts.defaultValue : '';
      $('appDialogOk').textContent = opts.okText || 'OK';
      $('appDialogCancel').textContent = opts.cancelText || 'Cancel';
      $('appDialog').classList.remove('hidden');
      if (opts.prompt) setTimeout(function () { input.focus(); input.select(); }, 60);
    });
  }
  function appConfirm(message, okText) { return appDialog(message, { okText: okText || 'Yes' }); }
  function appPrompt(message, defaultValue) {
    return appDialog(message, { prompt: true, defaultValue: defaultValue, okText: 'OK' });
  }
  function closeDialog(value) {
    $('appDialog').classList.add('hidden');
    if (dialogResolve) { var r = dialogResolve; dialogResolve = null; r(value); }
    if (dialogQueue.length) { var next = dialogQueue.shift();
      appDialog(next.message, next.opts).then(next.resolve); }
  }
  /* Balance wording: never show negative rupees. */
  function balText(balance, kind) {
    var st = C.balanceState(balance);
    if (st.kind === 'due') return (kind === 'supplier' ? 'Payable baaki ' : 'Baaki ') + money(st.amount);
    if (st.kind === 'advance') return (kind === 'supplier' ? 'Advance paid ' : 'Advance balance ') + money(st.amount);
    return 'Settled';
  }
  function balShort(balance) {
    var st = C.balanceState(balance);
    return st.kind === 'settled' ? 'settled' : st.kind === 'advance' ? 'advance' : 'baaki';
  }
  function custBal(c) {
    if (!c) return { balance: 0, due: 0, advance: 0 };
    return C.khataBalance(c.id, state.bills, state.payments, state.returns,
      { openingBalance: c.openingBalance, openingAt: c.createdAt, adjustments: state.khataAdjustments });
  }
  function custBalById(id) {
    return custBal(state.customers.filter(function (c) { return c.id === id; })[0]);
  }
  function supBal(x) {
    if (!x) return { balance: 0, due: 0, advance: 0 };
    return C.supplierBalance(x.id, state.purchases, state.supplierPayments,
      { openingBalance: x.openingBalance, openingAt: x.createdAt, adjustments: state.supplierAdjustments });
  }
  function supBalById(id) {
    return supBal(state.suppliers.filter(function (x) { return x.id === id; })[0]);
  }
  function toast(msg) { var el = $('toast'); el.textContent = msg; el.classList.remove('hidden');
    if (/illa|mudiyaadhu|kammi|full|error|sari illa/i.test(msg)) shake(el);
    clearTimeout(el._t); el._t = setTimeout(function () { el.classList.add('hidden'); }, 2600); }

  function audit(action, detail) {
    state.audit = state.audit || [];
    state.audit.push(C.auditEntry(action, detail, currentUser.name));
    if (state.audit.length > 500) state.audit = state.audit.slice(-500);
  }
  function download(name, text, type) {
    var blob = new Blob([text], { type: type || 'text/plain' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
  }
  var loadWarning = '';
  function load() {
    var parsed = null;
    [KEY3, KEY2, KEY1].forEach(function (key) {
      if (parsed) return;
      var raw = null;
      try { raw = localStorage.getItem(key); } catch (e) {}
      if (!raw) return;
      try { var cand = JSON.parse(raw);
        if (cand && typeof cand === 'object' && !Array.isArray(cand)) parsed = cand;
        else throw new Error('bad');
      } catch (e) {
        try { localStorage.setItem('kadaibill-corrupt-backup', raw); } catch (e2) {}
        loadWarning = 'Pazhaya data sari illa — safe copy vechitu pazhaya backup/demo load panniyachu.';
      }
    });
    state = C.migrate(parsed);
    save();
  }
  var saveWarned = false;
  function save() {
    try { localStorage.setItem(KEY3, JSON.stringify(state)); return true; }
    catch (e) {
      if (!saveWarned) { saveWarned = true;
        setTimeout(function () { toast('Phone storage full! Backup export panni, pazhaya data clear pannunga.'); }, 300); }
      return false;
    }
  }

  function applyLang() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) { el.placeholder = t(el.dataset.i18nPh); });
    $('langToggle').textContent = state.settings.lang === 'ta' ? 'English' : 'தமிழ்';
  }

  function goto(tab, sub) {
    document.querySelectorAll('.tab').forEach(function (s) { s.classList.toggle('active', s.id === 'tab-' + tab); });
    document.querySelectorAll('.bottom-nav button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.tab === tab); });
    if (sub) gotoSub(sub);
    window.scrollTo(0, 0);
  }
  function gotoSub(sub) {
    if (currentUser.role === 'cashier' &&
        ['reports','dayclose','expenses','purchases','audit','staff','settings'].indexOf(sub) >= 0) {
      toast('Cashier-ku indha page illa. Owner login pannunga.'); sub = 'history';
    }
    document.querySelectorAll('#moreSubnav button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.sub === sub); });
    document.querySelectorAll('.sub').forEach(function (s) { s.classList.toggle('active', s.id === 'sub-' + sub); });
  }

  /* ---------- Dashboard ---------- */
  function chartHTML(days) {
    var max = Math.max.apply(null, days.map(function (d) { return d.total; }).concat([1]));
    var names = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    return days.map(function (d, i) {
      var h = Math.max(3, Math.round(d.total / max * 78));
      return '<div class="bar-wrap"><div class="bar-val">' + (d.total ? money(d.total) : '') + '</div>' +
        '<div class="bar' + (i === days.length - 1 ? ' today-bar' : '') + '" style="height:' + h + 'px"></div>' +
        '<div class="bar-day">' + names[d.date.getDay()] + '</div></div>';
    }).join('');
  }
  function totalKhataDue() {
    return C.round2(state.customers.reduce(function (s, c) {
      return s + Math.max(0, custBal(c).balance); }, 0));
  }
  function renderDashboard() {
    var today = new Date();
    var rep = C.report(state.bills, today, today, state.returns);
    $('todayTotal').textContent = money(rep.total);
    $('shopNameLabel').textContent = state.settings.shopName;
    $('shopAvatar').textContent = (state.settings.shopName || 'S').trim().charAt(0).toUpperCase();
    $('dashSales').textContent = money(rep.total);
    $('dashBills').textContent = rep.billCount;
    $('dashProfit').textContent = rep.profit != null ? money(rep.profit) : '—';
    $('dashCash').textContent = money(rep.cash);
    $('dashUpi').textContent = money(rep.upi);
    $('dashCredit').textContent = money(rep.credit);
    $('dashKhataDue').textContent = money(totalKhataDue());
    $('dashCollectChip').textContent = money(totalKhataDue());
    var dsAdv = C.dashboardStats(state);
    $('dashAdvance').classList.toggle('hidden', !dsAdv.customerAdvance);
    $('dashAdvance').textContent = dsAdv.customerAdvance ? 'Customer advance: ' + money(dsAdv.customerAdvance) : '';
    var low = C.lowStock(state.products);
    $('lowStockCard').classList.toggle('hidden', !low.length);
    $('lowStockCount').textContent = low.length;
    $('lowStockList').innerHTML = low.slice(0, 6).map(function (p) {
      return '<div class="row"><span>' + esc(p.name) + '</span><span class="stock-low">' +
        esc(p.stock) + ' left</span></div>'; }).join('');
    $('homeChart').innerHTML = chartHTML(C.last7Days(state.bills, null, state.returns));
    var recent = state.bills.slice(-5).reverse();
    var ds = C.dashboardStats(state);
    $('dashMonth').textContent = money(ds.month.total);
    $('dashGrowth').textContent = ds.growth == null ? '—' : (ds.growth >= 0 ? '+' : '') + ds.growth + '%';
    $('dashGrowth').style.color = ds.growth != null && ds.growth < 0 ? 'var(--red)' : 'var(--green)';
    $('dashTopCustomer').textContent = ds.topCustomer ? ds.topCustomer.name + ' ' + money(ds.topCustomer.total) : '—';
    $('dashReceivable').textContent = money(ds.receivable);
    $('dashPayable').textContent = money(ds.payable);
    $('dashPayableChip').textContent = money(ds.payable);
    $('expiryCard').classList.toggle('hidden', !ds.expiry.length);
    $('expiryCount').textContent = ds.expiry.length;
    $('expiryList').innerHTML = ds.expiry.slice(0, 6).map(function (x) {
      return '<div class="row"><span>' + esc(x.name) + (x.batch ? ' · Batch ' + esc(x.batch) : '') +
        '</span><span class="stock-low">' + (x.expired ? 'EXPIRED ' + esc(x.expiryDate) : x.daysLeft + ' days left') + '</span></div>';
    }).join('');
    var lastBackup = state.settings.lastBackupAt ? new Date(state.settings.lastBackupAt) : null;
    var backupDue = state.bills.length > 0 && (!lastBackup || (Date.now() - lastBackup) > 7 * 86400000);
    $('backupReminder').classList.toggle('hidden', !backupDue);
    $('homeRecent').innerHTML = recent.length ? recent.map(function (b) {
      return '<div class="row"><span>' + esc(b.billNo) + '<div class="sub-text">' +
        esc(b.customerName || 'Walk-in') + ' · ' + new Date(b.createdAt).toLocaleTimeString('en-IN', { hour:'numeric', minute:'2-digit' }) +
        '</div></span><span><strong>' + money(b.total) + '</strong> ' + methodTag(b) + '</span></div>';
    }).join('') : '<p class="empty">No bills yet. Tap New Bill to start.</p>';
  }

  /* ---------- Catalog + cart ---------- */
  function categories() {
    var set = ['All'];
    state.products.forEach(function (p) { if (p.category && set.indexOf(p.category) < 0) set.push(p.category); });
    return set;
  }
  function renderCatalog() {
    $('categoryRow').innerHTML = categories().map(function (c) {
      return '<button class="cat-chip' + (c === activeCat ? ' active' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');
    var q = ($('searchInput').value || '').trim().toLowerCase();
    var rows = state.products.filter(function (p) {
      if (activeCat !== 'All' && p.category !== activeCat) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || String(p.code || '').toLowerCase().includes(q);
    });
    $('noProducts').classList.toggle('hidden', rows.length > 0);
    var recentIds = [];
    state.bills.slice().reverse().forEach(function (b) {
      (b.items || []).forEach(function (it) { if (recentIds.indexOf(it.id) < 0) recentIds.push(it.id); }); });
    var favs = state.products.filter(function (x) { return x.favourite; });
    var recent = recentIds.map(function (id) {
      return state.products.filter(function (x) { return x.id === id; })[0]; }).filter(Boolean).slice(0, 5);
    var favList = favs.concat(recent.filter(function (x) { return !x.favourite; })).slice(0, 8);
    $('favRow').classList.toggle('hidden', !favList.length);
    $('favRow').innerHTML = favList.map(function (x) {
      return '<button class="fav-chip" data-add="' + esc(x.id) + '">' + (x.favourite ? '★ ' : '') + esc(x.name) + '</button>';
    }).join('');
    $('productGrid').innerHTML = rows.map(function (p) {
      var inCart = cart.filter(function (i) { return i.id === p.id; })[0];
      var low = p.stock != null && Number(p.stock) <= (p.lowStockAt != null ? p.lowStockAt : 5);
      var img = p.image || C.knownProductImage(p.name);
      return '<div class="tile' + (inCart ? ' in-cart-tile' : '') + '">' +
        '<button class="tile-main" data-add="' + esc(p.id) + '" aria-label="Add ' + esc(p.name) + '">' +
        '<span class="tile-imgwrap">' +
        (img ? '<img class="tile-img" src="' + esc(img) + '" alt="" loading="lazy" onerror="this.outerHTML=\'<span class=&quot;tile-fallback&quot;>' + esc(p.name.charAt(0).toUpperCase()) + '</span>\'">'
             : '<span class="tile-fallback" style="background:' + (CAT_COLORS[p.category] || '#64748b') + '22;color:' + (CAT_COLORS[p.category] || '#64748b') + '">' + esc(p.name.charAt(0).toUpperCase()) + '</span>') +
        (p.sample ? '<span class="sample-tag">SAMPLE</span>' : '') +
        (p.offerPrice != null && p.offerPrice < p.price ? '<span class="offer-tag">OFFER</span>' : '') +
        '</span>' +
        '<span class="t-name">' + esc(p.name) + '</span>' +
        '<span class="t-stock' + (low ? ' low' : '') + '">' + esc(p.category || 'Other') +
        (p.stock != null ? ' · Stock ' + esc(p.stock) + ' ' + esc(p.unit || 'pc')
          : (p.buyX > 0 && p.getY > 0 ? ' · Buy ' + esc(p.buyX) + ' Get ' + esc(p.getY)
            : p.comboItems ? ' · Combo' : ' · Available')) + '</span>' +
        '</button>' +
        '<div class="tile-foot"><span class="t-price">' + money(C.effectivePrice(p)) +
        (p.offerPrice != null && p.offerPrice < p.price ? ' <s>' + money(p.price) + '</s>' : '') +
        '<span class="t-unit">/' + esc(p.unit || 'pc') + '</span></span>' +
        (inCart
          ? '<span class="tile-stepper"><button data-dec="' + esc(p.id) + '" aria-label="Minus">−</button><strong>' +
            esc(inCart.qty) + '</strong><button data-inc="' + esc(p.id) + '" aria-label="Plus">+</button></span>'
          : '<button class="tile-add" data-add="' + esc(p.id) + '" aria-label="Add">+</button>') +
        '</div></div>';
    }).join('');
    renderHeld();
  }
  function renderHeld() {
    var row = $('heldRow');
    row.classList.toggle('hidden', !state.heldBills.length);
    row.innerHTML = state.heldBills.map(function (h, i) {
      return '<span class="held-chip"><button class="held-main" data-held="' + i + '">Held bill ' + (i + 1) + ' · ' +
        C.round2(h.items.reduce(function (s, it) { return s + it.qty; }, 0)) + ' items · ' + money(h.total) +
        '</button><button class="held-del" data-held-del="' + i + '" title="Delete held bill">×</button></span>';
    }).join('');
  }
  function selectedCustomer() {
    return state.customers.filter(function (c) { return c.id === $('billCustomer').value; })[0] || null;
  }
  function loyaltyCalc(subtotal) {
    var cust = selectedCustomer();
    if (!cust) return { pointsUsed: 0, discount: 0 };
    return C.loyaltyRedeem(cust.points || 0, Number($('loyaltyUse').value) || 0,
      state.settings.loyaltyPointValue, subtotal);
  }
  function cartCalc(cash) {
    var base = C.calcBill(cart, null, 0, false, 0);
    var discVal = Math.max(0, Number($('discountValue').value) || 0);
    var manual = $('discountType').value === 'percent'
      ? C.round2(base.subtotal * Math.min(100, discVal) / 100)
      : Math.min(base.subtotal, discVal);
    var loy = loyaltyCalc(Math.max(0, base.subtotal - manual));
    var r = C.calcBill(cart, { type: 'amount', value: manual + loy.discount },
      state.settings.gstPercent, $('gstToggle').checked, 0);
    r.deliveryCharge = cart.length ? Math.max(0, Number($('deliveryCharge').value) || 0) : 0;
    var beforeRound = C.round2(r.total + r.deliveryCharge);
    r.roundOffAmt = state.settings.roundOff ? C.round2(Math.round(beforeRound) - beforeRound) : 0;
    r.total = C.round2(beforeRound + r.roundOffAmt);
    r.balance = Number(cash) > 0 ? C.round2(Number(cash) - r.total) : 0;
    r.loyaltyDiscount = loy.discount; r.loyaltyPointsUsed = loy.pointsUsed;
    r.manualDiscount = manual;
    return r;
  }
  function resetBillControls() {
    $('discountValue').value = 0; $('discountType').value = 'amount';
    $('loyaltyUse').value = 0; $('billCustomer').value = '';
    $('orderType').value = ''; $('deliveryCharge').value = state.settings.deliveryCharge || 0;
    $('gstToggle').checked = !!state.settings.gstEnabled;
  }
  function renderCart() {
    var count = cart.reduce(function (s, i) { return s + i.qty; }, 0);
    $('cartCount').textContent = count;
    $('cartItems').innerHTML = cart.length ? cart.map(function (it) {
      var decimal = ['kg','g','litre','ml'].indexOf(it.unit || 'pc') >= 0;
      var cimg = it.image || C.knownProductImage(it.name);
      return '<div class="cart-line">' + (cimg ? '<img class="cart-img" src="' + esc(cimg) + '" alt="" onerror="this.outerHTML=\'<div class=&quot;cart-fallback&quot;>' + esc(it.name.charAt(0).toUpperCase()) + '</div>\'">'
        : '<div class="cart-fallback">' + esc(it.name.charAt(0).toUpperCase()) + '</div>') +
        '<div class="cl-name">' + esc(it.name) +
        '<small>' + money(C.effectivePrice(it)) + ' / ' + esc(it.unit || 'pc') +
        (C.freeQty(it) ? ' · ' + C.freeQty(it) + ' free' : '') + '</small>' +
        (decimal ? '<span class="qty-chips">' + [0.25,0.5,1,2].map(function (q) {
          return '<button data-qty="' + esc(it.id) + '" data-q="' + q + '">' + q + '</button>'; }).join('') + '</span>' : '') +
        '</div>' +
        '<div class="qty-ctrl"><button data-dec="' + esc(it.id) + '">−</button>' +
        '<input class="qty-input" data-qtyinput="' + esc(it.id) + '" type="number" min="0" step="any" value="' + it.qty + '">' +
        '<button data-inc="' + esc(it.id) + '">+</button></div>' +
        '<div class="cl-amt">' + money(C.lineAmount(it)) + '</div></div>';
    }).join('') : '<p class="empty">' + esc(t('tapProduct')) + '</p>';
    var r = cartCalc();
    $('subTotal').textContent = money2(r.subtotal);
    var cust2 = selectedCustomer();
    $('discountRow').classList.toggle('hidden', !r.discountAmt);
    $('discountAmt').textContent = '−' + money2(r.discountAmt);
    var gstPct = Number(state.settings.gstPercent) || 0;
    $('gstLabel').textContent = 'GST' + (gstPct ? ' ' + gstPct + '%' : '');
    $('cgstRow').classList.toggle('hidden', !r.gstAmt);
    $('sgstRow').classList.toggle('hidden', !r.gstAmt);
    $('cgstLabel').textContent = 'CGST ' + (gstPct / 2) + '%';
    $('sgstLabel').textContent = 'SGST ' + (gstPct / 2) + '%';
    $('cgstAmt').textContent = money2(r.cgst);
    $('sgstAmt').textContent = money2(r.sgst);
    $('deliveryRow').classList.toggle('hidden', !r.deliveryCharge);
    $('deliveryAmt').textContent = money2(r.deliveryCharge);
    $('roundOffRow').classList.toggle('hidden', !r.roundOffAmt);
    $('roundOffAmt').textContent = (r.roundOffAmt > 0 ? '+' : '−') + money2(Math.abs(r.roundOffAmt));
    $('grandTotal').textContent = money2(r.total);
    var bar = $('stickyBillBar');
    bar.classList.toggle('hidden', !cart.length);
    $('sbTotal').textContent = money2(r.total);
    $('sbItems').textContent = count + ' items · tap Bill/Pay';
    var pill = $('cartCount'); pill.classList.remove('pop'); void pill.offsetWidth; pill.classList.add('pop');
    $('loyaltyUse').disabled = !cust2;
    $('loyaltyBal').textContent = cust2 ? (cust2.points || 0) + ' pts available' : 'customer select pannunga';
  }
  function stepFor(unit) { return ['kg','litre'].indexOf(unit || 'pc') >= 0 ? 0.5 : 1; }
  function addToCart(p) {
    var hit = cart.filter(function (i) { return i.id === p.id; })[0];
    var step = stepFor(p.unit);
    if (hit) hit.qty = C.round2(hit.qty + step);
    else cart.push({ id: p.id, name: p.name, price: Number(p.price), costPrice: p.costPrice, qty: step, image: p.image || '',
      unit: p.unit || 'pc', offerPrice: p.offerPrice != null ? p.offerPrice : null,
      buyX: p.buyX || 0, getY: p.getY || 0 });
    renderCart(); renderCatalog();
  }
  function clearCart() {
    cart = []; activeTable = null; resetBillControls();
    renderCart(); renderCatalog(); renderTables();
  }

  /* ---------- Payment + bill ---------- */
  function openPay(method) {
    if (!cart.length) { toast('Add a product first'); return; }
    if (method === 'credit' && !$('billCustomer').value) {
      toast('Khata bill-ku customer select pannunga'); $('billCustomer').focus(); return;
    }
    payMethod = method;
    var r = cartCalc();
    $('payAmount').textContent = money2(r.total);
    $('qrBox').classList.add('hidden'); $('upiText').textContent = '';
    $('gatewayBox').classList.add('hidden'); gatewayUri = '';
    clearInterval(gatewayTimer);
    $('cashBox').classList.toggle('hidden', method !== 'cash');
    $('confirmPay').disabled = false;
    if (method === 'cash') {
      $('payTitle').textContent = t('cash');
      $('confirmPay').textContent = t('paymentReceived');
      $('payNote').textContent = '';
      $('cashReceived').value = '';
      updateBalance();
      var opts = [r.total, Math.ceil(r.total / 50) * 50, Math.ceil(r.total / 100) * 100, Math.ceil(r.total / 500) * 500]
        .filter(function (v, i, a) { return v >= r.total && a.indexOf(v) === i; });
      $('quickCash').innerHTML = opts.map(function (v) {
        return '<button data-quick="' + v + '">' + money(v) + '</button>'; }).join('');
    } else if (method === 'upi') {
      $('confirmPay').textContent = t('paymentReceived');
      $('payTitle').textContent = 'UPI Payment Gateway';
      var uri = C.upiDeepLink(state.settings.upiId, state.settings.shopName, r.total,
        C.billNumber(state.settings.billSeq));
      gatewayUri = uri || '';
      $('gatewayBox').classList.remove('hidden');
      $('payUpiApp').disabled = !uri;
      $('payLinkBtn').classList.toggle('hidden', !C.validPaymentLink(state.settings.paymentLink));
      gatewayStartedAt = Date.now();
      var tickPay = function () {
        var sec = Math.floor((Date.now() - gatewayStartedAt) / 1000);
        $('payStatusText').textContent = 'Payment pending · ' + money2(r.total) + ' · ' +
          Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') +
          ' — money vandha confirm pannunga';
      };
      tickPay(); clearInterval(gatewayTimer); gatewayTimer = setInterval(tickPay, 1000);
      if (uri && window.qrcode) {
        var qr = window.qrcode(0, 'M'); qr.addData(uri); qr.make();
        $('qrBox').innerHTML = qr.createSvgTag({ cellSize: 6, margin: 8, scalable: true });
        $('qrBox').classList.remove('hidden');
        $('upiText').textContent = state.settings.upiId;
        $('payNote').textContent = 'Customer scan panni pay panna sollunga. UPI app-la money vandhadha paathu confirm pannunga (auto-check illa).';
      } else {
        $('upiText').textContent = 'UPI ID set pannala / sari illa. Setup-la correct UPI ID podunga, QR varum.';
        $('payNote').textContent = 'QR varama UPI bill poda mudiyaadhu. Cash/Card/Khata use pannunga.';
        $('confirmPay').disabled = true;
      }
    } else if (method === 'card') {
      $('payTitle').textContent = 'Card Payment';
      $('confirmPay').textContent = t('paymentReceived');
      $('payNote').textContent = 'Card machine-la payment success aana apram confirm pannunga.';
    } else {
      var cust = state.customers.filter(function (c) { return c.id === $('billCustomer').value; })[0];
      $('payTitle').textContent = 'Khata — ' + (cust ? cust.name : '');
      $('confirmPay').textContent = 'Add to Khata';
      var bal = cust ? custBal(cust).balance : 0;
      $('payNote').textContent = 'Ippo pay panna thevai illa. ' + (cust ? cust.name : '') +
        ' khata-la ' + money(r.total) + ' add aagum. ' +
        (bal < 0 ? 'Advance ' + money(-bal) + ' irukku, indha bill-la adjust aagum.'
                 : 'Pazhaya baaki: ' + money(bal) + '.');
    }
    $('payModal').classList.remove('hidden');
  }
  function updateBalance() {
    var r = cartCalc(Number($('cashReceived').value) || 0);
    $('balanceAmt').textContent = money2(r.balance);
  }
  async function confirmBill(splitOverride) {
    if (busy) return;
    if (!cart.length) { toast('Bill empty — product add pannunga'); return; }
    var r = cartCalc(Number($('cashReceived').value) || 0);
    if (!splitOverride && payMethod === 'cash') {
      var cashIn = Number($('cashReceived').value) || 0;
      if (cashIn > 0 && cashIn < r.total) {
        toast('Cash kammi: ' + money(cashIn) + ' / ' + money(r.total) + '. Full cash illa Khata/Split use pannunga.');
        return;
      }
    }
    if (!splitOverride && payMethod === 'upi' &&
        !C.upiString(state.settings.upiId, state.settings.shopName, r.total, 'x')) {
      toast('UPI ID sari illa — Setup-la podunga'); return;
    }
    if ((payMethod === 'credit' || (splitOverride && splitOverride.credit > 0)) && !$('billCustomer').value) {
      toast('Khata-ku customer select pannunga'); return;
    }
    if (busy) return; busy = true;
    var oversell = cart.filter(function (it) {
      var prod = state.products.filter(function (x) { return x.id === it.id; })[0];
      return prod && prod.stock != null && it.qty > prod.stock;
    });
    if (oversell.length && !(await appConfirm('Stock vida adhigam bill: ' +
        oversell.map(function (i) { return i.name; }).join(', ') + '. Continue pannava?'))) { busy = false; return; } $('confirmPay').disabled = true; $('confirmSplit').disabled = true;
    $('confirmPay').classList.add('loading'); $('confirmSplit').classList.add('loading');
    clearInterval(gatewayTimer);
    var doneLoading = btnLoading(splitOverride ? $('confirmSplit') : $('confirmPay'),
      splitOverride ? 'Split save aagudhu…' : payMethod === 'upi' ? 'Payment confirm aagudhu…' : 'Bill save aagudhu…');
    setTimeout(doneLoading, 850);
    setTimeout(function () { busy = false; $('confirmPay').disabled = false; $('confirmSplit').disabled = false;
      $('confirmPay').classList.remove('loading'); $('confirmSplit').classList.remove('loading'); }, 800);
    var cust = state.customers.filter(function (c) { return c.id === $('billCustomer').value; })[0] || null;
    var bill = {
      id: uid('bill'), billNo: C.billNumber(state.settings.billSeq),
      items: cart.map(function (i) { return { id: i.id, name: i.name, price: i.price, costPrice: i.costPrice,
        qty: i.qty, unit: i.unit || 'pc', offerPrice: i.offerPrice != null ? i.offerPrice : null,
        buyX: i.buyX || 0, getY: i.getY || 0 }; }),
      subtotal: r.subtotal, discountAmt: r.discountAmt, taxable: r.taxable,
      gstPercent: $('gstToggle').checked ? Number(state.settings.gstPercent) || 0 : 0,
      gstAmt: r.gstAmt, cgst: r.cgst, sgst: r.sgst, total: r.total,
      method: splitOverride ? 'split' : payMethod, split: splitOverride || null, status: 'paid',
      paymentStatus: (splitOverride ? (splitOverride.credit >= r.total ? 'pending' : 'paid')
        : payMethod === 'credit' ? 'pending' : 'paid'),
      paymentRef: (!splitOverride && payMethod === 'upi') ? 'UPI-' + C.billNumber(state.settings.billSeq) : '',
      cashier: currentUser.name, tableNo: activeTable,
      orderType: $('orderType').value, deliveryCharge: r.deliveryCharge || 0, roundOffAmt: r.roundOffAmt || 0,
      loyaltyDiscount: r.loyaltyDiscount || 0,
      loyaltyPointsUsed: r.loyaltyPointsUsed || 0, loyaltyPointsEarned: 0,
      customerId: cust ? cust.id : null, customerName: cust ? cust.name : '',
      customerPhone: cust ? cust.phone : '', customerGstin: cust ? (cust.gstin || '') : '',
      cashReceived: !splitOverride && payMethod === 'cash' ? (Number($('cashReceived').value) || r.total) : 0,
      balance: !splitOverride && payMethod === 'cash' ? Math.max(0, r.balance) : 0,
      createdAt: new Date().toISOString(),
    };
    if (cust) {
      bill.loyaltyPointsEarned = C.pointsEarned(bill.total, state.settings.loyaltyPer100);
      cust.points = Math.max(0, (cust.points || 0) - bill.loyaltyPointsUsed) + bill.loyaltyPointsEarned;
      bill.loyaltyBalance = cust.points;
    }
    state.settings.billSeq++;
    state.bills.push(bill);
    if (activeTable) { delete state.tableOrders[activeTable]; activeTable = null; }
    state.products = C.applyStock(state.products, bill.items);
    lastBill = bill;
    if (pendingEstimateId) { state.estimates.forEach(function (x) {
      if (x.id === pendingEstimateId) x.converted = true; }); pendingEstimateId = null; }
    if (pendingHeld) { state.heldBills = state.heldBills.filter(function (x) { return x !== pendingHeld; }); pendingHeld = null; }
    if (!save()) { toast('Storage full — bill save aagala! Backup export panni space clear pannunga.'); return; }
    clearCart(); renderAll();
    $('payModal').classList.add('hidden'); $('splitModal').classList.add('hidden');
    $('successAmount').textContent = money(bill.total);
    $('successMeta').textContent = bill.billNo + ' · ' +
      (bill.method === 'credit' ? 'Khata — ' + bill.customerName :
        bill.method === 'split' ? 'Split Cash ' + money(bill.split.cash) + ' UPI ' + money(bill.split.upi) +
          (bill.split.card ? ' Card ' + money(bill.split.card) : '') +
          (bill.split.credit ? ' Khata ' + money(bill.split.credit) : '') : bill.method.toUpperCase()) +
      (bill.loyaltyPointsEarned ? ' · +' + bill.loyaltyPointsEarned + ' points' : '') +
      (bill.balance > 0 ? ' · Balance ' + money(bill.balance) : '');
    $('successModal').classList.remove('hidden');
  }

  /* ---------- Receipt ---------- */
  function receiptHTML(b) {
    var s = state.settings;
    var rows = b.items.map(function (it) {
      return '<tr><td>' + esc(it.name) + (C.freeQty(it) ? ' (' + C.freeQty(it) + ' free)' : '') +
        '</td><td class="r-right">' + esc(it.qty) + ' ' + esc(it.unit || 'pc') + ' × ' + money(C.effectivePrice(it)) +
        '</td><td class="r-right">' + money(C.lineAmount(it)) + '</td></tr>'; }).join('');
    return '<div class="r-center"><div class="r-logo">' + esc((s.shopName || 'S').charAt(0).toUpperCase()) + '</div>' +
      '<div class="r-shop">' + esc(s.shopName) + '</div>' +
      (s.address ? '<div>' + esc(s.address) + '</div>' : '') +
      (s.phone ? '<div>Ph: ' + esc(s.phone) + '</div>' : '') +
      (s.gstin ? '<div>GSTIN: ' + esc(s.gstin) + '</div>' : '') +
      (b.gstAmt ? '<div class="r-tax">TAX INVOICE</div>' : '') + '</div><hr>' +
      '<div>Bill: ' + esc(b.billNo) + '<br>Date: ' + new Date(b.createdAt).toLocaleString('en-IN') +
      (b.customerName ? '<br>Customer: ' + esc(b.customerName) + (b.customerPhone ? ' (' + esc(b.customerPhone) + ')' : '') : '') +
      (b.tableNo ? '<br>Table: ' + esc(b.tableNo) : '') +
      (b.orderType ? '<br>Order: ' + esc(b.orderType) : '') +
      (b.cashier ? '<br>Cashier: ' + esc(b.cashier) : '') +
      '</div><hr><table>' + rows + '</table><hr><table>' +
      '<tr><td>Subtotal</td><td class="r-right">' + money2(b.subtotal) + '</td></tr>' +
      (b.discountAmt ? '<tr><td>Discount</td><td class="r-right">−' + money2(b.discountAmt) + '</td></tr>' : '') +
      (b.gstAmt ? '<tr><td>CGST ' + (b.gstPercent / 2) + '%</td><td class="r-right">' + money2(b.cgst) + '</td></tr>' +
        '<tr><td>SGST ' + (b.gstPercent / 2) + '%</td><td class="r-right">' + money2(b.sgst) + '</td></tr>' : '') +
      (b.deliveryCharge ? '<tr><td>Delivery</td><td class="r-right">' + money2(b.deliveryCharge) + '</td></tr>' : '') +
      (b.roundOffAmt ? '<tr><td>Round Off</td><td class="r-right">' + money2(b.roundOffAmt) + '</td></tr>' : '') +
      '<tr class="r-total"><td>TOTAL</td><td class="r-right">' + money2(b.total) + '</td></tr></table>' +
      '<div class="r-words">' + esc(C.amountInWords(b.total)) + '</div><hr>' +
      '<div>Paid via: ' + (b.method === 'credit' ? 'KHATA (pay later)' :
        b.method === 'split' && b.split ? 'SPLIT — Cash ' + money(b.split.cash) + ', UPI ' + money(b.split.upi) +
          (b.split.card ? ', Card ' + money(b.split.card) : '') +
          (b.split.credit ? ', Khata ' + money(b.split.credit) : '') : b.method.toUpperCase()) +
      (b.loyaltyPointsUsed ? '<br>Loyalty points used: ' + b.loyaltyPointsUsed + ' (−' + money(b.loyaltyDiscount) + ')' : '') +
      (b.loyaltyPointsEarned ? '<br>Points earned: ' + b.loyaltyPointsEarned + ' · Balance: ' + (b.loyaltyBalance || 0) + ' pts' : '') +
      (b.cashReceived ? '<br>Cash received: ' + money2(b.cashReceived) + '<br>Balance: ' + money2(b.balance) : '') +
      (b.status === 'void' ? '<br><strong>*** VOID BILL ***</strong>' : '') + '</div><hr>' +
      '<div class="r-center">' + esc(s.footer || 'Thank you!') + '<br><small>KadaiBill Pro · Developed by Thulasidhas</small></div>';
  }
  function receiptText(b) {
    var s = state.settings;
    var lines = [s.shopName, 'Bill: ' + b.billNo, new Date(b.createdAt).toLocaleString('en-IN'), '----------------'];
    b.items.forEach(function (it) { lines.push(it.name + '  ' + it.qty + ' ' + (it.unit || 'pc') + ' x ' + money(C.effectivePrice(it)) + ' = ' + money(C.lineAmount(it))); });
    lines.push('----------------');
    if (b.discountAmt) lines.push('Discount: -' + money2(b.discountAmt));
    if (b.deliveryCharge) lines.push('Delivery: ' + money2(b.deliveryCharge));
    if (b.roundOffAmt) lines.push('Round Off: ' + money2(b.roundOffAmt));
    if (b.gstAmt) { lines.push('CGST: ' + money2(b.cgst)); lines.push('SGST: ' + money2(b.sgst)); }
    lines.push('TOTAL: ' + money2(b.total));
    lines.push(C.amountInWords(b.total));
    lines.push(b.method === 'credit' ? 'Khata (pay later) — ' + b.customerName :
      b.method === 'split' && b.split ? 'Split — Cash ' + money(b.split.cash) + ', UPI ' + money(b.split.upi) +
        (b.split.card ? ', Card ' + money(b.split.card) : '') +
        (b.split.credit ? ', Khata ' + money(b.split.credit) : '') : 'Paid via ' + b.method.toUpperCase());
    if (b.loyaltyPointsEarned) lines.push('Points earned: ' + b.loyaltyPointsEarned + ' · Balance: ' + (b.loyaltyBalance || 0) + ' pts');
    lines.push(s.footer || 'Thank you!');
    return lines.join('\n');
  }
  function showTextReceipt(text) {
    receiptShare = text;
    var el = $('receipt');
    el.className = 'receipt ' + (state.settings.printWidth === '58' ? 'w58' : 'w80');
    el.innerHTML = '<pre style="white-space:pre-wrap;font:inherit">' + esc(text) + '</pre>';
    $('receiptModal').classList.remove('hidden');
  }
  function showReceipt(b) {
    lastBill = b; receiptShare = receiptText(b);
    var el = $('receipt');
    el.className = 'receipt ' + (state.settings.printWidth === '58' ? 'w58' : 'w80');
    el.innerHTML = receiptHTML(b);
    $('receiptModal').classList.remove('hidden');
  }
  function shareText(text, title) {
    if (navigator.share) { navigator.share({ title: title, text: text }).catch(function () {}); }
    else if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(function () { toast('Copy aayiduchu — WhatsApp-la paste pannunga'); });
    } else toast('Share indha browser-la illa');
  }

  /* ---------- Products ---------- */
  function renderProducts() {
    $('stockValue').textContent = ownerOnly() ? money(state.products.reduce(function (sum, x) {
      return sum + (x.stock != null && x.costPrice != null ? x.stock * x.costPrice : 0); }, 0)) : '—';
    var q = ($('productSearch').value || '').trim().toLowerCase();
    var rows = state.products.filter(function (p) {
      return !q || p.name.toLowerCase().includes(q) || String(p.code || '').toLowerCase().includes(q); });
    $('productList').innerHTML = rows.length ? rows.map(function (p) {
      var margin = p.costPrice != null ? C.round2(p.price - p.costPrice) : null;
      var low = p.stock != null && Number(p.stock) <= (p.lowStockAt != null ? p.lowStockAt : 5);
      return '<div class="item">' + (p.image
        ? '<img class="list-img" src="' + esc(p.image) + '" alt="" loading="lazy" onerror="this.outerHTML=\'<div class=&quot;avatar&quot;>' + esc(p.name.charAt(0).toUpperCase()) + '</div>\'">'
        : '<div class="avatar" style="background:' + (CAT_COLORS[p.category] || '#64748b') +
          '22;color:' + (CAT_COLORS[p.category] || '#64748b') + '">' + esc(p.name.charAt(0).toUpperCase()) + '</div>') +
        '<div class="grow"><div class="i-name">' + esc(p.name) + (p.sample ? ' <span class="badge">SAMPLE</span>' : '') + '</div>' +
        '<div class="i-sub">' + esc(p.category || '') + (p.code ? ' · Code ' + esc(p.code) : '') +
        (p.stock != null ? ' · <span class="' + (low ? 'stock-low' : '') + '">Stock ' + esc(p.stock) + '</span>' : '') +
        (margin != null && currentUser.role === 'owner' ? ' · Profit ' + money(margin) + '/' + esc(p.unit || 'pc') : '') +
        (p.expiryDate ? ' · Expiry ' + esc(p.expiryDate) : '') + (p.batch ? ' · Batch ' + esc(p.batch) : '') + '</div></div>' +
        '<div class="i-amt">' + money(C.effectivePrice(p)) + '<small>' +
        (p.offerPrice != null && p.offerPrice < p.price ? 'MRP ' + money(p.price) + ' · ' : '') +
        (p.costPrice != null && currentUser.role === 'owner' ? 'Buy ' + money(p.costPrice) : '') +
        ' / ' + esc(p.unit || 'pc') + '</small></div>' +
        (ownerOnly() ? '<div class="item-actions"><button class="mini-btn" data-stock="' + esc(p.id) + '">Stock</button>' +
        '<button class="mini-btn" data-edit="' + esc(p.id) + '">Edit</button>' +
        '<button class="mini-btn danger" data-del="' + esc(p.id) + '">Del</button></div>' : '') + '</div>';
    }).join('') : '<p class="empty">No products found.</p>';
  }
  function setPhotoPreview(src, name) {
    var img = $('productPhotoPreview'), fb = $('productPhotoFallback');
    if (src) { img.src = src; img.classList.remove('hidden'); fb.classList.add('hidden'); }
    else { img.removeAttribute('src'); img.classList.add('hidden'); fb.classList.remove('hidden');
      fb.textContent = (name || '?').charAt(0).toUpperCase(); }
  }
  function openProduct(p) {
    var f = $('productForm'); f.reset();
    $('productError').textContent = '';
    $('productModalTitle').textContent = p ? 'Edit Product' : 'Add Product';
    if (p) { field(f,'id').value = p.id; field(f,'name').value = p.name; f.price.value = p.price;
      f.costPrice.value = p.costPrice != null ? p.costPrice : ''; f.category.value = p.category || '';
      f.stock.value = p.stock != null ? p.stock : ''; f.lowStockAt.value = p.lowStockAt != null ? p.lowStockAt : 5;
      f.code.value = p.code || ''; f.unit.value = p.unit || 'pc';
      f.offerPrice.value = p.offerPrice != null ? p.offerPrice : '';
      f.buyX.value = p.buyX || 0; f.getY.value = p.getY || 0;
      f.expiryDate.value = p.expiryDate || ''; f.batch.value = p.batch || '';
      f.comboItems.value = p.comboItems || ''; f.hsn.value = p.hsn || '';
      field(f,'image').value = p.image || ''; f.favourite.checked = !!p.favourite;
      setPhotoPreview(p.image || '', p.name); }
    else { field(f,'id').value = ''; f.lowStockAt.value = 5; field(f,'image').value = '';
      setPhotoPreview('', ''); }
    $('categoryList').innerHTML = C.CATEGORIES.map(function (c) { return '<option value="' + esc(c) + '">'; }).join('');
    $('unitSelect').innerHTML = C.UNITS.map(function (u) { return '<option>' + u + '</option>'; }).join('');
    if (p) $('unitSelect').value = p.unit || 'pc';
    $('productModal').classList.remove('hidden');
  }

  /* ---------- Khata / customers ---------- */
  function renderCustomers() {
    var prevCust = $('billCustomer').value;
    $('billCustomer').innerHTML = '<option value="">Walk-in customer</option>' + state.customers.map(function (c) {
      var bal = custBal(c).balance;
      return '<option value="' + esc(c.id) + '">' + esc(c.name) + (bal !== 0 ? ' (' + balText(bal).toLowerCase() + ')' : '') + '</option>';
    }).join('');
    if (prevCust && state.customers.some(function (c) { return c.id === prevCust; })) $('billCustomer').value = prevCust;
    $('khataTotalDue').textContent = money(totalKhataDue());
    var advTotal = C.round2(state.customers.reduce(function (sum, c) { return sum + custBal(c).advance; }, 0));
    $('khataAdvanceTotal').classList.toggle('hidden', !advTotal);
    $('khataAdvanceTotal').textContent = advTotal ? 'Customer advance (separate): ' + money(advTotal) : '';
    var q = ($('customerSearch').value || '').trim().toLowerCase();
    var rows = state.customers.filter(function (c) {
      return !q || c.name.toLowerCase().includes(q) || String(c.phone || '').includes(q); })
      .map(function (c) { return { c: c, bal: custBal(c) }; })
      .sort(function (a, b) { return b.bal.balance - a.bal.balance; });
    $('customerList').innerHTML = rows.length ? rows.map(function (r) {
      return '<div class="item" data-khata="' + esc(r.c.id) + '"><div class="avatar">' +
        esc(r.c.name.charAt(0).toUpperCase()) + '</div><div class="grow"><div class="i-name">' + esc(r.c.name) +
        '</div><div class="i-sub">' + esc(r.c.phone || 'No phone') + ' · ' + (r.c.points || 0) + ' loyalty pts</div></div>' +
        '<div class="i-amt ' + (r.bal.balance > 0 ? 'due' : 'settled') + '">' + money(Math.abs(r.bal.balance)) +
        '<small>' + balShort(r.bal.balance) + (r.bal.balance > 0 && r.c.dueDate ? ' · due ' + esc(r.c.dueDate) : '') + '</small></div>' +
        '<div class="item-actions"><button class="mini-btn" data-cust-edit="' + esc(r.c.id) + '">Edit</button>' +
        (ownerOnly() ? '<button class="mini-btn danger" data-cust-del="' + esc(r.c.id) + '">Del</button>' : '') +
        '</div></div>';
    }).join('') : '<p class="empty">No customers yet. Add a customer, then bill on Khata.</p>';
  }
  var khataMode = 'payment', supplierMode = 'payment', supplierId = null;
  function ledgerRowsHTML(ledger, scope) {
    return ledger.length ? ledger.map(function (r) {
      var editBtns = r.editable && ownerOnly()
        ? '<span class="ledger-actions"><button class="mini-btn" data-ledger-edit="' + scope + ':' + esc(r.kind) + ':' + esc(r.id) + '" title="Edit entry">✎</button>' +
          '<button class="mini-btn danger" data-ledger-del="' + scope + ':' + esc(r.kind) + ':' + esc(r.id) + '" title="Delete entry">🗑</button></span>'
        : '';
      return '<div class="row ledger-row"><span class="grow">' + esc(r.label) + '<small>' +
        new Date(r.at).toLocaleString('en-IN', { day:'numeric', month:'short', hour:'numeric', minute:'2-digit' }) +
        ' · ' + balText(r.balanceAfter, scope === 'supplier' ? 'supplier' : '') + '</small></span>' +
        '<span class="' + (r.type === 'credit' ? 'plus' : 'minus') + '">' +
        (r.type === 'credit' ? '+' : '−') + money(r.amount) + '</span>' + editBtns + '</div>';
    }).join('') : '<p class="empty">Entries illa. Mela Baaki Add illa Payment podunga.</p>';
  }
  function previewText(balance, mode, amount, kind) {
    var amt = Math.max(0, Number(amount) || 0);
    if (!(amt > 0)) return 'Amount podunga, pudhu baaki inga theriyum.';
    var pv = C.khataPreview(balance, mode, amt);
    var before = balText(pv.before, kind), after = balText(pv.after, kind);
    if (mode === 'baaki') return before + ' + ' + money(amt) + ' baaki = ' + after;
    var extra = pv.advancePart > 0
      ? ' (' + money(pv.settles) + ' baaki settle + ' + money(pv.advancePart) + ' advance)' : '';
    return before + ' − ' + money(amt) + ' payment = ' + after + extra;
  }
  function setKhataMode(mode, keepAmount) {
    khataMode = mode;
    var f = $('khataPayForm');
    field(f, 'mode').value = mode;
    $('khataModeBaaki').classList.toggle('selected', mode === 'baaki');
    $('khataModePayment').classList.toggle('selected', mode === 'payment');
    $('khataAmountLabel').textContent = mode === 'baaki' ? 'Baaki amount ₹ (+ add aagum)' : 'Amount received ₹ (− minus aagum)';
    $('khataMethodWrap').style.display = mode === 'baaki' ? 'none' : '';
    $('khataSubmit').textContent = mode === 'baaki' ? '+ Baaki Add' : '− Payment Received (Minus)';
    $('khataSubmit').className = 'btn big ' + (mode === 'baaki' ? 'baaki-submit' : 'primary');
    if (!keepAmount) { $('khataAmount').value = ''; $('khataNote').value = '';
      field(f, 'entryId').value = ''; field(f, 'entryKind').value = '';
      $('khataCancelEdit').classList.add('hidden'); }
    updateKhataPreview();
  }
  function updateKhataPreview() {
    if (!khataCustomerId) return;
    $('khataPreview').textContent = previewText(custBalById(khataCustomerId).balance,
      khataMode, $('khataAmount').value, '');
  }
  function openKhata(id) {
    khataCustomerId = id;
    var c = state.customers.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    var bal = custBal(c);
    $('khataName').textContent = c.name;
    $('khataAvatar').textContent = c.name.charAt(0).toUpperCase();
    $('khataPhone').textContent = (c.phone || '') + (c.points ? ' · ' + c.points + ' loyalty pts' : '');
    var bst = C.balanceState(bal.balance);
    $('khataBalanceLabel').textContent = bst.kind === 'advance' ? 'Advance balance (customer panam namma kitta)' :
      bst.kind === 'settled' ? 'Settled — baaki illa' : 'Baaki (collect pannanum)';
    $('khataBalance').textContent = money(bst.amount);
    $('khataBalanceBox').className = 'khata-balance ' + bst.kind;
    var ledger = C.customerLedger(id, state.bills, state.payments, state.returns,
      { openingBalance: c.openingBalance, openingAt: c.createdAt, adjustments: state.khataAdjustments }).slice().reverse();
    $('khataLedger').innerHTML = ledgerRowsHTML(ledger, 'customer');
    setKhataMode(bal.balance > 0 ? 'payment' : 'baaki');
    $('khataModal').classList.remove('hidden');
  }
  function setSupplierMode(mode, keepAmount) {
    supplierMode = mode;
    var f = $('supplierPayForm');
    field(f, 'mode').value = mode;
    $('supplierModeBaaki').classList.toggle('selected', mode === 'baaki');
    $('supplierModePayment').classList.toggle('selected', mode === 'payment');
    $('supplierAmountLabel').textContent = mode === 'baaki' ? 'Purchase baaki ₹ (+ payable add)' : 'Amount paid ₹ (− minus aagum)';
    $('supplierMethodWrap').style.display = mode === 'baaki' ? 'none' : '';
    $('supplierSubmit').textContent = mode === 'baaki' ? '+ Purchase Baaki Add' : '− Payment Paid (Minus)';
    $('supplierSubmit').className = 'btn big ' + (mode === 'baaki' ? 'baaki-submit' : 'primary');
    if (!keepAmount) { $('supplierAmount').value = ''; $('supplierNote').value = '';
      field(f, 'entryId').value = ''; field(f, 'entryKind').value = '';
      $('supplierCancelEdit').classList.add('hidden'); }
    updateSupplierPreview();
  }
  function updateSupplierPreview() {
    if (!supplierId) return;
    $('supplierPreview').textContent = previewText(supBalById(supplierId).balance,
      supplierMode, $('supplierAmount').value, 'supplier');
  }
  function openSupplier(id) {
    supplierId = id;
    var x = state.suppliers.filter(function (v) { return v.id === id; })[0];
    if (!x) return;
    var bal = supBal(x);
    $('supplierName').textContent = x.name;
    $('supplierAvatar').textContent = x.name.charAt(0).toUpperCase();
    $('supplierPhone').textContent = x.phone || '';
    var bst = C.balanceState(bal.balance);
    $('supplierBalanceLabel').textContent = bst.kind === 'advance' ? 'Advance paid (supplier kitta namma panam)' :
      bst.kind === 'settled' ? 'Settled — payable illa' : 'Payable baaki (kudukkanum)';
    $('supplierBalance').textContent = money(bst.amount);
    $('supplierBalanceBox').className = 'khata-balance ' + bst.kind;
    var ledger = C.supplierLedger(id, state.purchases, state.supplierPayments,
      { openingBalance: x.openingBalance, openingAt: x.createdAt, adjustments: state.supplierAdjustments }).slice().reverse();
    $('supplierLedger').innerHTML = ledgerRowsHTML(ledger, 'supplier');
    setSupplierMode(bal.balance > 0 ? 'payment' : 'baaki');
    $('supplierModal').classList.remove('hidden');
  }

  /* ---------- History / reports / expenses / day close ---------- */
  function renderHistory() {
    var rows = C.searchBills(state.bills.slice().reverse(), $('historySearch').value);
    $('historyList').innerHTML = rows.length ? rows.map(function (b) {
      return '<div class="item"><div class="grow"><div class="i-name">' + esc(b.billNo) +
        ' ' + methodTag(b) + '</div>' +
        '<div class="i-sub">' + new Date(b.createdAt).toLocaleString('en-IN') + ' · ' +
        esc(b.customerName || 'Walk-in') + ' · ' + b.items.length + ' items</div></div>' +
        '<div class="i-amt">' + money(b.total) + '</div>' +
        '<div class="item-actions"><button class="mini-btn" data-receipt="' + esc(b.id) + '">Bill</button>' +
        (b.status !== 'void' && ownerOnly() ? '<button class="mini-btn" data-return="' + esc(b.id) + '">Return</button>' +
        '<button class="mini-btn danger" data-void="' + esc(b.id) + '">Void</button>' : '') +
        '</div></div>';
    }).join('') : '<p class="empty">No bills found.</p>';
    if (state.returns.length) {
      $('historyList').innerHTML += '<h3 class="sub-title">Returns / Refunds</h3>' +
        state.returns.slice().reverse().map(function (r) {
          return '<div class="item"><div class="grow"><div class="i-name">Return ' + esc(r.billNo || '') +
            '</div><div class="i-sub">' + new Date(r.createdAt).toLocaleString('en-IN') + ' · ' +
            esc(r.refundMethod) + ' · ' + esc(r.customerName || 'Walk-in') +
            (r.reason ? ' · ' + esc(r.reason) : '') + '</div></div>' +
            '<div class="i-amt due">−' + money(r.amount) + '</div>' +
            '<div class="item-actions"><button class="mini-btn" data-return-receipt="' + esc(r.id) + '">Receipt</button></div></div>';
        }).join('');
    }
  }
  function renderReports() {
    var from = $('reportFrom').value || null, to = $('reportTo').value || null;
    var rep = C.report(state.bills, from, to, state.returns);
    var exp = C.expenseTotal(state.expenses, from, to);
    $('repTotal').textContent = money(rep.total);
    $('repBills').textContent = rep.billCount;
    $('repCash').textContent = money(rep.cash);
    $('repUpi').textContent = money(rep.upi);
    $('repCredit').textContent = money(rep.credit);
    $('repCard').textContent = money(rep.card || 0);
    $('repProfit').textContent = rep.profit != null ? money(rep.profit) : '—';
    $('repExpenses').textContent = money(exp);
    $('repNet').textContent = rep.profit != null ? money(rep.profit - exp) : '—';
    $('repCgst').textContent = money(rep.cgst);
    $('repSgst').textContent = money(rep.sgst);
    $('repGst').textContent = money(rep.gst);
    $('repReturns').textContent = money(rep.returnsTotal) + ' (' + rep.returnCount + ')';
    var byStaff = {};
    state.bills.filter(function (b) { return b.status !== 'void' && C.inRange(b.createdAt, from, to); })
      .forEach(function (b) { var k = b.cashier || 'Owner';
        byStaff[k] = byStaff[k] || { bills: 0, total: 0 }; byStaff[k].bills++;
        byStaff[k].total = C.round2(byStaff[k].total + (Number(b.total) || 0)); });
    state.returns.filter(function (r) { return C.inRange(r.createdAt, from, to); })
      .forEach(function (r) { var k = r.cashier || 'Owner';
        if (byStaff[k]) byStaff[k].total = C.round2(byStaff[k].total - (Number(r.amount) || 0)); });
    $('staffSales').innerHTML = Object.keys(byStaff).length ? Object.keys(byStaff).map(function (k) {
      return '<div class="item"><div class="grow"><div class="i-name">' + esc(k) + '</div><div class="i-sub">' +
        byStaff[k].bills + ' bills</div></div><div class="i-amt">' + money(byStaff[k].total) + '</div></div>';
    }).join('') : '<p class="empty">No staff sales.</p>';
    var tot = Math.max(1, Math.max(0, rep.cash) + Math.max(0, rep.upi) +
      Math.max(0, rep.credit) + Math.max(0, rep.card || 0));
    function pct(v) { return Math.max(0, Math.min(100, v / tot * 100)) + '%'; }
    $('splitCashBar').style.width = pct(rep.cash);
    $('splitUpiBar').style.width = pct(rep.upi);
    $('splitCreditBar').style.width = pct(rep.credit);
    $('splitCardBar').style.width = pct(rep.card || 0);
    $('reportChart').innerHTML = chartHTML(C.last7Days(state.bills, null, state.returns));
    $('topProducts').innerHTML = rep.topProducts.length ? rep.topProducts.map(function (p) {
      return '<div class="item"><div class="grow"><div class="i-name">' + esc(p.name) +
        '</div><div class="i-sub">' + p.qty + ' sold</div></div><div class="i-amt">' + money(p.amount) + '</div></div>';
    }).join('') : '<p class="empty">No sales in this period.</p>';
  }
  function renderExpenses() {
    var today = new Date();
    var monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    $('expToday').textContent = money(C.expenseTotal(state.expenses, today, today));
    $('expMonth').textContent = money(C.expenseTotal(state.expenses, monthStart, today));
    var rows = state.expenses.slice().reverse();
    $('expenseList').innerHTML = rows.length ? rows.map(function (e) {
      return '<div class="item"><div class="grow"><div class="i-name">' + esc(e.category) +
        '</div><div class="i-sub">' + new Date(e.createdAt).toLocaleString('en-IN') + ' · ' + esc(e.method || 'cash') +
        (e.note ? ' · ' + esc(e.note) : '') + '</div></div>' +
        '<div class="i-amt">' + money(e.amount) + '</div>' +
        '<div class="item-actions"><button class="mini-btn" data-exp-edit="' + esc(e.id) + '">Edit</button>' +
        '<button class="mini-btn danger" data-exp-del="' + esc(e.id) + '">Del</button></div></div>';
    }).join('') : '<p class="empty">No expenses yet.</p>';
  }
  function dayCloseText(dc) {
    return [state.settings.shopName + ' — Day Close (Z Report)',
      dc.date.toLocaleDateString('en-IN'), '----------------',
      'Bills: ' + dc.billCount + (dc.voidCount ? ' (void ' + dc.voidCount + ')' : ''),
      'Total Sales: ' + money(dc.totalSales), 'Cash: ' + money(dc.cash), 'UPI: ' + money(dc.upi),
      'Khata given: ' + money(dc.creditGiven) + ' (bill ' + money(dc.billKhataGiven) + ' + baaki add ' + money(dc.manualBaakiGiven) + ')',
      'Khata collected (minus): ' + money(dc.creditCollected),
      'Expenses: ' + money(dc.expenses),
      'Profit: ' + (dc.profit != null ? money(dc.profit) : '—'),
      'Net Profit: ' + (dc.netProfit != null ? money(dc.netProfit) : '—'),
      'Opening Cash: ' + money(dc.openingCash),
      'Supplier paid: ' + money(dc.supplierPaid),
      'Cash in hand (expected): ' + money(dc.cashInHand),
      'GST: ' + money(dc.gst) + ' (CGST ' + money(dc.cgst) + ' + SGST ' + money(dc.sgst) + ')',
      'KadaiBill Pro · Developed by Thulasidhas'].join('\n');
  }
  function currentDayClose() {
    var date = C.parseDate($('dayCloseDate').value) || new Date();
    return C.dayClose(state.bills, state.payments, state.expenses, date, state.returns, {
      openingCash: Number($('openingCash').value) || 0,
      supplierPayments: state.supplierPayments, purchases: state.purchases,
      khataAdjustments: state.khataAdjustments });
  }
  function renderDayClose() {
    var dc = currentDayClose();
    var counted = $('cashCounted').value === '' ? null : Number($('cashCounted').value);
    $('cashDiff').value = counted == null ? '—' :
      (C.round2(counted - dc.cashInHand) === 0 ? 'Correct ✓' :
        (counted - dc.cashInHand > 0 ? '+' : '') + money(C.round2(counted - dc.cashInHand)));
    function kv(k, v, strong) {
      return '<div class="kv"><span>' + k + '</span><strong' + (strong ? ' style="color:var(--orange-d);font-size:17px"' : '') + '>' + v + '</strong></div>';
    }
    $('dayCloseCard').innerHTML =
      '<div class="card-head"><h3>Day Close — ' + dc.date.toLocaleDateString('en-IN') + '</h3><span class="badge">Z REPORT</span></div>' +
      kv('Bills', dc.billCount + (dc.voidCount ? ' (void ' + dc.voidCount + ')' : '')) +
      kv('Total Sales', money(dc.totalSales), true) +
      kv('Cash', money(dc.cash)) + kv('UPI', money(dc.upi)) +
      kv('Khata given today (bill + baaki add)', money(dc.creditGiven)) +
      kv('Khata collected today (minus)', money(dc.creditCollected)) +
      kv('Expenses', money(dc.expenses)) +
      kv('Profit', dc.profit != null ? money(dc.profit) : '—') +
      kv('Net Profit', dc.netProfit != null ? money(dc.netProfit) : '—', true) +
      kv('Opening Cash', money(dc.openingCash)) +
      kv('Supplier paid today', money(dc.supplierPaid)) +
      kv('Cash in hand (expected)', money(dc.cashInHand), true) +
      kv('GST (CGST + SGST)', money(dc.gst) + ' (' + money(dc.cgst) + ' + ' + money(dc.sgst) + ')');
    return dc;
  }

  /* ---------- Settings ---------- */
  function fillSettings() {
    var f = $('settingsForm'), s = state.settings;
    ['shopName','phone','address','upiId','gstin','gstPercent','footer','printWidth','pin',
     'loyaltyPer100','loyaltyPointValue','deliveryCharge','openingCash','paymentLink']
      .forEach(function (k) { if (f[k]) f[k].value = s[k] != null ? s[k] : ''; });
    f.darkMode.checked = !!s.darkMode; f.bigFont.checked = !!s.bigFont; f.roundOff.checked = !!s.roundOff;
    $('openingCash').value = s.openingCash || 0;
    if (!$('dayCloseDate').value) $('dayCloseDate').value = C.localISODate(new Date());
    document.body.classList.toggle('dark', !!s.darkMode);
    document.body.classList.toggle('big-font', !!s.bigFont);
    $('gstToggle').checked = !!s.gstEnabled;
    $('expenseCategory').innerHTML = C.EXPENSE_CATEGORIES.map(function (c) {
      return '<option>' + esc(c) + '</option>'; }).join('');
    $('presetSelect').innerHTML = Object.keys(C.SHOP_PRESETS).map(function (k) {
      return '<option' + (s.shopType === k ? ' selected' : '') + '>' + esc(k) + '</option>'; }).join('');
  }

  function renderAll() {
    applyLang(); renderDashboard(); renderCatalog(); renderCart();
    renderCustomers(); renderProducts(); renderHistory();
    renderReports(); renderExpenses(); renderDayClose();
    renderPurchases(); renderEstimates(); renderTables(); renderStaff(); renderAudit();
    applyPermissions();
  }
  function applyPermissions() {
    var cashier = currentUser.role === 'cashier';
    $('userChip').classList.toggle('hidden', !state.settings.staffEnabled);
    $('userChip').textContent = currentUser.name + (cashier ? ' (Cashier)' : ' (Owner)');
    $('currentUserLabel').textContent = 'Ippo login: ' + currentUser.name + ' · ' + currentUser.role;
    document.querySelectorAll('#moreSubnav button').forEach(function (b) {
      var f = b.dataset.sub === 'settings' ? 'settings' :
        b.dataset.sub === 'reports' || b.dataset.sub === 'dayclose' || b.dataset.sub === 'expenses' ||
        b.dataset.sub === 'purchases' || b.dataset.sub === 'audit' || b.dataset.sub === 'staff' ? 'reports' : b.dataset.sub;
      b.style.display = C.canAccess(currentUser.role, f) ? '' : 'none';
    });
    $('ownerStats').style.display = cashier ? 'none' : '';
    if (cashier) $('backupReminder').classList.add('hidden');
    $('quickReports').style.display = cashier ? 'none' : '';
    $('expiryCard').style.display = cashier ? 'none' : '';
    ['exportProductsCsv','importProductsCsv','printLabels','reorderShare'].forEach(function (id) {
      var el = $(id); if (el) (el.closest('label') || el).style.display = cashier ? 'none' : ''; });
    if (cashier) { $('dashProfit').textContent = '—'; $('repProfit').textContent = '—'; $('repNet').textContent = '—'; }
    if (cashier && state.settings.staffEnabled &&
        !state.staff.some(function (x) { return x.name === currentUser.name; })) {
      currentUser = { name: 'Owner', role: 'owner' };
      if (state.settings.pin) $('lockScreen').classList.remove('hidden');
    }
  }

  /* ---------- v3: purchases / suppliers ---------- */
  function purchaseRowHTML(sel) {
    return '<div class="purchase-row"><select class="pr-product">' +
      state.products.map(function (p) {
        return '<option value="' + esc(p.id) + '"' + (sel && sel.id === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') +
      '</select><input class="pr-qty" type="number" min="0" step="any" value="' + (sel ? esc(sel.qty) : 1) + '" title="Qty">' +
      '<input class="pr-price" type="number" min="0" step="any" placeholder="Buy ₹" title="Purchase price" value="' +
        (sel && sel.purchasePrice ? esc(sel.purchasePrice) : '') + '">' +
      '<input class="pr-expiry" type="date" title="Expiry" value="' + (sel ? esc(sel.expiryDate || '') : '') + '">' +
      '<input class="pr-batch" placeholder="Batch" title="Batch" value="' + (sel ? esc(sel.batch || '') : '') + '">' +
      '<button type="button" class="mini-btn danger pr-del">×</button></div>';
  }
  function purchaseItemsFromForm() {
    return Array.prototype.map.call(document.querySelectorAll('.purchase-row'), function (row) {
      var id = row.querySelector('.pr-product').value;
      var prod = state.products.filter(function (p) { return p.id === id; })[0] || {};
      return { id: id, name: prod.name || '', qty: Number(row.querySelector('.pr-qty').value) || 0,
        purchasePrice: Number(row.querySelector('.pr-price').value) || 0, unit: prod.unit || 'pc',
        expiryDate: row.querySelector('.pr-expiry').value, batch: row.querySelector('.pr-batch').value.trim() };
    }).filter(function (it) { return it.id && it.qty > 0; });
  }
  function updatePurchaseTotal() {
    $('purchaseTotalLabel').textContent = money(C.purchaseTotal(purchaseItemsFromForm()));
  }
  function renderPurchases() {
    var prevSupplier = $('purchaseSupplier').value;
    $('purchaseSupplier').innerHTML = state.suppliers.length ? state.suppliers.map(function (x) {
      return '<option value="' + esc(x.id) + '">' + esc(x.name) + '</option>'; }).join('')
      : '<option value="">Supplier add pannunga</option>';
    if (prevSupplier && state.suppliers.some(function (x) { return x.id === prevSupplier; }))
      $('purchaseSupplier').value = prevSupplier;
    var existingRows = purchaseItemsFromForm();
    $('purchaseRows').innerHTML = existingRows.length
      ? existingRows.map(function (r) { return purchaseRowHTML(r); }).join('') : purchaseRowHTML();
    $('supplierList').innerHTML = state.suppliers.length ? state.suppliers.map(function (x) {
      var bal = supBal(x);
      return '<div class="item"><div class="avatar">' + esc(x.name.charAt(0).toUpperCase()) + '</div>' +
        '<div class="grow"><div class="i-name">' + esc(x.name) + '</div><div class="i-sub">' +
        esc(x.phone || 'No phone') + ' · Purchased ' + money(bal.purchased) + ' · Paid ' + money(bal.paid) + '</div></div>' +
        '<div class="i-amt ' + (bal.balance > 0 ? 'due' : 'settled') + '">' + money(Math.abs(bal.balance)) +
        '<small>' + (bal.balance > 0 ? 'payable baaki' : bal.balance < 0 ? 'advance paid' : 'settled') + '</small></div>' +
        '<div class="item-actions"><button class="mini-btn" data-sup-open="' + esc(x.id) + '">Baaki / Pay</button>' +
        '<button class="mini-btn" data-sup-ledger="' + esc(x.id) + '">Ledger</button>' +
        '<button class="mini-btn" data-sup-edit="' + esc(x.id) + '">Edit</button>' +
        '<button class="mini-btn danger" data-sup-del="' + esc(x.id) + '">Del</button></div>' +
        '</div>';
    }).join('') : '<p class="empty">No suppliers yet.</p>';
    $('purchaseList').innerHTML = state.purchases.length ? state.purchases.slice().reverse().map(function (x) {
      return '<div class="item"><div class="grow"><div class="i-name">' + esc(x.purchaseNo || 'Purchase') +
        ' · ' + esc(x.supplierName || '') + '</div><div class="i-sub">' +
        new Date(x.createdAt).toLocaleString('en-IN') + ' · ' +
        x.items.map(function (i) { return esc(i.name) + ' ×' + esc(i.qty); }).join(', ') +
        (x.note ? ' · ' + esc(x.note) : '') + '</div></div>' +
        '<div class="i-amt">' + money(x.total) + '<small>Paid ' + money(x.paid) + '</small></div>' +
        '<div class="item-actions"><button class="mini-btn danger" data-pur-del="' + esc(x.id) + '">Del</button></div></div>';
    }).join('') : '<p class="empty">No purchases yet.</p>';
    updatePurchaseTotal();
  }

  /* ---------- v3: estimates ---------- */
  function estimateText(e) {
    var lines = [state.settings.shopName, 'ESTIMATE ' + e.estimateNo,
      new Date(e.createdAt).toLocaleString('en-IN'), '----------------'];
    e.items.forEach(function (it) {
      lines.push(it.name + '  ' + it.qty + ' ' + (it.unit || 'pc') + ' x ' +
        money(C.effectivePrice(it)) + ' = ' + money(C.lineAmount(it))); });
    lines.push('----------------', 'TOTAL: ' + money2(e.total), C.amountInWords(e.total),
      e.validTill ? 'Valid till: ' + e.validTill : '',
      'Idhu estimate dhaan, bill illa.', state.settings.footer || 'Thank you!');
    return lines.join('\n');
  }
  function renderEstimates() {
    $('estimateList').innerHTML = state.estimates.length ? state.estimates.slice().reverse().map(function (e) {
      return '<div class="item"><div class="grow"><div class="i-name">' + esc(e.estimateNo) +
        (e.converted ? ' <span class="badge">BILL AAYIDUCHU</span>' : '') + '</div><div class="i-sub">' +
        new Date(e.createdAt).toLocaleString('en-IN') + ' · ' + esc(e.customerName || 'Walk-in') +
        (e.validTill ? ' · Valid till ' + esc(e.validTill) : '') +
        ' · ' + e.items.length + ' items</div></div><div class="i-amt">' + money(e.total) + '</div>' +
        '<div class="item-actions"><button class="mini-btn" data-est-share="' + esc(e.id) + '">Share</button>' +
        '<button class="mini-btn" data-est-print="' + esc(e.id) + '">Print</button>' +
        (e.converted ? '' : '<button class="mini-btn" data-est-convert="' + esc(e.id) + '">Bill</button>' +
        '<button class="mini-btn" data-est-edit="' + esc(e.id) + '">Edit</button>') +
        '<button class="mini-btn" data-est-dup="' + esc(e.id) + '">Copy</button>' +
        '<button class="mini-btn danger" data-est-del="' + esc(e.id) + '">Del</button></div></div>';
    }).join('') : '<p class="empty">No estimates yet. Billing cart-la Estimate tap pannunga.</p>';
  }

  /* ---------- v3: tables / KOT ---------- */
  function tableOrder(no) { return state.tableOrders[no] || []; }
  function tableTotal(no) {
    return C.round2(tableOrder(no).reduce(function (s, it) { return s + C.lineAmount(it); }, 0));
  }
  function renderTables() {
    $('tableCountInput').value = state.settings.tableCount || 8;
    var html = '';
    for (var i = 1; i <= (state.settings.tableCount || 8); i++) {
      var occ = tableOrder(i).length > 0;
      html += '<button class="table-tile' + (occ ? ' occupied' : '') +
        (activeTable === i ? ' selected' : '') + '" data-table="' + i + '">Table ' + i +
        '<small>' + (occ ? money(tableTotal(i)) + ' · ' + tableOrder(i).length + ' items' : 'Empty') + '</small></button>';
    }
    $('tableGrid').innerHTML = html;
    var prevTableProduct = $('tableProduct').value;
    $('tableProduct').innerHTML = state.products.map(function (p) {
      return '<option value="' + esc(p.id) + '">' + esc(p.name) + ' — ' + money(C.effectivePrice(p)) + '</option>';
    }).join('');
    if (prevTableProduct) $('tableProduct').value = prevTableProduct;
    $('tableOrderTitle').textContent = activeTable ? 'Table ' + activeTable + ' Order' : 'Table select pannunga';
    $('tableOrderTotal').textContent = activeTable ? money(tableTotal(activeTable)) : '₹0';
    $('tableOrderItems').innerHTML = activeTable && tableOrder(activeTable).length
      ? tableOrder(activeTable).map(function (it, idx) {
          return '<div class="row"><span>' + esc(it.name) + ' × ' + esc(it.qty) + ' ' + esc(it.unit || 'pc') +
            '</span><span><strong>' + money(C.lineAmount(it)) + '</strong> ' +
            '<button class="mini-btn danger" data-table-del="' + idx + '">×</button></span></div>';
        }).join('')
      : '<p class="empty">Order items illa.</p>';
  }
  function kotText(no) {
    var lines = [state.settings.shopName, 'KOT — TABLE ' + no,
      new Date().toLocaleString('en-IN'), '----------------'];
    tableOrder(no).forEach(function (it) { lines.push(it.qty + ' x ' + it.name); });
    lines.push('----------------', 'Kitchen copy');
    return lines.join('\n');
  }

  /* ---------- v3: staff + audit ---------- */
  function renderStaff() {
    $('staffEnabledToggle').checked = !!state.settings.staffEnabled;
    $('staffList').innerHTML = state.staff.length ? state.staff.map(function (x) {
      var sales = state.bills.filter(function (b) { return b.cashier === x.name && b.status !== 'void'; });
      return '<div class="item"><div class="avatar">' + esc(x.name.charAt(0).toUpperCase()) + '</div>' +
        '<div class="grow"><div class="i-name">' + esc(x.name) + '</div><div class="i-sub">Cashier · ' +
        sales.length + ' bills · ' + money(sales.reduce(function (s, b) { return s + b.total; }, 0)) + '</div></div>' +
        '<div class="item-actions"><button class="mini-btn" data-staff-edit="' + esc(x.id) + '">Edit</button>' +
        '<button class="mini-btn danger" data-staff-del="' + esc(x.id) + '">Del</button></div></div>';
    }).join('') : '<p class="empty">No staff yet.</p>';
  }
  function renderAudit() {
    var q = ($('auditSearch').value || '').trim().toLowerCase();
    var rows = state.audit.filter(function (a) {
      return !q || (a.action + ' ' + a.detail + ' ' + a.who).toLowerCase().includes(q); });
    $('auditList').innerHTML = rows.length ? rows.slice().reverse().slice(0, 100).map(function (a) {
      return '<div class="item audit-row"><div class="grow"><div class="i-name">' + esc(a.action) +
        '</div><div class="i-sub">' + esc(a.detail) + ' · ' + esc(a.who) + ' · ' +
        new Date(a.createdAt).toLocaleString('en-IN') + '</div></div></div>';
    }).join('') : '<p class="empty">Audit entries illa. Void/return/price change inga varum.</p>';
  }

  /* ---------- v3: split + return + backup share ---------- */
  function openSplit() {
    if (!cart.length) { toast('Add a product first'); return; }
    var r = cartCalc();
    $('splitTotal').textContent = money2(r.total);
    $('splitCash').value = r.total; $('splitUpi').value = 0; $('splitKhata').value = 0; $('splitCard').value = 0;
    $('splitQrBox').classList.add('hidden'); $('splitMsg').textContent = '';
    $('splitModal').classList.remove('hidden');
  }
  function splitFromForm() {
    return { cash: Number($('splitCash').value) || 0, upi: Number($('splitUpi').value) || 0,
      credit: Number($('splitKhata').value) || 0, card: Number($('splitCard').value) || 0 };
  }
  function updateSplitMsg() {
    var r = cartCalc(), v = C.validateSplit(r.total, splitFromForm());
    $('splitMsg').textContent = v.ok ? 'Total match aayiduchu ✓' : v.error;
    $('splitMsg').style.color = v.ok ? 'var(--green)' : 'var(--red)';
    var upiAmt = Number($('splitUpi').value) || 0;
    if (upiAmt > 0) {
      var uri = C.upiString(state.settings.upiId, state.settings.shopName, upiAmt,
        C.billNumber(state.settings.billSeq));
      if (uri && window.qrcode) {
        var qr = window.qrcode(0, 'M'); qr.addData(uri); qr.make();
        $('splitQrBox').innerHTML = qr.createSvgTag({ cellSize: 6, margin: 8, scalable: true });
        $('splitQrBox').classList.remove('hidden');
      } else { $('splitQrBox').classList.add('hidden');
        $('splitMsg').textContent += ' · UPI ID Setup-la podunga QR varum.'; }
    } else $('splitQrBox').classList.add('hidden');
  }
  function openReturn(billId) {
    var b = state.bills.filter(function (x) { return x.id === billId; })[0];
    if (!b) return;
    returnBillId = billId;
    $('returnTitle').textContent = 'Return — ' + b.billNo;
    $('returnReason').value = '';
    $('returnItems').innerHTML = b.items.map(function (it, idx) {
      var remain = C.remainingReturnQty(b, it, state.returns);
      return '<label><span>' + esc(it.name) + ' (bill ' + esc(it.qty) + ', return panna mudiyum ' +
        remain + ' ' + esc(it.unit || 'pc') + ')</span>' +
        '<input class="return-qty" data-idx="' + idx + '" type="number" min="0" max="' + remain +
        '" step="any" value="0"></label>';
    }).join('');
    $('returnMethod').value = b.method === 'credit' || (b.split && b.split.credit > 0) ? 'khata' : 'cash';
    updateReturnAmount();
    $('returnModal').classList.remove('hidden');
  }
  function returnItemsFromForm() {
    var b = state.bills.filter(function (x) { return x.id === returnBillId; })[0];
    if (!b) return [];
    return Array.prototype.map.call(document.querySelectorAll('.return-qty'), function (input) {
      var src = b.items[Number(input.dataset.idx)];
      return Object.assign({}, src, { qty: Math.min(Math.max(0, Number(input.value) || 0),
        C.remainingReturnQty(b, src, state.returns)) });
    }).filter(function (it) { return it.qty > 0; });
  }
  function updateReturnAmount() {
    var b = state.bills.filter(function (x) { return x.id === returnBillId; })[0];
    if (!b) return;
    $('returnAmount').textContent = money(C.calcReturn(b, returnItemsFromForm(), state.returns).amount);
  }
  function backupText() {
    var copy = JSON.parse(JSON.stringify(state));
    if (copy.settings) copy.settings.pin = '';
    (copy.staff || []).forEach(function (x) { x.pin = ''; });
    return JSON.stringify(copy, null, 2);
  }
  function shareBackup() {
    if (!ownerOnly()) { toast('Cashier backup edukka mudiyaadhu. Owner login pannunga.'); return; }
    var text = backupText();
    var name = 'kadaibill-backup-' + C.localISODate(new Date()) + '.json';
    try {
      var file = new File([text], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ title: 'KadaiBill Backup', files: [file] }).then(function () {
          state.settings.lastBackupAt = new Date().toISOString(); save(); renderDashboard();
        }).catch(function () {});
        return;
      }
    } catch (e) {}
    download(name, text, 'application/json');
    state.settings.lastBackupAt = new Date().toISOString(); save();
    toast('Backup download aayiduchu — WhatsApp-la share pannunga');
    renderDashboard();
  }
  function globalSearchRender() {
    var q = ($('globalSearch').value || '').trim().toLowerCase();
    if (!q) { $('globalResults').innerHTML = ''; return; }
    var out = [];
    state.products.filter(function (p) { return p.name.toLowerCase().includes(q) || String(p.code || '').includes(q); })
      .slice(0, 4).forEach(function (p) {
        out.push('<div class="item" data-goto="products"><div class="grow"><div class="i-name">' + esc(p.name) +
          '</div><div class="i-sub">Product · ' + money(C.effectivePrice(p)) + '</div></div></div>'); });
    state.customers.filter(function (c) { return c.name.toLowerCase().includes(q) || String(c.phone || '').includes(q); })
      .slice(0, 4).forEach(function (c) {
        out.push('<div class="item" data-khata="' + esc(c.id) + '"><div class="grow"><div class="i-name">' + esc(c.name) +
          '</div><div class="i-sub">Customer · baaki ' +
          balText(custBal(c).balance) + '</div></div></div>'); });
    C.searchBills(state.bills.slice().reverse(), q).slice(0, 4).forEach(function (b) {
      out.push('<div class="item" data-receipt="' + esc(b.id) + '"><div class="grow"><div class="i-name">' +
        esc(b.billNo) + '</div><div class="i-sub">Bill · ' + money(b.total) + '</div></div></div>'); });
    $('globalResults').innerHTML = out.length ? out.join('') : '<p class="empty">Onnum kedaikkala.</p>';
  }

  /* ---------- Barcode scan (honest fallback) ---------- */
  function scanBarcode() {
    if (!('BarcodeDetector' in window) || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast('Indha browser-la camera scan illa. Code type panni search pannunga.');
      $('searchInput').focus(); return;
    }
    var overlay = document.createElement('div');
    overlay.className = 'modal';
    overlay.innerHTML = '<div class="modal-card center"><h3>Scan barcode</h3>' +
      '<video autoplay playsinline style="width:100%;border-radius:14px"></video>' +
      '<p class="muted">Barcode-a camera munnaadi kaattunga</p>' +
      '<button class="btn big" type="button">Cancel</button></div>';
    document.body.appendChild(overlay);
    var video = overlay.querySelector('video'), stream = null, stopped = false;
    function stop() { stopped = true;
      if (stream) stream.getTracks().forEach(function (tr) { tr.stop(); });
      overlay.remove(); }
    overlay.querySelector('button').onclick = stop;
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (st) {
      stream = st; video.srcObject = st;
      var detector = new window.BarcodeDetector();
      (function loop() {
        if (stopped) return;
        detector.detect(video).then(function (codes) {
          if (codes && codes.length) {
            var code = codes[0].rawValue; stop();
            var p = C.findByCode(state.products, code);
            if (p) { addToCart(p); toast(p.name + ' add aayiduchu'); }
            else { $('searchInput').value = code; renderCatalog(); toast('Code ' + code + ' — product illa, add pannunga'); }
          } else setTimeout(loop, 350);
        }).catch(function () { setTimeout(loop, 600); });
      })();
    }).catch(function () { stop(); toast('Camera permission illa. Code type panni search pannunga.'); });
  }

  /* ---------- Events ---------- */
  function bind() {
    document.querySelectorAll('.bottom-nav button').forEach(function (b) {
      b.onclick = function () { goto(b.dataset.tab); }; });
    document.querySelectorAll('#moreSubnav button').forEach(function (b) {
      b.onclick = function () { gotoSub(b.dataset.sub); }; });
    document.addEventListener('click', async function (e) {
      var el;
      if ((el = e.target.closest('[data-goto]'))) { goto(el.dataset.goto, el.dataset.sub); return; }
      if ((el = e.target.closest('[data-close]'))) { $(el.dataset.close).classList.add('hidden'); return; }
      if ((el = e.target.closest('[data-cat]'))) { activeCat = el.dataset.cat; renderCatalog(); return; }
      if ((el = e.target.closest('[data-add]'))) {
        var p = state.products.filter(function (x) { return x.id === el.dataset.add; })[0];
        if (p) addToCart(p); return; }
      if ((el = e.target.closest('[data-inc]'))) {
        cart.forEach(function (i) { if (i.id === el.dataset.inc)
          i.qty = C.round2(i.qty + stepFor(i.unit)); });
        renderCart(); renderCatalog(); return; }
      if ((el = e.target.closest('[data-dec]'))) {
        cart.forEach(function (i) { if (i.id === el.dataset.dec)
          i.qty = C.round2(i.qty - stepFor(i.unit)); });
        cart = cart.filter(function (i) { return i.qty > 0; });
        renderCart(); renderCatalog(); return; }
      if ((el = e.target.closest('[data-held-del]'))) {
        if (await appConfirm('Held bill delete pannava?')) {
          state.heldBills.splice(Number(el.dataset.heldDel), 1); save(); renderCatalog(); }
        return; }
      if ((el = e.target.closest('[data-held]'))) {
        if (cart.length && !(await appConfirm('Ippo cart-la items irukku. Held bill open panna cart replace aagum. Continue?'))) return;
        var h = state.heldBills[Number(el.dataset.held)];
        if (h) { pendingHeld = h; resetBillControls(); cart = C.estimateToCart(h);
          $('deliveryCharge').value = h.deliveryCharge || 0; $('orderType').value = h.orderType || '';
          $('discountValue').value = h.discountValue || 0;
          $('discountType').value = h.discountType || 'amount';
          $('loyaltyUse').value = h.loyaltyUse || 0;
          $('gstToggle').checked = !!h.gstEnabled;
          activeTable = h.tableNo || null;
          if (h.customerId) $('billCustomer').value = h.customerId; }
        renderCart(); renderCatalog(); toast('Held bill resume aayiduchu — bill mudinja dhaan hold remove aagum'); return; }
      if ((el = e.target.closest('[data-quick]'))) {
        $('cashReceived').value = el.dataset.quick; updateBalance(); return; }
      if ((el = e.target.closest('[data-edit]'))) {
        openProduct(state.products.filter(function (x) { return x.id === el.dataset.edit; })[0]); return; }
      if ((el = e.target.closest('[data-del]'))) {
        if (!ownerOnly()) { toast('Cashier delete panna mudiyaadhu'); return; }
        if (await appConfirm('Delete this product? Pazhaya bills safe.')) {
          state.products = state.products.filter(function (x) { return x.id !== el.dataset.del; });
          cart = cart.filter(function (i) { return i.id !== el.dataset.del; });
          audit('product-delete', el.dataset.del);
          save(); renderAll(); } return; }
      if ((el = e.target.closest('[data-stock]'))) {
        var sp = state.products.filter(function (x) { return x.id === el.dataset.stock; })[0];
        if (sp) { var f = $('stockForm'); f.reset(); field(f,'id').value = sp.id;
          $('stockTitle').textContent = sp.name + ' — Stock';
          $('stockCurrent').textContent = sp.stock != null ? sp.stock : 'not tracked';
          $('stockModal').classList.remove('hidden'); } return; }
      if ((el = e.target.closest('[data-ledger-edit]')) || (el = e.target.closest('[data-ledger-del]'))) {
        if (!ownerOnly()) { toast('Cashier ledger edit/delete panna mudiyaadhu'); return; }
        var isDel = !!e.target.closest('[data-ledger-del]');
        var parts = (isDel ? el.dataset.ledgerDel : el.dataset.ledgerEdit).split(':');
        var scope = parts[0], kind = parts[1], entryId = parts.slice(2).join(':');
        var isCust = scope === 'customer';
        var rows = isCust
          ? (kind === 'baaki' ? state.khataAdjustments : state.payments)
          : (kind === 'baaki' ? state.supplierAdjustments : state.supplierPayments);
        var entry = rows.filter(function (x) { return x.id === entryId; })[0];
        if (!entry) return;
        if (isDel) {
          if (!(await appConfirm('Indha entry delete pannava? ' +
              (kind === 'baaki' ? 'Baaki ' : 'Payment ') + money(entry.amount) +
              ' — balance automatic-a recalc aagum.'))) return;
          if (isCust && kind === 'baaki') state.khataAdjustments = state.khataAdjustments.filter(function (x) { return x.id !== entryId; });
          else if (isCust) state.payments = state.payments.filter(function (x) { return x.id !== entryId; });
          else if (kind === 'baaki') state.supplierAdjustments = state.supplierAdjustments.filter(function (x) { return x.id !== entryId; });
          else state.supplierPayments = state.supplierPayments.filter(function (x) { return x.id !== entryId; });
          audit('ledger-delete', scope + ' ' + kind + ' ' + money(entry.amount));
          save(); renderAll();
          if (isCust) openKhata(khataCustomerId); else openSupplier(supplierId);
          toast('Entry delete aayiduchu, balance recalc aayiduchu');
          return;
        }
        // Edit: load into the two-action form, save updates same entry.
        if (isCust) {
          setKhataMode(kind === 'baaki' ? 'baaki' : 'payment', true);
          var kf = $('khataPayForm');
          field(kf, 'entryId').value = entry.id; field(kf, 'entryKind').value = kind;
          $('khataAmount').value = entry.amount; $('khataNote').value = entry.note || '';
          if (kind === 'payment') $('khataMethod').value = entry.method || 'cash';
          $('khataCancelEdit').classList.remove('hidden');
          $('khataSubmit').textContent = 'Entry Update Save';
          updateKhataPreview(); $('khataAmount').focus();
        } else {
          setSupplierMode(kind === 'baaki' ? 'baaki' : 'payment', true);
          var sf2 = $('supplierPayForm');
          field(sf2, 'entryId').value = entry.id; field(sf2, 'entryKind').value = kind;
          $('supplierAmount').value = entry.amount; $('supplierNote').value = entry.note || '';
          if (kind === 'payment') $('supplierMethod').value = entry.method || 'cash';
          $('supplierCancelEdit').classList.remove('hidden');
          $('supplierSubmit').textContent = 'Entry Update Save';
          updateSupplierPreview(); $('supplierAmount').focus();
        }
        return; }
      if ((el = e.target.closest('[data-sup-open]'))) { openSupplier(el.dataset.supOpen); return; }
      if ((el = e.target.closest('[data-khata]'))) { openKhata(el.dataset.khata); return; }
      if ((el = e.target.closest('[data-receipt]'))) {
        var b = state.bills.filter(function (x) { return x.id === el.dataset.receipt; })[0];
        if (b) showReceipt(b); return; }
      if ((el = e.target.closest('[data-void]'))) {
        if (!ownerOnly()) { toast('Cashier void panna mudiyaadhu'); return; }
        if (state.returns.some(function (r) { return r.billId === el.dataset.void; })) {
          toast('Indha bill-la return irukku, void panna mudiyaadhu'); return; }
        if (await appConfirm('Void this bill? Reports-la count aagadhu, stock thirumba add aagum.')) {
          var voidBill = state.bills.filter(function (x) { return x.id === el.dataset.void; })[0];
          if (voidBill && voidBill.status !== 'void') {
            state.products = C.restock(state.products, voidBill.items);
            if (voidBill.customerId) {
              var vc = state.customers.filter(function (x) { return x.id === voidBill.customerId; })[0];
              if (vc) vc.points = Math.max(0, (vc.points || 0) - (voidBill.loyaltyPointsEarned || 0) +
                (voidBill.loyaltyPointsUsed || 0));
            }
          }
          state.bills.forEach(function (x) { if (x.id === el.dataset.void) { x.status = 'void'; audit('bill-void', x.billNo + ' ' + money(x.total)); } });
          save(); renderAll(); toast('Bill void aayiduchu'); } return; }
      if ((el = e.target.closest('[data-qty]'))) {
        cart.forEach(function (i) { if (i.id === el.dataset.qty) i.qty = Number(el.dataset.q); });
        renderCart(); renderCatalog(); return; }
      if ((el = e.target.closest('[data-return]'))) {
        if (!ownerOnly()) { toast('Cashier return panna mudiyaadhu'); return; }
        openReturn(el.dataset.return); return; }
      if ((el = e.target.closest('[data-return-receipt]'))) {
        var rr = state.returns.filter(function (x) { return x.id === el.dataset.returnReceipt; })[0];
        if (rr) showTextReceipt([state.settings.shopName, 'RETURN RECEIPT',
          'Bill: ' + rr.billNo, new Date(rr.createdAt).toLocaleString('en-IN'), '----------------']
          .concat(rr.items.map(function (i) { return i.name + ' x' + i.qty + ' = ' + money(C.lineAmount(i)); }))
          .concat(['----------------', 'Refund: ' + money(rr.amount) + ' (' + rr.refundMethod + ')',
            rr.reason ? 'Reason: ' + rr.reason : '', 'KadaiBill Pro · Thulasidhas']).join('\n'));
        return; }
      if ((el = e.target.closest('[data-cust-edit]'))) {
        var ce = state.customers.filter(function (x) { return x.id === el.dataset.custEdit; })[0];
        if (ce && window.__openCustomer) window.__openCustomer(ce); return; }
      if ((el = e.target.closest('[data-cust-del]'))) {
        var cd = state.customers.filter(function (x) { return x.id === el.dataset.custDel; })[0];
        if (!cd) return;
        var cbal = custBal(cd).balance;
        if (cbal !== 0) { toast(balText(cbal) + ' irukku — settle pannina dhaan delete'); return; }
        if (await appConfirm(cd.name + ' delete pannava? Pazhaya bills safe.')) {
          state.customers = state.customers.filter(function (x) { return x.id !== cd.id; });
          audit('customer-delete', cd.name); save(); renderAll(); }
        return; }
      if ((el = e.target.closest('[data-exp-edit]'))) {
        var ex = state.expenses.filter(function (x) { return x.id === el.dataset.expEdit; })[0];
        if (ex) { var ef = $('expenseForm'); field(ef,'expenseId').value = ex.id;
          ef.category.value = ex.category; ef.amount.value = ex.amount;
          ef.method.value = ex.method || 'cash'; ef.note.value = ex.note || '';
          ef.scrollIntoView({ behavior: 'smooth' }); }
        return; }
      if ((el = e.target.closest('[data-sup-edit]'))) {
        var se = state.suppliers.filter(function (x) { return x.id === el.dataset.supEdit; })[0];
        if (se) { var sf = $('supplierForm'); field(sf,'supplierId').value = se.id;
          field(sf,'name').value = se.name; sf.phone.value = se.phone || '';
          sf.gstin.value = se.gstin || ''; sf.address.value = se.address || '';
          sf.openingBalance.value = se.openingBalance || 0;
          $('supplierFormTitle').textContent = 'Edit Supplier';
          sf.scrollIntoView({ behavior: 'smooth' }); }
        return; }
      if ((el = e.target.closest('[data-sup-del]'))) {
        var sd = state.suppliers.filter(function (x) { return x.id === el.dataset.supDel; })[0];
        if (!sd) return;
        var sbal = supBal(sd).balance;
        if (sbal !== 0) { toast(balText(sbal, 'supplier') + ' irukku — settle pannina dhaan delete'); return; }
        if (await appConfirm(sd.name + ' delete pannava? Purchase history safe.')) {
          state.suppliers = state.suppliers.filter(function (x) { return x.id !== sd.id; });
          audit('supplier-delete', sd.name); save(); renderAll(); }
        return; }
      if ((el = e.target.closest('[data-sup-ledger]'))) { openSupplier(el.dataset.supLedger); return; }
      if ((el = e.target.closest('[data-pur-del]'))) {
        var pd = state.purchases.filter(function (x) { return x.id === el.dataset.purDel; })[0];
        if (pd && await appConfirm(pd.purchaseNo + ' delete pannava? Stock-la irundhu purchase qty koraiyum.')) {
          state.products = C.applyStock(state.products, pd.items);
          state.purchases = state.purchases.filter(function (x) { return x.id !== pd.id; });
          audit('purchase-delete', pd.purchaseNo + ' ' + money(pd.total));
          save(); renderAll(); toast('Purchase delete aayiduchu'); }
        return; }
      if ((el = e.target.closest('[data-staff-edit]'))) {
        var ste = state.staff.filter(function (x) { return x.id === el.dataset.staffEdit; })[0];
        if (ste) { var stf = $('staffForm'); field(stf,'staffId').value = ste.id;
          field(stf,'name').value = ste.name; stf.pin.value = '';
          $('staffFormTitle').textContent = 'Edit Staff (pudhu PIN podunga)';
          stf.scrollIntoView({ behavior: 'smooth' }); }
        return; }
      if ((el = e.target.closest('[data-sup-pay]'))) { openSupplier(el.dataset.supPay); return; }
      if ((el = e.target.closest('[data-est-share]'))) {
        var e1 = state.estimates.filter(function (x) { return x.id === el.dataset.estShare; })[0];
        if (e1) shareText(estimateText(e1), 'Estimate ' + e1.estimateNo); return; }
      if ((el = e.target.closest('[data-est-print]'))) {
        var e2 = state.estimates.filter(function (x) { return x.id === el.dataset.estPrint; })[0];
        if (e2) { showTextReceipt(estimateText(e2));
          setTimeout(function () { window.print(); }, 250); } return; }
      if ((el = e.target.closest('[data-est-convert]')) || (el = e.target.closest('[data-est-edit]'))) {
        var isEdit = !!e.target.closest('[data-est-edit]');
        var e3 = state.estimates.filter(function (x) { return x.id === (isEdit ? el.dataset.estEdit : el.dataset.estConvert); })[0];
        if (!e3 || e3.converted) { toast('Indha estimate already bill aayiduchu'); return; }
        if (cart.length && !(await appConfirm('Cart-la items irukku. Estimate open panna cart replace aagum. Continue?'))) return;
        resetBillControls(); cart = C.estimateToCart(e3);
        $('deliveryCharge').value = e3.deliveryCharge || 0; $('orderType').value = e3.orderType || '';
        $('discountValue').value = e3.discountValue || 0;
        $('discountType').value = e3.discountType || 'amount';
        $('loyaltyUse').value = e3.loyaltyUse || 0;
        $('gstToggle').checked = !!e3.gstEnabled;
        if (e3.customerId) $('billCustomer').value = e3.customerId;
        pendingEstimateId = isEdit ? null : e3.id;
        goto('billing'); renderAll();
        toast(isEdit ? 'Estimate edit — cart-la maathi pudhu Estimate tap pannunga' : 'Estimate bill-a convert aayiduchu');
        return; }
      if ((el = e.target.closest('[data-est-dup]'))) {
        var ed = state.estimates.filter(function (x) { return x.id === el.dataset.estDup; })[0];
        if (ed) { var copy = JSON.parse(JSON.stringify(ed));
          copy.id = uid('est'); copy.estimateNo = C.estimateNumber(state.settings.estimateSeq++);
          copy.converted = false; copy.createdAt = new Date().toISOString();
          state.estimates.push(copy); save(); renderAll(); toast('Estimate copy ' + copy.estimateNo); }
        return; }
      if ((el = e.target.closest('[data-est-del]'))) {
        state.estimates = state.estimates.filter(function (x) { return x.id !== el.dataset.estDel; });
        save(); renderAll(); return; }
      if ((el = e.target.closest('[data-table]'))) {
        activeTable = Number(el.dataset.table); renderTables(); return; }
      if ((el = e.target.closest('[data-table-del]'))) {
        if (activeTable) { state.tableOrders[activeTable].splice(Number(el.dataset.tableDel), 1);
          save(); renderTables(); } return; }
      if ((el = e.target.closest('[data-staff-del]'))) {
        if (!(await appConfirm('Staff delete pannava?'))) return;
        state.staff = state.staff.filter(function (x) { return x.id !== el.dataset.staffDel; });
        save(); renderAll(); return; }
      if (e.target.closest('.pr-del')) {
        e.target.closest('.purchase-row').remove(); updatePurchaseTotal(); return; }
      if ((el = e.target.closest('[data-exp-del]'))) {
        state.expenses = state.expenses.filter(function (x) { return x.id !== el.dataset.expDel; });
        save(); renderAll(); return; }
    });

    var searchT = null;
    $('searchInput').oninput = function () {
      $('productGrid').classList.add('searching');
      clearTimeout(searchT);
      searchT = setTimeout(function () { renderCatalog();
        $('productGrid').classList.remove('searching'); }, 140);
    };
    $('searchInput').addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var p = C.findByCode(state.products, this.value);
      if (p) { addToCart(p); this.value = ''; renderCatalog(); toast(p.name + ' add aayiduchu'); }
    });
    $('productSearch').oninput = renderProducts;
    $('customerSearch').oninput = renderCustomers;
    $('historySearch').oninput = renderHistory;
    $('scanBtn').onclick = scanBarcode;
    $('lowStockCard').onclick = function () { goto('products'); };
    $('expiryCard').onclick = function () { goto('products'); };
    $('khataDueCard').onclick = function () { goto('khata'); };
    $('discountValue').oninput = renderCart;
    $('discountType').onchange = renderCart;
    $('gstToggle').onchange = function () {
      if (!ownerOnly()) { $('gstToggle').checked = !!state.settings.gstEnabled;
        toast('Cashier GST setting maatha mudiyaadhu'); renderCart(); return; }
      state.settings.gstEnabled = $('gstToggle').checked; save(); renderCart();
      if (this.checked && !(state.settings.gstPercent > 0)) {
        toast('GST % Setup-la podunga, illana GST add aagadhu'); } };
    $('clearCart').onclick = clearCart;
    $('holdBtn').onclick = function () {
      if (!cart.length) { toast('Bill empty'); return; }
      state.heldBills.push({ items: cart, total: cartCalc().total,
        discountValue: Number($('discountValue').value) || 0,
        discountType: $('discountType').value, customerId: $('billCustomer').value || null,
        loyaltyUse: Number($('loyaltyUse').value) || 0, gstEnabled: $('gstToggle').checked,
        tableNo: activeTable, deliveryCharge: Number($('deliveryCharge').value) || 0,
        orderType: $('orderType').value, heldAt: new Date().toISOString() });
      save(); clearCart(); toast('Bill hold panniyachu'); };
    $('payCash').onclick = function () { openPay('cash'); };
    $('payUpi').onclick = function () { openPay('upi'); };
    $('payKhata').onclick = function () { openPay('credit'); };
    $('payCard').onclick = function () { openPay('card'); };
    $('deliveryCharge').oninput = renderCart;
    $('orderType').onchange = function () {
      if (this.value === 'Delivery' && !(Number($('deliveryCharge').value) > 0)) {
        $('deliveryCharge').value = state.settings.deliveryCharge || 0; }
      renderCart(); };
    $('cashReceived').oninput = updateBalance;
    $('confirmPay').onclick = confirmBill;
    $('successNew').onclick = function () { $('successModal').classList.add('hidden'); goto('billing'); };
    $('successPrint').onclick = function () { if (lastBill) { $('successModal').classList.add('hidden'); showReceipt(lastBill); setTimeout(function () { window.print(); }, 250); } };
    $('successShare').onclick = function () { if (lastBill) shareText(receiptText(lastBill), 'Bill ' + lastBill.billNo); };
    $('printReceipt').onclick = function () { window.print(); };
    $('shareReceipt').onclick = function () { if (receiptShare) shareText(receiptShare, 'KadaiBill'); };

    $('addProductBtn').onclick = function () { openProduct(null); };
    $('productPhotoRemove').onclick = function () {
      field($('productForm'),'image').value = '';
      setPhotoPreview('', field($('productForm'),'name').value); };
    $('productPhotoFile').onchange = function (e) {
      var file = e.target.files[0]; e.target.value = '';
      if (!file) return;
      if (!/^image\//.test(file.type)) { toast('Image file podunga'); return; }
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        var max = 480, scale = Math.min(1, max / Math.max(img.width, img.height));
        var canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        var data = canvas.toDataURL('image/jpeg', 0.72);
        if (data.length > 220000) data = canvas.toDataURL('image/jpeg', 0.5);
        if (data.length > 300000) { toast('Photo romba perusu, chinna photo podunga'); return; }
        field($('productForm'),'image').value = data;
        setPhotoPreview(data, '');
        toast('Photo ready — Save tap pannunga');
      };
      img.onerror = function () { URL.revokeObjectURL(url); toast('Photo padikka mudiyala'); };
      img.src = url;
    };
    $('quickAddProduct').onclick = function () { goto('products'); openProduct(null); };
    $('productForm').onsubmit = function (e) {
      e.preventDefault();
      if (submitBusy.product) return; submitBusy.product = true;
      setTimeout(function () { submitBusy.product = false; }, 700);
      var f = e.target;
      var p = { id: field(f,'id').value || uid('p'), name: field(f,'name').value.trim(),
        price: Number(f.price.value), costPrice: f.costPrice.value === '' ? null : Number(f.costPrice.value),
        category: f.category.value.trim() || 'Other',
        stock: f.stock.value === '' ? null : Number(f.stock.value),
        lowStockAt: f.lowStockAt.value === '' ? 5 : Number(f.lowStockAt.value),
        code: f.code.value.trim(), unit: f.unit.value,
        offerPrice: f.offerPrice.value === '' ? null : Number(f.offerPrice.value),
        buyX: Number(f.buyX.value) || 0, getY: Number(f.getY.value) || 0,
        expiryDate: f.expiryDate.value, batch: f.batch.value.trim(),
        comboItems: f.comboItems.value.trim(), hsn: f.hsn.value.trim(),
        image: field(f,'image').value || '', favourite: f.favourite.checked };
      var err = C.validateProduct(p);
      if (!err && p.code && state.products.some(function (x) {
          return x.id !== p.id && String(x.code || '').toLowerCase() === p.code.toLowerCase(); })) {
        err = 'Indha barcode/code vera product-ku already irukku';
      }
      if (!err && !ownerOnly() && field(f,'id').value) err = 'Cashier product edit panna mudiyaadhu. Owner login pannunga.';
      if (err) { $('productError').textContent = err; return; }
      var idx = state.products.findIndex(function (x) { return x.id === p.id; });
      if (idx >= 0) { p.sample = state.products[idx].sample && p.image === state.products[idx].image;
        if (state.products[idx].price !== p.price) audit('price-change', p.name + ' ' + state.products[idx].price + ' -> ' + p.price);
        state.products[idx] = p; }
      else state.products.push(p);
      save(); $('productModal').classList.add('hidden'); renderAll(); toast('Product save aayiduchu');
    };
    $('stockForm').onsubmit = function (e) {
      e.preventDefault();
      if (!ownerOnly()) { toast('Cashier stock change panna mudiyaadhu'); return; }
      var stockId = field(e.target,'id').value;
      var adjProd = state.products.filter(function (x) { return x.id === stockId; })[0];
      if (!adjProd || !(Number(e.target.delta.value) !== 0)) { toast('Stock qty podunga (+ / −)'); return; }
      if (adjProd.stock == null) { toast('Indha product stock track pannala. Edit-la stock podunga.'); return; }
      state.products = C.adjustStock(state.products, stockId, Number(e.target.delta.value));
      audit('stock-adjust', (adjProd ? adjProd.name : '') + ' ' + e.target.delta.value);
      save(); $('stockModal').classList.add('hidden'); renderAll(); toast('Stock update aayiduchu');
    };

    function openCustomer(existing) {
      var f = $('customerForm'); f.reset();
      $('customerModalTitle').textContent = existing ? 'Edit Customer' : 'Add Customer';
      field(f,'customerId').value = existing ? existing.id : '';
      f.openingBalance.disabled = !ownerOnly();
      if (existing) { field(f,'name').value = existing.name; f.phone.value = existing.phone || '';
        f.gstin.value = existing.gstin || ''; f.dueDate.value = existing.dueDate || '';
        f.address.value = existing.address || '';
        f.openingBalance.value = existing.openingBalance || 0; }
      $('customerModal').classList.remove('hidden');
    }
    window.__openCustomer = openCustomer;
    $('addCustomerBtn').onclick = function () { openCustomer(null); };
    $('addCustomerQuick').onclick = function () { openCustomer(null); };
    $('khataEdit').onclick = function () {
      var c = state.customers.filter(function (x) { return x.id === khataCustomerId; })[0];
      if (c) { $('khataModal').classList.add('hidden'); openCustomer(c); } };
    $('customerForm').onsubmit = async function (e) {
      e.preventDefault();
      var f = e.target, existingId = field(f,'customerId').value;
      var c = { id: existingId || uid('cust'), name: field(f,'name').value.trim(),
        phone: f.phone.value.trim(), gstin: f.gstin.value.trim().toUpperCase(),
        dueDate: f.dueDate.value, address: f.address.value.trim(),
        openingBalance: C.round2(Number(f.openingBalance.value) || 0),
        createdAt: new Date().toISOString() };
      if (!c.name) return;
      if (c.gstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(c.gstin)) {
        toast('GSTIN format sari illa'); return; }
      var dup = state.customers.filter(function (x) {
        return x.id !== c.id && c.phone && x.phone === c.phone; })[0];
      if (dup && !(await appConfirm('Indha phone-la ' + dup.name + ' already irukaanga. Continue pannava?'))) return;
      var idx = state.customers.findIndex(function (x) { return x.id === c.id; });
      if (idx >= 0 && !ownerOnly()) c.openingBalance = state.customers[idx].openingBalance || 0;
      if (idx >= 0) { c.points = state.customers[idx].points || 0;
        c.createdAt = state.customers[idx].createdAt; state.customers[idx] = c; }
      else { c.points = 0; state.customers.push(c); }
      save();
      $('customerModal').classList.add('hidden'); renderAll();
      $('billCustomer').value = c.id; renderCart(); toast(c.name + ' save aayiduchu');
    };
    $('khataModeBaaki').onclick = function () { setKhataMode('baaki'); $('khataAmount').focus(); };
    $('khataModePayment').onclick = function () { setKhataMode('payment'); $('khataAmount').focus(); };
    $('khataAmount').oninput = updateKhataPreview;
    $('khataCancelEdit').onclick = function () { setKhataMode(khataMode); };
    $('supplierModeBaaki').onclick = function () { setSupplierMode('baaki'); $('supplierAmount').focus(); };
    $('supplierModePayment').onclick = function () { setSupplierMode('payment'); $('supplierAmount').focus(); };
    $('supplierAmount').oninput = updateSupplierPreview;
    $('supplierCancelEdit').onclick = function () { setSupplierMode(supplierMode); };
    $('khataPayForm').onsubmit = async function (e) {
      e.preventDefault();
      if (busy) return;
      var amt = C.round2(Number(e.target.amount.value));
      if (!(amt > 0) || !khataCustomerId) { toast('Amount podunga'); return; }
      var mode = field(e.target, 'mode').value;
      var editId = field(e.target, 'entryId').value;
      var editKind = field(e.target, 'entryKind').value;
      var note = e.target.note.value.trim();
      if (editId) {
        var rows = editKind === 'baaki' ? state.khataAdjustments : state.payments;
        var entry = rows.filter(function (x) { return x.id === editId; })[0];
        if (!entry) { toast('Entry kedaikkala'); return; }
        entry.amount = amt; entry.note = note;
        if (editKind === 'payment') entry.method = e.target.method.value;
        audit('ledger-edit', 'customer ' + editKind + ' ' + money(amt));
        busy = true; setTimeout(function () { busy = false; }, 500);
        save(); renderAll(); openKhata(khataCustomerId);
        toast('Entry update aayiduchu, balance recalc aayiduchu');
        return;
      }
      if (mode === 'payment') {
        var balNow = custBalById(khataCustomerId).balance;
        if (amt > Math.max(0, balNow) && !(await appConfirm(
            balNow > 0 ? 'Baaki ' + money(balNow) + ' settle aagum. Adhigam ' + money(amt - balNow) + ' advance-a record pannava?'
                       : 'Baaki illa. ' + money(amt) + ' advance-a record pannava?'))) return;
      }
      busy = true; setTimeout(function () { busy = false; }, 500);
      if (mode === 'baaki') {
        state.khataAdjustments.push({ id: uid('kadj'), customerId: khataCustomerId,
          amount: amt, note: note, createdAt: new Date().toISOString() });
        audit('khata-baaki-add', money(amt));
      } else {
        state.payments.push({ id: uid('pay'), customerId: khataCustomerId, amount: amt,
          method: e.target.method.value, note: note, createdAt: new Date().toISOString() });
        audit('khata-payment', money(amt) + ' minus');
      }
      save(); renderAll(); openKhata(khataCustomerId);
      toast(mode === 'baaki' ? 'Baaki add aayiduchu (+)' : 'Payment minus aayiduchu (−)');
    };
    $('supplierPayForm').onsubmit = async function (e) {
      e.preventDefault();
      if (busy) return;
      var amt = C.round2(Number(e.target.amount.value));
      if (!(amt > 0) || !supplierId) { toast('Amount podunga'); return; }
      var mode = field(e.target, 'mode').value;
      var editId = field(e.target, 'entryId').value;
      var editKind = field(e.target, 'entryKind').value;
      var note = e.target.note.value.trim();
      if (editId) {
        var rows = editKind === 'baaki' ? state.supplierAdjustments : state.supplierPayments;
        var entry = rows.filter(function (x) { return x.id === editId; })[0];
        if (!entry) { toast('Entry kedaikkala'); return; }
        entry.amount = amt; entry.note = note;
        if (editKind === 'payment') entry.method = e.target.method.value;
        audit('ledger-edit', 'supplier ' + editKind + ' ' + money(amt));
        busy = true; setTimeout(function () { busy = false; }, 500);
        save(); renderAll(); openSupplier(supplierId);
        toast('Entry update aayiduchu, balance recalc aayiduchu');
        return;
      }
      if (mode === 'payment') {
        var balNow = supBalById(supplierId).balance;
        if (amt > Math.max(0, balNow) && !(await appConfirm(
            balNow > 0 ? 'Payable ' + money(balNow) + ' settle aagum. Adhigam ' + money(amt - balNow) + ' advance-a record pannava?'
                       : 'Payable illa. ' + money(amt) + ' advance-a record pannava?'))) return;
      }
      busy = true; setTimeout(function () { busy = false; }, 500);
      if (mode === 'baaki') {
        state.supplierAdjustments.push({ id: uid('sadj'), supplierId: supplierId,
          amount: amt, note: note, createdAt: new Date().toISOString() });
        audit('supplier-baaki-add', money(amt));
      } else {
        state.supplierPayments.push({ id: uid('suppay'), supplierId: supplierId, amount: amt,
          method: e.target.method.value, note: note, createdAt: new Date().toISOString() });
        audit('supplier-payment', money(amt) + ' minus');
      }
      save(); renderAll(); openSupplier(supplierId);
      toast(mode === 'baaki' ? 'Purchase baaki add aayiduchu (+)' : 'Payment minus aayiduchu (−)');
    };
    $('supplierStatement').onclick = function () {
      var x = state.suppliers.filter(function (v) { return v.id === supplierId; })[0];
      if (!x) return;
      var bal = supBal(x);
      var lines = [state.settings.shopName, 'Supplier Statement — ' + x.name, '----------------'];
      C.supplierLedger(x.id, state.purchases, state.supplierPayments,
        { openingBalance: x.openingBalance, openingAt: x.createdAt, adjustments: state.supplierAdjustments })
        .forEach(function (r) {
          lines.push(new Date(r.at).toLocaleDateString('en-IN') + ' ' + r.label + ' ' +
            (r.type === 'credit' ? '+' : '−') + money(r.amount) + ' · ' + balText(r.balanceAfter, 'supplier')); });
      lines.push('----------------', balText(bal.balance, 'supplier'), 'Nandri!');
      showTextReceipt(lines.join('\n'));
    };
    $('supplierEdit').onclick = function () {
      var x = state.suppliers.filter(function (v) { return v.id === supplierId; })[0];
      if (!x) return;
      $('supplierModal').classList.add('hidden'); goto('more', 'purchases');
      var sf = $('supplierForm'); field(sf,'supplierId').value = x.id;
      field(sf,'name').value = x.name; sf.phone.value = x.phone || '';
      sf.gstin.value = x.gstin || ''; sf.address.value = x.address || '';
      sf.openingBalance.value = x.openingBalance || 0;
      $('supplierFormTitle').textContent = 'Edit Supplier';
      sf.scrollIntoView({ behavior: 'smooth' });
    };
    $('khataStatement').onclick = function () {
      var c = state.customers.filter(function (x) { return x.id === khataCustomerId; })[0];
      if (!c) return;
      var bal = custBal(c);
      var lines = [state.settings.shopName, 'Khata Statement — ' + c.name,
        c.phone || '', '----------------'];
      C.customerLedger(c.id, state.bills, state.payments, state.returns,
        { openingBalance: c.openingBalance, openingAt: c.createdAt, adjustments: state.khataAdjustments }).forEach(function (r) {
        lines.push(new Date(r.at).toLocaleDateString('en-IN') + ' ' + r.label + ' ' +
          (r.type === 'credit' ? '+' : '−') + money(r.amount) + ' · ' + balText(r.balanceAfter)); });
      lines.push('----------------', balText(bal.balance) + (bal.balance < 0 ? ' (adutha bill-la adjust aagum)' : ''),
        'Loyalty points: ' + (c.points || 0), 'Nandri!');
      showTextReceipt(lines.join('\n'));
    };
    $('khataRemind').onclick = function () {
      var c = state.customers.filter(function (x) { return x.id === khataCustomerId; })[0];
      if (!c) return;
      var bal = custBal(c).balance;
      if (bal <= 0) { toast(bal < 0 ? 'Advance ' + money(-bal) + ' irukku — reminder thevai illa' : 'Baaki illa, settled'); return; }
      shareText('Vanakkam ' + c.name + ', ' + state.settings.shopName + '-la unga khata baaki ' +
        money(bal) + '. Mudinja seekiram settle pannunga. Nandri!', 'Khata reminder');
    };

    $('duplicateLast').onclick = async function () {
      var last = state.bills.filter(function (b) { return b.status !== 'void'; }).slice(-1)[0];
      if (!last) { toast('Repeat panna bill illa'); return; }
      if (cart.length && !(await appConfirm('Cart replace aagum. Continue?'))) return;
      resetBillControls(); cart = C.estimateToCart(last);
      if (last.customerId) $('billCustomer').value = last.customerId;
      goto('billing'); renderCart(); renderCatalog(); toast('Last bill copy aayiduchu');
    };

    function reportRange(from, to) {
      $('reportFrom').value = from ? C.localISODate(from) : '';
      $('reportTo').value = to ? C.localISODate(to) : '';
      renderReports();
    }
    $('reportFrom').onchange = function () {
      if ($('reportFrom').value && $('reportTo').value && $('reportFrom').value > $('reportTo').value) {
        toast('From date To date vida perusu — maathiten');
        var tmp = $('reportFrom').value; $('reportFrom').value = $('reportTo').value; $('reportTo').value = tmp;
      }
      renderReports(); };
    $('reportTo').onchange = $('reportFrom').onchange;
    $('reportToday').onclick = function () { var n = new Date(); reportRange(n, n); };
    $('reportWeek').onclick = function () {
      var n = new Date(); reportRange(new Date(n.getFullYear(), n.getMonth(), n.getDate() - 6), n); };
    $('reportMonth').onclick = function () {
      var n = new Date(); reportRange(new Date(n.getFullYear(), n.getMonth(), 1), n); };
    $('reportAll').onclick = function () { reportRange(null, null); };
    function reportText() {
      var from = $('reportFrom').value || null, to = $('reportTo').value || null;
      var rep = C.report(state.bills, from, to, state.returns);
      var exp = C.expenseTotal(state.expenses, from, to);
      return [state.settings.shopName + ' — Sales Report',
        (from || 'Start') + ' to ' + (to || 'Today'), '----------------',
        'Total Sales: ' + money(rep.total), 'Bills: ' + rep.billCount,
        'Cash: ' + money(rep.cash) + ' · UPI: ' + money(rep.upi) +
        ' · Card: ' + money(rep.card || 0) + ' · Khata: ' + money(rep.credit),
        'Returns: ' + money(rep.returnsTotal), 'Expenses: ' + money(exp),
        'Profit: ' + (rep.profit != null ? money(rep.profit) : '—'),
        'Net Profit: ' + (rep.profit != null ? money(rep.profit - exp) : '—'),
        'GST: ' + money(rep.gst) + ' (CGST ' + money(rep.cgst) + ' + SGST ' + money(rep.sgst) + ')',
        'Top: ' + rep.topProducts.map(function (x) { return x.name + ' ' + money(x.amount); }).join(', '),
        'KadaiBill Pro · Thulasidhas'].join('\n');
    }
    $('shareReport').onclick = function () { shareText(reportText(), 'Sales Report'); };
    $('printReport').onclick = function () {
      showTextReceipt(reportText()); setTimeout(function () { window.print(); }, 250); };

    $('expenseForm').onsubmit = function (e) {
      e.preventDefault();
      var amt = C.round2(Number(e.target.amount.value));
      if (!(amt > 0)) { toast('Expense amount podunga'); return; }
      var expId = field(e.target,'expenseId').value;
      var exp = { id: expId || uid('exp'), category: e.target.category.value,
        amount: amt, note: e.target.note.value.trim(), method: e.target.method.value,
        createdAt: new Date().toISOString() };
      var eidx = state.expenses.findIndex(function (x) { return x.id === exp.id; });
      if (eidx >= 0) { exp.createdAt = state.expenses[eidx].createdAt; state.expenses[eidx] = exp; }
      else state.expenses.push(exp);
      save(); e.target.reset(); field(e.target,'expenseId').value = '';
      renderAll(); toast('Expense save aayiduchu');
    };
    ['dayCloseDate','openingCash','cashCounted'].forEach(function (id) {
      $(id).oninput = renderDayClose; $(id).onchange = renderDayClose; });
    $('shareDayClose').onclick = function () {
      shareText(dayCloseText(currentDayClose()), 'Day Close'); };
    $('printDayClose').onclick = function () {
      var dc = currentDayClose();
      showTextReceipt(dayCloseText(dc));
      setTimeout(function () { window.print(); }, 250);
    };

    $('settingsForm').onsubmit = function (e) {
      e.preventDefault();
      var f = e.target, s = state.settings;
      ['shopName','phone','address','upiId','gstin','footer','printWidth','pin']
        .forEach(function (k) { s[k] = f[k].value.trim(); });
      if (!s.shopName) { toast('Shop name podunga'); return; }
      if (s.upiId && !C.upiString(s.upiId, s.shopName, 1, 'x')) {
        toast('UPI ID format sari illa (e.g. shop@okhdfcbank)'); return; }
      if (s.gstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(s.gstin.toUpperCase())) {
        toast('GSTIN format sari illa'); return; }
      s.gstin = s.gstin.toUpperCase();
      if (s.pin && !/^\d{4,8}$/.test(s.pin)) { toast('Owner PIN 4-8 digits irukkanum'); return; }
      if (s.pin && state.staff.some(function (x) { return x.pin === s.pin; })) {
        toast('Indha PIN staff use panraanga, vera PIN podunga'); return; }
      var plink = f.paymentLink.value.trim();
      if (plink && !C.validPaymentLink(plink)) { toast('Payment link https:// la start aaganum'); shake(f.paymentLink); return; }
      s.paymentLink = C.validPaymentLink(plink) || '';
      s.gstPercent = C.clamp(f.gstPercent.value, 0, 100);
      s.loyaltyPer100 = Math.max(0, Number(f.loyaltyPer100.value) || 0);
      s.loyaltyPointValue = Math.max(0, Number(f.loyaltyPointValue.value) || 0);
      s.deliveryCharge = Math.max(0, Number(f.deliveryCharge.value) || 0);
      s.openingCash = Math.max(0, Number(f.openingCash.value) || 0);
      s.darkMode = f.darkMode.checked; s.bigFont = f.bigFont.checked; s.roundOff = f.roundOff.checked;
      if (!s.pin) s.staffEnabled = false;
      $('openingCash').value = s.openingCash;
      save(); renderAll(); $('settingsMsg').textContent = 'Save aayiduchu ✓';
      setTimeout(function () { $('settingsMsg').textContent = ''; }, 2500);
    };
    $('loadPreset').onclick = async function () {
      if (!ownerOnly()) { toast('Cashier preset load panna mudiyaadhu'); return; }
      var type = $('presetSelect').value;
      if (!(await appConfirm(type + ' SAMPLE products load pannava? Ippo irukka products replace aagum. Bills/khata safe.'))) return;
      state.products = JSON.parse(JSON.stringify(C.SHOP_PRESETS[type]));
      cart = []; state.settings.shopType = type;
      save(); renderAll(); toast(type + ' sample products load aayiduchu');
    };
    $('exportBtn').onclick = function () {
      var done = btnLoading($('exportBtn'), 'Backup ready aagudhu…'); setTimeout(done, 900);
      state.settings.lastBackupAt = new Date().toISOString(); save();
      var blob = new Blob([backupText()], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'kadaibill-backup-' + C.localISODate(new Date()) + '.json';
      a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 800);
    };
    $('importFile').onchange = function (e) {
      var file = e.target.files[0]; if (!file) return;
      toast('Backup import aagudhu…');
      file.text().then(async function (txt) {
        var parsed;
        try { parsed = JSON.parse(txt); } catch (err) { toast('Backup file sari illa (JSON illa)'); return; }
        var verr = C.validateBackup(parsed);
        if (verr) { toast(verr); return; }
        if (!(await appConfirm('Backup import panna ippo irukka data replace aagum. Continue pannava?'))) return;
        try { localStorage.setItem('kadaibill-before-import', JSON.stringify(state)); } catch (e) {}
        state = C.migrate(parsed); cart = []; activeTable = null;
        currentUser = { name: 'Owner', role: 'owner' };
        save(); fillSettings(); renderAll(); toast('Backup import aayiduchu');
        if (state.settings.pin) $('lockScreen').classList.remove('hidden');
      }).catch(function () { toast('File padikka mudiyala'); });
      e.target.value = '';
    };
    $('resetBtn').onclick = async function () {
      if (!ownerOnly()) { toast('Cashier reset panna mudiyaadhu'); return; }
      if (!(await appConfirm('Demo data reset pannava? Ella bills, khata, products pogum.'))) return;
      state = C.migrate(null); cart = []; save(); fillSettings(); renderAll(); toast('Reset aayiduchu');
    };
    $('langToggle').onclick = function () {
      state.settings.lang = state.settings.lang === 'ta' ? 'en' : 'ta';
      save(); renderAll();
    };
    document.addEventListener('change', function (e) {
      if (e.target.matches('[data-qtyinput]')) {
        cart.forEach(function (i) { if (i.id === e.target.dataset.qtyinput) {
          var q = Math.max(0, Number(e.target.value) || 0);
          i.qty = ['kg','litre'].indexOf(i.unit || 'pc') >= 0 ? C.round2(q) : Math.round(q);
        } });
        cart = cart.filter(function (i) { return i.qty > 0; });
        renderCart(); renderCatalog();
      }
      if (e.target.matches('.return-qty')) updateReturnAmount();
      if (e.target.closest('.purchase-row')) updatePurchaseTotal();
    });
    document.addEventListener('input', function (e) {
      if (e.target.matches('.return-qty')) updateReturnAmount();
      if (e.target.closest && e.target.closest('.purchase-row')) updatePurchaseTotal();
      if (['splitCash','splitUpi','splitKhata','splitCard'].indexOf(e.target.id) >= 0) updateSplitMsg();
    });
    $('loyaltyUse').oninput = renderCart;
    $('billCustomer').onchange = renderCart;
    $('globalSearch').oninput = globalSearchRender;
    $('backupNowBtn').onclick = shareBackup;
    $('shareBackupBtn').onclick = shareBackup;
    $('darkToggle').onclick = function () {
      state.settings.darkMode = !state.settings.darkMode; save();
      document.body.classList.toggle('dark', state.settings.darkMode); renderAll(); };
    $('payUpiApp').onclick = function () {
      if (!gatewayUri) { toast('UPI ID Setup-la podunga'); return; }
      var done = btnLoading($('payUpiApp'), 'UPI app open aagudhu…');
      setTimeout(done, 1200);
      window.location.href = gatewayUri;
    };
    $('payLinkBtn').onclick = function () {
      var link = C.validPaymentLink(state.settings.paymentLink);
      if (!link) { toast('Payment link Setup-la podunga'); return; }
      var done = btnLoading($('payLinkBtn'), 'Payment link open aagudhu…');
      setTimeout(done, 1200);
      window.open(link, '_blank', 'noopener');
    };
    $('payFailed').onclick = async function () {
      if (!(await appConfirm('Payment failed/cancel-nu mark panni bill cancel pannava? Bill save aagadhu, cart apdiye irukkum.'))) return;
      clearInterval(gatewayTimer);
      $('payStatusText').textContent = 'Payment failed / cancelled';
      $('payStatus').classList.add('failed');
      setTimeout(function () { $('payModal').classList.add('hidden');
        $('payStatus').classList.remove('failed'); toast('Payment cancel aayiduchu — cart safe'); }, 450);
    };
    $('paySplit').onclick = openSplit;
    $('confirmSplit').onclick = function () {
      var r = cartCalc(), v = C.validateSplit(r.total, splitFromForm());
      if (!v.ok) { toast(v.error); updateSplitMsg(); return; }
      if (v.split.credit > 0 && !$('billCustomer').value) { toast('Khata split-ku customer select pannunga'); return; }
      confirmBill(v.split);
    };
    $('makeEstimate').onclick = function () {
      if (submitBusy.estimate) return; submitBusy.estimate = true;
      setTimeout(function () { submitBusy.estimate = false; }, 900);
      if (!cart.length) { toast('Add a product first'); return; }
      var r = cartCalc(), cust = selectedCustomer();
      var est = { id: uid('est'), estimateNo: C.estimateNumber(state.settings.estimateSeq++),
        items: cart.map(function (i) { return Object.assign({}, i); }),
        subtotal: r.subtotal, discountAmt: r.discountAmt,
        discountValue: Number($('discountValue').value) || 0, discountType: $('discountType').value,
        loyaltyUse: Number($('loyaltyUse').value) || 0, gstEnabled: $('gstToggle').checked,
        validTill: C.localISODate(new Date(Date.now() + 7 * 86400000)), note: '',
        gstAmt: r.gstAmt,
        cgst: r.cgst, sgst: r.sgst, total: r.total,
        customerId: cust ? cust.id : null, customerName: cust ? cust.name : '',
        converted: false, deliveryCharge: Number($('deliveryCharge').value) || 0,
        orderType: $('orderType').value, createdAt: new Date().toISOString() };
      state.estimates.push(est); save(); renderAll();
      toast('Estimate ' + est.estimateNo + ' ready — More > Estimates');
      shareText(estimateText(est), 'Estimate ' + est.estimateNo);
    };
    $('confirmReturn').onclick = function () {
      var b = state.bills.filter(function (x) { return x.id === returnBillId; })[0];
      var items = returnItemsFromForm();
      if (busy) return;
      if (!b || !items.length) { toast('Return qty podunga'); return; }
      busy = true; setTimeout(function () { busy = false; }, 800);
      var calc = C.calcReturn(b, items, state.returns);
      var method = $('returnMethod').value;
      if (method === 'khata' && !b.customerId) { toast('Khata adjust-ku customer bill venum'); return; }
      var tender = C.billPayments(b);
      var tenderCap = method === 'khata' ? tender.credit : (tender[method] || 0);
      var priorSame = state.returns.filter(function (r) { return r.billId === b.id && r.refundMethod === method; })
        .reduce(function (s, r) { return s + (Number(r.amount) || 0); }, 0);
      if (calc.amount > Math.max(0, C.round2(tenderCap - priorSame)) + 0.009) {
        toast('Indha method-la bill-la ' + money(Math.max(0, tenderCap - priorSame)) +
          ' dhaan irukku. Refund method maathunga.'); return; }
      if (!(calc.amount > 0)) { toast('Return amount illa'); return; }
      state.returns.push({ id: uid('ret'), billId: b.id, billNo: b.billNo, items: items,
        amount: calc.amount, gstAmt: calc.gstAmt, profitAmt: calc.profitAmt,
        refundMethod: method, reason: $('returnReason').value.trim(),
        customerId: b.customerId, customerName: b.customerName,
        cashier: currentUser.name, createdAt: new Date().toISOString() });
      state.products = C.restock(state.products, items);
      if (b.customerId && b.total > 0) {
        var rc = state.customers.filter(function (x) { return x.id === b.customerId; })[0];
        if (rc) { var frac = Math.min(1, calc.amount / b.total);
          rc.points = Math.max(0, (rc.points || 0)
            - Math.round((b.loyaltyPointsEarned || 0) * frac)
            + Math.round((b.loyaltyPointsUsed || 0) * frac)); }
      }
      audit('return', b.billNo + ' refund ' + money(calc.amount) + ' (' + method + ')');
      save(); $('returnModal').classList.add('hidden'); renderAll();
      toast('Return done — refund ' + money(calc.amount));
    };
    $('supplierForm').onsubmit = function (e) {
      e.preventDefault();
      var f = e.target, sid = field(f,'supplierId').value;
      var sup = { id: sid || uid('sup'), name: field(f,'name').value.trim(),
        phone: f.phone.value.trim(), gstin: f.gstin.value.trim().toUpperCase(),
        address: f.address.value.trim(),
        openingBalance: C.round2(Number(f.openingBalance.value) || 0),
        createdAt: new Date().toISOString() };
      if (!sup.name) return;
      if (sup.gstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(sup.gstin)) {
        toast('Supplier GSTIN format sari illa'); return; }
      var sidx = state.suppliers.findIndex(function (x) { return x.id === sup.id; });
      if (sidx >= 0) { sup.createdAt = state.suppliers[sidx].createdAt; state.suppliers[sidx] = sup;
        state.purchases.forEach(function (x) { if (x.supplierId === sup.id) x.supplierName = sup.name; }); }
      else state.suppliers.push(sup);
      save(); e.target.reset(); field(f,'supplierId').value = '';
      $('supplierFormTitle').textContent = 'Add Supplier';
      renderAll(); toast('Supplier save aayiduchu');
    };
    $('addPurchaseRow').onclick = function () {
      $('purchaseRows').insertAdjacentHTML('beforeend', purchaseRowHTML()); };
    $('purchaseForm').onsubmit = function (e) {
      e.preventDefault();
      if (submitBusy.purchase) return; submitBusy.purchase = true;
      setTimeout(function () { submitBusy.purchase = false; }, 900);
      var items = purchaseItemsFromForm();
      var sup = state.suppliers.filter(function (x) { return x.id === e.target.supplierId.value; })[0];
      if (!sup) { toast('Supplier add/select pannunga'); return; }
      if (!items.length) { toast('Purchase item podunga'); return; }
      if (items.some(function (i) { return !(i.qty > 0) || i.purchasePrice < 0; })) {
        toast('Purchase qty / price sari illa'); return; }
      var total = C.purchaseTotal(items);
      var paidRaw = Math.max(0, Number(e.target.paid.value) || 0);
      if (paidRaw > total) { toast('Paid amount purchase total vida adhigam — advance-na supplier page-la Payment Paid podunga'); return; }
      var paid = paidRaw;
      state.purchases.push({ id: uid('pur'),
        purchaseNo: 'PUR' + String(state.settings.purchaseSeq++).padStart(4, '0'),
        supplierId: sup.id, supplierName: sup.name, items: items, total: total, paid: paid,
        paidMethod: e.target.paidMethod.value,
        note: e.target.note.value.trim(), createdAt: new Date().toISOString() });
      state.products = C.applyPurchase(state.products, items);
      audit('purchase', sup.name + ' ' + money(total));
      save(); e.target.reset(); $('purchaseRows').innerHTML = purchaseRowHTML();
      renderAll(); toast('Purchase save — stock add aayiduchu');
    };
    $('tableCountInput').onchange = function () {
      var want = Math.max(1, Math.min(50, Number(this.value) || 8));
      var maxOccupied = Math.max.apply(null, [0].concat(Object.keys(state.tableOrders).map(Number)));
      if (want < maxOccupied) { toast('Table ' + maxOccupied + '-la order irukku, count korakka mudiyaadhu');
        this.value = state.settings.tableCount; return; }
      state.settings.tableCount = want;
      save(); renderTables(); };
    $('tableAddItem').onclick = function () {
      if (!activeTable) { toast('Table select pannunga'); return; }
      var prod = state.products.filter(function (x) { return x.id === $('tableProduct').value; })[0];
      if (!prod) return;
      var qty = Number($('tableQty').value);
      if (!(qty > 0)) { toast('Qty podunga'); return; }
      var order = state.tableOrders[activeTable] = state.tableOrders[activeTable] || [];
      var hit = order.filter(function (i) { return i.id === prod.id; })[0];
      if (hit) hit.qty = C.round2(hit.qty + qty);
      else order.push({ id: prod.id, name: prod.name, price: prod.price, costPrice: prod.costPrice,
        qty: qty, unit: prod.unit || 'pc', offerPrice: prod.offerPrice, buyX: prod.buyX || 0, getY: prod.getY || 0 });
      save(); renderTables(); toast('Table ' + activeTable + '-la item add aayiduchu');
    };
    $('tableKot').onclick = function () {
      if (!activeTable || !tableOrder(activeTable).length) { toast('Table order empty'); return; }
      var rel = $('receipt');
      rel.className = 'receipt ' + (state.settings.printWidth === '58' ? 'w58' : 'w80');
      rel.innerHTML = '<pre style="white-space:pre-wrap;font:inherit">' + esc(kotText(activeTable)) + '</pre>';
      $('receiptModal').classList.remove('hidden');
      setTimeout(function () { window.print(); }, 250);
    };
    $('tableSettle').onclick = async function () {
      if (!activeTable || !tableOrder(activeTable).length) { toast('Table order empty'); return; }
      if (cart.length && activeTable == null) { toast('Cart-la items irukku'); return; }
      if (cart.length && !(await appConfirm('Cart replace aagum. Continue?'))) return;
      var settleTable = activeTable;
      resetBillControls(); activeTable = settleTable;
      cart = C.estimateToCart({ items: tableOrder(activeTable) });
      goto('billing'); renderCart(); renderCatalog();
      toast('Table ' + activeTable + ' bill ready');
    };
    $('tableClear').onclick = async function () {
      if (!activeTable || !tableOrder(activeTable).length) { toast('Table empty'); return; }
      if (!(await appConfirm('Table ' + activeTable + ' order clear pannava?'))) return;
      delete state.tableOrders[activeTable]; save(); renderTables(); toast('Table clear aayiduchu'); };
    $('tableTransfer').onclick = async function () {
      if (!activeTable || !tableOrder(activeTable).length) { toast('Table order empty'); return; }
      var toIn = await appPrompt('Endha table-ku transfer? (1-' + state.settings.tableCount + ')', '');
      if (toIn === null) return;
      var to = Math.floor(Number(toIn));
      if (!(to >= 1 && to <= state.settings.tableCount) || to === activeTable) { toast('Table number sari illa'); return; }
      if (tableOrder(to).length && !(await appConfirm('Table ' + to + '-la order irukku. Merge pannava?'))) return;
      var merged = C.estimateToCart({ items: tableOrder(to).concat(tableOrder(activeTable)) });
      state.tableOrders[to] = merged; delete state.tableOrders[activeTable];
      activeTable = to; save(); renderTables(); toast('Table ' + to + '-ku transfer aayiduchu'); };
    $('staffForm').onsubmit = function (e) {
      e.preventDefault();
      var pin = e.target.pin.value.trim();
      if (!/^\d{4,8}$/.test(pin)) { toast('PIN 4-8 digits irukkanum'); return; }
      if (pin === state.settings.pin || state.staff.some(function (x) {
          return x.pin === pin && x.id !== field(e.target,'staffId').value; })) {
        toast('Indha PIN already use-la irukku, vera PIN podunga'); return; }
      var f = e.target, staffId = field(f,'staffId').value;
      var staffName = field(f,'name').value.trim();
      if (!staffName) { toast('Staff name podunga'); return; }
      if (state.staff.some(function (x) { return x.id !== staffId && x.name.toLowerCase() === staffName.toLowerCase(); })) {
        toast('Indha peru-la staff already irukaanga'); return; }
      var stIdx = state.staff.findIndex(function (x) { return x.id === staffId; });
      if (stIdx >= 0) state.staff[stIdx] = { id: staffId, name: staffName, pin: pin, role: 'cashier' };
      else state.staff.push({ id: uid('staff'), name: staffName, pin: pin, role: 'cashier' });
      audit(stIdx >= 0 ? 'staff-edit' : 'staff-add', staffName);
      save(); e.target.reset(); field(f,'staffId').value = '';
      $('staffFormTitle').textContent = 'Add Staff';
      renderAll(); toast('Cashier save aayiduchu');
    };
    $('staffEnabledToggle').onchange = function () {
      if (this.checked && !state.settings.pin) {
        this.checked = false;
        toast('Mudhal-la Setup-la Owner PIN podunga, apram staff ON pannunga'); return; }
      state.settings.staffEnabled = this.checked; save(); renderAll();
      toast(this.checked ? 'Staff login ON' : 'Staff login OFF');
    };
    $('switchUserBtn').onclick = function () {
      if (!state.settings.pin) { toast('Owner PIN set pannala'); return; }
      $('lockScreen').classList.remove('hidden'); $('lockPin').focus(); };
    $('exportProductsCsv').onclick = function () {
      download('kadaibill-products.csv', '\uFEFF' + C.productsToCSV(state.products), 'text/csv'); };
    $('importProductsCsv').onchange = function (e) {
      if (!ownerOnly()) { toast('Cashier CSV import panna mudiyaadhu'); e.target.value = ''; return; }
      var file = e.target.files[0]; if (!file) return;
      file.text().then(function (txt) {
        var parsed = C.parseProductsCSV(txt);
        if (!parsed.products.length) { toast('CSV-la product illa'); return; }
        parsed.products.forEach(function (np) {
          var existing = state.products.filter(function (x) {
            return x.name.toLowerCase() === np.name.toLowerCase(); })[0];
          if (existing) { var keep = { image: existing.image, favourite: existing.favourite,
              buyX: existing.buyX, getY: existing.getY, lowStockAt: existing.lowStockAt,
              comboItems: existing.comboItems, sample: existing.sample };
            Object.assign(existing, np, keep); }
          else state.products.push(Object.assign({ id: uid('p') }, np));
        });
        audit('products-csv-import', parsed.products.length + ' products');
        save(); renderAll();
        toast(parsed.products.length + ' products import aayiduchu' +
          (parsed.errors.length ? ' · ' + parsed.errors.length + ' row skip' : ''));
      });
      e.target.value = '';
    };
    $('printLabels').onclick = function () {
      if (!state.products.length) { toast('Products illa'); return; }
      showTextReceipt(state.products.map(function (x) {
        return x.name + '\n' + money(C.effectivePrice(x)) + ' / ' + (x.unit || 'pc') +
          (x.code ? '\nCode: ' + x.code : '') + '\n----------------'; }).join('\n'));
      setTimeout(function () { window.print(); }, 250); };
    $('reorderShare').onclick = function () {
      var low = C.lowStock(state.products);
      if (!low.length) { toast('Low stock onnum illa'); return; }
      shareText(state.settings.shopName + ' — Reorder List\n' + low.map(function (x) {
        return x.name + ' — stock ' + x.stock + ' ' + (x.unit || 'pc'); }).join('\n'), 'Reorder List'); };
    $('auditSearch').oninput = renderAudit;
    $('exportAuditCsv').onclick = function () {
      download('kadaibill-audit.csv', '\uFEFF' + C.toCSV(['Date','Action','Detail','Who'],
        state.audit.map(function (a) { return [a.createdAt, a.action, a.detail, a.who]; })), 'text/csv'); };
    $('exportSalesCsv').onclick = function () {
      download('kadaibill-sales.csv', '\uFEFF' + C.salesToCSV(state.bills, state.returns), 'text/csv'); };
    $('exportGstrCsv').onclick = function () {
      download('kadaibill-gstr1.csv', '\uFEFF' + C.gstr1CSV(state.bills, state.settings.gstin), 'text/csv'); };
    $('appDialogOk').onclick = function () {
      closeDialog($('appDialogInput').classList.contains('hidden') ? true : $('appDialogInput').value); };
    $('appDialogCancel').onclick = function () {
      closeDialog($('appDialogInput').classList.contains('hidden') ? false : null); };
    $('appDialogInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') $('appDialogOk').click(); });
    $('sbPayBtn').onclick = function () {
      var panel = document.querySelector('.cart-panel');
      if (panel) { panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        panel.classList.remove('flash'); void panel.offsetWidth; panel.classList.add('flash'); } };
    $('userChip').onclick = function () {
      if (!state.settings.pin) { toast('Owner PIN set pannala'); return; }
      $('lockScreen').classList.remove('hidden'); $('lockPin').focus(); };
    $('unlockBtn').onclick = tryUnlock;
    $('lockPin').addEventListener('keydown', function (e) { if (e.key === 'Enter') tryUnlock(); });
  }
  function tryUnlock() {
    if (Date.now() < lockUntil) {
      $('lockError').textContent = 'Konjam wait pannunga (' +
        Math.ceil((lockUntil - Date.now()) / 1000) + ' sec)'; return; }
    var pin = $('lockPin').value;
    if (state.settings.pin && pin === state.settings.pin) {
      currentUser = { name: 'Owner', role: 'owner' };
    } else {
      var staff = state.settings.staffEnabled
        ? state.staff.filter(function (x) { return x.pin === pin; })[0] : null;
      if (!staff) {
        lockAttempts++;
        if (lockAttempts >= 5) { lockUntil = Date.now() + 30000; lockAttempts = 0;
          $('lockError').textContent = '5 wrong PIN — 30 sec wait pannunga'; }
        else $('lockError').textContent = 'Wrong PIN';
        return; }
      currentUser = { name: staff.name, role: 'cashier' };
    }
    lockAttempts = 0;
    $('lockScreen').classList.add('hidden'); $('lockPin').value = '';
    $('lockError').textContent = ''; renderAll();
    toast('Vanakkam ' + currentUser.name);
  }

  load();
  bind();
  fillSettings();
  resetBillControls();
  renderAll();
  if (loadWarning) setTimeout(function () { toast(loadWarning); }, 400);
  if (state.settings.pin) $('lockScreen').classList.remove('hidden');
  (function hideSplash() {
    var sp = $('splash'); if (!sp) return;
    var seen = false;
    try { seen = !!sessionStorage.getItem('kb-splash-seen');
      sessionStorage.setItem('kb-splash-seen', '1'); } catch (e) {}
    setTimeout(function () { sp.classList.add('splash-hide');
      setTimeout(function () { sp.remove(); }, 350); }, seen ? 120 : 750);
  })();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
