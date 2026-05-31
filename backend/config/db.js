const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '192.168.56.11',
  user: process.env.DB_USER || 'retailsync',
  password: process.env.DB_PASSWORD || 'retail123',
  database: process.env.DB_NAME || 'db_retailsync',
  waitForConnections: true,
  connectionLimit: 10
});

module.exports = pool;
