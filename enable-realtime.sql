-- Enable Realtime for products table
-- Run this in Supabase SQL Editor

-- Enable realtime on products table
ALTER PUBLICATION supabase_realtime ADD TABLE products;

-- Verify it's enabled (optional - just to check)
SELECT * FROM pg_publication_tables WHERE pubname = 'supabase_realtime';
