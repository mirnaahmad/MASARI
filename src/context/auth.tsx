import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

export type AuthUser = {
  name: string;
  phone: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  signIn: (phone: string) => void;
  signUp: (name: string, phone: string) => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** Prototype auth: no backend, the session lives in memory. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  const signIn = useCallback((phone: string) => {
    setUser({ name: 'سامر', phone });
  }, []);

  const signUp = useCallback((name: string, phone: string) => {
    setUser({ name: name.trim() || 'سامر', phone });
  }, []);

  const signOut = useCallback(() => setUser(null), []);

  const value = useMemo(
    () => ({ user, signIn, signUp, signOut }),
    [user, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
