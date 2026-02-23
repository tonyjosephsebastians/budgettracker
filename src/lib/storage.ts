import { z } from "zod";
import { DEFAULT_CATEGORIES, STORAGE_KEY, STORAGE_VERSION } from "@/lib/constants";
import { createEmptyPeriod, createInitialAppState, normalizeLoadedState } from "@/lib/reducer";
import { AppState, Category, ExpenseItem, PersistedAppState } from "@/types/budget";

const categorySchema: z.ZodType<Category> = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  color: z.string().min(1),
  system: z.boolean(),
});

const expenseSchema: z.ZodType<ExpenseItem> = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  amountCents: z.number().int().nonnegative(),
  categoryId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  note: z.string().optional(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

const appStateSchema: z.ZodType<AppState> = z.object({
  theme: z.enum(["light", "dark"]),
  currency: z.literal("USD"),
  activeMonth: z.string().regex(/^\d{4}-\d{2}$/),
  periods: z.record(
    z.string(),
    z.object({
      monthKey: z.string().regex(/^\d{4}-\d{2}$/),
      budgetCents: z.number().int().nonnegative(),
      expenses: z.array(expenseSchema),
    }),
  ),
  categories: z.array(categorySchema),
});

const persistedSchema: z.ZodType<PersistedAppState> = z.object({
  version: z.literal(STORAGE_VERSION),
  state: appStateSchema,
});

export interface LoadPersistedStateResult {
  state: AppState | null;
  notice: string | null;
}

export function loadPersistedState(): LoadPersistedStateResult {
  if (typeof window === "undefined") {
    return { state: null, notice: null };
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return { state: null, notice: null };
  }

  try {
    const parsed = JSON.parse(raw);
    const validated = persistedSchema.safeParse(parsed);

    if (!validated.success) {
      window.localStorage.removeItem(STORAGE_KEY);
      return {
        state: null,
        notice: "Saved data was corrupted and has been reset.",
      };
    }

    return {
      state: normalizeLoadedState(validated.data.state),
      notice: null,
    };
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return {
      state: null,
      notice: "Saved data was corrupted and has been reset.",
    };
  }
}

export function savePersistedState(state: AppState): void {
  if (typeof window === "undefined") {
    return;
  }

  const payload: PersistedAppState = {
    version: STORAGE_VERSION,
    state,
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function createAppStateFallback(): AppState {
  const initial = createInitialAppState();
  const ensured = {
    ...initial,
    categories: DEFAULT_CATEGORIES,
    periods: {
      ...initial.periods,
      [initial.activeMonth]: createEmptyPeriod(initial.activeMonth),
    },
  };

  return ensured;
}
