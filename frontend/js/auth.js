const DEFAULT_NAMA_TOKO = 'RetailSync';

function getUser() {
  const u = localStorage.getItem('retailsync_user');
  return u ? JSON.parse(u) : null;
}

function setUser(user) {
  localStorage.setItem('retailsync_user', JSON.stringify(user));
}

function getNamaToko() {
  return localStorage.getItem('retailsync_nama_toko') || DEFAULT_NAMA_TOKO;
}

function setNamaToko(nama) {
  const trimmed = (nama || '').trim();
  if (!trimmed) return false;
  localStorage.setItem('retailsync_nama_toko', trimmed);
  return true;
}

function logout() {
  localStorage.removeItem('retailsync_user');
  window.location.href = 'index.html';
}

function requireLogin() {
  const user = getUser();
  if (!user) {
    window.location.href = 'index.html';
    return null;
  }
  return user;
}

function editNamaToko(e) {
  if (e) e.preventDefault();
  const saatIni = getNamaToko();
  const baru = prompt('Masukkan nama toko Anda:', saatIni);
  if (baru === null) return;
  if (!setNamaToko(baru)) {
    alert('Nama toko tidak boleh kosong.');
    return;
  }
  const el = document.getElementById('namaTokoDisplay');
  if (el) el.textContent = getNamaToko();
  document.title = document.title.replace(saatIni, getNamaToko());
}

function renderNavbar(activePage) {
  const user = getUser();
  if (!user) return;
  const nav = document.getElementById('mainNavbar');
  if (!nav) return;
  const namaToko = getNamaToko();
  const pages = [
    { id: 'dashboard', label: 'Dashboard', href: 'dashboard.html' },
    { id: 'barang', label: 'Barang', href: 'barang.html' },
    { id: 'stok', label: 'Stok', href: 'stok.html' },
    { id: 'transaksi', label: 'Penjualan', href: 'transaksi.html' },
    { id: 'riwayat', label: 'Riwayat', href: 'riwayat.html' }
  ];
  let html = '<div class="container">';
  html += '<a class="navbar-brand fw-bold" href="#" onclick="editNamaToko(event)" title="Klik untuk ubah nama toko">';
  html += '<span id="namaTokoDisplay">' + namaToko + '</span>';
  html += '<span class="edit-hint">✎</span></a>';
  html += '<button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu" data-bs-theme="dark">';
  html += '<span class="navbar-toggler-icon"></span></button>';
  html += '<div class="collapse navbar-collapse" id="navMenu"><ul class="navbar-nav me-auto">';
  pages.forEach(p => {
    html += '<li class="nav-item"><a class="nav-link ' + (activePage === p.id ? 'active' : '') + '" href="' + p.href + '">' + p.label + '</a></li>';
  });
  html += '</ul><span class="navbar-text me-3">' + user.nama + ' (' + user.role + ')</span>';
  html += '<button class="btn btn-outline-primary btn-sm" onclick="logout()">Keluar</button></div></div>';
  nav.innerHTML = html;
  nav.className = 'navbar navbar-expand-lg navbar-dark rs-navbar mb-4';
}
