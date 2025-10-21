-- Quick Setup for TAWAKUL Database
-- Copy ALL of this and paste in Supabase SQL Editor

-- Products Table
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  category VARCHAR(100) NOT NULL,
  description TEXT,
  image_url TEXT,
  sizes TEXT[],
  stock INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Insert Sample Products
INSERT INTO products (name, price, category, description, image_url, sizes, stock) VALUES
('Essential Black Tee', 29.99, 'T-Shirts', 'A timeless essential for your wardrobe. Made from premium cotton for ultimate comfort.', '/assets/product-tshirt-black.jpg', ARRAY['S', 'M', 'L', 'XL'], 50),
('Classic White Tee', 29.99, 'T-Shirts', 'Clean and versatile white tee perfect for any occasion. Soft fabric with a modern fit.', '/assets/product-tshirt-white.jpg', ARRAY['S', 'M', 'L', 'XL'], 50),
('Premium Gray Hoodie', 59.99, 'Hoodies', 'Cozy and stylish hoodie for cooler days. Features a comfortable hood and front pocket.', '/assets/product-hoodie-gray.jpg', ARRAY['M', 'L', 'XL'], 30),
('Navy Pullover Sweater', 49.99, 'Pullovers', 'Elegant navy pullover perfect for layering. Soft knit fabric keeps you warm and stylish.', '/assets/product-pullover-navy.jpg', ARRAY['S', 'M', 'L'], 40),
('Black Denim Jacket', 89.99, 'Jackets', 'Classic denim jacket with a modern twist. Durable construction with a comfortable fit.', '/assets/product-jacket-denim.jpg', ARRAY['M', 'L', 'XL'], 25),
('Casual Beige Shirt', 39.99, 'Shirts', 'Relaxed fit shirt in a versatile beige color. Perfect for casual or semi-formal occasions.', '/assets/product-shirt-beige.jpg', ARRAY['S', 'M', 'L', 'XL'], 35);

-- Enable RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read products
CREATE POLICY "Anyone can view products" ON products FOR SELECT USING (true);
