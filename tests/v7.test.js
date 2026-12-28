'use strict';
const test = require('node:test'); const assert = require('node:assert');
const fs = require('fs'); const path = require('path');
const C = require('../js/core.js'); const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const am = uri => new URLSearchParams(uri.split('?')[1]).get('am');

test('v7 QR exact amount: 100 -> 100.00, paise accurate, split UPI portion only', () => {
  assert.equal(C.upiAmount(100), '100.00');
  assert.equal(am(C.upiString('shop@okhdfcbank','S',100,'B1')), '100.00');
  assert.equal(am(C.upiDeepLink('shop@okhdfcbank','S',99.5,'B1')), '99.50');
  assert.equal(am(C.upiString('shop@okhdfcbank','S',0.01,'B1')), '0.01');
  // discount + GST + delivery + round-off total feeds QR exactly
  const r = C.calcBill([{name:'X',price:100,qty:1}], {type:'percent',value:10}, 5, true, 0);
  const total = C.round2(r.total + 20); // delivery
  assert.equal(total, 114.5);
  assert.equal(am(C.upiString('shop@okhdfcbank','S',total,'B2')), '114.50');
  // split: QR only for UPI portion
  const v = C.validateSplit(200, {cash:120, upi:80, credit:0, card:0});
  assert.ok(v.ok);
  assert.equal(am(C.upiString('shop@okhdfcbank','S',v.split.upi,'B3')), '80.00');
  const app = read('js/app.js');
  assert.ok(app.includes("C.upiAmount(r.total)")); assert.ok(app.includes("C.upiAmount(upiAmt)"));
  assert.ok(app.includes('qrAmountLine'));
});

test('v7 pure language: no Tanglish UI strings, I18N parity, no Tamil in EN / English leakage in TA values', () => {
  const app = read('js/app.js'), html = read('index.html');
  const tanglish = /\b(aagum|aayiduchu|pannunga|pannava|mudiyaadhu|irukku|dhaan|venum|podunga|paathu|konjam|thirumba|adhigam|kammi|pazhaya|pudhu|apram|illana|kandippa|onnum|phone-laye|baaki|kadan|panam)\b/i;
  // strip identifiers/comments lines containing code names
  const uiLines = (app + '\n' + html).split('\n').filter(l =>
    !/khataModeBaaki|supplierModeBaaki|baakiAdd|openingBaaki|baaki-action|manualBaaki|billKhata|khataCustomer|openKhata|setKhata|updateKhata|totalKhata|splitKhata|payKhata|data-khata|khataAmount|khataNote|khataPreview|khataMode|khataDue|khataBook|khataGiven|khataTotal|dashKhata|khataAdvance|khataBalance|khataAdjust|manualBaakiToday/.test(l));
  const bad = uiLines.filter(l => tanglish.test(l.replace(/'baaki'|baaki-submit/g,'')) && /['">]/.test(l) && !l.trim().startsWith('//') && !l.trim().startsWith('*'));
  assert.deepEqual(bad, []);
  // I18N key parity + purity
  const enBlock = app.match(/en: \{([\s\S]*?)\},\n    ta:/)[1];
  const taBlock = app.match(/ta: \{([\s\S]*?)\}\n  \};/)[1];
  const keys = b => [...b.matchAll(/(?:^|[,{]\s*)(\w+):/g)].map(m => m[1]);
  assert.deepEqual(keys(enBlock).sort(), keys(taBlock).sort());
  assert.ok(!/[\u0B80-\u0BFF]/.test(enBlock), 'Tamil script in EN block');
  const taVals = [...taBlock.matchAll(/:'([^']*)'/g)].map(m => m[1]);
  const leak = taVals.filter(v => /[A-Za-z]{3,}/.test(v.replace(/UPI|GST|PIN|KOT|QR|CSV/g,'')));
  assert.deepEqual(leak, []);
  assert.ok(app.includes('var PAIRS')); assert.ok(app.includes('translateDOM'));
  assert.ok(html.includes('id="langChooser"')); assert.ok(html.includes('id="chooseTa"'));
});

test('v7 logo assets exist with correct PNG sizes, used everywhere', () => {
  for (const [f, size] of [['icon-512.png',512],['icon-192.png',192],['icon-180.png',180],['icon-96.png',96]]) {
    const buf = fs.readFileSync(path.join(root, f));
    assert.equal(buf.readUInt32BE(16), size, f + ' width');
    assert.equal(buf.readUInt32BE(20), size, f + ' height');
  }
  const html = read('index.html'), app = read('js/app.js');
  assert.ok(html.includes('icon-192.png')); assert.ok(html.includes('brand-logo'));
  assert.ok(html.includes('rel="icon"')); assert.ok(app.includes('r-logo-img'));
  const man = JSON.parse(read('manifest.webmanifest'));
  assert.ok(man.icons.some(i => i.sizes === '512x512'));
});

test('v7 easy mode, voice, animated FAB, payment app link + soundbox wired', () => {
  const html = read('index.html'), app = read('js/app.js'), css = read('css/styles.css');
  ['easyToggle','speakTotal','speakPay','testSoundBtn','checkUpiBtn','linkedChip','fabBadge'].forEach(id =>
    assert.ok(html.includes('id="' + id + '"'), id));
  for (const a of ['gpay','phonepe','paytm','other']) assert.ok(html.includes('data-upi-app="' + a + '"'));
  assert.ok(app.includes('speechSynthesis')); assert.ok(app.includes('ta-IN'));
  assert.ok(app.includes('announceReceived')); assert.ok(app.includes('ரூபாய் வந்துவிட்டது'));
  assert.ok(app.includes('rupees received')); assert.ok(app.includes('AudioContext'));
  assert.ok(css.includes('Sunrise Shop')); assert.ok(css.includes('kb-fab-pulse'));
  assert.ok(css.includes('kb-fab-bounce')); assert.ok(css.includes('body.easy-mode'));
  assert.ok(css.includes('prefers-reduced-motion'));
  const st = C.migrate({settings:{easyMode:true,lang:'ta',langChosen:true},products:[]});
  assert.equal(st.settings.easyMode, true); assert.equal(st.settings.soundbox, true);
  assert.equal(C.VERSION, '7.0');
  assert.ok(read('sw.js').includes('kadaibill-pro-v7.0'));
});
