export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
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
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string;
          imageUrl?: string;
          category: "breakfast" | "lunch" | "dinner" | "dessert" | "snack";
          cookingTime: number;
          difficulty: "easy" | "medium" | "hard";
          ingredients: { name: string; quantity?: string }[];
          instructions: string[];
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          imageUrl?: string;
          category?: "breakfast" | "lunch" | "dinner" | "dessert" | "snack";
          cookingTime?: number;
          difficulty?: "easy" | "medium" | "hard";
          ingredients?: { name: string; quantity?: string }[];
          instructions?: string[];
          created_at?: string;
        };
      };
      profiles: {
        Row: {
          id: string;
          email: string;
          role: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          role?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          role?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}