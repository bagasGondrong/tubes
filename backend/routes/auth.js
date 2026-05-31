const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username dan password wajib diisi' });
    }
    const [rows] = await pool.query(
      'SELECT id, username, password, role, nama FROM users WHERE username = ?',
      [username]
    );
    if (rows.length === 0 || rows[0].password !== password) {
      return res.status(401).json({ success: false, message: 'Username atau password salah' });
    }
    const user = rows[0];
    res.json({
      success: true,
      message: 'Login berhasil',
      user: { id: user.id, username: user.username, role: user.role, nama: user.nama }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
