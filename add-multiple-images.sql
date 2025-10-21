-- Add support for multiple images per product
-- Run this in Supabase SQL Editor

-- Add images array column to products table
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS images TEXT[] DEFAULT ARRAY[]::TEXT[];

COMMENT ON COLUMN products.images IS 'Array of image URLs for product gallery';

-- Update existing products to have their current image_url in the images array
UPDATE products 
SET images = ARRAY[image_url]
WHERE image_url IS NOT NULL AND (images IS NULL OR array_length(images, 1) IS NULL);

-- Keep image_url as the main/first image for backwards compatibility
