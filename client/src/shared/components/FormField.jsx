// Label + control wrapper used by dashboard forms, with an optional helper text below.
const FormField = ({ label, hint, children, className = "" }) => (
  <label className={`block ${className}`}>
    <span className="block text-sm font-medium mb-1">{label}</span>
    {children}
    {hint && <span className="block text-xs text-gray-500 mt-1">{hint}</span>}
  </label>
);

export default FormField;
