import { useState, useRef, useEffect } from "react";
import { Plus, X, ImageIcon, GripVertical } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { restrictToVerticalAxis, restrictToParentElement } from "@dnd-kit/modifiers";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Ingredient {
  name: string;
  quantity?: string;
}

interface AddRecipeFormProps {
  onSubmit: (recipe: NewRecipe, imageFile: File | null) => Promise<void>;
  trigger?: React.ReactNode;
  initialData?: NewRecipe;
  titleOverride?: string;
}

export interface NewRecipe {
  title: string;
  description: string;
  imageUrl: string;
  category: "breakfast" | "lunch" | "dinner" | "dessert" | "snack";
  cookingTime: number;
  difficulty: "easy" | "medium" | "hard";
  ingredients: Ingredient[];
  instructions: string[];
}

interface SortableInstructionProps {
  id: string;
  index: number;
  step: string;
  onRemove: (index: number) => void;
}

function SortableInstruction({ id, index, step, onRemove }: SortableInstructionProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 0,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex gap-3 p-2 rounded-md bg-muted/50 touch-none",
        isDragging && "shadow-lg border-primary/50 border"
      )}
    >
      <div
        {...attributes}
        {...listeners}
        className="flex-shrink-0 flex items-center cursor-grab active:cursor-grabbing px-1"
      >
        <GripVertical className="h-4 w-4 text-muted-foreground opacity-50" />
      </div>
      <span className="flex-shrink-0 flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground font-bold text-xs mt-0.5">
        {index + 1}
      </span>
      <span className="flex-1 text-sm">{step}</span>
      <button
        type="button"
        onClick={() => onRemove(index)}
        className="text-muted-foreground hover:text-destructive self-start mt-1 cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function AddRecipeForm({ onSubmit, trigger, initialData, titleOverride }: AddRecipeFormProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [category, setCategory] = useState<NewRecipe["category"]>("dinner");
  const [cookingTime, setCookingTime] = useState("");
  const [difficulty, setDifficulty] = useState<NewRecipe["difficulty"]>("medium");
  const [ingredientName, setIngredientName] = useState("");
  const [ingredientQuantity, setIngredientQuantity] = useState("");
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [instructionInput, setInstructionInput] = useState("");
  const [instructions, setInstructions] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state when initialData changes or dialog opens
  useEffect(() => {
    if (open) {
      setTitle(initialData?.title || "");
      setDescription(initialData?.description || "");
      setImagePreview(initialData?.imageUrl || null);
      setImageFile(null);
      setCategory(initialData?.category || "dinner");
      setCookingTime(initialData?.cookingTime?.toString() || "");
      setDifficulty(initialData?.difficulty || "medium");
      setIngredients(initialData?.ingredients || []);
      setInstructions(initialData?.instructions || []);
      setIngredientName("");
      setIngredientQuantity("");
      setInstructionInput("");
    }
  }, [open, initialData]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setInstructions((items) => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over.id as string);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleAddIngredient = () => {
    if (ingredientName.trim()) {
      setIngredients([
        ...ingredients,
        {
          name: ingredientName.trim(),
          quantity: ingredientQuantity.trim() || undefined,
        },
      ]);
      setIngredientName("");
      setIngredientQuantity("");
    }
  };

  const handleRemoveIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleAddInstruction = () => {
    if (instructionInput.trim()) {
      setInstructions([...instructions, instructionInput.trim()]);
      setInstructionInput("");
    }
  };

  const handleRemoveInstruction = (index: number) => {
    setInstructions(instructions.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !cookingTime) return;

    setIsSubmitting(true);
    try {
      await onSubmit(
        {
          title,
          description,
          imageUrl: initialData?.imageUrl || "",
          category,
          cookingTime: parseInt(cookingTime),
          difficulty,
          ingredients,
          instructions,
        },
        imageFile
      );
      setOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isValid = title.trim() && cookingTime && parseInt(cookingTime) > 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            {t("recipe.addRecipe")}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{titleOverride || t("recipe.addRecipe")}</DialogTitle>
          <DialogDescription className="sr-only">
            Fill out the form below to {titleOverride ? "update the" : "create a new"} recipe.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium">
              {t("recipe.titleRequired")}
            </label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("recipe.recipeNamePlaceholder")}
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              {t("recipe.description")}
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("recipe.recipeDescriptionPlaceholder")}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">{t("recipe.photo")}</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
              id="image-upload"
            />
            {imagePreview ? (
              <div className="relative w-full h-48 rounded-lg overflow-hidden border">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 h-8 w-8"
                  onClick={handleRemoveImage}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <label
                htmlFor="image-upload"
                className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <ImageIcon className="h-12 w-12 text-muted-foreground mb-2" />
                  <p className="mb-2 text-sm text-muted-foreground">
                    <span className="font-semibold">{t("recipe.clickToUpload")}</span>{t("recipe.orDragAndDrop")}
                  </p>
                  <p className="text-xs text-muted-foreground">{t("recipe.imageLimits")}</p>
                </div>
              </label>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <label htmlFor="category" className="text-sm font-medium">
                {t("filters.category")}
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value as NewRecipe["category"])}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
              >
                <option value="breakfast">{t("filters.breakfast")}</option>
                <option value="lunch">{t("filters.lunch")}</option>
                <option value="dinner">{t("filters.dinner")}</option>
                <option value="dessert">{t("filters.dessert")}</option>
                <option value="snack">{t("filters.snack")}</option>
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="cookingTime" className="text-sm font-medium">
                {t("recipe.cookingTimeRequired")}
              </label>
              <Input
                id="cookingTime"
                value={cookingTime}
                onChange={(e) => setCookingTime(e.target.value)}
                placeholder={t("recipe.cookingTimePlaceholder")}
                type="number"
                min="1"
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="difficulty" className="text-sm font-medium">
                {t("filters.difficulty")}
              </label>
              <select
                id="difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as NewRecipe["difficulty"])}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
              >
                <option value="easy">{t("filters.easy")}</option>
                <option value="medium">{t("filters.medium")}</option>
                <option value="hard">{t("filters.hard")}</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">{t("recipe.ingredients")}</label>
            <div className="flex gap-2">
              <Input
                value={ingredientQuantity}
                onChange={(e) => setIngredientQuantity(e.target.value)}
                placeholder={t("recipe.quantityPlaceholder")}
                className="w-32"
              />
              <Input
                value={ingredientName}
                onChange={(e) => setIngredientName(e.target.value)}
                placeholder={t("recipe.ingredientPlaceholder")}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddIngredient();
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={handleAddIngredient}>
                {t("recipe.add")}
              </Button>
            </div>
            {ingredients.length > 0 && (
              <div className="space-y-2 mt-2">
                {ingredients.map((ing, index) => (
                  <div key={index} className="flex items-center justify-between p-2 rounded-md bg-muted/50">
                    <span>
                      {ing.quantity && <span className="font-medium mr-2">{ing.quantity}</span>}
                      <span>{ing.name}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveIngredient(index)}
                      className="text-muted-foreground hover:text-destructive cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">{t("recipe.instructions")}</label>
            <div className="flex gap-2">
              <Input
                value={instructionInput}
                onChange={(e) => setInstructionInput(e.target.value)}
                placeholder={t("recipe.addStepPlaceholder")}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddInstruction();
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={handleAddInstruction}>
                {t("recipe.add")}
              </Button>
            </div>
            {instructions.length > 0 && (
              <div className="space-y-2 mt-2">
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                  modifiers={[restrictToVerticalAxis, restrictToParentElement]}
                >
                  <SortableContext
                    items={instructions}
                    strategy={verticalListSortingStrategy}
                  >
                    {instructions.map((step, index) => (
                      <SortableInstruction
                        key={step}
                        id={step}
                        index={index}
                        step={step}
                        onRemove={handleRemoveInstruction}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={!isValid || isSubmitting}>
              {isSubmitting ? t("recipe.uploading") : t("recipe.saveRecipe")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
