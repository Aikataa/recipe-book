import { useState, useEffect } from "react";
import { ArrowLeft, Clock, ChefHat, Trash2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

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
};

interface RecipeDetailProps {
  recipeId: string;
  onBack: () => void;
  onDeleted: () => void;
}

const categoryLabels = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  dessert: "Dessert",
  snack: "Snack",
};

const difficultyColors = {
  easy: "success" as const,
  medium: "warning" as const,
  hard: "destructive" as const,
};

export function RecipeDetail({ recipeId, onBack, onDeleted }: RecipeDetailProps) {
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    async function fetchRecipe() {
      setLoading(true);
      setError(null);

      try {
        const { data, error } = await supabase
          .from("recipes")
          .select("*")
          .eq("id", recipeId)
          .single();

        if (error) throw error;
        setRecipe(data);
      } catch (err) {
        setError("Failed to load recipe");
      } finally {
        setLoading(false);
      }
    }

    async function checkAuth() {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
      if (session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", session.user.id)
          .single();
        setIsAdmin(profile?.role === "admin");
      }
    }

    fetchRecipe();
    checkAuth();
  }, [recipeId]);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this recipe?")) return;

    setDeleting(true);
    try {
      if (recipe?.imageUrl) {
        const urlParts = recipe.imageUrl.split("/");
        const fileName = urlParts.slice(-2).join("/");
        await supabase.storage.from("recipe-images").remove([fileName]);
      }

      const { error } = await supabase
        .from("recipes")
        .delete()
        .eq("id", recipeId);

      if (error) throw error;
      onDeleted();
    } catch (err) {
      console.error("Failed to delete recipe:", err);
      alert("Failed to delete recipe");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-24 bg-muted rounded" />
          <div className="h-64 w-full bg-muted rounded-xl" />
          <div className="h-8 w-2/3 bg-muted rounded" />
          <div className="h-4 w-full bg-muted rounded" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to recipes
        </button>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-lg text-muted-foreground">{error}</p>
            <button
              onClick={onBack}
              className="text-primary hover:underline mt-4 inline-block"
            >
              Go back home
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!recipe) return null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to recipes
      </button>

      {recipe.imageUrl && (
        <div className="w-full h-64 md:h-96 rounded-xl overflow-hidden mb-8 bg-muted">
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-4">
        <Badge variant="secondary">
          {categoryLabels[recipe.category]}
        </Badge>
        <Badge variant={difficultyColors[recipe.difficulty]}>
          {recipe.difficulty.charAt(0).toUpperCase() + recipe.difficulty.slice(1)}
        </Badge>
        <Badge variant="outline" className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {recipe.cookingTime} min
        </Badge>
      </div>

      <h1 className="text-4xl font-bold tracking-tight mb-4">{recipe.title}</h1>

      {recipe.description && (
        <p className="text-lg text-muted-foreground mb-8">{recipe.description}</p>
      )}

      <div className="grid md:grid-cols-3 gap-8 mb-8">
        <Card className="md:col-span-1">
          <CardHeader className="pb-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <ChefHat className="h-5 w-5" />
              Ingredients
            </h2>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {recipe.ingredients.map((ingredient, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-muted-foreground">•</span>
                  <span>
                    {ingredient.quantity && (
                      <span className="font-medium mr-2">{ingredient.quantity}</span>
                    )}
                    {ingredient.name}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader className="pb-3">
            <h2 className="text-lg font-semibold">Instructions</h2>
          </CardHeader>
          <CardContent>
            <ol className="space-y-4">
              {recipe.instructions.map((instruction, index) => (
                <li key={index} className="flex gap-4">
                  <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground font-semibold text-sm">
                    {index + 1}
                  </span>
                  <p className="pt-1">{instruction}</p>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>

      {isAdmin && (
        <div className="flex justify-end">
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deleting}
            className="gap-2"
          >
            <Trash2 className="h-4 w-4" />
            {deleting ? "Deleting..." : "Delete Recipe"}
          </Button>
        </div>
      )}
    </div>
  );
}