-- IMEDIN Database Schema for Supabase PostgreSQL
-- Version 2.1.0

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. FASYANKES TABLE
CREATE TABLE IF NOT EXISTS public.fasyankes (
  id VARCHAR(100) PRIMARY KEY,
  nama VARCHAR(255) NOT NULL,
  tipe VARCHAR(50) NOT NULL CHECK (tipe IN ('RSUD', 'RS Swasta', 'Puskesmas', 'Klinik', 'Dinkes', 'Lainnya')),
  alamat TEXT,
  provinsi VARCHAR(100) NOT NULL,
  kabupaten_kota VARCHAR(100) NOT NULL,
  lat NUMERIC(10, 6),
  lng NUMERIC(10, 6),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. PRODUCTS MASTER TABLE
CREATE TABLE IF NOT EXISTS public.products_master (
  id VARCHAR(100) PRIMARY KEY,
  nama_produk VARCHAR(255) NOT NULL,
  kategori VARCHAR(50) NOT NULL CHECK (kategori IN ('Device', 'Consumable', 'Kit/Instrumen', 'Infrastruktur/Lainnya')),
  tipe_model VARCHAR(100),
  merk VARCHAR(100),
  ijin_edar VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. UNITS ALAT HEALTHCARE ASSETS TABLE
CREATE TABLE IF NOT EXISTS public.units (
  id VARCHAR(100) PRIMARY KEY,
  serial_number VARCHAR(100) NOT NULL UNIQUE,
  nama_produk VARCHAR(255) NOT NULL,
  kategori VARCHAR(50) NOT NULL CHECK (kategori IN ('Device', 'Consumable', 'Kit/Instrumen', 'Infrastruktur/Lainnya')),
  kondisi VARCHAR(50) NOT NULL CHECK (kondisi IN ('Baik', 'Rusak Ringan', 'Rusak Berat', 'Dalam Perbaikan')),
  fasyankes_id VARCHAR(100) REFERENCES public.fasyankes(id) ON DELETE SET NULL,
  fasyankes_nama VARCHAR(255),
  fasyankes_provinsi VARCHAR(100),
  fasyankes_kabupaten VARCHAR(100),
  tahun_pengadaan INT,
  tanggal_produksi DATE,
  batch VARCHAR(100),
  status_garansi VARCHAR(50) CHECK (status_garansi IN ('Aktif', 'Kadaluarsa', 'Klaim Garansi')),
  garansi_akhir DATE,
  url_token VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. SERVICE TICKETS TABLE
CREATE TABLE IF NOT EXISTS public.service_tickets (
  id VARCHAR(100) PRIMARY KEY,
  unit_id VARCHAR(100) REFERENCES public.units(id) ON DELETE CASCADE,
  kategori_layanan VARCHAR(50) NOT NULL CHECK (kategori_layanan IN ('Perbaikan', 'Kalibrasi', 'Pemeriksaan Berkala', 'Instalasi')),
  status VARCHAR(50) NOT NULL CHECK (status IN ('Baru', 'Diproses', 'Selesai', 'Dibatalkan')),
  keluhan TEXT NOT NULL,
  tindakan TEXT,
  teknisi_nama VARCHAR(100),
  tanggal_masuk DATE DEFAULT CURRENT_DATE NOT NULL,
  tanggal_selesai DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 5. QR SCAN AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS public.qr_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  token VARCHAR(255) NOT NULL,
  unit_id VARCHAR(100) REFERENCES public.units(id) ON DELETE CASCADE,
  scanned_by VARCHAR(100) DEFAULT 'Guest',
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  ip_address VARCHAR(45)
);

-- ENABLE ROW LEVEL SECURITY (RLS)
ALTER TABLE public.fasyankes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qr_logs ENABLE ROW LEVEL SECURITY;

-- PUBLIC READ POLICIES FOR ANONYMOUS VERIFICATION
CREATE POLICY "Allow public read access to fasyankes" ON public.fasyankes FOR SELECT USING (true);
CREATE POLICY "Allow public read access to products" ON public.products_master FOR SELECT USING (true);
CREATE POLICY "Allow public read access to units" ON public.units FOR SELECT USING (true);
CREATE POLICY "Allow public read access to service_tickets" ON public.service_tickets FOR SELECT USING (true);
CREATE POLICY "Allow public insert to qr_logs" ON public.qr_logs FOR INSERT WITH CHECK (true);
