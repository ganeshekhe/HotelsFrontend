
// import { useEffect } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { useNavigate } from "react-router-dom";

// import DashboardLayout from "../layouts/DashboardLayout";
// import { useTenant } from "../context/TenantContext";
// import api from "../services/axios";

// // redux actions
// import { fetchOrders } from "../features/order/orderSlice";
// import { fetchTables } from "../features/table/tableSlice";
// import { fetchMaterials } from "../features/material/materialSlice";
// import { fetchProfitLoss } from "../features/report/reportSlice";

// export default function Dashboard() {
//   const dispatch = useDispatch();
//   const navigate = useNavigate();

//   const { tenant, selectTenant } = useTenant();
//   const { user } = useSelector((s) => s.auth);

//   const { orders = [] } = useSelector((s) => s.order);
//   const { tables = [] } = useSelector((s) => s.table);
//   const { materials = [] } = useSelector((s) => s.material);
//   const { profitLoss = {} } = useSelector((s) => s.report);

//   /* =========================
//      TENANT & ROLE INIT
//   ========================= */
//   useEffect(() => {
//     if (!user) return;

//     // 🔐 SUPER ADMIN → tenant dashboard नाही
//     if (user.role === "SUPER_ADMIN") {
//       navigate("/tenants");
//       return;
//     }

//     // 🟢 Tenant profile only once
//     if (!tenant?._id) {
//       fetchTenantProfile();
//     }
//   }, [user, tenant, navigate]);

//   /* =========================
//      FETCH TENANT PROFILE
//   ========================= */
//   const fetchTenantProfile = async () => {
//     try {
//       const res = await api.get("/tenants/profile");

//       const tenantData = {
//         _id: res.data._id,
//         name: res.data.name,
//         logo: res.data.logo || null,
//       };

//       // ✅ Single source of truth
//       selectTenant(tenantData);
//     } catch (err) {
//       console.error("Fetch tenant profile failed", err);

//       // 🔁 Fallback (safe)
//       if (!tenant && user?.tenantId) {
//         selectTenant({
//           _id: user.tenantId,
//           name: "Tenant Dashboard",
//           logo: null,
//         });
//       }
//     }
//   };

//   /* =========================
//      LOAD DASHBOARD DATA
//   ========================= */
//   useEffect(() => {
//     if (!tenant?._id) return;

//     dispatch(fetchOrders());
//     dispatch(fetchTables());
//     dispatch(fetchMaterials());

//     // 🔥 Explicit daily P&L
//     dispatch(fetchProfitLoss({ type: "daily" }));
//   }, [dispatch, tenant]);

//   /* =========================
//      KPI CALCULATIONS
//   ========================= */
//   const todaySales = profitLoss?.totalSales || 0;

//   // ❌ CANCELLED orders excluded
//   const totalOrders = orders.filter(
//     (o) => o.status !== "CANCELLED"
//   ).length;

//   const occupiedTables = tables.filter(
//     (t) => t.status === "OCCUPIED"
//   ).length;

//   const lowStockCount = materials.filter(
//     (m) => m.currentStock <= m.reorderLevel
//   ).length;

//   /* =========================
//      UI
//   ========================= */
//   return (
//     <DashboardLayout>
      
//       {/* Header */}
//       <div className="mb-6">
//         <h1 className="text-2xl font-bold tracking-tight">
//           {tenant?.name || "Tenant"} Dashboard
//         </h1>
//         <p className="mt-1 text-sm text-slate-500">
//           Real-time business overview
//         </p>
//       </div>

//       {/* KPI CARDS */}
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
//         <KpiCard
//           title="Today's Sales"
//           value={`₹${todaySales.toFixed(2)}`}
//           sub="Including GST"
//         />

//         <KpiCard
//           title="Total Orders"
//           value={totalOrders}
//           sub="Active & completed"
//         />

//         <KpiCard
//           title="Occupied Tables"
//           value={occupiedTables}
//           sub={`Out of ${tables.length}`}
//         />

//         <KpiCard
//           title="Low Stock Items"
//           value={lowStockCount}
//           danger={lowStockCount > 0}
//           sub="Needs reorder"
//         />
//       </div>

//       {/* SUMMARY */}
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//         {/* Recent Orders */}
//         <div className="rounded-xl border bg-white p-4 shadow-sm">
//           <h2 className="font-semibold mb-3">Recent Orders</h2>

//           {orders.length === 0 ? (
//             <p className="text-slate-400 text-sm">No orders yet</p>
//           ) : (
//             <ul className="space-y-2 text-sm">
//               {orders.slice(0, 5).map((o) => (
//                 <li
//                   key={o._id}
//                   className="flex justify-between border-b pb-1"
//                 >
//                   <span>Table {o.table?.name || "N/A"}</span>
//                   <span className="font-medium">{o.status}</span>
//                 </li>
//               ))}
//             </ul>
//           )}
//         </div>

//         {/* Low Stock */}
//         <div className="rounded-xl border bg-white p-4 shadow-sm">
//           <h2 className="font-semibold mb-3">Low Stock Materials</h2>

//           {lowStockCount === 0 ? (
//             <p className="text-green-600 text-sm">
//               All materials sufficiently stocked
//             </p>
//           ) : (
//             <ul className="space-y-2 text-sm">
//               {materials
//                 .filter((m) => m.currentStock <= m.reorderLevel)
//                 .slice(0, 5)
//                 .map((m) => (
//                   <li
//                     key={m._id}
//                     className="flex justify-between text-red-600"
//                   >
//                     <span>{m.name}</span>
//                     <span>
//                       {m.currentStock} {m.unit}
//                     </span>
//                   </li>
//                 ))}
//             </ul>
//           )}
//         </div>
//       </div>
//     </DashboardLayout>
//   );
// }

// /* =========================
//    KPI CARD COMPONENT
// ========================= */
// function KpiCard({ title, value, sub, danger }) {
//   return (
//     <div
//       className={`rounded-xl border shadow-sm p-5 ${
//         danger
//           ? "bg-red-50 border-red-200"
//           : "bg-white border-slate-200"
//       }`}
//     >
//       <p className="text-sm font-medium text-slate-500">{title}</p>
//       <p
//         className={`mt-2 text-2xl font-bold ${
//           danger ? "text-red-600" : "text-slate-800"
//         }`}
//       >
//         {value}
//       </p>
//       <p className="mt-1 text-xs text-slate-400">{sub}</p>
//     </div>
//   );
// }
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import DashboardLayout from "../layouts/DashboardLayout";
import { useTenant } from "../context/TenantContext";
import api from "../services/axios";

// redux actions
import { fetchOrders } from "../features/order/orderSlice";
import { fetchTables } from "../features/table/tableSlice";
import { fetchMaterials } from "../features/material/materialSlice";
import { fetchProfitLoss } from "../features/report/reportSlice";

export default function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { tenant, selectTenant } = useTenant();
  const { user } = useSelector((s) => s.auth);

  const { orders = [] } = useSelector((s) => s.order);
  const { tables = [] } = useSelector((s) => s.table);
  const { materials = [] } = useSelector((s) => s.material);
  const { profitLoss = {} } = useSelector((s) => s.report);

  /* =========================
     TENANT & ROLE INIT
  ========================= */
  useEffect(() => {
    if (!user) return;

    if (user.role === "SUPER_ADMIN") {
      navigate("/tenants");
      return;
    }

    if (!tenant?._id) {
      fetchTenantProfile();
    }
  }, [user, tenant, navigate]);

  /* =========================
     FETCH TENANT PROFILE
  ========================= */
  const fetchTenantProfile = async () => {
    try {
      const res = await api.get("/tenants/profile");

      const tenantData = {
        _id: res.data._id,
        name: res.data.name,
        logo: res.data.logo || null,
      };

      selectTenant(tenantData);
    } catch (err) {
      console.error("Fetch tenant profile failed", err);

      if (!tenant && user?.tenantId) {
        selectTenant({
          _id: user.tenantId,
          name: "Tenant Dashboard",
          logo: null,
        });
      }
    }
  };

  /* =========================
     LOAD DASHBOARD DATA
  ========================= */
  useEffect(() => {
    if (!tenant?._id) return;

    dispatch(fetchOrders());
    dispatch(fetchTables());
    dispatch(fetchMaterials());
    dispatch(fetchProfitLoss({ type: "daily" }));
  }, [dispatch, tenant]);

  /* =========================
     KPI CALCULATIONS
  ========================= */
  const todaySales = profitLoss?.totalSales || 0;

  const totalOrders = orders.filter(
    (o) => o.status !== "CANCELLED"
  ).length;

  const occupiedTables = tables.filter(
    (t) => t.status === "OCCUPIED"
  ).length;

  const lowStockCount = materials.filter(
    (m) => m.currentStock <= m.reorderLevel
  ).length;

  /* =========================
     UI
  ========================= */
  return (
    <DashboardLayout>
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-800 dark:text-slate-100">
          {tenant?.name || "Tenant"} Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Real-time operational overview
        </p>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <KpiCard
          title="Today's Sales"
          value={`₹${todaySales.toFixed(2)}`}
          sub="Including GST"
          color="green"
        />

        <KpiCard
          title="Total Orders"
          value={totalOrders}
          sub="Active & completed"
          color="blue"
        />

        <KpiCard
          title="Occupied Tables"
          value={occupiedTables}
          sub={`Out of ${tables.length}`}
          color="violet"
        />

        <KpiCard
          title="Low Stock Items"
          value={lowStockCount}
          sub="Below reorder threshold"
          color={lowStockCount > 0 ? "red" : "slate"}
        />
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* RECENT ORDERS */}
        <div className="rounded-xl border border-slate-200 bg-white/80 backdrop-blur p-5 shadow-sm hover:shadow transition">
          <h2 className="font-semibold text-slate-800 mb-4">
            Recent Orders
          </h2>

          {orders.length === 0 ? (
            <p className="text-sm text-slate-400 italic">
              No orders today. Waiting for first transaction.
            </p>
          ) : (
            <ul className="space-y-3 text-sm">
              {orders.slice(0, 5).map((o) => (
                <li
                  key={o._id}
                  className="flex justify-between items-center border-b pb-2 last:border-none"
                >
                  <span className="text-slate-600">
                    Table {o.table?.name || "N/A"}
                  </span>

                  <span className="flex items-center gap-2 font-medium">
                    <StatusDot status={o.status} />
                    {o.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* LOW STOCK */}
        <div className="rounded-xl border border-slate-200 bg-white/80 backdrop-blur p-5 shadow-sm hover:shadow transition">
          <h2 className="font-semibold text-slate-800 mb-4">
            Low Stock Materials
          </h2>

          {lowStockCount === 0 ? (
            <p className="text-sm text-green-600">
              Inventory status: Healthy
            </p>
          ) : (
            <ul className="space-y-3 text-sm">
              {materials
                .filter((m) => m.currentStock <= m.reorderLevel)
                .slice(0, 5)
                .map((m) => (
                  <li
                    key={m._id}
                    className="flex justify-between text-red-600"
                  >
                    <span>{m.name}</span>
                    <span>
                      {m.currentStock} {m.unit}
                    </span>
                  </li>
                ))}
            </ul>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

/* =========================
   KPI CARD
========================= */
function KpiCard({ title, value, sub, color }) {
  const colorMap = {
    green: "border-l-green-500 text-green-600",
    blue: "border-l-blue-500 text-blue-600",
    violet: "border-l-violet-500 text-violet-600",
    red: "border-l-red-500 text-red-600",
    slate: "border-l-slate-400 text-slate-700",
  };

  return (
    <div
      className={`rounded-xl border border-slate-200 border-l-4 ${
        colorMap[color]
      } bg-white p-5 shadow-sm hover:shadow-md transition transform hover:-translate-y-0.5`}
    >
      <p className="text-xs uppercase tracking-widest text-slate-500">
        {title}
      </p>
      <p className="mt-2 text-3xl font-bold tracking-tight">
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-400">
        {sub}
      </p>
    </div>
  );
}

/* =========================
   STATUS DOT
========================= */
function StatusDot({ status }) {
  const map = {
    COMPLETED: "bg-green-500",
    OCCUPIED: "bg-amber-500",
    CANCELLED: "bg-red-500",
  };

  return (
    <span
      className={`h-2.5 w-2.5 rounded-full ${
        map[status] || "bg-slate-400"
      }`}
    />
  );
}
