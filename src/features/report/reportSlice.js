
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/axios";

/* =========================
   SALES REPORT
========================= */
export const fetchSalesReport = createAsyncThunk(
  "report/sales",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/reports/sales");
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data || {
          message: "Failed to load sales report",
        }
      );
    }
  }
);

/* =========================
   PROFIT & LOSS
========================= */
export const fetchProfitLoss = createAsyncThunk(
  "report/profit-loss",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/reports/profit-loss");
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data || {
          message: "Failed to load profit & loss",
        }
      );
    }
  }
);

/* =========================
   SLICE
========================= */
const reportSlice = createSlice({
  name: "report",
  initialState: {
    sales: [],
    profitLoss: {},

    salesLoading: false,
    profitLoading: false,

    salesError: null,
    profitError: null,
  },

  reducers: {
    /* 🔥 CLEAR ON TENANT CHANGE / LOGOUT */
    clearReports: (state) => {
      state.sales = [];
      state.profitLoss = {};
      state.salesError = null;
      state.profitError = null;
    },
  },

  extraReducers: (builder) => {
    builder

      /* -------- SALES REPORT -------- */
      .addCase(fetchSalesReport.pending, (state) => {
        state.salesLoading = true;
        state.salesError = null;
      })
      .addCase(fetchSalesReport.fulfilled, (state, action) => {
        state.salesLoading = false;
        state.sales = action.payload;
      })
      .addCase(fetchSalesReport.rejected, (state, action) => {
        state.salesLoading = false;
        state.salesError = action.payload?.message;
      })

      /* -------- PROFIT & LOSS -------- */
      .addCase(fetchProfitLoss.pending, (state) => {
        state.profitLoading = true;
        state.profitError = null;
      })
      .addCase(fetchProfitLoss.fulfilled, (state, action) => {
        state.profitLoading = false;
        state.profitLoss = action.payload;
      })
      .addCase(fetchProfitLoss.rejected, (state, action) => {
        state.profitLoading = false;
        state.profitError = action.payload?.message;
      });
  },
});

export const { clearReports } = reportSlice.actions;
export default reportSlice.reducer;
