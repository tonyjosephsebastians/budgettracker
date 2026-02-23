"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { CATEGORY_COLOR_PALETTE } from "@/lib/constants";
import { getDefaultExpenseDate } from "@/lib/date";
import { parseUsdToCents } from "@/lib/format";
import { createId } from "@/lib/id";
import { ExpensePayload } from "@/lib/reducer";
import { getExpenseSchema } from "@/lib/validation";
import { Category } from "@/types/budget";

interface ExpenseFormProps {
  activeMonth: string;
  categories: Category[];
  onAddExpense: (payload: ExpensePayload) => void;
  onAddCategory: (category: Category) => boolean;
}

interface FormErrors {
  name?: string;
  amount?: string;
  categoryId?: string;
  date?: string;
  note?: string;
  customCategory?: string;
}

function colorFromLabel(label: string): string {
  const hash = [...label].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return CATEGORY_COLOR_PALETTE[Math.abs(hash) % CATEGORY_COLOR_PALETTE.length];
}

export function ExpenseForm({ activeMonth, categories, onAddExpense, onAddCategory }: ExpenseFormProps) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [date, setDate] = useState(getDefaultExpenseDate(activeMonth));
  const [note, setNote] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    setDate(getDefaultExpenseDate(activeMonth));
  }, [activeMonth]);

  useEffect(() => {
    if (!categories.some((category) => category.id === categoryId)) {
      setCategoryId(categories[0]?.id ?? "");
    }
  }, [categories, categoryId]);

  const categoryOptions = useMemo(() => categories, [categories]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsedAmount = parseUsdToCents(amount);
    const validation = getExpenseSchema(activeMonth).safeParse({
      name,
      amountCents: parsedAmount ?? -1,
      categoryId,
      date,
      note: note.trim() || undefined,
    });

    if (!validation.success) {
      const fieldErrors: FormErrors = {};
      for (const issue of validation.error.issues) {
        const field = issue.path[0];
        if (field === "amountCents") {
          fieldErrors.amount = issue.message;
        } else if (typeof field === "string") {
          fieldErrors[field as keyof FormErrors] = issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
    }

    onAddExpense(validation.data);
    setErrors({});
    setName("");
    setAmount("");
    setNote("");
  };

  const handleAddCategory = () => {
    const label = customCategory.trim();
    if (!label) {
      setErrors((prev) => ({ ...prev, customCategory: "Category label is required." }));
      return;
    }

    const category: Category = {
      id: `cat-${createId()}`,
      label,
      color: colorFromLabel(label),
      system: false,
    };

    const added = onAddCategory(category);
    if (!added) {
      setErrors((prev) => ({ ...prev, customCategory: "This category already exists." }));
      return;
    }

    setErrors((prev) => ({ ...prev, customCategory: undefined }));
    setCustomCategory("");
    setCategoryId(category.id);
  };

  return (
    <section className="card" aria-labelledby="expense-form-title">
      <div className="card-header">
        <h2 id="expense-form-title" className="card-title">
          Add Expense
        </h2>
        <p className="muted-text">Track daily spending with categories and notes.</p>
      </div>

      <form className="stack" onSubmit={handleSubmit}>
        <label className="field">
          <span className="label">Name</span>
          <input
            aria-label="Expense name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Taxi, coffee, groceries..."
          />
          {errors.name ? <span className="field-error">{errors.name}</span> : null}
        </label>

        <div className="form-grid">
          <label className="field">
            <span className="label">Amount (USD)</span>
            <input
              aria-label="Expense amount"
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0.00"
            />
            {errors.amount ? <span className="field-error">{errors.amount}</span> : null}
          </label>

          <label className="field">
            <span className="label">Date</span>
            <input
              aria-label="Expense date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
            {errors.date ? <span className="field-error">{errors.date}</span> : null}
          </label>
        </div>

        <label className="field">
          <span className="label">Category</span>
          <select
            aria-label="Expense category"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            {categoryOptions.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
          {errors.categoryId ? <span className="field-error">{errors.categoryId}</span> : null}
        </label>

        <div className="field-inline-group">
          <label className="field grow">
            <span className="label">Custom category</span>
            <input
              aria-label="Custom category"
              type="text"
              value={customCategory}
              onChange={(event) => setCustomCategory(event.target.value)}
              placeholder="e.g. Pet care"
            />
          </label>
          <button type="button" className="ghost-btn" onClick={handleAddCategory}>
            Add Category
          </button>
        </div>
        {errors.customCategory ? <p className="field-error">{errors.customCategory}</p> : null}

        <label className="field">
          <span className="label">Note (optional)</span>
          <textarea
            aria-label="Expense note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={2}
            placeholder="Short context for this expense..."
          />
          {errors.note ? <span className="field-error">{errors.note}</span> : null}
        </label>

        <button type="submit" className="primary-btn">
          Add Expense
        </button>
      </form>
    </section>
  );
}
