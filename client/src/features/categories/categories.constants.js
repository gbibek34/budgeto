import { TRANSACTION_TYPES } from "../../shared/constants/transactions";

// Categories only exist for income and expense (transfers don't use one).
export const CATEGORY_TYPES = [TRANSACTION_TYPES.INCOME, TRANSACTION_TYPES.EXPENSE];

// Full class names so Tailwind picks them up.
export const TITLE_COLORS = {
  [TRANSACTION_TYPES.INCOME.id]: "text-green-700",
  [TRANSACTION_TYPES.EXPENSE.id]: "text-red-700",
};
