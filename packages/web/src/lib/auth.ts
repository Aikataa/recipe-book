import { supabase } from "./supabase";
import type { User } from "@supabase/supabase-js";

export interface AuthState {
  user: User | null;
  profile: { id: string; email: string; role: string } | null;
  loading: boolean;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;

  if (data.user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("id, email, role")
      .eq("id", data.user.id)
      .maybeSingle();

    return { user: data.user, profile };
  }

  return { user: null, profile: null };
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getSession() {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) throw error;
  return session;
}

export function onAuthStateChange(callback: (event: string, session: any) => void) {
  return supabase.auth.onAuthStateChange(callback);
}