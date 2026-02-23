import { BudgetPeriod, Category } from "@/types/budget";
import { centsToNumber } from "@/lib/format";

const HEADER = ["date", "name", "category", "amount_usd", "note"] as const;

function escapeCsvCell(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function buildExpensesCsv(period: BudgetPeriod, categories: Category[]): string {
  const categoryMap = new Map(categories.map((category) => [category.id, category.label]));
  const rows = period.expenses
    .slice()
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map((expense) => {
      const cells = [
        expense.date,
        expense.name,
        categoryMap.get(expense.categoryId) ?? "Uncategorized",
        centsToNumber(expense.amountCents).toFixed(2),
        expense.note ?? "",
      ];
      return cells.map((cell) => escapeCsvCell(cell)).join(",");
    });

  return [HEADER.join(","), ...rows].join("\n");
}

export function downloadCsv(csvContent: string, fileName: string): void {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportMonthCsv(period: BudgetPeriod, categories: Category[]) {
  const csv = buildExpensesCsv(period, categories);
  downloadCsv(csv, `expenses-${period.monthKey}.csv`);
}
