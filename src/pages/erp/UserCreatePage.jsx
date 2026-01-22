
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import api from "../../services/axios";
import DashboardLayout from "../../layouts/DashboardLayout";


const ROLES = [
  "HOTEL_MANAGER",
  "RESTAURANT_MANAGER",
  "RECEPTIONIST",
  "CASHIER",
  "KITCHEN",
  "HOUSEKEEPING",
  "STORE_MANAGER",
  "ACCOUNTANT",
];

export default function UserCreatePage() {
  const { user } = useSelector((state) => state.auth);

  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
    tenant: "",
  });

  /**
   * 🔹 Load tenants ONLY for SUPER_ADMIN
   */
  useEffect(() => {
    if (user?.role === "SUPER_ADMIN") {
      loadTenants();
    }
  }, [user]);

  const loadTenants = async () => {
    try {
      const res = await api.get("/tenants");
      setTenants(res.data);
    } catch (err) {
      console.error("Failed to load tenants", err);
    }
  };

  /**
   * 🔹 Handle input
   */
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  /**
   * 🔹 Create User
   */
  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!form.role) {
    return alert("Role is required");
  }

  if (user.role === "SUPER_ADMIN" && !form.tenant) {
    return alert("Tenant is required");
  }

  try {
    setLoading(true);

    const payload = {
      name: form.name,
      email: form.email,
      password: form.password,
      role: form.role,
    };

    // 🔥 FIX HERE
    if (user.role === "SUPER_ADMIN") {
      payload.tenantId = form.tenant;
    }

    await api.post("/users", payload);

    alert("✅ User created successfully");

    setForm({
      name: "",
      email: "",
      password: "",
      role: "",
      tenant: "",
    });
  } catch (err) {
    console.error(err);
    alert(err.response?.data?.message || "User creation failed");
  } finally {
    setLoading(false);
  }
};


  return (
    <DashboardLayout>
    <div className="p-6 max-w-xl">
      <h1 className="text-2xl font-bold mb-6">Create User</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name */}
        <input
          name="name"
          placeholder="Full Name"
          value={form.name}
          onChange={handleChange}
          required
          className="w-full border px-3 py-2 rounded"
        />

        {/* Email */}
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
          className="w-full border px-3 py-2 rounded"
        />

        {/* Password */}
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
          className="w-full border px-3 py-2 rounded"
        />

        {/* Role */}
        <select
          name="role"
          value={form.role}
          onChange={handleChange}
          required
          className="w-full border px-3 py-2 rounded"
        >
          <option value="">Select Role</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        {/* Tenant (ONLY SUPER_ADMIN) */}
        {user?.role === "SUPER_ADMIN" && (
          <select
            name="tenant"
            value={form.tenant}
            onChange={handleChange}
            required
            className="w-full border px-3 py-2 rounded"
          >
            <option value="">Select Tenant</option>
            {tenants.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name}
              </option>
            ))}
          </select>
        )}

        <button
          disabled={loading}
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create User"}
        </button>
      </form>
    </div>
    </DashboardLayout>
  );
}
