
import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchOrders,
  createOrder,
  updateOrderStatus,
  removeOrderItem,
  addItemToOrder,
  upsertOrder,
} from "../features/order/orderSlice";
import { fetchTables } from "../features/table/tableSlice";
import { fetchMenuItems } from "../features/menuItem/menuItemSlice";
import DashboardLayout from "../layouts/DashboardLayout";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

export default function OrderPage() {
  const dispatch = useDispatch();

  const { orders = [] } = useSelector((s) => s.order);
  const { tables = [] } = useSelector((s) => s.table);
  const { items: menuItems = [] } = useSelector((s) => s.menuItem);

  const [table, setTable] = useState("");
  const [selectedItems, setSelectedItems] = useState([]);

  /* =========================
     FETCH INITIAL DATA
  ========================= */
  useEffect(() => {
    dispatch(fetchOrders());
    dispatch(fetchTables());
    dispatch(fetchMenuItems());
  }, [dispatch]);

  /* =========================
     SOCKET REALTIME SYNC
  ========================= */
  useEffect(() => {
    socket.on("newOrder", (order) => {
      dispatch(upsertOrder(order));
    });

    socket.on("orderStatusUpdated", (order) => {
      dispatch(upsertOrder(order));
    });

    return () => {
      socket.off("newOrder");
      socket.off("orderStatusUpdated");
    };
  }, [dispatch]);

  /* =========================
     ACTIVE ORDERS ONLY
  ========================= */
  const activeOrders = useMemo(() => {
    return orders.filter(
      (o) => !["SERVED", "CANCELLED"].includes(o.status)
    );
  }, [orders]);

  /* =========================
     ADD ITEM (LOCAL)
  ========================= */
  const handleAddItem = (itemId) => {
    if (!itemId) return;

    setSelectedItems((prev) => {
      const exists = prev.find((i) => i.menuItem === itemId);
      if (exists) {
        return prev.map((i) =>
          i.menuItem === itemId
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      return [...prev, { menuItem: itemId, quantity: 1 }];
    });
  };

  /* =========================
     REMOVE ITEM (LOCAL)
  ========================= */
  const handleRemoveSelectedItem = (itemId) => {
    setSelectedItems((prev) =>
      prev
        .map((i) =>
          i.menuItem === itemId
            ? { ...i, quantity: i.quantity - 1 }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  /* =========================
     SUBMIT ORDER
  ========================= */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!table || selectedItems.length === 0) return;

    const existingOrder = activeOrders.find(
      (o) => o.table?._id === table
    );

    if (existingOrder) {
      dispatch(
        addItemToOrder({
          orderId: existingOrder._id,
          items: selectedItems,
        })
      );
    } else {
      dispatch(
        createOrder({
          table,
          items: selectedItems,
        })
      );
    }

    setSelectedItems([]);
    setTable("");
  };

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold mb-6">
        Order Management
      </h1>

      {/* ================= CREATE ORDER ================= */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          {/* TABLE */}
          <select
            value={table}
            onChange={(e) => {
              setTable(e.target.value);
              setSelectedItems([]);
            }}
            className="border rounded px-3 py-2"
          >
            <option value="">Select Table</option>
            {tables.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name}
              </option>
            ))}
          </select>

          {/* MENU */}
          <select
            value=""
            onChange={(e) => handleAddItem(e.target.value)}
            className="border rounded px-3 py-2"
          >
            <option value="">Add Item</option>
            {menuItems.map((i) => (
              <option key={i._id} value={i._id}>
                {i.name} ₹{i.price}
              </option>
            ))}
          </select>

          {/* SELECTED ITEMS */}
          <div className="md:col-span-2 bg-slate-50 p-3 rounded max-h-40 overflow-y-auto">
            {selectedItems.length === 0 ? (
              <p className="text-slate-400">No items selected</p>
            ) : (
              selectedItems.map((i) => {
                const m = menuItems.find(
                  (mi) => mi._id === i.menuItem
                );
                return (
                  <div
                    key={i.menuItem}
                    className="flex justify-between border-b mb-1"
                  >
                    <span>
                      {m?.name} x{i.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleRemoveSelectedItem(i.menuItem)
                      }
                      className="text-red-500 text-xs"
                    >
                      Remove
                    </button>
                  </div>
                );
              })
            )}
          </div>

          <button className="md:col-span-4 bg-blue-600 text-white py-2 rounded">
            Save / Add Items
          </button>
        </form>
      </div>

      {/* ================= ACTIVE ORDERS ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {activeOrders.length === 0 && (
          <p className="text-slate-400">No active orders</p>
        )}

        {activeOrders.map((o) => (
          <div
            key={o._id}
            className="bg-white rounded-xl shadow p-5"
          >
            <div className="flex justify-between mb-2">
              <b>Table: {o.table?.name}</b>
              <span className="text-sm font-semibold">
                {o.status}
              </span>
            </div>

            {o.items.map((i) => (
              <div
                key={i._id}
                className="flex justify-between border-b text-sm"
              >
                <span>
                  {i.menuItem?.name} x{i.quantity}
                </span>
                <button
                  onClick={() =>
                    dispatch(
                      removeOrderItem({
                        orderId: o._id,
                        itemId: i.menuItem._id,
                      })
                    )
                  }
                  className="text-red-500 text-xs"
                >
                  Remove
                </button>
              </div>
            ))}

            <div className="font-semibold mt-2">
              Total ₹{o.totalAmount}
            </div>

            <div className="flex gap-2 mt-3">
              {(o.status === "PENDING" ||
                o.status === "PREPARING") && (
                <button
                  onClick={() =>
                    dispatch(
                      updateOrderStatus({
                        id: o._id,
                        status: "READY",
                      })
                    )
                  }
                  className="flex-1 bg-green-600 text-white py-2 rounded"
                >
                  Mark Ready
                </button>
              )}

              <button
                onClick={() =>
                  dispatch(
                    updateOrderStatus({
                      id: o._id,
                      status: "CANCELLED",
                    })
                  )
                }
                className="flex-1 bg-red-600 text-white py-2 rounded"
              >
                Cancel Order
              </button>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
