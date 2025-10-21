-- Add discount column to products table
-- Run this in Supabase SQL Editor

ALTER TABLE products 
ADD COLUMN IF NOT EXISTS discount INTEGER DEFAULT 0;

COMMENT ON COLUMN products.discount IS 'Discount percentage (0-100)';
