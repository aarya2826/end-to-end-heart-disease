import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { auth, googleProvider, isFirebaseConfigured } from "../firebase.js";
import { friendlyFirebaseError } from "../lib/firebaseErrors";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  configured: boolean;
  signInGoogle: () => Promise<void>;
  signInEmail: (email: string, password: string) => Promise<void>;
  signUpEmail: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, (next) => {
      setUser(next);
      setLoading(false);
    });
    return unsub;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      configured: isFirebaseConfigured,
      signInGoogle: async () => {
        if (!auth || !googleProvider) throw new Error("Firebase is not configured yet.");
        try {
          await signInWithPopup(auth, googleProvider);
        } catch (error) {
          throw new Error(friendlyFirebaseError(error));
        }
      },
      signInEmail: async (email, password) => {
        if (!auth) throw new Error("Firebase is not configured yet.");
        try {
          await signInWithEmailAndPassword(auth, email, password);
        } catch (error) {
          throw new Error(friendlyFirebaseError(error));
        }
      },
      signUpEmail: async (email, password) => {
        if (!auth) throw new Error("Firebase is not configured yet.");
        try {
          await createUserWithEmailAndPassword(auth, email, password);
        } catch (error) {
          throw new Error(friendlyFirebaseError(error));
        }
      },
      logout: async () => {
        if (!auth) return;
        await signOut(auth);
      },
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
