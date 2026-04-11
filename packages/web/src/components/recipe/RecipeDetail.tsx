import { useState, useEffect } from "react";
import { ArrowLeft, Clock, ChefHat, Trash2, Edit } from "lucide-react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AddRecipeForm, type NewRecipe } from "./AddRecipeForm";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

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

const difficultyColors = {
  easy: "success" as const,
  medium: "warning" as const,
  hard: "destructive" as const,
};

export function RecipeDetail({ recipeId: propId }: { recipeId?: string }) {
  const { t } = useTranslation();
  const { id: urlId } = useParams();
  const navigate = useNavigate();
  const { isAdmin, loading: authLoading } = useAuth();
  
  const recipeId = propId || urlId;

  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const categoryLabels = {
    breakfast: t("filters.breakfast"),
    lunch: t("filters.lunch"),
    dinner: t("filters.dinner"),
    dessert: t("filters.dessert"),
    snack: t("filters.snack"),
  };

  const difficultyLabels = {
    easy: t("filters.easy"),
    medium: t("filters.medium"),
    hard: t("filters.hard"),
  };

  const fetchRecipe = async () => {
    if (!recipeId) {
      setError(t("recipe.noIdProvided"));
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);

    const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL;
    const supabaseKey = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    try {
      // Use direct fetch for stability with standard cache-control headers
      const response = await fetch(`${supabaseUrl}/rest/v1/recipes?id=eq.${recipeId}&select=*`, {
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`,
          'Accept': 'application/vnd.pgrst.object+json',
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache',
          'If-Modified-Since': '0' // Additional cache-busting for some proxies
        }
      });

      if (!response.ok) throw new Error("Failed to fetch recipe");

      const data = await response.json();
      setRecipe(data);
    } catch (err) {
      console.error("Fetch error:", err);
      setError(t("recipe.loadFailed"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipe();
  }, [recipeId]);

  const handleUpdate = async (updatedRecipe: NewRecipe, imageFile: File | null) => {
    try {
      console.log("RecipeDetail: Starting update process...", { recipeId });
      
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("No active session found.");

      let imageUrl = updatedRecipe.imageUrl;

      if (imageFile) {
        console.log("RecipeDetail: Uploading new image...");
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

      const body = {
        title: updatedRecipe.title,
        description: updatedRecipe.description,
        imageUrl,
        category: updatedRecipe.category,
        cookingTime: updatedRecipe.cookingTime,
        difficulty: updatedRecipe.difficulty,
        ingredients: updatedRecipe.ingredients,
        instructions: updatedRecipe.instructions
      };

      const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL;
      const supabaseKey = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;
      
      console.log("RecipeDetail: Sending PATCH request...");
      const response = await fetch(`${supabaseUrl}/rest/v1/recipes?id=eq.${recipeId}`, {
        method: 'PATCH',
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify(body)
      });

      const responseText = await response.text();
      console.log("RecipeDetail: Status:", response.status, "Body:", responseText);

      if (response.ok) {
        const data = responseText ? JSON.parse(responseText) : [];
        if (Array.isArray(data) && data.length > 0) {
          console.log("RecipeDetail: Update successful");
          await fetchRecipe();
        } else {
          console.error("RecipeDetail: Update failed. RLS policy might be blocking this change.");
          alert(t("recipe.updateFailedPolicy"));
        }
      } else {
        throw new Error(responseText || "Failed to update");
      }
    } catch (err) {
      console.error("Failed to update recipe:", err);
      alert(t("recipe.updateError") + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleDelete = async () => {
    if (!confirm(t("recipe.deleteConfirm"))) return;

    setDeleting(true);
    try {
      if (recipe?.imageUrl) {
        const urlParts = recipe.imageUrl.split("/");
        const fileName = urlParts.slice(-1)[0];
        await supabase.storage.from("recipe-images").remove([fileName]);
      }

      const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL;
      const supabaseKey = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;
      const { data: { session } } = await supabase.auth.getSession();
      const accessToken = session?.access_token || supabaseKey;

      const response = await fetch(`${supabaseUrl}/rest/v1/recipes?id=eq.${recipeId}`, {
        method: 'DELETE',
        headers: {
          'apikey': supabaseKey,
          'Authorization': `Bearer ${accessToken}`,
        }
      });

      if (!response.ok) throw new Error("Failed to delete recipe");
      navigate("/");
    } catch (err) {
      console.error("Failed to delete recipe:", err);
      alert(t("recipe.deleteFailed"));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-6 w-24 bg-muted rounded" />
        <div className="h-64 w-full bg-muted rounded-xl" />
        <div className="h-8 w-2/3 bg-muted rounded" />
        <div className="h-4 w-full bg-muted rounded" />
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("common.back")}
        </Link>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-lg text-muted-foreground">{error || t("recipe.notFound")}</p>
            <Link
              to="/"
              className="text-primary hover:underline mt-4 inline-block cursor-pointer"
            >
              {t("common.back")}
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("common.back")}
      </Link>

      {recipe.imageUrl && (
        <div className="w-full h-64 md:h-96 rounded-xl overflow-hidden mb-8 bg-muted border">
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
          {difficultyLabels[recipe.difficulty]}
        </Badge>
        <Badge variant="outline" className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {recipe.cookingTime} {t("recipe.minutes")}
        </Badge>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{recipe.title}</h1>
        {authLoading ? (
           <div className="h-10 w-24 animate-pulse bg-muted rounded-md" />
        ) : isAdmin ? (
          <div className="flex gap-2 self-end sm:self-auto">
            <AddRecipeForm
              onSubmit={handleUpdate}
              initialData={recipe}
              titleOverride={t("recipe.editRecipe")}
              trigger={
                <Button variant="outline" size="icon" className="h-10 w-10">
                  <Edit className="h-5 w-5" />
                </Button>
              }
            />
            <Button
              variant="destructive"
              size="icon"
              onClick={handleDelete}
              disabled={deleting}
              className="h-10 w-10"
            >
              <Trash2 className="h-5 w-5" />
            </Button>
          </div>
        ) : null}
      </div>

      {recipe.description && (
        <p className="text-lg text-muted-foreground mb-8">{recipe.description}</p>
      )}

      <div className="grid md:grid-cols-3 gap-8 mb-8">
        <Card className="md:col-span-1">
          <CardHeader className="pb-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <ChefHat className="h-5 w-5" />
              {t("recipe.ingredients")}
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
            <h2 className="text-lg font-semibold">{t("recipe.instructions")}</h2>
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
    </div>
  );
}
