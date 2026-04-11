import { useState, useEffect, useMemo, useCallback } from "react";
import { useDebounce } from "./useDebounce";
import { supabase } from "@/lib/supabase";

type Ingredient = {
  name: string;
  quantity?: string;
};

type Recipe = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: "breakfast" | "lunch" | "dinner" | "dessert" | "snack";
  cookingTime: number;
  difficulty: "easy" | "medium" | "hard";
  ingredients: Ingredient[];
  instructions: string[];
  created_at: string;
  createdAt?: string;
};

type Category = Recipe["category"];
type Difficulty = Recipe["difficulty"];
type SortOption = "name-asc" | "name-desc" | "newest" | "oldest" | "time-asc" | "time-desc";
type CookingTimeFilter = "all" | "under-15" | "15-30" | "30-60" | "over-60";

const ITEMS_PER_PAGE = 20;

function getCreatedAtSeconds(recipe: Recipe): number {
  const createdAt = recipe.created_at;
  if (!createdAt) return 0;
  if (typeof createdAt === "string") return new Date(createdAt).getTime();
  return 0;
}

interface UseRecipesOptions {
  search: string;
  category: Category | "all";
  difficulty: Difficulty | "all";
  cookingTime: CookingTimeFilter;
  selectedIngredients: string[];
  sort: SortOption;
  currentPage: number;
  refreshKey?: number;
}

interface UseRecipesReturn {
  recipes: Recipe[];
  allIngredients: string[];
  totalCount: number;
  totalPages: number;
  loading: boolean;
  initiallyLoaded: boolean;
  error: string | null;
}

export function useRecipes({
  search,
  category,
  difficulty,
  cookingTime,
  selectedIngredients,
  sort,
  currentPage,
  refreshKey = 0,
}: UseRecipesOptions): UseRecipesReturn {
  const [allRecipes, setAllRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasInitiallyLoaded, setHasInitiallyLoaded] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    setError(null);

    const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL;
    const supabaseKey = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    try {
      const response = await fetch(`${supabaseUrl}/rest/v1/recipes?select=*`, {
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`,
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to fetch recipes");
      }

      const data = await response.json();
      
      const recipes: Recipe[] = (data || []).map((r: any) => ({
        ...r,
        ingredients: Array.isArray(r.ingredients) ? r.ingredients : []
      })).sort((a: any, b: any) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      
      setAllRecipes(recipes);
    } catch (err: any) {
      setError(err.message || "Failed to load recipes");
      setAllRecipes([]);
    } finally {
      setLoading(false);
      setHasInitiallyLoaded(true);
    }
  }, []);


  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes, refreshKey]);

  const allIngredients = useMemo(() => {
    const ingredientSet = new Set<string>();
    allRecipes.forEach((recipe) => {
      recipe.ingredients.forEach((ing) => {
        if (typeof ing === "string") {
          ingredientSet.add(ing.toLowerCase());
        } else {
          ingredientSet.add(ing.name.toLowerCase());
        }
      });
    });
    return Array.from(ingredientSet).sort();
  }, [allRecipes]);

  const filteredAndSortedRecipes = useMemo(() => {
    let result = [...allRecipes];

    if (debouncedSearch) {
      const searchLower = debouncedSearch.toLowerCase();
      result = result.filter(
        (recipe) =>
          recipe.title.toLowerCase().includes(searchLower) ||
          recipe.description.toLowerCase().includes(searchLower) ||
          recipe.ingredients.some((ing) => {
            const name = typeof ing === "string" ? ing : ing.name;
            return name.toLowerCase().includes(searchLower);
          })
      );
    }

    if (category !== "all") {
      result = result.filter((recipe) => recipe.category === category);
    }

    if (difficulty !== "all") {
      result = result.filter((recipe) => recipe.difficulty === difficulty);
    }

    if (cookingTime !== "all") {
      result = result.filter((recipe) => {
        switch (cookingTime) {
          case "under-15":
            return recipe.cookingTime < 15;
          case "15-30":
            return recipe.cookingTime >= 15 && recipe.cookingTime <= 30;
          case "30-60":
            return recipe.cookingTime > 30 && recipe.cookingTime <= 60;
          case "over-60":
            return recipe.cookingTime > 60;
          default:
            return true;
        }
      });
    }

    if (selectedIngredients.length > 0) {
      result = result.filter((recipe) =>
        selectedIngredients.every((selectedIng) =>
          recipe.ingredients.some((ing) => {
            const name = typeof ing === "string" ? ing : ing.name;
            return name.toLowerCase() === selectedIng.toLowerCase();
          })
        )
      );
    }

    switch (sort) {
      case "name-asc":
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "name-desc":
        result.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case "newest":
        result.sort((a, b) => getCreatedAtSeconds(b) - getCreatedAtSeconds(a));
        break;
      case "oldest":
        result.sort((a, b) => getCreatedAtSeconds(a) - getCreatedAtSeconds(b));
        break;
      case "time-asc":
        result.sort((a, b) => a.cookingTime - b.cookingTime);
        break;
      case "time-desc":
        result.sort((a, b) => b.cookingTime - a.cookingTime);
        break;
    }

    return result;
  }, [allRecipes, debouncedSearch, category, difficulty, cookingTime, selectedIngredients, sort]);

  const totalCount = filteredAndSortedRecipes.length;
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  const paginatedRecipes = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredAndSortedRecipes.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE
    );
  }, [filteredAndSortedRecipes, currentPage]);

  return {
    recipes: paginatedRecipes,
    allIngredients,
    totalCount,
    totalPages,
    loading: loading || !hasInitiallyLoaded,
    initiallyLoaded: hasInitiallyLoaded,
    error,
  };
}
