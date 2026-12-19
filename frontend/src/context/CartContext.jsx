import React, { createContext, useState, useEffect, useContext, useRef } from 'react';
import API, { getApiErrorMessage } from '../services/api';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [cart, setCart] = useState({ items: [], totalAmount: 0 });
  const [loading, setLoading] = useState(false);
  const ownerRef = useRef(null);
  ownerRef.current = user?.role === 'CUSTOMER' ? user.id : null;

  const fetchCart = async () => {
    if (user?.role !== 'CUSTOMER') return;
    const owner = user.id;
    setLoading(true);
    try {
      const response = await API.get('/api/cart');
      if (ownerRef.current === owner) setCart(response.data);
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      if (ownerRef.current === owner) setLoading(false);
    }
  };

  useEffect(() => {
    setCart({ items: [], totalAmount: 0 });
    setLoading(false);
    if (user?.role === 'CUSTOMER') fetchCart();
  }, [user]);

  const addToCart = async (productId, quantity) => {
    const owner = ownerRef.current;
    try {
      const response = await API.post('/api/cart', { productId, quantity });
      if (ownerRef.current === owner) setCart(response.data);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error, 'Failed to add item to cart.')
      };
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    const owner = ownerRef.current;
    try {
      const response = await API.put(`/api/cart/${itemId}`, { quantity });
      if (ownerRef.current === owner) setCart(response.data);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error, 'Failed to update quantity.')
      };
    }
  };

  const removeFromCart = async (itemId) => {
    const owner = ownerRef.current;
    try {
      const response = await API.delete(`/api/cart/${itemId}`);
      if (ownerRef.current === owner) setCart(response.data);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error, 'Failed to remove item.')
      };
    }
  };

  const clearCartState = () => {
    setCart({ items: [], totalAmount: 0 });
  };

  const getCartCount = () => {
    return cart.items.reduce((count, item) => count + item.quantity, 0);
  };

  return (
    <CartContext.Provider value={{ cart, loading, fetchCart, addToCart, updateQuantity, removeFromCart, clearCartState, getCartCount }}>
      {children}
    </CartContext.Provider>
  );
};
