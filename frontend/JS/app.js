// ==========================================
// 1. VARIABEL GLOBAL
// ==========================================
let currentUser = null;
let products = [];
let users = [];
let cart = [];
let currentPayMethod = 'cash';
let lastTransaction = null;

// ==========================================
// 2. AUTENTIKASI (LOGIN & LOGOUT)
// ==========================================
async function handleLogin() {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const btn = document.querySelector('.login-btn');
  const loadingText = document.getElementById('loading-text');

  try {
    const response = await fetch('http://localhost:3000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await response.json();

    if (data.success) {
      currentUser = data.user;
      if(loadingText) loadingText.classList.add('show');
      if(btn) { btn.innerHTML = 'Memproses...'; btn.disabled = true; }
      
      setTimeout(() => {
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('main-dashboard').classList.add('active');
        fetchProductsFromDB(); 
        fetchUsersFromDB();
        updateCartUI();
        showToast('Selamat datang di KasirKu!');
      }, 1500);
    } else {
      showToast('Username atau Password salah!', 'error');
      const loginContainer = document.querySelector('.login-container');
      loginContainer.style.animation = 'shake 0.5s';
      setTimeout(() => { loginContainer.style.animation = ''; }, 500);
    }
  } catch (error) {
    showToast('Gagal terhubung ke server', 'error');
  }
}

function handleLogout() {
  document.getElementById('main-dashboard').classList.remove('active');
  document.getElementById('login-screen').classList.remove('hidden');
  cart = [];
  updateCartUI();
}

// ==========================================
// 3. MANAJEMEN PRODUK
// ==========================================
async function fetchProductsFromDB() {
  try {
    const response = await fetch('http://localhost:3000/api/products');
    const data = await response.json();
    products = data.map(p => ({
      id: p.id_produk, name: p.nama_produk, category: p.kategori,
      price: p.harga, stock: p.stok, icon: 'fa-box'
    }));
    renderProducts();
    renderProductTable();
  } catch (error) { showToast("Gagal load produk", "error"); }
}

async function saveNewProduct(e) {
  e.preventDefault();
  const newProduct = {
    nama_produk: document.getElementById('new-name').value,
    kategori: document.getElementById('new-category').value,
    harga: parseInt(document.getElementById('new-price').value),
    stok: parseInt(document.getElementById('new-stock').value)
  };
  await fetch('http://localhost:3000/api/products', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newProduct)
  });
  closeAddProduct();
  showToast('Produk disimpan ke Database!');
  fetchProductsFromDB();
}

async function deleteProduct(id) {
  if (confirm("Apakah Anda yakin ingin menghapus produk ini?")) {
    await fetch(`http://localhost:3000/api/products/${id}`, { method: 'DELETE' });
    showToast('Produk berhasil dihapus!');
    fetchProductsFromDB();
  }
}

// ==========================================
// 4. MANAJEMEN PENGGUNA
// ==========================================
async function fetchUsersFromDB() {
  try {
    const response = await fetch('http://localhost:3000/api/users');
    users = await response.json();
    renderUsersTable();
  } catch (error) { showToast("Gagal load user", "error"); }
}

async function saveNewUser(e) {
  e.preventDefault();
  const newUser = {
    nama: document.getElementById('user-fullname').value,
    username: document.getElementById('user-username').value,
    password: document.getElementById('user-password').value,
    role: document.getElementById('user-role').value
  };
  
  const res = await fetch('http://localhost:3000/api/users', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newUser)
  });

  if (res.ok) {
    closeAddUser();
    showToast('Pengguna disimpan ke Database!');
    fetchUsersFromDB();
  } else {
    showToast('Username sudah dipakai!', 'error');
  }
}

async function deleteUser(id) {
  if (confirm("Hapus pengguna ini?")) {
    await fetch(`http://localhost:3000/api/users/${id}`, { method: 'DELETE' });
    showToast('Pengguna dihapus!');
    fetchUsersFromDB();
  }
}

// ==========================================
// 5. RENDER TAMPILAN (HTML)
// ==========================================
function renderProducts() {
  const grid = document.getElementById('product-grid');
  if(!grid) return;
  grid.innerHTML = products.map(p => `
    <div class="product-card" onclick="addToCart(${p.id})">
      <div class="product-icon"><i class="fas ${p.icon}"></i></div>
      <div class="product-name">${p.name}</div>
      <div class="product-price">Rp ${p.price.toLocaleString('id-ID')}</div>
      <div class="product-stock">Stok: ${p.stock}</div>
    </div>
  `).join('');
}

function renderProductTable() {
  const tbody = document.getElementById('product-table-body');
  if(!tbody) return;
  
  tbody.innerHTML = products.map(p => `
    <tr>
      <td>#${p.id.toString().padStart(3, '0')}</td>
      <td style="font-weight:600">${p.name}</td>
      <td>${p.category}</td>
      <td>Rp ${p.price.toLocaleString('id-ID')}</td>
      <td style="font-weight:700; color:${p.stock > 10 ? '#1e293b' : '#ef4444'}">${p.stock} Pcs</td>
      <td><span class="status-badge ${p.stock > 10 ? 'in-stock' : 'low-stock'}">${p.stock > 10 ? 'Tersedia' : 'Menipis'}</span></td>
      <td>
        <button onclick="deleteProduct(${p.id})" style="background:#ef4444; color:white; border:none; padding:6px 10px; border-radius:6px; cursor:pointer;">
          <i class="fas fa-trash"></i> Hapus
        </button>
      </td>
    </tr>
  `).join('');
}

function renderUsersTable() {
  const tbody = document.getElementById('user-table-body');
  if(!tbody) return;
  tbody.innerHTML = users.map(u => `
    <tr>
      <td>#${u.id_user}</td>
      <td style="font-weight:600">${u.nama}</td>
      <td>@${u.username}</td>
      <td><span class="status-badge ${u.role === 'admin' ? 'role-admin' : 'role-kasir'}">${u.role.toUpperCase()}</span></td>
      <td><span style="color:#10b981; font-weight:600;"><i class="fas fa-check-circle"></i> Aktif</span></td>
      <td>
        <button onclick="deleteUser(${u.id_user})" style="background:#ef4444; color:white; border:none; padding:6px 10px; border-radius:6px; cursor:pointer;">
          <i class="fas fa-trash"></i> Hapus
        </button>
      </td>
    </tr>
  `).join('');
}

// ==========================================
// 6. NAVIGASI & MODAL
// ==========================================
  function switchView(viewName, el) {
  document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
  if (el) el.classList.add('active');
  
  // Menyembunyikan semua halaman
  document.querySelectorAll('.content-area').forEach(area => area.classList.remove('active'));
  
  // Memunculkan halaman yang dipilih
  const targetView = document.getElementById(`view-${viewName}`);
  if(targetView) {
      targetView.classList.add('active');
  } else {
      console.error("Halaman tidak ditemukan: view-" + viewName);
  }

  // Memuat data laporan jika menu laporan diklik
  if (viewName === 'reports') {
    loadReports('harian');
  }
}

function openAddProduct() { document.getElementById('add-product-form').reset(); document.getElementById('add-product-modal').classList.add('active'); }
function closeAddProduct() { document.getElementById('add-product-modal').classList.remove('active'); }
function openAddUser() { document.getElementById('add-user-form').reset(); document.getElementById('add-user-modal').classList.add('active'); }
function closeAddUser() { document.getElementById('add-user-modal').classList.remove('active'); }
function closeDetail() { document.getElementById('detail-modal').classList.remove('active'); }

// ==========================================
// 7. LOGIKA KASIR (POS)
// ==========================================
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  const existingItem = cart.find(item => item.id === productId);
  if (product.stock <= 0) { showToast('Stok habis!', 'error'); return; }
  
  if (existingItem) {
    if (existingItem.qty < product.stock) existingItem.qty++;
    else showToast('Stok tidak cukup!', 'error');
  } else {
    cart.push({ ...product, qty: 1 });
  }
  updateCartUI();
}

function updateQty(productId, change) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += change;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== productId);
  else if (item.qty > item.stock) item.qty = item.stock;
  updateCartUI();
}

function updateCartUI() {
  const cartItems = document.getElementById('cart-items');
  const cartCount = document.getElementById('cart-count');
  if(!cartItems) return;
  
  if (cart.length === 0) {
    cartItems.innerHTML = `<div class="empty-state"><i class="fas fa-shopping-cart"></i><p>Keranjang kosong</p></div>`;
    if(cartCount) cartCount.textContent = '0';
  } else {
    cartItems.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-info"><h4>${item.name}</h4><p>Rp ${item.price.toLocaleString('id-ID')} x ${item.qty}</p></div>
        <div class="cart-item-controls">
          <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
          <span style="font-weight:600;width:20px;text-align:center">${item.qty}</span>
          <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
        </div>
      </div>
    `).join('');
    if(cartCount) cartCount.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const tax = Math.round(subtotal * 0.11);
  const total = subtotal + tax;

  if(document.getElementById('subtotal')) document.getElementById('subtotal').textContent = `Rp ${subtotal.toLocaleString('id-ID')}`;
  if(document.getElementById('tax')) document.getElementById('tax').textContent = `Rp ${tax.toLocaleString('id-ID')}`;
  if(document.getElementById('total')) document.getElementById('total').textContent = `Rp ${total.toLocaleString('id-ID')}`;
}

// ==========================================
// 8. PEMBAYARAN & STRUK
// ==========================================
function openPayment() {
  if (cart.length === 0) { showToast('Keranjang kosong!', 'error'); return; }
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const total = subtotal + Math.round(subtotal * 0.11);
  document.getElementById('pay-total-amount').textContent = `Rp ${total.toLocaleString('id-ID')}`;
  document.getElementById('pay-amount').value = '';
  document.getElementById('pay-change').textContent = 'Rp 0';
  document.getElementById('payment-modal').classList.add('active');
}

function closePayment() { document.getElementById('payment-modal').classList.remove('active'); }

function selectPayMethod(el, method) {
  document.querySelectorAll('.pay-method').forEach(m => m.classList.remove('selected'));
  el.classList.add('selected'); currentPayMethod = method;
}

function calculateChange() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const total = subtotal + Math.round(subtotal * 0.11);
  const paid = parseInt(document.getElementById('pay-amount').value) || 0;
  document.getElementById('pay-change').textContent = (paid - total) >= 0 ? `Rp ${(paid-total).toLocaleString('id-ID')}` : `- Rp ${Math.abs(paid-total).toLocaleString('id-ID')}`;
}

async function confirmPayment() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const tax = Math.round(subtotal * 0.11);
  const total = subtotal + tax;
  const paid = parseInt(document.getElementById('pay-amount').value) || 0;

  if (currentPayMethod === 'cash' && paid < total) { showToast('Uang kurang!', 'error'); return; }

  lastTransaction = {
    id: 'TRX-' + Date.now().toString().slice(-8),
    date: new Date(), cashier: currentUser ? currentUser.nama : 'Admin',  items: cart.map(i => ({ ...i })),
    subtotal, tax, total, paid: currentPayMethod === 'cash' ? paid : total,
    change: currentPayMethod === 'cash' ? paid - total : 0, method: currentPayMethod
  };

  // SIMPAN TRANSAKSI KE DATABASE
  const dataTransaksi = {
    nama_kasir: lastTransaction.cashier,
    total_harga: total,
    items: cart.map(i => ({ nama_produk: i.name, qty: i.qty, subtotal: i.price * i.qty }))
  };

  try {
    await fetch('http://localhost:3000/api/transaksi', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dataTransaksi)
    });

    for (let item of cart) {
        await fetch(`http://localhost:3000/api/products/${item.id}/stok`, {
            method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ qty: item.qty })
        });
    }
  } catch (err) { console.error(err); }

  fetchProductsFromDB();
  cart = []; updateCartUI(); closePayment();
  showToast('Transaksi berhasil!');
  renderInvoice(lastTransaction);
  document.getElementById('invoice-overlay').classList.add('active');
}

function renderInvoice(trx) {
  // Bagian Info Transaksi (Dinamis mengikuti kasir yang login)
  document.getElementById('receipt-meta').innerHTML = `
    <span>No. Transaksi</span><span>${trx.id}</span>
    <span>Tanggal</span><span>${trx.date.toLocaleDateString('id-ID')} ${trx.date.toLocaleTimeString('id-ID', {hour:'2-digit',minute:'2-digit'})}</span>
    <span>Kasir</span><span>${trx.cashier}</span>
    <span>Metode</span><span>${trx.method.toUpperCase()}</span>
  `;

  // Daftar Barang
  document.getElementById('receipt-items').innerHTML = trx.items.map(item => `
    <div class="receipt-item">
      <span class="receipt-item-name">${item.name}</span>
      <span class="receipt-item-qty">${item.qty}x</span>
      <span class="receipt-item-price">${(item.price * item.qty).toLocaleString('id-ID')}</span>
    </div>
  `).join('');

  // Total Harga
  document.getElementById('receipt-totals').innerHTML = `
    <div><span>Subtotal</span><span>Rp ${trx.subtotal.toLocaleString('id-ID')}</span></div>
    <div><span>Pajak (11%)</span><span>Rp ${trx.tax.toLocaleString('id-ID')}</span></div>
    <div class="grand"><span>TOTAL</span><span>Rp ${trx.total.toLocaleString('id-ID')}</span></div>
    <div><span>Tunai</span><span>Rp ${trx.paid.toLocaleString('id-ID')}</span></div>
    <div><span>Kembali</span><span>Rp ${trx.change.toLocaleString('id-ID')}</span></div>
  `;
}

function closeInvoice() { document.getElementById('invoice-overlay').classList.remove('active'); }
function printInvoice() { window.print(); }

// ==========================================
// 9. FITUR LAPORAN
// ==========================================
async function loadReports(tipe) {
  try {
    const response = await fetch(`http://localhost:3000/api/laporan?tipe=${tipe}`);
    const data = await response.json();
    
    const tbody = document.getElementById('report-table-body');
    if(data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center">Belum ada transaksi.</td></tr>`;
        return;
    }

    tbody.innerHTML = data.map(trx => `
        <tr>
            <td>#${trx.id_transaksi}</td>
            <td>${new Date(trx.tanggal).toLocaleString('id-ID')}</td>
            <td>${trx.nama_kasir}</td>
            <td style="font-weight:bold; color:#10b981;">Rp ${parseFloat(trx.total_harga).toLocaleString('id-ID')}</td>
            <td>
                <button onclick="viewDetail(${trx.id_transaksi})" style="background:#3b82f6; color:white; border:none; padding:5px 10px; border-radius:5px; cursor:pointer;">
                    <i class="fas fa-eye"></i> Rincian
                </button>
            </td>
        </tr>
    `).join('');
  } catch (error) { showToast('Gagal memuat laporan', 'error'); }
}

async function viewDetail(id_transaksi) {
  try {
    const response = await fetch(`http://localhost:3000/api/laporan/${id_transaksi}`);
    const data = await response.json();
    
    const tbody = document.getElementById('detail-table-body');
    tbody.innerHTML = data.map(item => `
        <tr>
            <td>${item.nama_produk}</td>
            <td>${item.qty}</td>
            <td>Rp ${parseFloat(item.subtotal).toLocaleString('id-ID')}</td>
        </tr>
    `).join('');

    document.getElementById('detail-modal').classList.add('active');
  } catch (error) { showToast('Gagal memuat rincian', 'error'); }
}

// ==========================================
// 10. NOTIFIKASI TOAST
// ==========================================
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  if(!toast) return;
  const toastMsg = document.getElementById('toast-message');
  const icon = toast.querySelector('i');
  toastMsg.textContent = message;
  toast.style.background = type === 'error' ? '#ef4444' : '#1e293b';
  icon.className = type === 'error' ? 'fas fa-exclamation-circle' : 'fas fa-check-circle';
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// Inisialisasi
updateCartUI();