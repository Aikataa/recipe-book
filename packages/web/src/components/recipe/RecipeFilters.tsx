import { Search, SlidersHorizontal, X } from "lucide-react";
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
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search recipes..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground hidden sm:inline">
            Filters
          </span>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearFilters}
              className="h-8 px-2"
            >
              <X className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>
      </div>

      <Separator />

      <div className="flex flex-wrap gap-3">
        <Select
          value={category}
          onValueChange={(v) => onCategoryChange(v as Category | "all")}
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="breakfast">Breakfast</SelectItem>
            <SelectItem value="lunch">Lunch</SelectItem>
            <SelectItem value="dinner">Dinner</SelectItem>
            <SelectItem value="dessert">Dessert</SelectItem>
            <SelectItem value="snack">Snack</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={cookingTime}
          onValueChange={(v) => onCookingTimeChange(v as CookingTimeFilter)}
        >
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Cooking Time" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any Time</SelectItem>
            <SelectItem value="under-15">Under 15 min</SelectItem>
            <SelectItem value="15-30">15-30 min</SelectItem>
            <SelectItem value="30-60">30-60 min</SelectItem>
            <SelectItem value="over-60">Over 60 min</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={difficulty}
          onValueChange={(v) => onDifficultyChange(v as Difficulty | "all")}
        >
          <SelectTrigger className="w-[130px]">
            <SelectValue placeholder="Difficulty" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any Level</SelectItem>
            <SelectItem value="easy">Easy</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="hard">Hard</SelectItem>
          </SelectContent>
        </Select>

        <div className="w-[200px]">
          <MultiSelect
            options={availableIngredients}
            selected={selectedIngredients}
            onChange={onIngredientsChange}
            placeholder="Filter by ingredients"
          />
        </div>

        <Select
          value={sort}
          onValueChange={(v) => onSortChange(v as SortOption)}
        >
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="name-asc">Name (A-Z)</SelectItem>
            <SelectItem value="name-desc">Name (Z-A)</SelectItem>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="oldest">Oldest First</SelectItem>
            <SelectItem value="time-asc">Time (Quick first)</SelectItem>
            <SelectItem value="time-desc">Time (Long first)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <p className="text-sm text-muted-foreground">
        {totalResults} {totalResults === 1 ? "recipe" : "recipes"} found
      </p>
    </div>
  );
}
