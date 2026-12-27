import DashLayout from "../../layouts/DashLayout";
import Modal from "../../shared/components/Modal";
import PageHeader from "../../shared/components/PageHeader";
import ErrorAlert from "../../shared/components/ErrorAlert";
import { useFetch } from "../../shared/hooks/useFetch";
import { useModal } from "../../shared/hooks/useModal";
import { useAsyncAction } from "../../shared/hooks/useAsyncAction";

import { getCategories, createCategory, updateCategory, deleteCategory } from "./categories.api";
import { CATEGORY_TYPES } from "./categories.constants";
import CategoryTable from "./CategoryTable";
import CategoryForm from "./CategoryForm";

const CategoriesPage = () => {
  const { data, loading, error, refresh } = useFetch(getCategories);
  const categories = data ?? [];

  // modal.data: the category being edited, or null when adding.
  const modal = useModal();
  const rowDelete = useAsyncAction();

  const handleSave = async (payload) => {
    if (modal.data) {
      await updateCategory(modal.data.category_id, payload);
    } else {
      await createCategory(payload);
    }
    modal.close();
    refresh();
  };

  // Throws on failure so callers can show the error where it makes sense.
  const confirmAndDelete = async (category) => {
    const confirmed = window.confirm(
      `Delete "${category.category_name}"? Its sub-categories will also be deleted. This cannot be undone.`,
    );
    if (!confirmed) return;
    await deleteCategory(category.category_id);
    modal.close();
    refresh();
  };

  return (
    <DashLayout>
      <div className="p-6 space-y-8">
        <PageHeader title="Categories" subtitle="Manage your income and expense categories">
          <button onClick={() => modal.open()} className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">
            + Add Category
          </button>
        </PageHeader>

        <ErrorAlert message={error || rowDelete.error} />

        {CATEGORY_TYPES.map((type) => (
          <CategoryTable
            key={type.id}
            type={type}
            categories={categories.filter((cat) => cat.transaction_type_id === type.id)}
            loading={loading}
            onEdit={modal.open}
            onDelete={(category) => rowDelete.run(() => confirmAndDelete(category), "Failed to delete category")}
          />
        ))}

        <Modal
          isOpen={modal.isOpen}
          onClose={modal.close}
          title={modal.data ? "Edit Category" : "Add Category"}
          width="max-w-lg"
        >
          <CategoryForm
            category={modal.data}
            categories={categories}
            onSubmit={handleSave}
            onDelete={confirmAndDelete}
            onCancel={modal.close}
          />
        </Modal>
      </div>
    </DashLayout>
  );
};

export default CategoriesPage;
