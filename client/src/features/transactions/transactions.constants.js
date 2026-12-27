import { TRANSACTION_TYPES } from "../../shared/constants/transactions";

const { INCOME, EXPENSE, TRANSFER } = TRANSACTION_TYPES;

// Which account fields each transaction type uses. Drives the form fields, validation and the table column.
export const ACCOUNT_FIELDS = {
  [INCOME.id]: [{ name: "target_account_id", label: "To Account" }],
  [EXPENSE.id]: [{ name: "source_account_id", label: "From Account" }],
  [TRANSFER.id]: [
    { name: "source_account_id", label: "From Account" },
    { name: "target_account_id", label: "To Account" },
  ],
};

// Per-type styles. Full class names so Tailwind picks them up.
export const TYPE_STYLES = {
  [INCOME.id]: { badge: "bg-green-100 text-green-700", button: "bg-green-600 hover:bg-green-700", amount: "text-green-700", sign: "+" },
  [EXPENSE.id]: { badge: "bg-red-100 text-red-700", button: "bg-red-600 hover:bg-red-700", amount: "text-red-700", sign: "-" },
  [TRANSFER.id]: { badge: "bg-blue-100 text-blue-700", button: "bg-blue-600 hover:bg-blue-700", amount: "text-gray-800", sign: "" },
};

// Transfers move money between accounts, so they don't take a category.
export const usesCategory = (typeId) => typeId !== TRANSFER.id;
