import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { notificationService } from '../services/notificationService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('eco_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('eco_token'));
  const [isLoading, setIsLoading] = useState(true);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  // Fetch unread notification count
  const refreshNotifications = useCallback(async () => {
    if (!token) {
      setUnreadNotifications(0);
      return;
    }
    try {
      const data = await notificationService.getNotifications();
      if (data && typeof data.unreadCount === 'number') {
        setUnreadNotifications(data.unreadCount);
      }
    } catch (e) {
      // ignore
    }
  }, [token]);

  // Check current session on mount
  useEffect(() => {
    const verifyAuth = async () => {
      if (token) {
        try {
          const data = await authService.getMe();
          if (data?.user) {
            setUser(data.user);
            localStorage.setItem('eco_user', JSON.stringify(data.user));
            await refreshNotifications();
          }
        } catch (err) {
          console.warn('Session verification failed, logging out.');
          setUser(null);
          setToken(null);
          localStorage.removeItem('eco_token');
          localStorage.removeItem('eco_user');
        }
      }
      setIsLoading(false);
    };

    verifyAuth();
  }, [token, refreshNotifications]);

  // Poll for notifications every 45s when logged in
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(refreshNotifications, 45000);
    return () => clearInterval(interval);
  }, [user, refreshNotifications]);

  const login = async (email, password) => {
    const data = await authService.login({ email, password });
    if (data.token && data.user) {
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('eco_token', data.token);
      localStorage.setItem('eco_user', JSON.stringify(data.user));
      refreshNotifications();
    }
    return data;
  };

  const register = async (formData) => {
    const data = await authService.register(formData);
    if (data.token && data.user) {
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('eco_token', data.token);
      localStorage.setItem('eco_user', JSON.stringify(data.user));
      refreshNotifications();
    }
    return data;
  };

  const logout = async () => {
    await authService.logout();
    setToken(null);
    setUser(null);
    setUnreadNotifications(0);
    localStorage.removeItem('eco_token');
    localStorage.removeItem('eco_user');
  };

  const updateUser = (updatedData) => {
    const updated = { ...user, ...updatedData };
    setUser(updated);
    localStorage.setItem('eco_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isClient: user?.role === 'client',
        unreadNotifications,
        refreshNotifications,
        login,
        register,
        logout,
        updateUser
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
