import React, { createContext, useState, useEffect } from 'react';
import API, { clearAccessToken, refreshSession, revokeSession, setAccessToken, getApiErrorMessage } from '../services/api';

export const AuthContext = createContext();

function toUser(data) {
  return { id: data.id, name: data.name, email: data.email, role: data.role };
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Remove credentials left by the old browser storage implementation.
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    let active = true;
    const expire = () => setUser(null);
    window.addEventListener('psk-session-expired', expire);
    refreshSession().then(data => {
      if (active) {
        if (data) setUser(toUser(data));
        setLoading(false);
      }
    });
    return () => {
      active = false;
      window.removeEventListener('psk-session-expired', expire);
    };
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await API.post('/api/auth/login', { email, password });
      setAccessToken(data.token, data.id);
      setUser(toUser(data));
      return { success: true };
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error, 'Login failed. Please check credentials.') };
    }
  };

  const signup = async (name, email, password, phone) => {
    try {
      await API.post('/api/auth/signup', { name, email, password, phone });
      return { success: true };
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error, 'Signup failed. Please try again.') };
    }
  };

  const logout = async () => {
    try {
      await revokeSession();
      clearAccessToken();
      setUser(null);
      return { success: true };
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error, 'Could not end your session. Please try again.') };
    }
  };

  const isAdmin = () => user?.role === 'ADMIN';

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};
