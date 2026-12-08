# Lisensi

Proyek ini dibuat untuk memenuhi tugas Project Capstone. Hak Cipta © 2026 Kelompok 02 KasirKu.

# Laporan Pengujian Sistem (Blackbox Testing)

Pengujian dilakukan untuk memastikan seluruh fitur berjalan sesuai dengan kebutuhan fungsional dan *Scope* proyek.

| No | Fitur yang Diuji | Skenario Pengujian | Hasil yang Diharapkan | Status |
|:---|:---|:---|:---|:---|
| 1 | **Login** | Mengisi username/password salah | Sistem menolak dan memunculkan notifikasi merah | ✅ Lulus |
| 2 | **Login** | Mengisi username/password benar | Masuk ke halaman Dashboard | ✅ Lulus |
| 3 | **Manajemen Produk** | Menambah produk baru | Produk muncul di tabel & tersimpan di MySQL | ✅ Lulus |
| 4 | **Manajemen Produk** | Menghapus produk | Produk hilang dari tabel & database | ✅ Lulus |
| 5 | **Manajemen Pengguna**| Menambah admin/kasir baru | User baru bisa login | ✅ Lulus |
| 6 | **Transaksi (POS)** | Menambahkan produk ke keranjang | Subtotal dan total terhitung otomatis | ✅ Lulus |
| 7 | **Transaksi (POS)** | Membayar dengan uang kurang | Sistem menolak dan memunculkan error | ✅ Lulus |
| 8 | **Transaksi (POS)** | Membayar dengan uang pas/lebih | Struk muncul, nama kasir sesuai, stok terpotong di database | ✅ Lulus |
| 9 | **Laporan** | Membuka menu laporan (Harian/Bulanan) | Data transaksi muncul di tabel | ✅ Lulus |
| 10| **Laporan** | Mengklik tombol "Rincian" | Modal rincian barang muncul dengan benar | ✅ Lulus |

**Catatan Tester:** Pengujian dilakukan pada environment lokal (XAMPP + Node.js).