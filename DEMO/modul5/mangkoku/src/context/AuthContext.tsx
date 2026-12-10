import type { Session, User } from "@supabase/supabase-js";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { requireSupabase, supabase, supabaseConfigError } from "../lib/supabase";

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  authError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : "Terjadi kesalahan autentikasi.";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(supabase));// authentication loading state
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;

    let isMounted = true;
    let authEventVersion = 0;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      authEventVersion += 1;
      if (!isMounted) return;

      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setAuthError(null);
      setIsLoading(false);
    });
//auth
    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!isMounted || authEventVersion > 0) return;
        if (error) throw error;

        setSession(data.session);
        setUser(data.session?.user ?? null);
        setIsLoading(false);
      })
      .catch((error: unknown) => {
        if (!isMounted || authEventVersion > 0) return;
        setAuthError(messageFromError(error));
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);
//sign in memanggil fungsi signIn dari supabase auth  
  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await requireSupabase().auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
  }, []);
//sign up memanggil fungsi signUp dari supabase auth
  const signUp = useCallback(
    async (email: string, password: string, name: string) => {
      const { error } = await requireSupabase().auth.signUp({
        email,
        password,
        options: { data: { name } },
      });
      if (error) throw error;
    },
    []
  );
//signOut memanggil fungsi signOut dari supabase auth
  const signOut = useCallback(async () => {
    const { error } = await requireSupabase().auth.signOut();
    if (error) throw error;
  }, []);
//fungsi auth keseluruh apk
  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        authError: authError ?? supabaseConfigError,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  }
  return context;
}
