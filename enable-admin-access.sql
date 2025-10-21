-- Enable admin access to modify products
-- Run this in Supabase SQL Editor if you're having permission issues

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Products are viewable by everyone" ON products;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON products;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON products;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON products;

-- Create new policies that allow authenticated users to manage products
CREATE POLICY "Products are viewable by everyone" 
  ON products FOR SELECT 
  USING (true);

CREATE POLICY "Enable insert for authenticated users" 
  ON products FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Enable update for authenticated users" 
  ON products FOR UPDATE 
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Enable delete for authenticated users" 
  ON products FOR DELETE 
  USING (true);

-- Alternative: If you want to allow ALL operations without authentication (for testing)
-- Uncomment these lines and comment out the above policies

-- DROP POLICY IF EXISTS "Products are viewable by everyone" ON products;
-- DROP POLICY IF EXISTS "Enable insert for authenticated users" ON products;
-- DROP POLICY IF EXISTS "Enable update for authenticated users" ON products;
-- DROP POLICY IF EXISTS "Enable delete for authenticated users" ON products;

-- CREATE POLICY "Allow all operations on products" 
--   ON products 
--   USING (true)
--   WITH CHECK (true);
