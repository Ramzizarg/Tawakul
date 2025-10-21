-- Add phone_confirmed column to orders table
-- Run this in Supabase SQL Editor

ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS phone_confirmed BOOLEAN DEFAULT false;

-- Update existing orders to have default value
UPDATE orders 
SET phone_confirmed = false 
WHERE phone_confirmed IS NULL;
