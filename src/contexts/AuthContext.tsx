
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import type {
  AuthChangeEvent,
  Session,
  User,
} from '@supabase/supabase-js';

import { supabase } from '../lib/supabase';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  authEvent: AuthChangeEvent | null;
  isAdmin: boolean;
  adminLoading: boolean;
}

interface AdminStatus {
  userId: string | null;
  isAdmin: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [authEvent, setAuthEvent] = useState<AuthChangeEvent | null>(null);

  const [adminStatus, setAdminStatus] = useState<AdminStatus>({
    userId: null,
    isAdmin: false,
    loading: false,
  });

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, currentSession) => {
      setAuthEvent(event);
      setSession(currentSession);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const userId = session?.user.id ?? null;

  useEffect(() => {
    let active = true;

    if (!userId) {
      setAdminStatus({
        userId: null,
        isAdmin: false,
        loading: false,
      });

      return () => {
        active = false;
      };
    }

    setAdminStatus({
      userId,
      isAdmin: false,
      loading: true,
    });

    async function checkAdminStatus() {
      const { data, error } = await supabase
        .from('app_admins')
        .select('user_id')
        .eq('user_id', userId)
        .maybeSingle();

      if (!active) {
        return;
      }

      if (error) {
        console.error(
          'Error al verificar permisos administrativos:',
          error.message
        );

        setAdminStatus({
          userId,
          isAdmin: false,
          loading: false,
        });

        return;
      }

      setAdminStatus({
        userId,
        isAdmin: Boolean(data),
        loading: false,
      });
    }

    void checkAdminStatus();

    return () => {
      active = false;
    };
  }, [userId]);

  const value: AuthContextValue = {
    session,
    user: session?.user ?? null,
    loading,
    authEvent,
    isAdmin:
      adminStatus.userId === userId && adminStatus.isAdmin,
    adminLoading:
      userId !== null &&
      (adminStatus.userId !== userId || adminStatus.loading),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider');
  }

  return context;
}
