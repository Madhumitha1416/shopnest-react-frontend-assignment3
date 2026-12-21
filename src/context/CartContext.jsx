import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { TAX_RATE, round2 } from '../utils/format';

const CartContext = createContext(null);
const CART_KEY = 'shopnest_cart';

function loadCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      /* storage full or unavailable — cart still works for this session */
    }
  }, [items]);

  const addToCart = useCallback((product, quantity = 1) => {
    setItems((prev) => {
      const max = Number.isFinite(product.stock) ? product.stock : Infinity;
      if (max < 1) return prev;
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, quantity: Math.min(i.quantity + quantity, max) } : i
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          category: product.category,
          stock: product.stock,
          quantity: Math.min(quantity, max),
        },
      ];
    });
  }, []);

  const removeFromCart = useCallback((id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const increaseQuantity = useCallback((id) => {
    setItems((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        const max = Number.isFinite(i.stock) ? i.stock : Infinity;
        return { ...i, quantity: Math.min(i.quantity + 1, max) };
      })
    );
  }, []);

  const decreaseQuantity = useCallback((id) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: Math.max(i.quantity - 1, 1) } : i))
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const subtotal = round2(items.reduce((sum, i) => sum + i.price * i.quantity, 0));
    const tax = round2(subtotal * TAX_RATE);
    return {
      items,
      itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal,
      tax,
      total: round2(subtotal + tax),
      addToCart,
      removeFromCart,
      increaseQuantity,
      decreaseQuantity,
      clearCart,
    };
  }, [items, addToCart, removeFromCart, increaseQuantity, decreaseQuantity, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
