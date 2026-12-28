/* DOM-stub smoke: loads core+app, simulates add-to-cart -> cash bill -> saved. */
const fs = require('node:fs'); const path = require('node:path'); const vm = require('node:vm');
const root = path.join(__dirname, '..');
function makeEl(id) {
  const el = { id: id || '', value: '', textContent: '', innerHTML: '', checked: false,
    disabled: false, style: {}, dataset: {}, children: [], files: [], placeholder: '',
    classList: { _s: new Set(), add(c){this._s.add(c)}, remove(c){this._s.delete(c)},
      toggle(c, f){ if (f === undefined) f = !this._s.has(c); f ? this._s.add(c) : this._s.delete(c); },
      contains(c){return this._s.has(c)} },
    addEventListener(){}, appendChild(){}, remove(){}, focus(){}, reset(){},
    scrollIntoView(){}, click(){ if (this.onclick) this.onclick(); },
    querySelector(){ return makeEl(); }, querySelectorAll(){ return []; },
    closest(){ return null; }, setAttribute(){}, removeAttribute(){},
    elements: { _f: {}, namedItem(n){ return this._f[n] || (this._f[n] = makeEl(n)); } },
  };
  return new Proxy(el, {
    get(t, prop) {
      if (prop in t) return t[prop];
      if (typeof prop === 'string') return t[prop] = makeEl(prop);
      return undefined;
    },
    set(t, prop, v) { t[prop] = v; return true; },
  });
}
const els = {};
const handlers = {};
const store = new Map();
const documentStub = {
  getElementById(id) { return els[id] || (els[id] = makeEl(id)); },
  querySelectorAll() { return []; },
  addEventListener(type, fn) { handlers[type] = fn; },
  createElement() { return makeEl(); },
  body: makeEl('body'),
};
const sandbox = {
  console, setTimeout, clearTimeout, setInterval, clearInterval, URL, Blob: class {}, File: class {},
  document: documentStub, navigator: {}, location: { origin: 'http://localhost' },
  localStorage: { getItem: k => store.get(k) || null, setItem: (k, v) => store.set(k, v) },
  confirm: () => true, prompt: () => '0', alert: () => {},
};
sandbox.window = sandbox; sandbox.self = sandbox; sandbox.globalThis = sandbox;
sandbox.window.scrollTo = () => {};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'js/core.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'js/app.js'), 'utf8'), sandbox);

// simulate tap product tile (delegated click)
const tile = { dataset: { add: 'sample-1' } };
handlers.click({ target: { closest(sel) { return sel === '[data-add]' ? tile : null; } } });
// open cash payment, enter exact cash, confirm
els.payCash.onclick();
els.cashReceived.value = '15';
els.confirmPay.onclick();
const state = JSON.parse(store.get('kadaibill-pro-v3'));
if (!state || state.bills.length !== 1) throw new Error('bill not saved: ' + JSON.stringify(state && state.bills));
if (state.bills[0].total !== 15 || state.bills[0].method !== 'cash') throw new Error('bill wrong ' + JSON.stringify(state.bills[0]));
// double-tap confirm must not create empty second bill
els.confirmPay.onclick();
const state2 = JSON.parse(store.get('kadaibill-pro-v3'));
if (state2.bills.length !== 1) throw new Error('double bill created');
// product form submit via elements.namedItem (form.name/id trap regression path)
const form = els.productForm;
form.elements.namedItem('name').value = 'Test Tea';
form.elements.namedItem('id').value = '';
form.elements.namedItem('image').value = '';
['price','costPrice','category','stock','lowStockAt','code','unit','offerPrice','buyX','getY','expiryDate','batch','comboItems','hsn']
  .forEach(n => { form[n].value = ''; });
form.price.value = '25'; form.category.value = 'Tea & Snacks'; form.unit.value = 'pc';
form.favourite.checked = false;
form.onsubmit({ preventDefault() {}, target: form });
const state3 = JSON.parse(store.get('kadaibill-pro-v3'));
if (!state3.products.some(p => p.name === 'Test Tea' && p.price === 25)) throw new Error('product not saved');
console.log('DOM SMOKE OK: bill saved ₹15, double-tap blocked, product form saved, products=' + state3.products.length);
