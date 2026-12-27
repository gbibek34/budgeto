import { useMemo } from "react";

import DashLayout from "../../layouts/DashLayout";
import Modal from "../../shared/components/Modal";
import PageHeader from "../../shared/components/PageHeader";
import ErrorAlert from "../../shared/components/ErrorAlert";
import { useFetch } from "../../shared/hooks/useFetch";
import { useModal } from "../../shared/hooks/useModal";
import { useAsyncAction } from "../../shared/hooks/useAsyncAction";
import { TRANSACTION_LIST } from "../../shared/constants/transactions";

import { getAccounts } from "../accounts/accounts.api";
import { getCategories } from "../categories/categories.api";
import { getTransactions, createTransaction, updateTransaction, deleteTransaction } from "./transactions.api";
import { TYPE_STYLES } from "./transactions.constants";
import TransactionTable from "./TransactionTable";
import TransactionForm from "./TransactionForm";

const toNameMap = (items, idKey, nameKey) => new Map((items ?? []).map((item) => [item[idKey], item[nameKey]]));

const TransactionsPage = () => {
  const transactionsQuery = useFetch(getTransactions);
  const accountsQuery = useFetch(getAccounts);
  const categoriesQuery = useFetch(getCategories);

  const accountNames = useMemo(() => toNameMap(accountsQuery.data, "account_id", "account_name"), [accountsQuery.data]);
  const categoryNames = useMemo(
    () => toNameMap(categoriesQuery.data, "category_id", "category_name"),
    [categoriesQuery.data],
  );

  // modal.data: { transaction } when editing, { typeId } when adding.
  const modal = useModal();
  const rowDelete = useAsyncAction();

  const loading = transactionsQuery.loading || accountsQuery.loading || categoriesQuery.loading;
  const pageError = transactionsQuery.error || accountsQuery.error || categoriesQuery.error || rowDelete.error;

  // Transactions change account balances, so reload both.
  const refreshAfterChange = () => {
    transactionsQuery.refresh();
    accountsQuery.refresh();
  };

  const handleSave = async (payload) => {
    const editing = modal.data?.transaction;
    if (editing) {
      await updateTransaction(editing.transaction_id, payload);
    } else {
      await createTransaction(payload);
    }
    modal.close();
    refreshAfterChange();
  };

  // Throws on failure so callers can show the error where it makes sense.
  const confirmAndDelete = async (transaction) => {
    const confirmed = window.confirm(
      "Delete this transaction? Account balances will be adjusted. This cannot be undone.",
    );
    if (!confirmed) return;
    await deleteTransaction(transaction.transaction_id);
    modal.close();
    refreshAfterChange();
  };

  return (
    <DashLayout>
      <div className="p-6 space-y-6">
        <PageHeader title="Transactions" subtitle="View and manage your transactions">
          {TRANSACTION_LIST.map((type) => (
            <button
              key={type.id}
              onClick={() => modal.open({ typeId: type.id })}
              className={`text-white px-3 py-1 rounded ${TYPE_STYLES[type.id].button}`}
            >
              + {type.label}
            </button>
          ))}
        </PageHeader>

        <ErrorAlert message={pageError} />

        <TransactionTable
          transactions={transactionsQuery.data ?? []}
          accountNames={accountNames}
          categoryNames={categoryNames}
          loading={loading}
          onEdit={(transaction) => modal.open({ transaction })}
          onDelete={(transaction) => rowDelete.run(() => confirmAndDelete(transaction), "Failed to delete transaction")}
        />

        <Modal
          isOpen={modal.isOpen}
          onClose={modal.close}
          title={modal.data?.transaction ? "Edit Transaction" : "Add Transaction"}
          width="max-w-lg"
        >
          <TransactionForm
            transaction={modal.data?.transaction ?? null}
            initialTypeId={modal.data?.typeId}
            accounts={accountsQuery.data ?? []}
            categories={categoriesQuery.data ?? []}
            onSubmit={handleSave}
            onDelete={confirmAndDelete}
            onCancel={modal.close}
          />
        </Modal>
      </div>
    </DashLayout>
  );
};

export default TransactionsPage;
