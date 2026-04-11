import { useTranslation } from "react-i18next";
import { RecipeCard } from "./RecipeCard";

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

interface RecipeGridProps {
  recipes: Recipe[];
}

export function RecipeGrid({ recipes }: RecipeGridProps) {
  const { t } = useTranslation();

  if (recipes.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg">{t("common.noRecipesFound")}</p>
        <p className="text-sm">{t("common.tryAdjustingFilters")}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {recipes.map((recipe) => (
        <RecipeCard
          key={recipe.id}
          recipe={recipe}
        />
      ))}
    </div>
  );
}
