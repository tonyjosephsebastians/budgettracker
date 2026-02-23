"use client";

import { BudgetCard } from "@/components/dashboard/BudgetCard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { ExpenseForm } from "@/components/dashboard/ExpenseForm";
import { ExpenseTable } from "@/components/dashboard/ExpenseTable";
import { AnalyticsPanel } from "@/components/dashboard/AnalyticsPanel";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { useBudget } from "@/hooks/useBudget";
import { exportMonthCsv } from "@/lib/csv";
import { selectRemaining, selectTotalSpent } from "@/lib/selectors";
import { Category, ThemeMode } from "@/types/budget";

export function Dashboard() {
  const { state, dispatch, hydrationNotice } = useBudget();
  const activePeriod = state.periods[state.activeMonth];
  const totalSpentCents = selectTotalSpent(activePeriod);
  const remainingCents = selectRemaining(activePeriod);

  const toggleTheme = () => {
    const nextTheme: ThemeMode = state.theme === "light" ? "dark" : "light";
    dispatch({ type: "SET_THEME", payload: { theme: nextTheme } });
  };

  const setMonth = (monthKey: string) => {
    dispatch({
      type: "SET_ACTIVE_MONTH",
      payload: { monthKey },
    });
  };

  const setBudget = (budgetCents: number) => {
    dispatch({
      type: "SET_BUDGET",
      payload: { budgetCents },
    });
  };

  const addCategory = (category: Category): boolean => {
    const exists = state.categories.some(
      (existing) => existing.label.trim().toLowerCase() === category.label.trim().toLowerCase(),
    );
    if (exists) {
      return false;
    }

    dispatch({
      type: "ADD_CUSTOM_CATEGORY",
      payload: category,
    });
    return true;
  };

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <main className="dashboard-frame">
        <DashboardHeader
          activeMonth={state.activeMonth}
          theme={state.theme}
          onMonthChange={setMonth}
          onToggleTheme={toggleTheme}
          onExport={() => exportMonthCsv(activePeriod, state.categories)}
        />

        {hydrationNotice ? (
          <div className="storage-notice" role="status">
            {hydrationNotice}
          </div>
        ) : null}

        <section className="dashboard-grid">
          <div className="dashboard-column">
            <BudgetCard
              budgetCents={activePeriod.budgetCents}
              totalSpentCents={totalSpentCents}
              remainingCents={remainingCents}
              onSetBudget={setBudget}
            />
            <ExpenseForm
              activeMonth={state.activeMonth}
              categories={state.categories}
              onAddExpense={(payload) => dispatch({ type: "ADD_EXPENSE", payload })}
              onAddCategory={addCategory}
            />
          </div>

          <div className="dashboard-column">
            <SummaryCards
              budgetCents={activePeriod.budgetCents}
              totalSpentCents={totalSpentCents}
              remainingCents={remainingCents}
            />
            <AnalyticsPanel period={activePeriod} categories={state.categories} />
          </div>
        </section>

        <ExpenseTable
          activeMonth={state.activeMonth}
          categories={state.categories}
          expenses={activePeriod.expenses}
          onUpdateExpense={(id, updates) =>
            dispatch({
              type: "UPDATE_EXPENSE",
              payload: { id, updates },
            })
          }
          onDeleteExpense={(id) =>
            dispatch({
              type: "DELETE_EXPENSE",
              payload: { id },
            })
          }
        />

        <div className="mobile-sticky-summary">
          <div>
            <span>Spent</span>
            <strong data-testid="mobile-spent">${(totalSpentCents / 100).toFixed(2)}</strong>
          </div>
          <div>
            <span>Left</span>
            <strong className={remainingCents < 0 ? "danger-text" : "ok-text"}>
              ${(remainingCents / 100).toFixed(2)}
            </strong>
          </div>
        </div>
      </main>
    </div>
  );
}
