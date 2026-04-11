import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function getInitialSession() {
      console.log("useAuth: getInitialSession START");
      
      // Use a faster check for existence before calling getSession if possible
      // but getSession is the only way to get the actual user object securely.
      
      const timeout = setTimeout(() => {
        if (mounted) {
          console.warn("useAuth: getSession timed out after 1.5s - forcing ready");
          setLoading(false);
        }
      }, 1500);

      try {
        console.log("useAuth: Calling getSession()...");
        const { data: { session }, error } = await supabase.auth.getSession();
        clearTimeout(timeout);
        
        console.log("useAuth: getSession() returned", { hasSession: !!session, error });
        
        if (error) {
          console.error("useAuth: Session error:", error);
          if (mounted) setLoading(false);
          return;
        }

        if (!mounted) return;

        if (session?.user) {
          setUser(session.user);
          
          // Profile check with its own timeout
          const profileTimeout = setTimeout(() => {
             if (mounted) {
               console.warn("useAuth: Profile fetch timed out");
               setLoading(false);
             }
          }, 1500);

          try {
            const { data: profile } = await supabase
              .from("profiles")
              .select("role")
              .eq("id", session.user.id)
              .maybeSingle();
            clearTimeout(profileTimeout);
            
            if (mounted && profile) {
              setIsAdmin(profile.role === "admin");
            }
          } catch (e) {
            console.error("Profile fetch error", e);
          }
        }
      } catch (err) {
        console.error("useAuth: CRITICAL ERROR:", err);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    getInitialSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("useAuth: onAuthStateChange", event, !!session);
      if (!mounted) return;
      
      setUser(session?.user ?? null);
      setLoading(false); // Ensure we are not stuck loading on state change
      
      if (session?.user) {
        try {
          const { data: profile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", session.user.id)
            .maybeSingle();
          if (mounted && profile) {
            setIsAdmin(profile.role === "admin");
          }
        } catch (e) {
          console.error("Profile update error", e);
        }
      } else {
        setIsAdmin(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return { user, isAdmin, loading };
}
