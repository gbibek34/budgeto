// Table header where columns marked `sortable` toggle sorting on click.
// columns: [{ key, label, sortable?, className? }]
export const SortableTableHead = ({ columns, onSort, sortIndicator }) => (
  <thead>
    <tr className="bg-gray-100 text-left">
      {columns.map((col) => (
        <th
          key={col.key}
          onClick={col.sortable ? () => onSort(col.key) : undefined}
          className={`py-2 px-3 ${col.sortable ? "cursor-pointer select-none" : ""} ${col.className ?? ""}`}
        >
          {col.label} {col.sortable && sortIndicator(col.key)}
        </th>
      ))}
    </tr>
  </thead>
);

// Full-width row for "Loading..." / "Nothing here" messages.
export const TableMessageRow = ({ colSpan, children }) => (
  <tr>
    <td colSpan={colSpan} className="py-6 text-center text-gray-400">
      {children}
    </td>
  </tr>
);

const actionButtonClass = "px-2 py-1 rounded bg-gray-100 hover:bg-gray-200";

// Edit / delete buttons for a table row.
export const RowActions = ({ label, onEdit, onDelete }) => (
  <div className="flex justify-end gap-2">
    <button type="button" onClick={onEdit} className={actionButtonClass} aria-label={`Edit ${label}`}>
      ✏️
    </button>
    <button type="button" onClick={onDelete} className={actionButtonClass} aria-label={`Delete ${label}`}>
      🗑️
    </button>
  </div>
);
