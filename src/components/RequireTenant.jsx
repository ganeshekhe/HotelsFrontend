
import { Navigate, useLocation } from "react-router-dom";
import { useTenant } from "../context/TenantContext";
import { useSelector } from "react-redux";

export default function RequireTenant({ children }) {
  const { tenant } = useTenant();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const location = useLocation();

  /**
   * 🔐 If user not authenticated → let ProtectedRoute handle it
   */
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  /**
   * 🟡 During hydration:
   * Check localStorage to avoid false redirect
   */
  let hasStoredTenant = false;

  try {
    hasStoredTenant = !!JSON.parse(localStorage.getItem("tenant"))?._id;
  } catch {
    hasStoredTenant = false;
  }

  /**
   * ❌ No tenant selected
   */
  if (!tenant && !hasStoredTenant) {
    // Prevent redirect loop
    if (location.pathname !== "/select-tenant") {
      return <Navigate to="/select-tenant" replace />;
    }
  }

  // ✅ Tenant available
  return children;
}
