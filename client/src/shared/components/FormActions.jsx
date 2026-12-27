// Cancel / submit buttons for modal forms, plus Delete when `onDelete` is given.
const FormActions = ({ busy, submitLabel, onCancel, onDelete }) => (
  <div className="flex justify-between items-center pt-2">
    <div className="flex gap-2">
      <button
        type="button"
        onClick={onCancel}
        disabled={busy}
        className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={busy}
        className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-400"
      >
        {busy ? "Saving..." : submitLabel}
      </button>
    </div>
    {onDelete && (
      <button
        type="button"
        onClick={onDelete}
        disabled={busy}
        className="px-3 py-2 rounded bg-red-500 text-white hover:bg-red-600"
      >
        Delete
      </button>
    )}
  </div>
);

export default FormActions;
