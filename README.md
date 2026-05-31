# RetailSync

**RetailSync: Sistem Manajemen Penjualan dan Stok Barang Berbasis Komputasi Awan**

Aplikasi web untuk mengelola penjualan, stok barang, dan riwayat transaksi di lingkungan toko/retail. Sistem dibangun dengan arsitektur **3 mesin virtual (VM)** yang saling terintegrasi, mensimulasikan infrastruktur cloud pada lingkungan lokal (VirtualBox + Vagrant).

---

## Deskripsi Singkat Aplikasi

RetailSync membantu admin dan kasir untuk:

- Login sebagai admin atau kasir
- Melihat dashboard ringkasan penjualan dan stok
- Mengelola data barang (CRUD)
- Mengatur stok barang
- Mencatat transaksi penjualan (stok berkurang otomatis)
- Melihat dan menghapus riwayat transaksi (stok dikembalikan saat hapus)
- Mengubah nama toko di navbar (disimpan di browser)

---

## Arsitektur Sistem (3 VM)

```
┌─────────────────────────────────────────────────────────────────┐
│                    Host (Windows + VirtualBox)                   │
└─────────────────────────────────────────────────────────────────┘
         │                    │                    │
         ▼                    ▼                    ▼
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│  VM Frontend    │  │  VM Backend     │  │  VM Database    │
│  192.168.56.12  │  │  192.168.56.10  │  │  192.168.56.11  │
│                 │  │                 │  │                 │
│  Nginx          │──│  Node.js        │──│  MySQL Server   │
│  HTML/CSS/      │  │  Express.js     │  │  db_retailsync  │
│  Bootstrap      │  │  Port 3000      │  │                 │
└─────────────────┘  └─────────────────┘  └─────────────────┘
     Browser              REST API              Penyimpanan data
   http://.56.12      http://.56.10:3000
```

### Pembagian Fungsi Antar VM

| VM | Hostname | IP | Fungsi Utama |
|----|----------|-----|--------------|
| **Database** | `database` | `192.168.56.11` | Menyimpan data permanen: user, barang, transaksi, detail transaksi. MySQL menerima koneksi dari VM backend. |
| **Backend** | `backend` | `192.168.56.10` | Menjalankan REST API (Node.js + Express). Memproses login, CRUD barang, stok, transaksi, dashboard. Terhubung ke MySQL di VM database. |
| **Frontend** | `frontend` | `192.168.56.12` | Menyajikan antarmuka web statis via Nginx. Browser mengakses halaman HTML/JS yang memanggil API di VM backend. |

### Alur Integrasi Komponen

1. Pengguna membuka browser → `http://192.168.56.12`
2. Halaman frontend memanggil API → `http://192.168.56.10:3000/api/...`
3. Backend memproses request dan query ke MySQL → `192.168.56.11`
4. Response JSON dikembalikan ke frontend untuk ditampilkan

---

## Tools / Teknologi yang Digunakan

| Lapisan | Teknologi |
|---------|-----------|
| Virtualisasi | VirtualBox, Vagrant |
| OS VM | Ubuntu Server 22.04 (`bento/ubuntu-22.04`) |
| Otomasi deploy | Ansible (`playbook.yml`) |
| Frontend | HTML5, CSS3, Bootstrap 5, JavaScript (Fetch API) |
| Backend | Node.js 18, Express.js, mysql2 |
| Database | MySQL 8 |
| Web server (frontend VM) | Nginx |

---

## Struktur Folder Project

```
retailsync/
├── Vagrantfile              # Definisi 3 VM + provisioning
├── playbook.yml             # Ansible: install & deploy per VM
├── README.md                # Dokumentasi utama (file ini)
├── DOKUMENTASI.md           # Dokumentasi sistem ringkas
├── PANDUAN_PRESENTASI.md    # Panduan slide video presentasi
├── .gitignore
├── database/
│   └── schema.sql           # Skema & data awal MySQL
├── backend/
│   ├── package.json
│   ├── server.js            # Entry point API
│   ├── config/
│   │   └── db.js            # Koneksi MySQL
│   └── routes/
│       ├── auth.js          # Login
│       ├── barang.js        # CRUD barang
│       ├── stok.js          # Manajemen stok
│       ├── transaksi.js     # Penjualan & hapus riwayat
│       └── dashboard.js     # Statistik dashboard
└── frontend/
    ├── index.html           # Login
    ├── dashboard.html
    ├── barang.html
    ├── stok.html
    ├── transaksi.html
    ├── riwayat.html
    ├── css/style.css
    └── js/
        ├── api.js           # Helper panggilan API
        └── auth.js          # Login & navbar
```

---

## Prasyarat (di komputer host)

- Windows 10/11 (64-bit)
- RAM minimal 8 GB (disarankan 16 GB)
- [VirtualBox](https://www.virtualbox.org/) 7.0+
- [Vagrant](https://developer.hashicorp.com/vagrant/downloads) 2.3+
- Virtualisasi (VT-x/AMD-V) aktif di BIOS

Verifikasi instalasi:

```powershell
vagrant --version
VBoxManage --version
```

---

## Cara Instalasi dan Menjalankan di VM

### 1. Clone repository

```powershell
git clone <URL-repository-github-anda>
cd retailsync
```

### 2. Nyalakan ketiga VM

```powershell
vagrant up
```

Proses pertama kali membutuhkan waktu (unduh box Ubuntu, provisioning Ansible). Ketiga VM akan dibuat otomatis: `database`, `backend`, `frontend`.

### 3. Cek status VM

```powershell
vagrant status
```

Output yang diharapkan: ketiga VM **running**.

### 4. Akses aplikasi

Buka browser:

```
http://192.168.56.12
```

### 5. Login demo

| Username | Password | Role |
|----------|----------|------|
| admin | admin123 | Administrator |
| kasir | kasir123 | Kasir |

### 6. Perintah berguna

```powershell
vagrant halt                    # Matikan semua VM
vagrant up                      # Nyalakan ulang
vagrant provision frontend      # Deploy ulang frontend saja
vagrant provision backend       # Deploy ulang backend saja
vagrant ssh backend             # Masuk ke VM backend
vagrant destroy -f              # Hapus semua VM (mulai dari awal)
```

### 7. Verifikasi integrasi (opsional)

```powershell
# API backend
curl http://192.168.56.10:3000/api/health

# Frontend
curl -I http://192.168.56.12/index.html

# Database (dari VM backend)
vagrant ssh backend -c "mysql -u retailsync -pretail123 -h 192.168.56.11 db_retailsync -e 'SHOW TABLES;'"
```

---

## API Endpoint (Backend)

| Method | Endpoint | Fungsi |
|--------|----------|--------|
| GET | `/api/health` | Cek API aktif |
| POST | `/api/login` | Login user |
| GET | `/api/dashboard` | Data dashboard |
| GET/POST/PUT/DELETE | `/api/barang` | CRUD barang |
| GET/PUT | `/api/stok` | Lihat & update stok |
| GET/POST | `/api/transaksi` | Riwayat & transaksi baru |
| DELETE | `/api/transaksi/:id` | Hapus riwayat (+ kembalikan stok) |

---

## Konfigurasi Database

- **Database:** `db_retailsync`
- **User:** `retailsync` / `retail123`
- **Host (dari backend):** `192.168.56.11`

Skema lengkap: lihat `database/schema.sql`

---

## Output Tugas (Checklist Pengumpulan)

- [x] Aplikasi sistem informasi dapat dijalankan
- [x] Arsitektur 3 VM (Database, Backend, Frontend)
- [x] Integrasi antar komponen sistem
- [ ] Video presentasi YouTube (maks. 10 slide) — lihat `PANDUAN_PRESENTASI.md`
- [x] Source code + file konfigurasi di GitHub
- [x] README lengkap (file ini)

---

## Anggota / Informasi Proyek

| Field | Isi |
|-------|-----|
| Mata kuliah | Praktikum / Tugas Besar Komputasi Awan |
| Judul | RetailSync: Sistem Manajemen Penjualan dan Stok Barang |
| Link video presentasi | *(isi setelah upload YouTube)* |
| Repository GitHub | *(isi URL repo Anda)* |

---

## Lisensi

Project dibuat untuk keperluan akademik praktikum.
