/* KadaiBill Pro — app logic. Developed by Thulasidhas. Data: this device only (localStorage). */
(function () {
  'use strict';
  var C = window.SBPCore;
  var KEY = 'kadaibill-pro-v1';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var money = function (n) { return '₹' + (Number(n) || 0).toFixed(2); };
  var money0 = function (n) { return '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN'); };

  var I18N = {
    en: { today:'Today', searchProduct:'Search product...', noProducts:'No products. Add in Products tab.',
      bill:'Bill', clear:'Clear', tapProduct:'Tap a product to add', discount:'Discount', subtotal:'Subtotal',
      total:'Total', cash:'💵 Cash', upi:'📱 UPI QR', products:'Products', addProduct:'+ Add Product',
      history:'Bill History', reports:'Reports', from:'From', to:'To', totalSales:'Total Sales', bills:'Bills',
      topProducts:'Top Products', settings:'Shop Setup', shopName:'Shop Name', phone:'Phone', address:'Address',
      upiId:'UPI ID (for QR)', gstPercent:'GST % (optional)', footer:'Bill Footer',
      pin:'PIN Lock (empty = off)', save:'Save', backup:'Backup', export:'Export Backup', import:'Import Backup',
      resetDemo:'Reset Demo Data', backupNote:'Data stays on this device only. Export backup regularly.',
      billing:'Billing', name:'Name', price:'Price ₹', category:'Category', stock:'Stock (optional)',
      cancel:'Cancel', cashReceived:'Cash Received ₹', balance:'Balance', paymentReceived:'Payment Received ✓',
      close:'Close', share:'Share', print:'Print', enterPin:'Enter PIN', unlock:'Unlock', all:'All',
      sample:'SAMPLE', stockLeft:'Stock', edit:'Edit', del:'Delete', voidBill:'Void', view:'View',
      saved:'Saved ✓', billDone:'Bill done ✓', cartEmpty:'Cart empty — tap a product first',
      upiMissing:'UPI ID not set. Add it in Setup, or take cash.',
      upiNote:'Customer scans & pays. Check your UPI app, then tap Payment Received. (Manual confirm — no auto verification.)',
      cashNote:'Take cash, give balance, then confirm.', wrongPin:'Wrong PIN',
      confirmDelete:'Delete this product?', confirmVoid:'Void this bill? It will not count in reports.',
      confirmReset:'Reset all demo data? Products, bills and setup will go back to sample.',
      imported:'Backup imported ✓', importFail:'Import failed — wrong file',
      addFirst:'Add at least one product', voided:'VOID', paidVia:'Paid via' },
    ta: { today:'இன்று', searchProduct:'பொருள் தேடு...', noProducts:'பொருள் இல்லை. Products-ல் சேர்.',
      bill:'பில்', clear:'அழி', tapProduct:'பொருளைத் தட்டு', discount:'தள்ளுபடி', subtotal:'மொத்தம்',
      total:'செலுத்த வேண்டியது', cash:'💵 ரொக்கம்', upi:'📱 UPI QR', products:'பொருட்கள்', addProduct:'+ பொருள் சேர்',
      history:'பில் வரலாறு', reports:'அறிக்கை', from:'முதல்', to:'வரை', totalSales:'மொத்த விற்பனை', bills:'பில்கள்',
      topProducts:'அதிகம் விற்றவை', settings:'கடை அமைப்பு', shopName:'கடை பெயர்', phone:'தொலைபேசி', address:'முகவரி',
      upiId:'UPI ID (QR-க்கு)', gstPercent:'GST % (விருப்பம்)', footer:'பில் கீழ் வரி',
      pin:'PIN பூட்டு (காலி = இல்லை)', save:'சேமி', backup:'காப்பு', export:'Backup எடு', import:'Backup ஏற்று',
      resetDemo:'Demo மீட்டமை', backupNote:'தரவு இந்த phone-ல் மட்டும். Backup அடிக்கடி எடு.',
      billing:'பில்லிங்', name:'பெயர்', price:'விலை ₹', category:'வகை', stock:'இருப்பு (விருப்பம்)',
      cancel:'ரத்து', cashReceived:'வாங்கிய ரொக்கம் ₹', balance:'மீதி', paymentReceived:'பணம் வந்தது ✓',
      close:'மூடு', share:'பகிர்', print:'அச்சு', enterPin:'PIN போடு', unlock:'திற', all:'எல்லாம்',
      sample:'மாதிரி', stockLeft:'இருப்பு', edit:'மாற்று', del:'அழி', voidBill:'ரத்து செய்', view:'பார்',
      saved:'சேமித்தாச்சு ✓', billDone:'பில் முடிஞ்சது ✓', cartEmpty:'பில் காலி — முதலில் பொருளைத் தட்டு',
      upiMissing:'UPI ID இல்லை. Setup-ல் போடு, இல்லை ரொக்கம் வாங்கு.',
      upiNote:'Customer scan செய்து கட்டட்டும். உன் UPI app-ல் பார்த்து Payment Received தட்டு. (Manual confirm — auto check இல்லை.)',
      cashNote:'ரொக்கம் வாங்கி மீதி கொடுத்து confirm செய்.', wrongPin:'தவறான PIN',
      confirmDelete:'இந்தப் பொருளை அழிக்கவா?', confirmVoid:'இந்தப் பில்லை ரத்து செய்யவா? அறிக்கையில் சேராது.',
      confirmReset:'Demo தரவு எல்லாம் மீட்டமைக்கவா?',
      imported:'Backup ஏற்றியாச்சு ✓', importFail:'Import தோல்வி — தவறான file',
      addFirst:'முதலில் ஒரு பொருள் சேர்', voided:'ரத்து', paidVia:'செலுத்தியது' }
  };

  function seedState() {
    return { settings: Object.assign({}, C.DEFAULT_SETTINGS),
             products: JSON.parse(JSON.stringify(C.SEED_PRODUCTS)), bills: [] };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return seedState();
      var s = JSON.parse(raw);
      s.settings = Object.assign({}, C.DEFAULT_SETTINGS, s.settings || {});
      s.products = Array.isArray(s.products) ? s.products : [];
      s.bills = Array.isArray(s.bills) ? s.bills : [];
      return s;
    } catch (e) { return seedState(); }
  }
  var state = load();
  var cart = {};           // productId -> qty
  var activeCat = 'All';
  var payMethod = 'cash';
  var lastBill = null;

  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function t(k) { var lang = state.settings.lang === 'ta' ? 'ta' : 'en'; return I18N[lang][k] || I18N.en[k] || k; }
  function toast(msg) {
    var el = $('toast'); el.textContent = msg; el.classList.remove('hidden');
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.add('hidden'); }, 2600);
  }
  function productById(id) { return state.products.find(function (p) { return p.id === id; }); }
  function cartItems() {
    return Object.keys(cart).map(function (id) {
      var p = productById(id); if (!p) return null;
      return { id: p.id, name: p.name, price: Number(p.price), qty: cart[id] };
    }).filter(Boolean);
  }
  function totals(cash) {
    return C.calcBill(cartItems(),
      { type: $('discountType').value, value: Number($('discountValue').value) || 0 },
      Number(state.settings.gstPercent) || 0, $('gstToggle').checked, cash);
  }

  /* ---------- Language ---------- */
  function applyLang() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) { el.placeholder = t(el.dataset.i18nPh); });
    $('langToggle').textContent = state.settings.lang === 'ta' ? 'English' : 'தமிழ்';
    document.documentElement.lang = state.settings.lang === 'ta' ? 'ta' : 'en';
  }
  $('langToggle').addEventListener('click', function () {
    state.settings.lang = state.settings.lang === 'ta' ? 'en' : 'ta';
    save(); applyLang(); renderAll();
  });

  /* ---------- Tabs ---------- */
  document.querySelectorAll('.bottom-nav button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.bottom-nav button').forEach(function (b) { b.classList.toggle('active', b === btn); });
      document.querySelectorAll('.tab').forEach(function (s) { s.classList.toggle('active', s.id === 'tab-' + btn.dataset.tab); });
      renderAll();
    });
  });

  /* ---------- Billing ---------- */
  function categories() {
    var set = {};
    state.products.forEach(function (p) { if (p.category) set[p.category] = 1; });
    return ['All'].concat(Object.keys(set));
  }
  function renderCatalog() {
    $('categoryRow').innerHTML = categories().map(function (c) {
      return '<button class="cat-chip' + (c === activeCat ? ' active' : '') + '" data-cat="' + esc(c) + '">' +
        esc(c === 'All' ? t('all') : c) + '</button>';
    }).join('');
    $('categoryRow').querySelectorAll('.cat-chip').forEach(function (chip) {
      chip.addEventListener('click', function () { activeCat = chip.dataset.cat; renderCatalog(); });
    });
    var q = $('searchInput').value.trim().toLowerCase();
    var list = state.products.filter(function (p) {
      return (activeCat === 'All' || p.category === activeCat) &&
             (!q || p.name.toLowerCase().indexOf(q) !== -1);
    });
    $('noProducts').classList.toggle('hidden', list.length > 0);
    $('productGrid').innerHTML = list.map(function (p) {
      var qty = cart[p.id] || 0;
      var out = p.stock !== null && p.stock !== undefined && Number(p.stock) <= 0;
      return '<button class="product-card' + (out ? ' out' : '') + '" data-id="' + esc(p.id) + '">' +
        (qty ? '<span class="qty-badge">' + qty + '</span>' : '') +
        '<div class="p-name">' + esc(p.name) + (p.sample ? ' <span class="tag sample">' + t('sample') + '</span>' : '') + '</div>' +
        '<div class="p-cat">' + esc(p.category || '') + '</div>' +
        '<div class="p-price">' + money0(p.price) + '</div>' +
        (p.stock !== null && p.stock !== undefined
          ? '<div class="p-stock">' + t('stockLeft') + ': ' + esc(p.stock) + '</div>' : '') +
        '</button>';
    }).join('');
    $('productGrid').querySelectorAll('.product-card').forEach(function (card) {
      card.addEventListener('click', function () {
        cart[card.dataset.id] = (cart[card.dataset.id] || 0) + 1;
        renderCatalog(); renderCart();
      });
    });
  }

  function renderCart() {
    var items = cartItems();
    $('cartCount').textContent = items.reduce(function (s, i) { return s + i.qty; }, 0);
    $('cartItems').innerHTML = items.length ? items.map(function (it) {
      return '<div class="cart-item"><div><div class="ci-name">' + esc(it.name) + '</div>' +
        '<div class="qty-ctrl"><button data-dec="' + esc(it.id) + '">−</button><strong>' + it.qty + '</strong>' +
        '<button data-inc="' + esc(it.id) + '">+</button></div></div>' +
        '<div><div class="ci-amt">' + money(it.price * it.qty) + '</div>' +
        '<div class="ci-rate">' + money0(it.price) + ' × ' + it.qty + '</div></div></div>';
    }).join('') : '<p class="muted center">' + t('tapProduct') + '</p>';
    $('cartItems').querySelectorAll('[data-inc]').forEach(function (b) {
      b.addEventListener('click', function () { cart[b.dataset.inc]++; renderCatalog(); renderCart(); });
    });
    $('cartItems').querySelectorAll('[data-dec]').forEach(function (b) {
      b.addEventListener('click', function () {
        cart[b.dataset.dec]--; if (cart[b.dataset.dec] <= 0) delete cart[b.dataset.dec];
        renderCatalog(); renderCart();
      });
    });
    var tt = totals();
    $('subTotal').textContent = money(tt.subtotal);
    $('discountRow').classList.toggle('hidden', !(tt.discountAmt > 0));
    $('discountAmt').textContent = '−' + money(tt.discountAmt);
    $('gstRow').classList.toggle('hidden', !(tt.gstAmt > 0));
    $('gstAmt').textContent = money(tt.gstAmt);
    var gstPct = Number(state.settings.gstPercent) || 0;
    $('gstLabel').textContent = 'GST' + (gstPct ? ' ' + gstPct + '%' : '');
    $('gstAmtLabel').textContent = 'GST' + (gstPct ? ' ' + gstPct + '%' : '');
    $('grandTotal').textContent = money(tt.total);
    var today = C.report(state.bills.filter(function (b) { return C.sameDay(b.createdAt); }));
    $('todayTotal').textContent = money0(today.total);
    $('shopNameLabel').textContent = state.settings.shopName || 'Sample Kadai';
  }
  $('searchInput').addEventListener('input', renderCatalog);
  $('clearCart').addEventListener('click', function () { cart = {}; renderCatalog(); renderCart(); });
  ['discountValue', 'discountType', 'gstToggle'].forEach(function (id) {
    $(id).addEventListener('input', renderCart); $(id).addEventListener('change', renderCart);
  });

  /* ---------- Payment ---------- */
  function openPay(method) {
    var items = cartItems();
    if (!items.length) { toast(t('cartEmpty')); return; }
    payMethod = method;
    var tt = totals();
    $('payTitle').textContent = method === 'upi' ? 'UPI' : t('cash');
    $('payAmount').textContent = money(tt.total);
    $('cashBox').classList.toggle('hidden', method !== 'cash');
    $('qrBox').classList.add('hidden'); $('qrBox').innerHTML = '';
    $('upiText').textContent = '';
    if (method === 'upi') {
      var billNo = C.billNumber(state.settings.billSeq);
      var uri = C.upiString(state.settings.upiId, state.settings.shopName, tt.total, billNo);
      $('payNote').textContent = uri ? t('upiNote') : t('upiMissing');
      if (uri && typeof window.qrcode === 'function') {
        try {
          var qr = window.qrcode(0, 'M'); qr.addData(uri); qr.make();
          $('qrBox').innerHTML = qr.createSvgTag({ cellSize: 6, margin: 8, scalable: true });
          $('qrBox').classList.remove('hidden');
        } catch (e) { /* fall through to text */ }
      }
      $('upiText').textContent = state.settings.upiId
        ? state.settings.upiId + '  •  ' + money(tt.total) : '';
      $('confirmPay').disabled = !uri;
    } else {
      $('payNote').textContent = t('cashNote');
      $('confirmPay').disabled = false;
      $('cashReceived').value = '';
      var notes = [50, 100, 200, 500].filter(function (n) { return n >= tt.total; });
      var quick = [Math.ceil(tt.total)].concat(notes);
      $('quickCash').innerHTML = quick.filter(function (v, i) { return quick.indexOf(v) === i; })
        .map(function (n) { return '<button data-cash="' + n + '">' + money0(n) + '</button>'; }).join('');
      $('quickCash').querySelectorAll('[data-cash]').forEach(function (b) {
        b.addEventListener('click', function () { $('cashReceived').value = b.dataset.cash; updateBalance(); });
      });
      updateBalance();
    }
    $('payModal').classList.remove('hidden');
  }
  function updateBalance() {
    var tt = totals(Number($('cashReceived').value) || 0);
    $('balanceAmt').textContent = money(Math.max(0, tt.balance));
  }
  $('cashReceived').addEventListener('input', updateBalance);
  $('payCash').addEventListener('click', function () { openPay('cash'); });
  $('payUpi').addEventListener('click', function () { openPay('upi'); });

  $('confirmPay').addEventListener('click', function () {
    var items = cartItems(); if (!items.length) return;
    var cash = payMethod === 'cash' ? (Number($('cashReceived').value) || 0) : 0;
    var tt = totals(cash);
    var bill = {
      id: 'bill-' + Date.now(),
      number: C.billNumber(state.settings.billSeq),
      createdAt: new Date().toISOString(),
      items: items,
      subtotal: tt.subtotal, discountAmt: tt.discountAmt,
      gstPercent: $('gstToggle').checked ? (Number(state.settings.gstPercent) || 0) : 0,
      gstAmt: tt.gstAmt, total: tt.total,
      method: payMethod, cashReceived: cash,
      balance: payMethod === 'cash' ? Math.max(0, tt.balance) : 0,
      status: 'paid',
      shopName: state.settings.shopName, phone: state.settings.phone,
      address: state.settings.address, footer: state.settings.footer,
    };
    state.settings.billSeq++;
    state.bills.unshift(bill);
    state.products = C.applyStock(state.products, items);
    cart = {}; $('discountValue').value = 0;
    save();
    $('payModal').classList.add('hidden');
    lastBill = bill;
    showReceipt(bill);
    toast(t('billDone'));
    renderAll();
  });

  /* ---------- Receipt ---------- */
  function receiptHtml(b) {
    var d = new Date(b.createdAt);
    var rows = b.items.map(function (it) {
      return '<tr><td>' + esc(it.name) + '<br><small>' + money(it.price) + ' × ' + it.qty + '</small></td>' +
        '<td class="r">' + money(it.price * it.qty) + '</td></tr>';
    }).join('');
    return '<h3>' + esc(b.shopName || state.settings.shopName) + '</h3>' +
      (b.address ? '<div class="r-center">' + esc(b.address) + '</div>' : '') +
      (b.phone ? '<div class="r-center">☎ ' + esc(b.phone) + '</div>' : '') +
      '<hr><div>Bill: <strong>' + esc(b.number) + '</strong></div>' +
      '<div>' + d.toLocaleDateString('en-IN') + '  ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + '</div>' +
      (b.status === 'void' ? '<div><strong>*** ' + t('voided') + ' ***</strong></div>' : '') +
      '<hr><table>' + rows + '</table><hr><table>' +
      '<tr><td>' + t('subtotal') + '</td><td class="r">' + money(b.subtotal) + '</td></tr>' +
      (b.discountAmt > 0 ? '<tr><td>' + t('discount') + '</td><td class="r">−' + money(b.discountAmt) + '</td></tr>' : '') +
      (b.gstAmt > 0 ? '<tr><td>GST ' + esc(b.gstPercent) + '%</td><td class="r">' + money(b.gstAmt) + '</td></tr>' : '') +
      '<tr class="r-grand"><td>' + t('total') + '</td><td class="r">' + money(b.total) + '</td></tr>' +
      '<tr><td>' + t('paidVia') + '</td><td class="r">' + (b.method === 'upi' ? 'UPI' : 'Cash') + '</td></tr>' +
      (b.method === 'cash' && b.cashReceived ? '<tr><td>' + t('cashReceived') + '</td><td class="r">' + money(b.cashReceived) + '</td></tr>' +
        '<tr><td>' + t('balance') + '</td><td class="r">' + money(b.balance) + '</td></tr>' : '') +
      '</table><div class="r-foot">' + esc(b.footer || '') + '<br><small>KadaiBill Pro • Developed by Thulasidhas</small></div>';
  }
  function receiptText(b) {
    var lines = [(b.shopName || ''), 'Bill: ' + b.number,
      new Date(b.createdAt).toLocaleString('en-IN'), '----------------'];
    b.items.forEach(function (it) { lines.push(it.name + ' x' + it.qty + '  ' + money(it.price * it.qty)); });
    lines.push('----------------', 'Total: ' + money(b.total),
      'Paid via: ' + (b.method === 'upi' ? 'UPI' : 'Cash'), b.footer || '');
    return lines.join('\n');
  }
  function showReceipt(b) {
    lastBill = b;
    $('receipt').innerHTML = receiptHtml(b);
    $('receiptModal').classList.remove('hidden');
  }
  $('printReceipt').addEventListener('click', function () { window.print(); });
  $('shareReceipt').addEventListener('click', function () {
    if (!lastBill) return;
    var text = receiptText(lastBill);
    if (navigator.share) { navigator.share({ title: 'Bill ' + lastBill.number, text: text }).catch(function () {}); }
    else if (navigator.clipboard) { navigator.clipboard.writeText(text).then(function () { toast('Copied ✓'); }); }
  });

  /* ---------- Products ---------- */
  function renderProducts() {
    var q = $('productSearch').value.trim().toLowerCase();
    var list = state.products.filter(function (p) { return !q || p.name.toLowerCase().indexOf(q) !== -1; });
    $('productList').innerHTML = list.length ? list.map(function (p) {
      return '<div class="list-item"><div class="grow"><div class="title">' + esc(p.name) +
        (p.sample ? ' <span class="tag sample">' + t('sample') + '</span>' : '') + '</div>' +
        '<div class="sub">' + esc(p.category || '') +
        (p.stock !== null && p.stock !== undefined ? ' • ' + t('stockLeft') + ': ' + esc(p.stock) : '') + '</div></div>' +
        '<div class="amt">' + money0(p.price) + '</div>' +
        '<button class="icon-btn" data-edit="' + esc(p.id) + '" title="' + t('edit') + '">✏️</button>' +
        '<button class="icon-btn" data-del="' + esc(p.id) + '" title="' + t('del') + '">🗑️</button></div>';
    }).join('') : '<p class="muted center">' + t('noProducts') + '</p>';
    $('productList').querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { openProduct(productById(b.dataset.edit)); });
    });
    $('productList').querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!confirm(t('confirmDelete'))) return;
        state.products = state.products.filter(function (p) { return p.id !== b.dataset.del; });
        delete cart[b.dataset.del]; save(); renderAll();
      });
    });
    $('categoryList').innerHTML = categories().slice(1).concat(C.CATEGORIES)
      .filter(function (v, i, a) { return a.indexOf(v) === i; })
      .map(function (c) { return '<option value="' + esc(c) + '">'; }).join('');
  }
  $('productSearch').addEventListener('input', renderProducts);
  function openProduct(p) {
    var f = $('productForm');
    f.reset(); $('productError').textContent = '';
    $('productModalTitle').textContent = p ? t('edit') + ' — ' + p.name : t('addProduct');
    f.elements.id.value = p ? p.id : '';
    f.elements.name.value = p ? p.name : '';
    f.elements.price.value = p ? p.price : '';
    f.elements.category.value = p ? (p.category || '') : '';
    f.elements.stock.value = p && p.stock !== null && p.stock !== undefined ? p.stock : '';
    $('productModal').classList.remove('hidden');
  }
  $('addProductBtn').addEventListener('click', function () { openProduct(null); });
  $('productForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    var p = { id: f.elements.id.value || 'p-' + Date.now(),
      name: f.elements.name.value.trim(),
      price: Number(f.elements.price.value),
      category: f.elements.category.value.trim() || 'Other',
      stock: f.elements.stock.value === '' ? null : Number(f.elements.stock.value) };
    var err = C.validateProduct(p);
    if (err) { $('productError').textContent = err; return; }
    var idx = state.products.findIndex(function (x) { return x.id === p.id; });
    if (idx >= 0) state.products[idx] = Object.assign({}, state.products[idx], p, { sample: false });
    else state.products.push(p);
    save(); $('productModal').classList.add('hidden'); toast(t('saved')); renderAll();
  });

  /* ---------- History ---------- */
  function renderHistory() {
    $('historyList').innerHTML = state.bills.length ? state.bills.map(function (b) {
      var d = new Date(b.createdAt);
      return '<div class="list-item"><div class="grow"><div class="title">' + esc(b.number) +
        ' <span class="tag ' + b.method + '">' + (b.method === 'upi' ? 'UPI' : 'Cash') + '</span>' +
        (b.status === 'void' ? ' <span class="tag void">' + t('voided') + '</span>' : '') + '</div>' +
        '<div class="sub">' + d.toLocaleDateString('en-IN') + ' ' +
        d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' • ' +
        b.items.reduce(function (s, i) { return s + i.qty; }, 0) + ' items</div></div>' +
        '<div class="amt">' + money(b.total) + '</div>' +
        '<button class="icon-btn" data-view="' + esc(b.id) + '" title="' + t('view') + '">🧾</button>' +
        (b.status !== 'void' ? '<button class="icon-btn" data-void="' + esc(b.id) + '" title="' + t('voidBill') + '">🚫</button>' : '') +
        '</div>';
    }).join('') : '<p class="muted center">—</p>';
    $('historyList').querySelectorAll('[data-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        showReceipt(state.bills.find(function (b) { return b.id === btn.dataset.view; }));
      });
    });
    $('historyList').querySelectorAll('[data-void]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!confirm(t('confirmVoid'))) return;
        var b = state.bills.find(function (x) { return x.id === btn.dataset.void; });
        if (b) b.status = 'void';
        save(); renderAll();
      });
    });
  }

  /* ---------- Reports ---------- */
  function renderReports() {
    var rep = C.report(state.bills, $('reportFrom').value || null, $('reportTo').value || null);
    $('repTotal').textContent = money0(rep.total);
    $('repBills').textContent = rep.billCount;
    $('repCash').textContent = money0(rep.cash);
    $('repUpi').textContent = money0(rep.upi);
    $('topProducts').innerHTML = rep.topProducts.length ? rep.topProducts.map(function (p, i) {
      return '<div class="list-item"><div class="grow"><div class="title">' + (i + 1) + '. ' + esc(p.name) + '</div>' +
        '<div class="sub">× ' + p.qty + '</div></div><div class="amt">' + money(p.amount) + '</div></div>';
    }).join('') : '<p class="muted center">—</p>';
  }
  ['reportFrom', 'reportTo'].forEach(function (id) { $(id).addEventListener('change', renderReports); });
  $('reportToday').addEventListener('click', function () {
    var today = new Date().toISOString().slice(0, 10);
    $('reportFrom').value = today; $('reportTo').value = today; renderReports();
  });

  /* ---------- Settings / backup ---------- */
  function fillSettings() {
    var f = $('settingsForm'), s = state.settings;
    f.elements.shopName.value = s.shopName || '';
    f.elements.phone.value = s.phone || '';
    f.elements.address.value = s.address || '';
    f.elements.upiId.value = s.upiId || '';
    f.elements.gstPercent.value = s.gstPercent || '';
    f.elements.footer.value = s.footer || '';
    f.elements.pin.value = s.pin || '';
  }
  $('settingsForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    state.settings.shopName = f.elements.shopName.value.trim() || 'Sample Kadai';
    state.settings.phone = f.elements.phone.value.trim();
    state.settings.address = f.elements.address.value.trim();
    state.settings.upiId = f.elements.upiId.value.trim();
    state.settings.gstPercent = Number(f.elements.gstPercent.value) || 0;
    state.settings.footer = f.elements.footer.value.trim();
    state.settings.pin = f.elements.pin.value.trim();
    save(); $('settingsMsg').textContent = t('saved'); renderAll();
  });
  $('exportBtn').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'kadaibill-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click(); URL.revokeObjectURL(a.href);
  });
  $('importFile').addEventListener('change', function (e) {
    var file = e.target.files[0]; if (!file) return;
    file.text().then(function (txt) {
      try {
        var s = JSON.parse(txt);
        if (!s || !Array.isArray(s.products) || !Array.isArray(s.bills)) throw new Error('bad');
        s.settings = Object.assign({}, C.DEFAULT_SETTINGS, s.settings || {});
        state = s; cart = {}; save(); fillSettings(); applyLang(); renderAll();
        toast(t('imported'));
      } catch (err) { toast(t('importFail')); }
      e.target.value = '';
    });
  });
  $('resetBtn').addEventListener('click', function () {
    if (!confirm(t('confirmReset'))) return;
    state = seedState(); cart = {}; save(); fillSettings(); applyLang(); renderAll();
  });

  /* ---------- Modals / lock ---------- */
  document.querySelectorAll('[data-close]').forEach(function (b) {
    b.addEventListener('click', function () { $(b.dataset.close).classList.add('hidden'); });
  });
  document.querySelectorAll('.modal').forEach(function (m) {
    m.addEventListener('click', function (e) { if (e.target === m) m.classList.add('hidden'); });
  });
  function checkLock() {
    if (state.settings.pin) $('lockScreen').classList.remove('hidden');
  }
  $('unlockBtn').addEventListener('click', function () {
    if ($('lockPin').value === state.settings.pin) {
      $('lockScreen').classList.add('hidden'); $('lockPin').value = ''; $('lockError').textContent = '';
    } else $('lockError').textContent = t('wrongPin');
  });
  $('lockPin').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('unlockBtn').click(); });

  function renderAll() { renderCatalog(); renderCart(); renderProducts(); renderHistory(); renderReports(); }

  /* ---------- Init ---------- */
  if (Number(state.settings.gstPercent) > 0) $('gstToggle').checked = true;
  fillSettings(); applyLang(); renderAll(); checkLock();
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();
