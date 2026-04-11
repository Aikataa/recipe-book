import { useState, useCallback, useEffect } from "react";
import { Plus, LogIn, LogOut } from "lucide-react";
import { useRecipes } from "@/hooks/useRecipes";
import {
  RecipeFilters,
  RecipeGrid,
  RecipeGridSkeleton,
  Pagination,
} from "@/components/recipe";
import { RecipeDetail } from "./recipe/RecipeDetail";
import { AddRecipeForm, type NewRecipe } from "./recipe/AddRecipeForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

type Category = "breakfast" | "lunch" | "dinner" | "dessert" | "snack";
type Difficulty = "easy" | "medium" | "hard";
type CookingTimeFilter = "all" | "under-15" | "15-30" | "30-60" | "over-60";
type SortOption = "name-asc" | "name-desc" | "newest" | "oldest" | "time-asc" | "time-desc";

export function RecipeApp() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [difficulty, setDifficulty] = useState<Difficulty | "all">("all");
  const [cookingTime, setCookingTime] = useState<CookingTimeFilter>("all");
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [sort, setSort] = useState<SortOption>("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const { recipes, allIngredients, totalCount, totalPages, loading, initiallyLoaded, error } = useRecipes({
    search,
    category,
    difficulty,
    cookingTime,
    selectedIngredients,
    sort,
    currentPage,
    refreshKey,
  });

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", session.user.id)
          .single();
        setIsAdmin(profile?.role === "admin");
      } else {
        setIsAdmin(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", session.user.id)
          .single();
        setIsAdmin(profile?.role === "admin");
      } else {
        setIsAdmin(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setIsLoggingIn(true);
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: loginPassword,
      });
      if (authError) throw authError;
      if (data.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .single();
        if (profile?.role !== "admin") {
          setLoginError("You are not authorized to access admin features");
          await supabase.auth.signOut();
          setUser(null);
          setIsAdmin(false);
        } else {
          setShowLogin(false);
          setLoginEmail("");
          setLoginPassword("");
        }
      }
    } catch (err: any) {
      setLoginError(err.message || "Login failed");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
  };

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

  const handleAddRecipe = useCallback(async (recipe: NewRecipe, imageFile: File | null) => {
    try {
      let imageUrl = "";

      if (imageFile) {
        const fileName = `${Date.now()}_${imageFile.name}`;
        const { data, error: uploadError } = await supabase.storage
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
  }, []);

  const handleRecipeDeleted = () => {
    setSelectedRecipeId(null);
    setRefreshKey((k) => k + 1);
  };

  if (selectedRecipeId) {
    return (
      <RecipeDetail
        recipeId={selectedRecipeId}
        onBack={() => setSelectedRecipeId(null)}
        onDeleted={handleRecipeDeleted}
      />
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Recipe Book</h1>
          <p className="text-muted-foreground">
            Discover delicious recipes from around the world
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isAdmin ? (
            <>
              <AddRecipeForm
                onSubmit={handleAddRecipe}
                trigger={
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Recipe
                  </Button>
                }
              />
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={() => setShowLogin(true)}>
              <LogIn className="h-4 w-4 mr-2" />
              Login
            </Button>
          )}
        </div>
      </header>

      {showLogin && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background p-6 rounded-lg w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">Admin Login</h2>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="text-sm font-medium">
                  Email
                </label>
                <Input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label htmlFor="login-password" className="text-sm font-medium">
                  Password
                </label>
                <Input
                  id="login-password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
              </div>
              {loginError && (
                <p className="text-sm text-destructive">{loginError}</p>
              )}
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowLogin(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoggingIn}>
                  {isLoggingIn ? "Logging in..." : "Login"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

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
              Retry
            </Button>
          </div>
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
          <RecipeGrid recipes={recipes} onRecipeClick={setSelectedRecipeId} />
        )}
      </div>

      {initiallyLoaded && !loading && recipes.length > 0 && (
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
