"use client";

import { FormEvent, useMemo, useState } from "react";
import clsx from "clsx";
import { centsToUsd, parseUsdToCents } from "@/lib/format";
import { ExpensePayload } from "@/lib/reducer";
import { getExpenseSchema } from "@/lib/validation";
import { Category, ExpenseItem } from "@/types/budget";

type SortOption = "date-desc" | "date-asc" | "amount-desc" | "amount-asc" | "name-asc";

interface ExpenseTableProps {
  activeMonth: string;
  expenses: ExpenseItem[];
  categories: Category[];
  onUpdateExpense: (id: string, payload: ExpensePayload) => void;
  onDeleteExpense: (id: string) => void;
}

interface EditDraft {
  name: string;
  amount: string;
  categoryId: string;
  date: string;
  note: string;
}

function sortExpenses(expenses: ExpenseItem[], sortOption: SortOption): ExpenseItem[] {
  const sorted = expenses.slice();

  sorted.sort((a, b) => {
    switch (sortOption) {
      case "date-asc":
        return a.date.localeCompare(b.date);
      case "date-desc":
        return b.date.localeCompare(a.date);
      case "amount-asc":
        return a.amountCents - b.amountCents;
      case "amount-desc":
        return b.amountCents - a.amountCents;
      case "name-asc":
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  return sorted;
}

export function ExpenseTable({
  activeMonth,
  expenses,
  categories,
  onUpdateExpense,
  onDeleteExpense,
}: ExpenseTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortOption, setSortOption] = useState<SortOption>("date-desc");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<EditDraft>({
    name: "",
    amount: "",
    categoryId: categories[0]?.id ?? "",
    date: "",
    note: "",
  });
  const [rowError, setRowError] = useState<string | null>(null);

  const categoryMap = useMemo(
    () => new Map(categories.map((category) => [category.id, category])),
    [categories],
  );

  const visibleExpenses = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const filtered = expenses.filter((expense) => {
      const nameMatches = expense.name.toLowerCase().includes(normalizedQuery);
      const categoryMatches = categoryFilter === "all" || expense.categoryId === categoryFilter;
      return nameMatches && categoryMatches;
    });

    return sortExpenses(filtered, sortOption);
  }, [categoryFilter, expenses, searchQuery, sortOption]);

  const startEdit = (expense: ExpenseItem) => {
    setEditingId(expense.id);
    setEditDraft({
      name: expense.name,
      amount: (expense.amountCents / 100).toFixed(2),
      categoryId: expense.categoryId,
      date: expense.date,
      note: expense.note ?? "",
    });
    setRowError(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setRowError(null);
  };

  const saveEdit = (event: FormEvent, id: string) => {
    event.preventDefault();
    const parsedAmount = parseUsdToCents(editDraft.amount);
    const validation = getExpenseSchema(activeMonth).safeParse({
      name: editDraft.name,
      amountCents: parsedAmount ?? -1,
      categoryId: editDraft.categoryId,
      date: editDraft.date,
      note: editDraft.note.trim() || undefined,
    });

    if (!validation.success) {
      setRowError(validation.error.issues[0]?.message ?? "Could not save this change.");
      return;
    }

    onUpdateExpense(id, validation.data);
    setEditingId(null);
    setRowError(null);
  };

  const requestDelete = (id: string) => {
    if (window.confirm("Delete this expense?")) {
      onDeleteExpense(id);
      if (editingId === id) {
        cancelEdit();
      }
    }
  };

  return (
    <section className="card" aria-labelledby="expense-list-title">
      <div className="card-header">
        <h2 id="expense-list-title" className="card-title">
          Expense List
        </h2>
        <p className="muted-text">Search, filter, sort, edit inline, and clean up entries quickly.</p>
      </div>

      <div className="expense-toolbar">
        <label className="field grow">
          <span className="label">Search</span>
          <input
            aria-label="Search expenses"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search by expense name"
          />
        </label>

        <label className="field">
          <span className="label">Category</span>
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value="all">All</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="label">Sort</span>
          <select
            aria-label="Sort expenses"
            value={sortOption}
            onChange={(event) => setSortOption(event.target.value as SortOption)}
          >
            <option value="date-desc">Newest date</option>
            <option value="date-asc">Oldest date</option>
            <option value="amount-desc">Highest amount</option>
            <option value="amount-asc">Lowest amount</option>
            <option value="name-asc">Name A-Z</option>
          </select>
        </label>
      </div>

      {rowError ? (
        <p role="alert" className="field-error">
          {rowError}
        </p>
      ) : null}

      {visibleExpenses.length === 0 ? (
        <div className="empty-state">
          <p>No expenses match your current filters.</p>
        </div>
      ) : (
        <div className="expense-table-wrap">
          <table className="expense-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleExpenses.map((expense, index) => {
                const category = categoryMap.get(expense.categoryId);
                const isEditing = editingId === expense.id;

                return (
                  <tr
                    key={expense.id}
                    className="expense-row"
                    style={{ animationDelay: `${index * 32}ms` }}
                  >
                    {isEditing ? (
                      <td colSpan={5}>
                        <form className="inline-edit-grid" onSubmit={(event) => saveEdit(event, expense.id)}>
                          <input
                            aria-label={`Edit name for ${expense.name}`}
                            type="text"
                            value={editDraft.name}
                            onChange={(event) =>
                              setEditDraft((prev) => ({ ...prev, name: event.target.value }))
                            }
                          />
                          <select
                            aria-label={`Edit category for ${expense.name}`}
                            value={editDraft.categoryId}
                            onChange={(event) =>
                              setEditDraft((prev) => ({ ...prev, categoryId: event.target.value }))
                            }
                          >
                            {categories.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.label}
                              </option>
                            ))}
                          </select>
                          <input
                            aria-label={`Edit date for ${expense.name}`}
                            type="date"
                            value={editDraft.date}
                            onChange={(event) =>
                              setEditDraft((prev) => ({ ...prev, date: event.target.value }))
                            }
                          />
                          <input
                            aria-label={`Edit amount for ${expense.name}`}
                            type="text"
                            inputMode="decimal"
                            value={editDraft.amount}
                            onChange={(event) =>
                              setEditDraft((prev) => ({ ...prev, amount: event.target.value }))
                            }
                          />
                          <input
                            aria-label={`Edit note for ${expense.name}`}
                            type="text"
                            value={editDraft.note}
                            onChange={(event) =>
                              setEditDraft((prev) => ({ ...prev, note: event.target.value }))
                            }
                            placeholder="Note"
                          />
                          <div className="row-actions">
                            <button type="submit" className="primary-btn small-btn">
                              Save
                            </button>
                            <button type="button" className="ghost-btn small-btn" onClick={cancelEdit}>
                              Cancel
                            </button>
                          </div>
                        </form>
                      </td>
                    ) : (
                      <>
                        <td>{expense.name}</td>
                        <td>
                          <span
                            className="category-chip"
                            style={{
                              backgroundColor: `${category?.color ?? "#64748b"}20`,
                              borderColor: `${category?.color ?? "#64748b"}55`,
                              color: category?.color ?? "var(--text-strong)",
                            }}
                          >
                            {category?.label ?? "Uncategorized"}
                          </span>
                        </td>
                        <td>{expense.date}</td>
                        <td className="amount-cell">{centsToUsd(expense.amountCents)}</td>
                        <td>
                          <div className="row-actions">
                            <button
                              type="button"
                              className="ghost-btn small-btn"
                              onClick={() => startEdit(expense)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className={clsx("danger-btn", "small-btn")}
                              onClick={() => requestDelete(expense.id)}
                              aria-label={`Delete ${expense.name}`}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
