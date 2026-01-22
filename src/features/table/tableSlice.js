
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/axios";

/* =========================
   🔹 FETCH TABLES
========================= */
export const fetchTables = createAsyncThunk(
  "table/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/tables");
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data || { message: "Failed to fetch tables" }
      );
    }
  }
);

/* =========================
   🔹 CREATE TABLE
========================= */
export const createTable = createAsyncThunk(
  "table/create",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await api.post("/tables", payload);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data || { message: "Failed to create table" }
      );
    }
  }
);

/* =========================
   🔹 UPDATE TABLE
========================= */
export const updateTable = createAsyncThunk(
  "table/update",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/tables/${id}`, data);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data || { message: "Failed to update table" }
      );
    }
  }
);

/* =========================
   🔹 DELETE TABLE
========================= */
export const deleteTable = createAsyncThunk(
  "table/delete",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/tables/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(
        err.response?.data || { message: "Failed to delete table" }
      );
    }
  }
);

/* =========================
   🔹 SLICE
========================= */
const tableSlice = createSlice({
  name: "table",
  initialState: {
    tables: [],
    loading: false,
    error: null,
  },
  reducers: {
    // 🔥 REALTIME SOCKET UPDATE READY
    upsertTable: (state, action) => {
      const idx = state.tables.findIndex(
        (t) => t._id === action.payload._id
      );
      if (idx >= 0) {
        state.tables[idx] = action.payload;
      } else {
        state.tables.unshift(action.payload);
      }
    },
  },
  extraReducers: (builder) => {
    builder

      /* ---------- FETCH ---------- */
      .addCase(fetchTables.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTables.fulfilled, (state, action) => {
        state.loading = false;
        state.tables = action.payload || [];
      })
      .addCase(fetchTables.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message;
      })

      /* ---------- CREATE ---------- */
      .addCase(createTable.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createTable.fulfilled, (state, action) => {
        state.loading = false;
        state.tables.unshift(action.payload);
      })
      .addCase(createTable.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message;
      })

      /* ---------- UPDATE ---------- */
      .addCase(updateTable.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateTable.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.tables.findIndex(
          (t) => t._id === action.payload._id
        );
        if (idx >= 0) state.tables[idx] = action.payload;
      })
      .addCase(updateTable.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message;
      })

      /* ---------- DELETE ---------- */
      .addCase(deleteTable.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteTable.fulfilled, (state, action) => {
        state.loading = false;
        state.tables = state.tables.filter(
          (t) => t._id !== action.payload
        );
      })
      .addCase(deleteTable.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message;
      });
  },
});

export const { upsertTable } = tableSlice.actions;
export default tableSlice.reducer;
