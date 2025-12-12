import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiClient } from '../api/client';
import { User, AuthContextType } from '../types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const data = await apiClient.getSession();
      setUser((data as any).user);
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const data = await apiClient.login(email, password);
    setUser((data as any).user);
  };

  const register = async (email: string, password: string, firstName: string, lastName: string) => {
    const data = await apiClient.register(email, password, firstName, lastName);
    setUser((data as any).user);
  };

  const logout = async () => {
    await apiClient.logout();
    setUser(null);
  };

  const refreshSession = async () => {
    await apiClient.refreshToken();
    await checkSession();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
