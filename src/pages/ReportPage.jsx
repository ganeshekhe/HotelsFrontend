
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchSalesReport,
  fetchProfitLoss,
} from "../features/report/reportSlice";
import DashboardLayout from "../layouts/DashboardLayout";

export default function ReportPage() {
  const dispatch = useDispatch();

  const {
    sales = [],
    profitLoss = {},
    salesLoading,
    profitLoading,
    salesError,
    profitError,
  } = useSelector((s) => s.report);

  const [range, setRange] = useState("daily");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  /* =========================
     FETCH REPORTS
  ========================= */
  useEffect(() => {
    dispatch(fetchSalesReport());
    dispatch(fetchProfitLoss());
  }, [dispatch, range]);

  /* =========================
     EXPORT
  ========================= */
  const handleExportExcel = () =>
    window.open("http://localhost:5000/api/reports/export/excel");

  const handleExportPDF = () =>
    window.open("http://localhost:5000/api/reports/export/pdf");

  /* =========================
     SAFE DATE PARSER
  ========================= */
  const parseReportDate = (id) => {
    if (id.length === 4) return new Date(`${id}-01-01`);
    if (id.length === 7) return new Date(`${id}-01`);
    return new Date(id);
  };

  /* =========================
     FILTER SALES
  ========================= */
  const filteredSales = sales.filter((s) => {
    if (!startDate && !endDate) return true;

    const saleDate = parseReportDate(s._id);

    if (startDate && saleDate < new Date(startDate)) return false;
    if (endDate && saleDate > new Date(endDate)) return false;

    return true;
  });

  const loading = salesLoading || profitLoading;

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold mb-6">
        📊 Reports & Analytics
      </h1>

      {/* ================= RANGE ================= */}
      <div className="flex flex-col md:flex-row md:items-center md:gap-4 mb-6">
        <div className="flex items-center gap-2 mb-2 md:mb-0">
          <label className="font-semibold">View Report:</label>
          {["daily", "monthly", "yearly"].map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-4 py-1 rounded transition ${
                range === r
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 hover:bg-gray-300"
              }`}
            >
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>

        {/* DATE FILTER */}
        <div className="flex items-center gap-2">
          <input
            type="date"
            className="border p-2 rounded"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <span className="font-semibold">to</span>
          <input
            type="date"
            className="border p-2 rounded"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      {loading && <p className="mb-4">Loading reports...</p>}

      {(salesError || profitError) && (
        <p className="text-red-600 mb-4">
          {salesError || profitError}
        </p>
      )}

      {/* ================= PROFIT ================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="border p-4 rounded bg-white shadow">
          <h2 className="font-semibold text-lg mb-2">
            Profit & Loss (ERP)
          </h2>

          <p>
            Total Sales: ₹
            {(profitLoss.totalSales || 0).toFixed(2)}
          </p>

          <p>
            Material Cost: ₹
            {(profitLoss.totalMaterialCost || 0).toFixed(2)}
          </p>

          <p className="text-orange-600 font-medium">
            Waste Cost: ₹
            {(profitLoss.totalWasteCost || 0).toFixed(2)}
          </p>

          <hr className="my-2" />

          <p
            className={`font-bold text-lg ${
              profitLoss.profitStatus === "PROFIT"
                ? "text-green-600"
                : "text-red-600"
            }`}
          >
            Net {profitLoss.profitStatus || "PROFIT"}: ₹
            {(profitLoss.netProfit || 0).toFixed(2)}
          </p>
        </div>

        <div className="border p-4 rounded bg-white shadow">
          <h2 className="font-semibold text-lg mb-2">
            Export Options
          </h2>

          <button
            onClick={handleExportExcel}
            className="bg-green-600 text-white px-4 py-2 rounded mr-2 hover:bg-green-700"
          >
            Export Excel
          </button>

          <button
            onClick={handleExportPDF}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Export PDF
          </button>
        </div>
      </div>

      {/* ================= SALES TABLE ================= */}
      <h2 className="text-xl font-semibold mb-2 capitalize">
        {range} Sales Summary
      </h2>

      <div className="overflow-x-auto rounded-lg shadow">
        <table className="min-w-full border bg-white">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 border">Date</th>
              <th className="p-2 border text-right">
                Orders
              </th>
              <th className="p-2 border text-right">
                Sales (₹)
              </th>
              <th className="p-2 border text-right">
                GST (₹)
              </th>
              <th className="p-2 border text-right">
                Discount (₹)
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredSales.map((s) => (
              <tr key={s._id}>
                <td className="p-2 border">{s._id}</td>
                <td className="p-2 border text-right">
                  {s.count}
                </td>
                <td className="p-2 border text-right">
                  ₹{s.totalSales.toFixed(2)}
                </td>
                <td className="p-2 border text-right">
                  ₹{s.totalGST.toFixed(2)}
                </td>
                <td className="p-2 border text-right">
                  ₹{s.totalDiscount.toFixed(2)}
                </td>
              </tr>
            ))}

            {filteredSales.length === 0 && (
              <tr>
                <td
                  colSpan="5"
                  className="text-center p-6 text-slate-400"
                >
                  No data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
