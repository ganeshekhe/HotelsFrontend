
export const menuConfig = {
  /* =========================
     SUPER ADMIN (SYSTEM LEVEL)
  ========================= */
  SUPER_ADMIN: [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Tenants", path: "/tenants" },

    // Restaurant
    { name: "Menu Categories", path: "/menu-categories" },
    { name: "Menu Items", path: "/menu-items" },
    { name: "Tables", path: "/tables" },
    { name: "Orders", path: "/orders" },
    { name: "Billing", path: "/billing" },

    // Inventory
    { name: "Materials / Stock", path: "/materials" },
    { name: "Material Waste", path: "/material-waste" },

    // Workforce
    { name: "Workers", path: "/workers" },
    { name: "Attendance", path: "/attendance" },
    { name: "Payroll", path: "/payroll" },

    // Reports
    { name: "Reports", path: "/reports" },

    // Settings
    { name: "Hotel Profile", path: "/manager/tenant-profile" },
  ],

  /* =========================
     RESTAURANT MANAGER
  ========================= */
  RESTAURANT_MANAGER: [
    { name: "Dashboard", path: "/dashboard" },

    // Restaurant Ops
    { name: "Menu Categories", path: "/menu-categories" },
    { name: "Menu Items", path: "/menu-items" },
    { name: "Tables", path: "/tables" },
    { name: "Orders", path: "/orders" },
    { name: "Billing", path: "/billing" },

    // Inventory
    { name: "Materials / Stock", path: "/materials" },
    { name: "Material Waste", path: "/material-waste" },

    // Workforce
    { name: "Workers", path: "/workers" },
    { name: "Attendance", path: "/attendance" },
    { name: "Payroll", path: "/payroll" },

    // Reports
    { name: "Reports", path: "/reports" },

    // Settings
    { name: "Hotel Profile", path: "/manager/tenant-profile" },
  ],

  /* =========================
     HOTEL MANAGER
  ========================= */
  HOTEL_MANAGER: [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Rooms", path: "/rooms" },
    { name: "Bookings", path: "/bookings" },

    // Workforce
    { name: "Workers", path: "/workers" },
    { name: "Attendance", path: "/attendance" },

    // Settings
    { name: "Hotel Profile", path: "/manager/tenant-profile" },
  ],

  /* =========================
     FRONTLINE STAFF
  ========================= */
  CASHIER: [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Orders", path: "/orders" },
    { name: "Billing", path: "/billing" },
  ],

  KITCHEN: [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Orders", path: "/orders" },
  ],

  RECEPTIONIST: [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Bookings", path: "/bookings" },
  ],

  HOUSEKEEPING: [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Tasks", path: "/housekeeping-tasks" },
  ],

  STORE_MANAGER: [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Materials / Stock", path: "/materials" },
    { name: "Material Waste", path: "/material-waste" },
  ],

  ACCOUNTANT: [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Attendance", path: "/attendance" },
    { name: "Payroll", path: "/payroll" },
    { name: "Reports", path: "/reports" },
  ],
};
