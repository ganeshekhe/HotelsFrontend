import { useEffect, useState } from "react";
import api from "../../services/axios";
import DashboardLayout from "../../layouts/DashboardLayout";

export default function TenantProfile() {
  const [form, setForm] = useState({
    name: "",
    address: "",
    gstNumber: "",
    footerNote: "",
  });

  const [logo, setLogo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  /* =========================
     FETCH TENANT PROFILE
  ========================= */
  const fetchProfile = async () => {
    try {
      const res = await api.get("/tenants/profile");
      setForm({
        name: res.data.name || "",
        address: res.data.address || "",
        gstNumber: res.data.gstNumber || "",
        footerNote: res.data.footerNote || "",
      });
    } catch (err) {
      console.error("Fetch tenant profile error:", err);
      alert("Failed to load tenant profile");
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  /* =========================
     SUBMIT UPDATE
  ========================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      return alert("Hotel name is required");
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("address", form.address);
      formData.append("gstNumber", form.gstNumber);
      formData.append("footerNote", form.footerNote);

      if (logo) {
        formData.append("logo", logo);
      }

      await api.put("/tenants/profile", formData);

      alert("Tenant profile updated successfully");
      setLogo(null);
    } catch (err) {
      console.error("Update tenant profile error:", err);
      alert("Failed to update tenant profile");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <DashboardLayout>
        <div className="p-6">Loading tenant profile...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl space-y-6">

        {/* HEADER */}
        <div>
          <h1 className="text-2xl font-bold">Hotel Profile</h1>
          <p className="text-sm text-slate-500">
            Update hotel branding details used in bills & reports
          </p>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 bg-white border rounded-lg p-6"
        >
          <div>
            <label className="block text-sm font-medium mb-1">
              Hotel Name
            </label>
            <input
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              className="w-full border rounded px-3 py-2"
              placeholder="Hotel / Restaurant Name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Address
            </label>
            <textarea
              value={form.address}
              onChange={(e) =>
                setForm({ ...form, address: e.target.value })
              }
              className="w-full border rounded px-3 py-2"
              placeholder="Hotel address"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              GST Number
            </label>
            <input
              value={form.gstNumber}
              onChange={(e) =>
                setForm({ ...form, gstNumber: e.target.value })
              }
              className="w-full border rounded px-3 py-2"
              placeholder="GSTIN"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Bill Footer Note
            </label>
            <input
              value={form.footerNote}
              onChange={(e) =>
                setForm({ ...form, footerNote: e.target.value })
              }
              className="w-full border rounded px-3 py-2"
              placeholder="Thank you visit again"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Hotel Logo
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setLogo(e.target.files[0])}
            />
            <p className="text-xs text-slate-500 mt-1">
              Logo will appear on printed bills
            </p>
          </div>

          <div className="pt-4">
            <button
              disabled={loading}
              className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700 disabled:opacity-60"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
