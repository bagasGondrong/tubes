const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, kode, nama, kategori, harga, stok, ' +
      "CASE WHEN stok <= 10 THEN 'rendah' ELSE 'aman' END AS status_stok " +
      'FROM barang ORDER BY stok ASC'
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { stok } = req.body;
    if (stok === undefined || stok < 0) {
      return res.status(400).json({ success: false, message: 'Stok tidak valid' });
    }
    await pool.query('UPDATE barang SET stok = ? WHERE id = ?', [stok, req.params.id]);
    res.json({ success: true, message: 'Stok berhasil diperbarui' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
