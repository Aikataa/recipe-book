import { useState, useCallback } from "react";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useRecipes } from "@/hooks/useRecipes";
import {
  RecipeFilters,
  RecipeGrid,
  RecipeGridSkeleton,
  Pagination,
} from "@/components/recipe";
import { AddRecipeForm, type NewRecipe } from "./recipe/AddRecipeForm";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

type Category = "breakfast" | "lunch" | "dinner" | "dessert" | "snack";
type Difficulty = "easy" | "medium" | "hard";
type CookingTimeFilter = "all" | "under-15" | "15-30" | "30-60" | "over-60";
type SortOption = "name-asc" | "name-desc" | "newest" | "oldest" | "time-asc" | "time-desc";

export function RecipeList() {
  const { t } = useTranslation();
  const { isAdmin, loading: authLoading } = useAuth();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [difficulty, setDifficulty] = useState<Difficulty | "all">("all");
  const [cookingTime, setCookingTime] = useState<CookingTimeFilter>("all");
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [sort, setSort] = useState<SortOption>("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const { recipes, allIngredients, totalCount, totalPages, loading: recipesLoading, initiallyLoaded, error } = useRecipes({
    search,
    category,
    difficulty,
    cookingTime,
    selectedIngredients,
    sort,
    currentPage,
    refreshKey,
  });

  const handleClearFilters = () => {
    setSearch("");
    setCategory("all");
    setDifficulty("all");
    setCookingTime("all");
    setSelectedIngredients([]);
    setSort("newest");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    search !== "" ||
    category !== "all" ||
    difficulty !== "all" ||
    cookingTime !== "all" ||
    selectedIngredients.length > 0;

  const handleFilterChange = () => {
    setCurrentPage(1);
  };

  const handleAddRecipe = async (recipe: NewRecipe, imageFile: File | null) => {
    try {
      let imageUrl = "";

      if (imageFile) {
        const fileName = `${Date.now()}_${imageFile.name}`;
        const { error: uploadError } = await supabase.storage
          .from("recipe-images")
          .upload(fileName, imageFile);
        if (uploadError) throw uploadError;
        
        const { data: urlData } = supabase.storage
          .from("recipe-images")
          .getPublicUrl(fileName);
        imageUrl = urlData.publicUrl;
      }

      const { error: insertError } = await supabase.from("recipes").insert({
        ...recipe,
        imageUrl,
      });

      if (insertError) throw insertError;
      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error("Failed to add recipe:", err);
      throw err;
    }
  };

  return (
    <div className="mt-8">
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
        selectedIngredients={selectedIngredients}
        onIngredientsChange={(v) => {
          setSelectedIngredients(v);
          handleFilterChange();
        }}
        availableIngredients={allIngredients}
        sort={sort}
        onSortChange={(v) => {
          setSort(v);
          handleFilterChange();
        }}
        totalResults={totalCount}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      <div className="mt-8">
        {!initiallyLoaded ? (
          <RecipeGridSkeleton count={8} />
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-lg text-destructive mb-4">{error}</p>
            <Button variant="outline" onClick={() => window.location.reload()}>
              {t("common.retry")}
            </Button>
          </div>
        ) : recipes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-lg text-muted-foreground mb-4">
              {hasActiveFilters ? t("common.noRecipesFound") : t("common.noRecipesYet")}
            </p>
            {hasActiveFilters ? (
              <Button variant="outline" onClick={handleClearFilters}>
                {t("common.clearAll")}
              </Button>
            ) : !authLoading && isAdmin ? (
              <AddRecipeForm
                onSubmit={handleAddRecipe}
                trigger={
                  <Button variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    {t("common.addFirstRecipe")}
                  </Button>
                }
              />
            ) : !authLoading ? (
              <p className="text-sm text-muted-foreground">{t("common.adminAddNotice")}</p>
            ) : null}
          </div>
        ) : (
          <RecipeGrid recipes={recipes} />
        )}
      </div>

      {initiallyLoaded && !recipesLoading && recipes.length > 0 && (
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
