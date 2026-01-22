
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchMenuCategories,
  createMenuCategory,
} from "../features/menuCategory/menuCategorySlice";
import DashboardLayout from "../layouts/DashboardLayout";

export default function MenuCategoryPage() {
  const dispatch = useDispatch();

  const { categories = [], loading, error } = useSelector(
    (s) => s.menuCategory
  );

  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  /* =========================
     LOAD CATEGORIES
  ========================= */
  useEffect(() => {
    dispatch(fetchMenuCategories());
  }, [dispatch]);

  /* =========================
     CREATE CATEGORY
  ========================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      alert("Enter category name");
      return;
    }

    try {
      setSubmitting(true);
      await dispatch(
        createMenuCategory({ name: name.trim() })
      ).unwrap();

      setName("");
    } catch (err) {
      alert(err || "Failed to create category");
    } finally {
      setSubmitting(false);
    }
  };

  /* =========================
     UI
  ========================= */
  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-100">
          Menu Categories
        </h1>

        {/* ================= ADD CATEGORY ================= */}
        <form
          onSubmit={handleSubmit}
          className="mb-6 flex flex-col md:flex-row gap-3 max-w-md bg-white dark:bg-slate-800 p-4 rounded-xl shadow"
        >
          <input
            type="text"
            placeholder="New Category Name"
            className="flex-1 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700 dark:text-slate-100 bg-white dark:bg-slate-700"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={submitting}
          />

          <button
            type="submit"
            disabled={submitting}
            className={`px-4 py-2 rounded-lg font-medium transition text-white ${
              submitting
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {submitting ? "Adding..." : "Add Category"}
          </button>
        </form>

        {/* ================= STATUS ================= */}
        {loading && (
          <p className="text-gray-500 dark:text-gray-300">
            Loading categories...
          </p>
        )}

        {error && (
          <p className="text-red-600 dark:text-red-400 mb-3">
            {error}
          </p>
        )}

        {!loading && categories.length === 0 && (
          <p className="text-gray-500 dark:text-gray-400">
            No categories found.
          </p>
        )}

        {/* ================= CATEGORY LIST ================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {categories.map((c) => (
            <div
              key={c._id}
              className="border rounded-lg p-4 bg-white dark:bg-slate-700 shadow hover:shadow-md transition flex items-center justify-between"
            >
              <span className="text-slate-800 dark:text-slate-100 font-medium capitalize">
                {c.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
