import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  // Authenticate user on initial application mount
  const checkAuth = useCallback(async () => {
    const storedToken = localStorage.getItem('token');
    if (!storedToken) {
      setUser(null);
      setToken(null);
      setLoading(false);
      return;
    }

    try {
      const response = await api.get('/auth/me');
      if (response.data && response.data.data) {
        setUser(response.data.data);
        setToken(storedToken);
      } else {
        throw new Error('Invalid user payload');
      }
    } catch (error) {
      console.warn('[Taskora] Session verification failed, clearing credentials:', error.customMessage || error.message);
      localStorage.removeItem('token');
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();

    const handleUnauthorized = () => {
      setUser(null);
      setToken(null);
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, [checkAuth]);

  // Login action
  const login = async (credentials) => {
    try {
      const response = await api.post('/auth/login', credentials);
      const { user: userData, token: receivedToken } = response.data.data;

      localStorage.setItem('token', receivedToken);
      setToken(receivedToken);
      setUser(userData);

      return { success: true, data: response.data.data };
    } catch (error) {
      const message = error.customMessage || error.response?.data?.message || 'Login failed';
      throw new Error(message);
    }
  };

  // Register action
  const register = async (userDataInput) => {
    try {
      const response = await api.post('/auth/register', userDataInput);
      const { user: userData, token: receivedToken } = response.data.data;

      localStorage.setItem('token', receivedToken);
      setToken(receivedToken);
      setUser(userData);

      return { success: true, data: response.data.data };
    } catch (error) {
      const message = error.customMessage || error.response?.data?.message || 'Registration failed';
      throw new Error(message);
    }
  };

  // Logout action
  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(user && token),
    login,
    register,
    logout,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to consume the AuthContext safely
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
