import { Fragment, useMemo } from "react";

import { useSort } from "../../shared/hooks/useSort";
import { SortableTableHead, TableMessageRow, RowActions } from "../../shared/components/Table";
import { TITLE_COLORS } from "./categories.constants";
import { buildCategoryTree } from "./categories.utils";

const COLUMNS = [
  { key: "category_name", label: "Name", sortable: true, className: "w-full" },
  { key: "is_fixed", label: "Fixed/Variable", sortable: true, className: "text-right whitespace-nowrap" },
  { key: "actions", label: "Actions", className: "text-right" },
];

const FixedBadge = ({ isFixed }) => (
  <span
    className={`inline-block px-2 py-1 rounded text-xs ${
      isFixed ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
    }`}
  >
    {isFixed ? "Fixed" : "Variable"}
  </span>
);

const CategoryRows = ({ nodes, level = 0, onEdit, onDelete }) =>
  nodes.map((cat) => (
    <Fragment key={cat.category_id}>
      <tr className={level === 0 ? "bg-gray-50" : ""}>
        <td className="py-2 px-3" style={{ paddingLeft: `${1 + level * 2}rem` }}>
          {cat.category_name}
        </td>
        <td className="py-2 px-3 text-right">
          <FixedBadge isFixed={cat.is_fixed} />
        </td>
        <td className="py-2 px-3">
          <RowActions label={cat.category_name} onEdit={() => onEdit(cat)} onDelete={() => onDelete(cat)} />
        </td>
      </tr>
      {cat.children.length > 0 && (
        <CategoryRows nodes={cat.children} level={level + 1} onEdit={onEdit} onDelete={onDelete} />
      )}
    </Fragment>
  ));

const CategoryTable = ({ type, categories, loading, onEdit, onDelete }) => {
  const { sorted, toggleSort, sortIndicator } = useSort(categories, "category_name");
  const tree = useMemo(() => buildCategoryTree(sorted), [sorted]);

  const renderBody = () => {
    if (loading) return <TableMessageRow colSpan={COLUMNS.length}>Loading...</TableMessageRow>;
    if (tree.length === 0) {
      return <TableMessageRow colSpan={COLUMNS.length}>No {type.label.toLowerCase()} categories found.</TableMessageRow>;
    }
    return <CategoryRows nodes={tree} onEdit={onEdit} onDelete={onDelete} />;
  };

  return (
    <section>
      <h2 className={`text-lg font-bold mb-2 ${TITLE_COLORS[type.id] ?? ""}`}>{type.label} Categories</h2>
      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="min-w-full">
          <SortableTableHead columns={COLUMNS} onSort={toggleSort} sortIndicator={sortIndicator} />
          <tbody>{renderBody()}</tbody>
        </table>
      </div>
    </section>
  );
};

export default CategoryTable;
