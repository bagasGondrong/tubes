const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const [transaksi] = await pool.query(
      `SELECT t.id, DATE_FORMAT(t.tanggal, '%d/%m/%Y %H:%i') AS tanggal,
              t.total, u.nama AS kasir
       FROM transaksi t
       JOIN users u ON t.user_id = u.id
       ORDER BY t.id DESC`
    );
    for (const t of transaksi) {
      const [detail] = await pool.query(
        `SELECT d.qty, d.harga, d.subtotal, b.nama AS nama_barang
         FROM detail_transaksi d
         JOIN barang b ON d.barang_id = b.id
         WHERE d.transaksi_id = ?`,
        [t.id]
      );
      t.detail = detail;
    }
    res.json({ success: true, data: transaksi });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { user_id, items } = req.body;
    if (!user_id || !items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Data transaksi tidak lengkap' });
    }

    await conn.beginTransaction();

    let total = 0;
    const detailData = [];

    for (const item of items) {
      const [barang] = await conn.query('SELECT * FROM barang WHERE id = ? FOR UPDATE', [item.barang_id]);
      if (barang.length === 0) throw new Error('Barang ID ' + item.barang_id + ' tidak ditemukan');
      if (barang[0].stok < item.qty) {
        throw new Error('Stok ' + barang[0].nama + ' tidak cukup (tersedia: ' + barang[0].stok + ')');
      }
      const subtotal = barang[0].harga * item.qty;
      total += subtotal;
      detailData.push({ barang_id: item.barang_id, qty: item.qty, harga: barang[0].harga, subtotal });
    }

    const [trx] = await conn.query('INSERT INTO transaksi (user_id, total) VALUES (?, ?)', [user_id, total]);
    const transaksiId = trx.insertId;

    for (const d of detailData) {
      await conn.query(
        'INSERT INTO detail_transaksi (transaksi_id, barang_id, qty, harga, subtotal) VALUES (?,?,?,?,?)',
        [transaksiId, d.barang_id, d.qty, d.harga, d.subtotal]
      );
      await conn.query('UPDATE barang SET stok = stok - ? WHERE id = ?', [d.qty, d.barang_id]);
    }

    await conn.commit();
    res.status(201).json({ success: true, message: 'Transaksi berhasil', transaksi_id: transaksiId, total });
  } catch (err) {
    await conn.rollback();
    res.status(400).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
});

router.delete('/:id', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const id = req.params.id;
    const [trx] = await conn.query('SELECT id FROM transaksi WHERE id = ?', [id]);
    if (trx.length === 0) {
      return res.status(404).json({ success: false, message: 'Transaksi tidak ditemukan' });
    }

    await conn.beginTransaction();

    const [details] = await conn.query(
      'SELECT barang_id, qty FROM detail_transaksi WHERE transaksi_id = ?',
      [id]
    );
    for (const d of details) {
      await conn.query('UPDATE barang SET stok = stok + ? WHERE id = ?', [d.qty, d.barang_id]);
    }
    await conn.query('DELETE FROM transaksi WHERE id = ?', [id]);

    await conn.commit();
    res.json({ success: true, message: 'Riwayat transaksi berhasil dihapus (stok dikembalikan)' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
});

module.exports = router;
