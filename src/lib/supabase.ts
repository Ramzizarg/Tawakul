import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database Types
export interface Product {
  id: number;
  name: string;
  price: string;
  category: string;
  description: string;
  image_url: string;
  images?: string[];
  sizes: string[];
  stock: number;
  discount?: number;
  created_at?: string;
}

export interface CartItem {
  id: number;
  user_id: string;
  product_id: number;
  quantity: number;
  selected_size: string;
  product?: Product;
  created_at?: string;
}

export interface Favorite {
  id: number;
  user_id: string;
  product_id: number;
  product?: Product;
  created_at?: string;
}

export interface Order {
  id: number;
  user_id: string;
  total_amount: string;
  status: string;
  shipping_address: string;
  created_at?: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  selected_size: string;
  price: string;
  product?: Product;
}
