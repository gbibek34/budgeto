import { useMemo, useState } from "react";

import FormField from "../../shared/components/FormField";
import FormActions from "../../shared/components/FormActions";
import { useAsyncAction } from "../../shared/hooks/useAsyncAction";
import { inputClass, lockedInputClass } from "../../shared/styles";
import { TRANSACTION_TYPES } from "../../shared/constants/transactions";
import { CATEGORY_TYPES } from "./categories.constants";
import { getSubtreeIds } from "./categories.utils";

const toFormState = (category) => ({
  transaction_type_id: category?.transaction_type_id ?? TRANSACTION_TYPES.EXPENSE.id,
  category_name: category?.category_name ?? "",
  is_fixed: !!category?.is_fixed,
  parent_category_id: category?.parent_category_id ?? "",
});

const toPayload = (form) => ({
  transaction_type_id: Number(form.transaction_type_id),
  category_name: form.category_name.trim(),
  is_fixed: form.is_fixed,
  parent_category_id: form.parent_category_id || null,
});

// `category` is null when adding, or the category being edited.
const CategoryForm = ({ category, categories, onSubmit, onDelete, onCancel }) => {
  const isEdit = !!category;
  const [form, setForm] = useState(() => toFormState(category));
  const { busy, error, setError, run } = useAsyncAction();

  // Parents must be the same type and can't be the category itself or its descendants.
  const parentOptions = useMemo(() => {
    const excluded = isEdit ? getSubtreeIds(categories, category.category_id) : new Set();
    const typeId = Number(form.transaction_type_id);
    return categories.filter((cat) => cat.transaction_type_id === typeId && !excluded.has(cat.category_id));
  }, [categories, category, isEdit, form.transaction_type_id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      // Changing type invalidates the selected parent.
      ...(name === "transaction_type_id" && { parent_category_id: "" }),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = toPayload(form);
    if (!payload.category_name) {
      setError("Category name is required");
      return;
    }
    run(() => onSubmit(payload), "Failed to save category");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField
        label="Type"
        hint={isEdit && "Type can't be changed after creation. To use a different type, delete this category and create a new one."}
      >
        <select
          name="transaction_type_id"
          value={form.transaction_type_id}
          onChange={handleChange}
          disabled={isEdit}
          className={lockedInputClass}
        >
          {CATEGORY_TYPES.map((type) => (
            <option key={type.id} value={type.id}>
              {type.label}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Name">
        <input
          name="category_name"
          value={form.category_name}
          onChange={handleChange}
          required
          placeholder="e.g. Food, Rent, Salary"
          className={inputClass}
        />
      </FormField>

      <label className="inline-flex items-center gap-2">
        <input type="checkbox" name="is_fixed" checked={form.is_fixed} onChange={handleChange} />
        Fixed (recurring)
      </label>

      <FormField label="Parent Category">
        <select name="parent_category_id" value={form.parent_category_id} onChange={handleChange} className={inputClass}>
          <option value="">None</option>
          {parentOptions.map((cat) => (
            <option key={cat.category_id} value={cat.category_id}>
              {cat.category_name}
            </option>
          ))}
        </select>
      </FormField>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <FormActions
        busy={busy}
        submitLabel={isEdit ? "Save Changes" : "Add Category"}
        onCancel={onCancel}
        onDelete={isEdit ? () => run(() => onDelete(category), "Failed to delete category") : undefined}
      />
    </form>
  );
};

export default CategoryForm;
