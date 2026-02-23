import { Category } from "@/types/budget";

export const STORAGE_KEY = "budget_tracker_v1";
export const STORAGE_VERSION = 1 as const;
export const STORAGE_SAVE_DEBOUNCE_MS = 280;

export const MAX_EXPENSE_NAME_LENGTH = 64;
export const MAX_NOTE_LENGTH = 140;

export const CATEGORY_COLOR_PALETTE = [
  "#0d9488",
  "#2563eb",
  "#ea580c",
  "#ca8a04",
  "#4f46e5",
  "#db2777",
  "#0891b2",
  "#7c3aed",
];

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "cat-food", label: "Food", color: "#0d9488", system: true },
  { id: "cat-transport", label: "Transport", color: "#2563eb", system: true },
  { id: "cat-rent", label: "Rent", color: "#ea580c", system: true },
  { id: "cat-entertainment", label: "Entertainment", color: "#7c3aed", system: true },
  { id: "cat-health", label: "Health", color: "#db2777", system: true },
  { id: "cat-utilities", label: "Utilities", color: "#ca8a04", system: true },
];
