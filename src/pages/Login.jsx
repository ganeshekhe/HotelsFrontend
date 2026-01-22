
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import api from "../services/axios";
import {
  setAccessToken,
  setUser,
} from "../features/auth/authSlice";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /* =========================
     SUBMIT LOGIN
  ========================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError("Email and password are required");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await api.post("/auth/login", {
        email: email.trim(),
        password,
      });

      const { accessToken, user } = res.data;

      /* =========================
         SAVE REDUX STATE
      ========================= */
      dispatch(setAccessToken(accessToken));
      dispatch(setUser(user));

      /* =========================
         SAVE LOCAL STORAGE
      ========================= */
      localStorage.setItem(
        "auth",
        JSON.stringify({
          accessToken,
          user,
        })
      );

      /* =========================
         TENANT HANDLING (IMPORTANT)
      ========================= */
      if (user?.tenantId) {
        localStorage.setItem(
          "tenant",
          JSON.stringify({
            _id: user.tenantId,
            name: user.tenantName || "Tenant Dashboard",
          })
        );
      } else {
        localStorage.removeItem("tenant");
      }

      /* =========================
         ROLE BASED REDIRECT
      ========================= */
      if (user.role === "SUPER_ADMIN") {
        navigate("/tenants");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Invalid email or password"
      );
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     UI
  ========================= */
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md"
      >
        <h2 className="text-2xl font-bold mb-6 text-center text-slate-800">
          Login
        </h2>

        {error && (
          <p className="mb-4 text-red-600 text-sm text-center">
            {error}
          </p>
        )}

        <input
          type="email"
          placeholder="Email"
          className="w-full border border-gray-300 p-2 mb-4 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
          required
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full border border-gray-300 p-2 mb-6 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
          required
        />

        <button
          type="submit"
          disabled={loading}
          className={`w-full p-2 rounded text-white font-medium transition ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}
