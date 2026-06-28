-- ==========================================
-- SPESA APP DATABASE SCHEMA
-- Target Database: Supabase PostgreSQL
-- Auth Provider: Firebase Authentication
-- ==========================================

-- 1. DROP EXISTING TABLE (Be careful in production!)
-- Drop the table if it exists so we can recreate it cleanly
DROP TABLE IF EXISTS transactions;

-- 2. CREATE TRANSACTIONS TABLE
CREATE TABLE transactions (
    -- Gunakan UUID sebagai Primary Key standar industri yang aman dari tabrakan
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    
    -- Menyimpan Firebase UID dari user yang login (Contoh: "dG7yL1...")
    user_id TEXT NOT NULL,
    
    -- Tipe transaksi ('income' atau 'expense')
    type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
    
    -- Keterangan transaksi
    description TEXT NOT NULL,
    
    -- Nominal (Angka tanpa desimal untuk IDR)
    amount BIGINT NOT NULL,
    
    -- Kategori
    category TEXT NOT NULL,
    
    -- Vibe Check (Status dompet / mental)
    vibe_check TEXT,
    
    -- Komentar / Roasting dari AI
    ai_comment TEXT,
    
    -- Waktu transaksi dibuat, default menggunakan waktu database saat ini
    date TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 3. INDEXING UNTUK KECEPATAN QUERY
-- Aplikasi akan sering memfilter ("SELECT * WHERE user_id = X")
-- Index ini akan membuat proses pencarian jauh lebih cepat meskipun data sudah jutaan baris.
CREATE INDEX idx_transactions_user_id ON transactions (user_id);
CREATE INDEX idx_transactions_date ON transactions (date DESC);

-- 4. ROW LEVEL SECURITY (RLS) - Opsional / Dasar
-- Saat ini dimatikan sementara (atau dibiarkan terbuka via Anon Key + Filter di UI) 
-- karena kita menggunakan Firebase Auth yang terpisah dari Supabase Auth.
-- Jika ingin fully backend secure, kita butuh Firebase Custom Claims + Supabase JWT.
ALTER TABLE transactions DISABLE ROW LEVEL SECURITY;
