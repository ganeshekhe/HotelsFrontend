
import { useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { menuConfig } from "../config/menuConfig";
import { useTenant } from "../context/TenantContext";

export default function Sidebar() {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { tenant } = useTenant();
  const location = useLocation();

  // 🟡 Avoid rendering during hydration
  if (!isAuthenticated || !user) return null;

  const roleMenus = menuConfig?.[user.role] || [];

  const baseLink =
    "group flex items-center gap-3 rounded-md px-4 py-2.5 text-[13px] font-medium transition-all duration-200";

  const activeClass =
    "bg-gradient-to-r from-indigo-600/20 to-transparent text-white border-l-4 border-indigo-500 pl-3";

  const inactiveClass =
    "text-slate-300 hover:bg-slate-800 hover:text-white";

  /**
   * ✅ ACTIVE ROUTE CHECK (supports nested routes)
   */
  const isActive = (path) =>
    location.pathname.startsWith(path)
      ? activeClass
      : inactiveClass;

  const Section = ({ title, children }) => (
    <div>
      <p className="px-4 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        {title}
      </p>
      <ul className="space-y-1">{children}</ul>
    </div>
  );

  const displayRole = user.role
    .toLowerCase()
    .split("_")
    .join(" ");

  return (
    <aside className="flex h-screen w-64 flex-col bg-slate-900 text-slate-100 border-r border-slate-800">
      {/* =========================
          BRAND / TENANT HEADER
      ========================= */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-800">
        {/* LOGO */}
        {user.role !== "SUPER_ADMIN" && tenant?.logo ? (
          <img
            src={`http://localhost:5000/api/files/${tenant.logo}`}
            alt="Tenant Logo"
            className="h-10 w-10 rounded-lg object-contain bg-white p-1"
          />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-sm shadow">
            ERP
          </div>
        )}

        {/* NAME */}
        <div className="leading-tight">
          <p className="text-sm font-semibold truncate max-w-[140px]">
            {user.role === "SUPER_ADMIN"
              ? "Enterprise ERP"
              : tenant?.name || "Tenant"}
          </p>
          <p className="text-xs text-slate-400 capitalize">
            {displayRole}
          </p>
        </div>
      </div>

      {/* =========================
          MENU
      ========================= */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-6 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900">

        {/* Dashboard */}
        {roleMenus.length > 0 && (
          <Section title="Dashboard">
            {roleMenus.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`${baseLink} ${isActive(item.path)}`}
                >
                  <span className="h-2 w-2 rounded-full bg-indigo-400 opacity-0 group-hover:opacity-100" />
                  {item.name}
                </Link>
              </li>
            ))}
          </Section>
        )}

        {/* SYSTEM */}
        {(user.role === "SUPER_ADMIN" ||
          user.role === "HOTEL_MANAGER") && (
          <Section title="System">
            {user.role === "SUPER_ADMIN" && (
              <li>
                <Link
                  to="/tenants"
                  className={`${baseLink} ${isActive("/tenants")}`}
                >
                  Tenant Management
                </Link>
              </li>
            )}

            <li>
              <Link
                to="/users"
                className={`${baseLink} ${isActive("/users")}`}
              >
                User Management
              </Link>
            </li>

            <li>
              <Link
                to="/manager/tenant-profile"
                className={`${baseLink} ${isActive("/manager/tenant-profile")}`}
              >
                Hotel Profile
              </Link>
            </li>
          </Section>
        )}

        {/* Restaurant */}
        {(user.role === "SUPER_ADMIN" ||
          user.role === "RESTAURANT_MANAGER") && (
          <Section title="Restaurant">
            <li>
              <Link
                to="/menu-categories"
                className={`${baseLink} ${isActive("/menu-categories")}`}
              >
                Menu Categories
              </Link>
            </li>
            <li>
              <Link
                to="/menu-items"
                className={`${baseLink} ${isActive("/menu-items")}`}
              >
                Menu Items
              </Link>
            </li>
          </Section>
        )}

        {/* Inventory */}
        {(user.role === "SUPER_ADMIN" ||
          user.role === "STORE_MANAGER" ||
          user.role === "RESTAURANT_MANAGER") && (
          <Section title="Inventory">
            <li>
              <Link
                to="/materials"
                className={`${baseLink} ${isActive("/materials")}`}
              >
                Materials / Stock
              </Link>
            </li>
            <li>
              <Link
                to="/inventory"
                className={`${baseLink} ${isActive("/inventory")}`}
              >
                Inventory Overview
              </Link>
            </li>
            <li>
              <Link
                to="/recipes"
                className={`${baseLink} ${isActive("/recipes")}`}
              >
                Recipe Mapping
              </Link>
            </li>
            <li>
              <Link
                to="/material-waste"
                className={`${baseLink} ${isActive("/material-waste")}`}
              >
                Material Waste
              </Link>
            </li>
          </Section>
        )}

        {/* Workforce */}
        {(user.role === "SUPER_ADMIN" ||
          user.role === "HOTEL_MANAGER" ||
          user.role === "RESTAURANT_MANAGER" ||
          user.role === "ACCOUNTANT") && (
          <Section title="Workforce">
            <li>
              <Link
                to="/workers"
                className={`${baseLink} ${isActive("/workers")}`}
              >
                Workers
              </Link>
            </li>
            <li>
              <Link
                to="/attendance"
                className={`${baseLink} ${isActive("/attendance")}`}
              >
                Attendance
              </Link>
            </li>
            <li>
              <Link
                to="/payroll"
                className={`${baseLink} ${isActive("/payroll")}`}
              >
                Payroll
              </Link>
            </li>
          </Section>
        )}

        {/* Reports */}
        {(user.role === "SUPER_ADMIN" ||
          user.role === "RESTAURANT_MANAGER" ||
          user.role === "CASHIER") && (
          <Section title="Reports">
            <li>
              <Link
                to="/reports"
                className={`${baseLink} ${isActive("/reports")}`}
              >
                Reports & Analytics
              </Link>
            </li>
          </Section>
        )}
      </nav>
    </aside>
  );
}
