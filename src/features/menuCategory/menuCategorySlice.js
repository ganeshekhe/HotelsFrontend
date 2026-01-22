
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/axios";

/* =========================
   FETCH MENU CATEGORIES
========================= */
export const fetchMenuCategories = createAsyncThunk(
  "menuCategory/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/menu-categories");
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message ||
          "Failed to fetch menu categories"
      );
    }
  }
);

/* =========================
   CREATE MENU CATEGORY
========================= */
export const createMenuCategory = createAsyncThunk(
  "menuCategory/create",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await api.post("/menu-categories", payload);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err?.response?.data?.message ||
          "Failed to create menu category"
      );
    }
  }
);

/* =========================
   SLICE
========================= */
const menuCategorySlice = createSlice({
  name: "menuCategory",
  initialState: {
    categories: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder

      /* ---------- FETCH ---------- */
      .addCase(fetchMenuCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMenuCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
      })
      .addCase(fetchMenuCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* ---------- CREATE ---------- */
      .addCase(createMenuCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createMenuCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.categories.unshift(action.payload);
      })
      .addCase(createMenuCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default menuCategorySlice.reducer;
