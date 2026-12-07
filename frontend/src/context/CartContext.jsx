import React, { createContext, useState, useEffect, useContext } from 'react';
import API, { getApiErrorMessage } from '../services/api';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [cart, setCart] = useState({ items: [], totalAmount: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const response = await API.get('/api/cart');
      setCart(response.data);
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchCart();
    } else {
      setCart({ items: [], totalAmount: 0 });
    }
  }, [user]);

  const addToCart = async (productId, quantity) => {
    try {
      const response = await API.post('/api/cart', { productId, quantity });
      setCart(response.data);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error, 'Failed to add item to cart.')
      };
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      const response = await API.put(`/api/cart/${itemId}`, { quantity });
      setCart(response.data);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error, 'Failed to update quantity.')
      };
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      const response = await API.delete(`/api/cart/${itemId}`);
      setCart(response.data);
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
