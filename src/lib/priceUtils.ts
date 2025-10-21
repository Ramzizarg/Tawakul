// Utility functions for price calculations

export const calculateDiscountedPrice = (price: number | string, discount?: number): number => {
  const originalPrice = typeof price === 'string' ? parseFloat(price) : price;
  if (!discount || discount === 0) return originalPrice;
  
  const discountAmount = (originalPrice * discount) / 100;
  return originalPrice - discountAmount;
};

export const formatPrice = (price: number): string => {
  return price.toFixed(2);
};

export const hasDiscount = (discount?: number): boolean => {
  return !!discount && discount > 0;
};
