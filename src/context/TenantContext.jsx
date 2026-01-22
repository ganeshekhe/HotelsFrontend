
import { createContext, useContext, useState } from "react";
import api from "../services/axios";

const TenantContext = createContext(null);

export const TenantProvider = ({ children }) => {
  const [tenant, setTenant] = useState(() => {
    try {
      const stored = localStorage.getItem("tenant");
      return stored ? JSON.parse(stored) : null;
    } catch {
      localStorage.removeItem("tenant");
      return null;
    }
  });

  const selectTenant = (tenantData) => {
    if (!tenantData) return;

    setTenant(tenantData);
    localStorage.setItem("tenant", JSON.stringify(tenantData));

    // 🔐 Sync axios tenant header
    api.defaults.headers.common["x-tenant-id"] = tenantData._id;
  };

  const clearTenant = () => {
    setTenant(null);
    localStorage.removeItem("tenant");

    // 🔥 Clear axios tenant header
    delete api.defaults.headers.common["x-tenant-id"];
  };

  return (
    <TenantContext.Provider
      value={{
        tenant,
        tenantId: tenant?._id || null,
        hasTenant: !!tenant,
        selectTenant,
        clearTenant,
      }}
    >
      {children}
    </TenantContext.Provider>
  );
};

export const useTenant = () => {
  const ctx = useContext(TenantContext);
  if (!ctx) {
    throw new Error("useTenant must be used within TenantProvider");
  }
  return ctx;
};
