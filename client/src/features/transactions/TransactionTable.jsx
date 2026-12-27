import { useSort } from "../../shared/hooks/useSort";
import { SortableTableHead, TableMessageRow, RowActions } from "../../shared/components/Table";
import { TRANSACTION_LIST } from "../../shared/constants/transactions";
import { formatCurrency, formatDate } from "../../shared/utils/format";
import { ACCOUNT_FIELDS, TYPE_STYLES } from "./transactions.constants";

const COLUMNS = [
  { key: "transaction_date", label: "Date", sortable: true, className: "whitespace-nowrap" },
  { key: "transaction_type_id", label: "Type", sortable: true },
  { key: "accounts", label: "Account(s)", className: "whitespace-nowrap" },
  { key: "category", label: "Category" },
  { key: "transaction_title", label: "Title", sortable: true, className: "w-full" },
  { key: "amount", label: "Amount", sortable: true, className: "text-right" },
  { key: "actions", label: "Actions", className: "text-right" },
];

// Amounts arrive as strings (Prisma Decimal), so sort them numerically.
const SORT_ACCESSORS = { amount: (tx) => Number(tx.amount) };

const typeLabel = (id) => TRANSACTION_LIST.find((type) => type.id === id)?.label ?? "-";

// accountNames / categoryNames: Map of id -> display name.
const TransactionTable = ({ transactions, accountNames, categoryNames, loading, onEdit, onDelete }) => {
  const { sorted, toggleSort, sortIndicator } = useSort(transactions, "transaction_date", "desc", SORT_ACCESSORS);

  const accountsLabel = (tx) =>
    (ACCOUNT_FIELDS[tx.transaction_type_id] ?? []).map((field) => accountNames.get(tx[field.name]) ?? "-").join(" → ");

  const renderBody = () => {
    if (loading) return <TableMessageRow colSpan={COLUMNS.length}>Loading...</TableMessageRow>;
    if (sorted.length === 0) return <TableMessageRow colSpan={COLUMNS.length}>No transactions found.</TableMessageRow>;

    return sorted.map((tx) => {
      const style = TYPE_STYLES[tx.transaction_type_id] ?? {};
      const title = tx.transaction_title || tx.transaction_description || "-";
      return (
        <tr key={tx.transaction_id} className="border-t">
          <td className="py-2 px-3 whitespace-nowrap">{formatDate(tx.transaction_date)}</td>
          <td className="py-2 px-3">
            <span className={`inline-block px-2 py-1 rounded text-xs ${style.badge ?? ""}`}>
              {typeLabel(tx.transaction_type_id)}
            </span>
          </td>
          <td className="py-2 px-3 whitespace-nowrap">{accountsLabel(tx)}</td>
          <td className="py-2 px-3">{categoryNames.get(tx.category_id) ?? "-"}</td>
          <td className="py-2 px-3">
            <div>{title}</div>
            {tx.transaction_title && tx.transaction_description && (
              <div className="text-xs text-gray-500">{tx.transaction_description}</div>
            )}
          </td>
          <td className={`py-2 px-3 text-right font-semibold whitespace-nowrap ${style.amount ?? ""}`}>
            {style.sign}
            {formatCurrency(tx.amount)}
          </td>
          <td className="py-2 px-3">
            <RowActions label={`transaction ${title}`} onEdit={() => onEdit(tx)} onDelete={() => onDelete(tx)} />
          </td>
        </tr>
      );
    });
  };

  return (
    <div className="bg-white rounded shadow overflow-x-auto">
      <table className="min-w-full">
        <SortableTableHead columns={COLUMNS} onSort={toggleSort} sortIndicator={sortIndicator} />
        <tbody>{renderBody()}</tbody>
      </table>
    </div>
  );
};

export default TransactionTable;
