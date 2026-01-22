
import { useEffect, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchOrders,
  updateOrderStatus,
  upsertOrder,
} from "../features/order/orderSlice";
import { io } from "socket.io-client";
import DashboardLayout from "../layouts/DashboardLayout";
import { useTenant } from "../context/TenantContext";

export default function KitchenPage() {
  const dispatch = useDispatch();
  const socketRef = useRef(null);

  const { orders = [], loading } = useSelector((s) => s.order);
  const { tenant } = useTenant();

  /* =========================
     FETCH ORDERS (INITIAL)
  ========================= */
  useEffect(() => {
    dispatch(fetchOrders());
  }, [dispatch]);

  /* =========================
     SOCKET.IO (TENANT AWARE)
  ========================= */
  useEffect(() => {
    if (!tenant?._id) return;

    socketRef.current = io("http://localhost:5000", {
      auth: {
        tenant: tenant._id, // 🔐 VERY IMPORTANT
      },
    });

    const socket = socketRef.current;

    socket.on("newOrder", (order) => {
      dispatch(upsertOrder(order));
    });

    socket.on("orderStatusUpdated", (order) => {
      dispatch(upsertOrder(order));
    });

    return () => {
      socket.off("newOrder");
      socket.off("orderStatusUpdated");
      socket.disconnect();
    };
  }, [tenant, dispatch]);

  /* =========================
     FILTER FOR KITCHEN
  ========================= */
  const kitchenOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status === "PENDING" ||
          o.status === "PREPARING" ||
          o.status === "READY"
      ),
    [orders]
  );

  /* =========================
     STATUS HANDLERS
  ========================= */
  const handlePrepare = (id) => {
    dispatch(updateOrderStatus({ id, status: "PREPARING" }));
  };

  const handleMarkReady = (id) => {
    dispatch(updateOrderStatus({ id, status: "READY" }));
  };

  const statusClasses = {
    READY: "bg-green-100 text-green-800",
    PREPARING: "bg-yellow-100 text-yellow-800",
    PENDING: "bg-blue-100 text-blue-800",
  };

  return (
    <DashboardLayout>
      {/* HEADER */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">
          Kitchen Orders (KOT)
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Live tenant-wise kitchen order stream
        </p>
      </div>

      {/* CONTENT */}
      {loading && <p>Loading orders...</p>}

      {!loading && kitchenOrders.length === 0 && (
        <p className="text-slate-500">No kitchen orders</p>
      )}

      <ul className="space-y-4">
        {kitchenOrders.map((o) => (
          <li
            key={o._id}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm p-4 flex flex-col md:flex-row md:justify-between md:items-center"
          >
            {/* INFO */}
            <div className="flex-1">
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                Table: {o.table?.name || "N/A"} |{" "}
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                    statusClasses[o.status] ||
                    "bg-gray-100 text-gray-800"
                  }`}
                >
                  {o.status}
                </span>
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Items:{" "}
                {o.items
                  .map(
                    (i) =>
                      `${i.menuItem?.name || "Item"} x${i.quantity}`
                  )
                  .join(", ")}
              </p>
            </div>

            {/* ACTIONS */}
            <div className="flex gap-2 mt-3 md:mt-0 md:ml-4">
              {o.status === "PENDING" && (
                <button
                  onClick={() => handlePrepare(o._id)}
                  className="bg-yellow-600 hover:bg-yellow-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                  Start Preparing
                </button>
              )}

              {o.status === "PREPARING" && (
                <button
                  onClick={() => handleMarkReady(o._id)}
                  className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                  Mark Ready
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </DashboardLayout>
  );
}
