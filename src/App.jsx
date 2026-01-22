

import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import AppRouter from "./router/AppRouter";
import {
  setAccessToken,
  setUser,
  logout,
} from "./features/auth/authSlice";
import api from "./services/axios";
import { useTenant } from "./context/TenantContext";

function App() {
  const dispatch = useDispatch();
  const { clearTenant } = useTenant();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const stored = localStorage.getItem("auth");

        if (!stored) {
          setLoading(false);
          return;
        }

        let parsed;
        try {
          parsed = JSON.parse(stored);
        } catch {
          localStorage.removeItem("auth");
          clearTenant();
          setLoading(false);
          return;
        }

        const { accessToken } = parsed || {};

        /* =========================
           STEP 1: HYDRATE TOKEN
        ========================= */
        if (accessToken) {
          dispatch(setAccessToken(accessToken));
        }

        /* =========================
           STEP 2: VERIFY USER
           (refresh handled by axios interceptor)
        ========================= */
        try {
          const res = await api.get("/auth/me");
          dispatch(setUser(res.data));
        } catch {
          // interceptor will try refresh or force logout
        }

        setLoading(false);
      } catch (err) {
        console.error("Auth init error:", err);

        dispatch(logout());
        localStorage.removeItem("auth");
        clearTenant();

        // 🔥 SAFETY: clear axios auth header
        delete api.defaults.headers.common.Authorization;

        setLoading(false);
      }
    };

    initAuth();
  }, [dispatch, clearTenant]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 text-gray-700 dark:text-gray-200">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-100">
      <AppRouter />
    </div>
  );
}

export default App;
