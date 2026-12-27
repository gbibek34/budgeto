import { useMemo, useState } from "react";

import FormField from "../../shared/components/FormField";
import FormActions from "../../shared/components/FormActions";
import { useAsyncAction } from "../../shared/hooks/useAsyncAction";
import { inputClass } from "../../shared/styles";
import { TRANSACTION_LIST, TRANSACTION_TYPES } from "../../shared/constants/transactions";
import { formatCurrency, toApiDate, toDateInputValue, todayDateInputValue } from "../../shared/utils/format";
import { ACCOUNT_FIELDS, usesCategory } from "./transactions.constants";

const toFormState = (transaction, typeId) => ({
  transaction_type_id: transaction?.transaction_type_id ?? typeId ?? TRANSACTION_TYPES.EXPENSE.id,
  source_account_id: transaction?.source_account_id ?? "",
  target_account_id: transaction?.target_account_id ?? "",
  category_id: transaction?.category_id ?? "",
  amount: transaction ? String(Number(transaction.amount)) : "",
  transaction_title: transaction?.transaction_title ?? "",
  transaction_description: transaction?.transaction_description ?? "",
  transaction_date: transaction ? toDateInputValue(transaction.transaction_date) : todayDateInputValue(),
});

const validate = (form) => {
  const typeId = Number(form.transaction_type_id);
  if (!(Number(form.amount) > 0)) return "Amount must be greater than 0";
  if (!form.transaction_date) return "Date is required";
  const missingAccount = ACCOUNT_FIELDS[typeId].find((field) => !form[field.name]);
  if (missingAccount) return `${missingAccount.label} is required`;
  if (typeId === TRANSACTION_TYPES.TRANSFER.id && form.source_account_id === form.target_account_id) {
    return "Choose two different accounts for a transfer";
  }
  return "";
};

// Only send the accounts / category the selected type actually uses.
const toPayload = (form) => {
  const typeId = Number(form.transaction_type_id);
  const usedAccounts = new Set(ACCOUNT_FIELDS[typeId].map((field) => field.name));
  const accountOrNull = (name) => (usedAccounts.has(name) ? form[name] : null);

  return {
    transaction_type_id: typeId,
    source_account_id: accountOrNull("source_account_id"),
    target_account_id: accountOrNull("target_account_id"),
    category_id: usesCategory(typeId) ? form.category_id || null : null,
    amount: Number(form.amount),
    transaction_title: form.transaction_title.trim() || null,
    transaction_description: form.transaction_description.trim() || null,
    transaction_date: toApiDate(form.transaction_date),
  };
};

// `transaction` is null when adding; `initialTypeId` preselects the type for new ones.
const TransactionForm = ({ transaction, initialTypeId, accounts, categories, onSubmit, onDelete, onCancel }) => {
  const isEdit = !!transaction;
  const [form, setForm] = useState(() => toFormState(transaction, initialTypeId));
  const { busy, error, setError, run } = useAsyncAction();

  const typeId = Number(form.transaction_type_id);
  const accountFields = ACCOUNT_FIELDS[typeId];

  // Same-type categories, labelled "Parent › Child" for sub-categories.
  const categoryOptions = useMemo(() => {
    const byId = new Map(categories.map((cat) => [cat.category_id, cat]));
    return categories
      .filter((cat) => cat.transaction_type_id === typeId)
      .map((cat) => {
        const parent = byId.get(cat.parent_category_id);
        return {
          id: cat.category_id,
          label: parent ? `${parent.category_name} › ${cat.category_name}` : cat.category_name,
        };
      })
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [categories, typeId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      // Categories are per type, so a type change clears the selection.
      ...(name === "transaction_type_id" && { category_id: "" }),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationError = validate(form);
    if (validationError) {
      setError(validationError);
      return;
    }
    run(() => onSubmit(toPayload(form)), "Failed to save transaction");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Type">
        <select name="transaction_type_id" value={form.transaction_type_id} onChange={handleChange} className={inputClass}>
          {TRANSACTION_LIST.map((type) => (
            <option key={type.id} value={type.id}>
              {type.label}
            </option>
          ))}
        </select>
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField label="Date">
          <input
            type="date"
            name="transaction_date"
            value={form.transaction_date}
            onChange={handleChange}
            required
            className={inputClass}
          />
        </FormField>
        <FormField label="Amount">
          <input
            type="number"
            name="amount"
            value={form.amount}
            onChange={handleChange}
            min="0.01"
            step="0.01"
            placeholder="0.00"
            required
            className={inputClass}
          />
        </FormField>
      </div>

      <div className={`grid grid-cols-1 gap-4 ${accountFields.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {accountFields.map((field) => (
          <FormField key={field.name} label={field.label}>
            <select name={field.name} value={form[field.name]} onChange={handleChange} required className={inputClass}>
              <option value="">Select account</option>
              {accounts.map((acc) => (
                <option key={acc.account_id} value={acc.account_id}>
                  {acc.account_name} ({formatCurrency(acc.balance)})
                </option>
              ))}
            </select>
          </FormField>
        ))}
      </div>

      {usesCategory(typeId) && (
        <FormField label="Category">
          <select name="category_id" value={form.category_id} onChange={handleChange} className={inputClass}>
            <option value="">None</option>
            {categoryOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </FormField>
      )}

      <FormField label="Title">
        <input
          name="transaction_title"
          value={form.transaction_title}
          onChange={handleChange}
          placeholder="e.g. Grocery run"
          className={inputClass}
        />
      </FormField>

      <FormField label="Description">
        <textarea
          name="transaction_description"
          value={form.transaction_description}
          onChange={handleChange}
          rows={2}
          placeholder="Optional"
          className={inputClass}
        />
      </FormField>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <FormActions
        busy={busy}
        submitLabel={isEdit ? "Save Changes" : "Add Transaction"}
        onCancel={onCancel}
        onDelete={isEdit ? () => run(() => onDelete(transaction), "Failed to delete transaction") : undefined}
      />
    </form>
  );
};

export default TransactionForm;
