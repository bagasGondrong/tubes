-- RetailSync Database Schema
CREATE DATABASE IF NOT EXISTS db_retailsync;
USE db_retailsync;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL,
  role ENUM('admin', 'kasir') NOT NULL DEFAULT 'kasir',
  nama VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS barang (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode VARCHAR(20) NOT NULL UNIQUE,
  nama VARCHAR(150) NOT NULL,
  kategori VARCHAR(80) DEFAULT 'Umum',
  harga DECIMAL(15, 2) NOT NULL DEFAULT 0,
  stok INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS transaksi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tanggal DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  user_id INT NOT NULL,
  total DECIMAL(15, 2) NOT NULL DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS detail_transaksi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  transaksi_id INT NOT NULL,
  barang_id INT NOT NULL,
  qty INT NOT NULL,
  harga DECIMAL(15, 2) NOT NULL,
  subtotal DECIMAL(15, 2) NOT NULL,
  FOREIGN KEY (transaksi_id) REFERENCES transaksi(id) ON DELETE CASCADE,
  FOREIGN KEY (barang_id) REFERENCES barang(id)
);

-- Data awal
INSERT IGNORE INTO users (username, password, role, nama) VALUES
('admin', 'admin123', 'admin', 'Administrator'),
('kasir', 'kasir123', 'kasir', 'Kasir Toko');

INSERT IGNORE INTO barang (kode, nama, kategori, harga, stok) VALUES
('BRG001', 'Beras 5kg', 'Sembako', 65000, 50),
('BRG002', 'Minyak Goreng 1L', 'Sembako', 18000, 80),
('BRG003', 'Sabun Cuci 800g', 'Kebersihan', 25000, 40),
('BRG004', 'Teh Celup 25pcs', 'Minuman', 12000, 100),
('BRG005', 'Gula Pasir 1kg', 'Sembako', 15000, 60);
