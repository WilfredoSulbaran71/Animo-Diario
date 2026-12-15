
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
  recoveryPending: boolean;
  clearRecoveryPending: () => void;
}

interface AdminStatus {
  userId: string | null;
  isAdmin: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function isRecoveryCallback(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  const queryParams = new URLSearchParams(
    window.location.search
  );

  const hashParams = new URLSearchParams(
    window.location.hash.replace(/^#/, '')
  );

  return (
    queryParams.get('flow') === 'recovery' ||
    hashParams.get('type') === 'recovery'
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [authEvent, setAuthEvent] = useState<AuthChangeEvent | null>(null);

  const [recoveryPending, setRecoveryPending] = useState(
    isRecoveryCallback
  );

  const [adminStatus, setAdminStatus] = useState<AdminStatus>({
    userId: null,
    isAdmin: false,
    loading: true,
  });

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, currentSession) => {
      setAuthEvent(event);
      setSession(currentSession);
      setLoading(false);

      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryPending(true);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const clearRecoveryPending = () => {
    setRecoveryPending(false);

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);

      url.searchParams.delete('flow');

      const cleanUrl =
        url.pathname +
        (url.search ? url.search : '') +
        url.hash;

      window.history.replaceState(
        window.history.state,
        '',
        cleanUrl
      );
    }
  };

  const userId = session?.user.id ?? null;

  useEffect(() => {
    let cancelled = false;

    async function checkAdminStatus() {
      if (!userId) {
        setAdminStatus({
          userId: null,
          isAdmin: false,
          loading: false,
        });
        return;
      }

      setAdminStatus((previous) => ({
        ...previous,
        userId,
        loading: true,
      }));

      const { data, error } = await supabase.rpc('is_admin');

      if (cancelled) return;

      if (error) {
        console.error('Error verificando permisos de administrador:', error);

        setAdminStatus({
          userId,
          isAdmin: false,
          loading: false,
        });

        return;
      }

      setAdminStatus({
        userId,
        isAdmin: data === true,
        loading: false,
      });
    }

    checkAdminStatus();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const value: AuthContextValue = {
    session,
    user: session?.user ?? null,
    loading,
    authEvent,
    isAdmin: adminStatus.userId === userId && adminStatus.isAdmin,
    adminLoading:
      userId !== null &&
      (adminStatus.userId !== userId || adminStatus.loading),
    recoveryPending,
    clearRecoveryPending,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth debe utilizarse dentro de un AuthProvider.'
    );
  }

  return context;
}
