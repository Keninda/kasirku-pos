const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', 
    database: 'kasirku_pos'
});

db.connect((err) => {
    if (err) console.log("❌ Gagal koneksi MySQL:", err.message);
    else console.log("✅ BERHASIL TERHUBUNG KE MYSQL XAMPP!");
});

// ================= PRODUK =================
app.get('/api/products', (req, res) => {
    db.query('SELECT * FROM produk', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/products', (req, res) => {
    const { nama_produk, kategori, harga, stok } = req.body;
    db.query('INSERT INTO produk (nama_produk, kategori, harga, stok) VALUES (?, ?, ?, ?)', 
    [nama_produk, kategori, harga, stok], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Produk ditambahkan!' });
    });
});

app.delete('/api/products/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM produk WHERE id_produk = ?', [id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Produk dihapus!' });
    });
});

app.put('/api/products/:id/stok', (req, res) => {
    const { id } = req.params;
    const { qty } = req.body;
    db.query('UPDATE produk SET stok = stok - ? WHERE id_produk = ?', 
    [qty, id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Stok dipotong!' });
    });
});

// ================= USERS =================
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.query('SELECT * FROM users WHERE username = ? AND password = ?', 
    [username, password], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length > 0) {
            res.json({ success: true, user: results[0] });
        } else {
            res.json({ success: false, message: 'Username atau Password salah!' });
        }
    });
});

app.get('/api/users', (req, res) => {
    db.query('SELECT id_user, nama, username, role FROM users', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/users', (req, res) => {
    const { nama, username, password, role } = req.body;
    db.query('INSERT INTO users (nama, username, password, role) VALUES (?, ?, ?, ?)', 
    [nama, username, password, role], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'User ditambahkan!' });
    });
});

app.delete('/api/users/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM users WHERE id_user = ?', [id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'User dihapus!' });
    });
});

// ================= LAPORAN & DASHBOARD =================

// 1. API Ambil Ringkasan Dashboard (Hari Ini)
app.get('/api/dashboard', (req, res) => {
    const query = `
        SELECT 
            IFNULL(SUM(total_harga), 0) AS total_pendapatan,
            COUNT(id_transaksi) AS total_transaksi
        FROM transaksi 
        WHERE CAST(tanggal AS DATE) = CAST(GETDATE() AS DATE)
    `;
    // Catatan: MySQL menggunakan CURDATE(), bukan GETDATE() (itu SQL Server)
    const queryMySQL = `
        SELECT 
            IFNULL(SUM(total_harga), 0) AS total_pendapatan,
            COUNT(id_transaksi) AS total_transaksi
        FROM transaksi 
        WHERE DATE(tanggal) = CURDATE()
    `;
    db.query(queryMySQL, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results[0]);
    });
});

// 2. API Ambil Riwayat Transaksi (Bisa Filter Harian, Bulanan, Tahunan)
app.get('/api/laporan', (req, res) => {
    const { tipe } = req.query; // 'harian', 'bulanan', 'tahunan'
    let query = '';

    if (tipe === 'harian') {
        query = 'SELECT * FROM transaksi WHERE DATE(tanggal) = CURDATE() ORDER BY tanggal DESC';
    } else if (tipe === 'bulanan') {
        query = 'SELECT * FROM transaksi WHERE MONTH(tanggal) = MONTH(CURDATE()) AND YEAR(tanggal) = YEAR(CURDATE()) ORDER BY tanggal DESC';
    } else if (tipe === 'tahunan') {
        query = 'SELECT * FROM transaksi WHERE YEAR(tanggal) = YEAR(CURDATE()) ORDER BY tanggal DESC';
    } else {
        query = 'SELECT * FROM transaksi ORDER BY tanggal DESC'; // Default: Semua
    }

    db.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// 3. API Ambil Detail Transaksi (Saat diklik)
app.get('/api/laporan/:id', (req, res) => {
    const id = req.params.id;
    db.query('SELECT * FROM detail_transaksi WHERE id_transaksi = ?', [id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// ================= TRANSAKSI =================
app.post('/api/transaksi', (req, res) => {
    const { nama_kasir, total_harga, items } = req.body;
    
    // 1. Simpan ke tabel transaksi utama
    db.query('INSERT INTO transaksi (nama_kasir, total_harga) VALUES (?, ?)', 
    [nama_kasir, total_harga], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        
        const id_transaksi = result.insertId;

        // 2. Simpan detail barang yang dibeli
        const values = items.map(item => [id_transaksi, item.nama_produk, item.qty, item.subtotal]);
        db.query('INSERT INTO detail_transaksi (id_transaksi, nama_produk, qty, subtotal) VALUES ?', 
        [values], (errDetail) => {
            if (errDetail) return res.status(500).json({ error: errDetail.message });
            res.json({ message: 'Transaksi dan detail berhasil disimpan!' });
        });
    });
});

app.listen(3000, () => console.log('✅ Backend jalan di http://localhost:3000'));