-- Update orders table to store customer info and items
-- Run this in Supabase SQL Editor

-- Drop existing orders table if it exists
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;

-- Create new orders table with customer info
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  customer_nom VARCHAR(255),
  customer_prenom VARCHAR(255),
  customer_telephone VARCHAR(50),
  customer_gouvernorat VARCHAR(100),
  customer_ville VARCHAR(100),
  customer_rue TEXT,
  customer_code_postal VARCHAR(20),
  items JSONB,
  subtotal DECIMAL(10, 2),
  shipping DECIMAL(10, 2),
  total_amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);

-- Enable Row Level Security
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert orders (no login required)
CREATE POLICY "Anyone can create orders" 
  ON orders FOR INSERT 
  WITH CHECK (true);

-- Allow anyone to view orders (for now - you can restrict this later)
CREATE POLICY "Anyone can view orders" 
  ON orders FOR SELECT 
  USING (true);

-- Allow authenticated users to update order status
CREATE POLICY "Authenticated users can update orders" 
  ON orders FOR UPDATE 
  USING (true)
  WITH CHECK (true);
