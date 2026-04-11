import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

interface MultiSelectProps {
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
}

export function MultiSelect({
  options,
  selected,
  onChange,
  placeholder = "Select...",
}: MultiSelectProps) {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);

  const handleSelect = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange([]);
  };

  const handleRemove = (value: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(selected.filter((v) => v !== value));
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="relative group">
        <SelectPrimitive.Root open={open} onOpenChange={setOpen}>
          <SelectPrimitive.Trigger
            className={cn(
              "flex h-9 w-full min-w-[200px] items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer",
              selected.length > 0 && "pr-12"
            )}
          >
            <div className="flex items-center gap-1 overflow-hidden">
              {selected.length > 0 ? (
                <span className="text-foreground font-medium">
                  {t("common.selectedCount", { count: selected.length })}
                </span>
              ) : (
                <span className="text-muted-foreground">{placeholder}</span>
              )}
            </div>
            <SelectPrimitive.Icon asChild>
              <ChevronDown className="h-4 w-4 opacity-50" />
            </SelectPrimitive.Icon>
          </SelectPrimitive.Trigger>

          {selected.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-7 top-1/2 -translate-y-1/2 p-1 hover:bg-accent rounded-md transition-colors z-10 cursor-pointer flex items-center justify-center"
              title={t("common.clearAll")}
            >
              <X className="h-3.5 w-3.5 opacity-50 hover:opacity-100" />
            </button>
          )}

          <SelectPrimitive.Portal>
            <SelectPrimitive.Content
              className="relative z-50 max-h-60 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2"
              position="popper"
              sideOffset={4}
            >
              <SelectPrimitive.Viewport className="p-1">
                {options.length === 0 ? (
                  <div className="py-1.5 px-2 text-sm text-muted-foreground">
                    {t("common.noIngredientsAvailable")}
                  </div>
                ) : (
                  options.map((option) => {
                    const isSelected = selected.includes(option);
                    return (
                      <div
                        key={option}
                        onClick={(e) => {
                          e.preventDefault();
                          handleSelect(option);
                        }}
                        className="relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground"
                      >
                        <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                          {isSelected && <Check className="h-4 w-4" />}
                        </span>
                        <span>{option}</span>
                      </div>
                    );
                  })
                )}
              </SelectPrimitive.Viewport>
            </SelectPrimitive.Content>
          </SelectPrimitive.Portal>
        </SelectPrimitive.Root>
      </div>

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {selected.map((sel) => (
            <span
              key={sel}
              className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-xs text-secondary-foreground"
            >
              {sel}
              <button
                type="button"
                onClick={(e) => handleRemove(sel, e)}
                className="hover:text-destructive cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
