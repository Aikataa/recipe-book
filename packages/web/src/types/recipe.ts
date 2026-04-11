export interface Ingredient {
  name: string;
  quantity?: string;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: "breakfast" | "lunch" | "dinner" | "dessert" | "snack";
  cookingTime: number;
  difficulty: "easy" | "medium" | "hard";
  ingredients: Ingredient[];
  instructions: string[];
  createdAt: string;
}

export type Category = Recipe["category"];
export type Difficulty = Recipe["difficulty"];
export type SortOption = "name-asc" | "name-desc" | "newest" | "oldest" | "time-asc" | "time-desc";
export type CookingTimeFilter = "all" | "under-15" | "15-30" | "30-60" | "over-60";
