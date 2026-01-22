
import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchTables,
  createTable,
  deleteTable,
  updateTable,
} from "../features/table/tableSlice";
import DashboardLayout from "../layouts/DashboardLayout";

/* ---------- CONSTANTS ---------- */
const CAPACITY_OPTIONS = [2, 4, 6, 8, 10, 12];
const TABLE_TYPES = ["NORMAL", "VIP", "AC", "OUTDOOR"];

export default function TablePage() {
  const dispatch = useDispatch();
  const { tables = [], loading } = useSelector((s) => s.table);

  /* ---------- ADD FORM ---------- */
  const [form, setForm] = useState({
    name: "",
    capacity: 4,
    type: "NORMAL",
  });

  /* ---------- EDIT ---------- */
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    capacity: 4,
    type: "NORMAL",
  });

  /* ---------- FETCH ---------- */
  useEffect(() => {
    dispatch(fetchTables());
  }, [dispatch]);

  /* ---------- TABLE NAME SUGGESTIONS ---------- */
  const tableNameSuggestions = useMemo(
    () => [...new Set(tables.map((t) => t.name))],
    [tables]
  );

  /* ---------- ADD TABLE ---------- */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (loading) return;

    if (!form.name.trim()) {
      alert("Enter table name");
      return;
    }

    dispatch(
      createTable({
        name: form.name.trim(),
        capacity: Number(form.capacity),
        type: form.type,
      })
    );

    setForm({ name: "", capacity: 4, type: "NORMAL" });
  };

  /* ---------- DELETE ---------- */
  const handleDelete = (id) => {
    if (loading) return;
    if (editId) return alert("Finish editing first");

    if (window.confirm("Delete this table?")) {
      dispatch(deleteTable(id));
    }
  };

  /* ---------- STATUS ---------- */
  const handleStatusChange = (id, value) => {
    if (loading) return;
    if (editId) return;

    dispatch(updateTable({ id, data: { status: value } }));
  };

  /* ---------- EDIT ---------- */
  const handleEdit = (table) => {
    if (loading) return;

    setEditId(table._id);
    setEditForm({
      name: table.name,
      capacity: table.capacity,
      type: table.type || "NORMAL",
    });
  };

  const handleUpdate = () => {
    if (loading) return;

    if (!editForm.name.trim()) {
      alert("Enter table name");
      return;
    }

    dispatch(
      updateTable({
        id: editId,
        data: {
          name: editForm.name.trim(),
          capacity: Number(editForm.capacity),
          type: editForm.type,
        },
      })
    );
    setEditId(null);
  };

  return (
    <DashboardLayout>
      <div className="p-4">
        {/* ---------- HEADER ---------- */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Restaurant Tables</h1>
          <p className="text-sm text-slate-500">
            Manage seating capacity & availability (tenant-wise)
          </p>
        </div>

        {/* ---------- ADD FORM ---------- */}
        <div className="mb-6 bg-white border rounded-xl p-4 max-w-xl">
          <form
            className="grid grid-cols-1 md:grid-cols-4 gap-2 items-end"
            onSubmit={handleSubmit}
          >
            <div>
              <label className="text-sm">Table Name</label>
              <input
                list="table-names"
                className="w-full border rounded px-2 py-1"
                placeholder="A1 / T10 / VIP-1"
                value={form.name}
                disabled={loading}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
              />
              <datalist id="table-names">
                {tableNameSuggestions.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="text-sm">Type</label>
              <select
                className="w-full border rounded px-2 py-1"
                value={form.type}
                disabled={loading}
                onChange={(e) =>
                  setForm({ ...form, type: e.target.value })
                }
              >
                {TABLE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm">Capacity</label>
              <select
                className="w-full border rounded px-2 py-1"
                value={form.capacity}
                disabled={loading}
                onChange={(e) =>
                  setForm({
                    ...form,
                    capacity: Number(e.target.value),
                  })
                }
              >
                {CAPACITY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 text-white rounded px-4 py-2 disabled:opacity-50"
            >
              Add
            </button>
          </form>
        </div>

        {/* ---------- EMPTY STATE ---------- */}
        {!loading && tables.length === 0 && (
          <p className="text-slate-500">No tables created yet</p>
        )}

        {/* ---------- GRID ---------- */}
        {loading && <p>Loading tables...</p>}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {tables.map((t) => (
            <div
              key={t._id}
              className={`p-4 rounded-xl border text-center space-y-2 ${
                t.status === "AVAILABLE"
                  ? "bg-green-50 border-green-400"
                  : "bg-red-50 border-red-400"
              }`}
            >
              {editId === t._id ? (
                <>
                  <input
                    className="w-full border rounded px-2 py-1"
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        name: e.target.value,
                      })
                    }
                  />

                  <select
                    className="w-full border rounded px-2 py-1"
                    value={editForm.type}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        type: e.target.value,
                      })
                    }
                  >
                    {TABLE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>

                  <select
                    className="w-full border rounded px-2 py-1"
                    value={editForm.capacity}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        capacity: Number(e.target.value),
                      })
                    }
                  >
                    {CAPACITY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <div className="flex gap-2 justify-center">
                    <button
                      onClick={handleUpdate}
                      className="bg-green-600 text-white px-3 py-1 rounded"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditId(null)}
                      className="bg-gray-500 text-white px-3 py-1 rounded"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="font-bold">{t.name}</h3>
                  <p className="text-sm">Type: {t.type}</p>
                  <p className="text-sm">Capacity: {t.capacity}</p>

                  <select
                    value={t.status}
                    disabled={loading}
                    onChange={(e) =>
                      handleStatusChange(t._id, e.target.value)
                    }
                    className="border rounded px-2 py-1"
                  >
                    <option value="AVAILABLE">Available</option>
                    <option value="OCCUPIED">Occupied</option>
                  </select>

                  <div className="flex gap-2 justify-center">
                    <button
                      onClick={() => handleEdit(t)}
                      className="bg-blue-600 text-white px-3 py-1 rounded"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(t._id)}
                      className="bg-red-600 text-white px-3 py-1 rounded"
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
