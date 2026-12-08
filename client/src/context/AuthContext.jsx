import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getStoredToken, setStoredToken } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const refreshProfile = useCallback(async (month) => {
    const data = await api.getProfile(month);
    setProfile(data.profile);
    return data.profile;
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .me()
      .then((data) => {
        setProfile(data.profile);
      })
      .catch(() => {
        setStoredToken(null);
        setProfile(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    setAuthError('');
    const data = await api.login(credentials);
    setStoredToken(data.token);
    setProfile(data.profile);
    return data.profile;
  };

  const register = async (payload) => {
    setAuthError('');
    const data = await api.register(payload);
    setStoredToken(data.token);
    setProfile(data.profile);
    return data.profile;
  };

  const demoLogin = async () => {
    setAuthError('');
    const data = await api.demoLogin();
    setStoredToken(data.token);
    setProfile(data.profile);
    return data.profile;
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore network error on stateless logout
    }
    setStoredToken(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        profile,
        setProfile,
        loading,
        authError,
        setAuthError,
        login,
        register,
        demoLogin,
        logout,
        refreshProfile,
        isAuthenticated: Boolean(profile),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
