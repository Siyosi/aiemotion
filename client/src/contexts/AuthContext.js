import React, { createContext, useContext, useState, useEffect } from 'react';
import { message } from 'antd';
import api from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // 检查本地存储的token
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        // 设置API默认headers
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        // 验证token有效性
        const response = await api.get('/auth/profile');
        if (response.data.success) {
          setUser(response.data.data);
          setIsAuthenticated(true);
        } else {
          // token无效，清除本地存储
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          delete api.defaults.headers.common['Authorization'];
        }
      }
    } catch (error) {
      console.error('检查认证状态失败:', error);
      // token无效，清除本地存储
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      delete api.defaults.headers.common['Authorization'];
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials) => {
    try {
      setLoading(true);
      const response = await api.post('/auth/login', credentials);
      
      if (response.data.success) {
        const { token, user: userData } = response.data.data;
        
        // 保存到本地存储
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        
        // 设置API默认headers
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        // 更新状态
        setUser(userData);
        setIsAuthenticated(true);
        
        message.success('登录成功');
        return { success: true };
      } else {
        message.error(response.data.message || '登录失败');
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error('登录失败:', error);
      const errorMessage = error.response?.data?.message || '登录失败，请检查网络连接';
      message.error(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      const response = await api.post('/auth/register', userData);
      
      if (response.data.success) {
        message.success('注册成功，请登录');
        return { success: true };
      } else {
        message.error(response.data.message || '注册失败');
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error('注册失败:', error);
      const errorMessage = error.response?.data?.message || '注册失败，请检查网络连接';
      message.error(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    // 清除本地存储
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // 清除API默认headers
    delete api.defaults.headers.common['Authorization'];
    
    // 更新状态
    setUser(null);
    setIsAuthenticated(false);
    
    message.success('已退出登录');
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await api.put('/auth/profile', profileData);
      
      if (response.data.success) {
        const updatedUser = { ...user, ...profileData };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        message.success('个人信息更新成功');
        return { success: true };
      } else {
        message.error(response.data.message || '更新失败');
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error('更新个人信息失败:', error);
      const errorMessage = error.response?.data?.message || '更新失败';
      message.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  const changePassword = async (passwordData) => {
    try {
      const response = await api.put('/auth/change-password', passwordData);
      
      if (response.data.success) {
        message.success('密码修改成功，请重新登录');
        logout();
        return { success: true };
      } else {
        message.error(response.data.message || '密码修改失败');
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error('修改密码失败:', error);
      const errorMessage = error.response?.data?.message || '密码修改失败';
      message.error(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  // 权限检查函数
  const hasPermission = (permission) => {
    if (!user || !user.permissions) return false;
    return user.permissions.includes(permission) || user.role === 'admin';
  };

  const hasRole = (role) => {
    if (!user) return false;
    if (Array.isArray(role)) {
      return role.includes(user.role);
    }
    return user.role === role;
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    hasPermission,
    hasRole,
    checkAuthStatus
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
