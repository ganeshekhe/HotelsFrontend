
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/axios";

/* =========================
   FETCH MENU ITEMS
========================= */
export const fetchMenuItems = createAsyncThunk(
  "menuItem/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/menu-items");
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to fetch menu items"
      );
    }
  }
);

/* =========================
   CREATE MENU ITEM
========================= */
export const createMenuItem = createAsyncThunk(
  "menuItem/create",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await api.post("/menu-items", payload);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to create menu item"
      );
    }
  }
);

/* =========================
   UPDATE MENU ITEM
========================= */
export const updateMenuItem = createAsyncThunk(
  "menuItem/update",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/menu-items/${id}`, data);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to update menu item"
      );
    }
  }
);

/* =========================
   DELETE MENU ITEM
========================= */
export const deleteMenuItem = createAsyncThunk(
  "menuItem/delete",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/menu-items/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message || "Failed to delete menu item"
      );
    }
  }
);

/* =========================
   SLICE
========================= */
const menuItemSlice = createSlice({
  name: "menuItem",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder

      /* ---------- FETCH ---------- */
      .addCase(fetchMenuItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMenuItems.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchMenuItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ---------- CREATE ---------- */
      .addCase(createMenuItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createMenuItem.fulfilled, (state, action) => {
        state.loading = false;
        state.items.unshift(action.payload);
      })
      .addCase(createMenuItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ---------- UPDATE ---------- */
      .addCase(updateMenuItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateMenuItem.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.items.findIndex(
          (i) => i._id === action.payload._id
        );
        if (idx >= 0) state.items[idx] = action.payload;
      })
      .addCase(updateMenuItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ---------- DELETE ---------- */
      .addCase(deleteMenuItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteMenuItem.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter(
          (i) => i._id !== action.payload
        );
      })
      .addCase(deleteMenuItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default menuItemSlice.reducer;
