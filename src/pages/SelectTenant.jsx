
import { useEffect, useState } from "react";
import { useTenant } from "../context/TenantContext";
import api from "../services/axios"; // ✅ FIXED IMPORT
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

export default function SelectTenant() {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const { tenant, selectTenant } = useTenant();
  const { user, isAuthenticated } = useSelector((s) => s.auth);
  const navigate = useNavigate();

  useEffect(() => {
    // 🔐 Not authenticated → login
    if (!isAuthenticated) {
      navigate("/login", { replace: true });
      return;
    }

    // 🔐 Non SUPER_ADMIN → no tenant selection needed
    if (user?.role !== "SUPER_ADMIN") {
      navigate("/dashboard", { replace: true });
      return;
    }

    // 🟡 Tenant already selected
    if (tenant) {
      navigate("/dashboard", { replace: true });
      return;
    }

    const fetchTenants = async () => {
      try {
        const res = await api.get("/tenants");
        setTenants(res.data || []);
      } catch (err) {
        console.error("Failed to load tenants:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTenants();
  }, [user, isAuthenticated, tenant, navigate]);

  const handleSelect = (t) => {
    selectTenant(t);
    navigate("/dashboard", { replace: true });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading tenants...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-6 rounded-xl shadow-md w-full max-w-md">
        <h2 className="text-lg font-semibold mb-4 text-center">
          Select Tenant
        </h2>

        {tenants.length === 0 ? (
          <p className="text-center text-gray-500">
            No tenants available
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {tenants.map((t) => (
              <button
                key={t._id}
                onClick={() => handleSelect(t)}
                className="p-4 border rounded-lg text-left hover:bg-gray-100 transition"
              >
                <p className="font-medium">{t.name}</p>
                {t.address && (
                  <p className="text-xs text-gray-500">
                    {t.address}
                  </p>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
