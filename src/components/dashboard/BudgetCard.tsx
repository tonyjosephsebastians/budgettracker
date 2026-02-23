"use client";

import { FormEvent, useEffect, useState } from "react";
import clsx from "clsx";
import { centsToInputValue, centsToUsd, parseUsdToCents } from "@/lib/format";
import { budgetSchema } from "@/lib/validation";

interface BudgetCardProps {
  budgetCents: number;
  totalSpentCents: number;
  remainingCents: number;
  onSetBudget: (budgetCents: number) => void;
}

export function BudgetCard({
  budgetCents,
  totalSpentCents,
  remainingCents,
  onSetBudget,
}: BudgetCardProps) {
  const [budgetInput, setBudgetInput] = useState(centsToInputValue(budgetCents));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setBudgetInput(centsToInputValue(budgetCents));
  }, [budgetCents]);

  const spentProgress =
    budgetCents <= 0 ? 0 : Math.min(100, Math.round((totalSpentCents / budgetCents) * 100));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const budgetParsed = parseUsdToCents(budgetInput);
    if (budgetParsed === null) {
      setError("Enter a valid budget amount.");
      return;
    }

    const validation = budgetSchema.safeParse({ budgetCents: budgetParsed });
    if (!validation.success) {
      setError(validation.error.issues[0]?.message ?? "Budget is invalid.");
      return;
    }

    setError(null);
    onSetBudget(validation.data.budgetCents);
  };

  return (
    <section className="card" aria-labelledby="budget-card-title">
      <div className="card-header">
        <h2 id="budget-card-title" className="card-title">
          Monthly Budget
        </h2>
        <p className="muted-text">Set a target and track remaining funds in real-time.</p>
      </div>

      <form className="stack" onSubmit={handleSubmit}>
        <label className="field">
          <span className="label">Budget Amount (USD)</span>
          <input
            aria-label="Budget amount"
            type="text"
            inputMode="decimal"
            value={budgetInput}
            onChange={(event) => setBudgetInput(event.target.value)}
            placeholder="e.g. 2000"
          />
        </label>

        {error ? (
          <p role="alert" className="field-error">
            {error}
          </p>
        ) : null}

        <div className="budget-meta">
          <span>
            Spent: <strong>{centsToUsd(totalSpentCents)}</strong>
          </span>
          <span className={clsx(remainingCents < 0 ? "danger-text" : "ok-text")}>
            Remaining: <strong>{centsToUsd(remainingCents)}</strong>
          </span>
        </div>

        <div className="meter" aria-label="Budget usage">
          <div className="meter-fill" style={{ width: `${spentProgress}%` }} />
        </div>

        <button type="submit" className="primary-btn">
          Save Budget
        </button>
      </form>
    </section>
  );
}
