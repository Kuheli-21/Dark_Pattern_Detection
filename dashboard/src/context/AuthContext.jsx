import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginApi, signupApi, logoutApi, refreshTokenApi, updateProfileApi } from '../api/auth.api';

const AuthContext = createContext(null);

const normalizeUser = (rawUser, fallbackEmail = '') => {
  const email = rawUser?.email || fallbackEmail;
  const name = rawUser?.name && rawUser.name.trim()
    ? rawUser.name.trim()
    : email
      ? email.split('@')[0]
      : '';
  return {
    ...(rawUser || {}),
    email,
    name,
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initial silent refresh on app boot
  useEffect(() => {
    const initAuth = async () => {
      try {
        const data = await refreshTokenApi();
        const stored = localStorage.getItem('user');
        const parsedStored = stored ? JSON.parse(stored) : null;
        const userProfile = normalizeUser(data?.user || parsedStored);
        localStorage.setItem('user', JSON.stringify(userProfile));
        setUser(userProfile);
      } catch (err) {
        setUser(null);
        localStorage.removeItem('user');
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    const handleLogoutEvent = () => {
      setUser(null);
      localStorage.removeItem('user');
    };

    window.addEventListener('auth:logout', handleLogoutEvent);
    return () => window.removeEventListener('auth:logout', handleLogoutEvent);
  }, []);

  const login = async (email, password) => {
    setError(null);
    try {
      const data = await loginApi(email, password);
      const userProfile = normalizeUser(data.user, email);
      localStorage.setItem('user', JSON.stringify(userProfile));
      setUser(userProfile);
      return data;
    } catch (err) {
      const msg =
        err.friendlyMessage ||
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        'Login failed. Please check your credentials.';
      setError(msg);
      const wrapped = new Error(msg);
      wrapped.status = err.response?.status;
      throw wrapped;
    }
  };

  const signup = async (email, password, name) => {
    setError(null);
    try {
      const data = await signupApi(email, password, name);
      const userProfile = normalizeUser(data.user, email);
      localStorage.setItem('user', JSON.stringify(userProfile));
      setUser(userProfile);
      return data;
    } catch (err) {
      const msg =
        err.friendlyMessage ||
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        'Signup failed. Please try again.';
      setError(msg);
      const wrapped = new Error(msg);
      wrapped.status = err.response?.status;
      throw wrapped;
    }
  };

  const updateProfile = async (name) => {
    setError(null);
    try {
      const data = await updateProfileApi(name);
      const updatedProfile = normalizeUser(data.user || { ...user, name }, user?.email);
      localStorage.setItem('user', JSON.stringify(updatedProfile));
      setUser(updatedProfile);
      return updatedProfile;
    } catch (err) {
      const msg =
        err.friendlyMessage ||
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        'Failed to update profile.';
      setError(msg);
      throw new Error(msg);
    }
  };

  const logout = async () => {
    try {
      await logoutApi();
    } finally {
      setUser(null);
      localStorage.removeItem('user');
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, signup, updateProfile, logout }}>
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
