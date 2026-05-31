const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM barang ORDER BY id DESC');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM barang WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Barang tidak ditemukan' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { kode, nama, kategori, harga, stok } = req.body;
    const [result] = await pool.query(
      'INSERT INTO barang (kode, nama, kategori, harga, stok) VALUES (?, ?, ?, ?, ?)',
      [kode, nama, kategori || 'Umum', harga, stok || 0]
    );
    res.status(201).json({ success: true, message: 'Barang berhasil ditambahkan', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { kode, nama, kategori, harga, stok } = req.body;
    await pool.query(
      'UPDATE barang SET kode=?, nama=?, kategori=?, harga=?, stok=? WHERE id=?',
      [kode, nama, kategori, harga, stok, req.params.id]
    );
    res.json({ success: true, message: 'Barang berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM barang WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Barang berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
