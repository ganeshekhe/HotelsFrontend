
import { Routes, Route, Navigate } from "react-router-dom";

// Pages
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import MenuCategoryPage from "../pages/MenuCategoryPage";
import MenuItemPage from "../pages/MenuItemPage";
import TablePage from "../pages/TablePage";
import OrderPage from "../pages/OrderPage";
import BillingPage from "../pages/BillingPage";
import KitchenPage from "../pages/KitchenPage";
import ReportPage from "../pages/ReportPage";

// Inventory
import MaterialPage from "../pages/MaterialPage";
import InventoryPage from "../pages/InventoryPage";
import RecipePage from "../pages/RecipePage";
import MaterialWastePage from "../pages/inventory/MaterialWastePage";

// ERP
import WorkersPage from "../pages/erp/WorkersPage";
import AttendancePage from "../pages/erp/AttendancePage";
import PayrollPage from "../pages/erp/PayrollPage";
import UserCreatePage from "../pages/erp/UserCreatePage";

// Tenant
import TenantPage from "../pages/tenant/TenantPage";
import TenantProfile from "../pages/manager/TenantProfile";

// Guards
import ProtectedRoute from "../components/ProtectedRoute";
import RoleGuard from "../components/RoleGuard";

export default function AppRouter() {
  const isAuthenticated = !!localStorage.getItem("auth");

  return (
    <Routes>
      {/* ROOT */}
      <Route
        path="/"
        element={
          <Navigate
            to={isAuthenticated ? "/dashboard" : "/login"}
            replace
          />
        }
      />

      {/* PUBLIC */}
      <Route path="/login" element={<Login />} />

      {/* DASHBOARD */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <RoleGuard
              roles={[
                "SUPER_ADMIN",
                "HOTEL_MANAGER",
                "RESTAURANT_MANAGER",
                "RECEPTIONIST",
                "CASHIER",
                "KITCHEN",
                "HOUSEKEEPING",
                "STORE_MANAGER",
                "ACCOUNTANT",
              ]}
            >
              <Dashboard />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* TENANT MANAGEMENT */}
      <Route
        path="/tenants"
        element={
          <ProtectedRoute>
            <RoleGuard roles={["SUPER_ADMIN"]}>
              <TenantPage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* TENANT PROFILE */}
      <Route
        path="/manager/tenant-profile"
        element={
          <ProtectedRoute>
            <RoleGuard
              roles={[
                "SUPER_ADMIN",
                "HOTEL_MANAGER",
                "RESTAURANT_MANAGER",
              ]}
            >
              <TenantProfile />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* USERS */}
      <Route
        path="/users"
        element={
          <ProtectedRoute>
            <RoleGuard
              roles={[
                "SUPER_ADMIN",
                "HOTEL_MANAGER",
                "RESTAURANT_MANAGER",
              ]}
            >
              <UserCreatePage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* RESTAURANT */}
      <Route
        path="/menu-categories"
        element={
          <ProtectedRoute>
            <RoleGuard roles={["SUPER_ADMIN", "RESTAURANT_MANAGER"]}>
              <MenuCategoryPage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      <Route
        path="/menu-items"
        element={
          <ProtectedRoute>
            <RoleGuard roles={["SUPER_ADMIN", "RESTAURANT_MANAGER"]}>
              <MenuItemPage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      <Route
        path="/tables"
        element={
          <ProtectedRoute>
            <RoleGuard roles={["SUPER_ADMIN", "RESTAURANT_MANAGER"]}>
              <TablePage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      <Route
        path="/orders"
        element={
          <ProtectedRoute>
            <RoleGuard
              roles={[
                "SUPER_ADMIN",
                "RESTAURANT_MANAGER",
                "KITCHEN",
                "CASHIER",
              ]}
            >
              <OrderPage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* KITCHEN */}
      <Route
        path="/kitchen"
        element={
          <ProtectedRoute>
            <RoleGuard
              roles={[
                "SUPER_ADMIN",
                "KITCHEN",
                "RESTAURANT_MANAGER",
              ]}
            >
              <KitchenPage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* BILLING */}
      <Route
        path="/billing"
        element={
          <ProtectedRoute>
            <RoleGuard
              roles={[
                "SUPER_ADMIN",
                "ACCOUNTANT",
                "CASHIER",
                "RESTAURANT_MANAGER",
              ]}
            >
              <BillingPage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* INVENTORY */}
      <Route
        path="/materials"
        element={
          <ProtectedRoute>
            <RoleGuard
              roles={[
                "SUPER_ADMIN",
                "STORE_MANAGER",
                "RESTAURANT_MANAGER",
              ]}
            >
              <MaterialPage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      <Route
        path="/inventory"
        element={
          <ProtectedRoute>
            <RoleGuard
              roles={[
                "SUPER_ADMIN",
                "STORE_MANAGER",
                "RESTAURANT_MANAGER",
              ]}
            >
              <InventoryPage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      <Route
        path="/recipes"
        element={
          <ProtectedRoute>
            <RoleGuard
              roles={[
                "SUPER_ADMIN",
                "STORE_MANAGER",
                "RESTAURANT_MANAGER",
              ]}
            >
              <RecipePage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      <Route
        path="/material-waste"
        element={
          <ProtectedRoute>
            <RoleGuard
              roles={[
                "SUPER_ADMIN",
                "STORE_MANAGER",
                "RESTAURANT_MANAGER",
                "ACCOUNTANT",
              ]}
            >
              <MaterialWastePage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* ERP */}
      <Route
        path="/workers"
        element={
          <ProtectedRoute>
            <RoleGuard
              roles={[
                "SUPER_ADMIN",
                "HOTEL_MANAGER",
                "ACCOUNTANT",
                "RESTAURANT_MANAGER",
              ]}
            >
              <WorkersPage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      <Route
        path="/attendance"
        element={
          <ProtectedRoute>
            <RoleGuard
              roles={[
                "SUPER_ADMIN",
                "HOTEL_MANAGER",
                "RESTAURANT_MANAGER",
              ]}
            >
              <AttendancePage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      <Route
        path="/payroll"
        element={
          <ProtectedRoute>
            <RoleGuard
              roles={[
                "SUPER_ADMIN",
                "ACCOUNTANT",
                "RESTAURANT_MANAGER",
              ]}
            >
              <PayrollPage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* REPORTS */}
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <RoleGuard
              roles={[
                "SUPER_ADMIN",
                "ACCOUNTANT",
                "CASHIER",
                "STORE_MANAGER",
                "RESTAURANT_MANAGER",
              ]}
            >
              <ReportPage />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* 404 */}
      <Route
        path="*"
        element={
          <Navigate
            to={isAuthenticated ? "/dashboard" : "/login"}
            replace
          />
        }
      />
    </Routes>
  );
}
