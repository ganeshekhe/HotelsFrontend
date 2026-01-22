
import { useEffect, useState } from "react";
import api from "../../services/axios";
import DashboardLayout from "../../layouts/DashboardLayout";

export default function TenantPage() {
  const [tenants, setTenants] = useState([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchTenants = async () => {
    const res = await api.get("/tenants");
    setTenants(res.data);
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const createTenant = async () => {
    if (!name.trim()) return alert("Tenant name required");

    setLoading(true);
    await api.post("/tenants", { name });
    setName("");
    setLoading(false);
    fetchTenants();
  };

  const toggleTenant = async (id, isActive) => {
    await api.patch(`/tenants/${id}`, { isActive: !isActive });
    fetchTenants();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* HEADER */}
        <div>
          <h1 className="text-2xl font-bold">Tenant Management</h1>
          <p className="text-sm text-slate-500">
            SaaS Restaurants / Hotels Control Panel
          </p>
        </div>

        {/* CREATE TENANT */}
        <div className="flex gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tenant name"
            className="border rounded px-3 py-2 w-64"
          />
          <button
            onClick={createTenant}
            disabled={loading}
            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            Create Tenant
          </button>
        </div>

        {/* TENANT LIST */}
        <div className="rounded-lg border bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-100">
              <tr>
                <th className="text-left px-4 py-2">Name</th>
                <th className="text-left px-4 py-2">Status</th>
                <th className="px-4 py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((t) => (
                <tr key={t._id} className="border-t">
                  <td className="px-4 py-2">{t.name}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        t.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {t.isActive ? "ACTIVE" : "INACTIVE"}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-center">
                    <button
                      onClick={() => toggleTenant(t._id, t.isActive)}
                      className="text-indigo-600 hover:underline"
                    >
                      {t.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}

              {tenants.length === 0 && (
                <tr>
                  <td colSpan="3" className="text-center py-6 text-slate-400">
                    No tenants created yet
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
