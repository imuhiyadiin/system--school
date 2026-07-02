'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import api from './api';

export interface User {
  id: string;
  fullName: string;
  username: string;
  role: 'ADMIN' | 'STUDENT';
  studentProfile?: {
    id: string;
    studentId: string;
    className: string;
  } | null;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (data: any) => Promise<any>;
  register: (data: any) => Promise<any>;
  verifyCredentials: (data: any) => Promise<any>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const response = await api.get('/auth/me');
      if (response.data.success && response.data.data.user) {
        setUser(response.data.data.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (data: any) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', data);
      if (response.data.success) {
        // The user object contains token and user profile details
        setUser(response.data.data.user);
        return response.data.data;
      }
    } catch (error) {
      setLoading(false);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: any) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  };

  const verifyCredentials = async (data: any) => {
    const response = await api.post('/auth/verify', data);
    if (response.data.success) {
      setUser(response.data.data.user);
    }
    return response.data.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      if (typeof window !== 'undefined') {
        window.location.href = '/auth/login';
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        verifyCredentials,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
