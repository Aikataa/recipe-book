import { useState, useEffect, useMemo } from "react";
import { useDebounce } from "./useDebounce";

type Recipe = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: "breakfast" | "lunch" | "dinner" | "dessert" | "snack";
  cookingTime: number;
  difficulty: "easy" | "medium" | "hard";
  ingredients: string[];
  instructions: string[];
  createdAt: { seconds: number; nanoseconds: number } | Date;
};

type Category = Recipe["category"];
type Difficulty = Recipe["difficulty"];
type SortOption = "name-asc" | "name-desc" | "newest" | "oldest" | "time-asc" | "time-desc";
type CookingTimeFilter = "all" | "under-15" | "15-30" | "30-60" | "over-60";

const ITEMS_PER_PAGE = 20;

function getCreatedAtSeconds(recipe: Recipe): number {
  const createdAt = recipe.createdAt;
  if (!createdAt) return 0;
  if (typeof createdAt === "number") return createdAt;
  if ("seconds" in createdAt) return createdAt.seconds;
  if (createdAt instanceof Date) return createdAt.getTime();
  return 0;
}

interface UseRecipesOptions {
  search: string;
  category: Category | "all";
  difficulty: Difficulty | "all";
  cookingTime: CookingTimeFilter;
  sort: SortOption;
  currentPage: number;
}

interface UseRecipesReturn {
  recipes: Recipe[];
  totalCount: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
}

const MOCK_RECIPES: Recipe[] = [
  {
    id: "1",
    title: "Classic Pancakes",
    description: "Fluffy American-style pancakes perfect for weekend breakfast",
    imageUrl: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800",
    category: "breakfast",
    cookingTime: 20,
    difficulty: "easy",
    ingredients: ["flour", "milk", "eggs", "butter", "sugar", "baking powder"],
    instructions: ["Mix dry ingredients", "Add wet ingredients", "Cook on griddle"],
    createdAt: { seconds: Date.now() / 1000 - 86400, nanoseconds: 0 },
  },
  {
    id: "2",
    title: "Caesar Salad",
    description: "Fresh romaine lettuce with creamy Caesar dressing and parmesan",
    imageUrl: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=800",
    category: "lunch",
    cookingTime: 15,
    difficulty: "easy",
    ingredients: ["romaine lettuce", "parmesan", "croutons", "Caesar dressing"],
    instructions: ["Chop lettuce", "Add dressing", "Top with parmesan and croutons"],
    createdAt: { seconds: Date.now() / 1000 - 172800, nanoseconds: 0 },
  },
  {
    id: "3",
    title: "Spaghetti Carbonara",
    description: "Italian pasta dish with eggs, cheese, pancetta and black pepper",
    imageUrl: "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=800",
    category: "dinner",
    cookingTime: 30,
    difficulty: "medium",
    ingredients: ["spaghetti", "eggs", "pecorino cheese", "guanciale", "black pepper"],
    instructions: ["Cook pasta", "Prepare sauce", "Combine and serve"],
    createdAt: { seconds: Date.now() / 1000 - 259200, nanoseconds: 0 },
  },
  {
    id: "4",
    title: "Chocolate Lava Cake",
    description: "Decadent chocolate cake with a molten center",
    imageUrl: "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=800",
    category: "dessert",
    cookingTime: 25,
    difficulty: "hard",
    ingredients: ["dark chocolate", "butter", "eggs", "sugar", "flour"],
    instructions: ["Melt chocolate", "Mix batter", "Bake until centers are soft"],
    createdAt: { seconds: Date.now() / 1000 - 345600, nanoseconds: 0 },
  },
  {
    id: "5",
    title: "Guacamole",
    description: "Fresh avocado dip with lime and cilantro",
    imageUrl: "https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=800",
    category: "snack",
    cookingTime: 10,
    difficulty: "easy",
    ingredients: ["avocados", "lime", "cilantro", "onion", "tomato", "salt"],
    instructions: ["Mash avocados", "Add ingredients", "Mix well"],
    createdAt: { seconds: Date.now() / 1000 - 432000, nanoseconds: 0 },
  },
];

export function useRecipes({
  search,
  category,
  difficulty,
  cookingTime,
  sort,
  currentPage,
}: UseRecipesOptions): UseRecipesReturn {
  const [allRecipes, setAllRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    async function fetchRecipes() {
      setLoading(true);
      setError(null);

      try {
        const { collection, query, getDocs, orderBy } = await import("firebase/firestore");
        const { db } = await import("@/lib/firebase");

        const q = query(collection(db, "recipes"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);

        const recipes: Recipe[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Recipe[];

        setAllRecipes(recipes.length > 0 ? recipes : MOCK_RECIPES);
      } catch (err) {
        setAllRecipes(MOCK_RECIPES);
      } finally {
        setLoading(false);
      }
    }

    fetchRecipes();
  }, []);

  const filteredAndSortedRecipes = useMemo(() => {
    let result = [...allRecipes];

    if (debouncedSearch) {
      const searchLower = debouncedSearch.toLowerCase();
      result = result.filter(
        (recipe) =>
          recipe.title.toLowerCase().includes(searchLower) ||
          recipe.description.toLowerCase().includes(searchLower) ||
          recipe.ingredients.some((ing) =>
            ing.toLowerCase().includes(searchLower)
          )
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
  }, [allRecipes, debouncedSearch, category, difficulty, cookingTime, sort]);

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
    totalCount,
    totalPages,
    loading,
    error,
  };
}
