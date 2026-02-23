"use client";

import clsx from "clsx";
import { useAnimatedNumber } from "@/hooks/useAnimatedNumber";
import { centsToUsd } from "@/lib/format";

interface SummaryCardsProps {
  budgetCents: number;
  totalSpentCents: number;
  remainingCents: number;
}

export function SummaryCards({ budgetCents, totalSpentCents, remainingCents }: SummaryCardsProps) {
  const animatedBudget = useAnimatedNumber(budgetCents);
  const animatedSpent = useAnimatedNumber(totalSpentCents);
  const animatedRemaining = useAnimatedNumber(remainingCents);

  return (
    <section className="summary-grid" aria-label="Budget summary">
      <article className="summary-card">
        <p className="summary-label">Budget</p>
        <p className="summary-value" data-testid="summary-budget">
          {centsToUsd(animatedBudget)}
        </p>
      </article>
      <article className="summary-card">
        <p className="summary-label">Spent</p>
        <p className="summary-value" data-testid="summary-spent">
          {centsToUsd(animatedSpent)}
        </p>
      </article>
      <article className={clsx("summary-card", remainingCents < 0 && "summary-card-danger")}>
        <p className="summary-label">{remainingCents < 0 ? "Overspent" : "Remaining"}</p>
        <p className="summary-value" data-testid="summary-remaining">
          {centsToUsd(animatedRemaining)}
        </p>
      </article>
    </section>
  );
}
