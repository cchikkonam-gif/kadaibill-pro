/* KadaiBill Pro v2 — app logic. Developed by Thulasidhas. Data: this device only (localStorage). */
(function () {
  'use strict';
  var C = window.SBPCore;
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
      enterPin:'Enter PIN', unlock:'Unlock' },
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
      enterPin:'PIN போடவும்', unlock:'திற' }
  };
  var CAT_COLORS = { 'Tea & Snacks':'#f97316', 'Grocery':'#159947', 'Drinks':'#175cd3',
    'Household':'#9333ea', 'Services':'#db2777', 'Other':'#64748b' };

  var state, cart = [], activeCat = 'All', payMethod = 'cash', lastBill = null, khataCustomerId = null;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]; }); }
  function money(n) { return '₹' + (Number(n) || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 }); }
  function money2(n) { return '₹' + (Number(n) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function uid(p) { return p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function t(k) { return (I18N[state.settings.lang] || I18N.en)[k] || I18N.en[k] || k; }
  function toast(msg) { var el = $('toast'); el.textContent = msg; el.classList.remove('hidden');
    clearTimeout(el._t); el._t = setTimeout(function () { el.classList.add('hidden'); }, 2600); }

  function load() {
    var raw = null;
    try { raw = localStorage.getItem(KEY2) || localStorage.getItem(KEY1); } catch (e) {}
    var parsed = null;
    if (raw) { try { parsed = JSON.parse(raw); } catch (e) {} }
    state = C.migrate(parsed);
    save();
  }
  function save() { try { localStorage.setItem(KEY2, JSON.stringify(state)); } catch (e) {} }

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
      return s + Math.max(0, C.khataBalance(c.id, state.bills, state.payments).balance); }, 0));
  }
  function renderDashboard() {
    var today = new Date();
    var rep = C.report(state.bills, today, today);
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
    var low = C.lowStock(state.products);
    $('lowStockCard').classList.toggle('hidden', !low.length);
    $('lowStockCount').textContent = low.length;
    $('lowStockList').innerHTML = low.slice(0, 6).map(function (p) {
      return '<div class="row"><span>' + esc(p.name) + '</span><span class="stock-low">' +
        esc(p.stock) + ' left</span></div>'; }).join('');
    $('homeChart').innerHTML = chartHTML(C.last7Days(state.bills));
    var recent = state.bills.slice(-5).reverse();
    $('homeRecent').innerHTML = recent.length ? recent.map(function (b) {
      return '<div class="row"><span>' + esc(b.billNo) + '<div class="sub-text">' +
        esc(b.customerName || 'Walk-in') + ' · ' + new Date(b.createdAt).toLocaleTimeString('en-IN', { hour:'numeric', minute:'2-digit' }) +
        '</div></span><span><strong>' + money(b.total) + '</strong> ' +
        '<span class="method-tag method-' + (b.status === 'void' ? 'void' : b.method) + '">' +
        (b.status === 'void' ? 'void' : b.method) + '</span></span></div>';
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
    $('productGrid').innerHTML = rows.map(function (p) {
      var inCart = cart.filter(function (i) { return i.id === p.id; })[0];
      var low = p.stock != null && Number(p.stock) <= (p.lowStockAt != null ? p.lowStockAt : 5);
      return '<button class="tile" data-add="' + esc(p.id) + '">' +
        (p.sample ? '<span class="sample-tag">SAMPLE</span>' : '') +
        '<span class="cat-dot" style="background:' + (CAT_COLORS[p.category] || '#64748b') + '"></span>' +
        '<span class="t-name">' + esc(p.name) + '</span>' +
        (p.stock != null ? '<span class="t-stock' + (low ? ' low' : '') + '">Stock: ' + esc(p.stock) + '</span>' : '') +
        '<span class="t-price">' + money(p.price) + '</span>' +
        (inCart ? '<span class="in-cart">' + inCart.qty + '</span>' : '') + '</button>';
    }).join('');
    renderHeld();
  }
  function renderHeld() {
    var row = $('heldRow');
    row.classList.toggle('hidden', !state.heldBills.length);
    row.innerHTML = state.heldBills.map(function (h, i) {
      return '<button class="held-chip" data-held="' + i + '">Held bill ' + (i + 1) + ' · ' +
        h.items.reduce(function (s, it) { return s + it.qty; }, 0) + ' items · ' + money(h.total) + '</button>';
    }).join('');
  }
  function cartCalc(cash) {
    return C.calcBill(cart, { type: $('discountType').value, value: Number($('discountValue').value) || 0 },
      state.settings.gstPercent, $('gstToggle').checked, cash || 0);
  }
  function renderCart() {
    var count = cart.reduce(function (s, i) { return s + i.qty; }, 0);
    $('cartCount').textContent = count;
    $('cartItems').innerHTML = cart.length ? cart.map(function (it) {
      return '<div class="cart-line"><div class="cl-name">' + esc(it.name) +
        '<small>' + money(it.price) + ' × ' + it.qty + '</small></div>' +
        '<div class="qty-ctrl"><button data-dec="' + esc(it.id) + '">−</button><span>' + it.qty +
        '</span><button data-inc="' + esc(it.id) + '">+</button></div>' +
        '<div class="cl-amt">' + money(it.price * it.qty) + '</div></div>';
    }).join('') : '<p class="empty">' + esc(t('tapProduct')) + '</p>';
    var r = cartCalc();
    $('subTotal').textContent = money2(r.subtotal);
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
    $('grandTotal').textContent = money2(r.total);
  }
  function addToCart(p) {
    var hit = cart.filter(function (i) { return i.id === p.id; })[0];
    if (hit) hit.qty++;
    else cart.push({ id: p.id, name: p.name, price: Number(p.price), costPrice: p.costPrice, qty: 1 });
    renderCart(); renderCatalog();
  }
  function clearCart() {
    cart = []; $('discountValue').value = 0; $('billCustomer').value = '';
    renderCart(); renderCatalog();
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
    $('cashBox').classList.toggle('hidden', method !== 'cash');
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
      $('payTitle').textContent = 'UPI QR';
      $('confirmPay').textContent = t('paymentReceived');
      var uri = C.upiString(state.settings.upiId, state.settings.shopName, r.total,
        C.billNumber(state.settings.billSeq));
      if (uri && window.qrcode) {
        var qr = window.qrcode(0, 'M'); qr.addData(uri); qr.make();
        $('qrBox').innerHTML = qr.createSvgTag({ cellSize: 6, margin: 8, scalable: true });
        $('qrBox').classList.remove('hidden');
        $('upiText').textContent = state.settings.upiId;
        $('payNote').textContent = 'Customer scan panni pay panna sollunga. UPI app-la money vandhadha paathu confirm pannunga (auto-check illa).';
      } else {
        $('upiText').textContent = 'UPI ID set pannala. Setup-la UPI ID podunga, QR varum.';
        $('payNote').textContent = 'QR illama cash/khata use pannalaam.';
      }
    } else {
      var cust = state.customers.filter(function (c) { return c.id === $('billCustomer').value; })[0];
      $('payTitle').textContent = 'Khata — ' + (cust ? cust.name : '');
      $('confirmPay').textContent = 'Add to Khata';
      var bal = cust ? C.khataBalance(cust.id, state.bills, state.payments).balance : 0;
      $('payNote').textContent = 'Ippo pay panna thevai illa. ' + (cust ? cust.name : '') +
        ' khata-la ' + money(r.total) + ' add aagum. Pazhaya baaki: ' + money(bal) + '.';
    }
    $('payModal').classList.remove('hidden');
  }
  function updateBalance() {
    var r = cartCalc(Number($('cashReceived').value) || 0);
    $('balanceAmt').textContent = money2(r.balance);
  }
  function confirmBill() {
    var r = cartCalc(Number($('cashReceived').value) || 0);
    var cust = state.customers.filter(function (c) { return c.id === $('billCustomer').value; })[0] || null;
    var bill = {
      id: uid('bill'), billNo: C.billNumber(state.settings.billSeq),
      items: cart.map(function (i) { return { id: i.id, name: i.name, price: i.price, costPrice: i.costPrice, qty: i.qty }; }),
      subtotal: r.subtotal, discountAmt: r.discountAmt, taxable: r.taxable,
      gstPercent: $('gstToggle').checked ? Number(state.settings.gstPercent) || 0 : 0,
      gstAmt: r.gstAmt, cgst: r.cgst, sgst: r.sgst, total: r.total,
      method: payMethod, status: 'paid',
      customerId: cust ? cust.id : null, customerName: cust ? cust.name : '',
      customerPhone: cust ? cust.phone : '',
      cashReceived: payMethod === 'cash' ? (Number($('cashReceived').value) || 0) : 0,
      balance: payMethod === 'cash' ? r.balance : 0,
      createdAt: new Date().toISOString(),
    };
    state.settings.billSeq++;
    state.bills.push(bill);
    state.products = C.applyStock(state.products, bill.items);
    lastBill = bill;
    save(); clearCart(); renderAll();
    $('payModal').classList.add('hidden');
    $('successAmount').textContent = money(bill.total);
    $('successMeta').textContent = bill.billNo + ' · ' +
      (bill.method === 'credit' ? 'Khata — ' + bill.customerName : bill.method.toUpperCase()) +
      (bill.balance > 0 ? ' · Balance ' + money(bill.balance) : '');
    $('successModal').classList.remove('hidden');
  }

  /* ---------- Receipt ---------- */
  function receiptHTML(b) {
    var s = state.settings;
    var rows = b.items.map(function (it) {
      return '<tr><td>' + esc(it.name) + '</td><td class="r-right">' + it.qty + ' × ' + money(it.price) +
        '</td><td class="r-right">' + money(it.price * it.qty) + '</td></tr>'; }).join('');
    return '<div class="r-center"><div class="r-logo">' + esc((s.shopName || 'S').charAt(0).toUpperCase()) + '</div>' +
      '<div class="r-shop">' + esc(s.shopName) + '</div>' +
      (s.address ? '<div>' + esc(s.address) + '</div>' : '') +
      (s.phone ? '<div>Ph: ' + esc(s.phone) + '</div>' : '') +
      (s.gstin ? '<div>GSTIN: ' + esc(s.gstin) + '</div>' : '') +
      (b.gstAmt ? '<div class="r-tax">TAX INVOICE</div>' : '') + '</div><hr>' +
      '<div>Bill: ' + esc(b.billNo) + '<br>Date: ' + new Date(b.createdAt).toLocaleString('en-IN') +
      (b.customerName ? '<br>Customer: ' + esc(b.customerName) + (b.customerPhone ? ' (' + esc(b.customerPhone) + ')' : '') : '') +
      '</div><hr><table>' + rows + '</table><hr><table>' +
      '<tr><td>Subtotal</td><td class="r-right">' + money2(b.subtotal) + '</td></tr>' +
      (b.discountAmt ? '<tr><td>Discount</td><td class="r-right">−' + money2(b.discountAmt) + '</td></tr>' : '') +
      (b.gstAmt ? '<tr><td>CGST ' + (b.gstPercent / 2) + '%</td><td class="r-right">' + money2(b.cgst) + '</td></tr>' +
        '<tr><td>SGST ' + (b.gstPercent / 2) + '%</td><td class="r-right">' + money2(b.sgst) + '</td></tr>' : '') +
      '<tr class="r-total"><td>TOTAL</td><td class="r-right">' + money2(b.total) + '</td></tr></table>' +
      '<div class="r-words">' + esc(C.amountInWords(b.total)) + '</div><hr>' +
      '<div>Paid via: ' + (b.method === 'credit' ? 'KHATA (pay later)' : b.method.toUpperCase()) +
      (b.cashReceived ? '<br>Cash received: ' + money2(b.cashReceived) + '<br>Balance: ' + money2(b.balance) : '') +
      (b.status === 'void' ? '<br><strong>*** VOID BILL ***</strong>' : '') + '</div><hr>' +
      '<div class="r-center">' + esc(s.footer || 'Thank you!') + '<br><small>KadaiBill Pro · Developed by Thulasidhas</small></div>';
  }
  function receiptText(b) {
    var s = state.settings;
    var lines = [s.shopName, 'Bill: ' + b.billNo, new Date(b.createdAt).toLocaleString('en-IN'), '----------------'];
    b.items.forEach(function (it) { lines.push(it.name + '  ' + it.qty + ' x ' + money(it.price) + ' = ' + money(it.price * it.qty)); });
    lines.push('----------------');
    if (b.discountAmt) lines.push('Discount: -' + money2(b.discountAmt));
    if (b.gstAmt) { lines.push('CGST: ' + money2(b.cgst)); lines.push('SGST: ' + money2(b.sgst)); }
    lines.push('TOTAL: ' + money2(b.total));
    lines.push(C.amountInWords(b.total));
    lines.push(b.method === 'credit' ? 'Khata (pay later) — ' + b.customerName : 'Paid via ' + b.method.toUpperCase());
    lines.push(s.footer || 'Thank you!');
    return lines.join('\n');
  }
  function showReceipt(b) {
    lastBill = b;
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
    var q = ($('productSearch').value || '').trim().toLowerCase();
    var rows = state.products.filter(function (p) {
      return !q || p.name.toLowerCase().includes(q) || String(p.code || '').toLowerCase().includes(q); });
    $('productList').innerHTML = rows.length ? rows.map(function (p) {
      var margin = p.costPrice != null ? C.round2(p.price - p.costPrice) : null;
      var low = p.stock != null && Number(p.stock) <= (p.lowStockAt != null ? p.lowStockAt : 5);
      return '<div class="item"><div class="avatar" style="background:' + (CAT_COLORS[p.category] || '#64748b') +
        '22;color:' + (CAT_COLORS[p.category] || '#64748b') + '">' + esc(p.name.charAt(0).toUpperCase()) + '</div>' +
        '<div class="grow"><div class="i-name">' + esc(p.name) + (p.sample ? ' <span class="badge">SAMPLE</span>' : '') + '</div>' +
        '<div class="i-sub">' + esc(p.category || '') + (p.code ? ' · Code ' + esc(p.code) : '') +
        (p.stock != null ? ' · <span class="' + (low ? 'stock-low' : '') + '">Stock ' + esc(p.stock) + '</span>' : '') +
        (margin != null ? ' · Profit ' + money(margin) + '/pc' : '') + '</div></div>' +
        '<div class="i-amt">' + money(p.price) + '<small>' +
        (p.costPrice != null ? 'Buy ' + money(p.costPrice) : '') + '</small></div>' +
        '<div class="item-actions"><button class="mini-btn" data-stock="' + esc(p.id) + '">Stock</button>' +
        '<button class="mini-btn" data-edit="' + esc(p.id) + '">Edit</button>' +
        '<button class="mini-btn danger" data-del="' + esc(p.id) + '">Del</button></div></div>';
    }).join('') : '<p class="empty">No products found.</p>';
  }
  function openProduct(p) {
    var f = $('productForm'); f.reset();
    $('productError').textContent = '';
    $('productModalTitle').textContent = p ? 'Edit Product' : 'Add Product';
    if (p) { f.id.value = p.id; f.name.value = p.name; f.price.value = p.price;
      f.costPrice.value = p.costPrice != null ? p.costPrice : ''; f.category.value = p.category || '';
      f.stock.value = p.stock != null ? p.stock : ''; f.lowStockAt.value = p.lowStockAt != null ? p.lowStockAt : 5;
      f.code.value = p.code || ''; }
    else { f.id.value = ''; f.lowStockAt.value = 5; }
    $('categoryList').innerHTML = C.CATEGORIES.map(function (c) { return '<option value="' + esc(c) + '">'; }).join('');
    $('productModal').classList.remove('hidden');
  }

  /* ---------- Khata / customers ---------- */
  function renderCustomers() {
    $('billCustomer').innerHTML = '<option value="">Walk-in customer</option>' + state.customers.map(function (c) {
      var bal = C.khataBalance(c.id, state.bills, state.payments).balance;
      return '<option value="' + esc(c.id) + '">' + esc(c.name) + (bal > 0 ? ' (baaki ' + money(bal) + ')' : '') + '</option>';
    }).join('');
    $('khataTotalDue').textContent = money(totalKhataDue());
    var q = ($('customerSearch').value || '').trim().toLowerCase();
    var rows = state.customers.filter(function (c) {
      return !q || c.name.toLowerCase().includes(q) || String(c.phone || '').includes(q); })
      .map(function (c) { return { c: c, bal: C.khataBalance(c.id, state.bills, state.payments) }; })
      .sort(function (a, b) { return b.bal.balance - a.bal.balance; });
    $('customerList').innerHTML = rows.length ? rows.map(function (r) {
      return '<div class="item" data-khata="' + esc(r.c.id) + '"><div class="avatar">' +
        esc(r.c.name.charAt(0).toUpperCase()) + '</div><div class="grow"><div class="i-name">' + esc(r.c.name) +
        '</div><div class="i-sub">' + esc(r.c.phone || 'No phone') + '</div></div>' +
        '<div class="i-amt ' + (r.bal.balance > 0 ? 'due' : 'settled') + '">' + money(r.bal.balance) +
        '<small>' + (r.bal.balance > 0 ? 'baaki' : 'settled') + '</small></div></div>';
    }).join('') : '<p class="empty">No customers yet. Add a customer, then bill on Khata.</p>';
  }
  function openKhata(id) {
    khataCustomerId = id;
    var c = state.customers.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    var bal = C.khataBalance(id, state.bills, state.payments);
    $('khataName').textContent = c.name;
    $('khataPhone').textContent = c.phone || '';
    $('khataBalance').textContent = money(bal.balance);
    var ledger = C.customerLedger(id, state.bills, state.payments).slice().reverse();
    $('khataLedger').innerHTML = ledger.length ? ledger.map(function (r) {
      return '<div class="row"><span>' + esc(r.label) + '<small>' +
        new Date(r.at).toLocaleString('en-IN', { day:'numeric', month:'short', hour:'numeric', minute:'2-digit' }) +
        ' · Baaki ' + money(r.balanceAfter) + '</small></span>' +
        '<span class="' + (r.type === 'credit' ? 'plus' : 'minus') + '">' +
        (r.type === 'credit' ? '+' : '−') + money(r.amount) + '</span></div>';
    }).join('') : '<p class="empty">No khata entries yet.</p>';
    $('khataModal').classList.remove('hidden');
  }

  /* ---------- History / reports / expenses / day close ---------- */
  function renderHistory() {
    var rows = C.searchBills(state.bills.slice().reverse(), $('historySearch').value);
    $('historyList').innerHTML = rows.length ? rows.map(function (b) {
      return '<div class="item"><div class="grow"><div class="i-name">' + esc(b.billNo) +
        ' <span class="method-tag method-' + (b.status === 'void' ? 'void' : b.method) + '">' +
        (b.status === 'void' ? 'void' : b.method) + '</span></div>' +
        '<div class="i-sub">' + new Date(b.createdAt).toLocaleString('en-IN') + ' · ' +
        esc(b.customerName || 'Walk-in') + ' · ' + b.items.length + ' items</div></div>' +
        '<div class="i-amt">' + money(b.total) + '</div>' +
        '<div class="item-actions"><button class="mini-btn" data-receipt="' + esc(b.id) + '">Bill</button>' +
        (b.status !== 'void' ? '<button class="mini-btn danger" data-void="' + esc(b.id) + '">Void</button>' : '') +
        '</div></div>';
    }).join('') : '<p class="empty">No bills found.</p>';
  }
  function renderReports() {
    var from = $('reportFrom').value || null, to = $('reportTo').value || null;
    var rep = C.report(state.bills, from, to);
    var exp = C.expenseTotal(state.expenses, from, to);
    $('repTotal').textContent = money(rep.total);
    $('repBills').textContent = rep.billCount;
    $('repCash').textContent = money(rep.cash);
    $('repUpi').textContent = money(rep.upi);
    $('repCredit').textContent = money(rep.credit);
    $('repProfit').textContent = rep.profit != null ? money(rep.profit) : '—';
    $('repExpenses').textContent = money(exp);
    $('repNet').textContent = rep.profit != null ? money(rep.profit - exp) : '—';
    $('repCgst').textContent = money(rep.cgst);
    $('repSgst').textContent = money(rep.sgst);
    $('repGst').textContent = money(rep.gst);
    var tot = Math.max(1, rep.cash + rep.upi + rep.credit);
    $('splitCash').style.width = (rep.cash / tot * 100) + '%';
    $('splitUpi').style.width = (rep.upi / tot * 100) + '%';
    $('splitCredit').style.width = (rep.credit / tot * 100) + '%';
    $('reportChart').innerHTML = chartHTML(C.last7Days(state.bills));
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
        '</div><div class="i-sub">' + new Date(e.createdAt).toLocaleString('en-IN') +
        (e.note ? ' · ' + esc(e.note) : '') + '</div></div>' +
        '<div class="i-amt">' + money(e.amount) + '</div>' +
        '<div class="item-actions"><button class="mini-btn danger" data-exp-del="' + esc(e.id) + '">Del</button></div></div>';
    }).join('') : '<p class="empty">No expenses yet.</p>';
  }
  function dayCloseText(dc) {
    return [state.settings.shopName + ' — Day Close (Z Report)',
      dc.date.toLocaleDateString('en-IN'), '----------------',
      'Bills: ' + dc.billCount + (dc.voidCount ? ' (void ' + dc.voidCount + ')' : ''),
      'Total Sales: ' + money(dc.totalSales), 'Cash: ' + money(dc.cash), 'UPI: ' + money(dc.upi),
      'Khata given: ' + money(dc.creditGiven), 'Khata collected: ' + money(dc.creditCollected),
      'Expenses: ' + money(dc.expenses),
      'Profit: ' + (dc.profit != null ? money(dc.profit) : '—'),
      'Net Profit: ' + (dc.netProfit != null ? money(dc.netProfit) : '—'),
      'Cash in hand: ' + money(dc.cashInHand),
      'GST: ' + money(dc.gst) + ' (CGST ' + money(dc.cgst) + ' + SGST ' + money(dc.sgst) + ')',
      'KadaiBill Pro · Developed by Thulasidhas'].join('\n');
  }
  function renderDayClose() {
    var dc = C.dayClose(state.bills, state.payments, state.expenses, new Date());
    function kv(k, v, strong) {
      return '<div class="kv"><span>' + k + '</span><strong' + (strong ? ' style="color:var(--orange-d);font-size:17px"' : '') + '>' + v + '</strong></div>';
    }
    $('dayCloseCard').innerHTML =
      '<div class="card-head"><h3>Day Close — ' + dc.date.toLocaleDateString('en-IN') + '</h3><span class="badge">Z REPORT</span></div>' +
      kv('Bills', dc.billCount + (dc.voidCount ? ' (void ' + dc.voidCount + ')' : '')) +
      kv('Total Sales', money(dc.totalSales), true) +
      kv('Cash', money(dc.cash)) + kv('UPI', money(dc.upi)) +
      kv('Khata given today', money(dc.creditGiven)) +
      kv('Khata collected today', money(dc.creditCollected)) +
      kv('Expenses', money(dc.expenses)) +
      kv('Profit', dc.profit != null ? money(dc.profit) : '—') +
      kv('Net Profit', dc.netProfit != null ? money(dc.netProfit) : '—', true) +
      kv('Cash in hand', money(dc.cashInHand)) +
      kv('GST (CGST + SGST)', money(dc.gst) + ' (' + money(dc.cgst) + ' + ' + money(dc.sgst) + ')');
    return dc;
  }

  /* ---------- Settings ---------- */
  function fillSettings() {
    var f = $('settingsForm'), s = state.settings;
    ['shopName','phone','address','upiId','gstin','gstPercent','footer','printWidth','pin']
      .forEach(function (k) { if (f[k]) f[k].value = s[k] != null ? s[k] : ''; });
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
    document.addEventListener('click', function (e) {
      var el;
      if ((el = e.target.closest('[data-goto]'))) { goto(el.dataset.goto, el.dataset.sub); return; }
      if ((el = e.target.closest('[data-close]'))) { $(el.dataset.close).classList.add('hidden'); return; }
      if ((el = e.target.closest('[data-cat]'))) { activeCat = el.dataset.cat; renderCatalog(); return; }
      if ((el = e.target.closest('[data-add]'))) {
        var p = state.products.filter(function (x) { return x.id === el.dataset.add; })[0];
        if (p) addToCart(p); return; }
      if ((el = e.target.closest('[data-inc]'))) {
        cart.forEach(function (i) { if (i.id === el.dataset.inc) i.qty++; });
        renderCart(); renderCatalog(); return; }
      if ((el = e.target.closest('[data-dec]'))) {
        cart.forEach(function (i) { if (i.id === el.dataset.dec) i.qty--; });
        cart = cart.filter(function (i) { return i.qty > 0; });
        renderCart(); renderCatalog(); return; }
      if ((el = e.target.closest('[data-held]'))) {
        var h = state.heldBills.splice(Number(el.dataset.held), 1)[0];
        if (h) { cart = h.items; $('discountValue').value = h.discountValue || 0;
          $('discountType').value = h.discountType || 'amount';
          if (h.customerId) $('billCustomer').value = h.customerId; }
        save(); renderCart(); renderCatalog(); toast('Held bill resume aayiduchu'); return; }
      if ((el = e.target.closest('[data-quick]'))) {
        $('cashReceived').value = el.dataset.quick; updateBalance(); return; }
      if ((el = e.target.closest('[data-edit]'))) {
        openProduct(state.products.filter(function (x) { return x.id === el.dataset.edit; })[0]); return; }
      if ((el = e.target.closest('[data-del]'))) {
        if (confirm('Delete this product?')) {
          state.products = state.products.filter(function (x) { return x.id !== el.dataset.del; });
          save(); renderAll(); } return; }
      if ((el = e.target.closest('[data-stock]'))) {
        var sp = state.products.filter(function (x) { return x.id === el.dataset.stock; })[0];
        if (sp) { var f = $('stockForm'); f.reset(); f.id.value = sp.id;
          $('stockTitle').textContent = sp.name + ' — Stock';
          $('stockCurrent').textContent = sp.stock != null ? sp.stock : 'not tracked';
          $('stockModal').classList.remove('hidden'); } return; }
      if ((el = e.target.closest('[data-khata]'))) { openKhata(el.dataset.khata); return; }
      if ((el = e.target.closest('[data-receipt]'))) {
        var b = state.bills.filter(function (x) { return x.id === el.dataset.receipt; })[0];
        if (b) showReceipt(b); return; }
      if ((el = e.target.closest('[data-void]'))) {
        if (confirm('Void this bill? Reports-la count aagadhu.')) {
          state.bills.forEach(function (x) { if (x.id === el.dataset.void) x.status = 'void'; });
          save(); renderAll(); toast('Bill void aayiduchu'); } return; }
      if ((el = e.target.closest('[data-exp-del]'))) {
        state.expenses = state.expenses.filter(function (x) { return x.id !== el.dataset.expDel; });
        save(); renderAll(); return; }
    });

    $('searchInput').oninput = renderCatalog;
    $('productSearch').oninput = renderProducts;
    $('customerSearch').oninput = renderCustomers;
    $('historySearch').oninput = renderHistory;
    $('scanBtn').onclick = scanBarcode;
    $('discountValue').oninput = renderCart;
    $('discountType').onchange = renderCart;
    $('gstToggle').onchange = function () {
      state.settings.gstEnabled = $('gstToggle').checked; save(); renderCart(); };
    $('clearCart').onclick = clearCart;
    $('holdBtn').onclick = function () {
      if (!cart.length) { toast('Bill empty'); return; }
      state.heldBills.push({ items: cart, total: cartCalc().total,
        discountValue: Number($('discountValue').value) || 0,
        discountType: $('discountType').value, customerId: $('billCustomer').value || null,
        heldAt: new Date().toISOString() });
      save(); clearCart(); toast('Bill hold panniyachu'); };
    $('payCash').onclick = function () { openPay('cash'); };
    $('payUpi').onclick = function () { openPay('upi'); };
    $('payKhata').onclick = function () { openPay('credit'); };
    $('cashReceived').oninput = updateBalance;
    $('confirmPay').onclick = confirmBill;
    $('successNew').onclick = function () { $('successModal').classList.add('hidden'); goto('billing'); };
    $('successPrint').onclick = function () { if (lastBill) { $('successModal').classList.add('hidden'); showReceipt(lastBill); setTimeout(function () { window.print(); }, 250); } };
    $('successShare').onclick = function () { if (lastBill) shareText(receiptText(lastBill), 'Bill ' + lastBill.billNo); };
    $('printReceipt').onclick = function () { window.print(); };
    $('shareReceipt').onclick = function () { if (lastBill) shareText(receiptText(lastBill), 'Bill ' + lastBill.billNo); };

    $('addProductBtn').onclick = function () { openProduct(null); };
    $('quickAddProduct').onclick = function () { goto('products'); openProduct(null); };
    $('productForm').onsubmit = function (e) {
      e.preventDefault();
      var f = e.target;
      var p = { id: f.id.value || uid('p'), name: f.name.value.trim(),
        price: Number(f.price.value), costPrice: f.costPrice.value === '' ? null : Number(f.costPrice.value),
        category: f.category.value.trim() || 'Other',
        stock: f.stock.value === '' ? null : Number(f.stock.value),
        lowStockAt: f.lowStockAt.value === '' ? 5 : Number(f.lowStockAt.value),
        code: f.code.value.trim() };
      var err = C.validateProduct(p);
      if (err) { $('productError').textContent = err; return; }
      var idx = state.products.findIndex(function (x) { return x.id === p.id; });
      if (idx >= 0) { p.sample = state.products[idx].sample; state.products[idx] = p; }
      else state.products.push(p);
      save(); $('productModal').classList.add('hidden'); renderAll(); toast('Product save aayiduchu');
    };
    $('stockForm').onsubmit = function (e) {
      e.preventDefault();
      state.products = C.adjustStock(state.products, e.target.id.value, Number(e.target.delta.value));
      save(); $('stockModal').classList.add('hidden'); renderAll(); toast('Stock update aayiduchu');
    };

    function openCustomer() { $('customerForm').reset(); $('customerModal').classList.remove('hidden'); }
    $('addCustomerBtn').onclick = openCustomer;
    $('addCustomerQuick').onclick = openCustomer;
    $('customerForm').onsubmit = function (e) {
      e.preventDefault();
      var c = { id: uid('cust'), name: e.target.name.value.trim(), phone: e.target.phone.value.trim(),
        createdAt: new Date().toISOString() };
      if (!c.name) return;
      state.customers.push(c); save();
      $('customerModal').classList.add('hidden'); renderAll();
      $('billCustomer').value = c.id; toast(c.name + ' add aayiduchu');
    };
    $('khataPayForm').onsubmit = function (e) {
      e.preventDefault();
      var amt = Number(e.target.amount.value);
      if (!(amt > 0) || !khataCustomerId) return;
      state.payments.push({ id: uid('pay'), customerId: khataCustomerId, amount: amt,
        method: e.target.method.value, createdAt: new Date().toISOString() });
      save(); e.target.reset(); renderAll(); openKhata(khataCustomerId);
      toast('Payment record aayiduchu');
    };
    $('khataRemind').onclick = function () {
      var c = state.customers.filter(function (x) { return x.id === khataCustomerId; })[0];
      if (!c) return;
      var bal = C.khataBalance(c.id, state.bills, state.payments).balance;
      shareText('Vanakkam ' + c.name + ', ' + state.settings.shopName + '-la unga khata baaki ' +
        money(bal) + '. Mudinja seekiram settle pannunga. Nandri!', 'Khata reminder');
    };

    $('duplicateLast').onclick = function () {
      var last = state.bills.filter(function (b) { return b.status !== 'void'; }).slice(-1)[0];
      if (!last) { toast('Repeat panna bill illa'); return; }
      cart = last.items.map(function (i) { return { id: i.id, name: i.name, price: i.price, costPrice: i.costPrice, qty: i.qty }; });
      goto('billing'); renderCart(); renderCatalog(); toast('Last bill copy aayiduchu');
    };

    $('reportFrom').onchange = renderReports;
    $('reportTo').onchange = renderReports;
    $('reportToday').onclick = function () {
      var iso = new Date().toISOString().slice(0, 10);
      $('reportFrom').value = iso; $('reportTo').value = iso; renderReports(); };

    $('expenseForm').onsubmit = function (e) {
      e.preventDefault();
      state.expenses.push({ id: uid('exp'), category: e.target.category.value,
        amount: Number(e.target.amount.value), note: e.target.note.value.trim(),
        createdAt: new Date().toISOString() });
      save(); e.target.reset(); fillSettings(); renderAll(); toast('Expense add aayiduchu');
    };
    $('shareDayClose').onclick = function () {
      shareText(dayCloseText(C.dayClose(state.bills, state.payments, state.expenses, new Date())), 'Day Close'); };
    $('printDayClose').onclick = function () {
      var dc = C.dayClose(state.bills, state.payments, state.expenses, new Date());
      var el = $('receipt');
      el.className = 'receipt ' + (state.settings.printWidth === '58' ? 'w58' : 'w80');
      el.innerHTML = '<pre style="white-space:pre-wrap;font:inherit">' + esc(dayCloseText(dc)) + '</pre>';
      $('receiptModal').classList.remove('hidden');
      setTimeout(function () { window.print(); }, 250);
    };

    $('settingsForm').onsubmit = function (e) {
      e.preventDefault();
      var f = e.target, s = state.settings;
      ['shopName','phone','address','upiId','gstin','footer','printWidth','pin']
        .forEach(function (k) { s[k] = f[k].value.trim(); });
      s.gstPercent = Number(f.gstPercent.value) || 0;
      save(); renderAll(); $('settingsMsg').textContent = 'Save aayiduchu ✓';
      setTimeout(function () { $('settingsMsg').textContent = ''; }, 2500);
    };
    $('loadPreset').onclick = function () {
      var type = $('presetSelect').value;
      if (!confirm(type + ' SAMPLE products load pannava? Ippo irukka products replace aagum. Bills/khata safe.')) return;
      state.products = JSON.parse(JSON.stringify(C.SHOP_PRESETS[type]));
      state.settings.shopType = type;
      save(); renderAll(); toast(type + ' sample products load aayiduchu');
    };
    $('exportBtn').onclick = function () {
      var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'kadaibill-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click(); URL.revokeObjectURL(a.href);
    };
    $('importFile').onchange = function (e) {
      var file = e.target.files[0]; if (!file) return;
      file.text().then(function (txt) {
        try { state = C.migrate(JSON.parse(txt)); save(); fillSettings(); renderAll(); toast('Backup import aayiduchu'); }
        catch (err) { toast('Backup file sari illa'); }
      });
    };
    $('resetBtn').onclick = function () {
      if (!confirm('Demo data reset pannava? Ella bills, khata, products pogum.')) return;
      state = C.migrate(null); cart = []; save(); fillSettings(); renderAll(); toast('Reset aayiduchu');
    };
    $('langToggle').onclick = function () {
      state.settings.lang = state.settings.lang === 'ta' ? 'en' : 'ta';
      save(); renderAll();
    };
    $('unlockBtn').onclick = tryUnlock;
    $('lockPin').addEventListener('keydown', function (e) { if (e.key === 'Enter') tryUnlock(); });
  }
  function tryUnlock() {
    if ($('lockPin').value === state.settings.pin) {
      $('lockScreen').classList.add('hidden'); $('lockPin').value = '';
    } else $('lockError').textContent = 'Wrong PIN';
  }

  load();
  bind();
  fillSettings();
  renderAll();
  if (state.settings.pin) $('lockScreen').classList.remove('hidden');
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
