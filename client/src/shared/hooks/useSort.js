import { useMemo, useState } from "react";

const NO_ACCESSORS = {};

const compare = (a, b) => {
  if (typeof a === "string" && typeof b === "string") {
    return a.localeCompare(b, undefined, { sensitivity: "base" });
  }
  return (a > b) - (a < b);
};

// Sorts a list by a column and exposes helpers for clickable table headers.
// `accessors` optionally maps a column key to a function returning its sort value (e.g. Number(amount)).
export function useSort(items, initialKey, initialOrder = "asc", accessors = NO_ACCESSORS) {
  const [sort, setSort] = useState({ key: initialKey, order: initialOrder });

  const sorted = useMemo(() => {
    const direction = sort.order === "asc" ? 1 : -1;
    const getValue = accessors[sort.key] ?? ((item) => item[sort.key]);
    return [...items].sort((a, b) => direction * compare(getValue(a) ?? "", getValue(b) ?? ""));
  }, [items, sort, accessors]);

  const toggleSort = (key) =>
    setSort((prev) => ({
      key,
      order: prev.key === key && prev.order === "asc" ? "desc" : "asc",
    }));

  const sortIndicator = (key) => (sort.key === key ? (sort.order === "asc" ? "▲" : "▼") : "");

  return { sorted, toggleSort, sortIndicator };
}
