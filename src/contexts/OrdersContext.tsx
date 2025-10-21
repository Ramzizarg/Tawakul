import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';

interface OrderItem {
  id: number;
  name: string;
  price: string;
  image: string;
  category: string;
  quantity: number;
}

interface Order {
  id: string;
  date: string;
  customerInfo: {
    nom: string;
    prenom: string;
    telephone: string;
    gouvernorat: string;
    ville: string;
    rue: string;
    codePostal: string;
  };
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  status: 'pending' | 'confirme' | 'return' | 'refuse';
  phone_confirmed?: boolean;
}

interface OrdersContextType {
  orders: Order[];
  addOrder: (order: Omit<Order, 'id' | 'date' | 'status'>) => void;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
  updatePhoneConfirmation: (orderId: string, confirmed: boolean) => Promise<void>;
  getOrdersCount: () => number;
  loading: boolean;
  refetch: () => void;
}

const OrdersContext = createContext<OrdersContextType | undefined>(undefined);

export const OrdersProvider = ({ children }: { children: ReactNode }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setInitialized(true);
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Transform database orders to match our Order interface
      const transformedOrders: Order[] = (data || []).map((order: any) => ({
        id: order.id.toString(),
        date: order.created_at,
        customerInfo: {
          nom: order.customer_nom || '',
          prenom: order.customer_prenom || '',
          telephone: order.customer_telephone || '',
          gouvernorat: order.customer_gouvernorat || '',
          ville: order.customer_ville || '',
          rue: order.customer_rue || '',
          codePostal: order.customer_code_postal || '',
        },
        items: order.items || [],
        subtotal: parseFloat(order.subtotal || 0),
        shipping: parseFloat(order.shipping || 0),
        total: parseFloat(order.total_amount || 0),
        status: order.status || 'pending',
        phone_confirmed: order.phone_confirmed || false,
      }));

      setOrders(transformedOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  // Lazy initialization - only fetch when first accessed
  useEffect(() => {
    // Don't auto-fetch on mount to avoid blocking critical path
    // Orders will be fetched when useOrders() is called from admin pages
  }, []);

  const addOrder = async (orderData: Omit<Order, 'id' | 'date' | 'status'>) => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .insert([{
          customer_nom: orderData.customerInfo.nom,
          customer_prenom: orderData.customerInfo.prenom,
          customer_telephone: orderData.customerInfo.telephone,
          customer_gouvernorat: orderData.customerInfo.gouvernorat,
          customer_ville: orderData.customerInfo.ville,
          customer_rue: orderData.customerInfo.rue,
          customer_code_postal: orderData.customerInfo.codePostal,
          items: orderData.items,
          subtotal: orderData.subtotal,
          shipping: orderData.shipping,
          total_amount: orderData.total,
          status: 'pending',
        }])
        .select();

      if (error) throw error;

      // Refresh orders list
      fetchOrders();
    } catch (error) {
      console.error('Error adding order:', error);
      throw error;
    }
  };

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', parseInt(orderId));

      if (error) throw error;

      // Refresh orders list
      fetchOrders();
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  };

  const updatePhoneConfirmation = async (orderId: string, confirmed: boolean) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ phone_confirmed: confirmed })
        .eq('id', parseInt(orderId));

      if (error) throw error;

      // Update local state
      setOrders(prevOrders => 
        prevOrders.map(order => 
          order.id === orderId ? { ...order, phone_confirmed: confirmed } : order
        )
      );
    } catch (error) {
      console.error('Error updating phone confirmation:', error);
      throw error;
    }
  };

  const getOrdersCount = () => orders.length;

  return (
    <OrdersContext.Provider value={{ orders, addOrder, updateOrderStatus, updatePhoneConfirmation, getOrdersCount, loading, refetch: fetchOrders }}>
      {children}
    </OrdersContext.Provider>
  );
};

export const useOrders = () => {
  const context = useContext(OrdersContext);
  if (context === undefined) {
    throw new Error('useOrders must be used within an OrdersProvider');
  }
  
  // Lazy fetch on first use
  React.useEffect(() => {
    if (!context.loading && context.orders.length === 0) {
      context.refetch();
    }
  }, []);
  
  return context;
};
