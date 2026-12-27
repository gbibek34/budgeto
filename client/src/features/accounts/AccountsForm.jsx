import { useState } from "react";

import FormField from "../../shared/components/FormField";
import FormActions from "../../shared/components/FormActions";
import { useAsyncAction } from "../../shared/hooks/useAsyncAction";
import { inputClass } from "../../shared/styles";
import { ACCOUNT_LIST, ACCOUNT_TYPES } from "../../shared/constants/accounts";

const toFormState = (account) => ({
  account_name: account?.account_name ?? "",
  account_type: account?.account_type ?? ACCOUNT_TYPES.CHECKING.value,
  balance: account?.balance != null ? String(Number(account.balance)) : "",
});

const toPayload = (form) => ({
  account_name: form.account_name.trim(),
  account_type: form.account_type,
  balance: form.balance === "" ? 0 : Number(form.balance),
});

// `account` is null when adding, or the account being edited.
const AccountsForm = ({ account, onSubmit, onDelete, onCancel }) => {
  const isEdit = !!account;
  const [form, setForm] = useState(() => toFormState(account));
  const { busy, error, setError, run } = useAsyncAction();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = toPayload(form);
    if (!payload.account_name) {
      setError("Account name is required");
      return;
    }
    if (Number.isNaN(payload.balance) || payload.balance < 0) {
      setError("Balance must be 0 or greater");
      return;
    }
    run(() => onSubmit(payload), "Failed to save account");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Name">
        <input
          name="account_name"
          value={form.account_name}
          onChange={handleChange}
          required
          placeholder="e.g. Main Checking, Emergency Fund"
          className={inputClass}
        />
      </FormField>

      <FormField label="Type">
        <select name="account_type" value={form.account_type} onChange={handleChange} className={inputClass}>
          {ACCOUNT_LIST.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Balance">
        <input
          name="balance"
          type="number"
          step="0.01"
          min="0"
          value={form.balance}
          onChange={handleChange}
          placeholder="0.00"
          className={inputClass}
        />
      </FormField>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <FormActions
        busy={busy}
        submitLabel={isEdit ? "Save Changes" : "Add Account"}
        onCancel={onCancel}
        onDelete={isEdit ? () => run(() => onDelete(account), "Failed to delete account") : undefined}
      />
    </form>
  );
};

export default AccountsForm;
