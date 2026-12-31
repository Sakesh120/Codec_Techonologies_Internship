import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ShoppingBag, Mail, Lock } from "lucide-react";
import api from "../services/api";

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", formData);

      const { token, user } = response.data;

      login(user, token);

      navigate("/shop");
    } catch (error) {
      setError(
        error.response?.data?.message || "Login failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-5 py-12">
      <div className="bg-white w-full max-w-md p-8 rounded-2xl border shadow-sm">
        <div className="text-center mb-8">
          <div className="bg-blue-50 w-14 h-14 rounded-xl flex items-center justify-center mx-auto">
            <ShoppingBag size={28} className="text-blue-600" />
          </div>

          <h1 className="text-2xl font-bold mt-5">Welcome Back</h1>

          <p className="text-gray-500 text-sm mt-2">
            Login to continue shopping.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-sm font-medium">Email Address</label>

            <div className="flex items-center border rounded-lg px-3 mt-2">
              <Mail size={18} className="text-gray-400" />

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                className="w-full p-3 outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Password</label>

            <div className="flex items-center border rounded-lg px-3 mt-2">
              <Lock size={18} className="text-gray-400" />

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                className="w-full p-3 outline-none text-sm"
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-7">
          Don't have an account?{" "}
          <Link to="/register" className="text-blue-600 font-semibold">
            Create Account
          </Link>
        </p>

        <Link
          to="/"
          className="block text-center text-sm text-gray-500 mt-5 hover:text-blue-600"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default LoginPage;
