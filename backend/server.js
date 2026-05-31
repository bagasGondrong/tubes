const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const barangRoutes = require('./routes/barang');
const stokRoutes = require('./routes/stok');
const transaksiRoutes = require('./routes/transaksi');
const dashboardRoutes = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'RetailSync API berjalan' });
});

app.use('/api', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/barang', barangRoutes);
app.use('/api/stok', stokRoutes);
app.use('/api/transaksi', transaksiRoutes);

app.listen(PORT, '0.0.0.0', () => {
  console.log('RetailSync API listening on port ' + PORT);
});
