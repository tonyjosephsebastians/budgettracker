import { describe, expect, it } from "vitest";
import { buildExpensesCsv } from "@/lib/csv";
import { BudgetPeriod, Category } from "@/types/budget";

describe("buildExpensesCsv", () => {
  it("creates expected header and escaped rows", () => {
    const categories: Category[] = [{ id: "cat-food", label: "Food", color: "#0d9488", system: true }];
    const period: BudgetPeriod = {
      monthKey: "2026-02",
      budgetCents: 0,
      expenses: [
        {
          id: "1",
          name: 'Coffee, "Large"',
          amountCents: 450,
          categoryId: "cat-food",
          date: "2026-02-02",
          note: "Office visit",
          createdAt: "2026-02-02T00:00:00.000Z",
          updatedAt: "2026-02-02T00:00:00.000Z",
        },
      ],
    };

    const csv = buildExpensesCsv(period, categories);
    expect(csv.split("\n")[0]).toBe("date,name,category,amount_usd,note");
    expect(csv).toContain('"Coffee, ""Large"""');
    expect(csv).toContain("4.50");
  });
});
