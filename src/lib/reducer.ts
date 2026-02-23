import { CATEGORY_COLOR_PALETTE, DEFAULT_CATEGORIES } from "@/lib/constants";
import { getMonthKey, isDateInMonth } from "@/lib/date";
import { createId } from "@/lib/id";
import { AppState, BudgetPeriod, Category, ExpenseItem, MonthKey, ThemeMode } from "@/types/budget";

export interface ExpensePayload {
  name: string;
  amountCents: number;
  categoryId: string;
  date: string;
  note?: string;
}

export type BudgetAction =
  | { type: "SET_THEME"; payload: { theme: ThemeMode } }
  | { type: "SET_ACTIVE_MONTH"; payload: { monthKey: MonthKey } }
  | { type: "SET_BUDGET"; payload: { budgetCents: number } }
  | { type: "ADD_EXPENSE"; payload: ExpensePayload }
  | { type: "UPDATE_EXPENSE"; payload: { id: string; updates: ExpensePayload } }
  | { type: "DELETE_EXPENSE"; payload: { id: string } }
  | { type: "ADD_CUSTOM_CATEGORY"; payload: Category }
  | { type: "HYDRATE_STATE"; payload: AppState };

export function createEmptyPeriod(monthKey: MonthKey): BudgetPeriod {
  return {
    monthKey,
    budgetCents: 0,
    expenses: [],
  };
}

export function createInitialAppState(referenceDate: Date = new Date()): AppState {
  const activeMonth = getMonthKey(referenceDate);
  return {
    theme: "light",
    currency: "USD",
    activeMonth,
    periods: {
      [activeMonth]: createEmptyPeriod(activeMonth),
    },
    categories: DEFAULT_CATEGORIES,
  };
}

function ensureActivePeriod(state: AppState, monthKey: MonthKey = state.activeMonth): AppState {
  if (state.periods[monthKey]) {
    return state;
  }

  return {
    ...state,
    periods: {
      ...state.periods,
      [monthKey]: createEmptyPeriod(monthKey),
    },
  };
}

function nextCategoryColor(categories: Category[]): string {
  return CATEGORY_COLOR_PALETTE[categories.length % CATEGORY_COLOR_PALETTE.length];
}

export function normalizeLoadedState(loaded: AppState, fallbackDate: Date = new Date()): AppState {
  const base = createInitialAppState(fallbackDate);
  const activeMonth = loaded.activeMonth || base.activeMonth;

  const categories =
    loaded.categories.length > 0
      ? loaded.categories.map((category, index) => ({
          ...category,
          color: category.color || CATEGORY_COLOR_PALETTE[index % CATEGORY_COLOR_PALETTE.length],
        }))
      : base.categories;

  const merged: AppState = {
    ...loaded,
    activeMonth,
    categories,
    periods: { ...loaded.periods },
  };

  if (!merged.periods[activeMonth]) {
    merged.periods[activeMonth] = createEmptyPeriod(activeMonth);
  }

  return merged;
}

export function budgetReducer(state: AppState, action: BudgetAction): AppState {
  switch (action.type) {
    case "SET_THEME":
      return { ...state, theme: action.payload.theme };

    case "SET_ACTIVE_MONTH": {
      const nextState: AppState = {
        ...state,
        activeMonth: action.payload.monthKey,
      };
      return ensureActivePeriod(nextState, action.payload.monthKey);
    }

    case "SET_BUDGET": {
      const ensured = ensureActivePeriod(state);
      const period = ensured.periods[ensured.activeMonth];
      return {
        ...ensured,
        periods: {
          ...ensured.periods,
          [ensured.activeMonth]: {
            ...period,
            budgetCents: action.payload.budgetCents,
          },
        },
      };
    }

    case "ADD_EXPENSE": {
      const ensured = ensureActivePeriod(state);
      if (!isDateInMonth(action.payload.date, ensured.activeMonth)) {
        return ensured;
      }

      const period = ensured.periods[ensured.activeMonth];
      const timestamp = new Date().toISOString();
      const expense: ExpenseItem = {
        id: createId(),
        name: action.payload.name.trim(),
        amountCents: action.payload.amountCents,
        categoryId: action.payload.categoryId,
        date: action.payload.date,
        note: action.payload.note?.trim(),
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      return {
        ...ensured,
        periods: {
          ...ensured.periods,
          [ensured.activeMonth]: {
            ...period,
            expenses: [expense, ...period.expenses],
          },
        },
      };
    }

    case "UPDATE_EXPENSE": {
      const ensured = ensureActivePeriod(state);
      const period = ensured.periods[ensured.activeMonth];
      if (!isDateInMonth(action.payload.updates.date, ensured.activeMonth)) {
        return ensured;
      }

      return {
        ...ensured,
        periods: {
          ...ensured.periods,
          [ensured.activeMonth]: {
            ...period,
            expenses: period.expenses.map((expense) =>
              expense.id === action.payload.id
                ? {
                    ...expense,
                    ...action.payload.updates,
                    name: action.payload.updates.name.trim(),
                    note: action.payload.updates.note?.trim(),
                    updatedAt: new Date().toISOString(),
                  }
                : expense,
            ),
          },
        },
      };
    }

    case "DELETE_EXPENSE": {
      const ensured = ensureActivePeriod(state);
      const period = ensured.periods[ensured.activeMonth];
      return {
        ...ensured,
        periods: {
          ...ensured.periods,
          [ensured.activeMonth]: {
            ...period,
            expenses: period.expenses.filter((expense) => expense.id !== action.payload.id),
          },
        },
      };
    }

    case "ADD_CUSTOM_CATEGORY": {
      const normalizedLabel = action.payload.label.trim().toLowerCase();
      if (!normalizedLabel) {
        return state;
      }

      const exists = state.categories.some(
        (category) => category.label.trim().toLowerCase() === normalizedLabel,
      );
      if (exists) {
        return state;
      }

      return {
        ...state,
        categories: [
          ...state.categories,
          {
            ...action.payload,
            color: action.payload.color || nextCategoryColor(state.categories),
            system: false,
          },
        ],
      };
    }

    case "HYDRATE_STATE":
      return normalizeLoadedState(action.payload);

    default:
      return state;
  }
}
