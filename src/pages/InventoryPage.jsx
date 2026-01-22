
import { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import DashboardLayout from "../layouts/DashboardLayout";
import { fetchMaterials } from "../features/material/materialSlice";
import { io } from "socket.io-client";

export default function InventoryPage() {
  const dispatch = useDispatch();
  const { materials = [] } = useSelector((s) => s.material);

  const [alerts, setAlerts] = useState([]);

  // 🔥 socket ref (important fix)
  const socketRef = useRef(null);

  /* =========================
     FETCH MATERIALS
  ========================= */
  useEffect(() => {
    dispatch(fetchMaterials());
  }, [dispatch]);

  /* =========================
     SOCKET.IO – LOW STOCK ALERTS
  ========================= */
  useEffect(() => {
    // ⛔ prevent multiple socket connections
    if (socketRef.current) return;

    const socket = io("http://localhost:5000", {
      transports: ["websocket"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("📦 Inventory socket connected");
    });

    socket.on("lowStockAlert", (data) => {
      /**
       * data example:
       * {
       *   materialId,
       *   material,
       *   stock
       * }
       */

      // 🧠 Avoid duplicate alerts for same material
      setAlerts((prev) => {
        const exists = prev.find(
          (a) => a.materialId === data.materialId
        );
        if (exists) return prev;
        return [...prev, data];
      });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  /* =========================
     UI
  ========================= */
  return (
    <DashboardLayout>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">
          Inventory & Stock Monitoring
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Real-time stock levels and low inventory alerts
        </p>
      </div>

      {/* ================= LOW STOCK ALERTS ================= */}
      {alerts.length > 0 && (
        <div className="mb-8 rounded-xl border border-red-200 bg-red-50">
          <div className="border-b border-red-200 px-6 py-4">
            <h2 className="text-lg font-semibold text-red-700">
              🚨 Low Stock Alerts
            </h2>
          </div>

          <div className="px-6 py-4 space-y-2 text-sm">
            {alerts.map((a, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-lg bg-white border border-red-200 px-4 py-2 text-red-700"
              >
                <span>
                  <strong>{a.material}</strong> stock is critically low
                </span>
                <span className="font-mono">
                  Remaining: {a.stock}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= INVENTORY TABLE ================= */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold">
            Inventory Overview
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-4 py-3 text-left">Material</th>
                <th className="px-4 py-3 text-left">Unit</th>
                <th className="px-4 py-3 text-left">Current Stock</th>
                <th className="px-4 py-3 text-left">Reorder Level</th>
                <th className="px-4 py-3 text-left">Price / Unit</th>
              </tr>
            </thead>

            <tbody>
              {materials.map((m) => {
                const isLow = m.currentStock <= m.reorderLevel;

                return (
                  <tr
                    key={m._id}
                    className={`border-t ${
                      isLow
                        ? "bg-red-50"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <td className="px-4 py-3 font-medium">
                      {m.name}
                    </td>
                    <td className="px-4 py-3">
                      {m.unit}
                    </td>
                    <td className="px-4 py-3">
                      {m.currentStock}
                    </td>
                    <td className="px-4 py-3">
                      {m.reorderLevel}
                    </td>
                    <td className="px-4 py-3">
                      ₹{m.pricePerUnit}
                    </td>
                  </tr>
                );
              })}

              {materials.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="text-center p-6 text-slate-400"
                  >
                    No materials found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
