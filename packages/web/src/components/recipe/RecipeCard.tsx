import { Clock, ChefHat } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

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

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const { t } = useTranslation();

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

  return (
    <Link to={`/recipe/${recipe.id}`} className="block h-full group">
      <Card className="overflow-hidden flex flex-col h-full hover:shadow-lg transition-shadow cursor-pointer">
        <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
          <img
            src={recipe.imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800"}
            alt={recipe.title}
            className="h-full w-full object-cover transition-transform hover:scale-105"
          />
        </div>
        <CardHeader className="pb-2">
          <div className="flex gap-2 flex-wrap">
            <Badge variant="secondary">{categoryLabels[recipe.category]}</Badge>
            <Badge variant={difficultyColors[recipe.difficulty]}>
              {difficultyLabels[recipe.difficulty]}
            </Badge>
          </div>
          <h3 className="font-semibold text-lg leading-tight pt-2 line-clamp-2">
            {recipe.title}
          </h3>
        </CardHeader>
        <CardContent className="flex-grow">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {recipe.description}
          </p>
        </CardContent>
        <CardFooter className="pt-0 gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {recipe.cookingTime} {t("recipe.minutes")}
          </span>
          <span className="flex items-center gap-1">
            <ChefHat className="h-4 w-4" />
            {recipe.ingredients.length} {t("recipe.ingredients").toLowerCase()}
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}
