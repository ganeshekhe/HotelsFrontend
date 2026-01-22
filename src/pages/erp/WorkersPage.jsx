
import { useEffect, useState } from "react";
import api from "../../services/axios";
import DashboardLayout from "../../layouts/DashboardLayout";

export default function WorkersPage() {
  const [workers, setWorkers] = useState([]);
  const [form, setForm] = useState({
    name: "",
    role: "KITCHEN",
    salaryType: "MONTHLY",
    salaryAmount: "",
    joiningDate: "",
  });
  const [loading, setLoading] = useState(false);

  // Load workers from backend
  const loadWorkers = async () => {
    try {
      const res = await api.get("/workers");
      setWorkers(res.data || []);
    } catch (err) {
      console.error("Error loading workers:", err);
    }
  };

  useEffect(() => {
    loadWorkers();
  }, []);

  const submit = async () => {
    if (!form.name || !form.salaryAmount || !form.joiningDate) {
      alert("Please fill all required fields");
      return;
    }

    try {
      setLoading(true);
      await api.post("/workers", form);
      setForm({
        name: "",
        role: "KITCHEN",
        salaryType: "MONTHLY",
        salaryAmount: "",
        joiningDate: "",
      });
      loadWorkers();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error adding worker");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">Workers Management</h1>

        {/* Add Worker Form */}
        <div className="bg-white p-6 rounded shadow-md flex flex-col md:flex-row gap-4 items-end">
          <input
            type="text"
            placeholder="Worker Name"
            className="border border-gray-300 px-4 py-2 rounded flex-1"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <select
            className="border border-gray-300 px-4 py-2 rounded"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option value="KITCHEN">Kitchen</option>
            <option value="WAITER">Waiter</option>
            <option value="HOUSEKEEPING">Housekeeping</option>
            <option value="CASHIER">Cashier</option>
          </select>

          <select
            className="border border-gray-300 px-4 py-2 rounded"
            value={form.salaryType}
            onChange={(e) => setForm({ ...form, salaryType: e.target.value })}
          >
            <option value="MONTHLY">Monthly</option>
            <option value="DAILY">Daily</option>
            <option value="HOURLY">Hourly</option>
          </select>

          <input
            type="number"
            placeholder="Salary Amount"
            className="border border-gray-300 px-4 py-2 rounded w-32"
            value={form.salaryAmount}
            onChange={(e) =>
              setForm({ ...form, salaryAmount: e.target.value })
            }
          />

          <input
            type="date"
            className="border border-gray-300 px-4 py-2 rounded"
            value={form.joiningDate}
            onChange={(e) =>
              setForm({ ...form, joiningDate: e.target.value })
            }
          />

          <button
            onClick={submit}
            disabled={loading}
            className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700 transition"
          >
            {loading ? "Adding..." : "Add Worker"}
          </button>
        </div>

        {/* Workers List */}
        <div className="overflow-x-auto bg-white rounded shadow-md">
          <table className="w-full table-auto border-collapse">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="border px-4 py-2 text-left">Name</th>
                <th className="border px-4 py-2 text-left">Role</th>
                <th className="border px-4 py-2 text-left">Salary Type</th>
                <th className="border px-4 py-2 text-right">Salary Amount</th>
                <th className="border px-4 py-2 text-left">Joining Date</th>
              </tr>
            </thead>
            <tbody>
              {workers.length > 0 ? (
                workers.map((w) => (
                  <tr
                    key={w._id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="border px-4 py-2">{w.name}</td>
                    <td className="border px-4 py-2">{w.role}</td>
                    <td className="border px-4 py-2">{w.salaryType}</td>
                    <td className="border px-4 py-2 text-right font-semibold">
                      ₹{w.salaryAmount}
                    </td>
                    <td className="border px-4 py-2">
                      {new Date(w.joiningDate).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="5"
                    className="text-center py-6 text-gray-400 font-medium"
                  >
                    No workers found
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
