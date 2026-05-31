const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const [[barang]] = await pool.query('SELECT COUNT(*) AS total FROM barang');
    const [[stokRendah]] = await pool.query('SELECT COUNT(*) AS total FROM barang WHERE stok <= 10');
    const [[penjualan]] = await pool.query(
      "SELECT COALESCE(SUM(total), 0) AS total FROM transaksi WHERE DATE(tanggal) = CURDATE()"
    );
    const [[trxHari]] = await pool.query(
      "SELECT COUNT(*) AS total FROM transaksi WHERE DATE(tanggal) = CURDATE()"
    );
    const [terlaris] = await pool.query(
      `SELECT b.nama, SUM(d.qty) AS terjual
       FROM detail_transaksi d
       JOIN barang b ON d.barang_id = b.id
       GROUP BY b.id, b.nama
       ORDER BY terjual DESC LIMIT 5`
    );
    res.json({
      success: true,
      data: {
        total_barang: barang.total,
        stok_rendah: stokRendah.total,
        penjualan_hari_ini: parseFloat(penjualan.total),
        transaksi_hari_ini: trxHari.total,
        barang_terlaris: terlaris
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
