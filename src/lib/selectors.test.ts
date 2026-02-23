import { describe, expect, it } from "vitest";
import { BudgetPeriod, Category } from "@/types/budget";
import {
  selectDailyTrend,
  selectExpensesByCategory,
  selectRemaining,
  selectTotalSpent,
} from "@/lib/selectors";

const categories: Category[] = [
  { id: "cat-food", label: "Food", color: "#0d9488", system: true },
  { id: "cat-transport", label: "Transport", color: "#2563eb", system: true },
];

const period: BudgetPeriod = {
  monthKey: "2026-02",
  budgetCents: 100_000,
  expenses: [
    {
      id: "exp-1",
      name: "Lunch",
      amountCents: 1_200,
      categoryId: "cat-food",
      date: "2026-02-10",
      createdAt: "2026-02-10T08:00:00.000Z",
      updatedAt: "2026-02-10T08:00:00.000Z",
    },
    {
      id: "exp-2",
      name: "Train",
      amountCents: 2_500,
      categoryId: "cat-transport",
      date: "2026-02-10",
      createdAt: "2026-02-10T09:00:00.000Z",
      updatedAt: "2026-02-10T09:00:00.000Z",
    },
    {
      id: "exp-3",
      name: "Dinner",
      amountCents: 3_300,
      categoryId: "cat-food",
      date: "2026-02-12",
      createdAt: "2026-02-12T09:00:00.000Z",
      updatedAt: "2026-02-12T09:00:00.000Z",
    },
  ],
};

describe("selectors", () => {
  it("calculates spent and remaining", () => {
    expect(selectTotalSpent(period)).toBe(7_000);
    expect(selectRemaining(period)).toBe(93_000);
  });

  it("aggregates category totals", () => {
    const byCategory = selectExpensesByCategory(period, categories);
    expect(byCategory[0]).toMatchObject({ categoryId: "cat-food", totalCents: 4_500 });
    expect(byCategory[1]).toMatchObject({ categoryId: "cat-transport", totalCents: 2_500 });
  });

  it("aggregates daily trend points", () => {
    const trend = selectDailyTrend(period);
    expect(trend).toEqual([
      { date: "2026-02-10", totalCents: 3_700 },
      { date: "2026-02-12", totalCents: 3_300 },
    ]);
  });
});
