import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database";

let supabaseClient: SupabaseClient<Database> | null = null;

export function getSupabaseClient(): SupabaseClient<Database> {
  if (!supabaseClient) {
    const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL;
    const supabaseKey = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Missing PUBLIC_SUPABASE_URL or PUBLIC_SUPABASE_PUBLISHABLE_KEY environment variables");
    }
    supabaseClient = createClient<Database>(supabaseUrl as string, supabaseKey as string);
  }
  return supabaseClient;
}

export const supabase: SupabaseClient<Database> = new Proxy({} as any, {
  get(_target, prop) {
    return getSupabaseClient()[prop as keyof SupabaseClient<Database>];
  },
});

export type Database = {
  public: {
    Tables: {
      recipes: {
        Row: {
          id: string;
          title: string;
          description: string;
          imageUrl: string;
          category: "breakfast" | "lunch" | "dinner" | "dessert" | "snack";
          cookingTime: number;
          difficulty: "easy" | "medium" | "hard";
          ingredients: { name: string; quantity?: string }[];
          instructions: string[];
          createdAt: string;
        };
        Insert: Omit<recipes.Row, "id" | "createdAt">;
        Update: Partial<recipes.Insert>;
      };
    };
  };
};