import { describe, expect, it } from "vitest";
import { budgetReducer, createInitialAppState } from "@/lib/reducer";

describe("budgetReducer", () => {
  it("sets budget for the active month", () => {
    const state = createInitialAppState(new Date("2026-02-10"));
    const next = budgetReducer(state, {
      type: "SET_BUDGET",
      payload: { budgetCents: 250_000 },
    });

    expect(next.periods["2026-02"].budgetCents).toBe(250_000);
  });

  it("adds, updates, and deletes an expense", () => {
    const state = createInitialAppState(new Date("2026-02-10"));
    const withExpense = budgetReducer(state, {
      type: "ADD_EXPENSE",
      payload: {
        name: "Coffee",
        amountCents: 450,
        categoryId: "cat-food",
        date: "2026-02-10",
      },
    });

    expect(withExpense.periods["2026-02"].expenses).toHaveLength(1);
    const expense = withExpense.periods["2026-02"].expenses[0];

    const updated = budgetReducer(withExpense, {
      type: "UPDATE_EXPENSE",
      payload: {
        id: expense.id,
        updates: {
          name: "Coffee Beans",
          amountCents: 750,
          categoryId: "cat-food",
          date: "2026-02-10",
          note: "Updated entry",
        },
      },
    });

    expect(updated.periods["2026-02"].expenses[0].name).toBe("Coffee Beans");
    expect(updated.periods["2026-02"].expenses[0].amountCents).toBe(750);

    const removed = budgetReducer(updated, {
      type: "DELETE_EXPENSE",
      payload: { id: expense.id },
    });

    expect(removed.periods["2026-02"].expenses).toHaveLength(0);
  });

  it("creates a new period when switching month", () => {
    const state = createInitialAppState(new Date("2026-02-10"));
    const next = budgetReducer(state, {
      type: "SET_ACTIVE_MONTH",
      payload: { monthKey: "2026-03" },
    });

    expect(next.activeMonth).toBe("2026-03");
    expect(next.periods["2026-03"]).toEqual({
      monthKey: "2026-03",
      budgetCents: 0,
      expenses: [],
    });
  });
});
