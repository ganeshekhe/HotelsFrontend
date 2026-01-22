
import { useEffect, useState } from "react";
import api from "../../services/axios";
import DashboardLayout from "../../layouts/DashboardLayout";

export default function PayrollPage() {
  const [workers, setWorkers] = useState([]);
  const [payrolls, setPayrolls] = useState([]);
  const [workerId, setWorkerId] = useState("");
  const [month, setMonth] = useState("");
  const [loading, setLoading] = useState(false);

  /* =========================
     LOAD WORKERS
  ========================= */
  const loadWorkers = async () => {
    const res = await api.get("/workers");
    setWorkers(res.data || []);
  };

  /* =========================
     LOAD PAYROLLS
  ========================= */
  const loadPayrolls = async () => {
    const res = await api.get("/payroll");
    setPayrolls(res.data || []);
  };

  useEffect(() => {
    loadWorkers();
    loadPayrolls();
  }, []);

  /* =========================
     GENERATE PAYROLL
  ========================= */
  const generatePayroll = async () => {
    if (!workerId || !month) {
      alert("Select worker & month");
      return;
    }

    try {
      setLoading(true);
      await api.post("/payroll/generate", {
        workerId,
        month, // YYYY-MM
      });
      await loadPayrolls();
    } catch (err) {
      alert(err.response?.data?.message || "Payroll error");
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     PRINT SALARY SLIP (ERP)
  ========================= */
  const handlePrintPayroll = (p) => {
    const win = window.open("", "", "width=800,height=600");

    win.document.write(`
      <html>
        <head>
          <title>Salary Slip</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
            }
            h2 {
              text-align: center;
              margin-bottom: 10px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
            }
            td, th {
              border: 1px solid #333;
              padding: 8px;
              font-size: 14px;
            }
            .right {
              text-align: right;
            }
            .bold {
              font-weight: bold;
            }
            .center {
              text-align: center;
            }
          </style>
        </head>

        <body>
          <h2>Salary Slip</h2>

          <p><b>Employee Name:</b> ${p.worker?.name || "-"}</p>
          <p><b>Role:</b> ${p.worker?.role || "-"}</p>
          <p><b>Month:</b> ${p.month}</p>

          <table>
            <tr>
              <td>Present Days</td>
              <td class="right">${p.presentDays}</td>
            </tr>
            <tr>
              <td>Half Days</td>
              <td class="right">${p.halfDays}</td>
            </tr>
            <tr>
              <td>Total Days</td>
              <td class="right">${p.totalDays}</td>
            </tr>
            <tr>
              <td>Per Day Salary</td>
              <td class="right">₹${p.perDaySalary}</td>
            </tr>
            <tr class="bold">
              <td>Net Salary</td>
              <td class="right">₹${p.netSalary}</td>
            </tr>
          </table>

          <p style="margin-top:30px;">
            Generated On: ${new Date(p.createdAt).toLocaleDateString()}
          </p>

          <div style="margin-top:60px; display:flex; justify-content:space-between;">
            <div>
              _______________________<br/>
              Employee Signature
            </div>
            <div>
              _______________________<br/>
              Authorised Signatory
            </div>
          </div>
        </body>
      </html>
    `);

    win.document.close();
    win.focus();
    win.print();
    win.close();
  };

  return (
    <DashboardLayout>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">
          Payroll Management
        </h1>

        {/* ================= GENERATE PAYROLL ================= */}
        <div className="bg-white p-4 rounded shadow mb-6 flex gap-4 items-end">
          <div className="flex flex-col">
            <label className="text-sm mb-1">Worker</label>
            <select
              className="border px-3 py-2 rounded"
              value={workerId}
              onChange={(e) => setWorkerId(e.target.value)}
            >
              <option value="">Select Worker</option>
              {workers.map((w) => (
                <option key={w._id} value={w._id}>
                  {w.name} ({w.role})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-sm mb-1">Month</label>
            <input
              type="month"
              className="border px-3 py-2 rounded"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            />
          </div>

          <button
            disabled={loading}
            onClick={generatePayroll}
            className="bg-indigo-600 text-white px-5 py-2 rounded"
          >
            {loading ? "Generating..." : "Generate Payroll"}
          </button>
        </div>

        {/* ================= PAYROLL LIST ================= */}
        <div className="overflow-x-auto bg-white rounded shadow">
          <table className="w-full border-collapse">
            <thead className="bg-slate-100">
              <tr>
                <th className="border px-4 py-2 text-left">Worker</th>
                <th className="border px-4 py-2">Month</th>
                <th className="border px-4 py-2">Present</th>
                <th className="border px-4 py-2">Half</th>
                <th className="border px-4 py-2">Total</th>
                <th className="border px-4 py-2">Net Salary</th>
                <th className="border px-4 py-2">Action</th>
              </tr>
            </thead>

            <tbody>
              {payrolls.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50">
                  <td className="border px-4 py-2 font-medium">
                    {p.worker?.name}
                  </td>
                  <td className="border px-4 py-2 text-center">
                    {p.month}
                  </td>
                  <td className="border px-4 py-2 text-center">
                    {p.presentDays}
                  </td>
                  <td className="border px-4 py-2 text-center">
                    {p.halfDays}
                  </td>
                  <td className="border px-4 py-2 text-center font-semibold">
                    {p.totalDays}
                  </td>
                  <td className="border px-4 py-2 text-center font-bold text-green-600">
                    ₹{p.netSalary}
                  </td>
                  <td className="border px-4 py-2 text-center">
                    <button
                      onClick={() => handlePrintPayroll(p)}
                      className="text-indigo-600 font-medium hover:underline"
                    >
                      Print Slip
                    </button>
                  </td>
                </tr>
              ))}

              {payrolls.length === 0 && (
                <tr>
                  <td
                    colSpan="7"
                    className="text-center py-6 text-slate-400"
                  >
                    No payroll generated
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
