
import { configureStore } from "@reduxjs/toolkit";

// 🔐 AUTH
import authReducer from "../features/auth/authSlice";

// 🍽️ MENU
import menuCategoryReducer from "../features/menuCategory/menuCategorySlice";
import menuItemReducer from "../features/menuItem/menuItemSlice";

// 🪑 TABLE / ORDER / BILL
import tableReducer from "../features/table/tableSlice";
import orderReducer from "../features/order/orderSlice";
import billReducer from "../features/bill/billSlice";

// 📊 REPORT
import reportReducer from "../features/report/reportSlice";

// 📦 INVENTORY
import materialReducer from "../features/material/materialSlice";
import recipeReducer from "../features/recipe/recipeSlice";
import purchaseReducer from "../features/purchase/purchaseSlice";

// 🏢 TENANT (🔥 NEW)
import tenantReducer from "../features/tenant/tenantSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,

    menuCategory: menuCategoryReducer,
    menuItem: menuItemReducer,

    table: tableReducer,
    order: orderReducer,
    bill: billReducer,

    report: reportReducer,

    // Inventory System
    material: materialReducer,
    recipe: recipeReducer,
    purchase: purchaseReducer,

    // 🔥 MULTI-TENANT SUPPORT
    tenant: tenantReducer,
  },
});

export default store;
