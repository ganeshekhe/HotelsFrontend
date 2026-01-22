
import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  /**
   * 🟢 While app bootstraps:
   * Allow render ONLY if user is expected to be authenticated
   * (localStorage + redux both agree)
   */
  let hasValidStoredAuth = false;

  try {
    const stored = JSON.parse(localStorage.getItem("auth"));
    hasValidStoredAuth = !!(stored?.accessToken && stored?.user);
  } catch {
    hasValidStoredAuth = false;
  }

  // ❌ Not authenticated at all
  if (!isAuthenticated && !hasValidStoredAuth) {
    return <Navigate to="/login" replace />;
  }

  // 🟡 Hydration phase → allow render (short-lived)
  if (!isAuthenticated && hasValidStoredAuth) {
    return children;
  }

  // ❌ Authenticated but user missing (corrupted state)
  if (isAuthenticated && !user) {
    return <Navigate to="/login" replace />;
  }

  // ✅ Fully authenticated
  return children;
}
