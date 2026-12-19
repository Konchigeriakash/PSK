import React, { createContext, useState, useEffect, useContext, useCallback, useRef } from 'react';
import API, { getApiErrorMessage } from '../services/api';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();
const emptyCart = () => ({ items: [], totalAmount: 0 });

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [errorMessage, setErrorMessage] = useState(null);
  const [cart, setCart] = useState(emptyCart);
  const [loading, setLoading] = useState(false);
  const sessionRef = useRef(user?.id);
  sessionRef.current = user?.id;
  const requestVersion = useRef(0);
  const queue = useRef(Promise.resolve());

  const fetchCart = useCallback(async () => {
    if (user?.role !== 'CUSTOMER') return;
    const userId = user.id;
    const version = ++requestVersion.current;
    setLoading(true);
    try {
      const response = await API.get('/api/cart');
      if (sessionRef.current === userId && requestVersion.current === version) {
        setCart(response.data);
        setErrorMessage(null);
      }
    } catch (error) {
      if (sessionRef.current !== userId || requestVersion.current !== version) return;
      if (error.response?.status === 403) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.assign('/login?expired=true');
      } else {
        setErrorMessage('Your cart could not be loaded. Retry when the catalog service is available.');
      }
    } finally {
      if (sessionRef.current === userId) setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    requestVersion.current++;
    setCart(emptyCart());
    setErrorMessage(null);
    if (user?.role === 'CUSTOMER') {
      fetchCart();
    } else {
      setLoading(false);
    }
  }, [user, fetchCart]);

  const changeCart = (request, fallback) => {
    const userId = user?.id;
    const run = async () => {
      if (user?.role !== 'CUSTOMER' || sessionRef.current !== userId) {
        return { success: false, message: 'Please log in to modify your cart.' };
      }
      ++requestVersion.current;
      try {
        const response = await request();
        if (sessionRef.current === userId) {
          setCart(response.data);
          setErrorMessage(null);
        }
        return { success: true };
      } catch (error) {
        const message = getApiErrorMessage(error, fallback);
        if (sessionRef.current === userId) setErrorMessage(message);
        return { success: false, message };
      }
    };
    const result = queue.current.then(run, run);
    queue.current = result;
    return result;
  };

  const addToCart = (productId, quantity) => changeCart(
    () => API.post('/api/cart', { productId, quantity }),
    'Failed to add item to cart. Please retry.',
  );
  const updateQuantity = (itemId, quantity) => changeCart(
    () => API.put(`/api/cart/${itemId}`, { quantity }),
    'Failed to update quantity.',
  );
  const removeFromCart = (itemId) => changeCart(
    () => API.delete(`/api/cart/${itemId}`),
    'Failed to remove item.',
  );

  const clearCartState = () => {
    requestVersion.current++;
    setCart(emptyCart());
    setErrorMessage(null);
  };

  const getCartCount = () => cart.items.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, loading, errorMessage, fetchCart, addToCart, updateQuantity, removeFromCart, clearCartState, getCartCount }}>
      {children}
    </CartContext.Provider>
  );
};
