import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { createTenantAPI, fetchTenantsAPI } from "./tenantService";

export const fetchTenants = createAsyncThunk(
  "tenant/fetchAll",
  fetchTenantsAPI
);

export const createTenant = createAsyncThunk(
  "tenant/create",
  createTenantAPI
);

const tenantSlice = createSlice({
  name: "tenant",
  initialState: {
    tenants: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // GET
      .addCase(fetchTenants.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchTenants.fulfilled, (state, action) => {
        state.loading = false;
        state.tenants = action.payload;
      })

      // CREATE
      .addCase(createTenant.fulfilled, (state, action) => {
        state.tenants.unshift(action.payload);
      });
  },
});

export default tenantSlice.reducer;
