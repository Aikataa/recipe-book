import React, { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const checkAdminStatus = async (userId: string) => {
    try {
      console.log("Checking admin status for:", userId);
      
      const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL;
      const supabaseKey = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;

      // Use direct fetch as the client library is unreliable here
      const response = await fetch(`${supabaseUrl}/rest/v1/profiles?id=eq.${userId}&select=role`, {
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`
        }
      });

      if (!response.ok) {
        console.error("Direct fetch profile error:", response.status);
        return false;
      }

      const data = await response.json();
      console.log("Direct profile data:", data);
      
      return data?.[0]?.role === "admin";
    } catch (err) {
      console.error("Exception checking admin status:", err);
      return false;
    }
  };

  useEffect(() => {
    let mounted = true;

    // 1. Listen for ALL auth events (this is more reliable than getSession alone)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log(`Auth Event: ${event}`, !!session);
      
      const currentUser = session?.user ?? null;
      
      if (!mounted) return;

      setUser(currentUser);

      if (currentUser) {
        const admin = await checkAdminStatus(currentUser.id);
        if (mounted) {
          setIsAdmin(admin);
          setLoading(false);
        }
      } else {
        setIsAdmin(false);
        setLoading(false);
      }
    });

    // 2. Immediate check for current session to avoid "flicker"
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!mounted) return;
      if (session) {
        setUser(session.user);
        const admin = await checkAdminStatus(session.user.id);
        if (mounted) setIsAdmin(admin);
      }
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider value={{ user, isAdmin, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
