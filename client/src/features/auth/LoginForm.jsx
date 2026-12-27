import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { useAuth } from "./AuthContext";
import { loginUser } from "./auth.api";
import { getErrorMessage } from "../../shared/api/getErrorMessage";

const inputClass =
  "w-full px-4 py-2 border border-green-200 rounded-md focus:outline-none focus:ring-2 focus:ring-green-400 bg-green-50";

const LoginForm = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters long");
      return;
    }

    setLoading(true);
    try {
      const { token, user } = await loginUser(form);
      login(token, user);
      navigate("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err, "Login failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-10 flex flex-col items-center">
      <h2 className="text-3xl font-bold text-green-700 mb-2 text-center">Welcome Back!</h2>
      <p className="text-green-800 mb-6 text-center">
        Log in to access your dashboard and manage your budget efficiently.
      </p>
      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        <div>
          <label className="block text-green-800 font-medium mb-1">Username</label>
          <input type="text" name="username" value={form.username} onChange={handleChange} required className={inputClass} />
        </div>
        <div>
          <label className="block text-green-800 font-medium mb-1">Password</label>
          <input type="password" name="password" value={form.password} onChange={handleChange} required className={inputClass} />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 mt-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold rounded-md transition-colors duration-200 shadow"
        >
          {loading ? "Logging in..." : "Log In"}
        </button>
        {error && <div className="text-red-600 text-center mt-2">{error}</div>}
      </form>
      <div className="mt-8 w-full flex flex-col items-center">
        <div className="w-full h-px bg-green-100 mb-4"></div>
        <p className="text-green-700">
          Don't have an account?{" "}
          <Link to="/register" className="text-emerald-500 font-semibold hover:text-emerald-700 hover:underline">Sign Up</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginForm;

