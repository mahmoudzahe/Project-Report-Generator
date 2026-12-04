import {
  HEX_COLOR_PATTERN,
  MAX_PROGRESS,
  MIN_BUDGET,
  MIN_PROGRESS,
} from "../constants";

export function validateRequiredText(value: string): true | string {
  return value.trim().length > 0 || "This field is required.";
}

export function validateDate(value: string): true | string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "Enter a valid date.";
  const date = new Date(`${value}T00:00:00Z`);
  return (
    (!Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value) ||
    "Enter a valid date."
  );
}

export function validatePeriodEnd(value: string, start: string): true | string {
  const result = validateDate(value);
  if (result !== true) return result;
  return (
    !start || value >= start || "End date must be on or after the start date."
  );
}

export function validateProgress(value: number | null): true | string {
  if (value === null || !Number.isFinite(value))
    return "Enter the completion percentage.";
  return (
    (value >= MIN_PROGRESS && value <= MAX_PROGRESS) ||
    "Enter a value from 0 to 100."
  );
}

export function validateBudget(value: number | null): true | string {
  if (value === null || !Number.isFinite(value)) return "Enter an amount.";
  return value >= MIN_BUDGET || "Amount must be zero or greater.";
}

export function validatePrimaryColor(value: string): true | string {
  return HEX_COLOR_PATTERN.test(value) || "Enter a valid six-digit hex color.";
}
