import { useState, useCallback } from "react";
import { Plus } from "lucide-react";
import { useRecipes } from "@/hooks/useRecipes";
import {
  RecipeFilters,
  RecipeGrid,
  RecipeGridSkeleton,
  Pagination,
} from "@/components/recipe";
import { AddRecipeForm, type NewRecipe } from "./recipe/AddRecipeForm";
import { Button } from "@/components/ui/button";

type Category = "breakfast" | "lunch" | "dinner" | "dessert" | "snack";
type Difficulty = "easy" | "medium" | "hard";
type CookingTimeFilter = "all" | "under-15" | "15-30" | "30-60" | "over-60";
type SortOption = "name-asc" | "name-desc" | "newest" | "oldest" | "time-asc" | "time-desc";

export function RecipeApp() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [difficulty, setDifficulty] = useState<Difficulty | "all">("all");
  const [cookingTime, setCookingTime] = useState<CookingTimeFilter>("all");
  const [sort, setSort] = useState<SortOption>("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const { recipes, totalCount, totalPages, loading, error } = useRecipes({
    search,
    category,
    difficulty,
    cookingTime,
    sort,
    currentPage,
    refreshKey,
  });

  const handleClearFilters = () => {
    setSearch("");
    setCategory("all");
    setDifficulty("all");
    setCookingTime("all");
    setSort("newest");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    search !== "" ||
    category !== "all" ||
    difficulty !== "all" ||
    cookingTime !== "all";

  const handleFilterChange = () => {
    setCurrentPage(1);
  };

  const handleAddRecipe = useCallback(async (recipe: NewRecipe) => {
    try {
      const { collection, addDoc, serverTimestamp } = await import("firebase/firestore");
      const { db } = await import("@/lib/firebase");

      await addDoc(collection(db, "recipes"), {
        ...recipe,
        createdAt: serverTimestamp(),
      });

      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error("Failed to add recipe:", err);
      throw err;
    }
  }, []);

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Recipe Book</h1>
          <p className="text-muted-foreground">
            Discover delicious recipes from around the world
          </p>
        </div>
        <AddRecipeForm
          onSubmit={handleAddRecipe}
          trigger={
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Recipe
            </Button>
          }
        />
      </header>

      <RecipeFilters
        search={search}
        onSearchChange={(v) => {
          setSearch(v);
          handleFilterChange();
        }}
        category={category}
        onCategoryChange={(v) => {
          setCategory(v);
          handleFilterChange();
        }}
        difficulty={difficulty}
        onDifficultyChange={(v) => {
          setDifficulty(v);
          handleFilterChange();
        }}
        cookingTime={cookingTime}
        onCookingTimeChange={(v) => {
          setCookingTime(v);
          handleFilterChange();
        }}
        sort={sort}
        onSortChange={(v) => {
          setSort(v);
          handleFilterChange();
        }}
        totalResults={totalCount}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {error && (
        <div className="bg-destructive/10 text-destructive p-4 rounded-lg mt-6">
          {error}
        </div>
      )}

      <div className="mt-8">
        {loading ? (
          <RecipeGridSkeleton count={8} />
        ) : recipes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-lg text-muted-foreground mb-4">
              {hasActiveFilters ? "No recipes match your filters" : "No recipes yet"}
            </p>
            {hasActiveFilters ? (
              <Button variant="outline" onClick={handleClearFilters}>
                Clear Filters
              </Button>
            ) : (
              <AddRecipeForm onSubmit={handleAddRecipe}>
                <Button variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Recipe
                </Button>
              </AddRecipeForm>
            )}
          </div>
        ) : (
          <RecipeGrid recipes={recipes} />
        )}
      </div>

      {!loading && recipes.length > 0 && (
        <div className="mt-8">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
}
