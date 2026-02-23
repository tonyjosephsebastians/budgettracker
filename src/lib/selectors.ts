import { AppState, BudgetPeriod, Category } from "@/types/budget";

export interface CategorySpend {
  categoryId: string;
  label: string;
  color: string;
  totalCents: number;
}

export interface DailySpendPoint {
  date: string;
  totalCents: number;
}

export function selectActivePeriod(state: AppState): BudgetPeriod {
  return state.periods[state.activeMonth];
}

export function selectTotalSpent(period: BudgetPeriod): number {
  return period.expenses.reduce((sum, expense) => sum + expense.amountCents, 0);
}

export function selectRemaining(period: BudgetPeriod): number {
  return period.budgetCents - selectTotalSpent(period);
}

export function selectExpensesByCategory(
  period: BudgetPeriod,
  categories: Category[],
): CategorySpend[] {
  const totalMap = new Map<string, number>();
  for (const expense of period.expenses) {
    totalMap.set(expense.categoryId, (totalMap.get(expense.categoryId) ?? 0) + expense.amountCents);
  }

  const categoryMap = new Map(categories.map((category) => [category.id, category]));
  const items: CategorySpend[] = [];

  for (const [categoryId, totalCents] of totalMap.entries()) {
    const category = categoryMap.get(categoryId);
    items.push({
      categoryId,
      totalCents,
      label: category?.label ?? "Uncategorized",
      color: category?.color ?? "#64748b",
    });
  }

  return items.sort((a, b) => b.totalCents - a.totalCents);
}

export function selectDailyTrend(period: BudgetPeriod): DailySpendPoint[] {
  const dailyMap = new Map<string, number>();
  for (const expense of period.expenses) {
    dailyMap.set(expense.date, (dailyMap.get(expense.date) ?? 0) + expense.amountCents);
  }

  return [...dailyMap.entries()]
    .map(([date, totalCents]) => ({ date, totalCents }))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
}
