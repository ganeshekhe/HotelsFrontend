
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";
import api from "../services/axios";
import { useTenant } from "../context/TenantContext";
import { useNavigate } from "react-router-dom";

export default function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { clearTenant } = useTenant();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = async () => {
    try {
      // 🔐 Backend logout (clears refresh token + audit log)
      await api.post("/auth/logout");
    } catch (err) {
      // ignore api failure, force logout anyway
      console.warn("Logout API failed:", err?.message);
    } finally {
      // 🧹 Clear frontend state
      dispatch(logout());
      clearTenant();
      localStorage.removeItem("tenant");

      navigate("/login", { replace: true });
    }
  };

  if (!user) return null;

  return (
    <header className="h-14 bg-white dark:bg-slate-900 shadow flex items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800">
      {/* LEFT */}
      <div className="flex flex-col leading-tight">
        <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">
          Welcome, {user.name}
        </span>
        <span className="text-xs text-slate-500 capitalize">
          {user.role.toLowerCase().split("_").join(" ")}
        </span>
      </div>

      {/* RIGHT */}
      <button
        onClick={handleLogout}
        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded text-sm transition"
      >
        Logout
      </button>
    </header>
  );
}
