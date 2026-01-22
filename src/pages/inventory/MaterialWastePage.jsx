

import { useEffect, useState, useMemo, useRef } from "react";
import api from "../../services/axios";
import DashboardLayout from "../../layouts/DashboardLayout";

const WASTE_REASONS = [
  { value: "SPOILED", label: "Spoiled / खराब" },
  { value: "BURNT", label: "Burnt / जळालं" },
  { value: "EXPIRED", label: "Expired" },
  { value: "CANCELLED_ORDER", label: "Cancelled Order" },
  { value: "OTHER", label: "Other" },
];

const reasonLabel = (value) =>
  WASTE_REASONS.find((r) => r.value === value)?.label || value;

export default function MaterialWastePage() {
  const [materials, setMaterials] = useState([]);
  const [wasteList, setWasteList] = useState([]);
  const [loading, setLoading] = useState(false);
  const printRef = useRef(null);

  const [form, setForm] = useState({
    materialId: "",
    quantity: "",
    reason: "",
    note: "",
  });

  const selectedMaterial = useMemo(
    () => materials.find((m) => m._id === form.materialId),
    [materials, form.materialId]
  );

  /* =========================
     LOAD MATERIALS
  ========================= */
  const loadMaterials = async () => {
    const res = await api.get("/materials");
    setMaterials(res.data || []);
  };

  /* =========================
     LOAD WASTE LIST
  ========================= */
  const loadWaste = async () => {
    const res = await api.get("/material-waste");
    setWasteList(res.data || []);
  };

  useEffect(() => {
    loadMaterials();
    loadWaste();
  }, []);

  /* =========================
     TOTAL WASTE COST
  ========================= */
  const totalWasteCost = useMemo(() => {
    return wasteList.reduce(
      (sum, w) => sum + Number(w.totalCost || 0),
      0
    );
  }, [wasteList]);

  /* =========================
     FORM CHANGE
  ========================= */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  /* =========================
     SUBMIT WASTE
  ========================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.materialId || !form.quantity || !form.reason) {
      alert("Material, Quantity & Reason required");
      return;
    }

    if (
      selectedMaterial &&
      Number(form.quantity) > selectedMaterial.currentStock
    ) {
      alert("Quantity exceeds available stock");
      return;
    }

    try {
      setLoading(true);

      await api.post("/material-waste", {
        materialId: form.materialId,
        quantity: Number(form.quantity),
        reason: form.reason,
        note: form.note,
      });

      setForm({
        materialId: "",
        quantity: "",
        reason: "",
        note: "",
      });

      await loadMaterials();
      await loadWaste();
    } catch (err) {
      alert(err.response?.data?.message || "Waste error");
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     PRINT
  ========================= */
  const handlePrint = () => {
    if (!printRef.current) return;

    const printContent = printRef.current.innerHTML;
    const win = window.open("", "", "width=900,height=650");

    win.document.write(`
      <html>
        <head>
          <title>Material Waste Report</title>
          <style>
            body { font-family: Arial; padding: 20px; }
            h1 { text-align: center; margin-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #333; padding: 8px; font-size: 12px; }
            th { background: #f3f3f3; }
            .total { text-align: right; font-weight: bold; margin-top: 10px; }
          </style>
        </head>
        <body>
          <h1>Material Waste Report</h1>
          ${printContent}
        </body>
      </html>
    `);

    win.document.close();
    win.print();
    win.close();
  };

  return (
    <DashboardLayout>
      <div className="p-6">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">
              Material Waste Management
            </h1>
            <p className="text-sm text-slate-500">
              ERP level wastage control & reporting
            </p>
          </div>

          <button
            onClick={handlePrint}
            className="bg-red-600 text-white px-5 py-2 rounded"
          >
            🖨️ Print Waste Report
          </button>
        </div>

        {/* ADD WASTE */}
        <div className="bg-white border rounded-xl shadow p-6 mb-8 max-w-3xl">
          <h2 className="font-semibold text-lg mb-4">
            Add Waste Entry
          </h2>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <select
              name="materialId"
              value={form.materialId}
              onChange={handleChange}
              className="border rounded px-3 py-2"
            >
              <option value="">Select Material</option>
              {materials.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name} (Stock: {m.currentStock} {m.unit})
                </option>
              ))}
            </select>

            <input
              type="number"
              name="quantity"
              value={form.quantity}
              onChange={handleChange}
              max={selectedMaterial?.currentStock || ""}
              step="0.001"
              placeholder="Quantity"
              className="border rounded px-3 py-2"
            />

            <select
              name="reason"
              value={form.reason}
              onChange={handleChange}
              className="border rounded px-3 py-2"
            >
              <option value="">Select Reason</option>
              {WASTE_REASONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>

            <input
              type="text"
              name="note"
              value={form.note}
              onChange={handleChange}
              placeholder="Note"
              className="border rounded px-3 py-2"
            />

            {/* MATERIAL PREVIEW */}
            {selectedMaterial && (
              <div className="md:col-span-2 text-sm text-slate-600 bg-slate-50 p-3 rounded">
                Stock: {selectedMaterial.currentStock}{" "}
                {selectedMaterial.unit} | Price: ₹
                {selectedMaterial.pricePerUnit}
              </div>
            )}

            <div className="md:col-span-2 flex justify-end">
              <button
                disabled={loading}
                className="bg-red-600 text-white px-6 py-2 rounded disabled:opacity-60"
              >
                {loading ? "Saving..." : "Save Waste"}
              </button>
            </div>
          </form>
        </div>

        {/* REPORT */}
        <div ref={printRef} className="bg-white border rounded-xl shadow">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Material</th>
                <th className="px-4 py-3 text-right">Qty</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3 text-right">Cost</th>
              </tr>
            </thead>
            <tbody>
              {wasteList.map((w) => (
                <tr key={w._id} className="border-t">
                  <td className="px-4 py-2">
                    {new Date(w.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-2">
                    {w.material?.name}
                  </td>
                  <td className="px-4 py-2 text-right">
                    {w.quantity} {w.material?.unit}
                  </td>
                  <td className="px-4 py-2">
                    {reasonLabel(w.reason)}
                  </td>
                  <td className="px-4 py-2 text-right font-semibold text-red-600">
                    ₹{Number(w.totalCost || 0).toFixed(2)}
                  </td>
                </tr>
              ))}
              {wasteList.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-4 text-center text-slate-400">
                    No waste entries
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="p-3 text-right font-bold">
            Total Waste Cost: ₹{totalWasteCost.toFixed(2)}
          </div>
        </div>

        <p className="text-xs text-slate-500 mt-4">
          ✔ Waste automatically deducts stock & impacts Profit/Loss
        </p>
      </div>
    </DashboardLayout>
  );
}
