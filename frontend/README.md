# KasirKu - Sistem Informasi Point of Sales (POS) Berbasis Web

Proyek Capstone: Aplikasi POS untuk UMKM (Toko Sumber Rejeki) yang dirancang untuk mempermudah transaksi kasir, manajemen stok, dan pelaporan penjualan secara otomatis.

## 👥 Tim Pengembang
- **Farlo Ana Dzakaro Husna** (230040200) - Project Manager
- **Linda Arumsari** (260040085) - System Analyst & Dokumentasi
- **Ni Putu Wika Pratiwi** (240040077) - UI/UX Designer & Front-End
- **I Gede Pery Ardiana** (220040195) - Backend, Database & Tester

## ✨ Fitur Utama
- **Autentikasi Multi-User:** Login khusus untuk Admin/Kasir.
- **Point of Sales (POS):** Transaksi cepat, kalkulasi otomatis (diskon & pajak).
- **Cetak Struk:** Format struk thermal yang siap cetak.
- **Manajemen Produk:** Tambah, lihat, dan hapus produk secara *real-time*.
- **Manajemen Pengguna:** Tambah dan hapus akun kasir/admin.
- **Laporan Penjualan:** Filter laporan harian, bulanan, tahunan, beserta detail transaksinya.

## 🛠️ Teknologi yang Digunakan
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (Animasi Supermarket interaktif).
- **Backend:** Node.js, Express.js.
- **Database:** MySQL (XAMPP).

## 🚀 Cara Menjalankan di Lokal
1. **Clone Repositori:**
   ```bash
   git clone https://github.com/keninda/kasirku-pos.git
   cd kasirku-pos

2. **Persiapan Database:**

- Buka XAMPP, nyalakan Apache dan MySQL.
- Buka http://localhost/phpmyadmin, buat database kasirku_pos.
- Import file SQL (jika ada) atau buat tabel: produk, users, transaksi, dan detail_transaksi

3. **Jalankan Backend**
- cd backend
- npm install
- node server.js  

4. **Jalankan Frontend.**
- Buka folder frontend di VS Code.
- Klik kanan pada index.html dan pilih Open with Live Server.
- Login dengan username admin dan password admin123.
