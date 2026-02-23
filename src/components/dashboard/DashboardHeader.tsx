"use client";

import { getMonthLabel } from "@/lib/date";
import { ThemeMode } from "@/types/budget";

interface DashboardHeaderProps {
  activeMonth: string;
  theme: ThemeMode;
  onMonthChange: (monthKey: string) => void;
  onToggleTheme: () => void;
  onExport: () => void;
}

export function DashboardHeader({
  activeMonth,
  theme,
  onMonthChange,
  onToggleTheme,
  onExport,
}: DashboardHeaderProps) {
  return (
    <header className="dashboard-header">
      <div>
        <p className="eyebrow">Expense Tracker</p>
        <h1 className="dashboard-title">Budget Flow</h1>
        <p className="dashboard-subtitle">{getMonthLabel(activeMonth)}</p>
      </div>

      <div className="header-actions">
        <label className="field-inline">
          <span className="sr-only">Select month</span>
          <input
            aria-label="Select month"
            type="month"
            value={activeMonth}
            onChange={(event) => onMonthChange(event.target.value)}
          />
        </label>
        <button
          type="button"
          className="ghost-btn"
          aria-label="Toggle light and dark theme"
          onClick={onToggleTheme}
        >
          {theme === "dark" ? "Light Mode" : "Dark Mode"}
        </button>
        <button type="button" className="primary-btn" onClick={onExport}>
          Export CSV
        </button>
      </div>
    </header>
  );
}
