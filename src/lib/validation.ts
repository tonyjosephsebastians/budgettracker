import { z } from "zod";
import { MAX_EXPENSE_NAME_LENGTH, MAX_NOTE_LENGTH } from "@/lib/constants";
import { isDateInMonth } from "@/lib/date";
import { MonthKey } from "@/types/budget";

export const budgetSchema = z.object({
  budgetCents: z.number().int().min(0, "Budget must be zero or higher."),
});

const expenseBaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required.")
    .max(MAX_EXPENSE_NAME_LENGTH, `Name must be ${MAX_EXPENSE_NAME_LENGTH} characters or fewer.`),
  amountCents: z.number().int().positive("Amount must be greater than zero."),
  categoryId: z.string().trim().min(1, "Category is required."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date is required."),
  note: z
    .string()
    .trim()
    .max(MAX_NOTE_LENGTH, `Note must be ${MAX_NOTE_LENGTH} characters or fewer.`)
    .optional(),
});

export function getExpenseSchema(activeMonth: MonthKey) {
  return expenseBaseSchema.superRefine((value, ctx) => {
    if (!isDateInMonth(value.date, activeMonth)) {
      ctx.addIssue({
        code: "custom",
        path: ["date"],
        message: "Expense date must be in the selected month.",
      });
    }
  });
}

export type ExpenseInput = z.infer<typeof expenseBaseSchema>;
