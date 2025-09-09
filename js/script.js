
const CART_KEY = 'lookeye_cart_v4';
function readCart(){ try{ return JSON.parse(localStorage.getItem(CART_KEY)) || []; }catch(e){ return []; } }
function writeCart(items){ localStorage.setItem(CART_KEY, JSON.stringify(items)); renderCartBadge(); }
function currency(n){ return 'Rp ' + (n||0).toLocaleString('id-ID'); }

function showToast(msg){
  let t = document.getElementById('toast');
  if(!t){
    t = document.createElement('div');
    t.id = 'toast';
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
}

function addToCart(item){
  const cart = readCart();
  const idx = cart.findIndex(i => i.slug === item.slug);
  if(idx>=0){ cart[idx].qty += item.qty || 1; }
  else { cart.push({...item, qty: item.qty || 1}); }
  writeCart(cart);
  const cartBtn=document.querySelector('.cart-icon'); 
  if(cartBtn){cartBtn.classList.remove('shake'); void cartBtn.offsetWidth; cartBtn.classList.add('shake');}
  showToast('Produk berhasil ditambahkan ke keranjang');
}
function removeFromCart(slug){
  writeCart(readCart().filter(i => i.slug !== slug));
  renderCartPage();
  showToast('Produk dihapus dari keranjang');
}
function setQty(slug, delta){
  const cart = readCart();
  const idx = cart.findIndex(i => i.slug === slug);
  if(idx>=0){
    cart[idx].qty = Math.max(1, cart[idx].qty + delta);
    writeCart(cart);
  }
  renderCartPage();
}
function renderCartBadge(){
  const el = document.getElementById('cart-count');
  if(!el) return;
  const sum = readCart().reduce((a,b)=>a+b.qty,0);
  el.textContent = sum;
}
function initCommonHeader(){
  renderCartBadge();
  const toCart = document.getElementById('to-cart');
  if(toCart){ toCart.addEventListener('click', ()=> window.location.href='cart.html'); }
}
function populateGrid(list){
  const grid = document.getElementById('product-grid');
  if(!grid) return;
  grid.innerHTML = list.map(p => {
    const data = JSON.stringify({slug:p.slug,name:p.name,price:p.price,img:p.img});
    return `
    <article class="card product-card reveal">
      <img src="${p.img}" alt="${p.name}">
      <div class="card-body">
        <h3>${p.name}</h3>
        <p class="price">Rp ${p.price.toLocaleString('id-ID')}</p>
        <p class="desc">${p.short}</p>
        <div class="actions">
          <a class="btn secondary" href="product_${p.slug}.html">Detail</a>
          <button class="btn" onclick='addToCart(${data})'>Beli</button>
        </div>
      </div>
    </article>`;
  }).join('');
  applyReveal();
}
function renderCartPage(){
  const holder = document.getElementById('cart-holder');
  const sumBox = document.getElementById('cart-sum');
  if(!holder || !sumBox) return;
  const cart = readCart();
  holder.innerHTML = '';
  let total = 0;
  if(cart.length === 0){
    holder.innerHTML = '<p>Keranjang kosong. <a href="products.html">Belanja sekarang</a></p>';
    sumBox.innerHTML = '';
    return;
  }
  cart.forEach(i=>{
    const row = document.createElement('div');
    row.className = 'cart-row reveal';
    row.innerHTML = `
      <img src="${i.img||''}" alt="${i.name}">
      <div>
        <div style="font-weight:800;font-family:Poppins">${i.name}</div>
        <div class="hide-sm" style="color:#6b7280">${currency(i.price)}</div>
      </div>
      <div class="qty-box">
        <button onclick="setQty('${i.slug}',-1)">−</button>
        <span>${i.qty}</span>
        <button onclick="setQty('${i.slug}',1)">+</button>
      </div>
      <div class="hide-sm" style="font-weight:800">${currency(i.price * i.qty)}</div>
      <button class="btn secondary" style="flex:0" onclick="removeFromCart('${i.slug}')">Hapus</button>
    `;
    holder.appendChild(row);
    total += i.price * i.qty;
  });
  sumBox.innerHTML = `
    <div class="summary reveal">
      <div style="display:flex;justify-content:space-between;margin-bottom:8px">
        <span>Subtotal</span><strong>${currency(total)}</strong>
      </div>
      <div class="cart-small" style="color:#6b7280">*Harga belum termasuk ongkir (demo)</div>
      <div class="actions" style="margin-top:10px">
        <a class="btn secondary" href="products.html">Lanjut Belanja</a>
        <a class="btn" href="checkout.html">Lanjut Checkout</a>
      </div>
    </div>
  `;
  applyReveal();
}
function renderCheckout(){
  const tableBox = document.getElementById('checkout-table');
  if(!tableBox) return;
  const cart = readCart();
  if(cart.length===0){ tableBox.innerHTML = '<p>Keranjang kosong.</p>'; return; }
  let rows = cart.map(i=>`
    <tr><td>${i.name}</td><td>${i.qty}</td><td>${currency(i.price)}</td><td>${currency(i.price*i.qty)}</td></tr>
  `).join('');
  const total = cart.reduce((a,b)=>a+b.qty*b.price,0);
  tableBox.innerHTML = `
    <table class="table reveal">
      <thead><tr><th>Produk</th><th>Qty</th><th>Harga</th><th>Subtotal</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><td colspan="3">Total</td><td>${currency(total)}</td></tr></tfoot>
    </table>
  `;
  const form = document.getElementById('checkout-form');
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    alert('Selamat! ' + (data.nama || 'Customer') + '\nPesanan berhasil dicatat (DEMO).\nAlamat: ' + (data.alamat||'-'));
    localStorage.removeItem(CART_KEY);
    window.location.href = 'index.html';
  });
}

function applyReveal(){
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){ e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, {threshold:0.12});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
}

document.addEventListener('DOMContentLoaded', ()=>{
  initCommonHeader();
  applyReveal();
  if(window.PRODUCTS){ populateGrid(window.PRODUCTS); }
  renderCartPage();
  renderCheckout();
});
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.setQty = setQty;
