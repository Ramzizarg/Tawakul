import { useState, useEffect } from 'react';
import { supabase, Product } from '@/lib/supabase';

// Cache products to avoid refetching
const CACHE_KEY = 'tawakul_products_cache';
const CACHE_TIME_KEY = 'tawakul_cache_time';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes - balance between freshness and performance

// Load from localStorage
const loadCache = (): { products: Product[] | null; time: number | null } => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    const time = localStorage.getItem(CACHE_TIME_KEY);
    return {
      products: cached ? JSON.parse(cached) : null,
      time: time ? parseInt(time) : null
    };
  } catch {
    return { products: null, time: null };
  }
};

// Save to localStorage
const saveCache = (products: Product[]) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(products));
    localStorage.setItem(CACHE_TIME_KEY, Date.now().toString());
  } catch (err) {
    console.error('Failed to cache products:', err);
  }
};

// Initialize cache from localStorage immediately on module load
const initCache = loadCache();
let cachedProducts: Product[] | null = initCache.products;
let cacheTime: number | null = initCache.time;

// Check if cache is valid
const isCacheValid = () => {
  if (!cachedProducts || !cacheTime) return false;
  return (Date.now() - cacheTime) < CACHE_DURATION;
};

export const useProducts = () => {
  // Initialize with cached products immediately for instant display
  const [products, setProducts] = useState<Product[]>(cachedProducts || []);
  const [loading, setLoading] = useState(!isCacheValid());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    let channel: any = null;
    
    // If we have valid cache, show it immediately and optionally refresh in background
    if (isCacheValid()) {
      console.log('✅ Using cached products (instant display)');
      setProducts(cachedProducts!);
      setLoading(false);
      // Don't fetch again, cache is fresh
    } else if (cachedProducts && cachedProducts.length > 0) {
      // Cache exists but is stale - show stale data immediately, then refresh
      console.log('⚠️ Using stale cache, refreshing in background...');
      setProducts(cachedProducts);
      setLoading(false);
      // Fetch fresh data in background
      fetchProducts(isMounted);
    } else {
      // No cache at all - must fetch
      console.log('🔄 No cache found, fetching products...');
      fetchProducts(isMounted);
    }
    
    // Subscribe to real-time changes (optimized to run after initial load)
    const setupRealtimeSubscription = () => {
      console.log('📡 Setting up real-time subscription...');
      channel = supabase
        .channel('products-changes')
        .on(
          'postgres_changes',
          {
            event: '*', // Listen to all events (INSERT, UPDATE, DELETE)
            schema: 'public',
            table: 'products'
          },
          (payload) => {
            console.log('🔄 Real-time update received:', payload);
            if (isMounted) {
              // Clear cache and refetch when any product changes
              clearCache();
              fetchProducts(isMounted);
            }
          }
        )
        .subscribe();
    };

    // Delay real-time subscription setup to not block initial render
    const subscriptionTimeout = setTimeout(() => {
      setupRealtimeSubscription();
    }, 100);

    // Handle page visibility to enable bfcache
    const handleVisibilityChange = () => {
      if (document.hidden && channel) {
        // Page is hidden, close WebSocket to allow bfcache
        console.log('🔌 Closing real-time connection for bfcache');
        supabase.removeChannel(channel);
        channel = null;
      } else if (!document.hidden && !channel && isMounted) {
        // Page is visible again, reconnect
        console.log('📡 Reconnecting real-time subscription');
        setupRealtimeSubscription();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Cleanup
    return () => {
      isMounted = false;
      clearTimeout(subscriptionTimeout);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (channel) {
        console.log('🔌 Unsubscribing from real-time updates');
        supabase.removeChannel(channel);
      }
    };
  }, []);

  const fetchProducts = async (isMounted: boolean = true) => {
    try {
      // Only show loading if we don't have any products to display
      if (!cachedProducts || cachedProducts.length === 0) {
        setLoading(true);
      }
      
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('id', { ascending: true });

      if (error) throw error;

      if (isMounted) {
        // Update cache (memory and localStorage)
        cachedProducts = data || [];
        cacheTime = Date.now();
        saveCache(cachedProducts);
        setProducts(cachedProducts);
        setError(null);
      }
    } catch (err) {
      if (isMounted) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        console.error('Error fetching products:', err);
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  };

  const getProductById = (id: number): Product | undefined => {
    return products.find(p => p.id === id);
  };

  const clearCache = () => {
    console.log('🗑️ Clearing products cache...');
    cachedProducts = null;
    cacheTime = null;
    localStorage.removeItem(CACHE_KEY);
    localStorage.removeItem(CACHE_TIME_KEY);
    console.log('✅ Cache cleared successfully');
  };

  return { products, loading, error, refetch: fetchProducts, getProductById, clearCache };
};
