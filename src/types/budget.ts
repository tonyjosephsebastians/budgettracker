export type ThemeMode = "light" | "dark";
export type CurrencyCode = "USD";
export type MonthKey = string;

export interface ExpenseItem {
  id: string;
  name: string;
  amountCents: number;
  categoryId: string;
  date: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  label: string;
  color: string;
  system: boolean;
}

export interface BudgetPeriod {
  monthKey: MonthKey;
  budgetCents: number;
  expenses: ExpenseItem[];
}

export interface AppState {
  theme: ThemeMode;
  currency: CurrencyCode;
  activeMonth: MonthKey;
  periods: Record<MonthKey, BudgetPeriod>;
  categories: Category[];
}

export interface PersistedAppState {
  version: 1;
  state: AppState;
}
