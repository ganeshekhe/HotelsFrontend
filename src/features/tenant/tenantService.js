import api from "../../services/axios";

// CREATE TENANT
export const createTenantAPI = async (data) => {
  const res = await api.post("/tenants", data);
  return res.data;
};

// GET ALL TENANTS
export const fetchTenantsAPI = async () => {
  const res = await api.get("/tenants");
  return res.data;
};
