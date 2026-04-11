import { Search, SlidersHorizontal, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MultiSelect } from "@/components/ui/multi-select";
import { Separator } from "@/components/ui/separator";

type Category = "breakfast" | "lunch" | "dinner" | "dessert" | "snack";
type Difficulty = "easy" | "medium" | "hard";
type CookingTimeFilter = "all" | "under-15" | "15-30" | "30-60" | "over-60";
type SortOption = "name-asc" | "name-desc" | "newest" | "oldest" | "time-asc" | "time-desc";

interface RecipeFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  category: Category | "all";
  onCategoryChange: (value: Category | "all") => void;
  difficulty: Difficulty | "all";
  onDifficultyChange: (value: Difficulty | "all") => void;
  cookingTime: CookingTimeFilter;
  onCookingTimeChange: (value: CookingTimeFilter) => void;
  selectedIngredients: string[];
  onIngredientsChange: (value: string[]) => void;
  availableIngredients: string[];
  sort: SortOption;
  onSortChange: (value: SortOption) => void;
  totalResults: number;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

export function RecipeFilters({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  difficulty,
  onDifficultyChange,
  cookingTime,
  onCookingTimeChange,
  selectedIngredients,
  onIngredientsChange,
  availableIngredients,
  sort,
  onSortChange,
  totalResults,
  onClearFilters,
  hasActiveFilters,
}: RecipeFiltersProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={t("common.search")}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9"
        />
      </div>

      <Separator />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">{t("common.filters")}</span>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearFilters}
              className="h-8 px-2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4 mr-1" />
              {t("common.clearAll")}
            </Button>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          {t(totalResults === 1 ? "common.recipeFound" : "common.recipesFound", { count: totalResults })}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-3">
          <Select
            value={category}
            onValueChange={(v) => onCategoryChange(v as Category | "all")}
          >
            <SelectTrigger className="flex-1 min-w-[140px] sm:flex-none sm:w-[180px]">
              <SelectValue placeholder={t("filters.category")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("filters.allCategories")}</SelectItem>
              <SelectItem value="breakfast">{t("filters.breakfast")}</SelectItem>
              <SelectItem value="lunch">{t("filters.lunch")}</SelectItem>
              <SelectItem value="dinner">{t("filters.dinner")}</SelectItem>
              <SelectItem value="dessert">{t("filters.dessert")}</SelectItem>
              <SelectItem value="snack">{t("filters.snack")}</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={cookingTime}
            onValueChange={(v) => onCookingTimeChange(v as CookingTimeFilter)}
          >
            <SelectTrigger className="flex-1 min-w-[150px] sm:flex-none sm:w-[180px]">
              <SelectValue placeholder={t("filters.cookingTime")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("filters.anyTime")}</SelectItem>
              <SelectItem value="under-15">{t("filters.under15")}</SelectItem>
              <SelectItem value="15-30">{t("filters.15_30")}</SelectItem>
              <SelectItem value="30-60">{t("filters.30_60")}</SelectItem>
              <SelectItem value="over-60">{t("filters.over60")}</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={difficulty}
            onValueChange={(v) => onDifficultyChange(v as Difficulty | "all")}
          >
            <SelectTrigger className="flex-1 min-w-[130px] sm:flex-none sm:w-[160px]">
              <SelectValue placeholder={t("filters.difficulty")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("filters.anyLevel")}</SelectItem>
              <SelectItem value="easy">{t("filters.easy")}</SelectItem>
              <SelectItem value="medium">{t("filters.medium")}</SelectItem>
              <SelectItem value="hard">{t("filters.hard")}</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={sort}
            onValueChange={(v) => onSortChange(v as SortOption)}
          >
            <SelectTrigger className="flex-1 min-w-[150px] sm:flex-none sm:w-[180px]">
              <SelectValue placeholder={t("filters.sortBy")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name-asc">{t("filters.nameAsc")}</SelectItem>
              <SelectItem value="name-desc">{t("filters.nameDesc")}</SelectItem>
              <SelectItem value="newest">{t("filters.newest")}</SelectItem>
              <SelectItem value="oldest">{t("filters.oldest")}</SelectItem>
              <SelectItem value="time-asc">{t("filters.timeAsc")}</SelectItem>
              <SelectItem value="time-desc">{t("filters.timeDesc")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="w-full">
          <MultiSelect
            options={availableIngredients}
            selected={selectedIngredients}
            onChange={onIngredientsChange}
            placeholder={t("filters.filterByIngredients")}
          />
        </div>
      </div>
    </div>
  );
}
