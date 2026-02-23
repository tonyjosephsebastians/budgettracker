import { format, isValid, parse, parseISO } from "date-fns";
import { MonthKey } from "@/types/budget";

const MONTH_KEY_REGEX = /^\d{4}-\d{2}$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function getMonthKey(date: Date = new Date()): MonthKey {
  return format(date, "yyyy-MM");
}

export function ensureMonthKey(monthKey: string, fallbackDate: Date = new Date()): MonthKey {
  if (!MONTH_KEY_REGEX.test(monthKey)) {
    return getMonthKey(fallbackDate);
  }

  const parsed = parse(monthKey, "yyyy-MM", fallbackDate);
  return isValid(parsed) ? monthKey : getMonthKey(fallbackDate);
}

export function getMonthLabel(monthKey: MonthKey): string {
  const parsed = parse(monthKey, "yyyy-MM", new Date());
  return isValid(parsed) ? format(parsed, "MMMM yyyy") : monthKey;
}

export function getFirstDayOfMonth(monthKey: MonthKey): string {
  const parsed = parse(monthKey, "yyyy-MM", new Date());
  if (!isValid(parsed)) {
    return format(new Date(), "yyyy-MM-dd");
  }
  return format(parsed, "yyyy-MM-01");
}

export function isDateInMonth(dateValue: string, monthKey: MonthKey): boolean {
  if (!DATE_REGEX.test(dateValue)) {
    return false;
  }

  const parsed = parseISO(dateValue);
  return isValid(parsed) && format(parsed, "yyyy-MM") === monthKey;
}

export function getDefaultExpenseDate(monthKey: MonthKey): string {
  const today = new Date();
  const todayMonthKey = getMonthKey(today);
  if (todayMonthKey === monthKey) {
    return format(today, "yyyy-MM-dd");
  }
  return getFirstDayOfMonth(monthKey);
}
