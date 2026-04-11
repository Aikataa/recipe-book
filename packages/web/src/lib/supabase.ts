import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database";

const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL;
const supabaseKey = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Supabase environment variables are missing! Check your .env file and Vite config.");
}

export const supabase = createClient<Database>(
  supabaseUrl || "",
  supabaseKey || ""
);

