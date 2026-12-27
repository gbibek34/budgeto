import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { useAuth } from "./AuthContext";
import { registerUser } from "./auth.api";
import { getErrorMessage } from "../../shared/api/getErrorMessage";

const inputClass =
  "w-full px-3 py-1.5 border border-green-200 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400";

const initialForm = {
  email: "",
  username: "",
  password: "",
  cpassword: "",
  first_name: "",
  last_name: "",
  phone_number: "",
};

const Field = ({
  label,
  name,
  type = "text",
  form,
  onChange,
  required = true,
  className = "",
}) => (
  <div className={className}>
    <label className="block text-green-800 font-medium mb-1">{label}</label>
    <input
      type={type}
      name={name}
      value={form[name]}
      onChange={onChange}
      required={required}
      className={inputClass}
    />
  </div>
);

const validate = (form) => {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
    return "Invalid email format";
  if (form.password.length < 8)
    return "Password must be at least 8 characters long";
  if (form.password !== form.cpassword) return "Passwords do not match";
  if (!form.first_name.trim() || !form.last_name.trim())
    return "First name and last name are required";
  return "";
};

const RegisterForm = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const validationError = validate(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const { token, user } = await registerUser(form);
      login(token, user);
      navigate("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err, "Registration failed"));
    } finally {
      setLoading(false);
    }
  };

  const fieldProps = { form, onChange: handleChange };

  return (
    <div className="w-full max-w-xl bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-green-700 mb-4 text-center">
        Create Your Account
      </h2>
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3"
      >
        <Field label="Email" name="email" type="email" {...fieldProps} />
        <Field label="Username" name="username" {...fieldProps} />
        <Field
          label="Password"
          name="password"
          type="password"
          {...fieldProps}
        />
        <Field
          label="Confirm Password"
          name="cpassword"
          type="password"
          {...fieldProps}
        />
        <Field label="First Name" name="first_name" {...fieldProps} />
        <Field label="Last Name" name="last_name" {...fieldProps} />
        <Field
          label="Phone Number"
          name="phone_number"
          required={false}
          className="sm:col-span-2"
          {...fieldProps}
        />
        <button
          type="submit"
          disabled={loading}
          className="sm:col-span-2 w-full py-2 mt-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold rounded-md transition-colors duration-200 shadow cursor-pointer"
        >
          {loading ? "Registering..." : "Register"}
        </button>
        {error && (
          <div className="sm:col-span-2 text-red-600 text-center">{error}</div>
        )}
      </form>
      <div className="mt-4 flex flex-col items-center">
        <div className="w-full h-px bg-green-100 mb-3"></div>
        <p className="text-green-700">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-emerald-500 font-semibold hover:text-emerald-700 hover:underline"
          >
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterForm;
