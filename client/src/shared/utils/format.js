const currencyFormatter = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" });

export const formatCurrency = (value) => currencyFormatter.format(Number(value) || 0);

// Date-only values come from the API as UTC midnight, so format them in UTC to avoid showing the previous day.
export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString(undefined, { timeZone: "UTC" }) : "-";

// "YYYY-MM-DD" for <input type="date">.
export const toDateInputValue = (value) => (value ? String(value).slice(0, 10) : "");

// Today's local date as "YYYY-MM-DD".
export const todayDateInputValue = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

// The API (Prisma DateTime) expects a full ISO timestamp, not just "YYYY-MM-DD".
export const toApiDate = (dateInputValue) => `${dateInputValue}T00:00:00.000Z`;
