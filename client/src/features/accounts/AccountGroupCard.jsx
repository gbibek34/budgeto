import { RowActions } from "../../shared/components/Table";
import { formatCurrency } from "../../shared/utils/format";

const AccountGroupCard = ({ type, accounts, total, loading, onEdit, onDelete }) => (
  <section className="flex-1 bg-white p-5 rounded shadow">
    <div className="flex justify-between items-baseline mb-3">
      <h2 className="text-lg font-bold">{type.label}</h2>
      <span className="text-sm font-medium text-gray-500">{loading ? "--" : formatCurrency(total)}</span>
    </div>

    {loading ? (
      <p className="text-sm text-gray-400 py-4 text-center">Loading...</p>
    ) : accounts.length === 0 ? (
      <p className="text-sm text-gray-400">No {type.label.toLowerCase()} accounts yet.</p>
    ) : (
      accounts.map((acc) => (
        <div key={acc.account_id} className="flex justify-between items-center gap-3 py-2 border-b last:border-b-0">
          <div className="flex flex-1 justify-between items-center gap-2">
            <span>{acc.account_name}</span>
            <span className="font-medium whitespace-nowrap">{formatCurrency(acc.balance)}</span>
          </div>
          <RowActions label={acc.account_name} onEdit={() => onEdit(acc)} onDelete={() => onDelete(acc)} />
        </div>
      ))
    )}
  </section>
);

export default AccountGroupCard;
