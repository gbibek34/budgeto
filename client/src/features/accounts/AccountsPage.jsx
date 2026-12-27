import DashLayout from "../../layouts/DashLayout";
import Modal from "../../shared/components/Modal";
import PageHeader from "../../shared/components/PageHeader";
import ErrorAlert from "../../shared/components/ErrorAlert";
import { useFetch } from "../../shared/hooks/useFetch";
import { useModal } from "../../shared/hooks/useModal";
import { useAsyncAction } from "../../shared/hooks/useAsyncAction";
import { ACCOUNT_LIST } from "../../shared/constants/accounts";
import { formatCurrency } from "../../shared/utils/format";

import { getAccounts, createAccount, updateAccount, deleteAccount } from "./accounts.api";
import AccountGroupCard from "./AccountGroupCard";
import AccountsForm from "./AccountsForm";

const sumBalances = (list) => list.reduce((sum, acc) => sum + Number(acc.balance || 0), 0);

const AccountsPage = () => {
  const { data, loading, error, refresh } = useFetch(getAccounts);
  const accounts = data ?? [];

  // modal.data: the account being edited, or null when adding.
  const modal = useModal();
  const rowDelete = useAsyncAction();

  const groups = ACCOUNT_LIST.map((type) => {
    const items = accounts.filter((acc) => acc.account_type === type.value);
    return { type, items, total: sumBalances(items) };
  });

  const netWorth = sumBalances(accounts);

  const handleSave = async (payload) => {
    if (modal.data) {
      await updateAccount(modal.data.account_id, payload);
    } else {
      await createAccount(payload);
    }
    modal.close();
    refresh();
  };

  // Throws on failure so callers can show the error where it makes sense.
  const confirmAndDelete = async (account) => {
    const confirmed = window.confirm(`Delete "${account.account_name}"? This cannot be undone.`);
    if (!confirmed) return;
    await deleteAccount(account.account_id);
    modal.close();
    refresh();
  };

  return (
    <DashLayout>
      <div className="p-6 space-y-6">
        <PageHeader title="Your Accounts" subtitle="Overview of all your financial accounts">
          <button onClick={() => modal.open()} className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">
            + Add Account
          </button>
        </PageHeader>

        <ErrorAlert message={error || rowDelete.error} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-4 rounded shadow">
          <div>
            <div className="text-sm text-gray-500">Net Worth</div>
            <div className="text-lg font-bold">{loading ? "--" : formatCurrency(netWorth)}</div>
          </div>
          {groups.map(({ type, total }) => (
            <div key={type.value}>
              <div className="text-sm text-gray-500">Total {type.label}</div>
              <div className="text-lg font-bold">{loading ? "--" : formatCurrency(total)}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-col xl:flex-row gap-6">
          {groups.map(({ type, items, total }) => (
            <AccountGroupCard
              key={type.value}
              type={type}
              accounts={items}
              total={total}
              loading={loading}
              onEdit={modal.open}
              onDelete={(account) => rowDelete.run(() => confirmAndDelete(account), "Failed to delete account")}
            />
          ))}
        </div>

        <Modal
          isOpen={modal.isOpen}
          onClose={modal.close}
          title={modal.data ? "Edit Account" : "Add Account"}
          width="max-w-lg"
        >
          <AccountsForm
            account={modal.data}
            onSubmit={handleSave}
            onDelete={confirmAndDelete}
            onCancel={modal.close}
          />
        </Modal>
      </div>
    </DashLayout>
  );
};

export default AccountsPage;
