import React, { createContext, useContext, useEffect, useState } from 'react';
import { legalApi } from '../services/api';
import type { AuthUser } from '../types/legal';

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('lexlibre_token');
    if (!token) {
      setLoading(false);
      return;
    }
    legalApi
      .me()
      .then((u) => setUser(u))
      .catch(() => {
        localStorage.removeItem('lexlibre_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const res = await legalApi.login(email, password);
    localStorage.setItem('lexlibre_token', res.access_token);
    setUser(res.user);
  };

  const logout = () => {
    localStorage.removeItem('lexlibre_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
