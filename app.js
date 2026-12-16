'use strict';
/* ---------- helpers and storage (localStorage simulates a database) ---------- */
const K = { p: 'libas_products', u: 'libas_users', s: 'libas_session', c: 'libas_cart', o: 'libas_orders', k: 'libas_coupon' };
const db = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' DA';
const CAT = { men: 'Men', women: 'Women', kids: 'Kids' }, COUPONS = { LIBAS10: 10 }, SHIP = 600, FREE = 8000;
const P = (id, name, category, type, price, color, sizes, stock, description) =>
  ({ id, name, category, type, price, color, sizes: sizes.split(' '), stock, description });
const SEED = [
  P(1, 'Everyday Tee', 'men', 'tshirt', 1800, '#2B4C7E', 'S M L XL', 25, 'Soft combed cotton in a relaxed fit.'),
  P(2, 'Oxford Shirt', 'men', 'shirt', 3200, '#9DB4CE', 'S M L XL', 15, 'Crisp cotton shirt for work or weekends.'),
  P(3, 'Heavy Hoodie', 'men', 'hoodie', 4800, '#3D3D4E', 'M L XL XXL', 12, 'Thick fleece with a kangaroo pocket.'),
  P(4, 'Straight Chinos', 'men', 'pants', 3900, '#B59B73', 'S M L XL', 20, 'Stretch twill, straight leg.'),
  P(5, 'Field Jacket', 'men', 'jacket', 7500, '#4F6B4A', 'M L XL', 8, 'Water-resistant jacket with four pockets.'),
  P(6, 'Linen Blouse', 'women', 'shirt', 2900, '#F2C14E', 'XS S M L', 18, 'Light linen that stays cool in summer.'),
  P(7, 'Wrap Dress', 'women', 'dress', 5400, '#A3354B', 'XS S M L', 10, 'Adjustable wrap waist, knee length.'),
  P(8, 'Soft Hoodie', 'women', 'hoodie', 4500, '#C9A7C7', 'XS S M L', 14, 'Brushed inside, cropped cut.'),
  P(9, 'High-Waist Jeans', 'women', 'pants', 4200, '#35507A', 'S M L XL', 20, 'Mid-weight denim with a high waist.'),
  P(10, 'Kids Graphic Tee', 'kids', 'tshirt', 1400, '#E4572E', '4Y 6Y 8Y 10Y', 30, 'Printed cotton tee, easy to wash.'),
  P(11, 'Kids Zip Hoodie', 'kids', 'hoodie', 2800, '#2A9D8F', '4Y 6Y 8Y 10Y', 16, 'Full zip, warm and light.'),
  P(12, 'Kids Summer Dress', 'kids', 'dress', 2400, '#F4A6B8', '4Y 6Y 8Y 10Y', 3, 'Breathable cotton for hot days.')
];
const SEED_USERS = [
  { name: 'Store Admin', email: 'admin@libas.dz', password: 'admin123', role: 'admin' },
  { name: 'Amina Client', email: 'client@libas.dz', password: 'client123', role: 'customer' }
];
const products = () => db.get(K.p, null) || (db.set(K.p, SEED), SEED);
const users = () => db.get(K.u, null) || (db.set(K.u, SEED_USERS), SEED_USERS);
const orders = () => db.get(K.o, []);
const me = () => { const e = db.get(K.s, null); return e ? users().find(u => u.email === e) || null : null; };
const cart = () => db.get(K.c, []);
const count = () => cart().reduce((s, l) => s + l.qty, 0);
const lines = () => cart().map((l, i) => ({ ...l, i, p: products().find(x => x.id === l.id) })).filter(l => l.p);
function totals(ls, code) {
  const sub = ls.reduce((s, l) => s + l.p.price * l.qty, 0), disc = Math.round(sub * (COUPONS[code] || 0) / 100);
  const ship = sub - disc === 0 || sub - disc >= FREE ? 0 : SHIP;
  return { sub, disc, ship, total: sub - disc + ship };
}
function toast(m) {
  let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = m; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 2200);
}
function need(role) {
  const u = me();
  if (!u) { location.replace('auth.html?next=' + (location.pathname.split('/').pop() || 'index.html')); return null; }
  if (role && u.role !== role) { $('main').innerHTML = '<p class="empty">This page is for the store admin only.</p>'; return null; }
  return u;
}
function garment(type, color) {
  const s = 'stroke="#14213D" stroke-opacity=".4" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  const body = 'M62 34 L88 42 Q100 58 112 42 L138 34 L184 128 L160 138 L142 100 L142 174 L58 174 L58 100 L40 138 L16 128 Z';
  const tee = 'M62 30 L90 40 Q100 52 110 40 L138 30 L182 62 L160 84 L142 74 L142 172 L58 172 L58 74 L40 84 L18 62 Z';
  const D = {
    tshirt: [tee, 'M90 40 Q100 54 110 40'], shirt: [tee, 'M100 64 V172 M90 40 L100 64 L110 40'],
    hoodie: [body, 'M88 42 Q100 18 112 42 M76 134 H124 L130 160 H70 Z'],
    jacket: [body, 'M100 58 V174 M88 42 L100 62 L112 42 M70 132 H88 M112 132 H130'],
    pants: ['M62 20 H138 L148 182 H108 L100 74 L92 182 H52 Z', 'M62 34 H138'],
    dress: ['M80 20 H120 L128 72 L170 182 H30 L72 72 Z', 'M72 72 H128 M86 20 Q100 36 114 20']
  };
  const [b, d] = D[type] || D.tshirt;
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><path d="${b}" fill="${color}" ${s}/><path d="${d}" fill="none" ${s}/></svg>`;
}
function card(p) {
  const tag = p.stock <= 0 ? '<span class="tag out">Sold out</span>' : p.stock <= 5 ? `<span class="tag low">Only ${p.stock} left</span>` : '';
  return `<article class="card"><a class="thumb" href="product.html?id=${p.id}" aria-label="${esc(p.name)}">${garment(p.type, p.color)}</a>
  <div class="info"><h3><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3><p class="price">${fmt(p.price)}${tag}</p></div></article>`;
}
function chrome() {
  const u = me(), pg = document.body.dataset.page;
  const a = (h, t, k) => `<a href="${h}"${pg === k ? ' aria-current="page"' : ''}>${t}</a>`;
  $('#site-header').innerHTML = `<div class="wrap bar"><a class="brand" href="index.html">Libas</a><nav>${a('index.html', 'Home', 'home')}${a('products.html', 'Shop', 'shop')}${a('cart.html', 'Cart (' + count() + ')', 'cart')}${u ? a('orders.html', 'My orders', 'orders') : ''}${u && u.role === 'admin' ? a('admin.html', 'Admin', 'admin') : ''}${u ? '<button class="lk" id="out">Log out</button>' : a('auth.html', 'Log in', 'auth')}</nav></div>`;
  $('#site-footer').innerHTML = '<div class="wrap">Libas is a student prototype. Demo data stays in your browser.</div>';
  if ($('#out')) $('#out').onclick = () => { db.set(K.s, null); location.href = 'index.html'; };
}

/* ---------- pages ---------- */
function initHome() {
  $('#featured').innerHTML = products().slice(0, 4).map(card).join('');
  $('#rail').innerHTML = [['tshirt', '#2B4C7E'], ['hoodie', '#C9A7C7'], ['dress', '#A3354B']].map(g => `<div>${garment(...g)}</div>`).join('');
}
function initShop() {
  const all = products(), sizes = [...new Set(all.flatMap(p => p.sizes))];
  $('#f-size').innerHTML += sizes.map(s => `<option>${s}</option>`).join('');
  const cat = new URLSearchParams(location.search).get('cat'); if (cat) $('#f-cat').value = cat;
  const run = () => {
    const q = $('#f-q').value.toLowerCase(), c = $('#f-cat').value, s = $('#f-size').value, max = +$('#f-price').value, o = $('#f-sort').value;
    $('#f-out').textContent = fmt(max);
    const l = all.filter(p => p.name.toLowerCase().includes(q) && (!c || p.category === c) && (!s || p.sizes.includes(s)) && p.price <= max);
    l.sort((x, y) => o === 'asc' ? x.price - y.price : o === 'desc' ? y.price - x.price : y.id - x.id);
    $('#count').textContent = l.length + ' items';
    $('#grid').innerHTML = l.length ? l.map(card).join('') : '<p class="empty">No clothes match these filters. Raise the price or pick another size.</p>';
  };
  $$('.filters input,.filters select').forEach(e => e.addEventListener('input', run)); run();
}
function initProduct() {
  const p = products().find(x => x.id === +new URLSearchParams(location.search).get('id')), box = $('#detail');
  if (!p) { box.innerHTML = '<p class="empty">We could not find this item. <a href="products.html">Back to the shop</a></p>'; return; }
  document.title = p.name + ' | Libas'; let size = null;
  box.innerHTML = `<div class="detail"><div class="big">${garment(p.type, p.color)}</div><div>
  <p class="muted">${CAT[p.category]}</p><h1>${esc(p.name)}</h1><p class="price">${fmt(p.price)}</p><p>${esc(p.description)}</p>
  <fieldset><legend>Size</legend><div class="sizes">${p.sizes.map(s => `<button type="button" class="size" aria-pressed="false">${s}</button>`).join('')}</div></fieldset>
  <label>Quantity<input id="qty" type="number" min="1" max="10" value="1"></label><p id="msg" class="error" role="alert"></p>
  <button class="btn" id="add"${p.stock <= 0 ? ' disabled' : ''}>${p.stock <= 0 ? 'Sold out' : 'Add to cart'}</button></div></div>`;
  $$('.size').forEach(b => b.onclick = () => { size = b.textContent; $$('.size').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#add').onclick = () => {
    const q = Math.max(1, +$('#qty').value || 1), c = cart(), l = c.find(x => x.id === p.id && x.size === size);
    if (!size) { $('#msg').textContent = 'Choose a size first.'; return; }
    if (q + (l ? l.qty : 0) > p.stock) { $('#msg').textContent = `Only ${p.stock} in stock.`; return; }
    l ? l.qty += q : c.push({ id: p.id, size, qty: q }); db.set(K.c, c); $('#msg').textContent = ''; chrome(); toast('Added to your cart');
  };
}
function initCart() {
  const area = $('#cart-area');
  const render = () => {
    const ls = lines(), code = db.get(K.k, ''), t = totals(ls, code), u = me(); chrome();
    if (!ls.length) { area.innerHTML = '<p class="empty">Your cart is empty. <a href="products.html">Browse the shop</a></p>'; return; }
    area.innerHTML = `<div class="cart-layout"><div>${ls.map(l => `<div class="line"><div class="mini">${garment(l.p.type, l.p.color)}</div>
    <div><h3>${esc(l.p.name)}</h3><p class="muted">Size ${esc(l.size)}, ${fmt(l.p.price)}</p></div>
    <div class="qtyctl"><button data-a="dec" data-i="${l.i}" aria-label="Fewer">−</button><span>${l.qty}</span><button data-a="inc" data-i="${l.i}" aria-label="More">+</button></div>
    <button class="lk" data-a="rm" data-i="${l.i}">Remove</button></div>`).join('')}</div>
    <aside class="summary"><dl><dt>Subtotal</dt><dd>${fmt(t.sub)}</dd>${t.disc ? `<dt>Coupon ${esc(code)}</dt><dd>-${fmt(t.disc)}</dd>` : ''}<dt>Delivery</dt><dd>${t.ship ? fmt(t.ship) : 'Free'}</dd><dt class="total">Total</dt><dd class="total">${fmt(t.total)}</dd></dl>
    <label>Coupon code<input id="code" placeholder="LIBAS10"></label><p id="cmsg" class="error"></p><button class="btn ghost" data-a="coupon">Apply coupon</button>
    <h2>Checkout</h2>${u ? `<form id="co"><label>Phone<input name="phone" placeholder="0555123456" required></label>
    <label>Wilaya<input name="wilaya" required></label><label>Address<textarea name="address" rows="2" required></textarea></label>
    <label><input type="radio" name="pay" value="Cash on delivery" checked style="display:inline;width:auto"> Cash on delivery</label>
    <label><input type="radio" name="pay" value="Card (simulated)" style="display:inline;width:auto"> Card (simulation only)</label>
    <p id="emsg" class="error" role="alert"></p><button class="btn" type="submit">Place order</button></form>`
        : '<p class="stitch">You need an account to order. <a href="auth.html?next=cart.html">Log in or sign up</a></p>'}</aside></div>`;
  };
  area.addEventListener('click', e => {
    const a = e.target.dataset.a; if (!a) return;
    const c = cart(), l = c[+e.target.dataset.i];
    if (a === 'coupon') { const v = $('#code').value.trim().toUpperCase(); if (COUPONS[v]) { db.set(K.k, v); render(); } else $('#cmsg').textContent = 'This code is not valid.'; return; }
    const p = products().find(x => x.id === l.id);
    if (a === 'rm') c.splice(+e.target.dataset.i, 1);
    if (a === 'dec' && l.qty > 1) l.qty--;
    if (a === 'inc') { if (l.qty < p.stock) l.qty++; else toast('No more in stock'); }
    db.set(K.c, c); render();
  });
  area.addEventListener('submit', e => {
    e.preventDefault(); const f = new FormData(e.target), u = me(), ls = lines(), ps = products();
    if (!/^0[567]\d{8}$/.test(f.get('phone').trim())) { $('#emsg').textContent = 'Enter a valid mobile number, like 0555123456.'; return; }
    const bad = ls.find(l => l.qty > l.p.stock); if (bad) { $('#emsg').textContent = `${bad.p.name} has only ${bad.p.stock} left.`; return; }
    const t = totals(ls, db.get(K.k, ''));
    ls.forEach(l => ps.find(x => x.id === l.id).stock -= l.qty); db.set(K.p, ps);
    db.set(K.o, [...orders(), { id: 'CMD-' + Date.now().toString().slice(-6), email: u.email, name: u.name, phone: f.get('phone'), wilaya: f.get('wilaya'), address: f.get('address'), pay: f.get('pay'), items: ls.map(l => ({ id: l.id, name: l.p.name, size: l.size, qty: l.qty })), total: t.total, status: 'Pending', date: new Date().toLocaleString() }]);
    db.set(K.c, []); db.set(K.k, ''); toast('Order placed'); setTimeout(() => location.href = 'orders.html', 700);
  });
  render();
}
function initAuth() {
  const next = (new URLSearchParams(location.search).get('next') || '').match(/^[a-z]+\.html$/);
  const go = u => location.href = next ? next[0] : u.role === 'admin' ? 'admin.html' : 'index.html';
  $('#login').onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target);
    const u = users().find(x => x.email === f.get('email').trim().toLowerCase() && x.password === f.get('password'));
    if (!u) { $('#lmsg').textContent = 'Email or password is incorrect.'; return; }
    db.set(K.s, u.email); go(u);
  };
  $('#signup').onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target), email = f.get('email').trim().toLowerCase(), l = users();
    if (l.some(x => x.email === email)) { $('#smsg').textContent = 'This email already has an account. Log in instead.'; return; }
    if (f.get('password').length < 6) { $('#smsg').textContent = 'Use a password of at least 6 characters.'; return; }
    const u = { name: f.get('name').trim(), email, password: f.get('password'), role: 'customer' };
    db.set(K.u, [...l, u]); db.set(K.s, email); go(u);
  };
}
function initOrders() {
  const u = need(); if (!u) return;
  const l = orders().filter(o => o.email === u.email).reverse();
  $('#orders-area').innerHTML = l.length ? l.map(o => `<div class="box"><h3>${o.id} <span class="st ${o.status}">${o.status}</span></h3>
  <p class="muted">${esc(o.date)}, ${esc(o.pay)}</p><ul>${o.items.map(i => `<li>${i.qty} × ${esc(i.name)} (${esc(i.size)})</li>`).join('')}</ul>
  <p>Deliver to ${esc(o.address)}, ${esc(o.wilaya)}. <strong>${fmt(o.total)}</strong></p>
  ${o.status === 'Pending' ? `<button class="btn ghost" data-id="${o.id}">Cancel order</button>` : ''}</div>`).join('')
    : '<p class="empty">No orders yet. <a href="products.html">Start shopping</a></p>';
  $('#orders-area').onclick = e => {
    const id = e.target.dataset.id; if (!id) return; setStatus(id, 'Cancelled'); initOrders();
  };
}
function setStatus(id, status) {
  const l = orders(), o = l.find(x => x.id === id); if (!o || o.status === status) return;
  if (status === 'Cancelled') { const ps = products(); o.items.forEach(i => { const p = ps.find(x => x.id === i.id); if (p) p.stock += i.qty; }); db.set(K.p, ps); }
  o.status = status; db.set(K.o, l);
}
function initAdmin() {
  if (!need('admin')) return;
  const show = n => { $$('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === n)); $$('.panel').forEach(p => p.hidden = p.id !== 'tab-' + n); };
  $$('[data-tab]').forEach(b => b.onclick = () => show(b.dataset.tab));
  const draw = () => {
    $('#ptable').innerHTML = '<tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr>' + products().map(p => `<tr><td>${esc(p.name)}</td><td>${CAT[p.category]}</td><td>${fmt(p.price)}</td><td>${p.stock}</td><td><button class="lk" data-e="${p.id}">Edit</button> <button class="lk" data-d="${p.id}">Delete</button></td></tr>`).join('');
    $('#otable').innerHTML = '<tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr>' + (orders().length ? orders().slice().reverse().map(o => `<tr><td>${o.id}</td><td>${esc(o.name)}, ${esc(o.phone)}</td><td>${fmt(o.total)}</td><td><select data-o="${o.id}"${o.status === 'Cancelled' ? ' disabled' : ''}>${['Pending', 'Shipped', 'Delivered', 'Cancelled'].map(s => `<option${s === o.status ? ' selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('') : '<tr><td colspan="4">No orders yet.</td></tr>');
  };
  $('#ptable').onclick = e => {
    const ps = products();
    if (e.target.dataset.d && confirm('Delete this product?')) { db.set(K.p, ps.filter(p => p.id !== +e.target.dataset.d)); draw(); }
    if (e.target.dataset.e) { const p = ps.find(x => x.id === +e.target.dataset.e), f = $('#pform'); f.pid.value = p.id; f.pname.value = p.name; f.pcat.value = p.category; f.ptype.value = p.type; f.price.value = p.price; f.stock.value = p.stock; f.sizes.value = p.sizes.join(' '); f.color.value = p.color; f.description.value = p.description; f.scrollIntoView(); }
  };
  $('#otable').onchange = e => { if (e.target.dataset.o) { setStatus(e.target.dataset.o, e.target.value); draw(); } };
  $('#pform').onsubmit = e => {
    e.preventDefault(); const f = e.target, ps = products(), id = +f.pid.value || Math.max(0, ...ps.map(p => p.id)) + 1;
    const p = P(id, f.pname.value.trim(), f.pcat.value, f.ptype.value, +f.price.value, f.color.value, f.sizes.value.trim().replace(/\s+/g, ' '), +f.stock.value, f.description.value.trim());
    const i = ps.findIndex(x => x.id === id); i < 0 ? ps.push(p) : ps[i] = p; db.set(K.p, ps); f.reset(); f.pid.value = ''; draw(); toast('Product saved');
  };
  draw(); show('products');
}
document.addEventListener('DOMContentLoaded', () => {
  chrome();
  ({ home: initHome, shop: initShop, product: initProduct, cart: initCart, auth: initAuth, orders: initOrders, admin: initAdmin })[document.body.dataset.page]?.();
});
