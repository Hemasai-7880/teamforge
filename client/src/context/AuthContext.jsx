import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('teamforge_token') || null);
  const [loading, setLoading] = useState(true);

  // Check user token validity on mount
  useEffect(() => {
    const verifyAuth = async () => {
      const storedToken = localStorage.getItem('teamforge_token');
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get('/auth/me');
        if (response.data.success) {
          setUser(response.data.user);
          setToken(storedToken);
        } else {
          logout();
        }
      } catch (err) {
        console.warn('[AuthContext] Session expired or invalid:', err.response?.data?.message || err.message);
        logout();
      } finally {
        setLoading(false);
      }
    };

    verifyAuth();
  }, []);

  // Register
  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      if (response.data.success) {
        const { token: newToken, user: newUser } = response.data;
        localStorage.setItem('teamforge_token', newToken);
        localStorage.setItem('teamforge_user', JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
        return { success: true, message: response.data.message, user: newUser };
      }
      return { success: false, message: response.data.message || 'Registration failed' };
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Network error during registration';
      return { success: false, message };
    }
  };

  // Login
  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.data.success) {
        const { token: newToken, user: newUser } = response.data;
        localStorage.setItem('teamforge_token', newToken);
        localStorage.setItem('teamforge_user', JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
        return { success: true, message: response.data.message, user: newUser };
      }
      return { success: false, message: response.data.message || 'Login failed' };
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Invalid credentials or server error';
      return { success: false, message };
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem('teamforge_token');
    localStorage.removeItem('teamforge_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
