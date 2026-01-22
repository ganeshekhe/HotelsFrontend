
import { useEffect, useState, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchMaterials,
  createMaterial,
  updateMaterial,
  deleteMaterial,
} from "../features/material/materialSlice";
import DashboardLayout from "../layouts/DashboardLayout";
import api from "../services/axios";

export default function MaterialPage() {
  const dispatch = useDispatch();
  const printRef = useRef(null);

  const { materials = [], loading } = useSelector(
    (state) => state.material
  );

  /* =========================
     TENANT BRANDING
  ========================= */
  const [tenant, setTenant] = useState({
    name: "",
    address: "",
    gstNumber: "",
  });

  /* =========================
     FORM STATE
  ========================= */
  const [form, setForm] = useState({
    name: "",
    unit: "",
    currentStock: 0,
    reorderLevel: 5,
    pricePerUnit: 0,
  });
  const [editingId, setEditingId] = useState(null);

  /* =========================
     FETCH MATERIALS
  ========================= */
  useEffect(() => {
    dispatch(fetchMaterials());
    fetchTenantProfile();
  }, [dispatch]);

  /* =========================
     FETCH TENANT PROFILE
  ========================= */
  const fetchTenantProfile = async () => {
    try {
      const res = await api.get("/tenants/profile");
      setTenant({
        name: res.data.name || "",
        address: res.data.address || "",
        gstNumber: res.data.gstNumber || "",
      });
    } catch (err) {
      console.error("Fetch tenant profile failed", err);
    }
  };

  /* =========================
     TOTAL STOCK VALUE
  ========================= */
  const totalStockValue = useMemo(() => {
    return materials.reduce((sum, m) => {
      const stock = Number(m.currentStock) || 0;
      const price = Number(m.pricePerUnit) || 0;
      return sum + stock * price;
    }, 0);
  }, [materials]);

  /* =========================
     HANDLERS
  ========================= */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({
      ...form,
      [name]:
        name === "name" || name === "unit"
          ? value
          : Number(value),
    });
  };

  const resetForm = () => {
    setForm({
      name: "",
      unit: "",
      currentStock: 0,
      reorderLevel: 5,
      pricePerUnit: 0,
    });
    setEditingId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.unit.trim()) return;

    const payload = {
      name: form.name.trim().toLowerCase(),
      unit: form.unit.trim().toLowerCase(),
      reorderLevel: Number(form.reorderLevel) || 0,
      pricePerUnit: Number(form.pricePerUnit) || 0,
    };

    // 🔥 IMPORTANT: stock only on CREATE
    if (!editingId) {
      payload.currentStock = Number(form.currentStock) || 0;
      dispatch(createMaterial(payload));
    } else {
      dispatch(updateMaterial({ id: editingId, updateData: payload }));
    }

    resetForm();
  };

  const handleEdit = (m) => {
    setEditingId(m._id);
    setForm({
      name: m.name,
      unit: m.unit,
      currentStock: m.currentStock, // readonly in UI
      reorderLevel: m.reorderLevel,
      pricePerUnit: m.pricePerUnit,
    });
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this material?")) {
      dispatch(deleteMaterial(id));
    }
  };

  /* =========================
     PRINT REPORT
  ========================= */
  const handlePrint = () => {
    if (!printRef.current) return;

    const printContent = printRef.current.innerHTML;
    const win = window.open("", "", "width=900,height=650");
    win.document.write(`
      <html>
        <head>
          <title>Stock Report</title>
          <style>
            body { font-family: Arial; padding: 20px; }
            h1,h2 { text-align: center; margin: 0; }
            p { text-align: center; margin: 2px 0; font-size: 12px; }
            table { width: 100%; border-collapse: collapse; margin-top: 12px; }
            th, td { border: 1px solid #333; padding: 8px; font-size: 12px; }
            th { background: #f3f3f3; }
          </style>
        </head>
        <body>
          <h1>${tenant.name || "Restaurant"}</h1>
          ${tenant.address ? `<p>${tenant.address}</p>` : ""}
          ${tenant.gstNumber ? `<p>GST: ${tenant.gstNumber}</p>` : ""}
          <h2>Stock Report</h2>
          ${printContent}
        </body>
      </html>
    `);
    win.document.close();
    win.print();
    win.close();
  };

  /* =========================
     UI
  ========================= */
  return (
    <DashboardLayout>
      {/* HEADER */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">
            Raw Materials / Stock
          </h1>
          <p className="text-sm text-slate-500">
            Track stock with value and reorder alerts
          </p>
        </div>
        <button
          onClick={handlePrint}
          className="bg-indigo-600 text-white px-4 py-2 rounded"
        >
          Print Stock Report
        </button>
      </div>

      {/* TOTAL VALUE */}
      <div className="mb-6 rounded-xl bg-green-50 border p-4">
        <p className="text-sm text-green-700">
          Total Stock Value
        </p>
        <p className="text-2xl font-bold text-green-800">
          ₹{totalStockValue.toFixed(2)}
        </p>
      </div>

      {/* FORM */}
      {/* <div className="mb-6 bg-white border rounded-xl p-5">
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end"
        ><div>
          <label className="text-xs text-slate-500">
              Material Name 
            </label>

<input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Material"
            className="border rounded px-3 py-2"
            required
          />
        </div>
          <div>
            <label className="text-xs text-slate-500">
              Unit
            </label>
          <input
            name="unit"
            value={form.unit}
            onChange={handleChange}
            placeholder="kg, L, pcs"
            className="border rounded px-3 py-2"
            required
          />
          </div>
          <div>
            <label className="text-xs text-slate-500">
              Stock Quantity
            </label>
          <input
            type="number"
            name="currentStock"
            value={form.currentStock}
            onChange={handleChange}
            disabled={!!editingId}
            className="border rounded px-3 py-2"
          />
          </div>
          <div> 
            <label className="text-xs text-slate-500">
              Record Alert
            </label>
          <input
            type="number"
            name="reorderLevel"
            value={form.reorderLevel}
            onChange={handleChange}
            className="border rounded px-3 py-2"
          />
          </div>
          <div>
            <label className="text-xs text-slate-500">
              Price Per Unit
            </label>
          <input
            type="number"
            name="pricePerUnit"
            value={form.pricePerUnit}
            onChange={handleChange}
            className="border rounded px-3 py-2"
          />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 text-white px-4 py-2 rounded disabled:opacity-60"
          >
            {editingId ? "Update" : "Add"}
          </button>
        </form>
      </div> */}
<div className="mb-6 bg-white border rounded-xl p-5 shadow-sm">
  <h2 className="text-lg font-semibold mb-4 text-slate-700">
    Material Master Entry
  </h2>

  <form
    onSubmit={handleSubmit}
    className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end"
  >
    {/* MATERIAL NAME */}
    <div>
      <label className="text-xs font-medium text-slate-600">
        Material Name <span className="text-red-500">*</span>
      </label>
      <input
        name="name"
        value={form.name}
        onChange={handleChange}
        placeholder="e.g. Rice, Cooking Oil, Sugar"
        className="border rounded px-3 py-2 w-full focus:ring-2 focus:ring-indigo-500"
        required
      />
      <p className="text-[11px] text-slate-400 mt-1">
        Unique raw material name used in recipes & stock
      </p>
    </div>

    {/* UNIT */}
    <div>
      <label className="text-xs font-medium text-slate-600">
        Unit of Measurement <span className="text-red-500">*</span>
      </label>
      <input
        name="unit"
        value={form.unit}
        onChange={handleChange}
        placeholder="kg / litre / pcs"
        className="border rounded px-3 py-2 w-full focus:ring-2 focus:ring-indigo-500"
        required
      />
      <p className="text-[11px] text-slate-400 mt-1">
        Used for inventory & costing calculation
      </p>
    </div>

    {/* OPENING STOCK */}
    <div>
      <label className="text-xs font-medium text-slate-600">
        Opening Stock Quantity
      </label>
      <input
        type="number"
        name="currentStock"
        value={form.currentStock}
        onChange={handleChange}
        disabled={!!editingId}
        className="border rounded px-3 py-2 w-full disabled:bg-slate-100"
      />
      <p className="text-[11px] text-slate-400 mt-1">
        Editable only while creating material
      </p>
    </div>

    {/* REORDER LEVEL */}
    <div>
      <label className="text-xs font-medium text-slate-600">
        Reorder Alert Level
      </label>
      <input
        type="number"
        name="reorderLevel"
        value={form.reorderLevel}
        onChange={handleChange}
        className="border rounded px-3 py-2 w-full focus:ring-2 focus:ring-indigo-500"
      />
      <p className="text-[11px] text-slate-400 mt-1">
        ERP alert when stock goes below this level
      </p>
    </div>

    {/* PRICE */}
    <div>
      <label className="text-xs font-medium text-slate-600">
        Purchase Price / Unit (₹)
      </label>
      <input
        type="number"
        name="pricePerUnit"
        value={form.pricePerUnit}
        onChange={handleChange}
        className="border rounded px-3 py-2 w-full focus:ring-2 focus:ring-indigo-500"
      />
      <p className="text-[11px] text-slate-400 mt-1">
        Used in stock valuation & P/L report
      </p>
    </div>

    {/* ACTION */}
    <button
      type="submit"
      disabled={loading}
      className="bg-indigo-600 text-white px-4 py-2 rounded font-medium hover:bg-indigo-700 disabled:opacity-60"
    >
      {editingId ? "Update Material" : "Add Material"}
    </button>
  </form>
</div>

      {/* TABLE */}
      <div ref={printRef} className="bg-white border rounded-xl overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-2">Name</th>
              <th className="p-2">Unit</th>
              <th className="p-2">Stock</th>
              <th className="p-2">Price</th>
              <th className="p-2">Total</th>
              <th className="p-2">Reorder</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {materials.map((m) => {
              const lowStock = m.currentStock <= m.reorderLevel;
              return (
                <tr
                  key={m._id}
                  className={`border-t ${
                    lowStock ? "bg-red-50" : ""
                  }`}
                >
                  <td className="p-2 capitalize">{m.name}</td>
                  <td className="p-2">{m.unit}</td>
                  <td className="p-2">{m.currentStock}</td>
                  <td className="p-2">₹{m.pricePerUnit}</td>
                  <td className="p-2 font-semibold">
                    ₹{(m.currentStock * m.pricePerUnit).toFixed(2)}
                  </td>
                  <td className="p-2">
                    {lowStock && (
                      <span className="text-red-600 font-semibold">
                        LOW
                      </span>
                    )}
                  </td>
                  <td className="p-2 space-x-2">
                    <button
                      onClick={() => handleEdit(m)}
                      className="text-indigo-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(m._id)}
                      className="text-red-600"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
            {materials.length === 0 && (
              <tr>
                <td colSpan="7" className="p-4 text-center text-slate-400">
                  No materials found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
