const API_BASE = 'http://192.168.56.10:3000/api';

async function apiRequest(url, method = 'GET', body = null) {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' }
  };
  if (body) options.body = JSON.stringify(body);
  const res = await fetch(API_BASE + url, options);
  return res.json();
}

function formatRupiah(n) {
  return 'Rp ' + parseFloat(n || 0).toLocaleString('id-ID');
}

function formatTanggalInput() {
  const d = new Date();
  return d.toISOString().split('T')[0];
}
