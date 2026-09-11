import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/authApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('hanoi_token') || null);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('hanoi_user');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const logout = () => {
    localStorage.removeItem('hanoi_token');
    localStorage.removeItem('hanoi_user');
    setToken(null);
    setUser(null);
  };

  // Khởi tạo và kiểm tra token hợp lệ khi load web
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('hanoi_token');
      if (savedToken) {
        try {
          const userData = await authApi.getMe();
          setUser(userData);
          localStorage.setItem('hanoi_user', JSON.stringify(userData));
        } catch (err) {
          console.error('Phiên đăng nhập hết hạn hoặc không hợp lệ', err);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (username, password) => {
    const data = await authApi.login(username, password);
    const accessToken = data.access_token;
    localStorage.setItem('hanoi_token', accessToken);
    setToken(accessToken);

    try {
      const userData = await authApi.getMe();
      setUser(userData);
      localStorage.setItem('hanoi_user', JSON.stringify(userData));
      return { success: true, user: userData };
    } catch {
      // Nếu chưa fetch được me ngay thì lưu username tạm
      const fallbackUser = { username };
      setUser(fallbackUser);
      localStorage.setItem('hanoi_user', JSON.stringify(fallbackUser));
      return { success: true, user: fallbackUser };
    }
  };

  const register = async (userData) => {
    return await authApi.register(userData);
  };

  const value = {
    user,
    token,
    isAuthenticated: !!token,
    loading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
