import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { loginApi, signupApi, logoutApi, refreshTokenApi, updateProfileApi } from '../api/auth.api';

const AuthContext = createContext(null);

const broadcastExtensionAuth = (user, extensionToken) => {
  try {
    window.postMessage(
      {
        type: 'PATTERNGUARD_AUTH_SYNC',
        user: user ? { id: user.id, email: user.email, name: user.name } : null,
        token: extensionToken || null,
      },
      window.location.origin
    );
  } catch {
    // Ignore cross-window messaging failures
  }
};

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
  const extensionTokenRef = useRef(null);
  const userRef = useRef(null);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // Initial silent refresh on app boot
  useEffect(() => {
    const initAuth = async () => {
      try {
        const data = await refreshTokenApi();
        const stored = localStorage.getItem('user');
        const parsedStored = stored ? JSON.parse(stored) : null;
        const userProfile = normalizeUser(data?.user || parsedStored);
        localStorage.setItem('user', JSON.stringify(userProfile));
        extensionTokenRef.current = data?.extensionToken || data?.accessToken || null;
        setUser(userProfile);
        broadcastExtensionAuth(userProfile, extensionTokenRef.current);
      } catch (err) {
        extensionTokenRef.current = null;
        setUser(null);
        localStorage.removeItem('user');
        broadcastExtensionAuth(null, null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    const handleLogoutEvent = () => {
      extensionTokenRef.current = null;
      setUser(null);
      localStorage.removeItem('user');
      broadcastExtensionAuth(null, null);
    };

    const handleExtensionAuthRequest = (event) => {
      if (event.source !== window || event.origin !== window.location.origin) return;
      if (event.data?.type === 'PATTERNGUARD_AUTH_REQUEST' && userRef.current && extensionTokenRef.current) {
        broadcastExtensionAuth(userRef.current, extensionTokenRef.current);
      }
    };

    window.addEventListener('auth:logout', handleLogoutEvent);
    window.addEventListener('message', handleExtensionAuthRequest);
    return () => {
      window.removeEventListener('auth:logout', handleLogoutEvent);
      window.removeEventListener('message', handleExtensionAuthRequest);
    };
  }, []);

  const login = async (email, password) => {
    setError(null);
    try {
      const data = await loginApi(email, password);
      const userProfile = normalizeUser(data.user, email);
      localStorage.setItem('user', JSON.stringify(userProfile));
      extensionTokenRef.current = data?.extensionToken || data?.accessToken || null;
      setUser(userProfile);
      broadcastExtensionAuth(userProfile, extensionTokenRef.current);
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
      extensionTokenRef.current = data?.extensionToken || data?.accessToken || null;
      setUser(userProfile);
      broadcastExtensionAuth(userProfile, extensionTokenRef.current);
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
      broadcastExtensionAuth(updatedProfile, extensionTokenRef.current);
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
      extensionTokenRef.current = null;
      setUser(null);
      localStorage.removeItem('user');
      broadcastExtensionAuth(null, null);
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
