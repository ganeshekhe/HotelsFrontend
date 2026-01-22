
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchMenuItems,
  createMenuItem,
  deleteMenuItem,
} from "../features/menuItem/menuItemSlice";
import { fetchMenuCategories } from "../features/menuCategory/menuCategorySlice";
import DashboardLayout from "../layouts/DashboardLayout";

export default function MenuItemPage() {
  const dispatch = useDispatch();

  const { items = [], loading } = useSelector((s) => s.menuItem || {});
  const { categories = [] } = useSelector((s) => s.menuCategory || {});

  const [form, setForm] = useState({
    name: "",
    price: "",
    category: "",
  });

  /* =========================
     FETCH DATA
  ========================= */
  useEffect(() => {
    dispatch(fetchMenuItems());
    dispatch(fetchMenuCategories());
  }, [dispatch]);

  /* =========================
     FORM SUBMIT
  ========================= */
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.price || !form.category) {
      alert("Please fill all fields");
      return;
    }

    if (Number(form.price) <= 0) {
      alert("Price must be greater than 0");
      return;
    }

    dispatch(
      createMenuItem({
        name: form.name.trim(),
        price: Number(form.price),
        category: form.category,
      })
    );

    setForm({ name: "", price: "", category: "" });
  };

  /* =========================
     DELETE
  ========================= */
  const handleDelete = (id) => {
    if (window.confirm("Delete this item?")) {
      dispatch(deleteMenuItem(id));
    }
  };

  /* =========================
     UI
  ========================= */
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-100">
          Menu Items
        </h1>

        {/* ================= ADD FORM ================= */}
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 bg-white dark:bg-slate-800 p-4 rounded-xl shadow"
        >
          <input
            type="text"
            placeholder="Item Name"
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
            className="border rounded-lg px-3 py-2 bg-white dark:bg-slate-700"
          />

          <input
            type="number"
            placeholder="Price"
            min="1"
            value={form.price}
            onChange={(e) =>
              setForm({ ...form, price: e.target.value })
            }
            className="border rounded-lg px-3 py-2 bg-white dark:bg-slate-700"
          />

          <select
            value={form.category}
            onChange={(e) =>
              setForm({ ...form, category: e.target.value })
            }
            className="border rounded-lg px-3 py-2 bg-white dark:bg-slate-700"
          >
            <option value="">Select Category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-4 py-2 font-medium"
          >
            Add Item
          </button>
        </form>

        {/* ================= TABLE ================= */}
        {loading ? (
          <p className="text-slate-500">Loading items...</p>
        ) : items.length === 0 ? (
          <p className="text-slate-500">No items found</p>
        ) : (
          <div className="overflow-x-auto bg-white dark:bg-slate-800 rounded-xl shadow">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-100 dark:bg-slate-700">
                <tr>
                  <th className="p-3 border">Name</th>
                  <th className="p-3 border">Category</th>
                  <th className="p-3 border">Price (₹)</th>
                  <th className="p-3 border">Available</th>
                  <th className="p-3 border">Action</th>
                </tr>
              </thead>

              <tbody className="text-center">
                {items.map((i) => (
                  <tr
                    key={i._id}
                    className="hover:bg-gray-50 dark:hover:bg-slate-700"
                  >
                    <td className="p-2 border capitalize">
                      {i.name}
                    </td>
                    <td className="p-2 border">
                      {i.category?.name || "-"}
                    </td>
                    <td className="p-2 border">
                      ₹{i.price}
                    </td>
                    <td className="p-2 border">
                      {i.isAvailable ? (
                        <span className="text-green-600 font-semibold">
                          Yes
                        </span>
                      ) : (
                        <span className="text-red-600 font-semibold">
                          No
                        </span>
                      )}
                    </td>
                    <td className="p-2 border">
                      <button
                        onClick={() => handleDelete(i._id)}
                        className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
