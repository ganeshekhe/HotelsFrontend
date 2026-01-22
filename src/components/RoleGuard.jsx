
import { useSelector } from "react-redux";
import Unauthorized from "../pages/Unauthorized";

export default function RoleGuard({ roles = [], children }) {
  const { user, isAuthenticated } = useSelector((s) => s.auth);

  /**
   * 🟡 While auth is hydrating (refresh case)
   * Avoid flashing Unauthorized
   */
  if (!isAuthenticated && localStorage.getItem("auth")) {
    return children;
  }

  /**
   * ❌ No user → let ProtectedRoute handle redirect
   */
  if (!user) {
    return null;
  }

  /**
   * 🔥 SUPER_ADMIN OVERRIDE
   */
  if (user.role === "SUPER_ADMIN") {
    return children;
  }

  /**
   * 🔐 Role check
   */
  if (!roles.includes(user.role)) {
    return <Unauthorized />;
  }

  return children;
}
